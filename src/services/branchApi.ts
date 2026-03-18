import type { Branch, BranchApiRecord, BurgerKingSiteRecord } from '../types/branch';

const GENERATED_DATA_URL = `${import.meta.env.BASE_URL}data/burger-king-branches.generated.json`;
const SAMPLE_DATA_URL = `${import.meta.env.BASE_URL}data/burger-king-branches.sample.json`;
const OFFICIAL_RESTAURANT_API_URL = 'https://www.burgerking.com.tr/Restaurants/GetRestaurants/';

function isString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function toNumber(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === 'string') {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }

  return null;
}

function normalizeRecord(record: BranchApiRecord): Branch | null {
  const latitude = toNumber(record.latitude);
  const longitude = toNumber(record.longitude);

  if (
    !isString(record.id) ||
    !isString(record.name) ||
    !isString(record.city) ||
    !isString(record.district) ||
    !isString(record.address) ||
    latitude === null ||
    longitude === null
  ) {
    return null;
  }

  return {
    id: record.id.trim(),
    name: record.name.trim(),
    city: record.city.trim(),
    district: record.district.trim(),
    address: record.address.trim(),
    phone: isString(record.phone) ? record.phone.trim() : undefined,
    hours: isString(record.hours) ? record.hours.trim() : undefined,
    latitude,
    longitude,
  };
}

function normalizeBurgerKingSiteRecord(record: BurgerKingSiteRecord, index: number): Branch | null {
  const latitude = toNumber(record.lat);
  const longitude = toNumber(record.lng);
  const data = record.data;

  if (
    !data ||
    !isString(data.title) ||
    !isString(data.address) ||
    !isString(data.city) ||
    !isString(data.county) ||
    latitude === null ||
    longitude === null
  ) {
    return null;
  }

  const id = `${data.city}-${data.county}-${data.title}-${index}`
    .toLocaleLowerCase('tr-TR')
    .replace(/[^a-z0-9ığüşöç-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

  return {
    id,
    name: data.title.trim(),
    city: data.city.trim(),
    district: data.county.trim(),
    address: data.address.trim(),
    latitude,
    longitude,
  };
}

async function fetchJsonFrom(url: string) {
  const response = await fetch(url, {
    headers: {
      Accept: 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(
      `Şube verisi yüklenemedi. HTTP ${response.status} döndü (${response.statusText || 'bilinmeyen hata'}).`
    );
  }

  const payload: unknown = await response.json();
  return payload;
}

function normalizePayload(payload: unknown) {
  if (!Array.isArray(payload)) {
    throw new Error('Şube verisi beklenen JSON dizi yapısında değil.');
  }

  const officialStyleBranches = payload
    .map((item, index) => normalizeBurgerKingSiteRecord(item as BurgerKingSiteRecord, index))
    .filter(Boolean) as Branch[];

  if (officialStyleBranches.length > 0) {
    return officialStyleBranches;
  }

  const directBranches = payload
    .map((item) => normalizeRecord(item as BranchApiRecord))
    .filter(Boolean) as Branch[];

  if (directBranches.length > 0) {
    return directBranches;
  }

  throw new Error('Geçerli şube kaydı bulunamadı. JSON şemasını kontrol edin.');
}

async function tryFetch(url: string) {
  try {
    return await fetchJsonFrom(url);
  } catch {
    return null;
  }
}

export async function fetchBranches(
  sourceUrl = import.meta.env.VITE_BRANCHES_DATA_URL || GENERATED_DATA_URL
) {
  const candidateUrls = [
    sourceUrl,
    GENERATED_DATA_URL,
    SAMPLE_DATA_URL,
    OFFICIAL_RESTAURANT_API_URL,
  ];

  for (const url of candidateUrls) {
    const payload = await tryFetch(url);
    if (!payload) {
      continue;
    }

    try {
      const branches = normalizePayload(payload);
      if (branches.length > 0) {
        return branches;
      }
    } catch {
      continue;
    }
  }

  throw new Error(
    'Burger King şube verisi yüklenemedi. Resmi API boş döndü ve yerel JSON kaynakları bulunamadı.'
  );
}
