<?php

namespace App\Http\Controllers\api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Reservation;
use App\Models\Service;
use App\Models\User;
use App\Http\Controllers\FuncionesController as Email;


class ReservationsController extends Controller
{
    // Crear reservación (cliente/miembro)
    public function storeClient(Request $request)
    {
        $request->validate([
            'id_services' => 'required|exists:services,id',
            'date' => 'required|date|after:now',
        ]);

        $service = Service::find($request->id_services);
        if (!$service) {
            return response()->json([
                'status' => 0,
                'message' => 'El servicio con ese ID no existe'
            ], 404); // 404 Not Found
        }
        if (!$service || $service->status !== 'Activo') {
            return response()->json([
                'status' => 0,
                'message' => 'El servicio no está disponible',
            ], 400);
        }

        // Asignar terapeuta automaticamente
        $therapist = $this->assignTherapist($request->date);
        if (!$therapist) {
            return response()->json([
                'status' => 0,
                'message' => 'No hay terapeutas disponibles para esa fecha',
            ], 400);
        }

        // Calcular precio
        $client = $request->user();
        $subtotal = $service->price;
        $discountPercent = $client->role->discount_percent ?? 0;
        $discountAmount = $subtotal * ($discountPercent / 100);
        $totalPrice = $subtotal - $discountAmount;

        // Hacer reserva
        $reservation = new Reservation();
        $reservation->id_users = $client->id;
        $reservation->id_therapist = $therapist->id;
        $reservation->id_services = $service->id;
        $reservation->date = $request->date;
        $reservation->subtotal = $subtotal;
        $reservation->discount_percent = $discountPercent;
        $reservation->discount_amount = $discountAmount;
        $reservation->total_price = $totalPrice;
        $reservation->status = 'No Pagado';
        $reservation->save();
        $reservation->load(['user', 'therapist', 'service']);

        // Enviar correo de reserva creada
        $this->notifyReservation(
            $reservation,
            'Reserva creada en OASIS',
            'Tu reserva para el servicio "' . $service->name . '" ha sido creada con éxito.
            Fecha: ' . $reservation->date . '
            Terapeuta: ' . $therapist->name . ' ' . $therapist->last_name . '
            Total a pagar: $' . number_format($totalPrice, 2) . '
            Status: No Pagado'
        );

        return response()->json([
            'status' => 1,
            'message' => 'Reserva creada con éxito',
            'data' => $reservation,
        ], 201);
    }

    // Ver reservas propias (cliente/miembro)
    public function indexClient(Request $request)
    {
        $reservations = Reservation::with(['therapist', 'service', 'cancelledBy'])
            ->where('id_users', $request->user()->id)
            ->orderBy('date', 'desc')
            ->get();

        return response()->json([
            'status' => 1,
            'message' => 'Reservas obtenidas con éxito',
            'data' => $reservations,
        ], 200);
    }

    // Cancelar reserva propia (cliente/miembro)
    public function cancelClient($id, Request $request)
    {
        $reservation = Reservation::where('id', $id)
            ->where('id_users', $request->user()->id)
            ->first();

        if (!$reservation) {
            return response()->json([
                'status' => 0,
                'message' => 'Reserva no encontrada',
            ], 404);
        }

        if ($reservation->status !== 'No Pagado') {
            return response()->json([
                'status' => 0,
                'message' => 'Solo se pueden cancelar reservas pendientes de pago',
            ], 400);
        }

        $reservation->status = 'Cancelado';
        $reservation->cancelled_by = $request->user()->id;
        $reservation->cancelled_at = now();
        $reservation->save();
        $reservation->load(['therapist', 'service', 'cancelledBy']);

        // Enviar correo de cancelación
        $this->notifyReservation(
            $reservation,
            'Reserva cancelada en OASIS',
            'Tu reserva para el servicio "' . $reservation->service->name . '" ha sido cancelada.
            Fecha: ' . $reservation->date . '
            Si tienes dudas, contacta con nosotros.'
        );

        return response()->json([
            'status' => 1,
            'message' => 'Reserva cancelada con éxito',
            'data' => $reservation,
        ], 200);
    }

