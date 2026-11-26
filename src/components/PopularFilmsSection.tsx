import { Check, Play, ThumbsUp } from 'lucide-react';
import type { RankedFilm } from '../types/cinema';
import { FilmImage } from './FilmImage';

interface PopularFilmsSectionProps {
  popularFilms: RankedFilm[];
  votedFilmIds: string[];
  votingFilmId: string | null;
  onSelectFilm: (film: RankedFilm) => void;
  onVote: (filmId: string) => void;
  onOpenDashboard: () => void;
}

export function PopularFilmsSection({
  popularFilms,
  votedFilmIds,
  votingFilmId,
  onSelectFilm,
  onVote,
  onOpenDashboard,
}: PopularFilmsSectionProps) {
  return (
    <section className="max-w-[1320px] mx-auto px-4 sm:px-8 py-14 border-b border-white/10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-xs font-medium tracking-[0.1em] uppercase text-[#D4AF37] mb-2">
            Plébiscite du public
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#F5F4F0] text-balance">
            Les films les plus populaires
          </h2>
        </div>

        <button
          type="button"
          onClick={onOpenDashboard}
          className="text-sm font-medium text-[#D4AF37] hover:text-[#E5C158] underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          Voir le classement complet en temps réel
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {popularFilms.map((film) => {
          const hasVoted = votedFilmIds.includes(film.id);
          const isVoting = votingFilmId === film.id;

          return (
            <article
              key={film.id}
              className="group bg-[#111114] border border-white/10 rounded-xl overflow-hidden flex flex-col justify-between transition-colors duration-200 hover:border-white/25"
            >
              <div>
                <button
                  type="button"
                  onClick={() => onSelectFilm(film)}
                  className="relative block w-full aspect-video overflow-hidden bg-[#18181D] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
                >
                  <FilmImage
                    src={film.stillUrl}
                    alt={`Photogramme du film ${film.title}`}
                    title={film.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#070708]/85 via-transparent to-transparent"
                  />
                  <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs text-[#F5F4F0]">
                    <span className="font-mono font-semibold text-[#D4AF37] tabular-nums">
                      0{film.rank}. Rang actuel
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-[#F5F4F0]/90">
                      <Play className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
                      Bande-annonce
                    </span>
                  </div>
                </button>

                <div className="p-6">
                  <div className="flex items-center gap-2 text-xs text-[#A1A1AA] mb-2">
                    <span>{film.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{film.country}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{film.durationMin} min</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectFilm(film)}
                    className="text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] rounded-sm"
                  >
                    <h3 className="font-display text-2xl font-semibold text-[#F5F4F0] group-hover:text-[#D4AF37] transition-colors">
                      {film.title}
                    </h3>
                  </button>
                  <p className="text-xs text-[#A1A1AA] mt-1">Réalisation : {film.director}</p>
                  <p className="text-sm text-[#D4D4D8] mt-3 line-clamp-2 leading-relaxed">
                    {film.synopsis}
                  </p>
                </div>
              </div>

              <div className="px-6 pb-6 pt-2">
                <div className="mb-4">
                  <div className="flex items-center justify-between text-xs mb-1.5 tabular-nums">
                    <span className="font-mono font-semibold text-[#F5F4F0]">
                      {film.votes.toLocaleString('fr-FR')} votes
                    </span>
                    <span className="font-mono text-[#D4AF37]">
                      {film.sharePercentage.toFixed(1).replace('.', ',')} %
                    </span>
                  </div>
                  <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#D4AF37] transition-all duration-300"
                      style={{
                        width: `${film.sharePercentage > 0 ? Math.min(100, Math.max(4, film.sharePercentage)) : 0}%`,
                      }}
                    />
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onVote(film.id)}
                    disabled={hasVoted || isVoting}
                    className={`flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-md transition-colors duration-200 whitespace-nowrap min-h-[40px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] ${
                      hasVoted
                        ? 'bg-[#D4AF37]/15 text-[#D4AF37] border border-[#D4AF37]/40 cursor-default'
                        : 'bg-[#D4AF37] text-[#070708] hover:bg-[#E5C158] disabled:opacity-60'
                    }`}
                  >
                    {hasVoted ? (
                      <>
                        <Check className="w-4 h-4" aria-hidden="true" />
                        Vote enregistré
                      </>
                    ) : (
                      <>
                        <ThumbsUp className="w-3.5 h-3.5" aria-hidden="true" />
                        {isVoting ? 'Envoi...' : 'Voter pour ce film'}
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => onSelectFilm(film)}
                    className="px-3.5 py-2.5 text-xs font-medium text-[#F5F4F0] border border-white/15 hover:border-white/35 rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
                  >
                    Fiche
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
