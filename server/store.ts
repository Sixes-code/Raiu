import fs from 'node:fs/promises';
import path from 'node:path';
import type {
  CategoryBreakdown,
  CompetitionSnapshot,
  Film,
  FilmCategory,
  RankedFilm,
} from '../src/types/cinema.ts';

interface PersistedCompetitionState {
  edition: string;
  votingOpen: boolean;
  lastUpdatedAt: string;
  films: Film[];
  voterBallots: Record<string, string[]>;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'competition.json');

if (!STORE_PATH.startsWith(DATA_DIR + path.sep)) {
  throw new Error('Invalid store path configuration');
}

const INITIAL_FILMS: Film[] = [
  {
    id: 'soleil-dakar',
    slug: 'soleil-de-dakar',
    title: 'Soleil de Dakar',
    director: 'Aminata Diop',
    directorBio:
      'Formée à Dakar et à la Fémis, Aminata Diop explore les récits maritimes et la mémoire des quartiers côtiers ouest-africains.',
    country: 'Sénégal',
    year: 2026,
    durationMin: 18,
    trailerDurationSec: 36,
    category: 'Fiction',
    language: 'Wolof · Français',
    aspectRatio: '2.39:1 Anamorphique',
    cast: ['Marième Ndiaye', 'Ousmane Sène', 'Binta Fall'],
    synopsis:
      'À Soumbédioune, alors que les pirogues rentrent au crépuscule, Awa retrouve un projecteur 16 mm ayant appartenu à son grand-père. En restaurant les bobines salées par l’Atlantique, elle ravive la mémoire cinématographique de tout un village de pêcheurs.',
    directorNote:
      '« Je voulais filmer la lumière dorée de Dakar non pas comme une carte postale, mais comme une pellicule vivante qui résiste à l’oubli. »',
    stillUrl: '/src/assets/images/film_soleil_dakar_1795686448987.jpg',
    votes: 0,
    views: 0,
    audioProfile: {
      baseFreq: 110,
      chord: [110, 164.81, 220, 277.18],
      tempoBpm: 68,
    },
    trailerScenes: [
      {
        id: 'sd-1',
        startSec: 0,
        endSec: 9,
        caption: 'Soumbédioune, au bord de l’Atlantique',
        subcaption: 'SÉLECTION OFFICIELLE · SÉNÉGAL',
        mood: 'Ouverture crépusculaire',
        cameraMove: 'zoom-in',
      },
      {
        id: 'sd-2',
        startSec: 9,
        endSec: 18,
        caption: 'Certaines images traversent les marées.',
        subcaption: 'UN FILM D’AMINATA DIOP',
        mood: 'Mémoire retrouvée',
        cameraMove: 'pan-right',
      },
      {
        id: 'sd-3',
        startSec: 18,
        endSec: 27,
        caption: 'Quand le sel efface les visages, le cinéma rallume la rive.',
        subcaption: 'AVEC MARIÈME NDIAYE & OUSMANE SÈNE',
        mood: 'Montée dramatique',
        cameraMove: 'pan-left',
      },
      {
        id: 'sd-4',
        startSec: 27,
        endSec: 36,
        caption: 'SOLEIL DE DAKAR',
        subcaption: 'AFRICA CINEMA AWARDS 2026 · FICTION',
        mood: 'Final doré',
        cameraMove: 'zoom-out',
      },
    ],
  },
  {
    id: 'tambours-kinshasa',
    slug: 'les-tambours-de-kinshasa',
    title: 'Les Tambours de Kinshasa',
    director: 'Jean-Luc Kabongo',
    directorBio:
      'Documentariste et ingénieur du son congolais, Jean-Luc Kabongo capte depuis dix ans l’énergie acoustique des métropoles d’Afrique centrale.',
    country: 'RD Congo',
    year: 2026,
    durationMin: 22,
    trailerDurationSec: 36,
    category: 'Documentaire',
    language: 'Lingala · Français',
    aspectRatio: '1.85:1',
    cast: ['Collectif Ngoma Matonge', 'Maître Lokua', 'Chœur de Kalamu'],
    synopsis:
      'Sous les pluies nocturnes de Matonge, trois générations de percussionnistes transforment des fûts métalliques et des peaux tendues en un langage urbain incandescent, faisant vibrer la nuit kinoise jusqu’à l’aube.',
    directorNote:
      '« À Kinshasa, la pluie ne coupe jamais la musique : elle lui offre sa caisse de résonance la plus pure. »',
    stillUrl: '/src/assets/images/film_tambours_kinshasa_1795686449598.jpg',
    votes: 0,
    views: 0,
    audioProfile: {
      baseFreq: 98,
      chord: [98, 146.83, 196, 233.08],
      tempoBpm: 92,
    },
    trailerScenes: [
      {
        id: 'tk-1',
        startSec: 0,
        endSec: 9,
        caption: 'Quartier Matonge, 23h40 — la pluie commence.',
        subcaption: 'SÉLECTION OFFICIELLE · RD CONGO',
        mood: 'Pulsation nocturne',
        cameraMove: 'pan-right',
      },
      {
        id: 'tk-2',
        startSec: 9,
        endSec: 18,
        caption: 'Chaque coup de baguette réveille la rue entière.',
        subcaption: 'RÉALISÉ PAR JEAN-LUC KABONGO',
        mood: 'Cadence urbaine',
        cameraMove: 'zoom-in',
      },
      {
        id: 'tk-3',
        startSec: 18,
        endSec: 27,
        caption: 'Le souffle des anciens dans le béton contemporain.',
        subcaption: 'AVEC LE COLLECTIF NGOMA MATONGE',
        mood: 'Crescendo acoustique',
        cameraMove: 'pan-left',
      },
      {
        id: 'tk-4',
        startSec: 27,
        endSec: 36,
        caption: 'LES TAMBOURS DE KINSHASA',
        subcaption: 'AFRICA CINEMA AWARDS 2026 · DOCUMENTAIRE',
        mood: 'Résonance finale',
        cameraMove: 'zoom-out',
      },
    ],
  },
  {
    id: 'enfant-sahel',
    slug: 'l-enfant-du-sahel',
    title: "L'Enfant du Sahel",
    director: 'Fatoumata Traoré',
    directorBio:
      'Illustratrice et réalisatrice d’animation malienne-burkinabè, Fatoumata Traoré peint image par image à l’ocre naturel et au fusain.',
    country: 'Mali / Burkina Faso',
    year: 2026,
    durationMin: 12,
    trailerDurationSec: 36,
    category: 'Animation',
    language: 'Bambara · Sans dialogues',
    aspectRatio: '16:9 Peint à la main',
    cast: ['Voix : Moussa Coulibaly', 'Musique : Kora Ensemble Bamako'],
    synopsis:
      'Dans une fable animée peinte à la main, le jeune Idi suit la course des grands nuages dorés au-dessus des dunes pour rapporter la première pluie à son village.',
    directorNote:
      '« Chaque plan compte quatre cents gouaches sur papier coton, afin que le vent du Sahel garde la trace du pinceau. »',
    stillUrl: '/src/assets/images/film_enfant_sahel_1795686450434.jpg',
    votes: 0,
    views: 0,
    audioProfile: {
      baseFreq: 130.81,
      chord: [130.81, 196, 261.63, 329.63],
      tempoBpm: 72,
    },
    trailerScenes: [
      {
        id: 'es-1',
        startSec: 0,
        endSec: 9,
        caption: 'Au-delà de la dune rouge, le ciel promet la pluie.',
        subcaption: 'SÉLECTION OFFICIELLE · MALI / BURKINA FASO',
        mood: 'Horizon d’ocre',
        cameraMove: 'pan-left',
      },
      {
        id: 'es-2',
        startSec: 9,
        endSec: 18,
        caption: '4 800 tableaux peints à la main.',
        subcaption: 'UN CONTE ANIMÉ DE FATOUMATA TRAORÉ',
        mood: 'Souffle poétique',
        cameraMove: 'zoom-in',
      },
      {
        id: 'es-3',
        startSec: 18,
        endSec: 27,
        caption: 'Un voyage d’ombre, d’or et d’espérance.',
        subcaption: 'MUSIQUE ORIGINALE : KORA ENSEMBLE BAMAKO',
        mood: 'Élévation lyrique',
        cameraMove: 'pan-right',
      },
      {
        id: 'es-4',
        startSec: 27,
        endSec: 36,
        caption: "L'ENFANT DU SAHEL",
        subcaption: 'AFRICA CINEMA AWARDS 2026 · ANIMATION',
        mood: 'Lumière céleste',
        cameraMove: 'zoom-out',
      },
    ],
  },
  {
    id: 'nairobi-horizon',
    slug: 'nairobi-horizon',
    title: 'Nairobi Horizon',
    director: 'Wanjiku Mwangi',
    directorBio:
      'Cinéaste kenyane installée à Nairobi, Wanjiku Mwangi signe des thrillers architecturaux sur la jeunesse créative et technologique d’Afrique de l’Est.',
    country: 'Kenya',
    year: 2026,
    durationMin: 19,
    trailerDurationSec: 36,
    category: 'Fiction',
    language: 'Swahili · Anglais',
    aspectRatio: '2.39:1 Scope',
    cast: ['Kamau Njoroge', 'Achieng Otieno', 'David Kiptoo'],
    synopsis:
      'Une nuit d’orage à Nairobi, un architecte découvre que les plans d’une tour écologique qu’il vient de livrer dissimulent un détournement foncier majeur. Il a jusqu’à l’aube pour choisir entre sa carrière et son quartier.',
    directorNote:
      '« Nairobi est une ville verticale en perpétuelle métamorphose ; le suspense naît de ses reflets de verre et de pluie. »',
    stillUrl: '/src/assets/images/film_nairobi_horizon_1795686452341.jpg',
    votes: 0,
    views: 0,
    audioProfile: {
      baseFreq: 82.41,
      chord: [82.41, 123.47, 164.81, 196],
      tempoBpm: 84,
    },
    trailerScenes: [
      {
        id: 'nh-1',
        startSec: 0,
        endSec: 9,
        caption: 'Nairobi, 19e étage. La ville s’illumine sous l’averse.',
        subcaption: 'SÉLECTION OFFICIELLE · KENYA',
        mood: 'Tension urbaine',
        cameraMove: 'zoom-in',
      },
      {
        id: 'nh-2',
        startSec: 9,
        endSec: 18,
        caption: 'Certains plans ne devraient jamais être signés.',
        subcaption: 'UN THRILLER DE WANJIKU MWANGI',
        mood: 'Engrenage nocturne',
        cameraMove: 'pan-left',
      },
      {
        id: 'nh-3',
        startSec: 18,
        endSec: 27,
        caption: 'Une seule nuit pour rendre la vérité visible.',
        subcaption: 'AVEC KAMAU NJOROGE & ACHIENG OTIENO',
        mood: 'Point de rupture',
        cameraMove: 'pan-right',
      },
      {
        id: 'nh-4',
        startSec: 27,
        endSec: 36,
        caption: 'NAIROBI HORIZON',
        subcaption: 'AFRICA CINEMA AWARDS 2026 · FICTION',
        mood: 'Climax électrique',
        cameraMove: 'zoom-out',
      },
    ],
  },
  {
    id: 'nuit-atlas',
    slug: 'nuit-sur-l-atlas',
    title: "Nuit sur l'Atlas",
    director: 'Youssef Benali',
    directorBio:
      'Originaire de Marrakech, Youssef Benali réalise des récits de montagne épurés, attentifs aux silences et aux paysages du Haut-Atlas.',
    country: 'Maroc',
    year: 2026,
    durationMin: 15,
    trailerDurationSec: 36,
    category: 'Fiction',
    language: 'Amazigh · Arabe',
    aspectRatio: '1.66:1 Européen',
    cast: ['Khadija El Mansouri', 'Brahim Ait Haddou'],
    synopsis:
      'À 2 400 mètres d’altitude, alors que la neige isole un village de pierre, une jeune enseignante et un berger veillent ensemble à la lueur d’une lanterne sur le dernier manuscrit d’histoires orales du vallon.',
    directorNote:
      '« Nous avons tourné à l’heure bleue naturelle sans projecteur artificiel, guidés par la seule chaleur des fenêtres allumées. »',
    stillUrl: '/src/assets/images/film_nuit_atlas_1795686450168.jpg',
    votes: 0,
    views: 0,
    audioProfile: {
      baseFreq: 146.83,
      chord: [146.83, 220, 293.66, 349.23],
      tempoBpm: 60,
    },
    trailerScenes: [
      {
        id: 'na-1',
        startSec: 0,
        endSec: 9,
        caption: 'Haut-Atlas, l’heure bleue descend sur les crêtes.',
        subcaption: 'SÉLECTION OFFICIELLE · MAROC',
        mood: 'Silence minéral',
        cameraMove: 'zoom-out',
      },
      {
        id: 'na-2',
        startSec: 9,
        endSec: 18,
        caption: 'Une seule fenêtre veille dans la vallée endormie.',
        subcaption: 'UN FILM DE YOUSSEF BENALI',
        mood: 'Veillée intime',
        cameraMove: 'zoom-in',
      },
      {
        id: 'na-3',
        startSec: 18,
        endSec: 27,
        caption: 'Préserver la voix d’une mémoire millénaire.',
        subcaption: 'AVEC KHADIJA EL MANSOURI',
        mood: 'Gravité lumineuse',
        cameraMove: 'pan-right',
      },
      {
        id: 'na-4',
        startSec: 27,
        endSec: 36,
        caption: "NUIT SUR L'ATLAS",
        subcaption: 'AFRICA CINEMA AWARDS 2026 · FICTION',
        mood: 'Apaisement étoilé',
        cameraMove: 'pan-left',
      },
    ],
  },
  {
    id: 'memoire-goree',
    slug: 'memoire-de-goree',
    title: 'Mémoire de Gorée',
    director: 'Koffi Kouamé',
    directorBio:
      'Essayiste visuel ivoiro-sénégalais, Koffi Kouamé dialogue entre architecture patrimoniale, archives sonores et poésie contemporaine.',
    country: 'Côte d’Ivoire / Sénégal',
    year: 2026,
    durationMin: 24,
    trailerDurationSec: 36,
    category: 'Documentaire',
    language: 'Français · Sérère',
    aspectRatio: '1.85:1',
    cast: ['Récitante : Awa Sarr', 'Archives sonores : Dakar 1966'],
    synopsis:
      'Entre pierre de corail, embruns matinaux et témoignages de résidents contemporains, un essai documentaire lumineux sur la transmission, la dignité et la vie qui pulse face à l’océan.',
    directorNote:
      '« Filmer l’ouverture sur la mer comme un passage vers l’avenir autant que vers le souvenir. »',
    stillUrl: '/src/assets/images/film_memoire_goree_1795686451500.jpg',
    votes: 0,
    views: 0,
    audioProfile: {
      baseFreq: 123.47,
      chord: [123.47, 185, 246.94, 311.13],
      tempoBpm: 64,
    },
    trailerScenes: [
      {
        id: 'mg-1',
        startSec: 0,
        endSec: 9,
        caption: 'Là où la pierre rencontre la lumière du matin.',
        subcaption: 'SÉLECTION OFFICIELLE · CÔTE D’IVOIRE / SÉNÉGAL',
        mood: 'Souffle océanique',
        cameraMove: 'zoom-in',
      },
      {
        id: 'mg-2',
        startSec: 9,
        endSec: 18,
        caption: 'Les murs portent l’écho des voix vivantes.',
        subcaption: 'UN ESSAI DOCUMENTAIRE DE KOFFI KOUAMÉ',
        mood: 'Recueillement',
        cameraMove: 'pan-left',
      },
      {
        id: 'mg-3',
        startSec: 18,
        endSec: 27,
        caption: 'Transmettre la mémoire sans jamais fermer l’horizon.',
        subcaption: 'AVEC LA VOIX D’AWA SARR',
        mood: 'Ouverture marine',
        cameraMove: 'pan-right',
      },
      {
        id: 'mg-4',
        startSec: 27,
        endSec: 36,
        caption: 'MÉMOIRE DE GORÉE',
        subcaption: 'AFRICA CINEMA AWARDS 2026 · DOCUMENTAIRE',
        mood: 'Clarté d’horizon',
        cameraMove: 'zoom-out',
      },
    ],
  },
];

