/* Contrôle de la banque vrai/faux 56gen176 (GÉNÉRATEURS B, « Géométrie analytique de l'espace », 14/12/2026) : nombre
 * d'affirmations et équilibre vrai / faux par thème, KaTeX strict de chaque formule `$…$` (énoncé et justification), aucun
 * « $ » orphelin, aucun « ** », aucune notation clavier (« ^ », « sqrt », « * ») hors formule, aucun doublon d'énoncé.
 * Usage : run.sh B-quiz.ts */
import katex from "katex";
import { BANQUE_QUIZ_ANALYTIQUE_ESPACE } from "@src/entrainement/5e-6h/generateurs56/quizAnalytiqueEspace/banque";

let defauts = 0;
const vus = new Set<string>();
const signaler = (m: string) => {
  defauts++;
  console.log("! " + m);
};
function formules(theme: string, texte: string) {
  const morceaux = texte.split("$");
  if (morceaux.length % 2 === 0) signaler(`${theme} : « $ » orphelin — ${texte}`);
  morceaux.forEach((m, i) => {
    if (i % 2 === 1) {
      try {
        katex.renderToString(m, { throwOnError: true, strict: "error" });
      } catch (err) {
        signaler(`${theme} : KaTeX ${String(err).slice(0, 120)} — ${m}`);
      }
    } else {
      if (/\*\*|\^|sqrt|\*/.test(m)) signaler(`${theme} : notation clavier hors formule — ${m}`);
    }
  });
}
let total = 0;
const bilan: Record<string, string> = {};
for (const [theme, questions] of Object.entries(BANQUE_QUIZ_ANALYTIQUE_ESPACE)) {
  const vraies = questions.filter((q) => q.reponse).length;
  bilan[theme] = `${questions.length} (${vraies} vraies, ${questions.length - vraies} fausses)`;
  if (Math.abs(2 * vraies - questions.length) > 2) signaler(`${theme} : déséquilibre ${bilan[theme]}`);
  for (const q of questions) {
    total++;
    if (vus.has(q.enonce)) signaler(`${theme} : doublon — ${q.enonce}`);
    vus.add(q.enonce);
    formules(theme, q.enonce);
    formules(theme, q.justification);
  }
}
console.log(JSON.stringify(bilan));
console.log(`${total} affirmations, ${defauts} défaut(s)`);
process.exit(defauts ? 1 : 0);
