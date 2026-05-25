<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\ProductStoreRequest;
use App\Http\Requests\ProductUpdateRequest;
use App\Models\Category;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Storage;

class ProductController extends Controller
{
    public function index(): JsonResponse
    {
        $page = max(1, (int) request()->query('page', 1));
        $pageSize = min(100, max(1, (int) request()->query('pageSize', 12)));
        $search = request()->query('search');
        $categoryId = request()->query('categoryId');
        $sort = request()->query('sort');

        $query = Product::query()
            ->with(['categories:id,name']);

        if (is_string($search) && $search !== '') {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', '%'.$search.'%')
                    ->orWhere('description', 'like', '%'.$search.'%');
            });
        }

        if (! is_null($categoryId) && $categoryId !== '') {
            $query->whereHas('categories', function ($q) use ($categoryId) {
                $q->where('categories.id', (int) $categoryId);
            });
        }

        switch ($sort) {
            case 'priceAsc':
                $query->orderBy('price', 'asc');
                break;
            case 'priceDesc':
                $query->orderBy('price', 'desc');
                break;
            case 'nameAsc':
                $query->orderBy('name', 'asc');
                break;
            default:
                $query->orderBy('id', 'desc');
                break;
        }

        $paginator = $query->paginate($pageSize, ['*'], 'page', $page);

        $data = $paginator->getCollection()->map(fn (Product $product) => $this->serializeProduct($product))->values()->all();

        return response()->json([
            'data' => $data,
            'meta' => [
                'total' => $paginator->total(),
                'page' => $paginator->currentPage(),
                'pageSize' => $pageSize,
                'pageCount' => $paginator->lastPage(),
            ],
        ]);
    }

    public function show(int $id): JsonResponse
    {
        $product = Product::query()
            ->with(['categories:id,name'])
            ->findOrFail($id);

        return response()->json($this->serializeProduct($product));
    }

    public function store(ProductStoreRequest $request): JsonResponse
    {
        $product = Product::query()->create([
            'name' => $request->input('name'),
            'description' => $request->input('description'),
            'price' => $request->input('price'),
            'image_path' => null,
        ]);

        $product->categories()->sync($request->input('categoryIds'));

        if ($request->hasFile('image')) {
            $product->image_path = $this->storeImageForProduct($product, $request->file('image'));
            $product->save();
        }

        $product->load(['categories:id,name']);

        return response()->json($this->serializeProduct($product), 201);
    }

    public function update(ProductUpdateRequest $request, int $id): JsonResponse
    {
        $product = Product::query()->findOrFail($id);

        $product->update([
            'name' => $request->input('name'),
            'description' => $request->input('description'),
            'price' => $request->input('price'),
        ]);

        $product->categories()->sync($request->input('categoryIds'));

        if ($request->hasFile('image')) {
            if ($product->image_path && Storage::disk('public')->exists($product->image_path)) {
                Storage::disk('public')->delete($product->image_path);
            }

            $product->image_path = $this->storeImageForProduct($product, $request->file('image'));
            $product->save();
        }

        $product->load(['categories:id,name']);

        return response()->json($this->serializeProduct($product));
    }

    public function destroy(int $id): JsonResponse
    {
        $product = Product::query()->findOrFail($id);
        $product->delete();

        return response()->json(['message' => 'Produto excluido.']);
    }

    private function storeImageForProduct(Product $product, \Illuminate\Http\UploadedFile $file): string
    {
        $ext = $file->getClientOriginalExtension() ?: 'jpg';
        $filename = 'product_'.$product->id.'_'.time().'.'.$ext;

        return $file->storeAs('products', $filename, 'public');
    }

    private function serializeProduct(Product $product): array
    {
        return [
            'id' => $product->id,
            'name' => $product->name,
            'description' => $product->description,
            'price' => $product->price,
            'imageUrl' => $product->image_path ? url('/storage/'.$product->image_path) : null,
            'categories' => $product->categories->map(fn ($c) => [
                'id' => $c->id,
                'name' => $c->name,
            ])->values()->all(),
        ];
    }
}

