<?php

namespace App\Http\Controllers\api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Inventory;

class InventoryController extends Controller
{
    // Ver inventario SPA
    public function getInventorySpa()
    {
        $inventory = Inventory::getInventoryByType('spa')->get();

        return response()->json([
            'status' => 1,
            'message' => 'Inventario SPA obtenido exitosamente',
            'data' => $inventory,
        ], 200);
    }

    // ver inventarioo CAFE
    public function getInventoryCafe()
    {
        $inventory = Inventory::getInventoryByType('cafe')->get();

        return response()->json([
            'status' => 1,
            'message' => 'Inventario Café obtenido exitosamente',
            'data' => $inventory,
        ], 200);
    }

    // Agregar inventario SPA
    public function addInventorySpa(Request $request)
    {
        return $this->addInventory($request, 'spa');
    }

    // Agregar inventario CAFE
    public function addInventoryCafe(Request $request)
    {
        return $this->addInventory($request, 'cafe');
    }

    // Metodo para agregar
    private function addInventory(Request $request, string $type)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'quantity' => 'required|integer|min:0',
            'minimun_quantity' => 'required|integer|min:0',
            'unit_price' => 'required|numeric|min:0',
            'purchase_date' => 'required|date',
        ]);

        $inventory = new Inventory();
        $inventory->name             = $request->name;
        $inventory->quantity         = $request->quantity;
        $inventory->minimun_quantity = $request->minimun_quantity;
        $inventory->unit_price       = $request->unit_price;
        $inventory->type             = $type;
        $inventory->purchase_date    = $request->purchase_date;
        $inventory->save();

        return response()->json([
            'status' => 1,
            'message' => 'Inventario agregado exitosamente',
            'type' => $type,
            'data' => $inventory,
        ], 201);
    }

    // Actualizar inventario SPA
    public function updateInventorySpa($id, Request $request)
    {
        return $this->updateInventory($id, $request, 'spa');
    }

    // Actualizar inventario CAFE
    public function updateInventoryCafe($id, Request $request)
    {
        return $this->updateInventory($id, $request, 'cafe');
    }

    // Metodo para actualizar
    private function updateInventory($id, Request $request, string $type)
    {
        $inventory = Inventory::where('id', $id)->where('type', $type)->first();

        if (!$inventory) {
            return response()->json([
                'status' => 0,
                'message' => 'Registro no encontrado',
            ], 404);
        }

        $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'quantity' => 'sometimes|required|integer|min:0',
            'minimun_quantity' => 'sometimes|required|integer|min:0',
            'unit_price' => 'sometimes|required|numeric|min:0',
            'purchase_date' => 'sometimes|required|date',
        ]);

        if ($request->has('name')) {
            $inventory->name = $request->name;
        }
        if ($request->has('quantity')) {
            $inventory->quantity = $request->quantity;
        }
        if ($request->has('minimun_quantity')) {
            $inventory->minimun_quantity = $request->minimun_quantity;
        }
        if ($request->has('unit_price')) {
            $inventory->unit_price = $request->unit_price;
        }
        if ($request->has('purchase_date')) {
            $inventory->purchase_date = $request->purchase_date;
        }

        $inventory->save();

        return response()->json([
            'status' => 1,
            'message' => 'Inventario actualizado exitosamente',
            'type' => $type,
            'data' => $inventory,
        ], 200);
    }


    public function deleteInventorySpa($id)
    {
        return $this->deleteInventory($id, 'spa');
    }

    // Eliminar inventario CAFE
    public function deleteInventoryCafe($id)
    {
        return $this->deleteInventory($id, 'cafe');
    }

    // Metodo para desactivar
    private function deleteInventory($id, string $type)
    {
        $inventory = Inventory::where('id', $id)->where('type', $type)->first();

        if (!$inventory) {
            return response()->json([
                'status' => 0,
                'message' => 'Registro no encontrado',
                'type' => $type,
            ], 404);
        }

        $inventory->active = false;
        $inventory->save();

        return response()->json([
            'status' => 1,
            'message' => 'Inventario desactivado exitosamente',
            'type' => $type,
            'data' => $inventory
        ], 200);
    }

    // Activar inventartio SPA
    public function restoreInventorySpa($id)
    {
        return $this->restoreInventory($id, 'spa');
    }

    // Activar inventartio CAFE
    public function restoreInventoryCafe($id)
    {
        return $this->restoreInventory($id, 'spa');
    }

    //Metodo para activar
    private function restoreInventory($id, string $type)
    {
        $inventory = Inventory::find($id);

        if (!$inventory) {
            return response()->json([
                'status' => 0,
                'message' => 'Registro no encontrado',
            ], 404);
        }

        $inventory->active = true;
        $inventory->save();

        return response()->json([
            'status' => 1,
            'message' => 'Inventario desactivado exitosamente',
            'type' => $type,
            'data' => $inventory
        ], 200);
    }
}
