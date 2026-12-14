/**
 * Copies 6e (4h) qui réunissent DEUX générateurs 6e (6h) (64gen9, 64gen10, 64gen14) : les instances du second côté
 * portent une marque `cote64: "B"` (ajoutée par leur `index.ts` copié, à la construction), pour que l'appli mixte et
 * l'adaptateur papier mixte sachent quel côté rend l'exercice. Champ en plus, ignoré par tout le code copié.
 */
export function marquerB<T extends object>(x: T): T {
  return { ...x, cote64: "B" } as T;
}

export function estMarqueB(x: unknown): boolean {
  return typeof x === "object" && x !== null && (x as { cote64?: string }).cote64 === "B";
}
