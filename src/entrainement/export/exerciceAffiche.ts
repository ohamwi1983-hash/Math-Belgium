import type { CodeExerciceDecode } from "./codeExercice";

/**
 * « Même exercice » en passant de « Pas à pas » à « Énoncé complet » et retour (demande du professeur du 18/12/2026 :
 * basculer l'interrupteur ne doit plus tirer un nouvel exercice) — module LÉGER (dans le paquet de chaque générateur :
 * ni adaptateur, ni React).
 *
 * 1. **Exercice affiché** : chaque instance tirée SOUS UNE GRAINE sur la page d'un générateur est notée ici — tirage neuf
 *    (`casParticulierFacultatif.ts::tirerSansCasParticulier`, toujours sous `avecGraine(tirerGraine(), …)`), rejeu d'un code
 *    (`codeExercice.ts::genererAvecCode` : `?code=` d'une feuille, ou reprise ci-dessous). On garde la graine, la variante et
 *    une EMPREINTE de l'instance (`signatureInstance`). La dernière notée est celle que montre la page.
 * 2. **Reprise** : en changeant de mode, la page (`EntrainementPage`) passe l'exercice affiché au mode suivant, pour le TOUR
 *    qui commence (appli remontée). « Pas à pas » le rejoue par `lireCodeDepuisUrl()` (le même chemin que le QR d'une feuille,
 *    sans `?code=` dans l'adresse) ; « Énoncé complet » par `genererAvecCode` de l'adaptateur.
 * 3. **Jamais un exercice faux** : l'instance rejouée doit avoir la MÊME empreinte que celle qui était affichée (fonction de
 *    génération de l'appli et de l'adaptateur différentes, variante inconnue de l'autre catalogue… → reprise refusée : nouvel
 *    exercice, le comportement d'avant). Un bouton qui relance (« Nouvel exercice »…) ou le choix du type d'exercice oublie
 *    l'exercice noté AVANT que l'appli ne tire : un tirage qui ne passerait pas par une graine ne laisse jamais un exercice
 *    périmé derrière lui.
 *
 * Règle d'or intacte : une graine donne toujours la même instance (rien n'est filtré au rejeu) ; les tirages neufs gardent
 * le filtre des cas particuliers facultatifs.
 */

export interface ExerciceAffiche {
  /** Générateur de la page au moment du tirage (`/entrainement/<chantier>/<id>`). */
  generateur: string;
  /** Tour de la page (« générateur|tour ») au moment du tirage : un exercice d'un tour précédent n'est jamais repris. */
  tour: string;
  graine: number;
  /** Variante forcée (id du catalogue), `null` : tirage libre. */
  varianteId: string | null;
  /** Indice de la variante dans le catalogue de l'ADAPTATEUR quand il est connu (rejeu d'un code, « Énoncé complet »). */
  varianteIndex?: number | null;
  /** Empreinte de l'instance (`signatureInstance`), `null` si elle n'a pas pu être calculée. */
  signature: string | null;
  /** L'instance elle-même (« Énoncé complet » peut la montrer telle quelle quand son rejeu par l'adaptateur diffère :
   * voir `formeInstance`). */
  instance?: unknown;
}

