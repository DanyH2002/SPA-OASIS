export interface UserI {
  id: number;
  name: string;
  last_name: string;
  second_last_name: string | null;
  email: string;
  phone: string;
  birth_date: string;
  gender: string;
  active: boolean;
  role: {
    id: number;
    name: string;
  };
}
