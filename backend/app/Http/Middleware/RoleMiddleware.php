<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class RoleMiddleware
{
    /**
     * Handle an incoming request.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next, string $role)
    {
        $user = $request->user();

        if (!$user || !$user->role || $user->role->name !== $role) {
            return response()->json([
                'status' => 0,
                'message' => 'No tienes permiso para acceder a este recurso',
            ], 403);
        }
        return $next($request);
    }
}
