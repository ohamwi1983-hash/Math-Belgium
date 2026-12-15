// Copie 6e (4h) de `6e-6h/generateurs6e/probabilitesEnsembles/familleB.ts` (64gen57 ← 6gen30, « Probabilité », chantier GÉNÉRATEURS A du chapitre 5, 14/12/2026) — copiée pour que les deux années puissent diverger.
import type { DemandeEcran2FamilleB, EvenementFamilleB, ExerciceFamilleB, SousTypeFamilleB } from "./core/probabilitesEnsembles.types";

/**
 * Couche A (6e) — génération famille B ("Cartes, dés et indépendance") pour `6gen30`. Tous les
 * effectifs (`count`, `countAetB`) sont dénombrés par ÉNUMÉRATION COMPLÈTE de l'univers (52 cartes,
 * ou n² couples de dés) — jamais par une formule combinatoire recopiée à la main : aucun risque
 * d'erreur de dénombrement, l'univers entier tient en quelques dizaines d'éléments dans les deux
 * cas.
 */

function tirerEntier(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function tirerParmi<T>(candidats: readonly T[]): T {
  return candidats[Math.floor(Math.random() * candidats.length)];
}

// ============================================================================
// Sous-type "cartes" — jeu de 52 cartes.
// ============================================================================

type Suite = "coeur" | "carreau" | "trefle" | "pique";
const SUITES: readonly Suite[] = ["coeur", "carreau", "trefle", "pique"];
const LABEL_SUITE: Record<Suite, string> = { coeur: "cœur", carreau: "carreau", trefle: "trèfle", pique: "pique" };

interface Carte {
  rang: number; // 1..13 (1=as, 11=valet, 12=dame, 13=roi)
  suite: Suite;
}

function jeuDe52Cartes(): Carte[] {
  const cartes: Carte[] = [];
  for (const suite of SUITES) {
    for (let rang = 1; rang <= 13; rang++) cartes.push({ rang, suite });
  }
  return cartes;
}

interface DescripteurEvenement<T> {
  categorie: string;
  label: string;
  predicat: (item: T) => boolean;
  /** Comptage expliqué (corrigé détaillé). */
  explication?: string;
}

const NOM_RANG: Record<number, string> = { 1: "as", 11: "valet", 12: "dame", 13: "roi" };

/** Nom d'une carte en clair (« valet de cœur », « 7 de pique ») — corrigé détaillé. */
function nomCarte(c: Carte): string {
  return `${NOM_RANG[c.rang] ?? String(c.rang)} de ${LABEL_SUITE[c.suite]}`;
}

/** Couple de deux dés (« (2 ; 5) ») — corrigé détaillé. */
function nomJet(j: JetDes): string {
  return `(${j.d1} ; ${j.d2})`;
}

function catalogueCartes(): DescripteurEvenement<Carte>[] {
  const valeurAleatoire = tirerEntier(2, 10);
  const suiteAleatoire = tirerParmi(SUITES);
  return [
    { categorie: "couleur", label: "la carte est rouge (cœur ou carreau)", predicat: (c) => c.suite === "coeur" || c.suite === "carreau", explication: "13 cœurs et 13 carreaux" },
    { categorie: "couleur", label: "la carte est noire (trèfle ou pique)", predicat: (c) => c.suite === "trefle" || c.suite === "pique", explication: "13 trèfles et 13 piques" },
    { categorie: "rang", label: "la carte est une figure (valet, dame ou roi)", predicat: (c) => c.rang >= 11, explication: "3 figures dans chacune des 4 couleurs" },
    { categorie: "rang", label: "la carte est un as", predicat: (c) => c.rang === 1, explication: "un as dans chacune des 4 couleurs" },
    { categorie: "rang", label: `la carte porte la valeur ${valeurAleatoire}`, predicat: (c) => c.rang === valeurAleatoire, explication: `un ${valeurAleatoire} dans chacune des 4 couleurs` },
    { categorie: "suite", label: `la carte est un ${LABEL_SUITE[suiteAleatoire]}`, predicat: (c) => c.suite === suiteAleatoire, explication: `13 cartes par couleur` },
    // Audit 6e ch. 6 : avec les seuls événements ci-dessus, 4 paires sur 5 étaient indépendantes
    // (réponse quasi prévisible) ; ces deux-ci ne sont indépendantes que de quelques partenaires.
    { categorie: "paire", label: "la carte porte une valeur paire (2, 4, 6, 8 ou 10)", predicat: (c) => c.rang <= 10 && c.rang % 2 === 0, explication: "5 valeurs paires dans chacune des 4 couleurs" },
    { categorie: "figureRouge", label: "la carte est une figure rouge", predicat: (c) => c.rang >= 11 && (c.suite === "coeur" || c.suite === "carreau"), explication: "3 figures dans chacune des 2 couleurs rouges" },
  ];
}

// ============================================================================
// Sous-type "dés" — deux dés à n faces (n∈{4,6}).
// ============================================================================

interface JetDes {
  d1: number;
  d2: number;
}

function toutesLesPaires(facesParDe: number): JetDes[] {
  const paires: JetDes[] = [];
  for (let d1 = 1; d1 <= facesParDe; d1++) {
    for (let d2 = 1; d2 <= facesParDe; d2++) paires.push({ d1, d2 });
  }
  return paires;
}

function catalogueDes(facesParDe: number): DescripteurEvenement<JetDes>[] {
  const sommeCible = tirerEntier(3, 2 * facesParDe - 1); // évite les extrêmes 2/2n (effectif=1, peu instructif)
  const ecartCible = tirerEntier(0, facesParDe - 2);
  const valeurPremierDe = tirerEntier(1, facesParDe);
  return [
    { categorie: "somme", label: `la somme des deux dés vaut ${sommeCible}`, predicat: (j) => j.d1 + j.d2 === sommeCible },
    {
      categorie: "ecart",
      label: ecartCible === 0 ? "les deux dés affichent la même valeur" : `l'écart entre les deux dés vaut ${ecartCible}`,
      predicat: (j) => Math.abs(j.d1 - j.d2) === ecartCible,
      explication: ecartCible === 0 ? `${facesParDe} doubles` : `${facesParDe - ecartCible} couples où le premier dé dépasse le second de ${ecartCible}, autant dans l'autre sens`,
    },
    { categorie: "parite", label: "la somme des deux dés est paire", predicat: (j) => (j.d1 + j.d2) % 2 === 0, explication: `pour chacun des ${facesParDe} résultats du premier dé, ${facesParDe / 2} résultats du second de même parité` },
    // Audit 6e ch. 6 : sans événement portant sur UN dé, aucune paire tirée n'était jamais
    // indépendante (réponse « non indépendants » constante sur les dés). Un événement sur le premier
    // dé et un sur le second sont indépendants ; « premier dé = k » l'est aussi de « somme paire »,
    // de « dés égaux » et de « somme = n + 1 », mais pas des autres sommes/écarts.
    { categorie: "de1", label: `le premier dé affiche ${valeurPremierDe}`, predicat: (j) => j.d1 === valeurPremierDe, explication: `${facesParDe} résultats possibles pour le second dé` },
    { categorie: "de2", label: "le second dé affiche un nombre pair", predicat: (j) => j.d2 % 2 === 0, explication: `${facesParDe / 2} résultats pairs du second dé pour chacun des ${facesParDe} résultats du premier` },
  ];
}

/** Choisit 2 événements DISTINCTS dans `catalogue`, en évitant de coupler 2 événements de la MÊME
 * catégorie (ex. "rouge" ET "noire" — un couple parfaitement complémentaire, peu instructif pour un
 * exercice d'indépendance) — retirage borné (30 tentatives, catalogue toujours petit donc convergence
 * quasi immédiate). */
function choisirDeuxEvenements<T>(catalogue: readonly DescripteurEvenement<T>[]): [DescripteurEvenement<T>, DescripteurEvenement<T>] {
  for (let tentative = 0; tentative < 30; tentative++) {
    const i = tirerEntier(0, catalogue.length - 1);
    let j = tirerEntier(0, catalogue.length - 1);
    while (j === i) j = tirerEntier(0, catalogue.length - 1);
    const [a, b] = [catalogue[i], catalogue[j]];
    if (a.categorie !== b.categorie) return [a, b];
  }
  // Filet de sécurité théorique (catalogues réels ont toujours ≥2 catégories distinctes) : renvoie
  // les 2 premiers éléments de catégories différentes trouvés par balayage simple.
  for (let i = 0; i < catalogue.length; i++) {
    for (let j = 0; j < catalogue.length; j++) {
      if (i !== j && catalogue[i].categorie !== catalogue[j].categorie) return [catalogue[i], catalogue[j]];
    }
  }
  throw new Error("choisirDeuxEvenements : catalogue trop homogène");
}

const DEMANDES_ECRAN2_B: readonly DemandeEcran2FamilleB[] = ["intersection", "union"];

/** Construction déterministe (sous-type + demande écran 2 fixés) — utilisée par
 * `CATALOGUE_VARIANTES`/`construireAvecVarianteId`. */
export function construireFamilleB(sousType: SousTypeFamilleB, demandeEcran2: DemandeEcran2FamilleB): ExerciceFamilleB {
  if (sousType === "cartes") {
    const deck = jeuDe52Cartes();
    const [descA, descB] = choisirDeuxEvenements(catalogueCartes());
    const eventA: EvenementFamilleB = { label: descA.label, count: deck.filter(descA.predicat).length, issues: deck.filter(descA.predicat).map(nomCarte), explication: descA.explication };
    const eventB: EvenementFamilleB = { label: descB.label, count: deck.filter(descB.predicat).length, issues: deck.filter(descB.predicat).map(nomCarte), explication: descB.explication };
    const communes = deck.filter((c) => descA.predicat(c) && descB.predicat(c));
    return { famille: "B", sousType, denominateur: 52, eventA, eventB, countAetB: communes.length, issuesAetB: communes.map(nomCarte), demandeEcran2 };
  }
  const facesParDe = tirerParmi([4, 6] as const);
  const paires = toutesLesPaires(facesParDe);
  const [descA, descB] = choisirDeuxEvenements(catalogueDes(facesParDe));
  const eventA: EvenementFamilleB = { label: descA.label, count: paires.filter(descA.predicat).length, issues: paires.filter(descA.predicat).map(nomJet), explication: descA.explication };
  const eventB: EvenementFamilleB = { label: descB.label, count: paires.filter(descB.predicat).length, issues: paires.filter(descB.predicat).map(nomJet), explication: descB.explication };
  const communes = paires.filter((j) => descA.predicat(j) && descB.predicat(j));
  return { famille: "B", sousType, facesParDe, denominateur: facesParDe * facesParDe, eventA, eventB, countAetB: communes.length, issuesAetB: communes.map(nomJet), demandeEcran2 };
}

const SOUS_TYPES_B: readonly SousTypeFamilleB[] = ["cartes", "des"];

/** Tirage ÉQUIPROBABLE du sous-type (cartes/dés) et de la demande écran 2. Retire (bornée à 20
 * tentatives) tant que `eventB.count===0` — ne devrait normalement jamais se produire (tous les
 * descripteurs de `catalogueCartes`/`catalogueDes` ont un effectif ≥1 par construction), filet de
 * sécurité pour garder P(A|B) toujours définie. */
export function genererFamilleB(): ExerciceFamilleB {
  for (let tentative = 0; tentative < 20; tentative++) {
    const exercice = construireFamilleB(tirerParmi(SOUS_TYPES_B), tirerParmi(DEMANDES_ECRAN2_B));
    if (exercice.eventB.count > 0) return exercice;
  }
  throw new Error("genererFamilleB : impossible d'obtenir un événement B non vide après 20 tentatives");
}
