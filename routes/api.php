<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\ProductController;
use App\Http\Controllers\Api\UserController;

Route::get('/', function () {
    return response()->json(['message' => 'MSCatalog API']);
});

Route::get('/health', function () {
    return response()->json(['status' => 'ok']);
});

Route::post('/auth/login', [AuthController::class, 'login']);
Route::middleware('jwt.auth')->get('/auth/me', [AuthController::class, 'me']);

// Public catalog
Route::get('/categories', [CategoryController::class, 'index']);
Route::get('/categories/{id}', [CategoryController::class, 'show']);

Route::get('/products', [ProductController::class, 'index']);
Route::get('/products/{id}', [ProductController::class, 'show']);

// Protected: categories
Route::post('/categories', [CategoryController::class, 'store'])
    ->middleware(['jwt.auth', 'permission:categories:write']);
Route::put('/categories/{id}', [CategoryController::class, 'update'])
    ->middleware(['jwt.auth', 'permission:categories:write']);
Route::delete('/categories/{id}', [CategoryController::class, 'destroy'])
    ->middleware(['jwt.auth', 'permission:categories:write']);

// Protected: products (incl. image upload)
Route::post('/products', [ProductController::class, 'store'])
    ->middleware(['jwt.auth', 'permission:products:write']);
Route::put('/products/{id}', [ProductController::class, 'update'])
    ->middleware(['jwt.auth', 'permission:products:write']);
Route::delete('/products/{id}', [ProductController::class, 'destroy'])
    ->middleware(['jwt.auth', 'permission:products:write']);

// Protected: users (ADMIN only via RBAC)
Route::get('/users', [UserController::class, 'index'])
    ->middleware(['jwt.auth', 'permission:users:read']);
Route::post('/users', [UserController::class, 'store'])
    ->middleware(['jwt.auth', 'permission:users:write']);
Route::put('/users/{id}', [UserController::class, 'update'])
    ->middleware(['jwt.auth', 'permission:users:write']);
Route::delete('/users/{id}', [UserController::class, 'destroy'])
    ->middleware(['jwt.auth', 'permission:users:write']);

