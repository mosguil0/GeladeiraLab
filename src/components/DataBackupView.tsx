import { ChangeEvent, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileJson,
  FileSpreadsheet,
  RotateCcw,
  Upload,
} from 'lucide-react';
import { AppPersistedState, FridgeModel, PurchaseCriteria } from '../types/fridge';
import {
  exportModelsAsCsv,
  exportStateAsJson,
  parseAndValidateCsvImport,
  parseAndValidateJsonImport,
} from '../utils/importExport';

interface DataBackupViewProps {
  state: AppPersistedState;
  onImportModels: (
    models: FridgeModel[],
    mode: 'replace' | 'merge',
    criteria?: PurchaseCriteria
  ) => void;
  onResetDemo: () => void;
}

function triggerDownload(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export function DataBackupView({
  state,
  onImportModels,
  onResetDemo,
}: DataBackupViewProps) {
  const [importMode, setImportMode] = useState<'merge' | 'replace'>('merge');
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    title: string;
    details: string[];
  } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const dateStamp = new Date().toISOString().slice(0, 10);

  const handleExportJson = () => {
    try {
      const json = exportStateAsJson(state);
      triggerDownload(
        json,
        `geladeiralab-backup-${dateStamp}.json`,
        'application/json;charset=utf-8'
      );
      setFeedback({
        type: 'success',
        title: 'Backup JSON exportado.',
        details: [`${state.models.length} modelos e critérios atuais salvos no arquivo.`],
      });
    } catch {
      setFeedback({
        type: 'error',
        title: 'Erro ao exportar JSON.',
        details: ['Não foi possível gerar o arquivo de backup no navegador.'],
      });
    }
  };

  const handleExportCsv = () => {
    try {
      const csv = exportModelsAsCsv(state.models);
      triggerDownload(
        csv,
        `geladeiralab-modelos-${dateStamp}.csv`,
        'text/csv;charset=utf-8'
      );
      setFeedback({
        type: 'success',
        title: 'Planilha CSV exportada.',
        details: [`${state.models.length} modelos exportados para formato tabular.`],
      });
    } catch {
      setFeedback({
        type: 'error',
        title: 'Erro ao exportar CSV.',
        details: ['Não foi possível gerar o arquivo CSV no navegador.'],
      });
    }
  };

  const handleJsonUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const reader = new FileReader();
    reader.onerror = () => {
      setFeedback({
        type: 'error',
        title: 'Falha ao ler o arquivo JSON.',
        details: ['Verifique se o arquivo não está corrompido ou bloqueado.'],
      });
    };
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const result = parseAndValidateJsonImport(text);
      if (!result.ok || !result.data) {
        setFeedback({
          type: 'error',
          title: 'Importação JSON recusada por erros de validação.',
          details: result.errors.slice(0, 10),
        });
        return;
      }

      onImportModels(result.data.models, importMode, result.data.criteria);
      setFeedback({
        type: 'success',
        title: 'Backup JSON importado com sucesso.',
        details: [
          `${result.data.models.length} modelo(s) processado(s) no modo "${importMode === 'merge' ? 'mesclar por ID' : 'substituir base'}".`,
          ...result.warnings,
        ],
      });
    };
    reader.readAsText(file, 'utf-8');
  };

  const handleCsvUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const reader = new FileReader();
    reader.onerror = () => {
      setFeedback({
        type: 'error',
        title: 'Falha ao ler o arquivo CSV.',
        details: ['Verifique a codificação (UTF-8) e tente novamente.'],
      });
    };
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const result = parseAndValidateCsvImport(text);
      if (!result.ok || !result.data) {
        setFeedback({
          type: 'error',
          title: 'Importação CSV recusada por erros de validação.',
          details: result.errors.slice(0, 12),
        });
        return;
      }

      onImportModels(result.data, importMode);
      setFeedback({
        type: 'success',
        title: 'Arquivo CSV importado com sucesso.',
        details: [
          `${result.data.length} modelo(s) importado(s) no modo "${importMode === 'merge' ? 'mesclar por ID' : 'substituir base'}".`,
        ],
      });
    };
    reader.readAsText(file, 'utf-8');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Dados e backup
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Todos os dados ficam gravados automaticamente no navegador via localStorage. Exporte ou importe backups JSON e CSV com validação.
        </p>
      </div>

      {feedback && (
        <div
          role={feedback.type === 'error' ? 'alert' : 'status'}
          className={`rounded-xl border p-4 space-y-1.5 text-sm ${
            feedback.type === 'error'
              ? 'bg-red-50 border-red-200 text-red-800'
              : 'bg-green-50 border-green-200 text-green-800'
          }`}
        >
          <div className="flex items-center gap-2 font-semibold">
            {feedback.type === 'error' ? (
              <AlertCircle className="h-4 w-4 shrink-0" />
            ) : (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            )}
            <span>{feedback.title}</span>
          </div>
          <ul className="list-disc pl-5 text-xs space-y-0.5">
            {feedback.details.map((d, idx) => (
              <li key={idx}>{d}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Modo de importação */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
        <h2 className="text-sm font-semibold text-slate-900">
          Comportamento ao importar arquivos
        </h2>
        <div className="flex flex-col sm:flex-row gap-3">
          <label className="flex items-start gap-2.5 p-3 rounded-lg border border-slate-200 cursor-pointer flex-1 hover:bg-slate-50">
            <input
              type="radio"
              name="import-mode"
              checked={importMode === 'merge'}
              onChange={() => setImportMode('merge')}
              className="mt-0.5"
            />
            <div>
              <span className="text-sm font-medium text-slate-900 block">
                Mesclar com os modelos existentes
              </span>
              <span className="text-xs text-slate-500">
                Atualiza registros com mesmo ID e adiciona novos modelos sem apagar o restante.
              </span>
            </div>
          </label>

          <label className="flex items-start gap-2.5 p-3 rounded-lg border border-slate-200 cursor-pointer flex-1 hover:bg-slate-50">
            <input
              type="radio"
              name="import-mode"
              checked={importMode === 'replace'}
              onChange={() => setImportMode('replace')}
              className="mt-0.5"
            />
            <div>
              <span className="text-sm font-medium text-slate-900 block">
                Substituir toda a base atual
              </span>
              <span className="text-xs text-slate-500">
                Substitui os modelos atuais pelo conteúdo validado do arquivo importado.
              </span>
            </div>
          </label>
        </div>
      </section>

      {/* JSON e CSV */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-2.5">
            <FileJson className="h-5 w-5 text-slate-700" aria-hidden="true" />
            <div>
              <h2 className="text-base font-semibold text-slate-900">Backup completo (JSON)</h2>
              <p className="text-xs text-slate-500">
                Preserva todas as ofertas, links, notas de confiabilidade e critérios.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Exportar JSON</span>
            </button>

            <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer">
              <Upload className="h-3.5 w-3.5" />
              <span>Importar JSON</span>
              <input
                type="file"
                accept=".json,application/json"
                onChange={handleJsonUpload}
                className="hidden"
              />
            </label>
          </div>
        </section>

        <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-2.5">
            <FileSpreadsheet className="h-5 w-5 text-slate-700" aria-hidden="true" />
            <div>
              <h2 className="text-base font-semibold text-slate-900">Planilha (CSV)</h2>
              <p className="text-xs text-slate-500">
                Compatível com Excel e LibreOffice. Aceita separador vírgula ou ponto e vírgula.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Exportar CSV</span>
            </button>

            <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer">
              <Upload className="h-3.5 w-3.5" />
              <span>Importar CSV</span>
              <input
                type="file"
                accept=".csv,text/csv"
                onChange={handleCsvUpload}
                className="hidden"
              />
            </label>
          </div>
        </section>
      </div>

      {/* Restauração da base inicial */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">
            Restaurar dados iniciais de demonstração
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Recarrega os 9 modelos preliminares e os critérios padrão originais, substituindo alterações locais.
          </p>
        </div>

        {confirmReset ? (
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                onResetDemo();
                setConfirmReset(false);
                setFeedback({
                  type: 'success',
                  title: 'Dados iniciais restaurados.',
                  details: ['Os 9 modelos preliminares e critérios padrão foram recarregados.'],
                });
              }}
              className="px-3.5 py-2 rounded-lg bg-red-600 text-white text-xs font-medium hover:bg-red-700 cursor-pointer"
            >
              Confirmar restauração
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Cancelar
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Restaurar demonstração</span>
          </button>
        )}
      </section>
    </div>
  );
}
