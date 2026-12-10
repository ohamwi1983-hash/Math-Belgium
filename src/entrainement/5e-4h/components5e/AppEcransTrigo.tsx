import { useState } from "react";
import type { ReactNode } from "react";
import type { ReglagesSession5e } from "../core5e/session5e.types";
import type { DefinitionEcrans, Frag } from "../ui5e/ecransTrigo.types";
import { decoderLigne, VALEUR_VIDE } from "../ui5e/ecransTrigo.types";
import {
  activerAideEcran,
  cloreEcran,
  demarrerSessionEcrans,
  niveauAideMaxEcran,
  soumettreEcran,
  TENTATIVES_CHAMP,
  tentativesMaxEcran,
} from "../moteur5e/sessionEcransTrigo";
import type { EtatSessionEcrans } from "../moteur5e/sessionEcransTrigo";
import { EtapeEcransTrigo, FigureSvg, Fragments, TableauDonneesVue } from "./EtapeEcransTrigo";
import { SelecteurVarianteDev } from "./SelecteurVarianteDev";
import { ProgressionPuces } from "../../components/ProgressionPuces";
import { PanneauRappels } from "../../components/PanneauRappels";
import type { EtatPuceProgression } from "../../components/ProgressionPuces";
import type { EntreeHistoriqueEtape } from "../../components/FicheReponseEcran";
import { FicheReponseEcran } from "../../components/FicheReponseEcran";
import { genererAvecCode, lireCodeDepuisUrl } from "../../export/codeExercice";
import { sansCasParticulier, type CasParticulierFacultatif } from "../../export/casParticulierFacultatif";
import { CorrigeDetailleEcran } from "../../components/CorrigeDetailleEcran";
import { lettreEtape, lignesDeLEtape } from "../../export/corrigeTableau";
import { CopieEleve } from "../../4e/components/EtapesDetectiveErreurs";

const REGLAGES: ReglagesSession5e = { nombreExercices: 1, tentativesMax: TENTATIVES_CHAMP };

export interface ConfigAppEcrans<E, P extends string> {
  /** « 5gen54 » : nom du crochet de débogage `window.__debug5gen54` (mode DEV ou `?dev=1`). */
  id: string;
  titre: string;
  definition: DefinitionEcrans<E, P>;
  catalogue: { id: string; label: string }[];
  genererLibre: () => E;
  genererVariante: (id: string) => E;
  /** « Cas particulier facultatif partout » (10/12/2026) : profil de l'adaptateur — les tirages NEUFS (premier
   * exercice sans `?code=`, « Nouvel exercice », variante choisie) ne sortent pas de cas particulier ; un
   * `?code=` rejoue sa graine telle quelle. Absent : tirages d'avant. */
  casParticulier?: CasParticulierFacultatif<E>;
  /** Largeur maximale de la figure de l'énoncé (px). */
  largeurFigure?: number;
  /** Nombre de puces affichées quand un cas particulier a moins d'écrans (structure fixe). */
  nombrePuces?: number;
  /** En-tête (défaut : « 5e — Entraînement » / « Chapitre 2 — Trigonométrie ») : le même socle sert
   * aux générateurs 6gen148–6gen151 (6e ch. 2, « Fonctions exponentielles ») et 6gen156–6gen159
   * (6e ch. 1, « Fonctions réciproques & cyclométriques »). */
  eyebrow?: string;
  sousTitre?: string;
  /** La figure de l'énoncé reste visible sous le bandeau replié (opt-in, 6gen106 ; absent : rien ne
   * change). */
  figureToujoursVisible?: boolean;
  /** Premier exercice imposé par une appli parente (5e (6h), `commun56/AppMixte56.tsx`) : remplace le
   * tirage initial ET la lecture de `?code=` (absent : rien ne change). */
  premierExercice?: E;
  /** Clic sur « Nouvel exercice » : si la fonction rend `true`, l'appli parente prend la main (5e (6h),
   * `AppMixte56` tire l'exercice suivant par la fonction `…Libre`) ; absent : rien ne change. */
  auNouvelExercice?: () => boolean;
  /** Variante choisie dans `SelecteurVarianteDev` : si la fonction rend `true`, l'appli parente prend la
   * main (5e (6h), `AppMixte56`) ; absent : rien ne change. */
  auChoixVariante?: (id: string) => boolean;
}

