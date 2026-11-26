import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Lock,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { AudioProfile, RankedFilm, StreamManifest } from '../types/cinema';
import { FilmImage } from './FilmImage';

interface SecureTrailerPlayerProps {
  film: RankedFilm;
  ensureVoterToken: () => Promise<string>;
}

function formatTimecode(sec: number): string {
  const clamped = Math.max(0, Math.floor(sec));
  const mins = Math.floor(clamped / 60);
  const rem = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export function SecureTrailerPlayer({ film, ensureVoterToken }: SecureTrailerPlayerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const oscRefs = useRef<OscillatorNode[]>([]);

  const [manifest, setManifest] = useState<StreamManifest | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  const stopAudio = useCallback(() => {
    for (const osc of oscRefs.current) {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // Ignore already stopped oscillator
      }
    }
    oscRefs.current = [];
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => undefined);
      audioCtxRef.current = null;
    }
    gainNodeRef.current = null;
  }, []);

  const startAudio = useCallback(
    (profile: AudioProfile, muted: boolean) => {
      stopAudio();
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;

      try {
        const ctx = new AudioCtx();
        const master = ctx.createGain();
        master.gain.value = muted ? 0 : 0.06;
        master.connect(ctx.destination);

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 520;
        filter.connect(master);

        const createdOscs: OscillatorNode[] = [];
        profile.chord.forEach((freq, index) => {
          const osc = ctx.createOscillator();
          const oscGain = ctx.createGain();
          osc.type = index === 0 ? 'triangle' : 'sine';
          osc.frequency.value = freq;
          oscGain.gain.value = index === 0 ? 0.45 : 0.2;
          osc.connect(oscGain);
          oscGain.connect(filter);
          osc.start();
          createdOscs.push(osc);
        });

        audioCtxRef.current = ctx;
        gainNodeRef.current = master;
        oscRefs.current = createdOscs;
      } catch {
        // WebAudio blocked or unsupported
      }
    },
    [stopAudio]
  );

  const loadSecureManifest = useCallback(async () => {
    setLoading(true);
    setError(null);
    setIsPlaying(false);
    setCurrentTime(0);
    stopAudio();

    try {
      const voterToken = await ensureVoterToken();
      const tokenRes = await fetch(`/api/films/${encodeURIComponent(film.id)}/stream-token`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${voterToken}`,
          'X-Requested-With': 'AfricaCinemaAwards',
        },
      });
      if (!tokenRes.ok) {
        throw new Error('Impossible d’initialiser la session de lecture sécurisée.');
      }
      const tokenData = (await tokenRes.json()) as { streamToken: string };

      const manifestRes = await fetch(`/api/films/${encodeURIComponent(film.id)}/stream-manifest`, {
        headers: {
          Authorization: `Bearer ${tokenData.streamToken}`,
        },
      });
      if (!manifestRes.ok) {
        throw new Error('Jeton de diffusion refusé par le serveur.');
      }
      const manifestData = (await manifestRes.json()) as StreamManifest;
      setManifest(manifestData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors du chargement du flux sécurisé.');
    } finally {
      setLoading(false);
    }
  }, [ensureVoterToken, film.id, stopAudio]);

  useEffect(() => {
    void loadSecureManifest();
    return () => {
      stopAudio();
    };
  }, [loadSecureManifest, stopAudio]);

  useEffect(() => {
    if (!isPlaying || !manifest) return;
    const interval = window.setInterval(() => {
      setCurrentTime((prev) => {
        const next = prev + 0.1;
        if (next >= manifest.durationSec) {
          setIsPlaying(false);
          stopAudio();
          return manifest.durationSec;
        }
        return next;
      });
    }, 100);
    return () => window.clearInterval(interval);
  }, [isPlaying, manifest, stopAudio]);

  useEffect(() => {
    if (gainNodeRef.current) {
      gainNodeRef.current.gain.value = isMuted ? 0 : 0.06;
    }
  }, [isMuted]);

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(document.fullscreenElement === containerRef.current);
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  const togglePlay = () => {
    if (!manifest) return;
    if (isPlaying) {
      setIsPlaying(false);
      stopAudio();
    } else {
      if (currentTime >= manifest.durationSec) {
        setCurrentTime(0);
      }
      setIsPlaying(true);
      startAudio(manifest.audioProfile, isMuted);
    }
  };

  const handleRestart = () => {
    if (!manifest) return;
    setCurrentTime(0);
    setIsPlaying(true);
    startAudio(manifest.audioProfile, isMuted);
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!manifest) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    setCurrentTime(ratio * manifest.durationSec);
  };

  const toggleFullscreen = async () => {
    const el = containerRef.current;
    if (!el) return;
    try {
      if (document.fullscreenElement === el) {
        await document.exitFullscreen();
      } else {
        await el.requestFullscreen();
      }
    } catch {
      // Fullscreen unavailable in sandboxed frame
    }
  };

  const activeScene = useMemo(() => {
    if (!manifest || manifest.scenes.length === 0) return null;
    return (
      manifest.scenes.find(
        (scene) => currentTime >= scene.startSec && currentTime < scene.endSec
      ) || manifest.scenes[manifest.scenes.length - 1]
    );
  }, [manifest, currentTime]);

  const cameraTransform = useMemo(() => {
    if (!activeScene) return 'scale(1.02)';
    const span = Math.max(1, activeScene.endSec - activeScene.startSec);
    const progress = Math.min(1, Math.max(0, (currentTime - activeScene.startSec) / span));
    switch (activeScene.cameraMove) {
      case 'zoom-in':
        return `scale(${1 + progress * 0.08})`;
      case 'zoom-out':
        return `scale(${1.08 - progress * 0.06})`;
      case 'pan-right':
        return `scale(1.07) translateX(${-2 + progress * 4}%)`;
      case 'pan-left':
        return `scale(1.07) translateX(${2 - progress * 4}%)`;
    }
  }, [activeScene, currentTime]);

  const duration = manifest?.durationSec ?? film.trailerDurationSec;
  const progressPercent = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div className="space-y-3">
      <div
        ref={containerRef}
        onContextMenu={(e) => e.preventDefault()}
        className="relative aspect-video w-full rounded-xl overflow-hidden bg-black border border-white/10 select-none"
      >
        {loading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0B0B0D] text-[#A1A1AA] gap-3">
            <Lock className="w-6 h-6 text-[#D4AF37]" aria-hidden="true" />
            <p className="text-sm font-medium text-[#F5F4F0]">
              Vérification du flux de streaming sécurisé...
            </p>
          </div>
        )}

        {!loading && error && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0B0B0D] p-6 text-center gap-4">
            <p className="text-sm text-[#F87171]">{error}</p>
            <button
              type="button"
              onClick={() => void loadSecureManifest()}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#D4AF37] text-[#070708] rounded-md hover:bg-[#E5C158] transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              Réessayer la connexion sécurisée
            </button>
          </div>
        )}

        {!loading && !error && manifest && (
          <>
            <div
              className="absolute inset-0 transition-transform duration-150 ease-linear will-change-transform"
              style={{ transform: cameraTransform }}
            >
              <FilmImage
                src={manifest.stillUrl}
                alt={`Bande-annonce officielle de ${manifest.title}`}
                title={manifest.title}
                className="w-full h-full object-cover"
              />
            </div>

            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/45 pointer-events-none"
            />

            <div className="absolute top-4 left-4 right-4 flex items-center justify-between text-[11px] font-mono text-[#F5F4F0]/75 pointer-events-none">
              <span className="inline-flex items-center gap-1.5">
                <Lock className="w-3 h-3 text-[#D4AF37]" aria-hidden="true" />
                BANDE-ANNONCE SÉCURISÉE
              </span>
              <span className="tabular-nums opacity-70">{manifest.watermarkCode}</span>
            </div>

            {!isPlaying && currentTime === 0 && (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label={`Lire la bande-annonce de ${manifest.title}`}
                  className="w-16 h-16 rounded-full bg-[#D4AF37] text-[#070708] flex items-center justify-center hover:bg-[#E5C158] hover:scale-105 transition-transform duration-200 shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <Play className="w-7 h-7 ml-0.5" aria-hidden="true" />
                </button>
                <p className="font-display text-2xl sm:text-3xl font-semibold text-[#F5F4F0] mt-4">
                  {manifest.title}
                </p>
                <p className="text-xs text-[#D4D4D8] mt-1">
                  Bande-annonce officielle · {manifest.durationSec} secondes
                </p>
              </div>
            )}

            {(isPlaying || currentTime > 0) && activeScene && (
              <div className="absolute inset-x-6 sm:inset-x-12 bottom-20 text-center pointer-events-none">
                <p className="text-[11px] font-mono tracking-[0.14em] uppercase text-[#D4AF37] mb-1.5">
                  {activeScene.subcaption}
                </p>
                <p className="font-display text-2xl sm:text-3xl lg:text-4xl font-semibold text-[#F5F4F0] text-balance drop-shadow">
                  {activeScene.caption}
                </p>
              </div>
            )}

            <div className="absolute inset-x-0 bottom-0 px-4 pb-3 pt-6 bg-gradient-to-t from-black/95 to-transparent">
              <div
                role="slider"
                tabIndex={0}
                aria-label="Position de lecture de la bande-annonce"
                aria-valuemin={0}
                aria-valuemax={duration}
                aria-valuenow={Math.round(currentTime)}
                onClick={handleSeek}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowRight') {
                    setCurrentTime((t) => Math.min(duration, t + 3));
                  } else if (e.key === 'ArrowLeft') {
                    setCurrentTime((t) => Math.max(0, t - 3));
                  }
                }}
                className="w-full h-2 py-1 cursor-pointer group mb-2"
              >
                <div className="w-full h-1 bg-white/25 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#D4AF37] transition-all duration-100"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={togglePlay}
                    aria-label={isPlaying ? 'Mettre en pause' : 'Lire'}
                    className="w-9 h-9 inline-flex items-center justify-center rounded-md text-[#F5F4F0] hover:bg-white/15 transition-colors"
                  >
                    {isPlaying ? (
                      <Pause className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Play className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleRestart}
                    aria-label="Recommencer la bande-annonce"
                    className="w-9 h-9 inline-flex items-center justify-center rounded-md text-[#A1A1AA] hover:text-[#F5F4F0] hover:bg-white/10 transition-colors"
                  >
                    <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsMuted((m) => !m)}
                    aria-label={isMuted ? 'Activer le son' : 'Couper le son'}
                    className="w-9 h-9 inline-flex items-center justify-center rounded-md text-[#A1A1AA] hover:text-[#F5F4F0] hover:bg-white/10 transition-colors"
                  >
                    {isMuted ? (
                      <VolumeX className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Volume2 className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>

                  <span className="font-mono text-xs text-[#D4D4D8] tabular-nums ml-1">
                    {formatTimecode(currentTime)} / {formatTimecode(duration)}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => void toggleFullscreen()}
                  aria-label={isFullscreen ? 'Quitter le plein écran' : 'Plein écran'}
                  className="w-9 h-9 inline-flex items-center justify-center rounded-md text-[#A1A1AA] hover:text-[#F5F4F0] hover:bg-white/10 transition-colors"
                >
                  {isFullscreen ? (
                    <Minimize2 className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Maximize2 className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#A1A1AA] px-1">
        <span className="inline-flex items-center gap-2">
          <Lock className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
          Flux protégé par jeton signé HMAC · Téléchargement désactivé
        </span>
        {manifest && (
          <button
            type="button"
            onClick={() => void loadSecureManifest()}
            className="text-left sm:text-right text-[#D4AF37] hover:text-[#E5C158] transition-colors whitespace-nowrap"
          >
            Actualiser le jeton de lecture
          </button>
        )}
      </div>
    </div>
  );
}