    // Crear reservación (terapeuta elige cliente)
    public function storeTherapist(Request $request)
    {
        $request->validate([
            'client_email' => 'required|email|exists:users,email',
            'id_services' => 'required|exists:services,id',
            'date' => 'required|date|after:now',
        ]);

        // Verificar que el cliente exista
        $client = User::with('role')->where('email', $request->client_email)->first();
        if (!$client || !in_array($client->role->name, ['Cliente', 'Miembro'])) {
            return response()->json([
                'status' => 0,
                'message' => 'El usuario no es un cliente válido',
            ], 400);
        }

        $service = Service::find($request->id_services);
        if (!$service || $service->status !== 'Activo') {
            return response()->json([
                'status' => 0,
                'message' => 'El servicio no está disponible',
            ], 400);
        }

        // Verificar que el terapeuta no tenga otra reserva en esa fecha/hora
        $conflict = Reservation::where('id_therapist', $request->user()->id)
            ->where('date', $request->date)
            ->whereIn('status', ['No Pagado', 'Pagado'])
            ->exists();

        if ($conflict) {
            return response()->json([
                'status' => 0,
                'message' => 'Ya tienes una reserva en esa fecha/hora',
            ], 400);
        }

        // Calcular
        $subtotal = $service->price;
        $discountPercent = $client->role->discount_percent ?? 0;
        $discountAmount = $subtotal * ($discountPercent / 100);
        $totalPrice = $subtotal - $discountAmount;

        $reservation = new Reservation();
        $reservation->id_users = $client->id;
        $reservation->id_therapist = $request->user()->id;
        $reservation->id_services = $service->id;
        $reservation->date = $request->date;
        $reservation->subtotal = $subtotal;
        $reservation->discount_percent = $discountPercent;
        $reservation->discount_amount = $discountAmount;
        $reservation->total_price = $totalPrice;
        $reservation->status = 'No Pagado';
        $reservation->save();
        $reservation->load(['user', 'therapist', 'service']);

        // Notificar al cliente de la reserva creada por el terapeuta
        $this->notifyReservation(
            $reservation,
            'Reserva creada en OASIS',
            'Tu reserva para el servicio "' . $service->name . '" ha sido creada con éxito.
            Fecha: ' . $reservation->date . '
            Terapeuta: ' . $request->user()->name . ' ' . $request->user()->last_name . '
            Total a pagar: $' . number_format($totalPrice, 2) . '
            Status: No Pagado'
        );

        return response()->json([
            'status' => 1,
            'message' => 'Reserva creada con éxito',
            'data' => $reservation,
        ], 201);
    }

    // Ver reservas asignadas (terapeuta) - solo activas
    public function indexTherapist(Request $request)
    {
        $reservations = Reservation::with(['user', 'service'])
            ->where('id_therapist', $request->user()->id)
            ->whereIn('status', ['No Pagado', 'Pagado'])
            ->orderBy('date', 'asc')
            ->get();

        return response()->json([
            'status' => 1,
            'message' => 'Reservas asignadas obtenidas con éxito',
            'data' => $reservations,
        ], 200);
    }

    // Actualizar reserva asignada (terapeuta): solo fecha o status
    public function updateTherapist($id, Request $request)
    {
        $reservation = Reservation::where('id', $id)
            ->where('id_therapist', $request->user()->id)
            ->first();

        if (!$reservation) {
            return response()->json([
                'status' => 0,
                'message' => 'Reserva no encontrada',
            ], 404);
        }

        if (!in_array($reservation->status, ['No Pagado', 'Pagado'])) {
            return response()->json([
                'status' => 0,
                'message' => 'No se puede editar una reserva cancelada',
            ], 400);
        }

        $request->validate([
            'date' => 'sometimes|date|after:now',
            'status' => 'sometimes|in:Pagado,Cancelado',
        ]);

        // Si cambia fecha, verificar que no choque con otra del mismo terapeuta
        if ($request->has('date') && $request->date !== $reservation->date->toDateTimeString()) {
            $conflict = Reservation::where('id_therapist', $request->user()->id)
                ->where('date', $request->date)
                ->where('id', '!=', $id)
                ->whereIn('status', ['No Pagado', 'Pagado'])
                ->exists();

            if ($conflict) {
                return response()->json([
                    'status' => 0,
                    'message' => 'Ya tienes una reserva en esa fecha/hora',
                ], 400);
            }
            $reservation->date = $request->date;
        }

        // Si el terapeuta cancela, reasignar a otro
        if ($request->has('status') && $request->status === 'Cancelado') {
            return $this->reassignTherapist($reservation, $request->user()->id);
        }

        if ($request->has('status')) {
            $reservation->status = $request->status;
        }

        $reservation->save();
        $reservation->load(['user', 'therapist', 'service']);

        // Notificar cambio de estatus
        if ($request->has('status') && $request->status === 'Pagado') {
            $this->notifyReservation(
                $reservation,
                'Reserva pagada en OASIS',
                'Tu reserva para el servicio "' . $reservation->service->name . '" ha sido marcada como pagada.
                Fecha: ' . $reservation->date . '
                Total pagado: $' . number_format($reservation->total_price, 2) . '
                ¡Gracias por tu preferencia!'
            );
        }

        return response()->json([
            'status' => 1,
            'message' => 'Reserva actualizada con éxito',
            'data' => $reservation,
        ], 200);
    }

