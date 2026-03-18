export type Branch = {
  id: string;
  name: string;
  city: string;
  district: string;
  address: string;
  phone?: string;
  hours?: string;
  latitude: number;
  longitude: number;
};

export type BranchFilters = {
  query: string;
  city: string;
  district: string;
};

export type BranchApiRecord = {
  id?: unknown;
  name?: unknown;
  city?: unknown;
  district?: unknown;
  address?: unknown;
  phone?: unknown;
  hours?: unknown;
  latitude?: unknown;
  longitude?: unknown;
};

export type BurgerKingSiteRecord = {
  lat?: unknown;
  lng?: unknown;
  data?: {
    title?: unknown;
    address?: unknown;
    city?: unknown;
    county?: unknown;
  };
};
