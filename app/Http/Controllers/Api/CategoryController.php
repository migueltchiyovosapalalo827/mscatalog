<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\CategoryStoreRequest;
use App\Http\Requests\CategoryUpdateRequest;
use App\Models\Category;
use Illuminate\Http\JsonResponse;

class CategoryController extends Controller
{
    public function index(): JsonResponse
    {
        $categories = Category::query()
            ->orderBy('name')
            ->get(['id', 'name']);

        return response()->json(['data' => $categories]);
    }

    public function show(int $id): JsonResponse
    {
        $category = Category::query()->findOrFail($id);

        return response()->json([
            'id' => $category->id,
            'name' => $category->name,
        ]);
    }

    public function store(CategoryStoreRequest $request): JsonResponse
    {
        $category = Category::query()->create([
            'name' => $request->input('name'),
        ]);

        return response()->json([
            'id' => $category->id,
            'name' => $category->name,
        ], 201);
    }

    public function update(CategoryUpdateRequest $request, int $id): JsonResponse
    {
        $category = Category::query()->findOrFail($id);

        $category->update([
            'name' => $request->input('name'),
        ]);

        return response()->json([
            'id' => $category->id,
            'name' => $category->name,
        ]);
    }

    public function destroy(int $id): JsonResponse
    {
        $category = Category::query()->findOrFail($id);

        // Garante limpeza das associações em ambientes onde FK não é estritamente enforced.
        $category->products()->detach();

        $category->delete();

        return response()->json(['message' => 'Categoria excluida.']);
    }
}