    // Eliminar reserva asignada (terapeuta) -> reasigna
    public function cancelTherapist($id, Request $request)
    {
        $reservation = Reservation::where('id', $id)
            ->where('id_therapist', $request->user()->id)
            ->first();

        if (!$reservation) {
            return response()->json([
                'status' => 0,
                'message' => 'Reserva no encontrada',
            ], 404);
        }

        if (!in_array($reservation->status, ['No Pagado', 'Pagado'])) {
            return response()->json([
                'status' => 0,
                'message' => 'La reserva ya está cancelada',
            ], 400);
        }

        return $this->reassignTherapist($reservation, $request->user()->id);
    }

    // Ver todas las reservas (admin)
    public function indexAdmin()
    {
        $reservations = Reservation::with(['user', 'therapist', 'service', 'cancelledBy'])
            ->orderBy('date', 'desc')
            ->get();

        return response()->json([
            'status' => 1,
            'message' => 'Todas las reservas obtenidas con éxito',
            'data' => $reservations,
        ], 200);
    }

    // Asignar terapeuta
    private function assignTherapist($date)
    {
        $therapists = User::whereHas('role', function ($q) {
            $q->where('name', 'Terapeuta');
        })
            ->where('active', true)
            ->withCount(['reservationsAsTherapist' => function ($q) {
                $q->whereIn('status', ['No Pagado', 'Pagado']);
            }])
            ->orderBy('reservations_as_therapist_count', 'asc')
            ->orderBy('id', 'asc')
            ->get();

        // Verificar disponibilidad de terapeuta
        foreach ($therapists as $therapist) {
            $conflict = Reservation::where('id_therapist', $therapist->id)
                ->where('date', $date)
                ->whereIn('status', ['No Pagado', 'Pagado'])
                ->exists();

            if (!$conflict) {
                return $therapist;
            }
        }

        return null; // TODO: ocupados en esa fecha
    }

    // Reasignar terapeuta
    private function reassignTherapist(Reservation $reservation, $cancelledByUserId)
    {
        $oldTherapistId = $reservation->id_therapist;

        // Buscar otro terapeuta disponible (excluyendo al que libera)
        $therapists = User::whereHas('role', function ($q) {
            $q->where('name', 'Terapeuta');
        })
            ->where('active', true)
            ->where('id', '!=', $oldTherapistId)
            ->withCount(['reservationsAsTherapist' => function ($q) {
                $q->whereIn('status', ['No Pagado', 'Pagado']);
            }])
            ->orderBy('reservations_as_therapist_count', 'asc')
            ->orderBy('id', 'asc')
            ->get();

        // Elegir el primero sin conflicto en esa fecha
        $newTherapist = null;
        foreach ($therapists as $therapist) {
            $conflict = Reservation::where('id_therapist', $therapist->id)
                ->where('date', $reservation->date->format('Y-m-d H:i:s')) // <-- Formateado
                ->whereIn('status', ['No Pagado', 'Pagado'])
                ->exists();

            if (!$conflict) {
                $newTherapist = $therapist;
                break;
            }
        }

        if (!$newTherapist) {
            // No hay otro terapeuta disponible: cancelar y registrar quién
            $reservation->status = 'Cancelado';
            $reservation->cancelled_by = $cancelledByUserId;
            $reservation->cancelled_at = now();
            $reservation->save();

            $reservation->load(['user', 'therapist', 'service', 'cancelledBy']);

            return response()->json([
                'status' => 1,
                'message' => 'Reserva cancelada. No hay otro terapeuta disponible para reasignar.',
                'data' => $reservation,
            ], 200);
        }

        // Reasignar al nuevo terapeuta y volver a estado pendiente
        $reservation->id_therapist = $newTherapist->id;
        $reservation->status = 'No Pagado';
        $reservation->save();
        $reservation->load(['user', 'therapist', 'service']);

        // Notificar reasignación al cliente
        $this->notifyReservation(
            $reservation,
            'Reserva reasignada en OASIS',
            'Tu reserva para el servicio "' . $reservation->service->name . '" ha sido reasignada.
            Fecha: ' . $reservation->date . '
            Nuevo terapeuta: ' . $newTherapist->name . ' ' . $newTherapist->last_name . '
            Total a pagar: $' . number_format($reservation->total_price, 2) . '
            Status: No Pagado'
        );

        return response()->json([
            'status' => 1,
            'message' => 'Reserva reasignada al terapeuta ' . $newTherapist->name,
            'data' => $reservation,
        ], 200);
    }

    //* Obtener los emails de los usuarios
    private function getEmailsToNotify($id_users)
    {
        $cliente = User::find($id_users);
        $administradores = User::whereHas('role', fn($q) => $q->where('name', 'Admin'))->pluck('email')->toArray();

        if ($cliente && $cliente->email) {
            $correos = $administradores;
            $correos[] = $cliente->email;
            return $correos;
        }
        return $administradores;
    }

    // Enviar correo de notificación de reserva
    private function notifyReservation(Reservation $reservation, string $subject, string $body)
    {
        $emails = $this->getEmailsToNotify($reservation->id_users);

        Email::sendEmail(
            $emails,
            $subject,
            $body
        );
    }
}
