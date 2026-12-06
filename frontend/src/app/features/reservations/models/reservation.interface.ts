export interface Reservation {
  id: number;
  id_users: number;
  id_therapist: number;
  id_services: number;
  date: string;
  subtotal: string;
  discount_percent: string;
  discount_amount: string;
  total_price: string;
  status: 'No Pagado' | 'Pagado' | 'Cancelado';
  cancelled_by: number | null;
  cancelled_at: string | null;
  created_at: string;
  updated_at: string;

  // Relaciones
  service: {
    id: number;
    name: string;
    image: string;
  };
  therapist: {
    id: number;
    name: string;
    last_name: string;
  };
}