let state: PersistedCompetitionState | null = null;
let writeQueue: Promise<void> = Promise.resolve();

async function persistState(): Promise<void> {
  if (!state) return;
  const snapshot = JSON.stringify(state, null, 2);
  writeQueue = writeQueue.then(async () => {
    await fs.mkdir(DATA_DIR, { recursive: true });
    const tmpPath = path.resolve(DATA_DIR, 'competition.json.tmp');
    if (!tmpPath.startsWith(DATA_DIR + path.sep)) {
      throw new Error('Invalid temporary store path');
    }
    await fs.writeFile(tmpPath, snapshot, 'utf8');
    await fs.rename(tmpPath, STORE_PATH);
  });
  return writeQueue;
}

export async function initCompetitionStore(): Promise<void> {
  try {
    const raw = await fs.readFile(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as PersistedCompetitionState;
    if (Array.isArray(parsed.films) && parsed.films.length > 0) {
      state = {
        edition: parsed.edition || 'Édition 2026',
        votingOpen: typeof parsed.votingOpen === 'boolean' ? parsed.votingOpen : true,
        lastUpdatedAt: parsed.lastUpdatedAt || new Date().toISOString(),
        films: parsed.films,
        voterBallots: parsed.voterBallots || {},
      };
      return;
    }
  } catch {
    // Seed initial curated state when store does not exist yet
  }

  state = {
    edition: 'Édition 2026',
    votingOpen: true,
    lastUpdatedAt: new Date().toISOString(),
    films: INITIAL_FILMS,
    voterBallots: {},
  };
  await persistState();
}

function requireState(): PersistedCompetitionState {
  if (!state) {
    throw new Error('Competition store not initialized');
  }
  return state;
}

export function getSnapshot(): CompetitionSnapshot {
  const s = requireState();
  const totalVotes = s.films.reduce((sum, f) => sum + f.votes, 0);
  const totalViews = s.films.reduce((sum, f) => sum + f.views, 0);

  const sorted = [...s.films].sort((a, b) => {
    if (b.votes !== a.votes) return b.votes - a.votes;
    return b.views - a.views;
  });

  const rankedFilms: RankedFilm[] = sorted.map((film, idx) => {
    const sharePercentage =
      totalVotes > 0 ? Number(((film.votes / totalVotes) * 100).toFixed(1)) : 0;
    return {
      ...film,
      rank: idx + 1,
      sharePercentage,
      isPopular: idx < 3,
    };
  });

  const popularFilms = rankedFilms.slice(0, 3);

  const categories: FilmCategory[] = ['Fiction', 'Documentaire', 'Animation'];
  const categoryBreakdown: CategoryBreakdown[] = categories.map((category) => {
    const matching = rankedFilms.filter((f) => f.category === category);
    const catVotes = matching.reduce((sum, f) => sum + f.votes, 0);
    return {
      category,
      filmCount: matching.length,
      totalVotes: catVotes,
      sharePercentage:
        totalVotes > 0 ? Number(((catVotes / totalVotes) * 100).toFixed(1)) : 0,
    };
  });

  const uniqueCountries = new Set<string>();
  for (const f of s.films) {
    for (const c of f.country.split('/')) {
      uniqueCountries.add(c.trim());
    }
  }

  return {
    edition: s.edition,
    totalVotes,
    totalViews,
    totalFilms: s.films.length,
    countriesCount: uniqueCountries.size,
    averageVotes: s.films.length > 0 ? Math.round(totalVotes / s.films.length) : 0,
    votingOpen: s.votingOpen,
    lastUpdatedAt: s.lastUpdatedAt,
    films: rankedFilms,
    popularFilms,
    categoryBreakdown,
  };
}

export function getFilmByIdOrSlug(idOrSlug: string): Film | undefined {
  const s = requireState();
  return s.films.find((f) => f.id === idOrSlug || f.slug === idOrSlug);
}

export function getVoterBallots(voterId: string): string[] {
  const s = requireState();
  return s.voterBallots[voterId] ? [...s.voterBallots[voterId]] : [];
}

export async function recordVote(
  filmId: string,
  voterId: string
): Promise<{ status: 'ok' | 'already_voted' | 'not_found' | 'closed'; snapshot: CompetitionSnapshot; votedFilmIds: string[] }> {
  const s = requireState();
  if (!s.votingOpen) {
    return {
      status: 'closed',
      snapshot: getSnapshot(),
      votedFilmIds: getVoterBallots(voterId),
    };
  }

  const film = s.films.find((f) => f.id === filmId);
  if (!film) {
    return {
      status: 'not_found',
      snapshot: getSnapshot(),
      votedFilmIds: getVoterBallots(voterId),
    };
  }

  const existingBallots = s.voterBallots[voterId] || [];
  if (existingBallots.includes(film.id)) {
    return {
      status: 'already_voted',
      snapshot: getSnapshot(),
      votedFilmIds: [...existingBallots],
    };
  }

  film.votes += 1;
  s.voterBallots[voterId] = [...existingBallots, film.id];
  s.lastUpdatedAt = new Date().toISOString();
  await persistState();

  return {
    status: 'ok',
    snapshot: getSnapshot(),
    votedFilmIds: [...s.voterBallots[voterId]],
  };
}

export async function recordStreamView(filmId: string): Promise<CompetitionSnapshot | null> {
  const s = requireState();
  const film = s.films.find((f) => f.id === filmId);
  if (!film) return null;
  film.views += 1;
  s.lastUpdatedAt = new Date().toISOString();
  await persistState();
  return getSnapshot();
}
