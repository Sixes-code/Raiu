import { Award, Download, Play, Printer } from 'lucide-react';
import type { CompetitionSnapshot, FilmCategory, RankedFilm } from '../types/cinema';
import { FilmImage } from './FilmImage';

interface FinalResultsPageProps {
  snapshot: CompetitionSnapshot;
  onSelectFilm: (film: RankedFilm) => void;
  onOpenDashboard: () => void;
}

const CATEGORY_TITLES: Record<FilmCategory, string> = {
  Fiction: 'Prix de la Meilleure Fiction',
  Documentaire: 'Prix du Meilleur Documentaire',
  Animation: 'Prix du Meilleur Film d’Animation',
};

export function FinalResultsPage({
  snapshot,
  onSelectFilm,
  onOpenDashboard,
}: FinalResultsPageProps) {
  const grandPrix = snapshot.films[0];
  const secondPlace = snapshot.films[1];
  const thirdPlace = snapshot.films[2];

  const categoryWinners = (['Fiction', 'Documentaire', 'Animation'] as FilmCategory[])
    .map((category) => {
      const winner = snapshot.films.find((f) => f.category === category);
      return winner ? { category, awardTitle: CATEGORY_TITLES[category], film: winner } : null;
    })
    .filter((entry): entry is { category: FilmCategory; awardTitle: string; film: RankedFilm } => Boolean(entry));

  const handleExportCsv = () => {
    const header = 'Rang;Titre;Realisateur;Pays;Categorie;Votes;Pourcentage;Vues\n';
    const rows = snapshot.films
      .map(
        (f) =>
          `${f.rank};"${f.title}";"${f.director}";"${f.country}";"${f.category}";${f.votes};${f.sharePercentage
            .toFixed(1)
            .replace('.', ',')};${f.views}`
      )
      .join('\n');

    const blob = new Blob([`\uFEFF${header}${rows}`], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'africa-cinema-awards-2026-resultats.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <main className="max-w-[1320px] mx-auto px-4 sm:px-8 py-12 space-y-14">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-white/10">
        <div>
          <p className="text-xs font-medium tracking-[0.1em] uppercase text-[#D4AF37] mb-2">
            Palmarès officiel · {snapshot.edition}
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#F5F4F0] text-balance">
            Résultats définitifs du concours
          </h1>
          <p className="text-sm text-[#A1A1AA] mt-2 max-w-2xl">
            Synthèse certifiée des suffrages exprimés par le public international sur les {snapshot.totalFilms} courts-métrages en compétition ({snapshot.totalVotes.toLocaleString('fr-FR')} votes comptabilisés).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 print:hidden">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold bg-[#D4AF37] text-[#070708] rounded-md hover:bg-[#E5C158] transition-colors whitespace-nowrap min-h-[40px]"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            Exporter le procès-verbal (CSV)
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-[#F5F4F0] border border-white/15 hover:border-white/35 rounded-md transition-colors whitespace-nowrap min-h-[40px]"
          >
            <Printer className="w-4 h-4" aria-hidden="true" />
            Imprimer
          </button>
        </div>
      </div>

      {snapshot.totalVotes === 0 ? (
        <section
          aria-label="En attente des premiers suffrages"
          className="bg-[#111114] border border-white/10 rounded-xl p-8 sm:p-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6"
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-[#D4AF37] mb-2">
              Scrutin ouvert · 0 vote enregistré
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#F5F4F0]">
              En attente des premiers votes du public
            </h2>
            <p className="text-sm text-[#A1A1AA] mt-2 max-w-xl">
              Les lauréats du Grand Prix du Public, du podium officiel et des prix par catégorie apparaîtront automatiquement dès l’enregistrement des premiers suffrages.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenDashboard}
            className="px-5 py-3 text-xs font-semibold bg-[#D4AF37] text-[#070708] rounded-md hover:bg-[#E5C158] transition-colors whitespace-nowrap shrink-0 min-h-[42px]"
          >
            Voter depuis le tableau de bord
          </button>
        </section>
      ) : (
        <>
          {grandPrix && (
        <section aria-label="Grand Prix du Public">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch bg-[#111114] border border-[#D4AF37]/40 rounded-xl overflow-hidden">
            <div className="lg:col-span-7 relative min-h-[280px] sm:min-h-[360px] bg-[#18181D]">
              <FilmImage
                src={grandPrix.stillUrl}
                alt={`Lauréat du Grand Prix : ${grandPrix.title}`}
                title={grandPrix.title}
                className="w-full h-full object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#070708]/85 via-transparent to-transparent"
              />
            </div>

            <div className="lg:col-span-5 p-8 sm:p-10 flex flex-col justify-between gap-6">
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.1em] text-[#D4AF37] mb-3">
                  <Award className="w-4 h-4" aria-hidden="true" />
                  Grand Prix du Public · 1er Prix
                </div>

                <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#F5F4F0]">
                  {grandPrix.title}
                </h2>
                <p className="text-sm text-[#A1A1AA] mt-2">
                  {grandPrix.director} · {grandPrix.country} · {grandPrix.category}
                </p>
                <p className="text-sm text-[#D4D4D8] mt-4 leading-relaxed">
                  {grandPrix.synopsis}
                </p>
              </div>

              <div className="space-y-5 pt-6 border-t border-white/10">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-[#A1A1AA]">Suffrages obtenus</p>
                    <p className="font-mono text-2xl sm:text-3xl font-semibold text-[#F5F4F0] mt-1 tabular-nums">
                      {grandPrix.votes.toLocaleString('fr-FR')}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#A1A1AA]">Part finale</p>
                    <p className="font-mono text-2xl sm:text-3xl font-semibold text-[#D4AF37] mt-1 tabular-nums">
                      {grandPrix.sharePercentage.toFixed(1).replace('.', ',')} %
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectFilm(grandPrix)}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-xs font-semibold bg-[#D4AF37] text-[#070708] rounded-md hover:bg-[#E5C158] transition-colors min-h-[42px]"
                >
                  <Play className="w-3.5 h-3.5" aria-hidden="true" />
                  Revoir la bande-annonce du lauréat
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {(secondPlace || thirdPlace) && (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6" aria-label="Podium officiel">
          {[
            { label: '2e Prix · Mention Spéciale du Public', film: secondPlace },
            { label: '3e Prix · Prix de la Révélation', film: thirdPlace },
          ]
            .filter((item): item is { label: string; film: RankedFilm } => Boolean(item.film))
            .map(({ label, film }) => (
              <article
                key={film.id}
                className="bg-[#111114] border border-white/10 rounded-xl p-6 flex flex-col sm:flex-row gap-5 items-start"
              >
                <button
                  type="button"
                  onClick={() => onSelectFilm(film)}
                  className="w-full sm:w-44 aspect-video rounded-lg overflow-hidden bg-[#18181D] shrink-0 border border-white/10"
                >
                  <FilmImage
                    src={film.stillUrl}
                    alt={film.title}
                    title={film.title}
                    className="w-full h-full object-cover"
                  />
                </button>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-[#D4AF37] mb-1">{label}</p>
                  <button
                    type="button"
                    onClick={() => onSelectFilm(film)}
                    className="text-left hover:text-[#D4AF37] transition-colors"
                  >
                    <h3 className="font-display text-2xl font-semibold text-[#F5F4F0]">
                      {film.title}
                    </h3>
                  </button>
                  <p className="text-xs text-[#A1A1AA] mt-1">
                    {film.director} · {film.country} · {film.category}
                  </p>
                  <p className="font-mono text-sm font-semibold text-[#F5F4F0] mt-3 tabular-nums">
                    {film.votes.toLocaleString('fr-FR')} votes ·{' '}
                    <span className="text-[#D4AF37]">
                      {film.sharePercentage.toFixed(1).replace('.', ',')} %
                    </span>
                  </p>
                </div>
              </article>
            ))}
        </section>
      )}

      <section className="space-y-4">
        <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#F5F4F0]">
          Lauréats par catégorie
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {categoryWinners.map(({ awardTitle, film }) => (
            <article
              key={film.id}
              className="bg-[#111114] border border-white/10 rounded-xl p-6 flex flex-col justify-between gap-4"
            >
              <div>
                <p className="text-xs font-medium text-[#D4AF37] mb-2">{awardTitle}</p>
                <h3 className="font-display text-2xl font-semibold text-[#F5F4F0]">
                  {film.title}
                </h3>
                <p className="text-xs text-[#A1A1AA] mt-1">
                  {film.director} · {film.country}
                </p>
              </div>

              <div className="pt-4 border-t border-white/10 flex items-center justify-between text-xs tabular-nums">
                <span className="font-mono text-[#F5F4F0] font-semibold">
                  {film.votes.toLocaleString('fr-FR')} votes ({film.sharePercentage.toFixed(1).replace('.', ',')} %)
                </span>
                <button
                  type="button"
                  onClick={() => onSelectFilm(film)}
                  className="text-[#D4AF37] hover:text-[#E5C158] font-medium"
                >
                  Voir la fiche
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
        </>
      )}

      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#F5F4F0]">
            Procès-verbal complet du classement
          </h2>
          <button
            type="button"
            onClick={onOpenDashboard}
            className="text-xs font-medium text-[#D4AF37] hover:text-[#E5C158] underline underline-offset-4 print:hidden self-start sm:self-auto"
          >
            Accéder au suivi en direct
          </button>
        </div>

        <div className="bg-[#111114] border border-white/10 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/10 text-xs text-[#A1A1AA] font-medium">
                  <th className="py-3.5 px-4 sm:px-6">Rang final</th>
                  <th className="py-3.5 px-4">Titre du film</th>
                  <th className="py-3.5 px-4 hidden sm:table-cell">Réalisation</th>
                  <th className="py-3.5 px-4 hidden md:table-cell">Catégorie · Pays</th>
                  <th className="py-3.5 px-4 text-right">Total des votes</th>
                  <th className="py-3.5 px-4 sm:px-6 text-right">Pourcentage final</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10 text-sm">
                {snapshot.films.map((film) => (
                  <tr key={film.id} className="hover:bg-white/[0.03] transition-colors">
                    <td className="py-4 px-4 sm:px-6 font-mono font-semibold tabular-nums text-[#D4AF37]">
                      0{film.rank}
                    </td>
                    <td className="py-4 px-4 font-medium text-[#F5F4F0]">
                      <button
                        type="button"
                        onClick={() => onSelectFilm(film)}
                        className="hover:text-[#D4AF37] transition-colors text-left"
                      >
                        {film.title}
                      </button>
                    </td>
                    <td className="py-4 px-4 text-[#D4D4D8] hidden sm:table-cell">
                      {film.director}
                    </td>
                    <td className="py-4 px-4 text-xs text-[#A1A1AA] hidden md:table-cell">
                      {film.category} · {film.country}
                    </td>
                    <td className="py-4 px-4 text-right font-mono font-semibold text-[#F5F4F0] tabular-nums">
                      {film.votes.toLocaleString('fr-FR')}
                    </td>
                    <td className="py-4 px-4 sm:px-6 text-right font-mono text-[#D4AF37] tabular-nums">
                      {film.sharePercentage.toFixed(1).replace('.', ',')} %
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t border-white/15 bg-white/[0.02] text-sm font-semibold">
                  <td colSpan={4} className="py-3.5 px-4 sm:px-6 text-[#A1A1AA]">
                    Total général certifié
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono text-[#F5F4F0] tabular-nums">
                    {snapshot.totalVotes.toLocaleString('fr-FR')}
                  </td>
                  <td className="py-3.5 px-4 sm:px-6 text-right font-mono text-[#D4AF37] tabular-nums">
                    {snapshot.totalVotes > 0 ? '100,0 %' : '0,0 %'}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </section>
    </main>
  );
}
