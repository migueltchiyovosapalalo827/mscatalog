<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use RuntimeException;

class ProductSeeder extends Seeder
{
    private const MIN_PRODUCTS = 100;

    /** Candidatos extra para compensar falhas de rede / MIME / anti-bot */
    private const CANDIDATE_BUFFER = 180;

    private const SEARCH_TOPICS = [
        ['q' => 'chocolate bar food', 'cat' => 'Doces e snacks'],
        ['q' => 'biscuit cookie package', 'cat' => 'Doces e snacks'],
        ['q' => 'candy sweets package', 'cat' => 'Doces e snacks'],
        ['q' => 'potato chips bag', 'cat' => 'Doces e snacks'],
        ['q' => 'breakfast cereal box', 'cat' => 'Doces e snacks'],
        ['q' => 'ice cream product', 'cat' => 'Doces e snacks'],
        ['q' => 'jam jar food', 'cat' => 'Doces e snacks'],
        ['q' => 'honey jar', 'cat' => 'Doces e snacks'],
        ['q' => 'nuts snack package', 'cat' => 'Doces e snacks'],
        ['q' => 'cake dessert food', 'cat' => 'Doces e snacks'],
        ['q' => 'milk carton dairy', 'cat' => 'Laticínios'],
        ['q' => 'yogurt cup dairy', 'cat' => 'Laticínios'],
        ['q' => 'cheese food product', 'cat' => 'Laticínios'],
        ['q' => 'butter package dairy', 'cat' => 'Laticínios'],
        ['q' => 'cream dairy carton', 'cat' => 'Laticínios'],
        ['q' => 'egg carton', 'cat' => 'Mercearia'],
        ['q' => 'bread loaf bakery', 'cat' => 'Mercearia'],
        ['q' => 'pasta spaghetti package', 'cat' => 'Mercearia'],
        ['q' => 'rice bag food', 'cat' => 'Mercearia'],
        ['q' => 'canned food tin', 'cat' => 'Mercearia'],
        ['q' => 'olive oil bottle', 'cat' => 'Mercearia'],
        ['q' => 'flour sack', 'cat' => 'Mercearia'],
        ['q' => 'sugar package', 'cat' => 'Mercearia'],
        ['q' => 'tomato sauce jar', 'cat' => 'Mercearia'],
        ['q' => 'tuna can', 'cat' => 'Mercearia'],
        ['q' => 'sausage packaged meat', 'cat' => 'Mercearia'],
        ['q' => 'spices jar kitchen', 'cat' => 'Mercearia'],
        ['q' => 'frozen pizza box', 'cat' => 'Mercearia'],
        ['q' => 'vinegar bottle', 'cat' => 'Mercearia'],
        ['q' => 'juice bottle drink', 'cat' => 'Bebidas'],
        ['q' => 'soft drink can', 'cat' => 'Bebidas'],
        ['q' => 'mineral water bottle', 'cat' => 'Bebidas'],
        ['q' => 'coffee package beans', 'cat' => 'Bebidas'],
        ['q' => 'tea box product', 'cat' => 'Bebidas'],
        ['q' => 'beer bottle', 'cat' => 'Bebidas'],
        ['q' => 'wine bottle', 'cat' => 'Bebidas'],
        ['q' => 'energy drink can', 'cat' => 'Bebidas'],
        ['q' => 'chocolate wafer', 'cat' => 'Doces e snacks'],
        ['q' => 'cracker biscuit', 'cat' => 'Doces e snacks'],
        ['q' => 'dried fruit package', 'cat' => 'Doces e snacks'],
        ['q' => 'snack food package', 'cat' => 'Doces e snacks'],
        ['q' => 'dairy product retail', 'cat' => 'Laticínios'],
        ['q' => 'grocery product', 'cat' => 'Mercearia'],
        ['q' => 'beverage bottle', 'cat' => 'Bebidas'],
        ['q' => 'packaged food', 'cat' => 'Mercearia'],
        ['q' => 'supermarket product', 'cat' => 'Mercearia'],
    ];

    /** Política User-Agent: https://foundation.wikimedia.org/wiki/Policy:User-Agent_policy */
    private const USER_AGENT = 'MScatalogProductSeeder/1.0 (+https://commons.wikimedia.org/; local-dev-seeder) PHP/'.PHP_VERSION;

