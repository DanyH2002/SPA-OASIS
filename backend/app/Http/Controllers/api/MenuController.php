<?php

namespace App\Http\Controllers\api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Menu;
use Illuminate\Support\Facades\Storage;

class MenuController extends Controller
{
    // Ver menu (Clientes/Miembros/Barra)
    public function getMenu()
    {
        $menu = Menu::getMenu();
        return response()->json([
            'status' => 1,
            'message' => 'Menú obtenido con éxito',
            'data' => $menu
        ], 200);
    }

    //TODOD: Funciones para administradores (Agregar, Editar, Eliminar, Activar)
    // Ver menu (Administradores)
    public function getMenuAdmin()
    {
        $menu = Menu::all();
        return response()->json([
            'status' => 1,
            'message' => 'Menú obtenido con éxito',
            'data' => $menu
        ], 200);
    }

    // Agregar menu
    public function addMenu(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'price' => 'required|numeric',
            'image' => 'required|image|mimes:jpeg,png,jpg,gif|max:2048',
        ]);

        $menu = new Menu();

        // Guardar la imagen
        $path = $request->file('image')->store('menu_images', 'public');

        $menu->name = $request->name;
        $menu->price = $request->price;
        $menu->image = $path;
        $menu->save();

        return response()->json([
            'status' => 1,
            'message' => 'Menú agregado con éxito',
            'data' => $menu
        ], 201);
    }

    // Editar menu
    public function updateMenu($id, Request $request)
    {
        $menu = Menu::find($id);
        if (!$menu) {
            return response()->json([
                'status' => 0,
                'message' => 'Menú no encontrado'
            ], 404);
        }
        if (!$menu->active) {
            return response()->json([
                'status' => 0,
                'message' => 'No se puede editar un menú inactivo'
            ], 400);
        }

        $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'price' => 'sometimes|required|numeric',
            'image' => 'sometimes|required|image|mimes:jpeg,png,jpg,gif|max:2048'
        ]);

        // Reemplazar imagen (borrando la anterior)
        if ($request->hasFile('image')) {
            // Borrar imagen anterior si existe
            if ($menu->image && Storage::disk('public')->exists($menu->image)) {
                Storage::disk('public')->delete($menu->image);
            }

            // Guardar la nueva imagen
            $menu->image = $request->file('image')->store('menu_images', 'public');
        }

        if ($request->has('name')) {
            $menu->name = $request->name;
        }
        if ($request->has('price')) {
            $menu->price = $request->price;
        }
        $menu->save();

        return response()->json([
            'status' => 1,
            'message' => 'Menú actualizado con éxito',
            'data' => $menu
        ], 200);
    }

    // Eliminar menu
    public function deleteMenu($id)
    {
        $menu = Menu::find($id);
        if (!$menu) {
            return response()->json([
                'status' => 0,
                'message' => 'Menú no encontrado'
            ], 404);
        }

        $menu->active = false;
        $menu->save();

        return response()->json([
            'status' => 1,
            'message' => 'Menú eliminado con éxito',
            'data' => $menu
        ], 200);
    }

    // Restaurar menu
    public function restoreMenu($id)
    {
        $menu = Menu::find($id);
        if (!$menu) {
            return response()->json([
                'status' => 0,
                'message' => 'Menú no encontrado'
            ], 404);
        }
        $menu->active = true;
        $menu->save();

        return response()->json([
            'status' => 1,
            'message' => 'Menú restaurado con éxito',
            'data' => $menu
        ], 200);
    }
}
