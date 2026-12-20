import { ArrowLeft, BookOpen, ChevronDown, Headphones, Volume2 } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

interface PreviewVoiceTrack {
  id: 'midlands-male' | 'midlands-female' | 'stuart-bell' | 'caro-davy';
  voiceName: string;
  roleLabel: string;
  fileName: string;
  durationLabel: string;
}

interface PreviewStory {
  id: 'steam-trains-down-the-road' | 'when-bombs-fell-1942';
  title: string;
  era: string;
  subtitle: string;
  transcript: string;
  featuredTracks: readonly PreviewVoiceTrack[];
  comparisonTracks: readonly PreviewVoiceTrack[];
}

const AUDIO_PREVIEW_STORIES: readonly PreviewStory[] = [
  {
    id: 'steam-trains-down-the-road',
    title: 'When Steam Trains Stopped Down the Road',
    era: '1859–1962',
    subtitle: 'Biddulph Valley line, Bucknall & Northwood Station, and the greenway today.',
    transcript:
      "Stand near the bottom of Bucknall today, and all you'll hear is birdsong along a quiet, tree-lined footpath. Yet for nearly a century, this exact stretch behind the houses echoed with the sharp whistle of steam trains. Back in August 1859, the North Staffordshire Railway opened the Biddulph Valley line here, hauling heavy wagons of coal and ironstone. Five years later, on the first of June 1864, families stepped onto the brand-new platforms of Bucknall and Northwood Station. For generations, it linked the neighbourhood to Hanley, Leek, and the moorlands beyond. Commuters climbed aboard morning trains in clouds of white smoke, while summer day-trippers poured out for outings at nearby Finney Gardens. Regular passenger trains finished on the seventh of May 1956, and the station closed for good on the fourth of June 1962. Just two months later, on the third of August, railway photographer Ben Brooksbank stood here and captured the quiet platform and signal box before goods trains eventually faded away too. Next time you walk that flat, straight greenway behind Leek Road and Bucknall Park, look out for the old stone bridge abutments where trains once crossed the River Trent and the Caldon Canal.",
    featuredTracks: [
      {
        id: 'midlands-male',
        voiceName: 'Midlands Male',
        roleLabel: 'British Midlands · Male',
        fileName: 'steam-trains-midlands-male.mp3',
        durationLabel: '1:08',
      },
      {
        id: 'midlands-female',
        voiceName: 'Midlands Female',
        roleLabel: 'British Midlands · Female',
        fileName: 'steam-trains-midlands-female.mp3',
        durationLabel: '1:10',
      },
    ],
    comparisonTracks: [
      {
        id: 'stuart-bell',
        voiceName: 'Stuart Bell',
        roleLabel: 'Earlier preview · Male',
        fileName: 'steam-trains-stuart-bell.mp3',
        durationLabel: '1:21',
      },
      {
        id: 'caro-davy',
        voiceName: 'Caro Davy',
        roleLabel: 'Earlier preview · Female',
        fileName: 'steam-trains-caro-davy.mp3',
        durationLabel: '1:18',
      },
    ],
  },
  {
    id: 'when-bombs-fell-1942',
    title: 'When a Wartime Bomb Fell Behind Heath House Lane',
    era: '23 August 1942',
    subtitle: 'Blackout nights along Leek Road and the raid remembered behind Heath House Lane.',
    transcript:
      "During the Second World War, blackout curtains were drawn tightly across every window along Leek Road, hiding the glow of Stoke-on-Trent's factories, railways, and collieries from bombers overhead. Then, on the night of the twenty-third of August 1942, the war landed right on Bucknall's doorstep. A German bomb plunged into a field just behind Heath House Lane, a short walk from Leek Road, blasting a deep crater into the earth and damaging nearby homes. Local resident David Salt later remembered sitting out the raid inside an Anderson shelter, with neighbours convinced the aircraft had been aiming for the British Aluminium Works up at Milton. If you walk up to Heath House Lane today and look across that open green ground behind the houses, it is hard to picture a wartime bomb crater where walkers and birds pass so peacefully now.",
    featuredTracks: [
      {
        id: 'midlands-male',
        voiceName: 'Midlands Male',
        roleLabel: 'British Midlands · Male',
        fileName: 'when-bombs-fell-1942-midlands-male.mp3',
        durationLabel: '0:45',
      },
      {
        id: 'midlands-female',
        voiceName: 'Midlands Female',
        roleLabel: 'British Midlands · Female',
        fileName: 'when-bombs-fell-1942-midlands-female.mp3',
        durationLabel: '0:49',
      },
    ],
    comparisonTracks: [
      {
        id: 'stuart-bell',
        voiceName: 'Stuart Bell',
        roleLabel: 'Earlier preview · Male',
        fileName: 'when-bombs-fell-1942-stuart-bell.mp3',
        durationLabel: '0:55',
      },
      {
        id: 'caro-davy',
        voiceName: 'Caro Davy',
        roleLabel: 'Earlier preview · Female',
        fileName: 'when-bombs-fell-1942-caro-davy.mp3',
        durationLabel: '0:52',
      },
    ],
  },
];

