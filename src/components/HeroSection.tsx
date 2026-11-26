import { ArrowRight, Play } from 'lucide-react';
import type { AppView, CompetitionSnapshot, RankedFilm } from '../types/cinema';
import { FilmImage } from './FilmImage';

interface HeroSectionProps {
  snapshot: CompetitionSnapshot;
  onExploreCatalog: () => void;
  onNavigate: (view: AppView) => void;
  onSelectFilm: (film: RankedFilm) => void;
}

const HERO_STILL = '/src/assets/images/hero_cinema_festival_1795686448587.jpg';

export function HeroSection({
  snapshot,
  onExploreCatalog,
  onNavigate,
  onSelectFilm,
}: HeroSectionProps) {
  const leader = snapshot.films[0];

  return (
    <section className="border-b border-white/10">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-8 pt-10 pb-12 lg:pt-14 lg:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch gap-8 lg:gap-12">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs font-medium tracking-[0.12em] uppercase text-[#D4AF37] mb-4">
              {snapshot.edition} · Compétition Internationale de Courts-Métrages
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-semibold leading-[1.06] tracking-tight text-[#F5F4F0] text-balance max-w-xl">
              Le cinéma africain à l’heure du vote mondial
            </h1>
            <p className="text-[15px] sm:text-base text-[#A1A1AA] leading-relaxed mt-5 max-w-lg">
              Découvrez les œuvres en compétition officielle, visionnez les bandes-annonces sur notre lecteur sécurisé et soutenez vos films préférés en direct.
            </p>

            <div className="flex flex-wrap items-center gap-4 mt-8">
              <button
                type="button"
                onClick={onExploreCatalog}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold bg-[#D4AF37] text-[#070708] rounded-md hover:bg-[#E5C158] transition-colors duration-200 whitespace-nowrap shrink-0 min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5F4F0]"
              >
                Découvrir la sélection
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('results')}
                className="inline-flex items-center px-4 py-3 text-sm font-medium text-[#F5F4F0] hover:text-[#D4AF37] border border-white/15 hover:border-[#D4AF37]/50 rounded-md transition-colors duration-200 whitespace-nowrap shrink-0 min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
              >
                Résultats définitifs
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative h-full min-h-[300px] sm:min-h-[380px] lg:min-h-[430px] rounded-xl overflow-hidden border border-white/10 bg-[#111114]">
              <FilmImage
                src={HERO_STILL}
                alt="Grande salle de projection des Africa Cinema Awards"
                title="Africa Cinema Awards"
                className="w-full h-full object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#070708]/95 via-[#070708]/40 to-transparent"
              />
              {leader && (
                <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div>
                    <p className="text-xs text-[#D4AF37] font-medium mb-1">
                      {snapshot.totalVotes > 0
                        ? `En tête du scrutin · ${leader.country}`
                        : `Sélection officielle · ${leader.country}`}
                    </p>
                    <p className="font-display text-2xl sm:text-3xl font-semibold text-[#F5F4F0]">
                      {leader.title}
                    </p>
                    <p className="text-xs text-[#D4D4D8] mt-1 tabular-nums">
                      {leader.director} · {leader.votes.toLocaleString('fr-FR')} votes ({leader.sharePercentage.toFixed(1).replace('.', ',')} %)
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectFilm(leader)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold bg-white/10 hover:bg-[#D4AF37] text-[#F5F4F0] hover:text-[#070708] backdrop-blur-md border border-white/20 hover:border-transparent rounded-md transition-colors duration-200 whitespace-nowrap shrink-0 min-h-[40px]"
                  >
                    <Play className="w-3.5 h-3.5" aria-hidden="true" />
                    Voir la bande-annonce
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 pt-10 mt-10 border-t border-white/10">
          <div>
            <p className="text-xs text-[#A1A1AA]">Films en compétition</p>
            <p className="font-mono text-2xl sm:text-3xl font-semibold text-[#F5F4F0] mt-1 tabular-nums">
              {snapshot.totalFilms}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#A1A1AA]">Votes enregistrés</p>
            <p className="font-mono text-2xl sm:text-3xl font-semibold text-[#D4AF37] mt-1 tabular-nums">
              {snapshot.totalVotes.toLocaleString('fr-FR')}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#A1A1AA]">Pays représentés</p>
            <p className="font-mono text-2xl sm:text-3xl font-semibold text-[#F5F4F0] mt-1 tabular-nums">
              {snapshot.countriesCount}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#A1A1AA]">Diffusion bandes-annonces</p>
            <p className="font-mono text-2xl sm:text-3xl font-semibold text-[#F5F4F0] mt-1 tabular-nums">
              {snapshot.totalViews.toLocaleString('fr-FR')} vues
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
