import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Branch, BranchFilters } from './types/branch';
import { filterBranches } from './lib/branchFilters';
import { useBranches } from './hooks/useBranches';
import { Sidebar } from './components/Sidebar';
import { MapView } from './components/MapView';
import { LoadingState } from './components/LoadingState';
import { ErrorState } from './components/ErrorState';
import { EmptyState } from './components/EmptyState';

const initialFilters: BranchFilters = {
  query: '',
  city: '',
  district: '',
};

function App() {
  const { branches, loading, error, reload } = useBranches();
  const [filters, setFilters] = useState<BranchFilters>(initialFilters);
  const [selectedBranchId, setSelectedBranchId] = useState<string | null>(null);

  const visibleBranches = useMemo(
    () => filterBranches(branches, filters),
    [branches, filters]
  );

  useEffect(() => {
    if (selectedBranchId && !visibleBranches.some((branch) => branch.id === selectedBranchId)) {
      setSelectedBranchId(null);
    }
  }, [selectedBranchId, visibleBranches]);

  const selectedBranch = useMemo<Branch | null>(
    () => visibleBranches.find((branch) => branch.id === selectedBranchId) ?? null,
    [visibleBranches, selectedBranchId]
  );

  const handleReset = () => {
    setFilters(initialFilters);
    setSelectedBranchId(null);
  };

  const handleBranchClick = useCallback((branch: Branch) => {
    setSelectedBranchId(branch.id);
  }, []);

  return (
    <div className="app-shell">
      <div className="background-orb background-orb--one" aria-hidden="true" />
      <div className="background-orb background-orb--two" aria-hidden="true" />

      <header className="top-strip">
        <div>
          <span className="brand-mark">BK TR</span>
          <p>Türkiye genelinde şube keşfi</p>
        </div>
        <div className="top-strip__status">
          <span>{loading ? 'Yükleniyor' : `${visibleBranches.length} şube görüntüleniyor`}</span>
          <span>{selectedBranch ? `Seçili: ${selectedBranch.name}` : 'Şube seçilmedi'}</span>
        </div>
      </header>

      <main className="workspace">
        <Sidebar
          allBranches={branches}
          branches={visibleBranches}
          filters={filters}
          onFiltersChange={setFilters}
          onReset={handleReset}
          onBranchSelect={handleBranchClick}
          selectedBranchId={selectedBranchId}
        />

        <section className="content-panel">
          {loading ? (
            <LoadingState />
          ) : error ? (
            <ErrorState message={error} onRetry={reload} />
          ) : visibleBranches.length === 0 ? (
            <EmptyState />
          ) : (
            <MapView
              branches={visibleBranches}
              selectedBranchId={selectedBranchId}
              onBranchClick={handleBranchClick}
            />
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