    public function run(): void
    {
        $categoryIds = [];
        foreach (['Doces e snacks', 'Laticínios', 'Mercearia', 'Bebidas'] as $name) {
            $categoryIds[$name] = Category::query()->firstOrCreate(
                ['name' => $name],
            )->id;
        }

        $target = self::MIN_PRODUCTS + self::CANDIDATE_BUFFER;
        $candidates = $this->collectCommonsCandidates($target);

        if (count($candidates) < self::MIN_PRODUCTS) {
            throw new RuntimeException(
                'Não foi possível obter '.self::MIN_PRODUCTS.' ficheiros na Wikimedia Commons (API). Tente mais tarde.'
            );
        }

        $usedNames = [];
        $created = 0;

        foreach ($candidates as $row) {
            if ($created >= self::MIN_PRODUCTS) {
                break;
            }

            $title = $row['title'];
            $urls = $this->resolveCommonsUrlsForTitle($title);
            if ($urls === null) {
                continue;
            }

            $path = $this->downloadImageFromUrls($urls['thumb'], $urls['full'], $title);
            if ($path === null) {
                continue;
            }

            $baseName = $this->titleToProductName($title);
            $name = $this->uniqueDisplayName($baseName, $usedNames);

            $category = $row['category'];
            $price = $this->kwanzaPrice($category, $title);

            $product = Product::query()->updateOrCreate(
                ['name' => $name],
                [
                    'description' => $this->descriptionFor($category, $name),
                    'price' => $price,
                    'image_path' => $path,
                ],
            );

            $product->categories()->sync([$categoryIds[$category]]);
            $created++;
        }

        if ($created < self::MIN_PRODUCTS) {
            throw new RuntimeException(
                "Apenas {$created} produtos com imagem válida; mínimo: ".self::MIN_PRODUCTS.'. Verifique a rede ou aumente CANDIDATE_BUFFER / tópicos de pesquisa.'
            );
        }

        $this->command?->info("ProductSeeder: {$created} produtos com imagens reais (AOA).");
    }

    /**
     * @return list<array{title: string, category: string}>
     */
    private function collectCommonsCandidates(int $minCount): array
    {
        $seenTitles = [];
        $out = [];

        foreach (self::SEARCH_TOPICS as $topic) {
            if (count($out) >= $minCount) {
                break;
            }

            $offset = 0;
            while (count($out) < $minCount) {
                $params = [
                    'action' => 'query',
                    'format' => 'json',
                    'generator' => 'search',
                    'gsrsearch' => $topic['q'],
                    'gsrnamespace' => 6,
                    'gsrlimit' => 50,
                ];
                if ($offset > 0) {
                    $params['gsroffset'] = $offset;
                }

                $data = $this->commonsApiGet($params);
                $pages = $data['query']['pages'] ?? [];
                if ($pages === []) {
                    break;
                }

                foreach ($pages as $page) {
                    $t = $page['title'] ?? null;
                    if (! is_string($t) || ! str_starts_with($t, 'File:')) {
                        continue;
                    }
                    if (isset($seenTitles[$t])) {
                        continue;
                    }
                    $seenTitles[$t] = true;
                    $out[] = ['title' => $t, 'category' => $topic['cat']];
                    if (count($out) >= $minCount) {
                        break 2;
                    }
                }

                $continue = $data['continue']['gsroffset'] ?? null;
                if ($continue === null || (int) $continue === $offset) {
                    break;
                }
                $offset = (int) $continue;
            }
        }

        return $out;
    }

    /**
     * Um título por pedido: evita que '|' nos nomes de ficheiro parta lotes com titles=A|B|C.
     *
     * @return array{thumb: ?string, full: ?string}|null
     */
    private function resolveCommonsUrlsForTitle(string $title): ?array
    {
        $params = [
            'action' => 'query',
            'format' => 'json',
            'prop' => 'imageinfo',
            'iiprop' => 'url|mime',
            'iiurlwidth' => 800,
            'titles' => $title,
        ];

        $data = $this->commonsApiGet($params);
        $pages = $data['query']['pages'] ?? [];
        $page = reset($pages);
        if (! is_array($page)) {
            return null;
        }

        $info = $page['imageinfo'][0] ?? null;
        if (! is_array($info)) {
            return null;
        }

        $mime = strtolower((string) ($info['mime'] ?? ''));
        if ($mime === '' || str_contains($mime, 'svg') || ! str_starts_with($mime, 'image/')) {
            return null;
        }

        $full = $this->normalizeImageUrl($info['url'] ?? null);
        $thumb = $this->normalizeImageUrl($info['thumburl'] ?? null);

        if ($full === null && $thumb === null) {
            return null;
        }

        return ['thumb' => $thumb, 'full' => $full];
    }

    private function normalizeImageUrl(mixed $url): ?string
    {
        if (! is_string($url) || $url === '') {
            return null;
        }
        $url = trim($url);
        if (str_starts_with($url, '//')) {
            $url = 'https:'.$url;
        }
        if (! str_starts_with($url, 'http')) {
            return null;
        }

        return $url;
    }

    /**
     * @param  ?string  $thumbUrl  preferida (menor)
     * @param  ?string  $fullUrl  contingência
     */
    private function downloadImageFromUrls(?string $thumbUrl, ?string $fullUrl, string $fileTitle): ?string
    {
        foreach (array_filter([$thumbUrl, $fullUrl]) as $tryUrl) {
            $path = $this->downloadOnce($tryUrl, $fileTitle);
            if ($path !== null) {
                return $path;
            }
        }

        return null;
    }

