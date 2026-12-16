import { useTranslation } from '@/i18n/useTranslation';
import * as Dialog from '@radix-ui/react-dialog';
import { Keyboard, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface ShortcutsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const SHORTCUTS: ReadonlyArray<{ keys: string[]; description: string }> = [
  { keys: ['⌘', 'K'], description: 'Open global Command Palette' },
  { keys: ['Space'], description: 'Play / Pause' },
  { keys: ['←', '→'], description: 'Seek backward / forward (5 seconds)' },
  { keys: ['[', ']'], description:'Set loop points A and B' },
  { keys: ['L'], description: 'Toggle loop playback' },
  { keys: ['M'], description: 'Toggle metronome' },
  { keys: ['F'], description: 'Toggle Cinema' },
  { keys: ['⌘', 'Z'], description: 'Undo in Tab Editor (Shift for Redo)' },
  { keys: ['Esc'], description: 'Exit fullscreen or close open panels' },
];

export function ShortcutsModal({ open, onOpenChange }: ShortcutsModalProps) {
  const { t } = useTranslation();
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[1px]" />
        <Dialog.Content
          aria-describedby="shortcuts-description"
          className="fixed left-1/2 top-1/2 z-50 w-full max-w-md -translate-x-1/2 -translate-y-1/2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-xl focus:outline-none"
        >
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
            <div className="flex items-center gap-2">
              <Keyboard className="h-4 w-4 text-[var(--accent)]" />
              <Dialog.Title className="text-sm font-semibold text-[var(--text-primary)]">
                Keyboard Shortcuts
              </Dialog.Title>
            </div>
            <Dialog.Close asChild>
              <Button variant="ghost" size="icon-sm" aria-label="Close shortcuts dialog">
                <X className="h-4 w-4" />
              </Button>
            </Dialog.Close>
          </div>

          <p id="shortcuts-description" className="mt-3 text-xs text-[var(--text-muted)]">
            Shortcuts pause automatically whenever you are typing in a search or numeric field.
          </p>

          <div className="mt-4 divide-y divide-[var(--border-subtle)]">
            {[...SHORTCUTS, { keys: ['S'], description: t('stage.toggle') }, { keys: ['Esc'], description: t('stage.exit') }].map((item) => (
              <div key={item.description} className="flex items-center justify-between py-2.5 text-xs">
                <span className="text-[var(--text-secondary)]">{item.description}</span>
                <div className="flex items-center gap-1">
                  {item.keys.map((key) => (
                    <kbd
                      key={key}
                      className="rounded border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-2 py-0.5 font-mono text-[11px] font-medium text-[var(--text-primary)]"
                    >
                      {key}
                    </kbd>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 text-[11px] text-[var(--text-muted)]">
            Tip: Click any note or measure in the notation to seek immediately, or click and drag
            across measures to create an A–B loop directly on the sheet.
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
