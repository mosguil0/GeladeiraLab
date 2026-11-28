import { useEffect, useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { ComparatorView } from './components/ComparatorView';
import { CriteriaView } from './components/CriteriaView';
import { DashboardView } from './components/DashboardView';
import { DataBackupView } from './components/DataBackupView';
import { FridgeDetailDrawer } from './components/FridgeDetailDrawer';
import { FridgeFormView } from './components/FridgeFormView';
import { ModelsView } from './components/ModelsView';
import { Sidebar } from './components/Sidebar';
import {
  AppPersistedState,
  EvaluationStatus,
  FridgeModel,
  NavSection,
  PurchaseCriteria,
} from './types/fridge';
import { evaluateFridge } from './utils/evaluator';
import { getDefaultAppState, loadAppState, saveAppState } from './utils/storage';

export default function App() {
  const [state, setState] = useState<AppPersistedState>(() => loadAppState());
  const [section, setSection] = useState<NavSection>('overview');
  const [editingModelId, setEditingModelId] = useState<string | null>(null);
  const [inspectingModelId, setInspectingModelId] = useState<string | null>(null);

  useEffect(() => {
    saveAppState(state);
  }, [state]);

  const evaluatedEntries = useMemo(() => {
    return state.models.map((model) => ({
      model,
      evaluation: evaluateFridge(model, state.criteria),
    }));
  }, [state.models, state.criteria]);

  const statusCounts = useMemo(() => {
    const counts: Record<EvaluationStatus, number> = {
      aprovado: 0,
      eliminado: 0,
      pendente: 0,
    };
    for (const entry of evaluatedEntries) {
      counts[entry.evaluation.status]++;
    }
    return counts;
  }, [evaluatedEntries]);

  const inspectedEntry = useMemo(() => {
    if (!inspectingModelId) return null;
    return evaluatedEntries.find((e) => e.model.id === inspectingModelId) ?? null;
  }, [evaluatedEntries, inspectingModelId]);

  const editingModel = useMemo(() => {
    if (!editingModelId) return null;
    return state.models.find((m) => m.id === editingModelId) ?? null;
  }, [state.models, editingModelId]);

  const handleNavigate = (next: NavSection) => {
    setSection(next);
    if (next !== 'form') {
      setEditingModelId(null);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCreateNew = () => {
    setEditingModelId(null);
    setInspectingModelId(null);
    setSection('form');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEditModel = (id: string) => {
    setInspectingModelId(null);
    setEditingModelId(id);
    setSection('form');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveModel = (saved: FridgeModel) => {
    setState((prev) => {
      const exists = prev.models.some((m) => m.id === saved.id);
      const nextModels = exists
        ? prev.models.map((m) => (m.id === saved.id ? saved : m))
        : [saved, ...prev.models];
      return {
        ...prev,
        models: nextModels,
      };
    });
    setEditingModelId(null);
    setSection('models');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteModel = (id: string) => {
    setState((prev) => ({
      ...prev,
      models: prev.models.filter((m) => m.id !== id),
      comparatorIds: prev.comparatorIds.filter((cid) => cid !== id),
    }));
    if (inspectingModelId === id) {
      setInspectingModelId(null);
    }
  };

  const handleToggleFavorite = (id: string) => {
    setState((prev) => ({
      ...prev,
      models: prev.models.map((m) =>
        m.id === id ? { ...m, favorite: !m.favorite } : m
      ),
    }));
  };

  const handleToggleComparator = (id: string) => {
    setState((prev) => {
      const exists = prev.comparatorIds.includes(id);
      if (exists) {
        return {
          ...prev,
          comparatorIds: prev.comparatorIds.filter((cid) => cid !== id),
        };
      }
      if (prev.comparatorIds.length >= 5) {
        return prev;
      }
      return {
        ...prev,
        comparatorIds: [...prev.comparatorIds, id],
      };
    });
  };

  const handleClearComparator = () => {
    setState((prev) => ({ ...prev, comparatorIds: [] }));
  };

  const handleCriteriaChange = (nextCriteria: PurchaseCriteria) => {
    setState((prev) => ({
      ...prev,
      criteria: nextCriteria,
    }));
  };

  const handleImportModels = (
    importedModels: FridgeModel[],
    mode: 'replace' | 'merge',
    importedCriteria?: PurchaseCriteria
  ) => {
    setState((prev) => {
      let nextModels: FridgeModel[];
      if (mode === 'replace') {
        nextModels = importedModels;
      } else {
        const byId = new Map(prev.models.map((m) => [m.id, m]));
        for (const m of importedModels) {
          byId.set(m.id, m);
        }
        nextModels = [...byId.values()];
      }
      const validIds = new Set(nextModels.map((m) => m.id));
      return {
        ...prev,
        models: nextModels,
        criteria: importedCriteria ?? prev.criteria,
        comparatorIds: prev.comparatorIds.filter((id) => validIds.has(id)).slice(0, 5),
      };
    });
  };

  const handleResetDemo = () => {
    setState(getDefaultAppState());
    setInspectingModelId(null);
    setEditingModelId(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Sidebar
        activeSection={section}
        onNavigate={handleNavigate}
        onCreateNew={handleCreateNew}
        totalModels={state.models.length}
        comparatorCount={state.comparatorIds.length}
      />

      {/* Cabeçalho compacto mobile (mantendo <= 15% da altura com o menu inferior) */}
      <header className="md:hidden sticky top-0 z-20 h-12 bg-white border-b border-slate-200 px-4 flex items-center justify-between">
        <button
          type="button"
          onClick={() => handleNavigate('overview')}
          className="text-base font-bold tracking-tight text-slate-900 whitespace-nowrap"
        >
          GeladeiraLab
        </button>
        <button
          type="button"
          onClick={handleCreateNew}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-medium whitespace-nowrap"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Novo</span>
        </button>
      </header>

      {/* Conteúdo principal */}
      <main className="md:pl-60 pb-20 md:pb-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {section === 'overview' && (
            <DashboardView
              entries={evaluatedEntries}
              criteria={state.criteria}
              onNavigate={handleNavigate}
              onCreateNew={handleCreateNew}
              onInspectModel={setInspectingModelId}
              onEditModel={handleEditModel}
            />
          )}

          {section === 'models' && (
            <ModelsView
              entries={evaluatedEntries}
              comparatorIds={state.comparatorIds}
              onCreateNew={handleCreateNew}
              onEditModel={handleEditModel}
              onDeleteModel={handleDeleteModel}
              onInspectModel={setInspectingModelId}
              onToggleFavorite={handleToggleFavorite}
              onToggleComparator={handleToggleComparator}
              onOpenComparator={() => handleNavigate('compare')}
            />
          )}

          {section === 'form' && (
            <FridgeFormView
              key={editingModelId ?? 'new'}
              initialModel={editingModel}
              criteria={state.criteria}
              onSave={handleSaveModel}
              onCancel={() => handleNavigate('models')}
            />
          )}

          {section === 'compare' && (
            <ComparatorView
              entries={evaluatedEntries}
              selectedIds={state.comparatorIds}
              onToggleModel={handleToggleComparator}
              onClearSelection={handleClearComparator}
              onInspectModel={setInspectingModelId}
            />
          )}

          {section === 'criteria' && (
            <CriteriaView
              criteria={state.criteria}
              onChange={handleCriteriaChange}
              statusCounts={statusCounts}
            />
          )}

          {section === 'backup' && (
            <DataBackupView
              state={state}
              onImportModels={handleImportModels}
              onResetDemo={handleResetDemo}
            />
          )}
        </div>
      </main>

      <FridgeDetailDrawer
        model={inspectedEntry?.model ?? null}
        evaluation={inspectedEntry?.evaluation ?? null}
        isInComparator={
          inspectedEntry
            ? state.comparatorIds.includes(inspectedEntry.model.id)
            : false
        }
        onClose={() => setInspectingModelId(null)}
        onEdit={handleEditModel}
        onDelete={handleDeleteModel}
        onToggleFavorite={handleToggleFavorite}
        onToggleComparator={handleToggleComparator}
      />
    </div>
  );
}
