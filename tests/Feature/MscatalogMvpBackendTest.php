<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class MscatalogMvpBackendTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(\Database\Seeders\DatabaseSeeder::class);
    }

    private function login(string $email, string $password): string
    {
        $response = $this->postJson('/api/auth/login', [
            'email' => $email,
            'password' => $password,
        ]);

        $response->assertStatus(200);

        return $response->json('accessToken');
    }

    private function createUserWithRole(string $email, string $password, string $roleAuthority): User
    {
        $roleId = Role::query()->where('authority', $roleAuthority)->value('id');
        $user = User::query()->create([
            'name' => ucfirst(explode('@', $email)[0]),
            'email' => $email,
            'password' => Hash::make($password),
        ]);

        $user->roles()->sync([$roleId]);

        return $user;
    }

    public function test_login_success_returns_standard_payload(): void
    {
        $response = $this->postJson('/api/auth/login', [
            'email' => 'admin@example.com',
            'password' => 'admin12345',
        ]);

        $response->assertStatus(200);
        $response->assertJsonStructure([
            'accessToken',
            'tokenType',
            'expiresIn',
            'me' => ['id', 'name', 'email', 'roles'],
        ]);

        $this->assertSame('Bearer', $response->json('tokenType'));
        $this->assertSame(3600, $response->json('expiresIn'));
        $this->assertContains('ADMIN', $response->json('me.roles'));
    }

    public function test_login_invalid_returns_401_with_standard_error_shape(): void
    {
        $response = $this->postJson('/api/auth/login', [
            'email' => 'admin@example.com',
            'password' => 'wrong-password',
        ]);

        $response->assertStatus(401);
        $response->assertJsonStructure(['code', 'message', 'errors']);
        $this->assertSame('AUTHENTICATION_ERROR', $response->json('code'));
    }

    public function test_visitor_cannot_create_categories_returns_401(): void
    {
        $response = $this->postJson('/api/categories', [
            'name' => 'Categoria Teste',
        ]);

        $response->assertStatus(401);
        $response->assertJsonStructure(['code', 'message', 'errors']);
        $this->assertSame('AUTHENTICATION_ERROR', $response->json('code'));
    }

    public function test_operator_can_manage_products_and_categories_but_cannot_manage_users(): void
    {
        $operator = $this->createUserWithRole('operator@example.com', 'operator12345', 'OPERATOR');
        $token = $this->login('operator@example.com', 'operator12345');

        $categoryResponse = $this->withHeaders([
            'Authorization' => 'Bearer '.$token,
        ])->postJson('/api/categories', [
            'name' => 'Cat Operator',
        ]);

        $categoryResponse->assertStatus(201);
        $categoryId = $categoryResponse->json('id');

        $productResponse = $this->withHeaders([
            'Authorization' => 'Bearer '.$token,
        ])->postJson('/api/products', [
            'name' => 'Produto Operator',
            'description' => 'Descricao do produto',
            'price' => 10,
            'categoryIds' => [$categoryId],
        ]);

        $productResponse->assertStatus(201);

        $userResponse = $this->withHeaders([
            'Authorization' => 'Bearer '.$token,
        ])->postJson('/api/users', [
            'name' => 'User X',
            'email' => 'userx@example.com',
            'password' => 'password123',
            'roles' => ['ADMIN'],
        ]);

        $userResponse->assertStatus(403);
        $userResponse->assertJsonStructure(['code', 'message', 'errors']);
        $this->assertSame('FORBIDDEN_ERROR', $userResponse->json('code'));
    }

    public function test_product_validation_returns_422_with_code_and_errors(): void
    {
        $operator = $this->createUserWithRole('operator2@example.com', 'operator12345', 'OPERATOR');
        $token = $this->login('operator2@example.com', 'operator12345');

        $category = Category::query()->create(['name' => 'Cat Valida']);

        $response = $this->withHeaders([
            'Authorization' => 'Bearer '.$token,
        ])->postJson('/api/products', [
            'name' => 'Produto',
            'description' => 'Descricao do produto',
            'price' => -1,
            'categoryIds' => [$category->id],
        ]);

        $response->assertStatus(422);
        $response->assertJsonStructure(['code', 'message', 'errors']);
        $this->assertSame('VALIDATION_ERROR', $response->json('code'));
    }

    public function test_product_upload_returns_imageUrl_and_stores_file(): void
    {
        Storage::fake('public');

        $operator = $this->createUserWithRole('operator3@example.com', 'operator12345', 'OPERATOR');
        $token = $this->login('operator3@example.com', 'operator12345');

        $category = Category::query()->create(['name' => 'Cat Upload']);

        $file = UploadedFile::fake()->image('test.jpg', 100, 100);

        $response = $this->withHeaders([
            'Authorization' => 'Bearer '.$token,
        ])->post('/api/products', [
            'name' => 'Produto Upload',
            'description' => 'Descricao do produto',
            'price' => 10,
            'categoryIds' => [$category->id],
            'image' => $file,
        ]);

        $response->assertStatus(201);
        $response->assertJsonStructure([
            'id',
            'name',
            'description',
            'price',
            'imageUrl',
            'categories',
        ]);
        $this->assertNotNull($response->json('imageUrl'));

        $files = Storage::disk('public')->allFiles('products');
        $this->assertNotEmpty($files);
    }
}

