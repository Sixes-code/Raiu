import { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Share2, ThumbsUp } from 'lucide-react';
import type { RankedFilm } from '../types/cinema';
import { SecureTrailerPlayer } from './SecureTrailerPlayer';

interface FilmDetailPageProps {
  film: RankedFilm;
  allFilms: RankedFilm[];
  totalVotes: number;
  hasVoted: boolean;
  isVoting: boolean;
  ensureVoterToken: () => Promise<string>;
  onVote: (filmId: string) => void;
  onBack: () => void;
  onSelectFilm: (film: RankedFilm) => void;
}

export function FilmDetailPage({
  film,
  allFilms,
  totalVotes,
  hasVoted,
  isVoting,
  ensureVoterToken,
  onVote,
  onBack,
  onSelectFilm,
}: FilmDetailPageProps) {
  const [copied, setCopied] = useState(false);

  const currentIdx = allFilms.findIndex((f) => f.id === film.id);
  const prevFilm = currentIdx > 0 ? allFilms[currentIdx - 1] : null;
  const nextFilm =
    currentIdx >= 0 && currentIdx < allFilms.length - 1 ? allFilms[currentIdx + 1] : null;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      // Clipboard blocked in restricted frame
    }
  };

  return (
    <main className="max-w-[1320px] mx-auto px-4 sm:px-8 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-8 border-b border-white/10">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#A1A1AA] hover:text-[#F5F4F0] transition-colors whitespace-nowrap min-h-[40px]"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Retour à la sélection officielle
        </button>

        <div className="flex items-center gap-3 text-xs text-[#A1A1AA]">
          {prevFilm && (
            <button
              type="button"
              onClick={() => onSelectFilm(prevFilm)}
              className="inline-flex items-center gap-1.5 px-3 py-2 border border-white/15 rounded-md hover:border-white/35 hover:text-[#F5F4F0] transition-colors whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              Précédent
            </button>
          )}
          {nextFilm && (
            <button
              type="button"
              onClick={() => onSelectFilm(nextFilm)}
              className="inline-flex items-center gap-1.5 px-3 py-2 border border-white/15 rounded-md hover:border-white/35 hover:text-[#F5F4F0] transition-colors whitespace-nowrap"
            >
              Suivant
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-8 space-y-8">
          <SecureTrailerPlayer film={film} ensureVoterToken={ensureVoterToken} />

          <div className="pt-2">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#A1A1AA] mb-3">
              <span className="text-[#D4AF37] font-medium">{film.category}</span>
              <span aria-hidden="true">·</span>
              <span>{film.country}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{film.year}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{film.durationMin} min</span>
              <span aria-hidden="true">·</span>
              <span>{film.aspectRatio}</span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#F5F4F0] text-balance">
              {film.title}
            </h1>
            <p className="text-base text-[#A1A1AA] mt-2">
              Réalisation : <span className="text-[#F5F4F0] font-medium">{film.director}</span>
            </p>
          </div>

          <div className="space-y-6 pt-6 border-t border-white/10">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#F5F4F0] mb-3">
                Synopsis
              </h2>
              <p className="text-[15px] text-[#D4D4D8] leading-relaxed max-w-[70ch]">
                {film.synopsis}
              </p>
            </div>

            <div className="bg-[#111114] border border-white/10 rounded-xl p-6">
              <p className="text-xs font-medium uppercase tracking-[0.08em] text-[#D4AF37] mb-2">
                Note d’intention
              </p>
              <p className="font-display italic text-xl text-[#F5F4F0] leading-relaxed">
                {film.directorNote}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
              <div className="bg-[#111114] border border-white/10 rounded-xl p-6">
                <h3 className="text-sm font-semibold text-[#F5F4F0] mb-3">
                  Fiche technique & Distribution
                </h3>
                <dl className="space-y-2.5 text-sm">
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#A1A1AA]">Langues</dt>
                    <dd className="text-[#F5F4F0] text-right">{film.language}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#A1A1AA]">Format</dt>
                    <dd className="text-[#F5F4F0] text-right">{film.aspectRatio}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#A1A1AA]">Durée du film</dt>
                    <dd className="text-[#F5F4F0] text-right tabular-nums">{film.durationMin} minutes</dd>
                  </div>
                  <div className="pt-2 border-t border-white/10">
                    <dt className="text-[#A1A1AA] mb-1">Distribution / Interprètes</dt>
                    <dd className="text-[#D4D4D8]">{film.cast.join(', ')}</dd>
                  </div>
                </dl>
              </div>

              <div className="bg-[#111114] border border-white/10 rounded-xl p-6">
                <h3 className="text-sm font-semibold text-[#F5F4F0] mb-3">
                  À propos de {film.director}
                </h3>
                <p className="text-sm text-[#D4D4D8] leading-relaxed">{film.directorBio}</p>
              </div>
            </div>
          </div>
        </div>

        <aside className="lg:col-span-4 space-y-6">
          <div className="bg-[#111114] border border-white/10 rounded-xl p-6 sm:p-7 space-y-6">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.08em] text-[#D4AF37]">
                Soutien du public
              </p>
              <h2 className="font-display text-2xl font-semibold text-[#F5F4F0] mt-1">
                Voter pour ce court-métrage
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-4 py-4 border-y border-white/10">
              <div>
                <p className="text-xs text-[#A1A1AA]">Votes obtenus</p>
                <p className="font-mono text-3xl font-semibold text-[#F5F4F0] mt-1 tabular-nums">
                  {film.votes.toLocaleString('fr-FR')}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#A1A1AA]">Rang actuel</p>
                <p className="font-mono text-3xl font-semibold text-[#D4AF37] mt-1 tabular-nums">
                  #{film.rank}
                  <span className="text-sm text-[#A1A1AA] font-normal">/{allFilms.length}</span>
                </p>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-2 tabular-nums">
                <span className="text-[#A1A1AA]">Part des suffrages</span>
                <span className="font-mono font-semibold text-[#F5F4F0]">
                  {film.sharePercentage.toFixed(1).replace('.', ',')} % ({totalVotes.toLocaleString('fr-FR')} au total)
                </span>
              </div>
              <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#D4AF37] transition-all duration-300"
                  style={{
                    width: `${film.sharePercentage > 0 ? Math.min(100, Math.max(4, film.sharePercentage)) : 0}%`,
                  }}
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => onVote(film.id)}
              disabled={hasVoted || isVoting}
              className={`w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-semibold rounded-md transition-colors duration-200 whitespace-nowrap min-h-[46px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] ${
                hasVoted
                  ? 'bg-[#D4AF37]/15 text-[#D4AF37] border border-[#D4AF37]/40 cursor-default'
                  : 'bg-[#D4AF37] text-[#070708] hover:bg-[#E5C158] disabled:opacity-60'
              }`}
            >
              {hasVoted ? (
                <>
                  <Check className="w-4 h-4" aria-hidden="true" />
                  Votre vote est comptabilisé
                </>
              ) : (
                <>
                  <ThumbsUp className="w-4 h-4" aria-hidden="true" />
                  {isVoting ? 'Enregistrement du vote...' : 'Voter pour ce film'}
                </>
              )}
            </button>

            <p className="text-xs text-[#A1A1AA] leading-relaxed">
              Le compteur de votes et le classement général s’actualisent automatiquement après chaque suffrage validé.
            </p>

            <button
              type="button"
              onClick={() => void handleCopyLink()}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium text-[#F5F4F0] border border-white/15 hover:border-white/35 rounded-md transition-colors min-h-[40px]"
            >
              <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
              {copied ? 'Lien copié dans le presse-papiers' : 'Partager la fiche du film'}
            </button>
          </div>

          <div className="bg-[#111114] border border-white/10 rounded-xl p-6">
            <p className="text-xs text-[#A1A1AA]">Visionnages bande-annonce</p>
            <p className="font-mono text-2xl font-semibold text-[#F5F4F0] mt-1 tabular-nums">
              {film.views.toLocaleString('fr-FR')} lectures vérifiées
            </p>
          </div>
        </aside>
      </div>
    </main>
  );
}
