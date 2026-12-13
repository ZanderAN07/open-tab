import {
  ClipboardCopy,
  ClipboardPaste,
  Download,
  Play,
  Plus,
  Redo2,
  RotateCcw,
  Trash2,
  Undo2,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { compileAlphaTexToGpBytes } from '@/engines/scoreParser';
import {
  EDITOR_TUNINGS,
  createDefaultEditorScore,
  createEmptyMeasure,
  editorScoreToAlphaTex,
  type BeatDuration,
  type EditorMeasure,
  type EditorScoreDocument,
  type EditorTrack,
} from '@/features/editor/editorModel';
import { useTranslation } from '@/i18n/useTranslation';
import { useLibraryStore } from '@/stores/libraryStore';
import { useUiStore } from '@/stores/uiStore';
import { cn } from '@/utils/cn';

const DRAFT_STORAGE_KEY = 'opentab.editor.draft.v1';

const GM_INSTRUMENTS: ReadonlyArray<{ program: number; label: string }> = [
  { program: 24, label: 'Classical Nylon Guitar' },
  { program: 25, label: 'Acoustic Steel Guitar' },
  { program: 27, label: 'Clean Electric Guitar' },
  { program: 29, label: 'Overdriven Guitar' },
  { program: 30, label: 'Distortion Guitar' },
  { program: 33, label: 'Fingered Electric Bass' },
  { program: 34, label: 'Picked Electric Bass' },
];

function loadDraft(): EditorScoreDocument {
  if (typeof window === 'undefined') return createDefaultEditorScore();
  try {
    const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return createDefaultEditorScore();
    const parsed = JSON.parse(raw) as EditorScoreDocument;
    if (parsed && Array.isArray(parsed.tracks) && parsed.tracks.length > 0) {
      return parsed;
    }
  } catch {
    // Fallback
  }
  return createDefaultEditorScore();
}

export function TabEditorPage() {
  const { t } = useTranslation();
  const [doc, setDoc] = useState<EditorScoreDocument>(loadDraft);
  const [undoStack, setUndoStack] = useState<EditorScoreDocument[]>([]);
  const [redoStack, setRedoStack] = useState<EditorScoreDocument[]>([]);
  const [activeTrackIdx, setActiveTrackIdx] = useState(0);
  const [selectedCell, setSelectedCell] = useState<{
    measureIdx: number;
    beatIdx: number;
    stringNum: number;
  }>({ measureIdx: 0, beatIdx: 0, stringNum: 6 });
  const [copiedMeasure, setCopiedMeasure] = useState<EditorMeasure | null>(null);
  const [compileError, setCompileError] = useState<string | null>(null);

  const digitBufferRef = useRef<{ digits: string; ts: number }>({ digits: '', ts: 0 });

  const saveGeneratedTab = useLibraryStore((s) => s.saveGeneratedTab);
  const setRoute = useUiStore((s) => s.setRoute);
  const pushToast = useUiStore((s) => s.pushToast);

  useEffect(() => {
    try {
      window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(doc));
    } catch {
      // Ignore quota error
    }
  }, [doc]);

  const commitDoc = useCallback((updater: (prev: EditorScoreDocument) => EditorScoreDocument) => {
    setDoc((prev) => {
      const next = updater(prev);
      setUndoStack((stack) => [...stack.slice(-39), prev]);
      setRedoStack([]);
      return next;
    });
  }, []);

  const handleUndo = useCallback(() => {
    setUndoStack((stack) => {
      if (stack.length === 0) return stack;
      const previous = stack[stack.length - 1]!;
      setRedoStack((r) => [...r, doc]);
      setDoc(previous);
      return stack.slice(0, -1);
    });
  }, [doc]);

  const handleRedo = useCallback(() => {
    setRedoStack((stack) => {
      if (stack.length === 0) return stack;
      const next = stack[stack.length - 1]!;
      setUndoStack((u) => [...u, doc]);
      setDoc(next);
      return stack.slice(0, -1);
    });
  }, [doc]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isText =
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT');

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
        return;
      }

      if (isText) return;

      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        const now = Date.now();
        const combined =
          now - digitBufferRef.current.ts < 650 ? digitBufferRef.current.digits + e.key : e.key;
        let fret = Number(combined);
        if (fret > 24) {
          fret = Number(e.key);
          digitBufferRef.current = { digits: e.key, ts: now };
        } else {
          digitBufferRef.current = { digits: combined, ts: now };
        }

        commitDoc((prev) => ({
          ...prev,
          tracks: prev.tracks.map((tr, tIdx) => {
            if (tIdx !== activeTrackIdx) return tr;
            return {
              ...tr,
              measures: tr.measures.map((m, mIdx) => {
                if (mIdx !== selectedCell.measureIdx) return m;
                return {
                  ...m,
                  beats: m.beats.map((b, bIdx) => {
                    if (bIdx !== selectedCell.beatIdx) return b;
                    return { ...b, notes: { ...b.notes, [selectedCell.stringNum]: fret } };
                  }),
                };
              }),
            };
          }),
        }));
      } else if (e.key === 'Backspace' || e.key === 'Delete' || e.key.toLowerCase() === 'x') {
        e.preventDefault();
        commitDoc((prev) => ({
          ...prev,
          tracks: prev.tracks.map((tr, tIdx) => {
            if (tIdx !== activeTrackIdx) return tr;
            return {
              ...tr,
              measures: tr.measures.map((m, mIdx) => {
                if (mIdx !== selectedCell.measureIdx) return m;
                return {
                  ...m,
                  beats: m.beats.map((b, bIdx) => {
                    if (bIdx !== selectedCell.beatIdx) return b;
                    const nextNotes = { ...b.notes };
                    delete nextNotes[selectedCell.stringNum];
                    return { ...b, notes: nextNotes };
                  }),
                };
              }),
            };
          }),
        }));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeTrackIdx, selectedCell, commitDoc, handleUndo, handleRedo]);

  const activeTrack: EditorTrack = doc.tracks[activeTrackIdx] ?? doc.tracks[0]!;
  const tuningMeta = EDITOR_TUNINGS[activeTrack.tuningPresetId] ?? EDITOR_TUNINGS['e-standard'];
  const stringCount = tuningMeta.stringLabelsHighToLow.length;

  const currentBeat =
    activeTrack.measures[selectedCell.measureIdx]?.beats[selectedCell.beatIdx] ?? null;

  const setSelectedBeatDuration = (duration: BeatDuration) => {
    commitDoc((prev) => ({
      ...prev,
      tracks: prev.tracks.map((tr, tIdx) =>
        tIdx !== activeTrackIdx
          ? tr
          : {
              ...tr,
              measures: tr.measures.map((m, mIdx) =>
                mIdx !== selectedCell.measureIdx
                  ? m
                  : {
                      ...m,
                      beats: m.beats.map((b, bIdx) =>
                        bIdx === selectedCell.beatIdx ? { ...b, duration } : b,
                      ),
                    },
              ),
            },
      ),
    }));
  };

  const handleOpenInPlayer = async () => {
    setCompileError(null);
    try {
      const tex = editorScoreToAlphaTex(doc);
      const bytes = compileAlphaTexToGpBytes(tex);
      const safeName = `${(doc.title.trim() || 'opentab-draft').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.gp`;
      await saveGeneratedTab(safeName, bytes);
      pushToast({ title: `Saved "${doc.title}" to Local Library`, variant: 'success' });
      setRoute('player');
    } catch (err) {
      setCompileError(err instanceof Error ? err.message : 'Failed to compile tab.');
    }
  };

  const handleExportGp = () => {
    setCompileError(null);
    try {
      const tex = editorScoreToAlphaTex(doc);
      const bytes = compileAlphaTexToGpBytes(tex);
      const copy = new Uint8Array(bytes.byteLength);
      copy.set(bytes);
      const blob = new Blob([copy.buffer], { type: 'application/octet-stream' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${(doc.title.trim() || 'opentab-score').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.gp`;
      a.click();
      URL.revokeObjectURL(url);
      pushToast({ title: 'Exported Guitar Pro (.gp) file', variant: 'success' });
    } catch (err) {
      setCompileError(err instanceof Error ? err.message : 'Export failed.');
    }
  };

  return (
    <div
      data-testid="tab-editor-page"
      className="flex-1 overflow-y-auto bg-[var(--bg-app)] px-6 py-7 sm:px-10"
    >
      <div className="mx-auto max-w-6xl space-y-5 pb-12">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-lg font-semibold tracking-tight text-[var(--text-primary)]">
              {t('editor.title')}
            </h1>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">
              {t('editor.subtitle')}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <Button
              variant="default"
              size="sm"
              disabled={undoStack.length === 0}
              onClick={handleUndo}
              title="Undo (Cmd/Ctrl+Z)"
              data-testid="editor-undo-button"
            >
              <Undo2 className="h-3.5 w-3.5" /> {t('editor.undo')}
            </Button>
            <Button
              variant="default"
              size="sm"
              disabled={redoStack.length === 0}
              onClick={handleRedo}
              title="Redo (Cmd/Ctrl+Shift+Z)"
              data-testid="editor-redo-button"
            >
              <Redo2 className="h-3.5 w-3.5" /> {t('editor.redo')}
            </Button>
            <Button variant="default" size="sm" onClick={handleExportGp} data-testid="editor-export-gp">
              <Download className="h-3.5 w-3.5" /> {t('editor.exportGp')}
            </Button>
            <Button
              variant="accent"
              size="sm"
              onClick={() => void handleOpenInPlayer()}
              data-testid="editor-play-in-player"
            >
              <Play className="h-3.5 w-3.5 fill-current" /> {t('editor.playInPlayer')}
            </Button>
          </div>
        </div>

        {compileError && (
          <div className="rounded-md border border-[var(--danger)]/30 bg-[var(--danger-soft)] px-4 py-2.5 text-xs text-[var(--danger)]">
            {compileError}
          </div>
        )}

        {/* Proportional 12-Column Metadata Bar */}
        <div className="grid grid-cols-2 gap-3 border-y border-[var(--border-subtle)] py-4 lg:grid-cols-12">
          <label className="col-span-2 space-y-1 text-xs lg:col-span-4">
            <span className="text-[10.5px] text-[var(--text-muted)]">Song Title</span>
            <input
              type="text"
              value={doc.title}
              onChange={(e) => commitDoc((p) => ({ ...p, title: e.target.value }))}
              data-testid="editor-title-input"
              className="h-8 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs text-[var(--text-primary)]"
            />
          </label>
          <label className="col-span-2 space-y-1 text-xs lg:col-span-3">
            <span className="text-[10.5px] text-[var(--text-muted)]">Artist / Composer</span>
            <input
              type="text"
              value={doc.artist}
              onChange={(e) => commitDoc((p) => ({ ...p, artist: e.target.value }))}
              className="h-8 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs text-[var(--text-primary)]"
            />
          </label>
          <label className="col-span-1 space-y-1 text-xs lg:col-span-1">
            <span className="text-[10.5px] text-[var(--text-muted)]">BPM</span>
            <input
              type="number"
              min={30}
              max={280}
              value={doc.tempo}
              onChange={(e) => commitDoc((p) => ({ ...p, tempo: Number(e.target.value) || 120 }))}
              className="h-8 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-center font-mono text-xs text-[var(--text-primary)]"
            />
          </label>
          <label className="col-span-1 space-y-1 text-xs lg:col-span-1">
            <span className="text-[10.5px] text-[var(--text-muted)]">Meter</span>
            <select
              value={`${doc.timeSigNum}/${doc.timeSigDen}`}
              onChange={(e) => {
                const [num, den] = e.target.value.split('/').map(Number);
                commitDoc((p) => ({ ...p, timeSigNum: num || 4, timeSigDen: den || 4 }));
              }}
              className="h-8 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] font-mono text-xs text-[var(--text-primary)]"
            >
              <option value="4/4">4/4</option>
              <option value="3/4">3/4</option>
              <option value="6/8">6/8</option>
              <option value="5/4">5/4</option>
            </select>
          </label>
          <label className="col-span-2 space-y-1 text-xs lg:col-span-3">
            <span className="text-[10.5px] text-[var(--text-muted)]">Track Tuning</span>
            <select
              value={activeTrack.tuningPresetId}
              onChange={(e) => {
                const preset = e.target.value as EditorTrack['tuningPresetId'];
                commitDoc((p) => ({
                  ...p,
                  tracks: p.tracks.map((tr, i) =>
                    i === activeTrackIdx ? { ...tr, tuningPresetId: preset } : tr,
                  ),
                }));
              }}
              className="h-8 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs text-[var(--text-primary)]"
            >
              {Object.entries(EDITOR_TUNINGS).map(([id, meta]) => (
                <option key={id} value={id}>
                  {meta.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Track Selector & Beat Duration Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            {doc.tracks.map((tr, idx) => (
              <button
                key={tr.id}
                type="button"
                onClick={() => setActiveTrackIdx(idx)}
                className={cn(
                  'h-7 rounded-md border px-2.5 text-xs font-medium cursor-pointer',
                  idx === activeTrackIdx
                    ? 'border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                    : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]',
                )}
              >
                {tr.name}
              </button>
            ))}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                const count = doc.tracks.length + 1;
                commitDoc((p) => ({
                  ...p,
                  tracks: [
                    ...p.tracks,
                    {
                      id: `tr-${Date.now()}`,
                      name: `Track ${count}`,
                      instrumentProgram: 33,
                      tuningPresetId: 'bass-4',
                      measures: p.tracks[0]?.measures.map(() => createEmptyMeasure(4, 4)) ?? [
                        createEmptyMeasure(4, 4),
                      ],
                    },
                  ],
                }));
                setActiveTrackIdx(doc.tracks.length);
              }}
            >
              <Plus className="h-3.5 w-3.5" /> Track
            </Button>

            <select
              aria-label="Track instrument"
              value={activeTrack.instrumentProgram}
              onChange={(e) => {
                const prog = Number(e.target.value);
                commitDoc((p) => ({
                  ...p,
                  tracks: p.tracks.map((tr, i) =>
                    i === activeTrackIdx ? { ...tr, instrumentProgram: prog } : tr,
                  ),
                }));
              }}
              className="ml-1 h-7 min-w-[180px] rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs text-[var(--text-secondary)]"
            >
              {GM_INSTRUMENTS.map((ins) => (
                <option key={ins.program} value={ins.program}>
                  {ins.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[10.5px] text-[var(--text-muted)]">Duration</span>
            <div className="flex items-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5">
              {([1, 2, 4, 8, 16] as BeatDuration[]).map((dur) => (
                <button
                  key={dur}
                  type="button"
                  onClick={() => setSelectedBeatDuration(dur)}
                  className={cn(
                    'h-6 rounded px-2 font-mono text-[10.5px] cursor-pointer',
                    currentBeat?.duration === dur
                      ? 'bg-[var(--bg-elevated)] font-semibold text-[var(--text-primary)]'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]',
                  )}
                >
                  1/{dur}
                </button>
              ))}
            </div>
            <Button
              variant="default"
              size="sm"
              onClick={() => {
                commitDoc((p) => ({
                  ...p,
                  tracks: p.tracks.map((tr) => ({
                    ...tr,
                    measures: [...tr.measures, createEmptyMeasure(4, 4)],
                  })),
                }));
              }}
              data-testid="editor-add-measure"
            >
              <Plus className="h-3.5 w-3.5" /> Measure
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              title="Reset draft to starter riff"
              onClick={() => {
                commitDoc(() => createDefaultEditorScore());
                pushToast({ title: 'Reset editor draft', variant: 'info' });
              }}
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>

        {/* Compact Fit-Width Measure Cards (Flowing Naturally Side-by-Side) */}
        <div className="flex flex-wrap gap-4">
          {activeTrack.measures.map((measure, mIdx) => (
            <div
              key={measure.id}
              data-testid={`editor-measure-${mIdx}`}
              className="w-fit max-w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5"
            >
              <div className="mb-2.5 flex items-center justify-between gap-4 text-[11px]">
                <span className="font-mono font-semibold text-[var(--accent)]">
                  Bar {mIdx + 1}
                </span>
                <div className="flex items-center gap-0.5">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 px-1.5 text-[10.5px]"
                    onClick={() => {
                      commitDoc((p) => ({
                        ...p,
                        tracks: p.tracks.map((tr, i) =>
                          i !== activeTrackIdx
                            ? tr
                            : {
                                ...tr,
                                measures: tr.measures.map((m, mi) =>
                                  mi !== mIdx
                                    ? m
                                    : {
                                        ...m,
                                        beats: [
                                          ...m.beats,
                                          { id: `b-${Date.now()}-${Math.random()}`, duration: 8, notes: {} },
                                        ],
                                      },
                                ),
                              },
                        ),
                      }));
                    }}
                  >
                    <Plus className="h-3 w-3" /> Beat
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    className="h-6 w-6"
                    title="Copy measure"
                    onClick={() => {
                      setCopiedMeasure(structuredClone(measure));
                      pushToast({ title: `Copied Bar ${mIdx + 1}`, variant: 'info' });
                    }}
                  >
                    <ClipboardCopy className="h-3 w-3" />
                  </Button>
                  {copiedMeasure && (
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      className="h-6 w-6"
                      title="Paste measure"
                      onClick={() => {
                        commitDoc((p) => ({
                          ...p,
                          tracks: p.tracks.map((tr, i) =>
                            i !== activeTrackIdx
                              ? tr
                              : {
                                  ...tr,
                                  measures: tr.measures.map((m, mi) =>
                                    mi === mIdx
                                      ? {
                                          ...structuredClone(copiedMeasure),
                                          id: `m-paste-${Date.now()}`,
                                        }
                                      : m,
                                  ),
                                },
                          ),
                        }));
                      }}
                    >
                      <ClipboardPaste className="h-3 w-3" />
                    </Button>
                  )}
                  {activeTrack.measures.length > 1 && (
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      className="h-6 w-6"
                      title="Delete measure"
                      onClick={() =>
                        commitDoc((p) => ({
                          ...p,
                          tracks: p.tracks.map((tr) => ({
                            ...tr,
                            measures: tr.measures.filter((_, mi) => mi !== mIdx),
                          })),
                        }))
                      }
                    >
                      <Trash2 className="h-3 w-3 text-[var(--danger)]" />
                    </Button>
                  )}
                </div>
              </div>

              <div className="overflow-x-auto">
                <div className="inline-block font-mono text-xs">
                  {Array.from({ length: stringCount }, (_, rowIdx) => {
                    const stringNum = rowIdx + 1;
                    const label = tuningMeta.stringLabelsHighToLow[rowIdx] ?? String(stringNum);
                    return (
                      <div key={stringNum} className="flex items-center">
                        <span className="w-6 shrink-0 text-[11px] font-semibold text-[var(--text-muted)]">
                          {label}
                        </span>
                        <div className="relative flex items-center gap-1.5 py-0.5 pr-1">
                          <div className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-[var(--border-strong)]" />
                          {measure.beats.map((beat, bIdx) => {
                            const fret = beat.notes[stringNum];
                            const isSelected =
                              selectedCell.measureIdx === mIdx &&
                              selectedCell.beatIdx === bIdx &&
                              selectedCell.stringNum === stringNum;
                            return (
                              <button
                                key={beat.id}
                                type="button"
                                onClick={() =>
                                  setSelectedCell({ measureIdx: mIdx, beatIdx: bIdx, stringNum })
                                }
                                data-testid={`cell-${mIdx}-${bIdx}-${stringNum}`}
                                className={cn(
                                  'relative z-10 flex h-7 w-9 shrink-0 items-center justify-center rounded border text-xs font-semibold transition-colors cursor-pointer',
                                  isSelected
                                    ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                                    : typeof fret === 'number'
                                      ? 'border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:border-[var(--accent-border)]'
                                      : 'border-transparent bg-[var(--bg-surface)]/80 text-[var(--text-muted)]/35 hover:border-[var(--border-subtle)] hover:text-[var(--text-secondary)]',
                                )}
                              >
                                {typeof fret === 'number' ? fret : '·'}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}

                  <div className="mt-1.5 flex items-center border-t border-[var(--border-subtle)]/70 pt-1 text-[10px] text-[var(--text-muted)]">
                    <span className="w-6 shrink-0">Dur</span>
                    <div className="flex gap-1.5">
                      {measure.beats.map((beat) => (
                        <span key={beat.id} className="w-9 text-center">
                          1/{beat.duration}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