interface TransitionEnAttente<E, P extends string> {
  etatSuivant: EtatSessionEcrans<E, P>;
  revele: boolean;
  /** Dernière saisie (choix fermé faux : message ciblé avec la réponse, `piegeChoixRevele`). */
  valeurs: string[];
  /** Choix « N'existe pas / Existe » faux dans un écran de champ (mode `existence`) : écran clos tout de suite. */
  choixFaux?: boolean;
}

/** « Ce qu'on sait déjà » : valeurs CONFIRMÉES des écrans clos (jamais la saisie de l'élève). */
function Recapitulatif<E, P extends string>({ def, etat }: { def: DefinitionEcrans<E, P>; etat: EtatSessionEcrans<E, P> }) {
  const e = etat.exerciceCourant;
  const phases = def.phases(e);
  const index = etat.terminee ? phases.length : phases.indexOf(etat.phase);
  const closes = phases.slice(0, index);
  // Mise en page partagée (`PanneauRappels`, maquette E du 22/11/2026) ; mêmes valeurs qu'avant.
  return (
    <PanneauRappels
      entrees={closes.map((phase, i) => ({
        cle: `${i}-${phase}`,
        libelle: def.libelle(e, phase),
        revele: etat.revelesPartiels[phase] ?? false,
        valeur: <Fragments fragments={def.recap(e, phase)} />,
      }))}
    />
  );
}

function texteSaisie<E, P extends string>(def: DefinitionEcrans<E, P>, e: E, phase: P, valeurs: string[]): ReactNode {
  const mode = def.mode(e, phase);
  if (mode.type === "choix") {
    const o = mode.options.find((x) => x.id === valeurs[0]);
    return o ? <Fragments fragments={o.fragments} /> : valeurs[0];
  }
  if (mode.type === "ensemble") return valeurs[0];
  if (mode.type === "intervalles") {
    if (valeurs.length === 1 && valeurs[0] === VALEUR_VIDE) return "∅";
    return valeurs
      .map((v) => {
        const l = decoderLigne(v);
        return `${l.ouvrant}${l.gauche} ; ${l.droite}${l.fermant}`;
      })
      .join(" ∪ ");
  }
  const parties: string[] = [];
  let k = 0;
  if (mode.symboles) {
    const s = mode.symboles.options.find((o) => o.id === valeurs[0]);
    parties.push(`${mode.symboles.label} : ${s ? s.id : "?"}`);
    k = 1;
  }
  mode.champs.forEach((c, i) => parties.push(mode.champs.length === 1 && !mode.symboles ? valeurs[i + k] : `${c.label} : ${valeurs[i + k]}`));
  return parties.join(" ; ");
}

function ReponseAttendue({ fragments }: { fragments: Frag[] }) {
  return (
    <span className="prompt-text" style={{ overflowX: "auto", display: "block", maxWidth: "100%" }}>
      <Fragments fragments={fragments} />
    </span>
  );
}

/**
 * Appli partagée des générateurs 5gen54–5gen57 (5e ch. 2) — même patron que `App5gen47.tsx` :
 * `?code=` (QR code des feuilles) rejoue la PREMIÈRE instance avec les MÊMES fonctions de génération
 * que l'adaptateur (`genererAvecCode`) ; `SelecteurVarianteDev` toujours présent ; puces cliquables
 * (fiche en lecture seule) ; corrigé détaillé de l'étape (même source que le papier) sous la réponse
 * révélée.
 */
