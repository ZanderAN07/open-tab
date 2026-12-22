import {
  ArrowLeft,
  CheckCircle2,
  Download,
  ExternalLink,
  HardDriveDownload,
  Play,
  ShieldCheck,
  Sparkles,
  Star,
} from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { useLibraryStore } from '@/stores/libraryStore';
import { PRACTICE_STATUS_LABELS } from '@/stores/practiceStore';
import { useUiStore } from '@/stores/uiStore';
import type { PracticeStatus } from '@/types/library';
import { formatTimeMs } from '@/utils/musicMath';

export function SongDetailPage() {
  const tabs = useLibraryStore((s) => s.tabs);
  const collections = useLibraryStore((s) => s.collections);
  const detailTabId = useLibraryStore((s) => s.detailTabId);
  const activeTabId = useLibraryStore((s) => s.activeTabId);
  const selectTab = useLibraryStore((s) => s.selectTab);
  const toggleFavorite = useLibraryStore((s) => s.toggleFavorite);
  const updateTabMetadata = useLibraryStore((s) => s.updateTabMetadata);
  const toggleTabInCollection = useLibraryStore((s) => s.toggleTabInCollection);
  const cacheTabOffline = useLibraryStore((s) => s.cacheTabOffline);
  const downloadTabFile = useLibraryStore((s) => s.downloadTabFile);

  const setRoute = useUiStore((s) => s.setRoute);
  const setFretboardOpen = useUiStore((s) => s.setFretboardOpen);
  const pushToast = useUiStore((s) => s.pushToast);

  const [isCaching, setIsCaching] = useState(false);

  const tab =
    tabs.find((t) => t.id === detailTabId) ??
    tabs.find((t) => t.id === activeTabId) ??
    tabs[0] ??
    null;

  if (!tab) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center p-10 text-center">
        <p className="text-sm font-medium text-[var(--text-primary)]">No song selected</p>
        <Button variant="default" className="mt-3" onClick={() => setRoute('library')}>
          Back to Library
        </Button>
      </div>
    );
  }

  const openAndPlay = (withFretboard = false) => {
    void selectTab(tab.id);
    if (withFretboard) {useUiStore.getState().updatePreferences({playerView:'tab'});setFretboardOpen(true);}
    setRoute('player');
  };

  const handleCacheOffline = async () => {
    setIsCaching(true);
    const ok = await cacheTabOffline(tab.id);
    setIsCaching(false);
    pushToast({
      title: ok ? `Cached "${tab.title}" for offline playback` : 'Could not cache score offline',
      variant: ok ? 'success' : 'error',
    });
  };

  const handleDownload = async () => {
    const ok = await downloadTabFile(tab.id);
    pushToast({
      title: ok ? `Downloaded ${tab.fileName}` : 'Score redistribution is not permitted',
      variant: ok ? 'success' : 'error',
    });
  };

  const estimatedSet = new Set(tab.estimatedFields ?? []);

  return (
    <div
      data-testid="song-detail-page"
      className="flex-1 overflow-y-auto bg-[var(--bg-app)] px-6 py-7 sm:px-10"
    >
      <div className="mx-auto max-w-4xl space-y-7 pb-12">
        {/* Back Breadcrumb */}
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setRoute('library')}
            className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Library
          </button>
          <span className="font-mono text-[10.5px] text-[var(--text-muted)]">
            {tab.dataset ?? 'Local Library'} · {tab.format.toUpperCase()}
          </span>
        </div>

        {/* Hero Title & Primary Actions */}
        <section className="space-y-4 border-b border-[var(--border-subtle)] pb-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-[11px]">
              <span className="inline-flex items-center gap-1 font-medium text-[var(--accent)]">
                <ShieldCheck className="h-3.5 w-3.5" />
                {tab.licenseSpdx ?? tab.license}
              </span>
              <span className="text-[var(--text-muted)]">·</span>
              <span className="text-[var(--text-secondary)]">
                {tab.fingeringStatus === 'estimated'
                  ? 'Tab Fingering: Estimated (DP Solver)'
                  : 'Tab Fingering: Verified'}
              </span>
              {tab.offlineCached && (
                <>
                  <span className="text-[var(--text-muted)]">·</span>
                  <span className="inline-flex items-center gap-1 text-[var(--text-secondary)]">
                    <CheckCircle2 className="h-3 w-3 text-[var(--accent)]" /> Offline Ready
                  </span>
                </>
              )}
            </div>

            <h1
              className="editorial mt-2"
              lang={/\p{Script=Han}/u.test(tab.title) ? 'zh-CN' : 'en'}
            >
              {tab.title}
            </h1>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              {tab.composer && tab.composer !== tab.artist
                ? `${tab.artist} · Composed by ${tab.composer}`
                : tab.artist}
              {tab.genre ? ` · ${tab.genre}` : ''}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="accent"
              onClick={() => openAndPlay(false)}
              data-testid="song-detail-play-button"
            >
              <Play className="h-3.5 w-3.5 fill-current" /> Open &amp; Play Tablature
            </Button>
            <Button
              variant="default"
              onClick={() => openAndPlay(true)}
              data-testid="song-detail-open-fretboard"
            >
              Open with Fretboard
            </Button>
            <Button variant="default" onClick={() => void toggleFavorite(tab.id)}>
              <Star className="h-3.5 w-3.5" fill={tab.isFavorite ? 'currentColor' : 'none'} />
              {tab.isFavorite ? 'Favorited' : 'Favorite'}
            </Button>
            {tab.sampleUrl && !tab.offlineCached && (
              <Button
                variant="default"
                disabled={isCaching}
                onClick={() => void handleCacheOffline()}
                data-testid="song-detail-cache-offline"
              >
                <HardDriveDownload className="h-3.5 w-3.5" />
                {isCaching ? 'Caching…' : 'Cache Offline'}
              </Button>
            )}
            {tab.redistributable && (
              <Button
                variant="default"
                onClick={() => void handleDownload()}
                data-testid="song-detail-download-button"
              >
                <Download className="h-3.5 w-3.5" /> Download ({tab.format.toUpperCase()})
              </Button>
            )}
          </div>
        </section>

        {/* Musical Specifications Bar */}
        <section className="grid grid-cols-2 gap-4 border-b border-[var(--border-subtle)] pb-6 sm:grid-cols-3 lg:grid-cols-6">
          {[
            { label: 'Tempo', value: `${tab.tempo} BPM`, est: estimatedSet.has('tempo') },
            { label: 'Key', value: tab.musicalKey || '—', est: estimatedSet.has('musicalKey') },
            { label: 'Time Sig', value: tab.timeSignature || '4/4', est: false },
            {
              label: 'Duration',
              value: tab.durationSeconds ? formatTimeMs(tab.durationSeconds * 1000) : '—',
              est: false,
            },
            { label: 'Tuning', value: tab.tuningLabel, est: false },
            {
              label: 'Difficulty',
              value: tab.difficulty || 'Intermediate',
              est: estimatedSet.has('difficulty'),
            },
          ].map((stat) => (
            <div key={stat.label}>
              <div className="flex items-center gap-1 text-[10.5px] text-[var(--text-muted)]">
                <span>{stat.label}</span>
                {stat.est && (
                  <span title="Automatically estimated from score geometry">
                    <Sparkles className="h-2.5 w-2.5 text-[var(--warning)]" />
                  </span>
                )}
              </div>
              <p className="mt-1 font-mono text-sm font-semibold text-[var(--text-primary)] tabular-nums">
                {stat.value}
              </p>
            </div>
          ))}
        </section>

        {/* Two-Column Detail Split: Instruments/Progress + Source/License */}
        <section className="grid gap-8 md:grid-cols-2">
          <div className="space-y-5">
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Tracks &amp; Techniques
              </h2>
              <p className="mt-2 text-xs text-[var(--text-secondary)]">
                {(tab.instruments?.length ? tab.instruments : tab.tracksSummary).join(', ')} ·{' '}
                <span className="font-mono">{tab.measureCount ?? '—'} measures</span>
              </p>
              {tab.techniques && tab.techniques.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {tab.techniques.map((tech) => (
                    <span
                      key={tech}
                      className="rounded bg-[var(--bg-elevated)] px-2 py-0.5 text-[11px] text-[var(--text-secondary)]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-3 border-t border-[var(--border-subtle)] pt-4">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Personal Practice &amp; Collections
              </h2>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <label className="space-y-1">
                  <span className="text-[11px] text-[var(--text-muted)]">Mastery Status</span>
                  <select
                    value={tab.practiceStatus}
                    onChange={(e) =>
                      void updateTabMetadata(tab.id, {
                        practiceStatus: e.target.value as PracticeStatus,
                      })
                    }
                    className="h-8 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs text-[var(--text-primary)]"
                  >
                    {Object.entries(PRACTICE_STATUS_LABELS).map(([k, lbl]) => (
                      <option key={k} value={k}>
                        {lbl}
                      </option>
                    ))}
                  </select>
                </label>

                {collections.length > 0 && (
                  <label className="space-y-1">
                    <span className="text-[11px] text-[var(--text-muted)]">Collections</span>
                    <select
                      value=""
                      onChange={(e) => {
                        if (!e.target.value) return;
                        toggleTabInCollection(e.target.value, tab.id);
                        pushToast({ title: 'Updated collection', variant: 'success' });
                      }}
                      className="h-8 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs text-[var(--text-primary)]"
                    >
                      <option value="">Toggle collection…</option>
                      {collections.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.tabIds.includes(tab.id) ? `✓ ${c.name}` : c.name}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
              </div>

              <label className="block space-y-1 text-xs">
                <span className="text-[11px] text-[var(--text-muted)]">Personal Notes</span>
                <textarea
                  rows={3}
                  value={tab.notes}
                  onChange={(e) => void updateTabMetadata(tab.id, { notes: e.target.value })}
                  placeholder="Add fingering adjustments, target tempo, tone settings…"
                  className="w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 text-xs text-[var(--text-primary)] focus:border-[var(--border-strong)] focus:outline-none"
                />
              </label>
            </div>
          </div>

          {/* Provenance, Licensing & Verification Metadata */}
          <div className="space-y-3 border-t border-[var(--border-subtle)] pt-4 md:border-l md:border-t-0 md:pl-7 md:pt-0">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              License, Provenance &amp; Verification
            </h2>

            <dl className="divide-y divide-[var(--border-subtle)] text-xs">
              <div className="flex justify-between gap-4 py-2">
                <dt className="text-[var(--text-muted)]">Dataset</dt>
                <dd className="font-medium text-[var(--text-primary)]">
                  {tab.dataset ?? 'Local Library'}
                </dd>
              </div>
              <div className="flex justify-between gap-4 py-2">
                <dt className="text-[var(--text-muted)]">License</dt>
                <dd className="text-right text-[var(--text-primary)]">{tab.license}</dd>
              </div>
              <div className="flex justify-between gap-4 py-2">
                <dt className="text-[var(--text-muted)]">Redistribution</dt>
                <dd className="font-mono text-[var(--text-secondary)]">
                  {tab.redistributable ? 'Permitted (Downloadable)' : 'Private / Restricted'}
                </dd>
              </div>
              <div className="flex justify-between gap-4 py-2">
                <dt className="text-[var(--text-muted)]">Verification</dt>
                <dd className="font-mono capitalize text-[var(--accent)]">
                  {tab.verificationStatus ?? 'verified'}
                </dd>
              </div>
              <div className="flex justify-between gap-4 py-2">
                <dt className="text-[var(--text-muted)]">Fingering Data</dt>
                <dd className="text-right text-[var(--text-secondary)]">
                  {tab.fingeringStatus === 'estimated'
                    ? 'Estimated via DP solver'
                    : 'Verified from source'}
                </dd>
              </div>
              {tab.attribution && (
                <div className="py-2">
                  <dt className="text-[var(--text-muted)]">Attribution</dt>
                  <dd className="mt-1 leading-relaxed text-[var(--text-secondary)]">
                    {tab.attribution}
                  </dd>
                </div>
              )}
              {tab.sourceUrl && (
                <div className="flex items-center justify-between gap-4 py-2">
                  <dt className="text-[var(--text-muted)]">Upstream Source</dt>
                  <dd>
                    <a
                      href={tab.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[var(--accent)] hover:underline"
                    >
                      View Source <ExternalLink className="h-3 w-3" />
                    </a>
                  </dd>
                </div>
              )}
              {tab.contentHash && (
                <div className="flex justify-between gap-4 py-2">
                  <dt className="text-[var(--text-muted)]">File Hash</dt>
                  <dd className="font-mono text-[10.5px] text-[var(--text-muted)]">
                    {tab.contentHash.slice(0, 16)}…
                  </dd>
                </div>
              )}
            </dl>
          </div>
        </section>
      </div>
    </div>
  );
}
