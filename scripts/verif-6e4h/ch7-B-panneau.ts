/* Branchement du chapitre « Variables aléatoires et lois de probabilités » de la 6e (4h) dans le panneau des évaluations
 * (chantier GÉNÉRATEURS B du chapitre 7, 15/12/2026) : 6e + 4H → `6e-4h`, chapitre « lois-probabilite » fonctionnel en 6e (4h),
 * le chapitre 6e (6h) `variables-aleatoires` intact, générateurs 64gen90–96 et thèmes vrai ⁄ faux 64gen97 par section,
 * adaptateurs au registre, banque vrai ⁄ faux locale chargée, compétences. Le chapitre lui-même (sections, carte du
 * panneau) vient du chantier COURS : à revoir dans le panneau une fois les branches réunies.
 * Usage : scratchpad/6e4h/ch7/generateurs-B/run.sh scripts/verif-6e4h/ch7-B-panneau.ts */
import { resoudreLevelSlug, resoudreNiveauHeures, estChapitreFonctionnel, generateursPourSection, themesPourSection, GENERATEURS_EVALUATION_PILOTE, QUIZ_THEMES_EVALUATION_PILOTE } from "@src/lib/evaluationPayload";
import { EVALUATION_ADAPTER_REGISTRY } from "@src/lib/evaluationAdapterRegistry";
import { chapitreAUneBanqueVraiFauxLocale, chargerThemeVraiFaux } from "@src/lib/banquesVraiFaux";
import { competencesGenerateur } from "@src/lib/competencesGenerateur";
import { readFileSync } from "node:fs";
// Registre d'entraînement lu en TEXTE (l'importer tirerait toutes les applis).
const REG = readFileSync("src/entrainement/registry.ts", "utf8");

const SLUG = "lois-probabilite";
const SLUG6H = "variables-aleatoires";
let ok = 0;
const ko: string[] = [];
const v = (c: unknown, m: string) => (c ? ok++ : ko.push(m));
v(resoudreLevelSlug("6e" as never, "4H") === "6e-4h", "6e + 4H → 6e-4h");
v(JSON.stringify(resoudreNiveauHeures("6e-4h")) === JSON.stringify({ niveau: "6e", heures: "4H" }), "6e-4h → 6e, 4H");
v(estChapitreFonctionnel("6e-4h", SLUG), "chapitre fonctionnel en 6e (4h)");
v(estChapitreFonctionnel("6e-6h", SLUG6H), "chapitre 6e (6h) toujours fonctionnel");
v(!estChapitreFonctionnel("6e-6h", SLUG), "slug 4h absent de la 6e (6h)");
v(REG.includes("'6e-4h': '6e (4h)'"), "LEVEL_LABELS");
const mes = GENERATEURS_EVALUATION_PILOTE.filter((g) => /^64gen(9[0-6])$/.test(g.generatorId));
v(mes.length === 7, `7 générateurs au panneau (${mes.length})`);
for (const g of mes) {
  v(g.chapitreSlug === SLUG, `${g.generatorId} chapitre`);
  v(generateursPourSection(SLUG, g.sectionId).some((x) => x.generatorId === g.generatorId), `${g.generatorId} dans sa section ${g.sectionId}`);
  v(EVALUATION_ADAPTER_REGISTRY[g.generatorId], `${g.generatorId} adaptateur`);
  v(new RegExp(`'${g.generatorId}': entree\\(CH_64_LOIS_PROBABILITE, \\(\\) => import\\('./6e-4h/App${g.generatorId}'\\)`).test(REG), `${g.generatorId} registre d'entraînement`);
  v(competencesGenerateur(g.generatorId).length === 1, `${g.generatorId} compétence`);
}
v(REG.includes("'64gen97': entree(CH_64_LOIS_PROBABILITE"), "64gen97 registre");
v(REG.includes(`export const CH_64_LOIS_PROBABILITE: ChapitreInfo = { chantier: '6e-4h', chapitreSlug: 'lois-probabilite', chapitreTitle: 'Variables aléatoires et lois de probabilités' }`), "constante CH_64_LOIS_PROBABILITE à l'identique du brief");
const themes = QUIZ_THEMES_EVALUATION_PILOTE.filter((t) => t.chapitreSlug === SLUG && !t.quizChapitre);
const themes6h = QUIZ_THEMES_EVALUATION_PILOTE.filter((t) => t.chapitreSlug === SLUG6H && t.quizChapitre === 8);
v(themes6h.length === 6, `6e (6h) : 6 thèmes inchangés (${themes6h.length})`);
for (const t of themes6h) v(((await chargerThemeVraiFaux(SLUG6H, t.quizTheme)) ?? []).length === 35, `banque 6h ${t.quizTheme}`);
const s6h = new Set(GENERATEURS_EVALUATION_PILOTE.filter((g) => /^6gen/.test(g.generatorId) && g.chapitreSlug === SLUG6H).map((g) => g.sectionId));
v(!GENERATEURS_EVALUATION_PILOTE.some((g) => /^6gen/.test(g.generatorId) && g.chapitreSlug === SLUG), "aucun 6gen sous lois-probabilite");
for (const g of GENERATEURS_EVALUATION_PILOTE.filter((x) => /^64gen/.test(x.generatorId) && x.chapitreSlug === SLUG)) v(!s6h.has(g.sectionId), `${g.generatorId} : section ${g.sectionId} distincte des sections 6h`);
v(themes.length === 12, `12 lignes thème ⁄ section vrai/faux (${themes.length})`);
v(new Set(themes.map((t) => t.quizTheme)).size === 12, "les 12 thèmes du quiz au panneau");
v(chapitreAUneBanqueVraiFauxLocale(SLUG), "banque vrai/faux locale");
for (const t of themes) {
  v(themesPourSection(SLUG, t.sectionId).some((x) => x.quizTheme === t.quizTheme), `thème ${t.quizTheme} dans ${t.sectionId}`);
  v(((await chargerThemeVraiFaux(SLUG, t.quizTheme)) ?? []).length > 0, `banque ${t.quizTheme}`);
}
console.log(`${ok} vérifications, ${ko.length} échec(s)`);
for (const k of ko) console.log(" - " + k);