    private function downloadOnce(string $url, string $fileTitle): ?string
    {
        $this->throttle();

        $response = Http::withHeaders($this->wikimediaHttpHeaders())
            ->timeout(120)
            ->retry(3, 1000, null, false)
            ->get($url);

        if (! $response->successful()) {
            return null;
        }

        $body = $response->body();
        if (strlen($body) < 24 || ! $this->isRasterImageBinary($body)) {
            return null;
        }

        $ext = $this->guessExtension($response->header('Content-Type'), $url);
        if ($ext === 'svg') {
            return null;
        }

        $slug = Str::slug($this->titleToProductName($fileTitle)) ?: 'produto';
        $slug = Str::limit($slug, 36, '');
        $hash = substr(hash('sha256', $url), 0, 12);
        $path = "products/seed_{$slug}_{$hash}.{$ext}";

        Storage::disk('public')->put($path, $body);

        return $path;
    }

    private function isRasterImageBinary(string $bin): bool
    {
        $head = substr($bin, 0, 16);
        if (str_starts_with($head, "\xFF\xD8\xFF")) {
            return true;
        }
        if (str_starts_with($head, "\x89PNG\r\n\x1a\n")) {
            return true;
        }
        if (str_starts_with($head, 'GIF87a') || str_starts_with($head, 'GIF89a')) {
            return true;
        }
        if (str_starts_with($head, 'RIFF') && substr($bin, 8, 4) === 'WEBP') {
            return true;
        }

        return false;
    }

    /**
     * @return array<string, string>
     */
    private function wikimediaHttpHeaders(): array
    {
        return [
            'User-Agent' => self::USER_AGENT,
            'Accept' => 'image/avif,image/webp,image/apng,image/*,*/*;q=0.8',
            'Referer' => 'https://commons.wikimedia.org/',
        ];
    }

    private function guessExtension(?string $contentType, string $url): string
    {
        $ct = strtolower((string) $contentType);
        if (str_contains($ct, 'jpeg') || str_contains($ct, 'jpg')) {
            return 'jpg';
        }
        if (str_contains($ct, 'png')) {
            return 'png';
        }
        if (str_contains($ct, 'webp')) {
            return 'webp';
        }
        if (str_contains($ct, 'gif')) {
            return 'gif';
        }

        $path = parse_url($url, PHP_URL_PATH);
        if (is_string($path) && preg_match('/\.(jpe?g|png|webp|gif)$/i', $path, $m)) {
            return strtolower($m[1]) === 'jpeg' ? 'jpg' : strtolower($m[1]);
        }

        return 'jpg';
    }

    private function titleToProductName(string $fileTitle): string
    {
        $t = preg_replace('#^File:#', '', $fileTitle) ?? $fileTitle;
        $t = preg_replace('#\.(jpe?g|png|webp|gif)$#i', '', $t) ?? $t;
        $t = str_replace(['_', '  '], [' ', ' '], $t);

        return Str::limit(trim($t), 160, '…');
    }

    /**
     * @param  array<string, true>  $usedNames
     */
    private function uniqueDisplayName(string $baseName, array &$usedNames): string
    {
        $stem = $baseName !== '' ? $baseName : 'Produto alimentar';
        $name = $stem;
        $i = 1;
        while (isset($usedNames[$name])) {
            $suffix = ' ('.$i.')';
            $name = Str::limit($stem, 160 - strlen($suffix), '…').$suffix;
            $i++;
        }
        $usedNames[$name] = true;

        return $name;
    }

    private function descriptionFor(string $category, string $name): string
    {
        return 'Artigo de '.$category.'. Preço indicativo em kwanzas angolanos (AOA). Imagem real (Wikimedia Commons), meramente ilustrativa do tipo de produto: '.$name.'.';
    }

    private function kwanzaPrice(string $category, string $seed): string
    {
        $ranges = [
            'Doces e snacks' => [120, 8500],
            'Laticínios' => [350, 14000],
            'Mercearia' => [180, 22000],
            'Bebidas' => [250, 12000],
        ];

        [$lo, $hi] = $ranges[$category] ?? [200, 10000];
        $span = max(1, $hi - $lo + 1);
        $v = $lo + (crc32($seed) % $span);

        return sprintf('%.2f', $v);
    }

    private function commonsApiGet(array $params): array
    {
        $this->throttle();

        $response = Http::withHeaders([
            'User-Agent' => self::USER_AGENT,
        ])->timeout(60)->get('https://commons.wikimedia.org/w/api.php', $params);

        if (! $response->successful()) {
            throw new RuntimeException('Falha HTTP na API Wikimedia Commons: '.$response->status());
        }

        $json = $response->json();
        if (! is_array($json)) {
            throw new RuntimeException('Resposta inválida da API Wikimedia Commons.');
        }

        return $json;
    }

    private function throttle(): void
    {
        usleep(120_000);
    }
}
