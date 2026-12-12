import { Download, RotateCcw, Trash2, Upload } from 'lucide-react';
import { useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Slider } from '@/components/ui/Slider';
import { useLibraryStore } from '@/stores/libraryStore';
import { usePracticeStore } from '@/stores/practiceStore';
import { useUiStore } from '@/stores/uiStore';
import type {
  AccentColor,
  AppTheme,
  FretboardLabelMode,
  NotationThemePreference,
  WorkspacePreset,
} from '@/types/settings';
import { cn } from '@/utils/cn';

const ACCENTS: ReadonlyArray<{ id: AccentColor; label: string; swatch: string }> = [
  { id: 'emerald', label: 'Emerald', swatch: '#10b981' },
  { id: 'sky', label: 'Sky', swatch: '#38bdf8' },
  { id: 'amber', label: 'Amber', swatch: '#f59e0b' },
  { id: 'violet', label: 'Violet', swatch: '#a78bfa' },
  { id: 'rose', label: 'Rose', swatch: '#fb7185' },
];

const PRESETS: ReadonlyArray<{ id: WorkspacePreset; label: string }> = [
  { id: 'minimal', label: 'Minimal' },
  { id: 'reading', label: 'Reading' },
  { id: 'practice', label: 'Practice' },
  { id: 'editing', label: 'Editing' },
  { id: 'studio', label: 'Studio' },
];

