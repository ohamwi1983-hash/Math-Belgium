import type { ContexteVoie1 } from "../../commun56/AppVoie156";
import { Katex } from "../../../5e-4h/components/Katex";
import { RenduFragments } from "../../../4e/components/RenduFragments";
import { EtapeQuestionComposeeGraphique } from "./composants/EtapeQuestionComposeeGraphique";
import type { ReponseQuestionComposeeGraphique } from "./moteur/verificationComposeeGraphique";
import type { ExerciceRacineInverse, PhaseRacineInverse } from "./racineInverse56";

/**
 * 56gen55 `racineInverse` — « voie 1 » (lot 1 du 05/12/2026, `.claude/rules/saisie-reponses.md`) : écran de la copie
 * de 5gen4 (`EtapeQuestionComposeeGraphique`) : consigne « Calcule g(f(2)), si cette image existe. », deux boutons
 * « N'existe pas » / « Existe », « Existe » ouvre le champ « g(f(2)) = » (sans placeholder, comme l'écran
 * d'origine) ; un choix d'existence faux clôt la question (une seule tentative sur ce choix, comme 5gen4). Plus de
 * mot « n'existe pas » à taper ni de bouton qui l'écrit dans le champ.
 */

const appel = (genre: "gf" | "fg", x: number) => (genre === "gf" ? `g\\big(f(${x})\\big)` : `f\\big(g(${x})\\big)`);

/** Réponse de l'écran → saisie lue par la définition de la famille (« n'existe pas » ou le nombre). */
const versMoteur = (r: ReponseQuestionComposeeGraphique) => [r.resultatExiste ? (r.resultatValeur ?? "") : "n'existe pas"];

export function rendreEcranRacineInverse(ctx: ContexteVoie1<ExerciceRacineInverse, PhaseRacineInverse>) {
  const q = ctx.exercice.questions[Number(ctx.phase.slice(1))]!;
  const a = appel(q.genre, q.x);
  return (
    <EtapeQuestionComposeeGraphique
      exercice={undefined as never}
      question={undefined as never}
      donnees={null}
      surMesure={{
        enTete: ctx.enTete,
        consigne: (
          <>
            Calcule <Katex expression={a} />, si cette image existe.
          </>
        ),
        label: <Katex expression={`${a} =`} />,
        aides: ctx.aides,
        illisible: (r) => ctx.illisible(versMoteur(r)),
        cible: (r) => ctx.cible(versMoteur(r)),
      }}
      tentativesUtilisees={ctx.tentativesUtilisees}
      tentativesMax={ctx.tentativesMax}
      niveauAide={ctx.niveauAide}
      niveauAideMax={ctx.niveauAideMax}
      onActiverAide={ctx.onActiverAide}
      onValider={(r) => {
        if (r.resultatExiste !== (q.z !== null)) {
          const cible = ctx.cible(versMoteur(r));
          ctx.cloreSurChoix(
            versMoteur(r),
            <span>
              Ce n'était pas la bonne réponse (une seule tentative sur le choix « existe / n'existe pas »).
              {cible && (
                <>
                  {" "}
                  <RenduFragments fragments={cible} />
                </>
              )}
            </span>,
          );
          return;
        }
        ctx.valider(versMoteur(r));
      }}
      validation={ctx.validation}
    />
  );
}
