import { MenuItem } from "../../menu/models/menu.interface";

export interface OrderI {
  id: number;
  id_users: number;
  id_menu: number;
  quantity: number;
  unit_price: string;
  subtotal: string;
  discount_percent: string;
  discount_amount: string;
  total_price: string;
  order_date: string;
  status: 'Pendiente' | 'Entregada' | 'Cancelada';
  menu: MenuItem;
}
