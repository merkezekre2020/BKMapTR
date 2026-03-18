import type { ChangeEvent } from 'react';
import type { Branch, BranchFilters } from '../types/branch';
import { uniqueSortedValues } from '../lib/branchFilters';

type SidebarProps = {
  allBranches: Branch[];
  branches: Branch[];
  filters: BranchFilters;
  onFiltersChange: (filters: BranchFilters) => void;
  onReset: () => void;
  onBranchSelect: (branch: Branch) => void;
  selectedBranchId: string | null;
};

export function Sidebar({
  allBranches,
  branches,
  filters,
  onFiltersChange,
  onReset,
  onBranchSelect,
  selectedBranchId,
}: SidebarProps) {
  const cities = uniqueSortedValues(allBranches, 'city');
  const districts = uniqueSortedValues(
    allBranches.filter((branch) => !filters.city || branch.city === filters.city),
    'district'
  );

  const handleFieldChange =
    (field: keyof BranchFilters) => (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      const nextValue = event.target.value;
      onFiltersChange({
        ...filters,
        [field]: nextValue,
        ...(field === 'city' ? { district: '' } : null),
      });
    };

  return (
    <aside className="sidebar">
      <div className="sidebar__hero">
        <p className="eyebrow">Türkiye genelinde şube takibi</p>
        <h1>Burger King şubelerini harita üzerinde bulun.</h1>
        <p className="sidebar__description">
          Şehir, ilçe veya anahtar kelime ile arayın. Cluster desteği sayesinde yoğun bölgelerde
          harita okunaklı kalır.
        </p>
      </div>

      <section className="panel">
        <div className="panel__header">
          <h2>Arama ve filtreler</h2>
          <button type="button" className="text-button" onClick={onReset}>
            Sıfırla
          </button>
        </div>

        <label className="field">
          <span>Şube, şehir veya ilçe ara</span>
          <input
            type="search"
            value={filters.query}
            onChange={handleFieldChange('query')}
            placeholder="Örn. Kadıköy, İstanbul, Kızılay"
          />
        </label>

        <div className="field-grid">
          <label className="field">
            <span>İl</span>
            <select value={filters.city} onChange={handleFieldChange('city')}>
              <option value="">Tüm iller</option>
              {cities.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>İlçe</span>
            <select value={filters.district} onChange={handleFieldChange('district')}>
              <option value="">Tüm ilçeler</option>
              {districts.map((district) => (
                <option key={district} value={district}>
                  {district}
                </option>
              ))}
            </select>
          </label>
        </div>
      </section>

      <section className="panel panel--stats">
        <div>
          <strong>{branches.length}</strong>
          <span>gösterilen şube</span>
        </div>
        <div>
          <strong>{cities.length}</strong>
          <span>şehir</span>
        </div>
      </section>

      <section className="panel panel--list">
        <div className="panel__header">
          <h2>Şube listesi</h2>
          <span>{branches.length} sonuç</span>
        </div>

        <div className="branch-list" role="list">
          {branches.map((branch) => (
            <button
              key={branch.id}
              type="button"
              className={`branch-card ${selectedBranchId === branch.id ? 'branch-card--active' : ''}`}
              onClick={() => onBranchSelect(branch)}
            >
              <div className="branch-card__title-row">
                <strong>{branch.name}</strong>
                <span>
                  {branch.city} / {branch.district}
                </span>
              </div>
              <p>{branch.address}</p>
              <div className="branch-card__meta">
                {branch.phone ? <span>{branch.phone}</span> : <span>Telefon bilgisi yok</span>}
                {branch.hours ? <span>{branch.hours}</span> : <span>Çalışma saati yok</span>}
              </div>
            </button>
          ))}
        </div>
      </section>
    </aside>
  );
}
