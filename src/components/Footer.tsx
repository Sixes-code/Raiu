import type { AppView } from '../types/cinema';

interface FooterProps {
  onNavigate: (view: AppView) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="border-t border-white/10 bg-[#070708] mt-20">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-8 py-12">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 pb-8 border-b border-white/10">
          <div>
            <p className="font-display text-2xl font-semibold text-[#F5F4F0]">
              Africa Cinema Awards
            </p>
            <p className="text-sm text-[#A1A1AA] mt-1 max-w-md">
              Compétition internationale de courts-métrages dédiée aux cinémas contemporains du continent africain et de sa diaspora.
            </p>
          </div>

          <nav className="flex flex-wrap items-center gap-6 text-sm text-[#A1A1AA]" aria-label="Pied de page">
            <button
              type="button"
              onClick={() => onNavigate('selection')}
              className="hover:text-[#F5F4F0] transition-colors whitespace-nowrap"
            >
              Sélection officielle
            </button>
            <button
              type="button"
              onClick={() => onNavigate('popular')}
              className="hover:text-[#F5F4F0] transition-colors whitespace-nowrap"
            >
              Films populaires
            </button>
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="hover:text-[#F5F4F0] transition-colors whitespace-nowrap"
            >
              Tableau de bord
            </button>
            <button
              type="button"
              onClick={() => onNavigate('results')}
              className="hover:text-[#F5F4F0] transition-colors whitespace-nowrap"
            >
              Résultats définitifs
            </button>
          </nav>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#71717A]">
          <p>© 2026 Comité d'Organisation Africa Cinema Awards. Tous droits réservés.</p>
          <p>Diffusion sécurisée par jeton signé · Votes vérifiés en temps réel</p>
        </div>
      </div>
    </footer>
  );
}
