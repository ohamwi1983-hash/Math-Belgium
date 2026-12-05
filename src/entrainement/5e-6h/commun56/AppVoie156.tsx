import { useState } from "react";
import type { ReactNode } from "react";
import type { ReglagesSession5e } from "../../5e-4h/core5e/session5e.types";
import type { DefinitionEcrans, Frag } from "../../5e-4h/ui5e/ecransTrigo.types";
import type { AideTrig } from "../../5e-4h/ui5e/aidesTrigonometrie";
import { activerAideEcran, demarrerSessionEcrans, niveauAideMaxEcran, soumettreEcran, TENTATIVES_CHAMP, tentativesMaxEcran } from "../../5e-4h/moteur5e/sessionEcransTrigo";
import type { EtatSessionEcrans } from "../../5e-4h/moteur5e/sessionEcransTrigo";
import { FigureSvg, Fragments, TableauDonneesVue } from "../../5e-4h/components5e/EtapeEcransTrigo";
import { EnTeteExercice } from "../../5e-4h/components5e/EnTeteExercice";
import { SelecteurVarianteDev } from "../../5e-4h/components5e/SelecteurVarianteDev";
import { ProgressionPuces } from "../../components/ProgressionPuces";
import type { EtatPuceProgression } from "../../components/ProgressionPuces";
import { PanneauRappels } from "../../components/PanneauRappels";
import type { EntreeHistoriqueEtape } from "../../components/FicheReponseEcran";
import { FicheReponseEcran } from "../../components/FicheReponseEcran";
import type { ValidationEtapeProps } from "../../components/ValidationEcran";
import { CorrigeDetailleEcran } from "../../components/CorrigeDetailleEcran";
import { lettreEtape, lignesDeLEtape } from "../../export/corrigeTableau";
import type { FragmentConsigne } from "../../export/genererFeuilleExercices";

/**
 * Appli des familles AJOUTÉES aux copies 5e (6h) qui passent par LES ÉCRANS D'ORIGINE de la copie
 * (« voie 1 », `.claude/rules/saisie-reponses.md`, chantier de correction lot 1 du 05/12/2026).
 *
 * La famille garde sa `DefinitionEcrans` (tirage, vérification, aides, corrigé, papier : rien ne change de
 * ce côté, l'adaptateur papier lit toujours la définition d'origine) et le moteur partagé
 * `sessionEcransTrigo` (une tentative sur un choix, trois sur un champ, saisie illisible jamais transmise).
 * Seul l'ÉCRAN change : il est rendu par `rendreEcran`, qui monte les composants de la copie
 * (`EtapeTrouverQ`, `EnsembleReelGuideBuilder`, `EcranSaisieLimites`, `EtapeQuestionComposeeGraphique`…)
 * exactement comme les écrans d'origine du même générateur. Le cadre (en-tête, puces, « Ce qu'on sait
 * déjà », `SelecteurVarianteDev` sous l'en-tête, carte) est celui des applis copiées.
 */

const REGLAGES: ReglagesSession5e = { nombreExercices: 1, tentativesMax: TENTATIVES_CHAMP };

/** Ce que le cadre passe à l'écran d'une famille « voie 1 ». */
export interface ContexteVoie1<E, P extends string> {
  def: DefinitionEcrans<E, P>;
  exercice: E;
  phase: P;
  /** Énoncé (consigne générale, figure, tableau), le même sur chaque écran. */
  enTete: ReactNode;
  /** Figure de l'énoncé seule (écrans de la copie qui la placent eux-mêmes). */
  figure: ReactNode;
  aides: AideTrig[];
  niveauAide: number;
  niveauAideMax: number;
  onActiverAide: () => void;
  tentativesUtilisees: number;
  tentativesMax: number;
  validation: ValidationEtapeProps | null;
  /** Saisie illisible (`parse_error`) ou approchée alors que la forme exacte est demandée : refusée sans tentative. */
  illisible: (valeurs: string[]) => boolean;
  /** Message d'une saisie approchée (`def.approchee`), `null` sinon. */
  approchee: (valeurs: string[]) => string | null;
  /** Forme à reprendre (juste en valeur), sans tentative. */
  aReprendre: (valeurs: string[]) => FragmentConsigne[] | null;
  /** Message ciblé sur l'erreur trahie par une réponse fausse. */
  cible: (valeurs: string[]) => FragmentConsigne[] | null;
  /** Transmet au moteur une saisie LISIBLE. */
  valider: (valeurs: string[]) => void;
  /** Choix fermé faux À L'INTÉRIEUR d'un écran de champ (« N'existe pas » / « Existe » de 5gen4) : l'écran se clôt
   * tout de suite, réponse révélée, avec `message` (comme l'écran d'origine, une seule tentative sur ce choix). */
  cloreSurChoix: (valeurs: string[], message: ReactNode) => void;
}

