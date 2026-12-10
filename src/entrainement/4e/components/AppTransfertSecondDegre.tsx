import { Fragment, useState } from "react";
import type { ReactNode } from "react";
import type { EtapeCorrection } from "../../export/genererFeuilleExercices";
import type { CatalogueVarianteEntree } from "../../export/genererFeuilleExercices";
import { genererAvecCode, lireCodeDepuisUrl } from "../../export/codeExercice";
import { tirerSansCasParticulier, type CasParticulierFacultatif } from "../../export/casParticulierFacultatif";
import { lettreEtape, lignesDeLEtape } from "../../export/corrigeTableau";
import { CorrigeDetailleEcran } from "../../components/CorrigeDetailleEcran";
import { ProgressionPuces, type EtatPuceProgression } from "../../components/ProgressionPuces";
import { FicheReponseEcran } from "../../components/FicheReponseEcran";
import type { ValidationEtapeProps } from "../../components/ValidationEcran";
import type { EcranTSD } from "../ui/ecransTransfertSecondDegre";
import { ecranClos, segmentsDepuisHistorique, type EcranClos } from "../ui/historiqueProgression";
import { activerAide, demarrer, ecranSuivant, soumettre, tentativesMax, type EtatTransfert } from "../moteur/sessionTransfertSecondDegre";
import { diagnostiquerChamps, type StatutChamp } from "../moteur/verificationTransfertSecondDegre";
import { SelecteurVarianteDev } from "./SelecteurVarianteDev";
import { EnTeteExercice } from "./EnTeteExercice";
import { RenduFragments } from "./RenduFragments";
import { EtapeChoixTransformation } from "./EtapesTransformationDonnees";
import { EtapeChampsTransfert, saisieAffichee } from "./EtapesTransfertSecondDegre";
import { EtapeCasesTransfert } from "./EtapeCasesTransfert";
import { messageFragments } from "../ui/formatTransformationDonnees";

/**
 * Coquille commune des nouveaux générateurs du chapitre 2 de 4e (gen115, gen116, gen118, gen119,
 * gen120) : chaque appli (`AppXxx.tsx`) ne fournit que ses données — générateur, catalogue,
 * écrans (`EcranTSD[]`), énoncé et corrigé détaillé. Progression par puces (fiches cliquables),
 * choix fermé à UNE tentative, champs à 3 tentatives (une saisie illisible ne compte pas), aides
 * graduées, corrigé détaillé « comme au tableau » de l'étape quand la réponse est révélée, champs
 * vides à chaque nouvel exercice (clé de génération). Aucun point affiché. `?code=` : la première
 * instance est tirée avec les MÊMES fonctions que l'adaptateur papier.
 */

export interface PropsAppTransfert<E> {
  titre: string;
  sousTitre: string;
  catalogue: CatalogueVarianteEntree[];
  generer: () => E;
  construireAvecVariante: (id: string) => E;
  /** « Cas particulier facultatif partout » (10/12/2026) : profil de l'adaptateur — les tirages NEUFS (premier
   * exercice sans `?code=`, « Nouvel exercice », variante choisie) ne sortent pas de cas particulier ; un
   * `?code=` rejoue sa graine telle quelle. Absent : tirages d'avant. */
  casParticulier?: CasParticulierFacultatif<E>;
  ecrans: (e: E) => EcranTSD[];
  consigneGenerale: (e: E) => ReactNode;
  blocDonnees: (e: E) => ReactNode;
  correction: (e: E) => EtapeCorrection[];
  /** Nombre FIXE de puces (gen124) : un verdict plus court (moins d'écrans) ne doit pas se lire dans
   * le nombre de puces dès le premier écran — puces « à venir », puis « sans objet » à la fin. */
  nombrePuces?: (e: E) => number;
  /** Nom du crochet de débogage (DEV ou `?dev=1`) : `window[idDebug] = { exercice, ecran }` pour les
   * parcours Playwright (gen126, gen128). */
  idDebug?: string;
}

interface TransitionEnAttente {
  revele: boolean;
  reponseAttendue: ReactNode;
  messageRevele?: string;
  derniere: boolean;
}

function reponseAttendue(def: EcranTSD): ReactNode {
  if (def.type === "choix") return <RenduFragments fragments={def.options[def.bonne]!} />;
  if (def.type === "cases") return <RenduFragments fragments={def.bonnes.flatMap((b, i) => [...(i > 0 ? [{ type: "texte" as const, valeur: " ; " }] : []), ...def.options[b]!])} />;
  return <RenduFragments fragments={def.reponse} />;
}

