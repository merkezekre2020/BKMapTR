import type { Branch, BranchFilters } from '../types/branch';

const normalizeText = (value: string) =>
  value
    .toLocaleLowerCase('tr-TR')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();

export function filterBranches(branches: Branch[], filters: BranchFilters) {
  const query = normalizeText(filters.query);
  const city = normalizeText(filters.city);
  const district = normalizeText(filters.district);

  return branches.filter((branch) => {
    const branchCity = normalizeText(branch.city);
    const branchDistrict = normalizeText(branch.district);
    const searchable = normalizeText(
      [branch.name, branch.address, branch.city, branch.district].join(' ')
    );

    const matchesQuery = !query || searchable.includes(query);
    const matchesCity = !city || branchCity === city;
    const matchesDistrict = !district || branchDistrict === district;

    return matchesQuery && matchesCity && matchesDistrict;
  });
}

export function uniqueSortedValues(branches: Branch[], key: 'city' | 'district') {
  return Array.from(new Set(branches.map((branch) => branch[key]))).sort((a, b) =>
    a.localeCompare(b, 'tr')
  );
}
