import { DOMAINE_SITE } from '../../lib/adresseSite'
import { useCallback, useEffect, useId, useMemo, useRef, useState, type ChangeEvent } from 'react'
import { Link } from 'react-router-dom'
import { MenuEspace } from '../compte/MenuEspace'
import {
  chronologie,
  dureeEstimee,
  dureesJson,
  hachage,
  lireScript,
  nomFichierScene,
  nomZip,
  positionLecture,
  SCRIPT_EXEMPLE,
  texteDuree,
  textePause,
  texteSecondes,
  WPM_DEFAUT,
  WPM_MAX,
  WPM_MIN,
  WPM_PAS,
  type Chronologie,
  type ScriptCapsule,
} from '../../lib/capsules/script'
import { lireDernierScript, lirePrises, retenirDernierScript, sauverPrise, supprimerPrise, type PriseStockee } from '../../lib/capsules/stockage'
import { blobZip } from '../../lib/capsules/zip'
import './capsules.css'

/**
 * « Capsules vocales » (`/admin/capsules`, administrateur seulement) : prompteur + enregistreur de voix,
 * scène par scène, puis un .zip (audios + `durees.json`). 100 % dans le navigateur : aucun appel réseau,
 * prises gardées dans IndexedDB (sinon en mémoire). Reproduit le prototype validé par le professeur
 * (rythme, surlignage, compte à rebours, enregistreur, zip « stored ») ; nouveauté : la durée mesurée
 * EXCLUT le temps passé en pause. Schéma du script : `docs/capsules-vocales.md`.
 */

interface ScriptCharge {
  script: ScriptCapsule
  id: string
  brut: string
}

type Phase = 'repos' | 'decompte' | 'lecture' | 'pause' | 'fin'

interface Alerte {
  titre: string
  lignes: string[]
  etapes?: { titre: string; items: string[] }[]
}

function chargerDepuisMemoire(): ScriptCharge | null {
  const brut = lireDernierScript()
  if (!brut) return null
  const r = lireScript(brut)
  return r.ok ? { script: r.script, id: r.id, brut } : null
}

const attendre = (ms: number) => new Promise<void>((ok) => window.setTimeout(ok, ms))
const ORDRE_FORMATS = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus']

function formatEnregistrement(): string {
  try {
    if (typeof MediaRecorder === 'undefined' || typeof MediaRecorder.isTypeSupported !== 'function') return ''
    return ORDRE_FORMATS.find((f) => MediaRecorder.isTypeSupported(f)) ?? ''
  } catch {
    return ''
  }
}

function taille(octets: number): string {
  if (octets < 1024 * 1024) return `${Math.max(1, Math.round(octets / 1024))} Ko`
  return `${(octets / (1024 * 1024)).toFixed(1).replace('.', ',')} Mo`
}

const reduireMouvement = () => {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  } catch {
    return false
  }
}

/** Le micro est-il seulement possible ici ? (`null` : oui). */
function raisonBlocage(): Alerte | null {
  if (!window.isSecureContext) {
    return {
      titre: 'Le micro demande une page sécurisée (https).',
      lignes: [`Cette page est ouverte en ${location.protocol.replace(':', '')} : le navigateur refuse l'accès au micro. Ouvrez l'adresse https du site (${DOMAINE_SITE}/admin/capsules) dans Chrome ou Safari.`, 'Le prompteur seul (« Répéter ») marche partout.'],
    }
  }
  try {
    const d = document as Document & { permissionsPolicy?: { allowsFeature?: (f: string) => boolean }; featurePolicy?: { allowsFeature?: (f: string) => boolean } }
    const pp = d.permissionsPolicy ?? d.featurePolicy
    if (pp?.allowsFeature && !pp.allowsFeature('microphone')) {
      return {
        titre: 'Le micro est bloqué dans cet affichage.',
        lignes: ["La page est montrée dans un cadre qui n'a pas le droit d'utiliser le micro (aperçu intégré d'une application). Ouvrez-la directement dans Chrome ou Safari.", 'Le prompteur seul (« Répéter ») marche partout.'],
      }
    }
  } catch {
    /* rien */
  }
  if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
    return {
      titre: "Ce navigateur ne sait pas enregistrer le son.",
      lignes: ["L'enregistrement demande un navigateur récent (Chrome, Edge, Firefox, Safari 14.5 ou plus). Si la page est ouverte dans une application (aperçu intégré), ouvrez-la dans Chrome ou Safari.", 'Le prompteur seul (« Répéter ») marche partout.'],
    }
  }
  return null
}

const ETAPES_ANDROID = {
  titre: 'Android (Chrome)',
  items: [
    "Touchez l'icône à gauche de l'adresse (ou ⋮ → Informations sur la page) → Autorisations → Micro → Autoriser, puis rechargez la page.",
    'Vérifiez aussi : Paramètres du téléphone → Applications → Chrome → Autorisations → Micro → Autoriser.',
    'Si la page est ouverte dans une application (aperçu intégré), choisissez « Ouvrir dans Chrome ».',
  ],
}
const ETAPES_IOS = {
  titre: 'iPhone / iPad (Safari)',
  items: [
    "Touchez « aA » à gauche de l'adresse → Réglages du site web → Micro → Autoriser (ou Demander), puis rechargez la page.",
    'Vérifiez aussi : Réglages → Safari → Micro → Demander ou Autoriser.',
    'Avec Chrome sur iPhone : Réglages → Chrome → Micro activé.',
  ],
}

