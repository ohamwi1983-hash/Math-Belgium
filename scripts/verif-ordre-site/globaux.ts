// Faux navigateur minimal pour les tests purs (localStorage + événements de fenêtre), posé AVANT l'import des modules.
const magasin = new Map<string, string>()
const g = globalThis as unknown as Record<string, unknown>
g.localStorage = {
  getItem: (k: string) => (magasin.has(k) ? magasin.get(k)! : null),
  setItem: (k: string, v: string) => void magasin.set(k, String(v)),
  removeItem: (k: string) => void magasin.delete(k),
  clear: () => magasin.clear(),
  key: (i: number) => [...magasin.keys()][i] ?? null,
  get length() {
    return magasin.size
  },
}
const cible = new EventTarget()
g.window = Object.assign(cible, { localStorage: g.localStorage, dispatchEvent: cible.dispatchEvent.bind(cible), addEventListener: cible.addEventListener.bind(cible), removeEventListener: cible.removeEventListener.bind(cible) })
export {}
