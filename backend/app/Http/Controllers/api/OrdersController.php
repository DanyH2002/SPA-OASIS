<?php

namespace App\Http\Controllers\api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Order;
use App\Models\Menu;
use App\Models\User;

class OrdersController extends Controller
{
    // Agregar orden (cliente/miembro)
    public function storeClient(Request $request)
    {
        return $this->storeOrder($request, $request->user());
    }

    // Ver ordenes propias (cliente/miembro)
    public function indexClient(Request $request)
    {
        $orders = Order::with(['menu'])
            ->where('id_users', $request->user()->id)
            ->orderBy('order_date', 'desc')
            ->get();

        return response()->json([
            'status' => 1,
            'message' => 'Órdenes obtenidas con éxito',
            'data' => $orders,
        ], 200);
    }

    // Cancelar ordenes propias (cliente/miembro)
    public function cancelClient($id, Request $request)
    {
        $order = Order::where('id', $id)
            ->where('id_users', $request->user()->id)
            ->first();

        if (!$order) {
            return response()->json([
                'status' => 0,
                'message' => 'Orden no encontrada',
            ], 404);
        }

        // Solo se puede cancelar si esta pendiente
        if ($order->status !== 'Pendiente') {
            return response()->json([
                'status' => 0,
                'message' => 'Solo se pueden cancelar órdenes pendientes',
            ], 400);
        }

        $order->status = 'Cancelada';
        $order->save();

        return response()->json([
            'status' => 1,
            'message' => 'Orden cancelada con éxito',
            'data' => $order,
        ], 200);
    }

    // Agregar orden (barra)
    public function storeBar(Request $request)
    {
        $request->validate([
            'client_email' => 'required|email|exists:users,email',
        ]);

        $client = User::where('email', $request->client_email)->first();

        if (!$client || !in_array($client->role->name, ['Cliente', 'Miembro'])) {
            return response()->json([
                'status' => 0,
                'message' => 'El correo no pertenece a un cliente válido',
            ], 400);
        }

        return $this->storeOrder($request, $client);
    }

    // Ver todas las ordenes (barra)
    public function indexBar()
    {
        $orders = Order::with(['user', 'menu'])
            ->orderBy('order_date', 'desc')
            ->get();

        return response()->json([
            'status' => 1,
            'message' => 'Órdenes obtenidas con éxito',
            'data' => $orders,
        ], 200);
    }

    // Editar status de orden (barra)
    public function updateStatusBar($id, Request $request)
    {
        $request->validate([
            'status' => 'required|in:Pendiente,Entregada,Cancelada',
        ]);

        $order = Order::find($id);
        if (!$order) {
            return response()->json([
                'status' => 0,
                'message' => 'Orden no encontrada',
            ], 404);
        }

        $order->status = $request->status;
        $order->save();

        return response()->json([
            'status' => 1,
            'message' => 'Status actualizado con éxito',
            'data' => $order,
        ], 200);
    }

    //? Agregar orden
    private function storeOrder(Request $request, User $client)
    {
        $request->validate([
            'id_menu' => 'required|exists:menu,id',
            'quantity' => 'required|integer|min:1',
        ]);

        // 1. Obtener el menu
        $menu = Menu::find($request->id_menu);

        if (!$menu || !$menu->active) {
            return response()->json([
                'status' => 0,
                'message' => 'El menú no existe o está inactivo',
            ], 400);
        }

        // 2. Calcular
        $quantity = $request->quantity;
        $unitPrice = $menu->price;
        $subtotal = $unitPrice * $quantity;

        // 3. Descuento a miembros
        $discountPercent = $client->role->discount_percent ?? 0;
        $discountAmount = $subtotal * ($discountPercent / 100);
        $totalPrice = $subtotal - $discountAmount;

        // 4. Crear la orden
        $order = new Order();
        $order->id_users = $client->id;
        $order->id_menu = $menu->id;
        $order->quantity = $quantity;
        $order->unit_price = $unitPrice;
        $order->subtotal = $subtotal;
        $order->discount_percent = $discountPercent;
        $order->discount_amount = $discountAmount;
        $order->total_price = $totalPrice;
        $order->order_date = now()->toDateString();
        $order->status = 'Pendiente';
        $order->save();

        // Cargar relaciones para la respuesta
        $order->load(['user', 'menu']);

        return response()->json([
            'status' => 1,
            'message' => 'Orden creada con éxito',
            'data' => $order,
        ], 201);
    }
}