function Figure({ svg }: { svg: string }) {
  // Largeur fixe du SVG papier → pleine largeur disponible à l'écran (jamais de défilement horizontal).
  const adapte = svg.replace(/<svg([^>]*?) width="(\d+)" height="(\d+)"/, '<svg$1 width="100%" style="max-width:$2px;height:auto;display:block;margin:0 auto"');
  return <div className="figure-transfert-second-degre" style={{ margin: "10px auto 4px", maxWidth: 420 }} dangerouslySetInnerHTML={{ __html: adapte }} />;
}

export function AppTransfertSecondDegre<E>(props: PropsAppTransfert<E>) {
  const { titre, sousTitre, catalogue, generer, construireAvecVariante } = props;
  const [etat, setEtat] = useState<EtatTransfert<E>>(() => {
    const code = lireCodeDepuisUrl();
    return demarrer(code ? genererAvecCode(code, catalogue, generer, construireAvecVariante) : tirerSansCasParticulier(props.casParticulier, generer));
  });
  const [enAttente, setEnAttente] = useState<TransitionEnAttente | null>(null);
  const [historique, setHistorique] = useState<EcranClos[]>([]);
  const [ficheOuverteIndex, setFicheOuverteIndex] = useState<number | null>(null);
  const [generation, setGeneration] = useState(0);
  const [statuts, setStatuts] = useState<StatutChamp[] | null>(null);
  const [illisible, setIllisible] = useState(false);
  /** Écriture juste mais pas dans la forme demandée (gen126) : message, aucune tentative comptée. */
  const [messageForme, setMessageForme] = useState<string | null>(null);

  const e = etat.exercice;
  const tous = props.ecrans(e);
  const ecran = etat.ecran;
  const def = tous[ecran]!;

  function recommencer(exercice: E) {
    setEtat(demarrer(exercice));
    setEnAttente(null);
    setHistorique([]);
    setFicheOuverteIndex(null);
    setStatuts(null);
    setIllisible(false);
    setMessageForme(null);
    setGeneration((g) => g + 1);
  }

  function conclure(correct: boolean, votreReponse: ReactNode, optionChoisie?: number) {
    const resultat = soumettre(etat, def, correct);
    setIllisible(false);
    setMessageForme(null);
    if (!resultat.clos) {
      setEtat(resultat.etat);
      return;
    }
    const attendue = reponseAttendue(def);
    setHistorique((h) => [...h, ecranClos(def.titre, votreReponse, resultat.revele, etat.niveauAide > 0, attendue, corrigeDetailleEcranCourant())]);
    setEtat(resultat.etat);
    setEnAttente({
      revele: resultat.revele,
      reponseAttendue: attendue,
      messageRevele:
        def.type === "choix" ? ((optionChoisie !== undefined ? (def.explications?.[optionChoisie] ?? def.messagesOptions?.[optionChoisie]) : undefined) ?? def.messageFaux) : def.type === "cases" ? def.messageFaux : undefined,
      derniere: ecran >= tous.length - 1,
    });
  }

  function passerEcranSuivant() {
    if (!enAttente) return;
    if (enAttente.derniere) {
      recommencer(tirerSansCasParticulier(props.casParticulier, generer));
      return;
    }
    setEtat(ecranSuivant(etat));
    setStatuts(null);
    setIllisible(false);
    setMessageForme(null);
    setEnAttente(null);
  }

  if (props.idDebug && (import.meta.env.DEV || new URLSearchParams(window.location.search).get("dev") === "1")) {
    (window as unknown as Record<string, unknown>)[props.idDebug] = { exercice: e, ecran };
  }

  // Corrigé de l'étape ; quand il est révélé et porte déjà sa figure, `figureApres` n'est pas répétée.
  const corrigeEtape = lignesDeLEtape(props.correction(e), lettreEtape(ecran));

  /** Corrigé détaillé « comme au tableau » de l'écran en cours — UNE seule source pour la validation
   * (après la réponse) et pour l'entrée d'historique de l'étape (fiche de sa puce). */
  function corrigeDetailleEcranCourant() {
    return <CorrigeDetailleEcran etapes={corrigeEtape} />;
  }

  const validation: ValidationEtapeProps | null = enAttente
    ? {
        revele: enAttente.revele,
        reponseAttendue: enAttente.reponseAttendue,
        labelSuivant: enAttente.derniere ? "Nouvel exercice" : "Écran suivant",
        onSuivant: passerEcranSuivant,
        // Message qui contient des formules « $…$ » (gen130) : rendu en KaTeX ; texte brut inchangé.
        messageRevele: enAttente.messageRevele?.includes("$") ? (
          <span>
            <RenduFragments fragments={messageFragments(enAttente.messageRevele)} />
          </span>
        ) : (
          enAttente.messageRevele
        ),
        corrigeDetaille: corrigeDetailleEcranCourant(),
      }
    : null;

  const communs = { niveauAide: etat.niveauAide, onActiverAide: () => setEtat(activerAide(etat, def.aides.length)), validation, aides: def.aides, consigne: def.consigne };

  function segmentsPuces(): EtatPuceProgression[] {
    const segments = segmentsDepuisHistorique(historique, tous.length, !enAttente);
    const n = props.nombrePuces?.(e) ?? 0;
    const fini = !!enAttente && ecran >= tous.length - 1;
    for (let i = segments.length; i < n; i++) segments.push(fini ? "sans-objet" : "a-venir");
    return segments;
  }

  function ecranCourant(): ReactNode {
    if (def.type === "choix") {
      return <EtapeChoixTransformation {...communs} options={def.options} bonne={def.bonne} onValider={(i) => conclure(i === def.bonne, <RenduFragments fragments={def.options[i]!} />, i)} />;
    }
    if (def.type === "cases") {
      return (
        <EtapeCasesTransfert
          {...communs}
          options={def.options}
          bonnes={def.bonnes}
          onValider={(coches) => {
            const juste = coches.length === def.bonnes.length && coches.every((c) => def.bonnes.includes(c));
            conclure(juste, <RenduFragments fragments={coches.flatMap((c, i) => [...(i > 0 ? [{ type: "texte" as const, valeur: " ; " }] : []), ...def.options[c]!])} />);
          }}
        />
      );
    }
    return (
      <EtapeChampsTransfert
        {...communs}
        champs={def.champs}
        tentativesUtilisees={etat.tentativesUtilisees}
        tentativesMax={tentativesMax(def)}
        statuts={statuts}
        illisible={illisible}
        messageForme={messageForme}
        onValider={(saisies) => {
          const diagnostic = diagnostiquerChamps(saisies, def.champs);
          if (diagnostic.some((s) => s.etat === "parse_error")) {
            setIllisible(true);
            setMessageForme(null);
            return;
          }
          const forme = diagnostic.find((s) => s.etat === "forme");
          if (forme) {
            setIllisible(false);
            setMessageForme(forme.message ?? "Ton expression est juste, mais pas dans la forme demandée.");
            return;
          }
          setStatuts(diagnostic);
          conclure(
            diagnostic.every((s) => s.etat === "correct"),
            <span>
              {def.champs.map((c, i) => (
                <span key={c.id} style={{ marginRight: 14, display: "inline-block" }}>
                  <RenduFragments fragments={c.libelle} /> {saisieAffichee(saisies[i]!, c)}
                  {c.unite && c.type !== "ensemble" ? ` ${c.unite}` : ""}
                </span>
              ))}
            </span>,
          );
        }}
      />
    );
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <p className="app-eyebrow">4e — Entraînement</p>
        <h1 className="app-title">{titre}</h1>
        <p className="app-subtitle">{sousTitre}</p>
        <SelecteurVarianteDev options={catalogue} onGenerer={(id) => recommencer(tirerSansCasParticulier(props.casParticulier, () => construireAvecVariante(id), id))} />
      </header>

      <main className="card">
        <ProgressionPuces segments={segmentsPuces()} onSegmentClick={(index) => setFicheOuverteIndex(index)} />

        <div className="card-body">
          <EnTeteExercice consigneGenerale={props.consigneGenerale(e)} blocDonnees={props.blocDonnees(e)} />
          {def.figure && <Figure svg={def.figure} />}
          <Fragment key={`${generation}-${ecran}`}>{ecranCourant()}</Fragment>
          {enAttente && def.figureApres && !(enAttente.revele && corrigeEtape.some((x) => x.figureHtml && x.type !== "piege")) && <Figure svg={def.figureApres} />}
        </div>
      </main>

      {ficheOuverteIndex !== null && historique[ficheOuverteIndex] && (
        <FicheReponseEcran entree={historique[ficheOuverteIndex].entree} onFermer={() => setFicheOuverteIndex(null)} />
      )}
    </div>
  );
}
