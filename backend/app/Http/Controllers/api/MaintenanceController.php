<?php

namespace App\Http\Controllers\api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Maintenance;
use Illuminate\Support\Facades\Storage as Storage;

class MaintenanceController extends Controller
{
    // Ver inventario
    public function getMaintenance()
    {
        $maintenance = Maintenance::all();
        return response()->json([
            'status' => 1,
            'message' => 'Mantenimiento obtenido exitosamente',
            'data' => $maintenance,
        ], 200);
    }
    // Agregra inventario
    public function addMaintenance(Request $request)
    {
        $request->validate([
            'date' => 'required|date',
            'file' => 'required|file|mimes:pdf,xlsx,xls,csv,jpg,jpeg,png|max:10240',
            'description' => 'required|string',
        ]);

        // Guarda el archivo y genera la ruta
        $path = $request->file('file')->store('maintenance_files', 'public');

        $maintenance = new Maintenance();
        $maintenance->date = $request->date;
        $maintenance->file_path = $path;
        $maintenance->description = $request->description;
        $maintenance->save();

        return response()->json([
            'status' => 1,
            'message' => 'Mantenimiento agregado exitosamente',
            'data' => $maintenance,
        ], 201);
    }

    // Ver archivo de inventario
    public function viewFile($id)
    {
        $maintenance = Maintenance::find($id);
        if (!$maintenance) {
            return response()->json([
                'status' => 0,
                'message' => 'Registro no encontrado'
            ], 404);
        }

        // Verificar que el archivo exista en el disco
        if (!$maintenance->file_path || !Storage::disk('public')->exists($maintenance->file_path)) {
            return response()->json([
                'status' => 0,
                'message' => 'El archivo no existe'
            ], 404);
        }

        // Devolver el archivo para verlo en el navegador
        return response()->file(Storage::disk('public')->path($maintenance->file_path));
    }

    public function downloadFile($id)
    {
        $maintenance = Maintenance::find($id);
        if (!$maintenance) {
            return response()->json([
                'status' => 0,
                'message' => 'Registro no encontrado'
            ], 404);
        }

        if (!$maintenance->file_path || !Storage::disk('public')->exists($maintenance->file_path)) {
            return response()->json([
                'status' => 0,
                'message' => 'El archivo no existe'
            ], 404);
        }

        // Forzar descarga con un nombre legible
        return response()->download(
            Storage::disk('public')->path($maintenance->file_path),
            'inventario_' . $maintenance->date->format('Y-m-d') . '.' . pathinfo($maintenance->file_path, PATHINFO_EXTENSION)
        );
    }
}
