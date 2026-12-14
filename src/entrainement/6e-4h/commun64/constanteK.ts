/**
 * Constante d'intégration du manuel et du cours 6e (4h) : **k**, jamais C (décision du professeur, 14/12/2026). Les
 * textes écrits dans les copies 6e (4h) l'écrivent directement en k ; ceux REPRIS tels quels d'un module 6e (6h)
 * partagé (`6e-6h/ui6e/formatCalculPrimitives.ts` : exemples « ex : … + C » des champs, rappel « La constante +C est
 * facultative », réponses attendues « F(x) = … + C ») passent par `constanteK` avant d'être montrés en 6e (4h) — la
 * 6e (6h) garde son C.
 *
 * Seule réécriture : « + C » (signe plus, puis la lettre C seule) devient « + k ». Le C d'un autre sens n'est jamais
 * touché : coût total C(q), famille « C — … », « C' ».
 */

const PLUS_C = /\+(\s*)C(?![A-Za-z0-9_(′'\]])/g;

export function constanteK(s: string): string {
  return s.replace(PLUS_C, "+$1k");
}

/** Même réécriture sur toutes les chaînes d'une valeur (fragments, champ `{ label, placeholder }`, aide
 * `{ texte, latex }`, liste de lignes LaTeX…). Rend une copie ; `null` ⁄ `undefined` passent tels quels. */
export function constanteKProfond<T>(x: T): T {
  if (typeof x === "string") return constanteK(x) as T;
  if (Array.isArray(x)) return x.map((y) => constanteKProfond(y)) as T;
  if (x && typeof x === "object") return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, constanteKProfond(v)])) as T;
  return x;
}
