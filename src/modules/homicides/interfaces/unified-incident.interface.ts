export interface UnifiedIncident {
  id: string;
  lat: number;
  lng: number;
  department: string;
  address: string;
  date: string;
  description: string;
  source?: string;
  gender: string;
  age: string | number;
  weapon: string;
  origin: 'external' | 'admin';
}
