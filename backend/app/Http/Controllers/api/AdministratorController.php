<?php

namespace App\Http\Controllers\api;

use Illuminate\Http\Request;
use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Order;
use App\Models\Reservation;
use App\Models\Inventory;
use App\Models\Maintenance;
use App\Models\Service;
use App\Models\Menu;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class AdministratorController extends Controller
{
    // Ver total clientes/miembos por mes
    public function getClientsByMonth()
    {
        // Ultimos 12 meses
        $data = User::whereHas('role', function ($q) {
            $q->whereIn('name', ['Cliente', 'Miembro']);
        })
            ->select(
                DB::raw("TO_CHAR(created_at, 'YYYY-MM') as month"),
                DB::raw('COUNT(*) as total')
            )
            ->where('created_at', '>=', Carbon::now()->subMonths(11)->startOfMonth())
            ->groupBy('month')
            ->orderBy('month', 'asc')
            ->get();

        return response()->json([
            'status' => 1,
            'message' => 'Clientes/Miembros por mes obtenidos',
            'data' => $data,
        ], 200);
    }

    // Ver total de terapeutas/barra
    public function getStaffTotals()
    {
        $therapists = User::whereHas('role', function ($q) {
            $q->where('name', 'Terapeuta');
        })
            ->where('active', true)
            ->count();

        $bar = User::whereHas('role', function ($q) {
            $q->where('name', 'Barra');
        })
            ->where('active', true)
            ->count();

        $clients = User::whereHas('role', function ($q) {
            $q->whereIn('name', ['Cliente', 'Miembro']);
        })
            ->where('active', true)
            ->count();

        return response()->json([
            'status' => 1,
            'message' => 'Totales de staff obtenidos',
            'data' => [
                'therapists' => $therapists,
                'bar' => $bar,
                'clients' => $clients,
            ],
        ], 200);
    }

    // Ver top 3 servicios
    public function getTopServices()
    {
        $top = Reservation::join('services', 'reservations.id_services', '=', 'services.id')
            ->select(
                'reservations.id_services',
                'services.name',
                DB::raw('COUNT(*) as total')
            )
            ->whereIn('reservations.status', ['No Pagado', 'Pagado'])
            ->groupBy('reservations.id_services', 'services.name')
            ->orderBy('total', 'desc')
            ->limit(3)
            ->get()
            ->map(function ($item) {
                return [
                    'id' => $item->id_services,
                    'name' => $item->name ?? 'Desconocido',
                    'total' => (int) $item->total,
                ];
            });

        return response()->json([
            'status' => 1,
            'message' => 'Top 3 servicios obtenidos',
            'data' => $top,
        ], 200);
    }

    // Ver top 5 productos del menu
    public function getTopMenu()
    {
        $top = Order::join('menu', 'orders.id_menu', '=', 'menu.id')
            ->select(
                'orders.id_menu',
                'menu.name',
                DB::raw('SUM(orders.quantity) as total_quantity'),
                DB::raw('SUM(orders.total_price) as total_revenue')
            )
            ->where('orders.status', '!=', 'Cancelada')
            ->groupBy('orders.id_menu', 'menu.name')
            ->orderBy('total_quantity', 'desc')
            ->limit(5)
            ->get()
            ->map(function ($item) {
                return [
                    'id' => $item->id_menu,
                    'name' => $item->name ?? 'Desconocido',
                    'total_quantity' => (int) $item->total_quantity,
                    'total_revenue' => (float) $item->total_revenue,
                ];
            });

        return response()->json([
            'status' => 1,
            'message' => 'Top 5 productos del menú obtenidos',
            'data' => $top,
        ], 200);
    }

    // Total inventario (productos)
    public function getInventoryTotals()
    {
        $spa = Inventory::where('type', 'spa')
            ->where('active', true)
            ->select(
                DB::raw('COUNT(*) as total_items'),
                DB::raw('COALESCE(SUM(quantity * unit_price), 0) as total_value'),
                DB::raw('COALESCE(SUM(quantity), 0) as total_units')
            )
            ->first();

        $cafe = Inventory::where('type', 'cafe')
            ->where('active', true)
            ->select(
                DB::raw('COUNT(*) as total_items'),
                DB::raw('COALESCE(SUM(quantity * unit_price), 0) as total_value'),
                DB::raw('COALESCE(SUM(quantity), 0) as total_units')
            )
            ->first();

        return response()->json([
            'status' => 1,
            'message' => 'Totales de inventario obtenidos',
            'data' => [
                'spa' => [
                    'total_items' => (int) $spa->total_items,
                    'total_units' => (int) $spa->total_units,
                    'total_value' => (float) $spa->total_value,
                ],
                'cafe' => [
                    'total_items' => (int) $cafe->total_items,
                    'total_units' => (int) $cafe->total_units,
                    'total_value' => (float) $cafe->total_value,
                ],
            ],
        ], 200);
    }

    // Total de mantenimiento
    public function getMaintenanceTotals()
    {
        $total = Maintenance::count();
        $thisMonth = Maintenance::whereMonth('date', Carbon::now()->month)
            ->whereYear('date', Carbon::now()->year)
            ->count();

        return response()->json([
            'status' => 1,
            'message' => 'Totales de mantenimiento obtenidos',
            'data' => [
                'total' => $total,
                'this_month' => $thisMonth,
            ],
        ], 200);
    }
}
