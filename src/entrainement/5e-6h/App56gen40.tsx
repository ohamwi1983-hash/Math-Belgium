// Copie 5e (6h) de `5e-4h/App5gen50.tsx` (56gen40 ← 5gen50, chantier D2 du 02/12/2026) — copiée pour que les deux années puissent diverger.
import type { ReactNode } from "react";
import type { ExerciceDetectiveTrig, IdDescriptionTrig } from "./generateurs56/detectiveTrig/core/detectiveTrig.types";
import { CATALOGUE_VARIANTES, construireAvecVariante, genererExerciceDetectiveTrig } from "./generateurs56/detectiveTrig";
import { correctionDetailleeDetectiveTrig } from "./generateurs56/detectiveTrig/corrigeDetaille";
import { genererAvecCode, lireCodeDepuisUrl } from "../export/codeExercice";
import { sansCasParticulier, tirerSansCasParticulier } from "../export/casParticulierFacultatif";
import { descriptionCorrecte, indiceLigneFausse, nombreLignes } from "./generateurs56/detectiveTrig/moteur/modeleDetectiveTrig";
import { diagnostiquerCorrection, verifierDescription, verifierLigne } from "./generateurs56/detectiveTrig/moteur/verificationDetectiveTrig";
import { TENTATIVES_CHAMP, TENTATIVES_CHOIX } from "../5e-4h/moteur5e/sessionEcransTrig";
import { CONSIGNE_GENERALE, TITRES_ECRANS, aideSaisie, aidesEcran, consignesEcrans, descriptionFragments, enonceExercice, lignesCopie, prefixeChamp, reponseFragments } from "./generateurs56/detectiveTrig/ui/formatDetectiveTrig";
import { CoqueTrig56 } from "./generateurs56/detectiveTrig/composants/CoqueTrig56";
import { estSupport56, suffixeSupport56 } from "./generateurs56/detectiveTrig/moteur/supports56";
import { EtapeChampsTrig5e, SaisieTrig } from "../5e-4h/components5e/EtapesTrig5e";
import { RenduFragments } from "../4e/components/RenduFragments";
import { CopieEleve, EtapeDescriptionErreur, EtapeLigneFausse } from "../4e/components/EtapesDetectiveErreurs";

/**
 * 56gen40 — « Détective d'erreurs : trigonométrie » (5e (6h), copie enrichie de 5gen50, point `modeliser`, processus 3
 * TRANSFÉRER), même mécanique que 5gen49 / 6gen88 / gen81. La résolution d'un exercice du chapitre par
 * un élève fictif (4 ou 5 lignes) contient UNE ligne fausse ; la suite en découle. Trois écrans :
 * 1. quelle ligne est fausse ? (choix fermé, une tentative) ;
 * 2. quelle est l'erreur ? (4 descriptions, une tentative) ;
 * 3. le résultat final corrigé (champ libre, 3 tentatives ; aire exacte, abscisse d'un maximum à une
 *    période près, ou toutes les solutions de [0 ; 2π[).
 * Aucun point affiché. `?code=` (QR code d'une feuille) : première instance tirée avec les MÊMES
 * fonctions que l'adaptateur.
 */

function exerciceInitial(): ExerciceDetectiveTrig {
  const code = lireCodeDepuisUrl();
  if (!code) return tirerSansCasParticulier(undefined, genererExerciceDetectiveTrig);
  return genererAvecCode(code, CATALOGUE_VARIANTES, genererExerciceDetectiveTrig, construireAvecVariante);
}

function paragraphe(fragments: Parameters<typeof RenduFragments>[0]["fragments"]): ReactNode {
  return (
    <p style={{ margin: 0 }}>
      <RenduFragments fragments={fragments} />
    </p>
  );
}

