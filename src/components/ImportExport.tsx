// ImportExport: export and import of focus progress as a JSON file.
// Nothing leaves the browser except the downloaded file.
// No backend, no sign-in. All logic is local.

import { useRef, useState } from 'react';
import { exportProgress, importProgress } from '../lib/store';
import { t } from '../lib/i18n';
import type { SavedState } from '../lib/store';

interface Props {
  saved: SavedState;
  onImport: (next: SavedState) => void;
  onFlash: (msg: string) => void;
}

type ImportState =
  | { phase: 'idle' }
  | { phase: 'pending'; next: SavedState; filename: string }
  | { phase: 'error'; message: string };

export default function ImportExport({ saved, onImport, onFlash }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [imp, setImp] = useState<ImportState>({ phase: 'idle' });

  function handleExport() {
    const json = exportProgress(saved);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `focus-familiar-progress-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    // Clean up: revoke after the browser has had a tick to start the download.
    setTimeout(() => {
      URL.revokeObjectURL(url);
      document.body.removeChild(a);
    }, 100);
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    // Reset the input so the same file can be picked again after an error.
    if (fileRef.current) fileRef.current.value = '';
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target?.result;
      if (typeof text !== 'string') {
        setImp({ phase: 'error', message: t('importErrorNotJson') });
        return;
      }
      const result = importProgress(text);
      if (!result.ok) {
        const messages: Record<typeof result.reason, string> = {
          'not-json': t('importErrorNotJson'),
          'not-object': t('importErrorNotObject'),
          'wrong-schema': t('importErrorWrongSchema'),
        };
        setImp({ phase: 'error', message: messages[result.reason] });
        return;
      }
      setImp({ phase: 'pending', next: result.state, filename: file.name });
    };
    reader.readAsText(file);
  }

  function handleConfirm() {
    if (imp.phase !== 'pending') return;
    onImport(imp.next);
    setImp({ phase: 'idle' });
    onFlash(t('importSuccess'));
  }

  function handleCancel() {
    setImp({ phase: 'idle' });
  }

  return (
    <div className="import-export-section">
      <h3 className="setting-section-title">{t('progressData')}</h3>

      <div className="ie-row">
        <button className="btn" onClick={handleExport}>
          {t('exportProgress')}
        </button>
        <p className="hint">{t('exportHint')}</p>
      </div>

      <div className="ie-row">
        <button className="btn" onClick={() => fileRef.current?.click()}>
          {t('importProgress')}
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          style={{ display: 'none' }}
          aria-label={t('importPick')}
          onChange={handleFileChange}
        />
        <p className="hint">{t('importHint')}</p>
      </div>

      {imp.phase === 'error' && (
        <p className="ie-error" role="alert">{imp.message}</p>
      )}

      {imp.phase === 'pending' && (
        <div className="ie-confirm" role="dialog" aria-label={t('importProgress')}>
          <p className="ie-confirm-text">
            {t('importReplace')}
            <br />
            <small>{imp.filename}</small>
          </p>
          <div className="ie-confirm-actions">
            <button className="btn" onClick={handleCancel}>
              {t('importCancel')}
            </button>
            <button className="btn danger" onClick={handleConfirm}>
              {t('importConfirm')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
