export interface InventoryItem {
  id: number;
  name: string;
  quantity: number;
  minimun_quantity: number;
  unit_price: string;
  type: 'spa' | 'cafe';
  purchase_date: string;
  active: boolean;
}
