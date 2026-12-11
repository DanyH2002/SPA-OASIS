<?php

namespace App\Http\Controllers\api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\User;
use Illuminate\Support\Facades\Hash;
use App\Models\Role as Rol;
use App\Http\Controllers\FuncionesController as Email;
use Illuminate\Validation\Rule;

class UsersController extends Controller
{
    // Registro de usuario
    public function register(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'last_name' => 'required|string|max:255',
            'second_last_name' => 'nullable|string|max:255',
            'email' => 'required|string|email|unique:users,email',
            'password' => 'required|string|min:8',
            'phone' => 'string|max:20',
            'birth_date' => 'date',
            'profile_picture' => 'nullable|image|mimes:jpeg,png,jpg,gif,svg|max:2048',
            'gender' => 'nullable|string|max:10',
            'is_member' => 'nullable|boolean'
        ]);

        // Rol segun chech recibido
        $roleName = $request->boolean('is_member') ? 'Miembro' : 'Cliente';
        $role = Rol::where('name', $roleName)->firstOrFail();

        // Ver si se recibe imagen de perfil
        $path = null;
        if ($request->hasFile('profile_picture')) {
            $path = $request->file('profile_picture')->store('profile_pictures', 'public');
        }

        $user = new User();
        $user->name = $request->name;
        $user->last_name = $request->last_name;
        $user->second_last_name = $request->second_last_name;
        $user->email = $request->email;
        $user->password = Hash::make($request->password);
        $user->phone = $request->phone;
        $user->birth_date = $request->birth_date;
        // Asignat rol
        //? 1 = Admin, 2 = Cliente, 3 = Miembro, 4 = Terapeuta, 5 = Barra
        $user->id_roles = $role->id;
        $user->profile_picture = $path;    // ← null si no sube imagen
        $user->gender = $request->gender;
        $user->save();

        $token = $user->createToken('auth_token')->plainTextToken;
        $email = $this->getEmailsToNotify($user->id);
        // Enviar email de bienvenida
        Email::sendEmail(
            $email,
            'Bienvenido a OASIS',
            'Hola ' . $user->name . ',Gracias por registrarte en OASIS.
            Tu cuenta ha sido creada con éxito, esperamos que tu experiencia sea placentera.
            ¡Disfruta de nuestros servicios y promociones exclusivas!'
        );

        return response()->json([
            'status' => 1,
            'message' => 'Usuario registrado con éxito',
            'usuario' => $user,
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'token' => $token,
            'rol' => $user->role,
        ], 201);
    }

    // Registrar usuario (Terapeuta o Barra) desde el panel de administración
    public function registerFromAdmin(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'last_name' => 'required|string|max:255',
            'second_last_name' => 'nullable|string|max:255',
            'email' => 'required|string|email|unique:users,email',
            'password' => 'required|string|min:8',
            'phone' => 'string|max:20',
            'birth_date' => 'date',
            'profile_picture' => 'nullable|image|mimes:jpeg,png,jpg,gif,svg|max:2048',
            'gender' => 'nullable|string|max:10',
            'is_bar' => 'nullable|boolean'
        ]);

        // Rol segun chech recibido
        $roleName = $request->boolean('is_bar') ? 'Barra' : 'Terapeuta';
        $role = Rol::where('name', $roleName)->firstOrFail();

        // Ver si se recibe imagen de perfil
        $path = null;
        if ($request->hasFile('profile_picture')) {
            $path = $request->file('profile_picture')->store('profile_pictures', 'public');
        }

        $user = new User();
        $user->name = $request->name;
        $user->last_name = $request->last_name;
        $user->second_last_name = $request->second_last_name;
        $user->email = $request->email;
        $user->password = Hash::make($request->password);
        $user->phone = $request->phone;
        $user->birth_date = $request->birth_date;
        // Asignat rol
        //? 1 = Admin, 2 = Cliente, 3 = Miembro, 4 = Terapeuta, 5 = Barra
        $user->id_roles = $role->id;
        $user->profile_picture = $path;    // ← null si no sube imagen
        $user->gender = $request->gender;
        $user->save();

        $email = $this->getEmailsToNotify($user->id);
        // Enviar email de bienvenida
        Email::sendEmail(
            $email,
            'Bienvenido al equipo OASIS',
            'Hola ' . $user->name . ', Se bienvenido al equipo OASIS.
            Tu cuenta ha sido creada con éxito.'
        );

        return response()->json([
            'status' => 1,
            'message' => 'Usuario registrado con éxito',
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'rol' => $user->role,
        ], 201);
    }

    // Login
    public function login(Request $request)
    {
        $request->validate([
            'email' => 'required|string|email',
            'password' => 'required|string|min:8',
        ]);

        $user = User::where('email', $request->email)->first();

        if (!$user) {
            return response()->json([
                'status' => 0,
                'message' => 'Usuario no encontrado',
            ], 404);
        }

        if (!$user->active) {
            return response()->json([
                'status' => 0,
                'message' => 'Usuario desactivado',
            ], 403);
        }

        if (!Hash::check($request->password, $user->password)) {
            return response()->json([
                'status' => 0,
                'message' => 'Contraseña incorrecta',
            ], 401);
        }

        $token = $user->createToken('auth_token')->plainTextToken;
        return response()->json([
            'status' => 1,
            'message' => 'Usuario logueado con éxito',
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'token' => $token,
            'rol' => $user->role,
        ], 200);
    }

    // Logout
    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();
        return response()->json([
            'status' => 1,
            'message' => 'Usuario deslogueado con éxito',
        ], 200);
    }

    // Actualizar perfil
    public function updateProfile(Request $request, $id)
    {
        $user = User::find($id);
        if (!$user) {
            return response()->json([
                'status' => 0,
                'message' => 'Usuario no encontrado',
            ], 404);
        }

        // Verificar que el usuario autenticado actualice su propio perfil
        $authenticatedUser = $request->user();

        if (!$authenticatedUser || $authenticatedUser->id !== $user->id) {
            return response()->json([
                'status' => 0,
                'message' => 'No tienes permiso para actualizar este perfil',
            ], 403);
        }

        // Validar datos recibidos
        $validated = $request->validate([
            'name' => 'sometimes|string|max:255',
            'last_name' => 'sometimes|string|max:255',
            'second_last_name' => 'sometimes|nullable|string|max:255',
            'email' => [
                'sometimes',
                'email',
                'max:255',
                Rule::unique('users', 'email')->ignore($user->id),
            ],
            'password' => 'sometimes|string|min:8',
            'phone' => 'sometimes|string|max:20',
            'birth_date' => 'sometimes|date',
            'profile_picture' => 'sometimes|nullable|image|mimes:jpeg,png,jpg,gif,svg|max:2048',
            'gender' => [
                'sometimes',
                'nullable',
                Rule::in(['Masculino', 'Femenino']),
            ],
        ]);

        // Campos de texto que se pueden actualizar
        $fields = [
            'name',
            'last_name',
            'second_last_name',
            'email',
            'phone',
            'birth_date',
            'gender',
        ];

        // Actualizar únicamente los campos recibidos y validados
        $user->fill(
            array_intersect_key($validated, array_flip($fields))
        );

        // Actualizar contraseña si fue enviada
        if (isset($validated['password'])) {
            $user->password = Hash::make($validated['password']);
        }

        // Guardar imagen de perfil si se recibió un archivo
        if ($request->hasFile('profile_picture')) {
            $path = $request->file('profile_picture')
                ->store('profile_pictures', 'public');

            $user->profile_picture = $path;
        }

        // Guardar cambios
        $user->save();

        // Cargar relación de rol para la respuesta
        $user->load('role');


        return response()->json([
            'status' => 1,
            'message' => 'Perfil actualizado con éxito',
            'usuario' => $user,
        ], 200);
    }

    // Desactivar usuario
    public function disableUser($id)
    {
        $user = User::find($id);
        if (!$user) {
            return response()->json([
                'status' => 0,
                'message' => 'Usuario no encontrado',
            ], 404);
        }

        $user->active = false;
        $user->save();
        $user->tokens()->delete();

        return response()->json([
            'status' => 1,
            'message' => 'Usuario desactivado con éxito',
            'usuario' => $user,
        ], 200);
    }

    // Obtener todos los usuarios (solo para admin)
    public function getUsersAdmin()
    {
        $users = User::with('role')
            ->whereHas('role', function ($q) {
                $q->whereIn('name', ['Terapeuta', 'Barra']);
            })
            ->orderBy('id', 'desc')
            ->get();
        return response()->json([
            'status' => 1,
            'message' => 'Usuarios obtenidos con éxito',
            'usuarios' => $users,
        ], 200);
    }

    //* Obtener los emails de los usuarios
    private function getEmailsToNotify($id_users)
    {
        $cliente = User::find($id_users); // Obtener el cliente
        $administradores = User::whereHas('role', fn($q) => $q->where('name', 'Admin'))->pluck('email')->toArray(); // Obtener los administradores

        if ($cliente && $cliente->email) { // Verificar si el cliente tiene un email
            // Agregar el email del cliente a la lista de correos
            $correos = $administradores; // Iniciar la lista de correos con los administradores
            $correos[] = $cliente->email; // Agregar el email del cliente
            // Enviar el correo al cliente
            return $correos;
        }
        return $administradores; // Si no hay cliente, solo devolver los administradores
    }
}
