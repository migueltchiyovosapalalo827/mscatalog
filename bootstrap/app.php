<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\AccessDeniedHttpException;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware) {
        $middleware->alias([
            'permission' => \App\Http\Middleware\EnsurePermission::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions) {
        $exceptions->render(function (Throwable $e, Request $request) {
            if (! $request->is('api/*')) {
                return null;
            }

            if ($e instanceof ValidationException) {
                return response()->json([
                    'code' => 'VALIDATION_ERROR',
                    'message' => 'Dados invalidos.',
                    'errors' => $e->errors(),
                ], 422);
            }

            if ($e instanceof AuthenticationException) {
                return response()->json([
                    'code' => 'AUTHENTICATION_ERROR',
                    'message' => $e->getMessage() ?: 'Nao autenticado.',
                    'errors' => (object)[],
                ], 401);
            }

            if ($e instanceof AuthorizationException || $e instanceof AccessDeniedHttpException) {
                return response()->json([
                    'code' => 'FORBIDDEN_ERROR',
                    'message' => $e->getMessage() ?: 'Acesso negado.',
                    'errors' => (object)[],
                ], 403);
            }

            if ($e instanceof HttpExceptionInterface) {
                $status = $e->getStatusCode();

                if ($status === 401) {
                    return response()->json([
                        'code' => 'AUTHENTICATION_ERROR',
                        'message' => $e->getMessage() ?: 'Nao autenticado.',
                        'errors' => (object)[],
                    ], 401);
                }

                if ($status === 403) {
                    return response()->json([
                        'code' => 'FORBIDDEN_ERROR',
                        'message' => $e->getMessage() ?: 'Acesso negado.',
                        'errors' => (object)[],
                    ], 403);
                }

                return response()->json([
                    'code' => 'HTTP_ERROR',
                    'message' => $e->getMessage() ?: 'Erro na requisicao.',
                    'errors' => (object)[],
                ], $status);
            }

            return response()->json([
                'code' => 'SERVER_ERROR',
                'message' => $e->getMessage() ?: 'Erro interno do servidor.',
                'errors' => (object)[],
            ], 500);
        });
    })->create();