function buildPreviewAudioUrl(fileName: string): string {
  const rawBase = (import.meta as { env?: { BASE_URL?: string } }).env?.BASE_URL?.trim() || '/';
  const normalizedBase = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;
  return `${normalizedBase}audio/preview/${fileName}`;
}

interface AudioPreviewPageProps {
  onBackToArchive: () => void;
}

export default function AudioPreviewPage({ onBackToArchive }: AudioPreviewPageProps) {
  const audioRefs = useRef<Record<string, HTMLAudioElement | null>>({});
  const [openTranscripts, setOpenTranscripts] = useState<Record<string, boolean>>({});
  const [activeTrackKey, setActiveTrackKey] = useState<string | null>(null);

  useEffect(() => {
    document.title = 'Audio Narration Voice Preview — Bucknall & the Caldon Canal';
  }, []);

  const handlePlay = useCallback((trackKey: string) => {
    setActiveTrackKey(trackKey);
    for (const [key, audioEl] of Object.entries(audioRefs.current)) {
      if (key !== trackKey && audioEl && !audioEl.paused) {
        audioEl.pause();
      }
    }
  }, []);

  const handlePauseOrEnd = useCallback((trackKey: string) => {
    setActiveTrackKey((current) => (current === trackKey ? null : current));
  }, []);

  const toggleTranscript = useCallback((storyId: string) => {
    setOpenTranscripts((prev) => ({
      ...prev,
      [storyId]: !prev[storyId],
    }));
  }, []);

  return (
    <div
      data-testid="audio-preview-page"
      className="min-h-screen bg-paper-bg text-ink-primary flex flex-col"
    >
      <header className="border-b border-border-hairline bg-white/95 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-3.5 sm:py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wider text-potteries-brick">
              Unlisted Voice Preview · British Midlands
            </p>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-ink-primary leading-tight">
              Audio Narration Comparison
            </h1>
          </div>
          <button
            type="button"
            onClick={onBackToArchive}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-xl bg-paper-bg text-ink-primary border border-control-border hover:bg-surface-muted text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Back to main archive</span>
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        <section className="rounded-2xl bg-white border border-border-hairline shadow-card p-4 sm:p-6 space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#1F5E5B]">
            <Headphones className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>New British Midlands Voices</span>
          </div>
          <p className="text-sm sm:text-base text-ink-secondary leading-relaxed">
            Listen to our two new <strong className="text-ink-primary">Midlands Male</strong> and{' '}
            <strong className="text-ink-primary">Midlands Female</strong> narrators reading two
            local Bucknall stories in full continuous takes. Below each story, the earlier Stuart
            Bell and Caro Davy previews remain available so you can switch back and forth and
            compare warmth and clarity. Playing any track automatically pauses the others.
          </p>
        </section>

        <div className="space-y-6">
          {AUDIO_PREVIEW_STORIES.map((story, storyIndex) => {
            const transcriptOpen = Boolean(openTranscripts[story.id]);
            const transcriptPanelId = `preview-transcript-${story.id}`;
            return (
              <article
                key={story.id}
                data-testid={`audio-preview-story-${story.id}`}
                className="rounded-2xl bg-white border border-border-hairline shadow-card p-4 sm:p-6 space-y-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-surface-muted text-potteries-brick border border-border-hairline">
                      Story {storyIndex + 1} of {AUDIO_PREVIEW_STORIES.length}
                    </span>
                    <span className="text-ink-secondary">{story.era}</span>
                  </div>
                  <h2 className="text-lg sm:text-xl font-bold text-ink-primary leading-snug">
                    {story.title}
                  </h2>
                  <p className="text-sm text-ink-secondary">{story.subtitle}</p>
                </div>

                <div data-testid={`audio-preview-featured-${story.id}`} className="space-y-2.5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#1F5E5B]">
                    New preview: British Midlands voices
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {story.featuredTracks.map((track) => {
                      const trackKey = `${story.id}:${track.id}`;
                      const isPlaying = activeTrackKey === trackKey;
                      const src = buildPreviewAudioUrl(track.fileName);
                      return (
                        <div
                          key={trackKey}
                          data-testid={`audio-preview-track-${story.id}-${track.id}`}
                          className={`rounded-xl border p-3.5 sm:p-4 space-y-2.5 transition-colors ${
                            isPlaying
                              ? 'bg-[#EEF4F0] border-[#1F5E5B]'
                              : 'bg-paper-bg border-border-hairline'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <Volume2
                                className="w-4 h-4 text-[#1F5E5B] shrink-0"
                                aria-hidden="true"
                              />
                              <div className="min-w-0">
                                <p className="text-sm font-bold text-ink-primary leading-tight">
                                  {track.voiceName}
                                </p>
                                <p className="text-xs text-ink-secondary">{track.roleLabel}</p>
                              </div>
                            </div>
                            <span className="text-xs font-mono-ref text-ink-secondary shrink-0">
                              {track.durationLabel}
                            </span>
                          </div>
                          {/* biome-ignore lint/a11y/useMediaCaption: Read-along transcript is rendered directly below each story card */}
                          <audio
                            ref={(el) => {
                              audioRefs.current[trackKey] = el;
                            }}
                            controls
                            preload="metadata"
                            src={src}
                            aria-label={`${story.title} — ${track.voiceName} (${track.roleLabel})`}
                            onPlay={() => handlePlay(trackKey)}
                            onPause={() => handlePauseOrEnd(trackKey)}
                            onEnded={() => handlePauseOrEnd(trackKey)}
                            className="w-full h-11"
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div
                  data-testid={`audio-preview-comparison-${story.id}`}
                  className="rounded-xl bg-surface-muted/50 border border-border-hairline p-3.5 sm:p-4 space-y-2.5"
                >
                  <p className="text-xs font-semibold text-ink-secondary">
                    Earlier preview for comparison: Stuart Bell &amp; Caro Davy
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {story.comparisonTracks.map((track) => {
                      const trackKey = `${story.id}:${track.id}`;
                      const isPlaying = activeTrackKey === trackKey;
                      const src = buildPreviewAudioUrl(track.fileName);
                      return (
                        <div
                          key={trackKey}
                          data-testid={`audio-preview-track-${story.id}-${track.id}`}
                          className={`rounded-xl border p-3 space-y-2 transition-colors ${
                            isPlaying
                              ? 'bg-[#EEF4F0] border-[#1F5E5B]'
                              : 'bg-white border-border-hairline'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <Volume2
                                className="w-4 h-4 text-ink-secondary shrink-0"
                                aria-hidden="true"
                              />
                              <div className="min-w-0">
                                <p className="text-sm font-semibold text-ink-primary leading-tight">
                                  {track.voiceName}
                                </p>
                                <p className="text-xs text-ink-secondary">{track.roleLabel}</p>
                              </div>
                            </div>
                            <span className="text-xs font-mono-ref text-ink-secondary shrink-0">
                              {track.durationLabel}
                            </span>
                          </div>
                          {/* biome-ignore lint/a11y/useMediaCaption: Read-along transcript is rendered directly below each story card */}
                          <audio
                            ref={(el) => {
                              audioRefs.current[trackKey] = el;
                            }}
                            controls
                            preload="metadata"
                            src={src}
                            aria-label={`${story.title} — ${track.voiceName} (${track.roleLabel})`}
                            onPlay={() => handlePlay(trackKey)}
                            onPause={() => handlePauseOrEnd(trackKey)}
                            onEnded={() => handlePauseOrEnd(trackKey)}
                            className="w-full h-11"
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="border-t border-border-hairline pt-3">
                  <button
                    type="button"
                    aria-expanded={transcriptOpen}
                    aria-controls={transcriptPanelId}
                    onClick={() => toggleTranscript(story.id)}
                    className="inline-flex items-center gap-2 px-3 py-2 min-h-[44px] rounded-xl bg-paper-bg text-ink-primary border border-control-border hover:bg-surface-muted text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                  >
                    <BookOpen
                      className="w-4 h-4 text-potteries-brick shrink-0"
                      aria-hidden="true"
                    />
                    <span>
                      {transcriptOpen ? 'Hide read-along transcript' : 'Show read-along transcript'}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 shrink-0 transition-transform ${
                        transcriptOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {transcriptOpen && (
                    <div
                      id={transcriptPanelId}
                      className="mt-3 rounded-xl bg-paper-bg border border-border-hairline p-4 text-sm sm:text-base text-ink-primary leading-relaxed"
                    >
                      <p className="m-0">{story.transcript}</p>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </main>
    </div>
  );
}
