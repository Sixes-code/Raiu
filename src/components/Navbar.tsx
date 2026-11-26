import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { AppView } from '../types/cinema';

interface NavbarProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
}

const NAV_ITEMS: { id: Exclude<AppView, 'film'>; label: string }[] = [
  { id: 'selection', label: 'Sélection' },
  { id: 'popular', label: 'Populaires' },
  { id: 'dashboard', label: 'Tableau de bord' },
  { id: 'results', label: 'Résultats' },
];

export function Navbar({ activeView, onNavigate }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = (view: AppView) => {
    onNavigate(view);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#070708]/92 backdrop-blur-md border-b border-white/10">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={() => handleLinkClick('selection')}
          className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#F5F4F0] hover:text-[#D4AF37] transition-colors duration-200 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] rounded-sm"
        >
          Africa Cinema Awards
        </button>

        <nav className="hidden md:flex items-center gap-7" aria-label="Navigation principale">
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleLinkClick(item.id)}
                className={`relative py-2 text-sm font-medium transition-colors duration-200 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] rounded-sm ${
                  isActive ? 'text-[#F5F4F0]' : 'text-[#A1A1AA] hover:text-[#F5F4F0]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-[2px] bg-[#D4AF37]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleLinkClick('dashboard')}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-semibold tracking-wide bg-[#D4AF37] text-[#070708] rounded-md hover:bg-[#E5C158] transition-colors duration-200 whitespace-nowrap shrink-0 min-h-[40px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5F4F0]"
          >
            Voter en direct
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-md border border-white/15 text-[#F5F4F0] hover:bg-white/5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-white/10 bg-[#0D0D10] px-4 py-4 space-y-2">
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleLinkClick(item.id)}
                className={`w-full text-left px-3 py-3 text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-white/10 text-[#D4AF37]'
                    : 'text-[#D4D4D8] hover:bg-white/5 hover:text-[#F5F4F0]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => handleLinkClick('dashboard')}
            className="w-full mt-2 px-4 py-3 text-sm font-semibold bg-[#D4AF37] text-[#070708] rounded-md hover:bg-[#E5C158] transition-colors whitespace-nowrap"
          >
            Voter en direct
          </button>
        </div>
      )}
    </header>
  );
}
