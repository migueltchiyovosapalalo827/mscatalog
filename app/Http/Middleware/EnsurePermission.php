<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;
use Tymon\JWTAuth\Facades\JWTAuth;

class EnsurePermission
{
    /**
     * @param  string  $permission Formato: `products:write`, `categories:read`, `users:read` etc.
     */
    public function handle(Request $request, Closure $next, string $permission): Response
    {
        $user = JWTAuth::parseToken()->authenticate();

        $roles = $user->roles()->pluck('authority')->values();

        if ($roles->contains('ADMIN')) {
            return $next($request);
        }

        if ($roles->contains('OPERATOR')) {
            // MVP regra: OPERATOR pode apenas products:* e categories:*.
            if (str_starts_with($permission, 'users:')) {
                abort(403, 'Acesso negado.');
            }

            if (str_starts_with($permission, 'products:') || str_starts_with($permission, 'categories:')) {
                return $next($request);
            }
        }

        abort(403, 'Acesso negado.');
    }
}

