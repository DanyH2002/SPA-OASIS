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
    public function handle(Request $request, Closure $next, string $roles)
    {
        // Separamos los roles por el pipe "|"
        $allowedRoles = explode('|', $roles);
        $user = $request->user();

        // Verificamos si el rol del usuario está en la lista permitida
        if (!$user || !$user->role || !in_array($user->role->name, $allowedRoles)) {
            return response()->json([
                'status' => 0,
                'message' => 'No tienes permiso para acceder a este recurso',
            ], 403);
        }

        return $next($request);
    }
}
