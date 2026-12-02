<?php

namespace App\Http\Controllers\api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Service;
use Illuminate\Support\Facades\Storage;

class ServicesController extends Controller
{
    // Ver servicios (clientes, miembros y terapeutas)
    public function getService()
    {
        $service = Service::getServices();
        return response()->json([
            'status' => 1,
            'message' => 'Servicios obtenidos con éxito',
            'data' => $service
        ], 200);
    }

    //TODOD: Funciones para administradores (Agregar, Editar, Eliminar, Activar)
    // Ver servicios (administradores)
    public function getServiceAdmin()
    {
        $service = Service::all();
        return response()->json([
            'status' => 1,
            'message' => 'Servicios obtenidos con éxito',
            'data' => $service
        ], 200);
    }

    // Agregar servicios
    public function addService(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'required|string|max:255',
            'price' => 'required|numeric',
            'image' => 'required|image|mimes:jpeg,png,jpg,gif|max:2048',
        ]);

        $path = $request->file('image')->store('services_images', 'public');

        $service = new Service();
        $service->name = $request->name;
        $service->description = $request->description;
        $service->price = $request->price;
        $service->image = $path;
        $service->status = 'Activo';

        $service->save();

        return response()->json([
            'status' => 1,
            'message' => 'Servicio agregado con éxito',
            'data' => $service
        ], 201);
    }
    // Actualizar servicios
    public function updateService($id, Request $request)
    {
        $service = Service::find($id);
        if (!$service) {
            return response()->json([
                'status' => 0,
                'message' => 'Servicio no encontrado'
            ], 404);
        }
        if ($service->status === 'Inactivo') {
            return response()->json([
                'status' => 0,
                'message' => 'No se puede editar un servicio inactivo'
            ], 400);
        }

        $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'description' => 'sometimes|string|max:255',
            'price' => 'sometimes|required|numeric',
            'image' => 'sometimes|required|image|mimes:jpeg,png,jpg,gif|max:2048'
        ]);

        // Reemplazar imagen (borrando la anterior)
        if ($request->hasFile('image')) {
            // Borrar imagen anterior si existe
            if ($service->image && Storage::disk('public')->exists($service->image)) {
                Storage::disk('public')->delete($service->image);
            }

            // Guardar la nueva imagen
            $service->image = $request->file('image')->store('services_images', 'public');
        }

        if ($request->has('name')) {
            $service->name = $request->name;
        }
        if ($request->has('description')) {
            $service->description = $request->description;
        }
        if ($request->has('price')) {
            $service->price = $request->price;
        }
        $service->save();

        return response()->json([
            'status' => 1,
            'message' => 'Servicio actualizado con éxito',
            'data' => $service
        ], 200);
    }

    // Eliminar servicios
    public function deleteService($id)
    {
        $service = Service::find($id);
        if (!$service) {
            return response()->json([
                'status' => 0,
                'message' => 'Servicio no encontrado'
            ], 404);
        }
        $service->status = 'Inactivo';
        $service->save();

        return response()->json([
            'status' => 1,
            'message' => 'Servicio eliminado con éxito',
            'data' => $service
        ], 200);
    }

    // Activar servicios
    public function restoreService($id)
    {
        $service = Service::find($id);
        if (!$service) {
            return response()->json([
                'status' => 0,
                'message' => 'Servicio no encontrado'
            ], 404);
        }
        $service->status = 'Activo';
        $service->save();

        return response()->json([
            'status' => 1,
            'message' => 'Servicio restaurado con éxito',
            'data' => $service
        ], 200);
    }
}