async function expliquerErreur(e: unknown): Promise<Alerte> {
  const nom = e && typeof e === 'object' && 'name' in e ? String((e as { name: unknown }).name) : 'Erreur'
  if (nom === 'NotAllowedError' || nom === 'PermissionDeniedError' || nom === 'SecurityError') {
    let etat = 'inconnu'
    try {
      etat = (await navigator.permissions.query({ name: 'microphone' as PermissionName })).state
    } catch {
      /* Safari ancien : pas de requête possible */
    }
    const libelle = etat === 'denied' ? 'refusée' : etat === 'prompt' ? 'à demander' : etat === 'granted' ? 'accordée' : 'inconnue'
    const lignes = [`Le navigateur n'a pas donné accès au micro (${nom}). État de l'autorisation : ${libelle}.`]
    if (etat === 'denied') lignes.push('Le micro est bloqué pour ce site. Autorisez-le puis rechargez la page :')
    else if (etat === 'prompt') lignes.push("La demande d'autorisation a été refusée ou fermée. Rechargez la page puis choisissez « Autoriser ». Si rien n'est demandé :")
    else lignes.push('Vérifiez les autorisations du navigateur et du téléphone :')
    return { titre: 'Accès au micro refusé.', lignes, etapes: [ETAPES_ANDROID, ETAPES_IOS] }
  }
  if (nom === 'NotFoundError' || nom === 'DevicesNotFoundError' || nom === 'OverconstrainedError') {
    return { titre: 'Aucun micro trouvé.', lignes: [`Le navigateur ne trouve aucun micro sur cet appareil (${nom}). Branchez un micro ou un casque, ou vérifiez qu'il est activé dans les réglages du système, puis réessayez.`] }
  }
  if (nom === 'NotReadableError' || nom === 'TrackStartError' || nom === 'AbortError') {
    return { titre: 'Le micro ne répond pas.', lignes: [`Le micro est peut-être déjà utilisé par une autre application (appel, dictaphone, visioconférence) ou bloqué par le système (${nom}). Fermez-la, puis réessayez.`] }
  }
  return { titre: "Le micro n'a pas pu démarrer.", lignes: [`Erreur du navigateur : ${nom}. Rechargez la page et réessayez ; sinon, essayez avec Chrome ou Safari à jour.`] }
}

