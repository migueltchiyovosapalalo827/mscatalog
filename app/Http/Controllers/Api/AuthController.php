<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\LoginRequest;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Tymon\JWTAuth\Facades\JWTAuth;

class AuthController extends Controller
{
    public function login(LoginRequest $request): JsonResponse
    {
        $token = JWTAuth::attempt([
            'email' => $request->input('email'),
            'password' => $request->input('password'),
        ]);

        if (! $token) {
            return response()->json([
                'code' => 'AUTHENTICATION_ERROR',
                'message' => 'Credenciais invalidas.',
                'errors' => (object)[],
            ], 401);
        }

        $user = JWTAuth::user();

        $roles = $user?->roles()->pluck('authority')->values()->all() ?? [];

        return response()->json([
            'accessToken' => $token,
            'tokenType' => 'Bearer',
            'expiresIn' => config('jwt.ttl') * 60,
            'me' => [
                'id' => $user?->id,
                'name' => $user?->name,
                'email' => $user?->email,
                'roles' => $roles,
            ],
        ]);
    }

    public function me(): JsonResponse
    {
        /** @var User $user */
        $user = JWTAuth::parseToken()->authenticate();
        $roles = $user->roles()->pluck('authority')->values()->all();

        return response()->json([
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'roles' => $roles,
        ]);
    }
}

