import type { ExerciceNiveau2Cubique } from "../../core/caracteristiquesAlgebriques.types";
import { randomInt, randomIntNonNul } from "./aleatoire";
import { FORMES_P3, M_FORME4_MAX, construireP3, resultatP3Lisible } from "./construireP3";

/**
 * Niveau 2, famille `cube` — `f(x) = (ax+b)³ + (cx+d)`. Résoudre les zéros revient à résoudre
 * `P3 := (ax+b)³ + (cx+d) = 0` — miroir exact de `racine_cubique` (voir sa section dédiée), rôles
 * de `P1` et `k` inversés : ici c'est `P1=(ax+b)` qui est élevé au cube (`(p,q)=(a,b)`, choisi
 * librement, `a≠0` toujours garanti), et `k=(cx+d)` qui se déduit (`(u,v)=(c,d)`) — mêmes formules
 * génériques (`construireP3.ts`), seul le rôle physique change. `b≠0` requis pour la forme 3
 * (sinon `u=-3ab²=0`, `k` dégénérerait en constante — niveau 1) ; `c≠0` (=`u≠0`) revérifié après
 * coup pour les 3 formes (couvre la contrainte `a²≠3b²` de la forme 4).
 */
export function construireNiveau2Cube(): ExerciceNiveau2Cubique {
  for (let tentative = 0; tentative < 500; tentative++) {
    const forme = FORMES_P3[randomInt(0, FORMES_P3.length - 1)];
    const a = randomIntNonNul(-3, 3);
    const b = randomInt(-4, 4);
    // b = 0 interdit dans les TROIS formes (décision du professeur, 10/12/2026) : en forme 3, `k`
    // dégénérerait en constante ; en formes 2 et 4, `d = −b³` (forme 2) ou `3a²b − b³` (forme 4) vaut
    // alors 0 — f(x) = (ax)³ + cx, comme (−x)³ − x : zéro 0 et f(0) = 0 sans calcul, aucun intérêt,
    // même comme cas particulier. Seules les graines qui tombaient sur b = 0 changent.
    if (b === 0) continue;

    const uLibre = randomIntNonNul(-4, 4);
    // Forme 4 élargie à (x² + m)(Ax + B) (11/12/2026) : m tiré seulement pour elle (les graines des
    // formes 2 et 3 ne consomment rien de plus).
    const m = forme === "forme4" ? randomInt(1, M_FORME4_MAX) : 1;
    const resultat = construireP3(forme, a, b, uLibre, m);
    if (!resultatP3Lisible(resultat)) continue;
    const { u: c, v: d, factorisation } = resultat;
    if (c === 0) continue;

    return { niveau: "niveau2", famille: "cube", a, b, c, d, factorisationP3: factorisation };
  }
  throw new Error("construireNiveau2Cube : aucune combinaison valide trouvée après 500 tentatives");
}