export function AppEcransTrigo<E, P extends string>({ config }: { config: ConfigAppEcrans<E, P> }) {
  const def = config.definition;
  const [etat, setEtat] = useState<EtatSessionEcrans<E, P>>(() => {
    if (config.premierExercice !== undefined) {
      const premier = config.premierExercice;
      return demarrerSessionEcrans(def, REGLAGES, () => premier);
    }
    const code = lireCodeDepuisUrl();
    if (!code) return demarrerSessionEcrans(def, REGLAGES, sansCasParticulier(config.casParticulier, config.genererLibre));
    return demarrerSessionEcrans(def, REGLAGES, () => genererAvecCode(code, config.catalogue, config.genererLibre, config.genererVariante));
  });
  const [enAttente, setEnAttente] = useState<TransitionEnAttente<E, P> | null>(null);
  const [historique, setHistorique] = useState<EntreeHistoriqueEtape[]>([]);
  const [ficheOuverte, setFicheOuverte] = useState<number | null>(null);
  const [aideParPhase, setAideParPhase] = useState<Partial<Record<P, boolean>>>({});
  const [compteur, setCompteur] = useState(0);

  const e = etat.exerciceCourant;
  const phase = etat.phase;
  const phases = def.phases(e);

  function reinitialiser(nouvel: EtatSessionEcrans<E, P>) {
    setEtat(nouvel);
    setEnAttente(null);
    setHistorique([]);
    setAideParPhase({});
    setFicheOuverte(null);
    setCompteur((c) => c + 1);
  }

  function terminerEtape(nouvel: EtatSessionEcrans<E, P>, valeurs: string[], choixFaux = false) {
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
        votreReponse: texteSaisie(def, e, phase, valeurs),
        correcte: !revele,
        reponseAttendue: revele ? <ReponseAttendue fragments={def.reponseAttendue(e, phase)} /> : undefined,
      },
    ]);
    setEnAttente({ etatSuivant: nouvel, revele, valeurs, choixFaux });
  }

  function suivant() {
    if (!enAttente) return;
    if (enAttente.etatSuivant.terminee) {
      if (config.auNouvelExercice?.()) return;
      reinitialiser(demarrerSessionEcrans(def, REGLAGES, sansCasParticulier(config.casParticulier, config.genererLibre)));
      return;
    }
    setEtat(enAttente.etatSuivant);
    setEnAttente(null);
  }

  const modeDev = import.meta.env.DEV || new URLSearchParams(window.location.search).get("dev") === "1";
  if (modeDev) (window as unknown as Record<string, unknown>)[`__debug${config.id}`] = { exercice: e, phase };

  const choix = def.estChoix(e, phase);
  const indexPhase = phases.indexOf(phase);
  // Choix fermé faux (une seule tentative) : message ciblé de `piege` avec la réponse (opt-in).
  const piegeChoix = def.piegeChoixRevele && choix && enAttente?.revele ? def.piege(e, phase, enAttente.valeurs) : null;

  /** Corrigé détaillé « comme au tableau » de l'écran en cours — UNE seule source pour la validation
   * (après la réponse) et pour l'entrée d'historique de l'étape (fiche de sa puce). */
  function corrigeDetailleEcranCourant() {
    return <CorrigeDetailleEcran etapes={lignesDeLEtape(def.correction(e), lettreEtape(indexPhase))} />;
  }

  const validation = enAttente
    ? {
        revele: enAttente.revele,
        reponseAttendue: <ReponseAttendue fragments={def.reponseAttendue(e, phase)} />,
        labelSuivant: enAttente.etatSuivant.terminee ? "Nouvel exercice" : "Écran suivant",
        onSuivant: suivant,
        corrigeDetaille: corrigeDetailleEcranCourant(),
        ...(enAttente.choixFaux && enAttente.revele ? { messageRevele: "Ce n'était pas le bon choix (une seule tentative sur un choix fermé)." } : {}),
        ...(choix && enAttente.revele
          ? { messageRevele: `Ce n'était pas le bon choix (une seule tentative sur un choix fermé).${def.explicationChoix ? ` ${def.explicationChoix(e, phase)}` : ""}` }
          : {}),
        ...(piegeChoix
          ? {
              figureApres: (
                <p style={{ margin: "8px 0", lineHeight: 1.6 }}>
                  <Fragments fragments={piegeChoix} />
                </p>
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
  // Structure FIXE (cas particulier plus court) : puces « à venir », puis « sans objet » une fois
  // le dernier écran validé — le nombre de puces ne trahit jamais le cas dès le premier écran.
  if (config.nombrePuces && config.nombrePuces > phases.length) {
    const fini = !!enAttente && indexPhase === phases.length - 1;
    for (let i = phases.length; i < config.nombrePuces; i++) segments.push(fini ? "sans-objet" : "a-venir");
  }

  const figure = def.figure?.(e, phase) ?? null;
  const tableau = def.tableau?.(e) ?? null;
  const copie = def.copie?.(e, phase) ?? null;
  const blocDonnees =
    figure || tableau || copie ? (
      <>
        {tableau && <TableauDonneesVue tableau={tableau} />}
        {copie && <CopieEleve lignes={copie.lignes} ligneSignalee={copie.signalee} />}
        {figure && <FigureSvg svg={figure} largeurMax={config.largeurFigure} />}
      </>
    ) : null;

  return (
    <div className="app-shell">
      <header className="app-header">
        <p className="app-eyebrow">{config.eyebrow ?? "5e — Entraînement"}</p>
        <h1 className="app-title">{config.titre}</h1>
        <p className="app-subtitle">{config.sousTitre ?? "Chapitre 2 — Trigonométrie"}</p>
        <SelecteurVarianteDev options={config.catalogue} onGenerer={(id) => (config.auChoixVariante?.(id) ? undefined : reinitialiser(demarrerSessionEcrans(def, REGLAGES, sansCasParticulier(config.casParticulier, () => config.genererVariante(id), id))))} />
        <ProgressionPuces segments={segments} onSegmentClick={(i) => setFicheOuverte(i)} />
      </header>
      <main className="card">
        <Recapitulatif def={def} etat={etat} />
        <EtapeEcransTrigo
          key={`${compteur}-${phase}`}
          consigneGenerale={def.consigneGenerale(e)}
          blocDonnees={blocDonnees}
          consigneEcran={def.consigneEcran ? def.consigneEcran(e, phase) : def.consigne(e, phase)}
          mode={def.mode(e, phase)}
          aide1={def.aide1(e, phase)}
          aide2={def.aide2(e, phase)}
          tentativesUtilisees={etat.etapeCourante.tentativesUtilisees}
          tentativesMax={tentativesMaxEcran(def, etat)}
          niveauAide={etat.niveauAide}
          niveauAideMax={niveauAideMaxEcran(def, etat)}
          onActiverAide={() => setEtat(activerAideEcran(def, etat))}
          validation={validation}
          diagnostiquer={(v) => def.diagnostiquer(e, phase, v)}
          piege={(v) => def.piege(e, phase, v)}
          aReprendre={def.aReprendre ? (v) => def.aReprendre!(e, phase, v) : undefined}
          messageIllisible={def.messageIllisible(e, phase)}
          approchee={def.approchee ? (v) => def.approchee!(e, phase, v) : undefined}
          bonneOption={choix && def.bonneOption ? def.bonneOption(e, phase) : undefined}
          apercuEnonce={def.apercuEnonce ? def.apercuEnonce(e) : undefined}
          figureToujoursVisible={config.figureToujoursVisible && figure ? <FigureSvg svg={figure} largeurMax={config.largeurFigure} /> : undefined}
          onValider={(v, clore) => terminerEtape(clore ? cloreEcran(def, etat, v) : soumettreEcran(def, etat, v), v, clore)}
        />
      </main>
      {ficheOuverte !== null && historique[ficheOuverte] && <FicheReponseEcran entree={historique[ficheOuverte]} onFermer={() => setFicheOuverte(null)} />}
    </div>
  );
}
