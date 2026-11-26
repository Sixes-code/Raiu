import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FilmCatalogSection } from './components/FilmCatalogSection';
import { FilmDetailPage } from './components/FilmDetailPage';
import { FinalResultsPage } from './components/FinalResultsPage';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { LiveDashboardPage } from './components/LiveDashboardPage';
import { Navbar } from './components/Navbar';
import { PopularFilmsSection } from './components/PopularFilmsSection';
import type { AppView, CompetitionSnapshot, RankedFilm } from './types/cinema';

interface RouteState {
  view: AppView;
  filmSlug: string | null;
}

function parseRouteFromPath(pathname: string): RouteState {
  if (pathname.startsWith('/film/')) {
    const slug = decodeURIComponent(pathname.slice('/film/'.length)).replace(/\/+$/, '');
    if (slug) return { view: 'film', filmSlug: slug };
  }
  if (pathname === '/populaires') return { view: 'popular', filmSlug: null };
  if (pathname === '/tableau-de-bord') return { view: 'dashboard', filmSlug: null };
  if (pathname === '/resultats') return { view: 'results', filmSlug: null };
  return { view: 'selection', filmSlug: null };
}

function pathForRoute(view: AppView, filmSlug: string | null): string {
  if (view === 'film' && filmSlug) return `/film/${encodeURIComponent(filmSlug)}`;
  if (view === 'popular') return '/populaires';
  if (view === 'dashboard') return '/tableau-de-bord';
  if (view === 'results') return '/resultats';
  return '/';
}