export function App56gen40() {
  return (
    <CoqueTrig56<ExerciceDetectiveTrig>
      titre="Détective d'erreurs : trigonométrie"
      sousTitre="Fonctions trigonométriques"
      idDebug="__debug56gen40"
      catalogue={CATALOGUE_VARIANTES.filter((v) => !v.retiree)}
      exerciceInitial={exerciceInitial}
      genererLibre={sansCasParticulier(undefined, genererExerciceDetectiveTrig)}
      genererVariante={(id: string) => tirerSansCasParticulier(undefined, () => construireAvecVariante(id as Parameters<typeof construireAvecVariante>[0]), id)}
      nombreEcrans={() => 3}
      titreEcran={(_, i) => TITRES_ECRANS[i]!}
      tentativesMax={(_, i) => (i === 2 ? TENTATIVES_CHAMP : TENTATIVES_CHOIX)}
      reponseAttendue={(e, i) => (i === 0 ? <p style={{ margin: 0 }}>{`Ligne ${indiceLigneFausse(e) + 1}`}</p> : paragraphe(i === 1 ? descriptionFragments(descriptionCorrecte(e), e) : reponseFragments(e)))}
      messageRevele={(_, i) => (i === 0 ? "Ce n'était pas la ligne fausse." : "Ce n'était pas la bonne explication.")}
      corrige={correctionDetailleeDetectiveTrig}
      consigneGenerale={() => CONSIGNE_GENERALE}
      blocDonnees={(e, ecran) => (
        <>
          <p style={{ margin: "6px 0" }}>
            <RenduFragments fragments={enonceExercice(e)} />
          </p>
          <CopieEleve lignes={lignesCopie(e)} ligneSignalee={ecran >= 1 ? indiceLigneFausse(e) : null} />
        </>
      )}
      rendreEcran={({ e, ecran, niveauAide, onActiverAide, conclure, validation, tentativesUtilisees, tentativesMax }) => {
        const consigne = <RenduFragments fragments={consignesEcrans(e)[ecran]!} />;
        const aides = { aides: aidesEcran(e, ecran), niveauAide, onActiverAide, validation };
        if (ecran === 0)
          return (
            <EtapeLigneFausse
              {...aides}
              consigne={consigne}
              nombreLignes={nombreLignes(e)}
              attendue={indiceLigneFausse(e)}
              onValider={(i) => conclure(verifierLigne(e, i), <p style={{ margin: 0 }}>{`Ligne ${i + 1}`}</p>)}
            />
          );
        if (ecran === 1)
          return (
            <EtapeDescriptionErreur<IdDescriptionTrig>
              {...aides}
              consigne={consigne}
              options={e.options.map((id) => ({ id, fragments: descriptionFragments(id, e) }))}
              attendue={descriptionCorrecte(e)}
              onValider={(id) => conclure(verifierDescription(e, id), paragraphe(descriptionFragments(id, e)))}
            />
          );
        return (
          <EtapeChampsTrig5e
            consigne={consignesEcrans(e)[2]!}
            champs={[{ prefixe: prefixeChamp(e), suffixe: e.variante === "secteur" ? "cm²" : estSupport56(e) ? suffixeSupport56(e) : undefined, nom: "Résultat final corrigé" }]}
            liste={e.variante === "equation" || e.variante === "produit" || e.variante === "tangente" ? { ajouter: "+ Ajouter une solution", prefixe: (i, n) => (n === 1 ? "x =" : `x_{${i + 1}} =`) } : undefined}
            aideSaisie={aideSaisie(e)}
            aides={aidesEcran(e, 2)}
            niveauAide={niveauAide}
            onActiverAide={onActiverAide}
            tentativesUtilisees={tentativesUtilisees}
            tentativesMax={tentativesMax}
            diagnostiquer={(v) => diagnostiquerCorrection(e, v[0]!)}
            onValider={(correct, v) => conclure(correct, <p style={{ margin: 0 }}><SaisieTrig texte={v[0]!} /></p>)}
            validation={validation}
            idChamp="detective-trig-champ"
          />
        );
      }}
    />
  );
}
