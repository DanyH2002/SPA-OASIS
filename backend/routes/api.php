<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AdministratorController;
use App\Http\Controllers\InventoryController;
use App\Http\Controllers\MaintenanceController;
use App\Http\Controllers\MenuController;
use App\Http\Controllers\OrdersController;
use App\Http\Controllers\ReservationsController;
use App\Http\Controllers\ServicesController;
use App\Http\Controllers\UsersController;


// Route::get('/user', function (Request $request) {
// return $request->user();
// })->middleware('auth:sanctum');

//* Rutas publicas
Route::post('/register', [UsersController::class, 'register']);
Route::post('/login', [UsersController::class, 'login']);

//* Rutas con token
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [UsersController::class, 'logout']);
    Route::put('/profile/{id}', [UsersController::class, 'updateProfile']);

    //! Menu y Servicios
    Route::get('/menu', [MenuController::class, 'getMenu']);
    Route::get('/services', [ServicesController::class, 'getService']);

    Route::middleware('role:Cliente|Miembro')->group(function () {
        // Reservaciones propias
        Route::post('/reservations', [ReservationsController::class, 'storeClient']);
        Route::get('/reservations', [ReservationsController::class, 'indexClient']);
        Route::put('/reservations/{id}/cancel', [ReservationsController::class, 'cancelClient']);

        // Ordenes propias
        Route::post('/orders', [OrdersController::class, 'storeClient']);
        Route::get('/orders', [OrdersController::class, 'indexClient']);
        Route::put('/orders/{id}/cancel', [OrdersController::class, 'cancelClient']);
    });

    //TODO: Rutas de Barra
    Route::middleware('role:Barra')->group(function () {
        Route::prefix('bar')->group(function () {
            Route::post('/orders', [OrdersController::class, 'storeBar']);
            Route::get('/orders', [OrdersController::class, 'indexBar']);
            Route::put('/orders/{id}/status', [OrdersController::class, 'updateStatusBar']);
        });
    });

    //TODO: Rutas de Terapeute
    Route::middleware('role:Terapeuta')->group(function () {
        Route::prefix('therapist')->group(function () {
            Route::post('/reservations', [ReservationsController::class, 'storeTherapist']);
            Route::get('/reservations', [ReservationsController::class, 'indexTherapist']);
            Route::put('/reservations/{id}', [ReservationsController::class, 'updateTherapist']);
            Route::delete('/reservations/{id}', [ReservationsController::class, 'cancelTherapist']);
        });
    });

    //TODO: Rutas de Administrador
    Route::middleware('role:Admin')->group(function () {
        Route::prefix('admin')->group(function () {

            // Usuarios (crear terapeutas/barra)
            Route::post('/users', [UsersController::class, 'registerFromAdmin']);
            Route::put('/users/{id}/disable', [UsersController::class, 'disableUser']);

            // Menú (CRUD admin)
            Route::get('/menu', [MenuController::class, 'getMenuAdmin']);
            Route::post('/menu', [MenuController::class, 'addMenu']);
            Route::put('/menu/{id}', [MenuController::class, 'updateMenu']);
            Route::delete('/menu/{id}', [MenuController::class, 'deleteMenu']);
            Route::put('/menu/{id}/restore', [MenuController::class, 'restoreMenu']);

            // Servicios (CRUD admin)
            Route::get('/services', [ServicesController::class, 'getServiceAdmin']);
            Route::post('/services', [ServicesController::class, 'addService']);
            Route::put('/services/{id}', [ServicesController::class, 'updateService']);
            Route::delete('/services/{id}', [ServicesController::class, 'deleteService']);
            Route::put('/services/{id}/restore', [ServicesController::class, 'restoreService']);

            // Mantenimiento y Archivos
            Route::get('/maintenance', [MaintenanceController::class, 'getMaintenance']);
            Route::post('/maintenance', [MaintenanceController::class, 'addMaintenance']);
            Route::get('/maintenance/{id}/view', [MaintenanceController::class, 'viewFile']);
            Route::get('/maintenance/{id}/download', [MaintenanceController::class, 'downloadFile']);

            // Inventario SPA
            Route::get('/inventory/spa', [InventoryController::class, 'getInventorySpa']);
            Route::post('/inventory/spa', [InventoryController::class, 'addInventorySpa']);
            Route::put('/inventory/spa/{id}', [InventoryController::class, 'updateInventorySpa']);
            Route::delete('/inventory/spa/{id}', [InventoryController::class, 'deleteInventorySpa']);
            Route::put('/inventory/spa/{id}/restore', [InventoryController::class, 'restoreInventorySpa']);

            // Inventario CAFE
            Route::get('/inventory/cafe', [InventoryController::class, 'getInventoryCafe']);
            Route::post('/inventory/cafe', [InventoryController::class, 'addInventoryCafe']);
            Route::put('/inventory/cafe/{id}', [InventoryController::class, 'updateInventoryCafe']);
            Route::delete('/inventory/cafe/{id}', [InventoryController::class, 'deleteInventoryCafe']);
            Route::put('/inventory/cafe/{id}/restore', [InventoryController::class, 'restoreInventoryCafe']);

            //  Ver Reservaciones
            Route::get('/reservations', [ReservationsController::class, 'indexAdmin']);

            // Dasboard
            Route::get('/clients-by-month', [AdministratorController::class, 'getClientsByMonth']);
            Route::get('/staff-totals', [AdministratorController::class, 'getStaffTotals']);
            Route::get('/top-services', [AdministratorController::class, 'getTopServices']);
            Route::get('/top-menu', [AdministratorController::class, 'getTopMenu']);
            Route::get('/inventory-totals', [AdministratorController::class, 'getInventoryTotals']);
            Route::get('/maintenance-totals', [AdministratorController::class, 'getMaintenanceTotals']);
        });
    });
});