export default function App() {
  const [route, setRoute] = useState<RouteState>(() =>
    parseRouteFromPath(window.location.pathname)
  );
  const [snapshot, setSnapshot] = useState<CompetitionSnapshot | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [voterToken, setVoterToken] = useState<string | null>(null);
  const voterTokenRef = useRef<string | null>(null);
  const [votedFilmIds, setVotedFilmIds] = useState<string[]>([]);
  const [votingFilmId, setVotingFilmId] = useState<string | null>(null);
  const [sseConnected, setSseConnected] = useState<boolean>(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  const showNotice = useCallback((type: 'success' | 'error', text: string) => {
    setNotice({ type, text });
    window.setTimeout(() => {
      setNotice((current) => (current?.text === text ? null : current));
    }, 4000);
  }, []);

  const ensureVoterToken = useCallback(async (): Promise<string> => {
    if (voterTokenRef.current) return voterTokenRef.current;

    const res = await fetch('/api/session', {
      method: 'POST',
      headers: {
        'X-Requested-With': 'AfricaCinemaAwards',
      },
    });
    if (!res.ok) {
      throw new Error('Impossible de créer la session visiteur.');
    }
    const data = (await res.json()) as { token: string; votedFilmIds: string[] };
    voterTokenRef.current = data.token;
    setVoterToken(data.token);
    setVotedFilmIds(data.votedFilmIds || []);
    return data.token;
  }, []);

  const fetchCompetition = useCallback(async () => {
    try {
      setLoadError(null);
      const res = await fetch('/api/competition');
      if (!res.ok) {
        throw new Error('Impossible de charger les données de la compétition.');
      }
      const data = (await res.json()) as CompetitionSnapshot;
      setSnapshot(data);
    } catch (err) {
      setLoadError(
        err instanceof Error ? err.message : 'Erreur de connexion au serveur.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchCompetition();
    void ensureVoterToken().catch(() => undefined);
  }, [fetchCompetition, ensureVoterToken]);

  useEffect(() => {
    const es = new EventSource('/api/events');
    es.onopen = () => setSseConnected(true);
    es.onerror = () => setSseConnected(false);
    es.addEventListener('snapshot', (event) => {
      try {
        const parsed = JSON.parse((event as MessageEvent<string>).data) as CompetitionSnapshot;
        setSnapshot(parsed);
        setSseConnected(true);
      } catch {
        // Ignore malformed event
      }
    });
    return () => {
      es.close();
      setSseConnected(false);
    };
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      setRoute(parseRouteFromPath(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigateTo = useCallback((view: AppView, filmSlug: string | null = null) => {
    const nextPath = pathForRoute(view, filmSlug);
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    setRoute({ view, filmSlug });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleSelectFilm = useCallback(
    (film: RankedFilm) => {
      navigateTo('film', film.slug);
    },
    [navigateTo]
  );

  const handleVote = useCallback(
    async (filmId: string) => {
      if (votingFilmId) return;
      setVotingFilmId(filmId);

      try {
        const token = voterToken || (await ensureVoterToken());
        const res = await fetch(`/api/films/${encodeURIComponent(filmId)}/vote`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'X-Requested-With': 'AfricaCinemaAwards',
          },
        });
        const data = (await res.json()) as {
          message?: string;
          error?: string;
          snapshot?: CompetitionSnapshot;
          votedFilmIds?: string[];
        };

        if (data.snapshot) setSnapshot(data.snapshot);
        if (data.votedFilmIds) setVotedFilmIds(data.votedFilmIds);

        if (!res.ok) {
          showNotice('error', data.error || 'Votre vote n’a pas pu être enregistré.');
          return;
        }

        showNotice('success', 'Vote validé : le classement a été mis à jour.');
      } catch {
        showNotice('error', 'Erreur réseau lors de l’envoi du vote.');
      } finally {
        setVotingFilmId(null);
      }
    },
    [ensureVoterToken, showNotice, voterToken, votingFilmId]
  );

  const selectedFilm = useMemo(() => {
    if (!snapshot || route.view !== 'film' || !route.filmSlug) return null;
    return (
      snapshot.films.find(
        (f) => f.slug === route.filmSlug || f.id === route.filmSlug
      ) || null
    );
  }, [snapshot, route]);

  const scrollToCatalog = () => {
    const el = document.getElementById('selection-officielle');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#070708] text-[#F5F4F0]">
      <Navbar activeView={route.view} onNavigate={(view) => navigateTo(view)} />

      {notice && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-5 right-5 z-50 px-5 py-3 rounded-lg border text-sm font-medium shadow-xl ${
            notice.type === 'success'
              ? 'bg-[#111114] border-[#D4AF37]/60 text-[#F5F4F0]'
              : 'bg-[#1A1112] border-red-500/50 text-red-200'
          }`}
        >
          {notice.text}
        </div>
      )}

      {loading && (
        <div className="flex-1 max-w-[1320px] w-full mx-auto px-4 sm:px-8 py-20 space-y-6">
          <div className="h-10 w-72 bg-white/5 rounded animate-pulse" />
          <div className="h-80 w-full bg-white/5 rounded-xl animate-pulse" />
        </div>
      )}

      {!loading && loadError && (
        <main className="flex-1 max-w-[1320px] w-full mx-auto px-4 sm:px-8 py-20 text-center">
          <p className="font-display text-3xl text-[#F5F4F0]">Service momentanément indisponible</p>
          <p className="text-sm text-[#A1A1AA] mt-2">{loadError}</p>
          <button
            type="button"
            onClick={() => void fetchCompetition()}
            className="mt-6 px-5 py-2.5 text-xs font-semibold bg-[#D4AF37] text-[#070708] rounded-md hover:bg-[#E5C158] transition-colors"
          >
            Réessayer
          </button>
        </main>
      )}

      {!loading && !loadError && snapshot && (
        <div className="flex-1">
          {route.view === 'selection' && (
            <main>
              <HeroSection
                snapshot={snapshot}
                onExploreCatalog={scrollToCatalog}
                onNavigate={(view) => navigateTo(view)}
                onSelectFilm={handleSelectFilm}
              />
              <PopularFilmsSection
                popularFilms={snapshot.popularFilms}
                votedFilmIds={votedFilmIds}
                votingFilmId={votingFilmId}
                onSelectFilm={handleSelectFilm}
                onVote={(id) => void handleVote(id)}
                onOpenDashboard={() => navigateTo('dashboard')}
              />
              <FilmCatalogSection
                films={snapshot.films}
                votedFilmIds={votedFilmIds}
                votingFilmId={votingFilmId}
                onSelectFilm={handleSelectFilm}
                onVote={(id) => void handleVote(id)}
              />
            </main>
          )}

          {route.view === 'popular' && (
            <main className="py-4">
              <PopularFilmsSection
                popularFilms={snapshot.popularFilms}
                votedFilmIds={votedFilmIds}
                votingFilmId={votingFilmId}
                onSelectFilm={handleSelectFilm}
                onVote={(id) => void handleVote(id)}
                onOpenDashboard={() => navigateTo('dashboard')}
              />
              <FilmCatalogSection
                films={snapshot.films}
                votedFilmIds={votedFilmIds}
                votingFilmId={votingFilmId}
                onSelectFilm={handleSelectFilm}
                onVote={(id) => void handleVote(id)}
              />
            </main>
          )}

          {route.view === 'dashboard' && (
            <LiveDashboardPage
              snapshot={snapshot}
              sseConnected={sseConnected}
              votedFilmIds={votedFilmIds}
              votingFilmId={votingFilmId}
              onSelectFilm={handleSelectFilm}
              onVote={(id) => void handleVote(id)}
              onOpenResults={() => navigateTo('results')}
            />
          )}

          {route.view === 'results' && (
            <FinalResultsPage
              snapshot={snapshot}
              onSelectFilm={handleSelectFilm}
              onOpenDashboard={() => navigateTo('dashboard')}
            />
          )}

          {route.view === 'film' &&
            (selectedFilm ? (
              <FilmDetailPage
                film={selectedFilm}
                allFilms={snapshot.films}
                totalVotes={snapshot.totalVotes}
                hasVoted={votedFilmIds.includes(selectedFilm.id)}
                isVoting={votingFilmId === selectedFilm.id}
                ensureVoterToken={ensureVoterToken}
                onVote={(id) => void handleVote(id)}
                onBack={() => navigateTo('selection')}
                onSelectFilm={handleSelectFilm}
              />
            ) : (
              <main className="max-w-[1320px] mx-auto px-4 sm:px-8 py-20 text-center">
                <p className="font-display text-3xl text-[#F5F4F0]">Film introuvable</p>
                <p className="text-sm text-[#A1A1AA] mt-2">
                  Ce court-métrage ne figure pas dans la sélection en cours.
                </p>
                <button
                  type="button"
                  onClick={() => navigateTo('selection')}
                  className="mt-6 px-5 py-2.5 text-xs font-semibold bg-[#D4AF37] text-[#070708] rounded-md hover:bg-[#E5C158] transition-colors"
                >
                  Retour à la sélection
                </button>
              </main>
            ))}
        </div>
      )}

      <Footer onNavigate={(view) => navigateTo(view)} />
    </div>
  );
}