export interface ConfigVoie1<E, P extends string> {
  id: string;
  titre: string;
  eyebrow: string;
  sousTitre: string;
  definition: DefinitionEcrans<E, P>;
  catalogue: { id: string; label: string }[];
  premierExercice: E;
  largeurFigure?: number;
  auNouvelExercice: () => void;
  auChoixVariante: (id: string) => void;
  rendreEcran: (ctx: ContexteVoie1<E, P>) => ReactNode;
  /** Saisie montrée dans la fiche d'une puce (défaut : valeurs jointes par « ; »). */
  texteSaisie?: (e: E, phase: P, valeurs: string[]) => ReactNode;
}

const fr = (f: Frag[] | null): FragmentConsigne[] | null => f as FragmentConsigne[] | null;

function ReponseAttendue({ fragments }: { fragments: Frag[] }) {
  return (
    <span className="prompt-text" style={{ overflowX: "auto", display: "block", maxWidth: "100%" }}>
      <Fragments fragments={fragments} />
    </span>
  );
}

interface TransitionEnAttente<E, P extends string> {
  etatSuivant: EtatSessionEcrans<E, P>;
  revele: boolean;
  valeurs: string[];
  messageRevele?: ReactNode;
}

export function AppVoie156<E, P extends string>({ config }: { config: ConfigVoie1<E, P> }) {
  const def = config.definition;
  const [etat, setEtat] = useState<EtatSessionEcrans<E, P>>(() => demarrerSessionEcrans(def, REGLAGES, () => config.premierExercice));
  const [enAttente, setEnAttente] = useState<TransitionEnAttente<E, P> | null>(null);
  const [historique, setHistorique] = useState<EntreeHistoriqueEtape[]>([]);
  const [ficheOuverte, setFicheOuverte] = useState<number | null>(null);
  const [aideParPhase, setAideParPhase] = useState<Partial<Record<P, boolean>>>({});

  const e = etat.exerciceCourant;
  const phase = etat.phase;
  const phases = def.phases(e);
  const indexPhase = phases.indexOf(phase);
  const choix = def.estChoix(e, phase);

  function corrigeDetailleEcranCourant() {
    return <CorrigeDetailleEcran etapes={lignesDeLEtape(def.correction(e), lettreEtape(indexPhase))} />;
  }

  function texteSaisie(valeurs: string[]): ReactNode {
    if (config.texteSaisie) return config.texteSaisie(e, phase, valeurs);
    const mode = def.mode(e, phase);
    if (mode.type === "choix") {
      const o = mode.options.find((x) => x.id === valeurs[0]);
      return o ? <Fragments fragments={o.fragments} /> : valeurs[0];
    }
    return valeurs.join(" ; ");
  }

  function terminerEtape(nouvel: EtatSessionEcrans<E, P>, valeurs: string[], messageRevele?: ReactNode) {
    const transition = nouvel.phase !== etat.phase || nouvel.terminee !== etat.terminee || nouvel.exerciceCourant !== etat.exerciceCourant;
    if (!transition) {
      setEtat(nouvel);
      return;
    }
    const revele = nouvel.derniereTransitionRevelee;
    setAideParPhase((p) => ({ ...p, [phase]: etat.niveauAide > 0 }));
    setHistorique((h) => [
      ...h,
      {
        corrigeDetaille: corrigeDetailleEcranCourant(),
        titre: def.libelle(e, phase),
        votreReponse: texteSaisie(valeurs),
        correcte: !revele,
        reponseAttendue: revele ? <ReponseAttendue fragments={def.reponseAttendue(e, phase)} /> : undefined,
      },
    ]);
    setEnAttente({ etatSuivant: nouvel, revele, valeurs, messageRevele });
  }

  function suivant() {
    if (!enAttente) return;
    if (enAttente.etatSuivant.terminee) {
      config.auNouvelExercice();
      return;
    }
    setEtat(enAttente.etatSuivant);
    setEnAttente(null);
  }

  const modeDev = import.meta.env.DEV || new URLSearchParams(window.location.search).get("dev") === "1";
  if (modeDev) (window as unknown as Record<string, unknown>)[`__debug${config.id}`] = { exercice: e, phase };

  const piegeChoix = def.piegeChoixRevele && choix && enAttente?.revele ? def.piege(e, phase, enAttente.valeurs) : null;
  const validation: ValidationEtapeProps | null = enAttente
    ? {
        revele: enAttente.revele,
        reponseAttendue: <ReponseAttendue fragments={def.reponseAttendue(e, phase)} />,
        labelSuivant: enAttente.etatSuivant.terminee ? "Nouvel exercice" : "Écran suivant",
        onSuivant: suivant,
        corrigeDetaille: corrigeDetailleEcranCourant(),
        ...(enAttente.messageRevele ? { messageRevele: enAttente.messageRevele } : {}),
        ...(choix && enAttente.revele
          ? {
              messageRevele: (
                <span>
                  Ce n'était pas la bonne réponse (une seule tentative sur un choix fermé).{def.explicationChoix ? ` ${def.explicationChoix(e, phase)}` : ""}
                  {piegeChoix && (
                    <>
                      {" "}
                      <Fragments fragments={piegeChoix} />
                    </>
                  )}
                </span>
              ),
            }
          : {}),
      }
    : null;

  const segments: EtatPuceProgression[] = phases.map((p, i) => {
    const idx = etat.terminee ? phases.length : indexPhase;
    if (i > idx) return "a-venir";
    if (i === idx) return enAttente ? (enAttente.revele ? "revele" : aideParPhase[p] || etat.niveauAide > 0 ? "aide" : "correcte") : "courante";
    if (etat.revelesPartiels[p]) return "revele";
    return aideParPhase[p] ? "aide" : "correcte";
  });

  const svg = def.figure?.(e, phase) ?? null;
  const tableau = def.tableau?.(e) ?? null;
  const figure = svg ? <FigureSvg svg={svg} largeurMax={config.largeurFigure} /> : null;
  const blocDonnees =
    figure || tableau ? (
      <>
        {tableau && <TableauDonneesVue tableau={tableau} />}
        {figure}
      </>
    ) : null;
  const enTete = <EnTeteExercice consigneGenerale={<Fragments fragments={def.consigneGenerale(e)} />} blocDonnees={blocDonnees} apercu={def.apercuEnonce ? <Fragments fragments={def.apercuEnonce(e)} /> : undefined} />;

  const closes = phases.slice(0, etat.terminee ? phases.length : indexPhase);
  const ctx: ContexteVoie1<E, P> = {
    def,
    exercice: e,
    phase,
    enTete,
    figure,
    aides: [def.aide1(e, phase), def.aide2(e, phase)].filter((a): a is NonNullable<typeof a> => !!a).map((a) => ({ texte: a.texte as FragmentConsigne[], formules: a.latex ? [a.latex] : [] })),
    niveauAide: etat.niveauAide,
    niveauAideMax: niveauAideMaxEcran(def, etat),
    onActiverAide: () => setEtat(activerAideEcran(def, etat)),
    tentativesUtilisees: etat.etapeCourante.tentativesUtilisees,
    tentativesMax: tentativesMaxEcran(def, etat),
    validation,
    illisible: (v) => def.diagnostiquer(e, phase, v).includes("parse_error") || !!def.approchee?.(e, phase, v),
    approchee: (v) => (def.diagnostiquer(e, phase, v).includes("parse_error") ? null : (def.approchee?.(e, phase, v) ?? null)),
    aReprendre: (v) => fr(def.aReprendre?.(e, phase, v) ?? null),
    cible: (v) => fr(def.piege(e, phase, v)),
    valider: (v) => terminerEtape(soumettreEcran(def, etat, v), v),
    cloreSurChoix: (v, message) => {
      // Le moteur compte trois tentatives sur un champ : la même saisie fausse est transmise jusqu'à la clôture.
      let s = soumettreEcran(def, etat, v);
      for (let k = 0; k < 10 && s.phase === etat.phase && !s.terminee && s.exerciceCourant === etat.exerciceCourant; k++) s = soumettreEcran(def, s, v);
      terminerEtape(s, v, message);
    },
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <p className="app-eyebrow">{config.eyebrow}</p>
        <h1 className="app-title">{config.titre}</h1>
        <p className="app-subtitle">{config.sousTitre}</p>
        <ProgressionPuces segments={segments} onSegmentClick={(i) => setFicheOuverte(i)} />
      </header>
      <SelecteurVarianteDev options={config.catalogue} onGenerer={(id) => config.auChoixVariante(id)} />
      <main className="card">
        <div className="card-body">
          <PanneauRappels
            entrees={closes.map((p, i) => ({
              cle: `${i}-${p}`,
              libelle: def.libelle(e, p),
              revele: etat.revelesPartiels[p] ?? false,
              valeur: <Fragments fragments={def.recap(e, p)} />,
            }))}
          />
          <div key={`${etat.indexExercice}-${phase}`}>{config.rendreEcran(ctx)}</div>
        </div>
      </main>
      {ficheOuverte !== null && historique[ficheOuverte] && <FicheReponseEcran entree={historique[ficheOuverte]} onFermer={() => setFicheOuverte(null)} />}
    </div>
  );
}
