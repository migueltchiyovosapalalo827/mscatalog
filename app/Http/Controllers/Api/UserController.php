<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\UserStoreRequest;
use App\Http\Requests\UserUpdateRequest;
use App\Models\Role;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Hash;

class UserController extends Controller
{
    public function index(): JsonResponse
    {
        $users = User::query()
            ->with(['roles:id,authority'])
            ->orderByDesc('id')
            ->get(['id', 'name', 'email']);

        $data = $users->map(fn (User $user) => [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'roles' => $user->roles->map(fn ($r) => $r->authority)->values()->all(),
        ])->values()->all();

        return response()->json(['data' => $data]);
    }

    public function store(UserStoreRequest $request): JsonResponse
    {
        $validated = $request->validated();

        $user = User::query()->create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
        ]);

        $roleIds = Role::query()
            ->whereIn('authority', $validated['roles'])
            ->pluck('id')
            ->values()
            ->all();

        $user->roles()->sync($roleIds);

        $user->load(['roles:id,authority']);

        return response()->json([
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'roles' => $user->roles->map(fn ($r) => $r->authority)->values()->all(),
        ], 201);
    }

    public function update(UserUpdateRequest $request, int $id): JsonResponse
    {
        $user = User::query()->findOrFail($id);
        $validated = $request->validated();

        $user->update([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => $validated['password'] ?? $user->password,
        ]);

        if (! empty($validated['password'])) {
            $user->password = Hash::make($validated['password']);
            $user->save();
        }

        $roleIds = Role::query()
            ->whereIn('authority', $validated['roles'])
            ->pluck('id')
            ->values()
            ->all();

        $user->roles()->sync($roleIds);

        $user->load(['roles:id,authority']);

        return response()->json([
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'roles' => $user->roles->map(fn ($r) => $r->authority)->values()->all(),
        ]);
    }

    public function destroy(int $id): JsonResponse
    {
        $user = User::query()->findOrFail($id);
        $user->roles()->detach();
        $user->delete();

        return response()->json(['message' => 'Usuario excluido.']);
    }
}