/** Générateur de la page courante, ou `null` hors de la page d'un générateur. */
export function generateurDeLaPage(): string | null {
  if (typeof location === "undefined") return null;
  const m = /\/entrainement\/[^/]+\/([^/?#]+)/.exec(location.pathname);
  return m ? decodeURIComponent(m[1]) : null;
}

/**
 * Empreinte d'une instance : sérialisation stable (fonctions par leur source, nombres non finis, `Map` / `Set`, références
 * déjà vues). Deux tirages de la MÊME fonction sous la MÊME graine ont la même empreinte ; deux instances différentes,
 * jamais (au texte des fonctions près). `null` : instance illisible (on ne reprend alors jamais).
 */
export function signatureInstance(x: unknown): string | null {
  const vus = new WeakSet<object>();
  try {
    const s = JSON.stringify(x, function (_cle, v: unknown) {
      if (typeof v === "function") return `ƒ${String(v)}`;
      if (typeof v === "number" && !Number.isFinite(v)) return `#${String(v)}`;
      if (typeof v === "bigint") return `n${String(v)}`;
      if (v === undefined) return "∅";
      if (v instanceof Map) return ["Map", [...v.entries()]];
      if (v instanceof Set) return ["Set", [...v.values()]];
      if (typeof v === "object" && v !== null) {
        if (vus.has(v)) return "↺";
        vus.add(v);
      }
      return v;
    });
    return typeof s === "string" ? s : null;
  } catch {
    return null;
  }
}

/**
 * FORME d'une instance : sa structure seule (clés, types, formes des éléments des tableaux), sans aucune valeur. Sert à
 * « Énoncé complet » quand l'appli tire ses exercices neufs avec une AUTRE fonction que son adaptateur (tirage libre qui
 * mêle une famille ajoutée, 5gen21 « position »…) : le rejeu de la graine par l'adaptateur ne redonne pas l'exercice, mais
 * l'instance des écrans peut être montrée TELLE QUELLE si sa forme est exactement celle d'une instance que l'adaptateur
 * produit (sinon ce n'est pas un objet qu'il sait lire : nouvel exercice, comme avant).
 */
export function formeInstance(x: unknown, vus: WeakSet<object> = new WeakSet()): string {
  if (x === null) return "n";
  if (Array.isArray(x)) {
    if (vus.has(x)) return "↺";
    vus.add(x);
    return `[${[...new Set(x.map((e) => formeInstance(e, vus)))].sort().join("|")}]`;
  }
  if (x instanceof Map) return `M${formeInstance([...x.entries()], vus)}`;
  if (x instanceof Set) return `S${formeInstance([...x.values()], vus)}`;
  if (typeof x === "object") {
    if (vus.has(x)) return "↺";
    vus.add(x);
    // Clé à `undefined` = clé absente (champ facultatif).
    return `{${Object.keys(x as object)
      .filter((k) => (x as Record<string, unknown>)[k] !== undefined)
      .sort()
      .map((k) => `${k}:${formeInstance((x as Record<string, unknown>)[k], vus)}`)
      .join(",")}}`;
  }
  return typeof x === "number" ? "#" : typeof x === "string" ? "s" : typeof x === "boolean" ? "b" : typeof x === "undefined" ? "u" : typeof x === "function" ? "f" : "?";
}

let affiche: ExerciceAffiche | null = null;
/** Tour affiché par la page (« générateur|tour »), posé par `marquerTour`. */
let tourActif = "";

/** Build de DÉVELOPPEMENT seulement (`<StrictMode>` de `main.tsx`) : une instance a déjà été notée pendant ce tour de
 * code synchrone. React appelle alors DEUX fois l'initialiseur de `useState` (et rend deux fois le composant) et garde le
 * PREMIER résultat : le second tirage, jeté, notait une autre graine — « Énoncé complet » reprenait cet exercice jeté et le
 * retour à « Pas à pas » en montrait un autre (constaté sur 5gen83 ⁄ 56gen66, en fait sur TOUS les générateurs du build de
 * test). La première note du tour est donc gardée. En production (pas de double appel) : rien ne change. */
let noteDuTour = false;

/** Note l'instance que la page va montrer (appelé par les tirages sous graine). Hors de la page d'un générateur : rien. */
export function noterExerciceAffiche(graine: number, varianteId: string | null, instance: unknown, varianteIndex?: number | null): void {
  const generateur = generateurDeLaPage();
  if (!generateur) return;
  if (import.meta.env?.DEV) {
    if (noteDuTour && affiche && affiche.generateur === generateur && affiche.tour === tourActif) return;
    noteDuTour = true;
    queueMicrotask(() => {
      noteDuTour = false;
    });
  }
  affiche = { generateur, tour: tourActif, graine, varianteId, varianteIndex, signature: signatureInstance(instance), instance };
  if (import.meta.env?.DEV && typeof window !== "undefined") (window as unknown as { __MB_EXERCICE_AFFICHE__?: unknown }).__MB_EXERCICE_AFFICHE__ = { ...affiche, signature: affiche.signature?.slice(0, 200) };
}

/** Exercice noté pour ce générateur PENDANT le tour affiché (appli remontée sans changer de mode — « Un autre exercice »
 * de la fin d'exercice — : l'exercice d'avant n'est plus celui qu'on voit), ou `null`. */
export function exerciceAffiche(generateur: string): ExerciceAffiche | null {
  return affiche && affiche.generateur === generateur && affiche.tour === tourActif ? affiche : null;
}

/** Précise l'indice de variante de l'exercice noté (« Énoncé complet » connaît le catalogue de l'adaptateur). */
export function preciserVarianteIndex(varianteIndex: number | null): void {
  if (affiche) affiche = { ...affiche, varianteIndex };
}

/** Un nouvel exercice va être tiré (bouton qui relance, choix du type) : l'exercice noté et la reprise du tour sont
 * oubliés. Le tirage qui suit, s'il passe par une graine, notera le nouveau. */
export function oublierExerciceAffiche(): void {
  affiche = null;
  noteDuTour = false;
  if (reprise) reprise = { ...reprise, oubliee: true };
}

/* ------------------------------------------------------------------------------------------------------ reprise */

interface Reprise {
  /** « générateur|tour » du tour qui commence (`EntrainementPage`, `data-tour`). */
  tour: string;
  exercice: ExerciceAffiche;
  /** Rejouée par le mode qui commence. */
  utilisee: boolean;
  oubliee: boolean;
  /** Le rejeu n'a pas redonné la même instance (empreinte différente). */
  ecart: boolean;
}

let reprise: Reprise | null = null;

/** Tour affiché par la page (« générateur|tour ») — posé par `EntrainementPage` à chaque rendu. */
export function marquerTour(tour: string): void {
  tourActif = tour;
}

/** Changement de mode : le tour `tour` qui commence reprendra `exercice` (ou rien). */
export function preparerReprise(tour: string, exercice: ExerciceAffiche | null): void {
  reprise = exercice ? { tour, exercice, utilisee: false, oubliee: false, ecart: false } : null;
}

/** Reprise valable pour le tour affiché (ni oubliée, ni d'un autre tour), sinon `null`. */
export function repriseDuTour(): ExerciceAffiche | null {
  return reprise && !reprise.oubliee && reprise.tour === tourActif ? reprise.exercice : null;
}

/** Le mode affiché a rejoué la reprise (le choix du type d'exercice ne doit alors pas tirer par-dessus). */
export function repriseUtilisee(): boolean {
  return !!reprise && reprise.utilisee && !reprise.oubliee && reprise.tour === tourActif;
}

/** Code de la reprise pour « Pas à pas » (`lireCodeDepuisUrl`) : seulement si l'indice de variante est connu (variante
 * libre, ou indice du catalogue de l'adaptateur = celui de l'appli, contrat du `?code=`). */
export function codeDeReprise(): CodeExerciceDecode | null {
  const r = repriseDuTour();
  if (!r || r.varianteIndex === undefined || (r.varianteId !== null && r.varianteIndex === null)) return null;
  return { graine: r.graine, varianteIndex: r.varianteIndex };
}

/** La reprise est rejouée par le mode affiché (le choix du type d'exercice ne tirera pas par-dessus). */
export function marquerRepriseUtilisee(): void {
  if (reprise) reprise = { ...reprise, utilisee: true };
}

/** « Énoncé complet » montre TELLE QUELLE l'instance des écrans (forme reconnue) : reprise utilisée, et l'exercice noté
 * pour ce tour reste celui des écrans (même graine, sans indice de catalogue) — au retour, l'appli le rejouera elle-même
 * (`repriseDeLAppli`). */
export function reprendreTelQuel(e: ExerciceAffiche): void {
  affiche = { ...e, tour: tourActif };
  if (reprise) reprise = { ...reprise, utilisee: true, ecart: false };
}

/** Reprise impossible pour le mode affiché (variante inconnue de son catalogue…) : nouvel exercice, comme avant. */
export function refuserReprise(): void {
  if (reprise) reprise = { ...reprise, utilisee: false, ecart: true };
}

/**
 * Reprise à rejouer par l'APPLI elle-même (« Énoncé complet » a montré telle quelle l'instance des écrans) : sa graine et
 * sa variante, si elle est active, pas encore rejouée, et sans indice de catalogue (sinon le `?code=` s'en charge). Lue par
 * `tirerSansCasParticulier` (même fonction, même graine → même instance, contrôlée par l'empreinte).
 */
export function repriseDeLAppli(cle: string | null): ExerciceAffiche | null {
  const r = repriseDuTour();
  if (!r || !reprise || reprise.utilisee || reprise.ecart || r.varianteIndex !== undefined || r.varianteId !== cle) return null;
  return r;
}

/** Variante de la reprise que l'appli doit encore rejouer elle-même (le choix du type d'exercice, réappliqué au montage, la
 * prend si elle est de ce type : l'exercice repris en sort, au lieu d'une autre variante du même type), sinon `null`. */
export function varianteEnAttente(): string | null {
  const r = repriseDuTour();
  return r && reprise && !reprise.utilisee && !reprise.ecart && r.varianteIndex === undefined ? r.varianteId : null;
}

/** Instance que l'appli doit encore rejouer elle-même (cas de `varianteEnAttente`), sinon `undefined`. Sert aux applis dont
 * un RÉGLAGE D'ÉCRAN entre dans l'instance montrée (`presenter` : « f′ donnée ⁄ à calculer » de 5gen28, 5gen29 et leurs
 * copies 5e (6h)) : au retour d'« Énoncé complet », l'appli reprend le réglage de l'exercice affiché au lieu de son réglage
 * par défaut — sinon l'instance rejouée n'a pas la même empreinte et l'exercice change. */
export function instanceEnAttente(): unknown {
  const r = repriseDuTour();
  return r && reprise && !reprise.utilisee && !reprise.ecart && r.varianteIndex === undefined ? r.instance : undefined;
}

/** Contrôle d'une reprise rejouée : l'instance obtenue a-t-elle l'empreinte de celle qui était affichée ? */
export function controlerReprise(instance: unknown): boolean {
  const attendu = reprise?.exercice.signature ?? null;
  const memeExercice = attendu !== null && signatureInstance(instance) === attendu;
  if (reprise) reprise = { ...reprise, utilisee: memeExercice, ecart: !memeExercice };
  if (import.meta.env?.DEV && typeof window !== "undefined") (window as unknown as { __MB_REPRISE__?: unknown }).__MB_REPRISE__ = { tour: reprise?.tour, memeExercice };
  return memeExercice;
}
