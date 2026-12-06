export interface Service {
  id: number;
  name: string;
  description: string;
  price: string;
  image: string;
  status: 'Activo' | 'Inactivo';
}
