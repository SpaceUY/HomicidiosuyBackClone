export interface Incident {
  id: number;
  lat: number;
  lon: number;
  dept: string;
  address: string;
  date: string;
  desc: string;
  source?: string;
  gender: string;
  age: string | number;
  weapon: string;
}

export interface BarrioData {
  name: string;
  count: number;
}

export interface DepartmentCrimes {
  total: number;
  barrios: BarrioData[];
}

export interface Demographics {
  men: number;
  women: number;
  minors: number;
}

export interface HomicideData {
  crimes: Record<string, DepartmentCrimes>;
  demographics: Demographics;
  incidents: Incident[];
  lastUpdate: string;
}

export interface HistoricalData {
  incidents: Incident[];
}

export interface GeoJsonFeature {
  type: 'Feature';
  properties: Record<string, unknown>;
  geometry: {
    type: string;
    coordinates: number[][][] | number[][][][];
  };
}

export interface GeoJsonData {
  type: 'FeatureCollection';
  features: GeoJsonFeature[];
}

export interface CounterResponse {
  status: string;
  count: number;
}