export function SettingsPage() {
  const preferences = useUiStore((s) => s.preferences);
  const updatePreferences = useUiStore((s) => s.updatePreferences);
  const resetPreferences = useUiStore((s) => s.resetPreferences);
  const applyWorkspacePreset = useUiStore((s) => s.applyWorkspacePreset);
  const pushToast = useUiStore((s) => s.pushToast);

  const tabs = useLibraryStore((s) => s.tabs);
  const collections = useLibraryStore((s) => s.collections);

  const sessions = usePracticeStore((s) => s.sessions);
  const savedLoops = usePracticeStore((s) => s.savedLoops);
  const exportPracticeBackup = usePracticeStore((s) => s.exportPracticeBackup);
  const importPracticeBackup = usePracticeStore((s) => s.importPracticeBackup);
  const clearAllPracticeData = usePracticeStore((s) => s.clearAllPracticeData);

  const [confirmClear, setConfirmClear] = useState(false);
  const backupInputRef = useRef<HTMLInputElement>(null);

  const localTabsCount = tabs.filter((t) => t.source === 'local').length;

  const handleExportBackup = () => {
    const json = exportPracticeBackup();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `opentab-practice-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast({ title: 'Exported practice backup JSON', variant: 'success' });
  };

  return (
    <div
      data-testid="settings-page"
      className="flex-1 overflow-y-auto bg-[var(--bg-app)] px-6 py-7 sm:px-10"
    >
      <div className="mx-auto max-w-3xl space-y-8 pb-12">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-[var(--text-primary)]">
            Settings
          </h1>
          <p className="mt-0.5 text-xs text-[var(--text-muted)]">
            Preferences persist locally in your browser and take effect immediately
          </p>
        </div>

        {/* Section 1: Appearance */}
        <section className="space-y-5 border-t border-[var(--border-subtle)] pt-6">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Appearance &amp; Workspace
          </h2>

          <div className="divide-y divide-[var(--border-subtle)]">
            <div className="flex flex-wrap items-center justify-between gap-4 py-3 text-xs">
              <div>
                <p className="font-medium text-[var(--text-primary)]">Application Theme</p>
                <p className="text-[11px] text-[var(--text-muted)]">
                  Controls overall interface chrome and contrast
                </p>
              </div>
              <select
                value={preferences.theme}
                onChange={(e) => updatePreferences({ theme: e.target.value as AppTheme })}
                data-testid="settings-theme-select"
                className="h-8 w-44 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs text-[var(--text-primary)]"
              >
                <option value="dark">Studio Dark</option>
                <option value="light">Studio Light</option>
              </select>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 py-3 text-xs">
              <div>
                <p className="font-medium text-[var(--text-primary)]">Notation Sheet Surface</p>
                <p className="text-[11px] text-[var(--text-muted)]">
                  Customize sheet music paper independently of app theme
                </p>
              </div>
              <select
                value={preferences.notationTheme}
                onChange={(e) =>
                  updatePreferences({ notationTheme: e.target.value as NotationThemePreference })
                }
                data-testid="settings-notation-theme-select"
                className="h-8 w-44 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs text-[var(--text-primary)]"
              >
                <option value="match">Match App Theme</option>
                <option value="dark">Dark Studio Ink</option>
                <option value="light">Crisp White Sheet</option>
                <option value="paper">Classic Warm Paper</option>
              </select>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 py-3 text-xs">
              <div>
                <p className="font-medium text-[var(--text-primary)]">Accent Color</p>
                <p className="text-[11px] text-[var(--text-muted)]">
                  Highlights playhead, active fretboard notes, and primary actions
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {ACCENTS.map((accent) => {
                  const selected = preferences.accentColor === accent.id;
                  return (
                    <button
                      key={accent.id}
                      type="button"
                      onClick={() => updatePreferences({ accentColor: accent.id })}
                      data-testid={`accent-option-${accent.id}`}
                      className={cn(
                        'inline-flex h-7 items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium transition-colors cursor-pointer',
                        selected
                          ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
                      )}
                    >
                      <span
                        style={{ backgroundColor: accent.swatch }}
                        className="h-2 w-2 rounded-full"
                      />
                      {accent.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 py-3 text-xs">
              <div>
                <p className="font-medium text-[var(--text-primary)]">Workspace Preset</p>
                <p className="text-[11px] text-[var(--text-muted)]">
                  Switches sidebar, inspector, and fretboard arrangement
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      updatePreferences({ defaultWorkspace: preset.id });
                      applyWorkspacePreset(preset.id);
                      pushToast({ title: `Applied ${preset.label} workspace`, variant: 'info' });
                    }}
                    className={cn(
                      'h-7 rounded-md border px-2.5 text-xs font-medium transition-colors cursor-pointer',
                      preferences.defaultWorkspace === preset.id
                        ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
                    )}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Section 2: Fretboard & Audio */}
        <section className="space-y-4 border-t border-[var(--border-subtle)] pt-6 text-xs">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Fretboard &amp; Audio
          </h2>

          <div className="divide-y divide-[var(--border-subtle)]">
            <div className="flex flex-wrap items-center justify-between gap-4 py-3">
              <div>
                <p className="font-medium text-[var(--text-primary)]">Fretboard Orientation</p>
                <p className="text-[11px] text-[var(--text-muted)]">
                  Mirror the virtual neck for left-handed guitarists
                </p>
              </div>
              <select
                value={preferences.fretboardLeftHanded ? 'left' : 'right'}
                onChange={(e) =>
                  updatePreferences({ fretboardLeftHanded: e.target.value === 'left' })
                }
                className="h-8 w-44 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs text-[var(--text-primary)]"
              >
                <option value="right">Right-Handed</option>
                <option value="left">Left-Handed</option>
              </select>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 py-3">
              <div>
                <p className="font-medium text-[var(--text-primary)]">Fretboard Labels</p>
                <p className="text-[11px] text-[var(--text-muted)]">
                  Display note names, scale degrees, or fret numbers
                </p>
              </div>
              <select
                value={preferences.fretboardLabelMode}
                onChange={(e) =>
                  updatePreferences({
                    fretboardLabelMode: e.target.value as FretboardLabelMode,
                  })
                }
                className="h-8 w-44 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs text-[var(--text-primary)]"
              >
                <option value="notes">Note Names</option>
                <option value="degrees">Scale Degrees</option>
                <option value="none">Fret Numbers Only</option>
              </select>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 py-3">
              <div>
                <p className="font-medium text-[var(--text-primary)]">Reference Pitch (A4)</p>
                <p className="text-[11px] text-[var(--text-muted)]">
                  Used by Chromatic Tuner and Chord/Scale synthesis
                </p>
              </div>
              <div className="flex w-44 items-center gap-3">
                <Slider
                  value={preferences.referencePitchHz}
                  min={430}
                  max={450}
                  step={1}
                  ariaLabel="Reference pitch Hz"
                  onValueChange={(v) => updatePreferences({ referencePitchHz: Math.round(v) })}
                />
                <span className="w-12 text-right font-mono text-xs text-[var(--text-primary)] tabular-nums">
                  {preferences.referencePitchHz}Hz
                </span>
              </div>
            </div>

            <label className="flex items-center justify-between py-3 cursor-pointer">
              <div>
                <p className="font-medium text-[var(--text-primary)]">Upcoming Beat Preview</p>
                <p className="text-[11px] text-[var(--text-muted)]">
                  Show dashed look-ahead markers for the next notes on the fretboard
                </p>
              </div>
              <input
                type="checkbox"
                checked={preferences.fretboardShowUpcoming}
                onChange={(e) => updatePreferences({ fretboardShowUpcoming: e.target.checked })}
                className="h-4 w-4 accent-[var(--accent)]"
              />
            </label>
          </div>
        </section>

        {/* Section 3: Local Storage & Backups */}
        <section className="space-y-4 border-t border-[var(--border-subtle)] pt-6 text-xs">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Local Storage &amp; Privacy
          </h2>

          <p className="text-[11.5px] leading-relaxed text-[var(--text-muted)]">
            All imported Guitar Pro files, collections, practice sessions, and personal notes live
            exclusively in your browser (IndexedDB &amp; localStorage). Nothing is sent to external
            servers.
          </p>

          <div className="grid grid-cols-2 divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)] py-3 sm:grid-cols-4 sm:divide-x sm:divide-y-0">
            {[
              { label: 'Local Imports', value: localTabsCount },
              { label: 'Collections', value: collections.length },
              { label: 'Sessions Logged', value: sessions.length },
              { label: 'Saved Loops', value: savedLoops.length },
            ].map((stat, i) => (
              <div key={stat.label} className={cn('py-1 sm:py-0', i > 0 && 'sm:pl-4')}>
                <span className="text-[10.5px] text-[var(--text-muted)]">{stat.label}</span>
                <p className="mt-0.5 font-mono text-base font-semibold text-[var(--text-primary)] tabular-nums">
                  {stat.value}
                </p>
              </div>
            ))}
          </div>

          <input
            ref={backupInputRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              void file.text().then((txt) => {
                const ok = importPracticeBackup(txt);
                pushToast({
                  title: ok ? 'Imported practice backup' : 'Invalid backup JSON file',
                  variant: ok ? 'success' : 'error',
                });
              });
              e.target.value = '';
            }}
          />

          <div className="flex flex-wrap items-center gap-2">
            <Button variant="default" size="sm" onClick={handleExportBackup}>
              <Download className="h-3.5 w-3.5" /> Export Backup JSON
            </Button>
            <Button
              variant="default"
              size="sm"
              onClick={() => backupInputRef.current?.click()}
            >
              <Upload className="h-3.5 w-3.5" /> Import Backup JSON
            </Button>
            <Button
              variant="default"
              size="sm"
              onClick={() => {
                resetPreferences();
                pushToast({ title: 'Preferences reset to defaults', variant: 'info' });
              }}
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset Preferences
            </Button>

            {!confirmClear ? (
              <Button variant="danger" size="sm" onClick={() => setConfirmClear(true)}>
                <Trash2 className="h-3.5 w-3.5" /> Clear Practice History
              </Button>
            ) : (
              <div className="flex items-center gap-1.5">
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => {
                    clearAllPracticeData();
                    setConfirmClear(false);
                    pushToast({ title: 'Cleared practice sessions & loops', variant: 'info' });
                  }}
                >
                  Confirm Clear
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setConfirmClear(false)}>
                  Cancel
                </Button>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
