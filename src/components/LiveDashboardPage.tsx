import { Check, ExternalLink, Radio, ThumbsUp } from 'lucide-react';
import type { CompetitionSnapshot, RankedFilm } from '../types/cinema';
import { FilmImage } from './FilmImage';

interface LiveDashboardPageProps {
  snapshot: CompetitionSnapshot;
  sseConnected: boolean;
  votedFilmIds: string[];
  votingFilmId: string | null;
  onSelectFilm: (film: RankedFilm) => void;
  onVote: (filmId: string) => void;
  onOpenResults: () => void;
}

export function LiveDashboardPage({
  snapshot,
  sseConnected,
  votedFilmIds,
  votingFilmId,
  onSelectFilm,
  onVote,
  onOpenResults,
}: LiveDashboardPageProps) {
  const leader = snapshot.films[0];
  const updatedTime = new Date(snapshot.lastUpdatedAt).toLocaleTimeString('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  return (
    <main className="max-w-[1320px] mx-auto px-4 sm:px-8 py-12 space-y-12">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-white/10">
        <div>
          <p className="text-xs font-medium tracking-[0.1em] uppercase text-[#D4AF37] mb-2">
            Suivi du scrutin
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#F5F4F0] text-balance">
            Tableau de bord en temps réel
          </h1>
          <p className="text-sm text-[#A1A1AA] mt-2 max-w-2xl">
            Classement dynamique, répartition proportionnelle des suffrages et statistiques d’audience actualisés automatiquement après chaque vote.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="inline-flex items-center gap-2 text-xs text-[#D4D4D8] px-3.5 py-2 bg-[#111114] border border-white/10 rounded-md">
            <Radio
              className={`w-3.5 h-3.5 ${sseConnected ? 'text-emerald-400' : 'text-amber-400'}`}
              aria-hidden="true"
            />
            <span>
              {sseConnected
                ? `Synchronisation active · ${updatedTime}`
                : 'Reconnexion au flux en direct...'}
            </span>
          </div>

          <button
            type="button"
            onClick={onOpenResults}
            className="px-4 py-2 text-xs font-semibold bg-[#D4AF37] text-[#070708] rounded-md hover:bg-[#E5C158] transition-colors whitespace-nowrap min-h-[38px]"
          >
            Voir les résultats définitifs
          </button>
        </div>
      </div>

      <section aria-label="Indicateurs clés du scrutin">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-[#111114] border border-white/10 rounded-xl p-6">
            <p className="text-xs text-[#A1A1AA]">Total des votes</p>
            <p className="font-mono text-3xl font-semibold text-[#D4AF37] mt-2 tabular-nums">
              {snapshot.totalVotes.toLocaleString('fr-FR')}
            </p>
            <p className="text-xs text-[#71717A] mt-1">Suffrages validés</p>
          </div>

          <div className="bg-[#111114] border border-white/10 rounded-xl p-6">
            <p className="text-xs text-[#A1A1AA]">Moyenne par film</p>
            <p className="font-mono text-3xl font-semibold text-[#F5F4F0] mt-2 tabular-nums">
              {snapshot.averageVotes.toLocaleString('fr-FR')}
            </p>
            <p className="text-xs text-[#71717A] mt-1">Sur {snapshot.totalFilms} films</p>
          </div>

          <div className="bg-[#111114] border border-white/10 rounded-xl p-6">
            <p className="text-xs text-[#A1A1AA]">Vues bandes-annonces</p>
            <p className="font-mono text-3xl font-semibold text-[#F5F4F0] mt-2 tabular-nums">
              {snapshot.totalViews.toLocaleString('fr-FR')}
            </p>
            <p className="text-xs text-[#71717A] mt-1">Lectures sécurisées</p>
          </div>

          <div className="bg-[#111114] border border-white/10 rounded-xl p-6">
            <p className="text-xs text-[#A1A1AA]">En tête du classement</p>
            <p className="font-display text-2xl font-semibold text-[#F5F4F0] mt-2 truncate">
              {snapshot.totalVotes > 0 && leader ? leader.title : 'Aucun vote'}
            </p>
            <p className="font-mono text-xs text-[#D4AF37] mt-1 tabular-nums">
              {snapshot.totalVotes > 0 && leader
                ? `${leader.sharePercentage.toFixed(1).replace('.', ',')} % des voix`
                : 'En attente du premier vote'}
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#F5F4F0]">
            Classement dynamique des films
          </h2>
          <span className="text-xs text-[#A1A1AA] font-mono tabular-nums">
            Base : {snapshot.totalVotes.toLocaleString('fr-FR')} votes (
            {snapshot.totalVotes > 0 ? '100,0 %' : '0,0 %'})
          </span>
        </div>

        <div className="bg-[#111114] border border-white/10 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/10 text-xs text-[#A1A1AA] font-medium">
                  <th className="py-3.5 px-4 sm:px-6">Rang</th>
                  <th className="py-3.5 px-4">Film</th>
                  <th className="py-3.5 px-4 hidden md:table-cell">Catégorie · Pays</th>
                  <th className="py-3.5 px-4 text-right">Votes</th>
                  <th className="py-3.5 px-4 text-right">Part (%)</th>
                  <th className="py-3.5 px-4 hidden sm:table-cell w-48">Répartition</th>
                  <th className="py-3.5 px-4 sm:px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10 text-sm">
                {snapshot.films.map((film) => {
                  const hasVoted = votedFilmIds.includes(film.id);
                  const isVoting = votingFilmId === film.id;
                  return (
                    <tr
                      key={film.id}
                      className="hover:bg-white/[0.03] transition-colors"
                    >
                      <td className="py-4 px-4 sm:px-6 font-mono font-semibold tabular-nums">
                        <span
                          className={
                            film.rank === 1 ? 'text-[#D4AF37]' : 'text-[#F5F4F0]'
                          }
                        >
                          #{film.rank}
                        </span>
                      </td>

                      <td className="py-4 px-4">
                        <button
                          type="button"
                          onClick={() => onSelectFilm(film)}
                          className="flex items-center gap-3 text-left group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] rounded-sm"
                        >
                          <div className="w-14 h-9 rounded overflow-hidden shrink-0 bg-[#18181D] border border-white/10 hidden sm:block">
                            <FilmImage
                              src={film.stillUrl}
                              alt={film.title}
                              title={film.title}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div>
                            <p className="font-medium text-[#F5F4F0] group-hover:text-[#D4AF37] transition-colors">
                              {film.title}
                            </p>
                            <p className="text-xs text-[#A1A1AA]">{film.director}</p>
                          </div>
                        </button>
                      </td>

                      <td className="py-4 px-4 text-xs text-[#A1A1AA] hidden md:table-cell">
                        {film.category} · {film.country}
                      </td>

                      <td className="py-4 px-4 text-right font-mono font-semibold text-[#F5F4F0] tabular-nums">
                        {film.votes.toLocaleString('fr-FR')}
                      </td>

                      <td className="py-4 px-4 text-right font-mono text-[#D4AF37] tabular-nums">
                        {film.sharePercentage.toFixed(1).replace('.', ',')} %
                      </td>

                      <td className="py-4 px-4 hidden sm:table-cell">
                        <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#D4AF37] transition-all duration-300"
                            style={{
                              width: `${
                                film.sharePercentage > 0
                                  ? Math.min(100, Math.max(3, film.sharePercentage))
                                  : 0
                              }%`,
                            }}
                          />
                        </div>
                      </td>

                      <td className="py-4 px-4 sm:px-6 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onVote(film.id)}
                            disabled={hasVoted || isVoting}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap min-h-[34px] ${
                              hasVoted
                                ? 'bg-[#D4AF37]/15 text-[#D4AF37] border border-[#D4AF37]/40 cursor-default'
                                : 'bg-[#D4AF37] text-[#070708] hover:bg-[#E5C158] disabled:opacity-60'
                            }`}
                          >
                            {hasVoted ? (
                              <>
                                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                                Voté
                              </>
                            ) : (
                              <>
                                <ThumbsUp className="w-3.5 h-3.5" aria-hidden="true" />
                                Voter
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => onSelectFilm(film)}
                            aria-label={`Ouvrir la fiche de ${film.title}`}
                            className="p-2 text-[#A1A1AA] hover:text-[#F5F4F0] border border-white/15 hover:border-white/35 rounded-md transition-colors"
                          >
                            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#F5F4F0]">
          Statistiques par catégorie
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {snapshot.categoryBreakdown.map((item) => (
            <div
              key={item.category}
              className="bg-[#111114] border border-white/10 rounded-xl p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display text-2xl font-semibold text-[#F5F4F0]">
                  {item.category}
                </h3>
                <span className="text-xs text-[#A1A1AA] tabular-nums">
                  {item.filmCount} {item.filmCount > 1 ? 'films' : 'film'}
                </span>
              </div>

              <div className="flex items-baseline justify-between tabular-nums">
                <span className="font-mono text-2xl font-semibold text-[#F5F4F0]">
                  {item.totalVotes.toLocaleString('fr-FR')} votes
                </span>
                <span className="font-mono text-sm font-medium text-[#D4AF37]">
                  {item.sharePercentage.toFixed(1).replace('.', ',')} %
                </span>
              </div>

              <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#D4AF37] transition-all duration-300"
                  style={{
                    width: `${
                      item.sharePercentage > 0
                        ? Math.min(100, Math.max(4, item.sharePercentage))
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
