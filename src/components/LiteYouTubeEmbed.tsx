import { ExternalLink, Film, Play } from 'lucide-react';
import { useState } from 'react';

interface LiteYouTubeEmbedProps {
  youtubeId: string;
  title: string;
  channel?: string;
  startSeconds?: number;
  matchNote?: string;
}

function formatStartTimestamp(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

/**
 * Privacy-enhanced click-to-load YouTube embed.
 *
 * Renders zero third-party iframes or trackers until the reader explicitly
 * activates the play button, then loads `youtube-nocookie.com/embed/...`.
 */
export function LiteYouTubeEmbed({
  youtubeId,
  title,
  channel,
  startSeconds,
  matchNote,
}: LiteYouTubeEmbedProps) {
  const [activated, setActivated] = useState(false);

  const normalizedStart =
    typeof startSeconds === 'number' && Number.isFinite(startSeconds) && startSeconds > 0
      ? Math.floor(startSeconds)
      : undefined;

  const embedParams = new URLSearchParams({
    autoplay: '1',
    rel: '0',
  });
  if (normalizedStart !== undefined) {
    embedParams.set('start', String(normalizedStart));
  }
  const embedSrc = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(youtubeId)}?${embedParams.toString()}`;

  const watchUrl =
    normalizedStart !== undefined
      ? `https://www.youtube.com/watch?v=${encodeURIComponent(youtubeId)}&t=${normalizedStart}s`
      : `https://www.youtube.com/watch?v=${encodeURIComponent(youtubeId)}`;

  const startLabel =
    normalizedStart !== undefined ? formatStartTimestamp(normalizedStart) : undefined;

  return (
    <article
      data-testid="story-matched-youtube-card"
      className="rounded-2xl bg-surface-muted border border-border-hairline overflow-hidden shadow-card"
    >
      <div className="relative w-full aspect-video bg-scrim-espresso">
        {activated ? (
          <iframe
            data-testid="lite-youtube-iframe"
            src={embedSrc}
            title={title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
            className="w-full h-full border-0"
          />
        ) : (
          <button
            type="button"
            data-testid="lite-youtube-trigger"
            onClick={() => setActivated(true)}
            aria-label={
              startLabel
                ? `Load and play YouTube film: ${title} starting at ${startLabel}`
                : `Load and play YouTube film: ${title}`
            }
            className="group relative flex flex-col items-center justify-center gap-3 w-full h-full p-5 text-center text-ink-primary bg-linear-to-b from-card-surface/90 to-scrim-espresso hover:from-card-surface transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-potteries-brick"
          >
            <span className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-potteries-brick text-scrim-espresso group-hover:bg-potteries-brick-hover shadow-card transition-transform duration-200 group-hover:scale-105 motion-reduce:transform-none">
              <Play className="w-6 h-6 translate-x-0.5" aria-hidden="true" />
            </span>
            <span className="space-y-1 max-w-md">
              <span className="block text-sm sm:text-base font-semibold text-ink-primary leading-snug">
                {title}
              </span>
              <span
                aria-hidden="true"
                className="flex flex-wrap items-center justify-center gap-1.5 text-xs text-ink-secondary"
              >
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-paper-bg/85 border border-border-hairline font-semibold">
                  <Film className="w-3 h-3 text-potteries-brick shrink-0" aria-hidden="true" />
                  <span>YouTube{channel ? ` · ${channel}` : ''}</span>
                </span>
                {startLabel && (
                  <span className="px-2 py-0.5 rounded-full bg-paper-bg/85 border border-border-hairline font-mono-ref tabular-nums">
                    Starts at {startLabel}
                  </span>
                )}
              </span>
            </span>
            <span aria-hidden="true" className="text-xs text-ink-secondary">
              Privacy-enhanced embed · loads only when you tap play
            </span>
          </button>
        )}
      </div>

      <div className="p-3.5 sm:p-4 space-y-2">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0 flex-1 space-y-1">
            <h4 className="text-sm font-semibold text-ink-primary leading-snug m-0">{title}</h4>
            {matchNote && (
              <p className="text-copy-secondary text-ink-secondary leading-relaxed m-0">
                {matchNote}
              </p>
            )}
          </div>
          <a
            href={watchUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[44px] sm:min-h-[36px] rounded-full bg-paper-bg text-ink-primary border border-control-border hover:border-potteries-brick text-xs font-semibold transition-colors shrink-0"
          >
            <span>Open on YouTube</span>
            <ExternalLink className="w-3 h-3 shrink-0 text-potteries-brick" aria-hidden="true" />
            <span className="sr-only"> (opens in new tab)</span>
          </a>
        </div>
      </div>
    </article>
  );
}