export function CapsulesVocales() {
  const id = useId()
  // ---------- script ----------
  const [charge, setCharge] = useState<ScriptCharge | null>(chargerDepuisMemoire)
  const [chargeurOuvert, setChargeurOuvert] = useState(() => charge === null)
  const [collage, setCollage] = useState('')
  const [erreursScript, setErreursScript] = useState<string[]>([])
  const [annonce, setAnnonce] = useState('')
  const script = charge?.script ?? null
  const scriptId = charge?.id ?? ''

  // ---------- prompteur ----------
  const [sceneIdx, setSceneIdx] = useState(0)
  const [wpm, setWpm] = useState(WPM_DEFAUT)
  const [phase, setPhase] = useState<Phase>('repos')
  const [enregistrement, setEnregistrement] = useState(false)
  const [decompte, setDecompte] = useState<number | null>(null)
  const [position, setPosition] = useState({ idx: -1, allume: false })

  // ---------- micro et prises ----------
  const [micEtat, setMicEtat] = useState<'non-teste' | 'actif' | 'refuse'>('non-teste')
  const [alerte, setAlerte] = useState<Alerte | null>(null)
  const [prises, setPrises] = useState<Record<number, PriseStockee>>({})
  const [stockageOk, setStockageOk] = useState(true)
  const [ecoute, setEcoute] = useState<number | null>(null)
  const [zipEtat, setZipEtat] = useState<{ enCours: boolean; message: string }>({ enCours: false, message: '' })

  const scene = script ? script.scenes[Math.min(sceneIdx, script.scenes.length - 1)] : null
  const chrono = useMemo<Chronologie | null>(() => (scene ? chronologie(scene.texte, wpm) : null), [scene, wpm])
  const dureeCapsule = useMemo(() => (script ? script.scenes.reduce((s, sc) => s + dureeEstimee(sc.texte, wpm), 0) : 0), [script, wpm])
  const enCours = phase !== 'repos'

  // Références de la lecture en cours (la boucle d'animation lit ces valeurs, pas l'état React).
  const lecture = useRef({ run: 0, t0: 0, tPause: 0, raf: 0, chrono: null as Chronologie | null, idx: -2, allume: false })
  const enreg = useRef({ recorder: null as MediaRecorder | null, morceaux: [] as Blob[], debut: 0, enPause: 0, debutPause: 0, minuterie: 0, scriptId: '', sceneId: 0, wpm: WPM_DEFAUT, empreinte: '' })
  const micro = useRef({ flux: null as MediaStream | null, ctx: null as AudioContext | null, source: null as MediaStreamAudioSourceNode | null, rafNiveau: 0 })
  const reveil = useRef<WakeLockSentinel | null>(null)
  const urls = useRef(new Map<number, { blob: Blob; url: string }>())
  const urlsZip = useRef<string[]>([])
  const scene_ = useRef<HTMLDivElement>(null)
  const defileur = useRef<HTMLDivElement>(null)
  const barre = useRef<HTMLSpanElement>(null)
  const niveau = useRef<HTMLSpanElement>(null)
  const lecteur = useRef<HTMLAudioElement>(null)
  const jouerApres = useRef(false)
  const actif = useRef(true)

  // ---------- garder l'écran allumé ----------
  const reveiller = useCallback(async () => {
    try {
      if (reveil.current && !reveil.current.released) return
      if ('wakeLock' in navigator) reveil.current = await navigator.wakeLock.request('screen')
    } catch {
      reveil.current = null
    }
  }, [])
  const relacher = useCallback(() => {
    try {
      void reveil.current?.release()
    } catch {
      /* rien */
    }
    reveil.current = null
  }, [])

  // ---------- adresses des fichiers audio ----------
  const urlDe = useCallback((sceneId: number, blob: Blob) => {
    const deja = urls.current.get(sceneId)
    if (deja && deja.blob === blob) return deja.url
    if (deja) URL.revokeObjectURL(deja.url)
    const url = URL.createObjectURL(blob)
    urls.current.set(sceneId, { blob, url })
    return url
  }, [])
  // Une prise remplacée ou supprimée : son adresse est libérée.
  useEffect(() => {
    for (const [sid, u] of urls.current) {
      if (prises[sid]?.blob !== u.blob) {
        URL.revokeObjectURL(u.url)
        urls.current.delete(sid)
      }
    }
  }, [prises])

  // ---------- prises du script ----------
  useEffect(() => {
    setPrises({})
    setEcoute(null)
    setStockageOk(true)
    if (!scriptId) return
    let annule = false
    void lirePrises(scriptId).then((lues) => {
      if (annule) return
      if (lues === null) {
        setStockageOk(false)
        return
      }
      const parScene: Record<number, PriseStockee> = {}
      for (const p of lues) parScene[p.sceneId] = p
      setPrises((avant) => ({ ...parScene, ...avant }))
    })
    return () => {
      annule = true
    }
  }, [scriptId])

  // ---------- lecture : boucle d'animation ----------
  const arreterBoucle = () => {
    cancelAnimationFrame(lecture.current.raf)
    lecture.current.raf = 0
  }

  const terminerEnregistrement = useCallback(() => {
    const e = enreg.current
    const recorder = e.recorder
    if (!recorder) return
    const duree = (performance.now() - e.debut - e.enPause) / 1000
    const { sceneId, wpm: w, empreinte } = e
    const morceaux = e.morceaux
    recorder.onstop = () => {
      const mime = recorder.mimeType || formatEnregistrement() || 'audio/webm'
      const blob = new Blob(morceaux, { type: mime })
      const prise: PriseStockee = { scriptId: e.scriptId, sceneId, blob, mime, duree, wpm: w, empreinte, enregistreLe: new Date().toISOString() }
      if (!actif.current) return
      setPrises((avant) => ({ ...avant, [sceneId]: prise }))
      setEcoute(sceneId)
      setAnnonce(`Prise enregistrée : ${texteSecondes(duree)}.`)
      void sauverPrise(prise).then((ok) => {
        if (!ok && actif.current) setStockageOk(false)
      })
    }
    try {
      recorder.stop()
    } catch {
      /* déjà arrêté */
    }
    e.recorder = null
  }, [])
  const finir = useCallback(() => {
    arreterBoucle()
    const c = lecture.current.chrono
    lecture.current.idx = c ? c.jetons.length : -1
    lecture.current.allume = false
    setPosition({ idx: c ? c.jetons.length : -1, allume: false })
    if (barre.current) barre.current.style.width = '100%'
    if (enreg.current.recorder) {
      setPhase('fin')
      // 0,6 s de silence à la fin, puis on coupe (comme le prototype).
      enreg.current.minuterie = window.setTimeout(() => {
        terminerEnregistrement()
        relacher()
        setPhase('repos')
        setEnregistrement(false)
      }, 600)
    } else {
      relacher()
      setPhase('repos')
      setEnregistrement(false)
    }
  }, [relacher, terminerEnregistrement])

  const boucle = useCallback(
    (maintenant: number) => {
      const l = lecture.current
      const c = l.chrono
      if (!c) return
      const tt = (maintenant - l.t0) / 1000
      const p = positionLecture(c.jetons, tt)
      if (p.idx !== l.idx || p.allume !== l.allume) {
        l.idx = p.idx
        l.allume = p.allume
        setPosition(p)
      }
      if (barre.current) barre.current.style.width = `${Math.min(100, (tt / Math.max(c.total, 0.01)) * 100)}%`
      if (tt >= c.total + 0.3) {
        finir()
        return
      }
      l.raf = requestAnimationFrame(boucle)
    },
    [finir],
  )

  /** Abandonne tout : lecture, compte à rebours, prise en cours (rien n'est gardé). */
  const reinitialiser = useCallback(() => {
    lecture.current.run++
    arreterBoucle()
    window.clearTimeout(enreg.current.minuterie)
    const r = enreg.current.recorder
    if (r) {
      r.onstop = null
      r.ondataavailable = null
      try {
        if (r.state !== 'inactive') r.stop()
      } catch {
        /* rien */
      }
      enreg.current.recorder = null
    }
    relacher()
    lecture.current.idx = -1
    lecture.current.allume = false
    setDecompte(null)
    setPhase('repos')
    setEnregistrement(false)
    setPosition({ idx: -1, allume: false })
    if (barre.current) barre.current.style.width = '0'
    defileur.current?.scrollTo({ top: 0 })
  }, [relacher])

  const demarrer = useCallback(
    async (avecMicro: boolean) => {
      if (!chrono || !scene || phase !== 'repos') return
      const run = ++lecture.current.run
      lecture.current.chrono = chrono
      lecture.current.idx = -1
      lecture.current.allume = false
      setPosition({ idx: -1, allume: false })
      setEnregistrement(avecMicro)
      setAlerte(null)
      if (barre.current) barre.current.style.width = '0'
      defileur.current?.scrollTo({ top: 0 })
      scene_.current?.scrollIntoView({ block: 'start', behavior: reduireMouvement() ? 'auto' : 'smooth' })
      void reveiller()
      setPhase('decompte')
      for (const n of [3, 2, 1]) {
        setDecompte(n)
        await attendre(900)
        if (lecture.current.run !== run) return
      }
      setDecompte(null)
      if (avecMicro && micro.current.flux) {
        const format = formatEnregistrement()
        let recorder: MediaRecorder
        try {
          recorder = format ? new MediaRecorder(micro.current.flux, { mimeType: format }) : new MediaRecorder(micro.current.flux)
        } catch {
          recorder = new MediaRecorder(micro.current.flux)
        }
        const e = enreg.current
        e.morceaux = []
        recorder.ondataavailable = (ev) => {
          if (ev.data && ev.data.size) e.morceaux.push(ev.data)
        }
        e.recorder = recorder
        e.scriptId = scriptId
        e.sceneId = scene.id
        e.wpm = wpm
        e.empreinte = hachage(scene.texte)
        e.enPause = 0
        recorder.start(250)
        e.debut = performance.now()
      }
      lecture.current.t0 = performance.now()
      setPhase('lecture')
      lecture.current.raf = requestAnimationFrame(boucle)
    },
    [boucle, chrono, phase, reveiller, scene, scriptId, wpm],
  )

  const basculerPause = useCallback(() => {
    const l = lecture.current
    const r = enreg.current.recorder
    const maintenant = performance.now()
    if (phase === 'lecture') {
      arreterBoucle()
      l.tPause = maintenant
      if (r && r.state === 'recording') {
        r.pause()
        enreg.current.debutPause = maintenant
      }
      setPhase('pause')
    } else if (phase === 'pause') {
      l.t0 += maintenant - l.tPause
      if (r && r.state === 'paused') {
        r.resume()
        enreg.current.enPause += maintenant - enreg.current.debutPause
      }
      setPhase('lecture')
      l.raf = requestAnimationFrame(boucle)
    }
  }, [boucle, phase])

  // ---------- micro ----------
  const contexteAudio = () => {
    try {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (!AC) return null
      micro.current.ctx ??= new AC()
      // Repris DANS le geste de l'utilisateur (iOS laisse sinon le contexte suspendu).
      void micro.current.ctx.resume().catch(() => {})
      return micro.current.ctx
    } catch {
      return null
    }
  }

  const brancherNiveau = () => {
    const m = micro.current
    if (!m.flux || !m.ctx) return
    try {
      m.source?.disconnect()
      m.source = m.ctx.createMediaStreamSource(m.flux)
      const an = m.ctx.createAnalyser()
      an.fftSize = 512
      m.source.connect(an)
      const buf = new Uint8Array(an.fftSize)
      cancelAnimationFrame(m.rafNiveau)
      const tour = () => {
        an.getByteTimeDomainData(buf)
        let max = 0
        for (let i = 0; i < buf.length; i++) max = Math.max(max, Math.abs(buf[i] - 128))
        if (niveau.current) niveau.current.style.width = `${Math.min(100, (max / 128) * 160)}%`
        m.rafNiveau = requestAnimationFrame(tour)
      }
      tour()
    } catch {
      /* la barre de niveau est un confort */
    }
  }

  /** Demande le micro (à appeler DANS un geste de l'utilisateur). `false` : refusé (alerte affichée). */
  const obtenirMicro = async (): Promise<boolean> => {
    const blocage = raisonBlocage()
    if (blocage) {
      setAlerte(blocage)
      setMicEtat('refuse')
      return false
    }
    contexteAudio()
    const m = micro.current
    if (m.flux && m.flux.getAudioTracks().some((t) => t.readyState === 'live')) return true
    try {
      m.flux = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: true } })
      if (!actif.current) {
        m.flux.getTracks().forEach((t) => t.stop())
        return false
      }
      brancherNiveau()
      setMicEtat('actif')
      setAlerte(null)
      return true
    } catch (e) {
      setMicEtat('refuse')
      const a = await expliquerErreur(e)
      if (actif.current) setAlerte(a)
      return false
    }
  }

  const testerMicro = () => void obtenirMicro()
  const enregistrerScene = async () => {
    if (phase !== 'repos' || !scene) return
    if (await obtenirMicro()) await demarrer(true)
  }

  // ---------- nettoyage en quittant la page ----------
  useEffect(() => {
    actif.current = true
    const l = lecture.current
    const e = enreg.current
    const m = micro.current
    const u = urls.current
    const z = urlsZip.current
    return () => {
      actif.current = false
      l.run++
      cancelAnimationFrame(l.raf)
      window.clearTimeout(e.minuterie)
      if (e.recorder) {
        e.recorder.onstop = null
        try {
          if (e.recorder.state !== 'inactive') e.recorder.stop()
        } catch {
          /* rien */
        }
        e.recorder = null
      }
      cancelAnimationFrame(m.rafNiveau)
      m.flux?.getTracks().forEach((t) => t.stop())
      m.flux = null
      try {
        void m.ctx?.close()
      } catch {
        /* rien */
      }
      m.ctx = null
      try {
        void reveil.current?.release()
      } catch {
        /* rien */
      }
      for (const v of u.values()) URL.revokeObjectURL(v.url)
      u.clear()
      for (const url of z) URL.revokeObjectURL(url)
    }
  }, [])

  // Écran rallumé pendant une lecture : le verrou de veille est redemandé.
  const phaseRef = useRef(phase)
  phaseRef.current = phase
  useEffect(() => {
    const visible = () => {
      if (document.visibilityState === 'visible' && phaseRef.current !== 'repos') void reveiller()
    }
    document.addEventListener('visibilitychange', visible)
    return () => document.removeEventListener('visibilitychange', visible)
  }, [reveiller])

  // Barre d'espace (ordinateur) : pendant une lecture, Pause / Reprendre ; au repos, Répéter
  // (sauf si le focus est sur un champ ou un bouton, qui gardent leur comportement).
  const clavier = useRef<(e: KeyboardEvent) => void>(() => {})
  clavier.current = (e: KeyboardEvent) => {
    if (e.code !== 'Space' && e.key !== ' ') return
    const cible = e.target as HTMLElement | null
    const tag = cible?.tagName ?? ''
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || cible?.isContentEditable) return
    if (!script) return
    if (phase === 'lecture' || phase === 'pause') {
      e.preventDefault()
      basculerPause()
    } else if (phase === 'repos' && tag !== 'BUTTON' && tag !== 'A' && tag !== 'AUDIO') {
      e.preventDefault()
      void demarrer(false)
    }
  }
  useEffect(() => {
    const f = (e: KeyboardEvent) => clavier.current(e)
    document.addEventListener('keydown', f)
    return () => document.removeEventListener('keydown', f)
  }, [])

  // Mot en cours gardé au centre du prompteur.
  useEffect(() => {
    const d = defileur.current
    if (!d || position.idx < 0) return
    const el = d.querySelector<HTMLElement>(`[data-i="${position.idx}"]`)
    if (!el) return
    d.scrollTo({ top: Math.max(0, el.offsetTop - d.clientHeight / 2 + el.offsetHeight / 2), behavior: reduireMouvement() ? 'auto' : 'smooth' })
  }, [position.idx])

  // Lecteur : lancé après « Écouter ma prise ».
  useEffect(() => {
    if (jouerApres.current && lecteur.current) {
      jouerApres.current = false
      void lecteur.current.play().catch(() => {})
    }
  }, [ecoute, prises])

  // ---------- chargement d'un script ----------
  const appliquerScript = (brut: string, origine: string) => {
    const r = lireScript(brut)
    if (!r.ok) {
      setErreursScript(r.erreurs)
      setAnnonce('')
      return
    }
    reinitialiser()
    setErreursScript([])
    setCharge({ script: r.script, id: r.id, brut })
    setSceneIdx(0)
    setChargeurOuvert(false)
    setCollage('')
    retenirDernierScript(brut)
    setAnnonce(`${origine} : « ${r.script.titre || 'Capsule sans titre'} », ${r.script.scenes.length} scène${r.script.scenes.length > 1 ? 's' : ''}.`)
  }

  const lireFichier = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    e.target.value = ''
    if (!f) return
    if (f.size > 2 * 1024 * 1024) {
      setErreursScript(['Ce fichier est trop gros pour un script (2 Mo au plus).'])
      return
    }
    f.text().then(
      (t) => appliquerScript(t, 'Script chargé'),
      () => setErreursScript(['Le fichier n’a pas pu être lu.']),
    )
  }

  // ---------- prises ----------
  const ecouter = (sceneId: number) => {
    jouerApres.current = true
    setEcoute(sceneId)
    if (ecoute === sceneId && lecteur.current) {
      jouerApres.current = false
      lecteur.current.currentTime = 0
      void lecteur.current.play().catch(() => {})
    }
  }
  const refaire = (sceneId: number) => {
    setPrises((avant) => {
      const n = { ...avant }
      delete n[sceneId]
      return n
    })
    if (ecoute === sceneId) setEcoute(null)
    void supprimerPrise(scriptId, sceneId)
    setAnnonce('Prise supprimée : vous pouvez enregistrer la scène à nouveau.')
  }

  const toutTelecharger = async () => {
    if (!script) return
    const liste = script.scenes.filter((s) => prises[s.id])
    if (liste.length === 0) return
    setZipEtat({ enCours: true, message: 'Préparation de l’archive…' })
    try {
      const fichiers = []
      for (const s of liste) {
        const p = prises[s.id]
        fichiers.push({ nom: nomFichierScene(s.id, p.mime), donnees: new Uint8Array(await p.blob.arrayBuffer()) })
      }
      const meta = dureesJson(
        script,
        wpm,
        liste.map((s) => ({ sceneId: s.id, mime: prises[s.id].mime, duree: prises[s.id].duree, wpm: prises[s.id].wpm })),
      )
      fichiers.push({ nom: 'durees.json', donnees: new TextEncoder().encode(`${JSON.stringify(meta, null, 2)}\n`) })
      const blob = blobZip(fichiers)
      const url = URL.createObjectURL(blob)
      urlsZip.current.push(url)
      const a = document.createElement('a')
      a.href = url
      a.download = nomZip(script, scriptId)
      document.body.appendChild(a)
      a.click()
      a.remove()
      window.setTimeout(() => {
        URL.revokeObjectURL(url)
        urlsZip.current = urlsZip.current.filter((x) => x !== url)
      }, 60_000)
      setZipEtat({ enCours: false, message: `Archive téléchargée : ${a.download} (${taille(blob.size)}, ${liste.length} scène${liste.length > 1 ? 's' : ''} + durees.json).` })
    } catch {
      setZipEtat({ enCours: false, message: 'L’archive n’a pas pu être préparée. Réessayez, ou téléchargez les scènes une par une.' })
    }
  }

  const nbPrises = script ? script.scenes.filter((s) => prises[s.id]).length : 0
  const priseScene = scene ? prises[scene.id] : undefined
  const ecouteUrl = ecoute !== null && prises[ecoute] ? urlDe(ecoute, prises[ecoute].blob) : ''
  const fait = (i: number) => i < position.idx || (i === position.idx && !position.allume)
  const enCoursIdx = (i: number) => i === position.idx && position.allume

  return (
    <div className="admin capsules">
      <MenuEspace>
        <div className="admin-contenu">
          <section className="admin-bandeau" aria-labelledby={`${id}-titre`}>
            <span className="admin-bandeau-icone" aria-hidden="true">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" focusable="false">
                <rect x="9" y="3" width="6" height="11" rx="3" />
                <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
              </svg>
            </span>
            <div className="admin-bandeau-texte">
              <p className="admin-bandeau-surtitre">ADMINISTRATION · OUTIL</p>
              <h1 id={`${id}-titre`}>Capsules vocales</h1>
              <p className="admin-bandeau-sous-titre">Prompteur et enregistreur de voix, scène par scène. Vos enregistrements restent sur cet appareil.</p>
              <p className="admin-bandeau-liens">
                <Link to="/admin">Retour à l’administration</Link>
              </p>
            </div>
          </section>

          <p className="sr-only" role="status" aria-live="polite">
            {annonce}
          </p>

          {/* ---------- 1. Script ---------- */}
          <section className="cap-carte" aria-labelledby={`${id}-script`}>
            <div className="cap-carte-tete">
              <h2 id={`${id}-script`}>Script de la capsule</h2>
              {script && (
                <button type="button" className="carnet-bouton" aria-expanded={chargeurOuvert} aria-controls={`${id}-chargeur`} onClick={() => setChargeurOuvert((o) => !o)} disabled={enCours}>
                  {chargeurOuvert ? 'Fermer' : 'Changer de script'}
                </button>
              )}
            </div>
            {script && (
              <p className="cap-resume">
                <strong>{script.titre || 'Capsule sans titre'}</strong>
                {[script.niveau, script.chapitre, script.etape].filter(Boolean).length > 0 && <span className="cap-meta"> · {[script.niveau, script.chapitre, script.etape].filter(Boolean).join(' · ')}</span>}
                <br />
                <span className="cap-meta">
                  {script.scenes.length} scène{script.scenes.length > 1 ? 's' : ''} · ≈ {texteDuree(dureeCapsule)} à {wpm} mots/min · identifiant <code>{scriptId}</code>
                </span>
              </p>
            )}
            {chargeurOuvert && (
              <div id={`${id}-chargeur`} className="cap-chargeur">
                <p className="cap-aide">
                  Chargez le script écrit scène par scène (format JSON décrit dans <code>docs/capsules-vocales.md</code>) : depuis un fichier, ou en le collant ci-dessous.
                </p>
                <div className="cap-ligne">
                  <label className="carnet-bouton cap-fichier">
                    Choisir un fichier .json
                    <input type="file" accept=".json,application/json,text/plain" onChange={lireFichier} disabled={enCours} />
                  </label>
                  <button type="button" className="carnet-bouton" onClick={() => appliquerScript(SCRIPT_EXEMPLE, 'Exemple chargé')} disabled={enCours}>
                    Charger l’exemple
                  </button>
                </div>
                <label className="cap-label" htmlFor={`${id}-collage`}>
                  Ou collez le script ici
                </label>
                <textarea
                  id={`${id}-collage`}
                  className="cap-collage"
                  value={collage}
                  onChange={(e) => setCollage(e.target.value)}
                  rows={7}
                  spellCheck={false}
                  autoCapitalize="off"
                  autoCorrect="off"
                  aria-invalid={erreursScript.length > 0 || undefined}
                  aria-describedby={erreursScript.length > 0 ? `${id}-erreurs` : undefined}
                />
                <div className="cap-ligne">
                  <button type="button" className="carnet-bouton principal" onClick={() => appliquerScript(collage, 'Script chargé')} disabled={enCours || !collage.trim()}>
                    Charger ce texte
                  </button>
                </div>
                {!stockageOk && Object.keys(prises).length > 0 && <p className="cap-aide">Sans stockage sur cet appareil, changer de script efface les prises gardées en mémoire : téléchargez-les d’abord.</p>}
              </div>
            )}
            {erreursScript.length > 0 && (
              <div id={`${id}-erreurs`} className="cap-alerte" role="alert">
                <p className="cap-alerte-titre">Script refusé : rien n’a été changé.</p>
                <ul>
                  {erreursScript.map((e, i) => (
                    <li key={i}>{e}</li>
                  ))}
                </ul>
              </div>
            )}
            {!script && !chargeurOuvert && <p className="cap-aide">Aucun script chargé.</p>}
          </section>

          {script && scene && chrono && (
            <>
              {/* ---------- 2. Prompteur ---------- */}
              <section className={`cap-carte cap-prompteur${enCours ? ' en-cours' : ''}`} ref={scene_} aria-labelledby={`${id}-prompteur`}>
                <h2 id={`${id}-prompteur`} className="sr-only">
                  Prompteur
                </h2>
                <nav className="cap-scenes" aria-label="Scènes">
                  <ul>
                    {script.scenes.map((s, i) => (
                      <li key={s.id}>
                        <button
                          type="button"
                          className={`cap-scene${i === sceneIdx ? ' choisie' : ''}`}
                          aria-pressed={i === sceneIdx}
                          disabled={enCours && i !== sceneIdx}
                          onClick={() => {
                            if (enCours) return
                            setSceneIdx(i)
                            setPosition({ idx: -1, allume: false })
                            if (barre.current) barre.current.style.width = '0'
                            defileur.current?.scrollTo({ top: 0 })
                          }}
                        >
                          <span className="cap-scene-num">{s.id}</span>
                          <span className="cap-scene-titre">{s.titre}</span>
                          {prises[s.id] && (
                            <span className="cap-coche" aria-label="enregistrée">
                              ✓
                            </span>
                          )}
                        </button>
                      </li>
                    ))}
                  </ul>
                </nav>

                {scene.ecran && (
                  <p className="cap-ecran">
                    <span className="cap-ecran-titre">À l’écran : </span>
                    {scene.ecran}
                  </p>
                )}

                <div className="cap-scene-cadre">
                  <div ref={defileur} className="cap-texte" role="region" aria-label={`Texte de la scène ${scene.id} : ${scene.titre}`} tabIndex={0}>
                    {chrono.phrases.map((ph, n) => {
                      const active = position.idx >= 0 && position.idx < chrono.jetons.length && ph.jetons.some((j) => j.i === position.idx)
                      return (
                        <span key={n} className={`cap-phrase${active ? ' active' : ''}`}>
                          {ph.jetons.map((j) => (
                            <span key={j.i}>
                              <span data-i={j.i} className={`${j.pause ? 'cap-pause' : 'cap-mot'}${enCoursIdx(j.i) ? ' cur' : fait(j.i) ? ' fait' : ''}`} {...(j.pause ? { 'aria-label': `silence de ${textePause(j.duree)}` } : {})}>
                                {j.pause ? `⏸ ${textePause(j.duree)}` : j.texte}
                              </span>{' '}
                            </span>
                          ))}
                        </span>
                      )
                    })}
                  </div>
                  {decompte !== null && (
                    <div className="cap-decompte" aria-live="assertive">
                      {decompte}
                    </div>
                  )}
                  {(phase === 'lecture' || phase === 'pause' || phase === 'fin') && enregistrement && (
                    <span className={`cap-rec${phase === 'pause' ? ' en-pause' : ''}`}>{phase === 'pause' ? '❚❚ Enregistrement en pause' : '● Enregistrement'}</span>
                  )}
                </div>
                <div className="cap-progression" aria-hidden="true">
                  <span ref={barre} />
                </div>

                <div className="cap-commandes">
                  <button type="button" className="carnet-bouton cap-bouton-rec cap-masque-en-cours" onClick={() => void enregistrerScene()} disabled={enCours}>
                    ● Enregistrer cette scène
                  </button>
                  <button type="button" className="carnet-bouton cap-masque-en-cours" onClick={() => void demarrer(false)} disabled={enCours}>
                    ▶ Répéter (sans enregistrer)
                  </button>
                  <button type="button" className="carnet-bouton" onClick={basculerPause} disabled={phase !== 'lecture' && phase !== 'pause'}>
                    {phase === 'pause' ? '▶ Reprendre' : '⏸ Pause'}
                  </button>
                  {enregistrement && enCours ? (
                    <button type="button" className="carnet-bouton admin-bouton-danger" onClick={() => { reinitialiser(); setAnnonce('Prise abandonnée : rien n’a été gardé.') }}>
                      ■ Arrêter (rien n’est gardé)
                    </button>
                  ) : (
                    <button type="button" className="carnet-bouton" onClick={reinitialiser} disabled={phase === 'repos' && position.idx < 0}>
                      ↺ Recommencer
                    </button>
                  )}
                </div>

                <div className="cap-vitesse">
                  <label htmlFor={`${id}-wpm`}>Vitesse</label>
                  <input
                    id={`${id}-wpm`}
                    type="range"
                    min={WPM_MIN}
                    max={WPM_MAX}
                    step={WPM_PAS}
                    value={wpm}
                    disabled={enCours}
                    onChange={(e) => {
                      setWpm(Number(e.target.value))
                      setPosition({ idx: -1, allume: false })
                    }}
                    aria-valuetext={`${wpm} mots par minute`}
                  />
                  <output htmlFor={`${id}-wpm`}>
                    <strong>{wpm}</strong> mots/min
                  </output>
                </div>
                <p className="cap-info">
                  Scène : <strong>≈ {texteDuree(chrono.total)}</strong> · {chrono.mots} mots — Capsule entière : <strong>≈ {texteDuree(dureeCapsule)}</strong> ({script.scenes.length} scène{script.scenes.length > 1 ? 's' : ''})
                </p>
                <p className="cap-aide">
                  Lisez le mot surligné en jaune. Les pastilles « ⏸ 1,5 s » sont des silences à respecter. Sur ordinateur, la barre d’espace lance la répétition, puis met en pause et reprend.
                </p>
              </section>

              {/* ---------- 3. Enregistreur ---------- */}
              <section className="cap-carte" aria-labelledby={`${id}-enreg`}>
                <h2 id={`${id}-enreg`}>Enregistreur</h2>
                <div className="cap-ligne">
                  <button type="button" className="carnet-bouton" onClick={testerMicro} disabled={enCours}>
                    Tester le micro
                  </button>
                  <span className="cap-niveau" aria-hidden="true">
                    <span ref={niveau} />
                  </span>
                  <span className="cap-meta" aria-live="polite">
                    {micEtat === 'actif' ? 'Micro actif : parlez, la barre doit bouger.' : micEtat === 'refuse' ? 'Micro refusé.' : 'Micro pas encore testé.'}
                  </span>
                </div>
                {alerte && (
                  <div className="cap-alerte" role="alert">
                    <p className="cap-alerte-titre">{alerte.titre}</p>
                    {alerte.lignes.map((l, i) => (
                      <p key={i}>{l}</p>
                    ))}
                    {alerte.etapes?.map((g) => (
                      <div key={g.titre} className="cap-etapes">
                        <p className="cap-etapes-titre">{g.titre}</p>
                        <ul>
                          {g.items.map((it) => (
                            <li key={it}>{it}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                )}
                <div className="cap-ligne">
                  <button type="button" className="carnet-bouton" onClick={() => priseScene && ecouter(scene.id)} disabled={!priseScene || enCours}>
                    ▶ Écouter ma prise
                  </button>
                  <button type="button" className="carnet-bouton admin-bouton-danger" onClick={() => priseScene && refaire(scene.id)} disabled={!priseScene || enCours}>
                    Refaire (supprimer la prise)
                  </button>
                </div>
                {ecouteUrl && (
                  <div className="cap-lecteur">
                    <p className="cap-meta">Prise de la scène {ecoute} :</p>
                    <audio ref={lecteur} controls src={ecouteUrl} preload="metadata" />
                  </div>
                )}
                {!stockageOk && <p className="cap-aide cap-avertissement">Le stockage de cet appareil est indisponible (navigation privée ?) : les prises restent en mémoire jusqu’à la fermeture de la page. Téléchargez-les avant de partir.</p>}
              </section>

              {/* ---------- 4. Prises et export ---------- */}
              <section className="cap-carte" aria-labelledby={`${id}-prises`}>
                <h2 id={`${id}-prises`}>Prises</h2>
                <ul className="cap-prises">
                  {script.scenes.map((s) => {
                    const p = prises[s.id]
                    const cible = dureeEstimee(s.texte, p ? p.wpm : wpm)
                    const modifie = p && p.empreinte && p.empreinte !== hachage(s.texte)
                    return (
                      <li key={s.id} className={`cap-prise${p ? ' faite' : ''}`}>
                        <span className="cap-prise-titre">
                          {s.id} · {s.titre}
                        </span>
                        <span className={`cap-prise-etat${p ? ' ok' : ''}`}>{p ? '✓ enregistrée' : '— pas encore'}</span>
                        <span className="cap-prise-durees">
                          {p && (
                            <>
                              Durée <strong>{texteSecondes(p.duree)}</strong> ·{' '}
                            </>
                          )}
                          cible ≈ {texteDuree(cible)}
                          {p && p.wpm !== wpm && <> (à {p.wpm} mots/min)</>}
                        </span>
                        {p && (
                          <a className="cap-prise-lien" href={urlDe(s.id, p.blob)} download={nomFichierScene(s.id, p.mime)}>
                            ⬇ {nomFichierScene(s.id, p.mime)}
                          </a>
                        )}
                        {modifie && <span className="cap-prise-modifie">⚠ Le texte de cette scène a changé depuis la prise.</span>}
                      </li>
                    )
                  })}
                </ul>
                <div className="cap-ligne">
                  <button type="button" className="carnet-bouton principal" onClick={() => void toutTelecharger()} disabled={nbPrises === 0 || zipEtat.enCours || enCours}>
                    ⬇ Tout télécharger (.zip)
                  </button>
                  <span className="cap-meta">
                    {nbPrises} / {script.scenes.length} scène{script.scenes.length > 1 ? 's' : ''} enregistrée{nbPrises > 1 ? 's' : ''}
                  </span>
                </div>
                {zipEtat.message && (
                  <p className="cap-meta" role="status">
                    {zipEtat.message}
                  </p>
                )}
                <p className="cap-aide">Vos enregistrements restent sur cet appareil : rien n’est envoyé. L’archive contient une prise par scène (la dernière) et <code>durees.json</code> (durées mesurées, pauses exclues).</p>
              </section>
            </>
          )}
        </div>
      </MenuEspace>
    </div>
  )
}
