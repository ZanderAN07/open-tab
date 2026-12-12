import * as Dialog from '@radix-ui/react-dialog';
import {
  BarChart3,
  BookOpen,
  FileEdit,
  Guitar,
  Home,
  LayoutTemplate,
  Library,
  Moon,
  Music,
  Play,
  Repeat,
  Search,
  Settings,
  Sun,
  Timer,
  Upload,
  Wrench,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { useLibraryStore } from '@/stores/libraryStore';
import { usePlayerStore } from '@/stores/playerStore';
import { useUiStore } from '@/stores/uiStore';
import type { WorkspacePreset } from '@/types/settings';
import { cn } from '@/utils/cn';

interface CommandPaletteProps {
  onOpenImportPicker: () => void;
}

interface CommandItem {
  id: string;
  group: 'Songs' | 'Navigate' | 'Practice & Playback' | 'Workspaces';
  label: string;
  meta?: string;
  icon: typeof Music;
  run: () => void;
}

export function CommandPalette({ onOpenImportPicker }: CommandPaletteProps) {
  const open = useUiStore((s) => s.commandPaletteOpen);
  const setOpen = useUiStore((s) => s.setCommandPaletteOpen);
  const theme = useUiStore((s) => s.theme);
  const toggleTheme = useUiStore((s) => s.toggleTheme);
  const toggleFretboard = useUiStore((s) => s.toggleFretboard);
  const setRoute = useUiStore((s) => s.setRoute);
  const applyWorkspacePreset = useUiStore((s) => s.applyWorkspacePreset);

  const tabs = useLibraryStore((s) => s.tabs);
  const selectTab = useLibraryStore((s) => s.selectTab);

  const playPause = usePlayerStore((s) => s.playPause);
  const toggleLoop = usePlayerStore((s) => s.toggleLoop);
  const toggleMetronome = usePlayerStore((s) => s.toggleMetronome);
  const setPlaybackSpeed = usePlayerStore((s) => s.setPlaybackSpeed);

  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  const allItems = useMemo<CommandItem[]>(() => {
    const songItems: CommandItem[] = tabs.map((tab) => ({
      id: `song-${tab.id}`,
      group: 'Songs',
      label: tab.title,
      meta: [
        tab.composer && tab.composer !== tab.artist ? `${tab.artist} · ${tab.composer}` : tab.artist,
        tab.genre,
        tab.dataset,
        tab.tuningLabel,
        `${tab.tempo} BPM`,
      ]
        .filter(Boolean)
        .join(' · '),
      icon: Music,
      run: () => {
        void selectTab(tab.id);
        setRoute('player');
      },
    }));

    const navItems: CommandItem[] = [
      { id: 'nav-home', group: 'Navigate', label: 'Go to Home', icon: Home, run: () => setRoute('home') },
      { id: 'nav-player', group: 'Navigate', label: 'Go to Tab Player', icon: Play, run: () => setRoute('player') },
      { id: 'nav-library', group: 'Navigate', label: 'Go to Library & Search', icon: Library, run: () => setRoute('library') },
      { id: 'nav-books', group: 'Navigate', label: 'Go to Study Books', icon: BookOpen, run: () => setRoute('books') },
      { id: 'nav-practice', group: 'Navigate', label: 'Go to Practice Dashboard & Planner', icon: BarChart3, run: () => setRoute('practice') },
      { id: 'nav-tools', group: 'Navigate', label: 'Open Tuner, Metronome & Theory Tools', icon: Wrench, run: () => setRoute('tools') },
      { id: 'nav-editor', group: 'Navigate', label: 'Open Tablature Editor', icon: FileEdit, run: () => setRoute('editor') },
      { id: 'nav-settings', group: 'Navigate', label: 'Open Settings', icon: Settings, run: () => setRoute('settings') },
      { id: 'act-import', group: 'Navigate', label: 'Import Local Tab File (.gp, .musicxml)', icon: Upload, run: onOpenImportPicker },
    ];

    const actionItems: CommandItem[] = [
      { id: 'act-play', group: 'Practice & Playback', label: 'Play / Pause Playback', meta: 'Space', icon: Play, run: playPause },
      { id: 'act-fretboard', group: 'Practice & Playback', label: 'Toggle Virtual Fretboard', icon: Guitar, run: () => { setRoute('player'); toggleFretboard(); } },
      { id: 'act-loop', group: 'Practice & Playback', label: 'Toggle Loop Playback', meta: 'L', icon: Repeat, run: toggleLoop },
      { id: 'act-metro', group: 'Practice & Playback', label: 'Toggle Metronome Click', meta: 'M', icon: Timer, run: toggleMetronome },
      { id: 'act-speed-75', group: 'Practice & Playback', label: 'Set Playback Speed to 75%', icon: Timer, run: () => setPlaybackSpeed(0.75) },
      { id: 'act-speed-100', group: 'Practice & Playback', label: 'Reset Playback Speed to 100%', icon: Timer, run: () => setPlaybackSpeed(1.0) },
      {
        id: 'act-theme',
        group: 'Practice & Playback',
        label: theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode',
        icon: theme === 'dark' ? Sun : Moon,
        run: toggleTheme,
      },
    ];

    const workspaceItems: CommandItem[] = (
      ['minimal', 'reading', 'practice', 'editing', 'studio'] as WorkspacePreset[]
    ).map((preset) => ({
      id: `ws-${preset}`,
      group: 'Workspaces',
      label: `Switch Workspace: ${preset[0]?.toUpperCase()}${preset.slice(1)} Mode`,
      icon: LayoutTemplate,
      run: () => applyWorkspacePreset(preset),
    }));

    return [...songItems, ...navItems, ...actionItems, ...workspaceItems];
  }, [
    tabs,
    selectTab,
    setRoute,
    onOpenImportPicker,
    playPause,
    toggleFretboard,
    toggleLoop,
    toggleMetronome,
    setPlaybackSpeed,
    theme,
    toggleTheme,
    applyWorkspacePreset,
  ]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allItems.slice(0, 14);
    return allItems
      .filter(
        (item) =>
          item.label.toLowerCase().includes(q) ||
          (item.meta?.toLowerCase().includes(q) ?? false) ||
          item.group.toLowerCase().includes(q),
      )
      .slice(0, 14);
  }, [allItems, query]);

  const safeIdx = Math.min(activeIndex, Math.max(0, filtered.length - 1));

  const execute = (item: CommandItem | undefined) => {
    if (!item) return;
    setOpen(false);
    setQuery('');
    setActiveIndex(0);
    item.run();
  };

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) {
          setQuery('');
          setActiveIndex(0);
        }
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[1px]" />
        <Dialog.Content
          aria-label="Command palette"
          data-testid="command-palette"
          className="fixed left-1/2 top-[15%] z-50 w-full max-w-lg -translate-x-1/2 overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-2xl focus:outline-none"
        >
          <Dialog.Title className="sr-only">Command Palette</Dialog.Title>
          <div className="flex items-center gap-2 border-b border-[var(--border-subtle)] px-3.5 py-2.5">
            <Search className="h-4 w-4 text-[var(--text-muted)]" />
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActiveIndex(0);
              }}
              onKeyDown={(e) => {
                if (e.key === 'ArrowDown') {
                  e.preventDefault();
                  setActiveIndex((i) => Math.min(filtered.length - 1, i + 1));
                } else if (e.key === 'ArrowUp') {
                  e.preventDefault();
                  setActiveIndex((i) => Math.max(0, i - 1));
                } else if (e.key === 'Enter') {
                  e.preventDefault();
                  execute(filtered[safeIdx]);
                }
              }}
              placeholder="Search songs, tools, workspaces, actions…"
              data-testid="command-palette-input"
              className="flex-1 bg-transparent text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
            />
            <kbd className="rounded border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-muted)]">
              ESC
            </kbd>
          </div>

          <div className="max-h-80 overflow-y-auto p-1.5">
            {filtered.length === 0 ? (
              <p className="py-8 text-center text-xs text-[var(--text-muted)]">
                No matching songs or commands
              </p>
            ) : (
              filtered.map((item, idx) => {
                const Icon = item.icon;
                const active = idx === safeIdx;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => execute(item)}
                    className={cn(
                      'flex w-full items-center justify-between gap-3 rounded-md px-2.5 py-2 text-left text-xs transition-colors cursor-pointer',
                      active
                        ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                        : 'text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]',
                    )}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <Icon className="h-3.5 w-3.5 shrink-0 opacity-80" />
                      <div className="min-w-0">
                        <p className="truncate font-medium">{item.label}</p>
                        {item.meta && (
                          <p className="truncate text-[10px] text-[var(--text-muted)]">
                            {item.meta}
                          </p>
                        )}
                      </div>
                    </div>
                    <span className="shrink-0 font-mono text-[10px] text-[var(--text-muted)]">
                      {item.group}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
