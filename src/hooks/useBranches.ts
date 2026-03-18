import { useCallback, useEffect, useState } from 'react';
import type { Branch } from '../types/branch';
import { fetchBranches } from '../services/branchApi';

type BranchState = {
  branches: Branch[];
  loading: boolean;
  error: string | null;
};

export function useBranches() {
  const [state, setState] = useState<BranchState>({
    branches: [],
    loading: true,
    error: null,
  });

  const loadBranches = useCallback(async () => {
    setState({ branches: [], loading: true, error: null });

    try {
      const branches = await fetchBranches();
      setState({ branches, loading: false, error: null });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Beklenmeyen bir hata oluştu.';
      setState({ branches: [], loading: false, error: message });
    }
  }, []);

  useEffect(() => {
    void loadBranches();
  }, [loadBranches]);

  return {
    ...state,
    reload: loadBranches,
  };
}
