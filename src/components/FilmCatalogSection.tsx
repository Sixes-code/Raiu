import { useMemo, useState } from 'react';
import { Check, Play, Search, ThumbsUp } from 'lucide-react';
import type { FilmCategory, RankedFilm } from '../types/cinema';
import { FilmImage } from './FilmImage';

interface FilmCatalogSectionProps {
  films: RankedFilm[];
  votedFilmIds: string[];
  votingFilmId: string | null;
  onSelectFilm: (film: RankedFilm) => void;
  onVote: (filmId: string) => void;
}

const CATEGORIES: ('Tous' | FilmCategory)[] = ['Tous', 'Fiction', 'Documentaire', 'Animation'];
type SortMode = 'rank' | 'duration' | 'title';

export function FilmCatalogSection({
  films,
  votedFilmIds,
  votingFilmId,
  onSelectFilm,
  onVote,
}: FilmCatalogSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<'Tous' | FilmCategory>('Tous');
  const [query, setQuery] = useState('');
  const [sortMode, setSortMode] = useState<SortMode>('rank');

  const filteredFilms = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    const list = films.filter((film) => {
      const matchesCat = selectedCategory === 'Tous' || film.category === selectedCategory;
      if (!matchesCat) return false;
      if (!normalized) return true;
      return (
        film.title.toLowerCase().includes(normalized) ||
        film.director.toLowerCase().includes(normalized) ||
        film.country.toLowerCase().includes(normalized)
      );
    });

    return [...list].sort((a, b) => {
      if (sortMode === 'duration') return a.durationMin - b.durationMin;
      if (sortMode === 'title') return a.title.localeCompare(b.title, 'fr');
      return a.rank - b.rank;
    });
  }, [films, selectedCategory, query, sortMode]);

  return (
    <section id="selection-officielle" className="max-w-[1320px] mx-auto px-4 sm:px-8 py-14">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
        <div>
          <p className="text-xs font-medium tracking-[0.1em] uppercase text-[#D4AF37] mb-2">
            Catalogue en compétition
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#F5F4F0]">
            Sélection officielle 2026
          </h2>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative">
            <Search
              className="w-4 h-4 text-[#A1A1AA] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Rechercher un titre, réalisateur, pays..."
              aria-label="Rechercher un film en compétition"
              className="w-full sm:w-64 pl-9 pr-3 py-2.5 text-sm bg-[#111114] border border-white/15 rounded-md text-[#F5F4F0] placeholder:text-[#71717A] focus:outline-none focus:border-[#D4AF37]"
            />
          </div>

          <select
            value={sortMode}
            onChange={(e) => setSortMode(e.target.value as SortMode)}
            aria-label="Trier la sélection"
            className="px-3 py-2.5 text-sm bg-[#111114] border border-white/15 rounded-md text-[#F5F4F0] focus:outline-none focus:border-[#D4AF37]"
          >
            <option value="rank">Trier par classement</option>
            <option value="duration">Trier par durée</option>
            <option value="title">Ordre alphabétique</option>
          </select>
        </div>
      </div>

      <div
        className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#111114] border border-white/10 rounded-lg mb-8"
        role="tablist"
        aria-label="Filtrer par catégorie"
      >
        {CATEGORIES.map((category) => {
          const active = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 text-xs font-medium rounded-md transition-colors duration-200 whitespace-nowrap shrink-0 min-h-[36px] ${
                active
                  ? 'bg-[#D4AF37] text-[#070708] font-semibold'
                  : 'text-[#A1A1AA] hover:text-[#F5F4F0]'
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {filteredFilms.length === 0 ? (
        <div className="bg-[#111114] border border-white/10 rounded-xl p-12 text-center">
          <p className="font-display text-2xl text-[#F5F4F0]">Aucun film trouvé</p>
          <p className="text-sm text-[#A1A1AA] mt-2">
            Aucun court-métrage ne correspond à votre recherche actuelle.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('Tous');
              setQuery('');
            }}
            className="mt-5 px-5 py-2.5 text-xs font-semibold bg-[#D4AF37] text-[#070708] rounded-md hover:bg-[#E5C158] transition-colors"
          >
            Réinitialiser les filtres
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredFilms.map((film) => {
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
                      alt={`Photogramme de ${film.title}`}
                      title={film.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#070708]/80 via-transparent to-transparent"
                    />
                    <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs text-[#F5F4F0]">
                      <span className="font-mono tabular-nums text-[#D4AF37]">
                        #{film.rank}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Play className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
                        Regarder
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
                    <p className="text-xs text-[#A1A1AA] mt-1">{film.director}</p>
                    <p className="text-sm text-[#D4D4D8] mt-3 line-clamp-2 leading-relaxed">
                      {film.synopsis}
                    </p>
                  </div>
                </div>

                <div className="px-6 pb-6 pt-3 border-t border-white/10 flex items-center justify-between gap-3">
                  <div className="text-xs tabular-nums">
                    <p className="font-mono font-semibold text-[#F5F4F0]">
                      {film.votes.toLocaleString('fr-FR')} votes
                    </p>
                    <p className="font-mono text-[#A1A1AA]">
                      {film.sharePercentage.toFixed(1).replace('.', ',')} % du total
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onVote(film.id)}
                      disabled={hasVoted || isVoting}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap min-h-[40px] ${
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
                          {isVoting ? '...' : 'Voter'}
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => onSelectFilm(film)}
                      className="px-3 py-2 text-xs font-medium text-[#F5F4F0] border border-white/15 hover:border-white/35 rounded-md transition-colors whitespace-nowrap min-h-[40px]"
                    >
                      Détails
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
