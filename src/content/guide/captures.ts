// Fichier ÉCRIT par scripts/guide/capturer.mjs (ne pas le modifier à la main) : images de public/guide/ et repères
// mesurés sur la page au moment de la capture (boîtes en % de l'image), lus par les pastilles des fiches.
import type { CaptureGuide } from './types'

export const CAPTURES: Record<string, CaptureGuide> = /* DEBUT */ {
 "3d-section": {
  "fichier": "3d-section.webp",
  "largeur": 1280,
  "hauteur": 720,
  "reperes": {
   "panneau": {
    "x": 0.8,
    "y": 16.4,
    "l": 41.4,
    "h": 63.9
   },
   "onglets": {
    "x": 1.6,
    "y": 17.8,
    "l": 8.8,
    "h": 6.1
   },
   "solides": {
    "x": 1.6,
    "y": 24.7,
    "l": 8.8,
    "h": 6.1
   },
   "vues": {
    "x": 27.3,
    "y": 80.8,
    "l": 45.4,
    "h": 7.5
   },
   "section": {
    "x": 11.1,
    "y": 49.2,
    "l": 14.4,
    "h": 6.1
   },
   "fx": {
    "x": 30.4,
    "y": 1.8,
    "l": 3.4,
    "h": 6.1
   }
  }
 },
 "annoncer": {
  "fichier": "annoncer.webp",
  "largeur": 1280,
  "hauteur": 1000,
  "reperes": {
   "classe": {
    "x": 24.8,
    "y": 23.3,
    "l": 35.6,
    "h": 2.5
   },
   "quand": {
    "x": 24.8,
    "y": 32.8,
    "l": 8.3,
    "h": 2.7
   },
   "quoi": {
    "x": 24.8,
    "y": 51.3,
    "l": 9.6,
    "h": 2.7
   },
   "competences": {
    "x": 24.8,
    "y": 65.8,
    "l": 12.6,
    "h": 4.8
   },
   "chapitre": {
    "x": 24.8,
    "y": 82.5,
    "l": 35.6,
    "h": 82.9
   },
   "apercu": {
    "x": 63.7,
    "y": 21,
    "l": 34.4,
    "h": 49.2
   },
   "publier": {
    "x": 63.7,
    "y": 71.9,
    "l": 34.4,
    "h": 42.5
   },
   "devoir": {
    "x": 54.3,
    "y": 17,
    "l": 15.3,
    "h": 1.9
   }
  }
 },
 "aujourdhui": {
  "fichier": "aujourdhui.webp",
  "largeur": 1280,
  "hauteur": 900,
  "reperes": {
   "menu": {
    "x": 1.9,
    "y": 10.3,
    "l": 18.1,
    "h": 76.4
   },
   "noter": {
    "x": 63.1,
    "y": 35.8,
    "l": 11,
    "h": 4.9
   },
   "rattraper": {
    "x": 77,
    "y": 32.1,
    "l": 21.1,
    "h": 135.4
   },
   "evenement": {
    "x": 87.1,
    "y": 24.5,
    "l": 11,
    "h": 4.9
   }
  }
 },
 "coffre": {
  "fichier": "coffre.webp",
  "largeur": 1280,
  "hauteur": 900,
  "reperes": {
   "menu": {
    "x": 1.9,
    "y": 2.2,
    "l": 18.1,
    "h": 66.1
   },
   "fiche": {
    "x": 59.5,
    "y": -128.2,
    "l": 38.6,
    "h": 231.1
   },
   "ouvrir": {
    "x": 61,
    "y": 90.3,
    "l": 15.1,
    "h": 4.9
   },
   "partage": {
    "x": 59.6,
    "y": 46.6,
    "l": 38.4,
    "h": 41.9
   },
   "copier": {
    "x": 87,
    "y": 57,
    "l": 9.6,
    "h": 4.9
   },
   "arreter": {
    "x": 61,
    "y": 82,
    "l": 12.2,
    "h": 4.9
   }
  }
 },
 "ct-atelier": {
  "fichier": "ct-atelier.webp",
  "largeur": 1100,
  "hauteur": 688,
  "reperes": {
   "atelier": {
    "x": 3,
    "y": 4,
    "l": 94,
    "h": 92
   }
  }
 },
 "ct-generateur": {
  "fichier": "ct-generateur.webp",
  "largeur": 1100,
  "hauteur": 688,
  "reperes": {
   "exercice": {
    "x": 0,
    "y": 0,
    "l": 100,
    "h": 109.9
   },
   "aide": {
    "x": 46.9,
    "y": 95.3,
    "l": 20,
    "h": 7
   }
  }
 },
 "diapo": {
  "fichier": "diapo.webp",
  "largeur": 1280,
  "hauteur": 720,
  "reperes": {
   "barre": {
    "x": 0,
    "y": 92.2,
    "l": 100,
    "h": 7.8
   },
   "copier": {
    "x": 25.7,
    "y": 93.1,
    "l": 3.4,
    "h": 6.1
   },
   "stylo": {
    "x": 29.5,
    "y": 93.1,
    "l": 3.4,
    "h": 6.1
   },
   "texte": {
    "x": 33.2,
    "y": 93.1,
    "l": 3.4,
    "h": 6.1
   },
   "equerre": {
    "x": 37,
    "y": 93.1,
    "l": 3.4,
    "h": 6.1
   },
   "compas": {
    "x": 40.7,
    "y": 93.1,
    "l": 3.4,
    "h": 6.1
   },
   "calculatrice": {
    "x": 44.5,
    "y": 93.1,
    "l": 3.4,
    "h": 6.1
   },
   "minuteur": {
    "x": 49.5,
    "y": 93.1,
    "l": 3.4,
    "h": 6.1
   },
   "blanc": {
    "x": 53.3,
    "y": 93.1,
    "l": 3.4,
    "h": 6.1
   },
   "ensemble": {
    "x": 57,
    "y": 93.1,
    "l": 3.4,
    "h": 6.1
   },
   "telecharger": {
    "x": 60.8,
    "y": 93.1,
    "l": 3.4,
    "h": 6.1
   },
   "plein": {
    "x": 64.5,
    "y": 93.1,
    "l": 3.4,
    "h": 6.1
   },
   "video": {
    "x": 68.3,
    "y": 93.1,
    "l": 3.4,
    "h": 6.1
   },
   "participation": {
    "x": 72,
    "y": 93.1,
    "l": 4.1,
    "h": 6.1
   },
   "suivant": {
    "x": 90.5,
    "y": 93.1,
    "l": 3.4,
    "h": 6.1
   },
   "quitter": {
    "x": 95.6,
    "y": 93.1,
    "l": 3.4,
    "h": 6.1
   }
  }
 },
 "ec-classe": {
  "fichier": "ec-classe.webp",
  "largeur": 990,
  "hauteur": 557,
  "reperes": {}
 },
 "ec-eleve": {
  "fichier": "ec-eleve.webp",
  "largeur": 780,
  "hauteur": 1092,
  "reperes": {}
 },
 "ee-aide": {
  "fichier": "ee-aide.webp",
  "largeur": 780,
  "hauteur": 1092,
  "reperes": {}
 },
 "ee-aide-page": {
  "fichier": "ee-aide-page.webp",
  "largeur": 780,
  "hauteur": 1092,
  "reperes": {}
 },
 "ee-annee": {
  "fichier": "ee-annee.webp",
  "largeur": 780,
  "hauteur": 1092,
  "reperes": {}
 },
 "ee-appareil": {
  "fichier": "ee-appareil.webp",
  "largeur": 780,
  "hauteur": 1092,
  "reperes": {}
 },
 "ee-avant": {
  "fichier": "ee-avant.webp",
  "largeur": 780,
  "hauteur": 1092,
  "reperes": {}
 },
 "ee-barre": {
  "fichier": "ee-barre.webp",
  "largeur": 780,
  "hauteur": 1092,
  "reperes": {}
 },
 "ee-chercher": {
  "fichier": "ee-chercher.webp",
  "largeur": 780,
  "hauteur": 1092,
  "reperes": {}
 },
 "ee-classe": {
  "fichier": "ee-classe.webp",
  "largeur": 780,
  "hauteur": 1092,
  "reperes": {}
 },
 "ee-code": {
  "fichier": "ee-code.webp",
  "largeur": 780,
  "hauteur": 1092,
  "reperes": {}
 },
 "ee-corrige": {
  "fichier": "ee-corrige.webp",
  "largeur": 780,
  "hauteur": 1092,
  "reperes": {}
 },
 "ee-corriges": {
  "fichier": "ee-corriges.webp",
  "largeur": 780,
  "hauteur": 1092,
  "reperes": {}
 },
 "ee-couleurs": {
  "fichier": "ee-couleurs.webp",
  "largeur": 780,
  "hauteur": 1092,
  "reperes": {}
 },
 "ee-ecouter": {
  "fichier": "ee-ecouter.webp",
  "largeur": 780,
  "hauteur": 1092,
  "reperes": {}
 },
 "ee-exemple": {
  "fichier": "ee-exemple.webp",
  "largeur": 780,
  "hauteur": 1092,
  "reperes": {}
 },
 "ee-exemples": {
  "fichier": "ee-exemples.webp",
  "largeur": 780,
  "hauteur": 1092,
  "reperes": {}
 },
 "ee-feuille": {
  "fichier": "ee-feuille.webp",
  "largeur": 780,
  "hauteur": 1092,
  "reperes": {}
 },
 "ee-fiche": {
  "fichier": "ee-fiche.webp",
  "largeur": 780,
  "hauteur": 1092,
  "reperes": {}
 },
 "ee-fin-exercice": {
  "fichier": "ee-fin-exercice.webp",
  "largeur": 780,
  "hauteur": 1092,
  "reperes": {}
 },
 "ee-fin-point": {
  "fichier": "ee-fin-point.webp",
  "largeur": 780,
  "hauteur": 1092,
  "reperes": {}
 },
 "ee-imprimer": {
  "fichier": "ee-imprimer.webp",
  "largeur": 780,
  "hauteur": 1092,
  "reperes": {}
 },
 "ee-je-prepare": {
  "fichier": "ee-je-prepare.webp",
  "largeur": 780,
  "hauteur": 1092,
  "reperes": {}
 },
 "ee-loupe": {
  "fichier": "ee-loupe.webp",
  "largeur": 780,
  "hauteur": 1092,
  "reperes": {}
 },
 "ee-manipuler": {
  "fichier": "ee-manipuler.webp",
  "largeur": 780,
  "hauteur": 1092,
  "reperes": {}
 },
 "ee-mots": {
  "fichier": "ee-mots.webp",
  "largeur": 780,
  "hauteur": 1092,
  "reperes": {}
 },
 "ee-ordre": {
  "fichier": "ee-ordre.webp",
  "largeur": 780,
  "hauteur": 1092,
  "reperes": {}
 },
 "ee-pas-compris": {
  "fichier": "ee-pas-compris.webp",
  "largeur": 780,
  "hauteur": 1092,
  "reperes": {}
 },
 "ee-plan": {
  "fichier": "ee-plan.webp",
  "largeur": 780,
  "hauteur": 1092,
  "reperes": {}
 },
 "ee-point": {
  "fichier": "ee-point.webp",
  "largeur": 780,
  "hauteur": 1092,
  "reperes": {}
 },
 "ee-progression": {
  "fichier": "ee-progression.webp",
  "largeur": 780,
  "hauteur": 1092,
  "reperes": {}
 },
 "ee-regle": {
  "fichier": "ee-regle.webp",
  "largeur": 780,
  "hauteur": 1092,
  "reperes": {}
 },
 "ee-revoir": {
  "fichier": "ee-revoir.webp",
  "largeur": 780,
  "hauteur": 1092,
  "reperes": {}
 },
 "ee-signes": {
  "fichier": "ee-signes.webp",
  "largeur": 780,
  "hauteur": 1092,
  "reperes": {}
 },
 "ee-teste": {
  "fichier": "ee-teste.webp",
  "largeur": 780,
  "hauteur": 1092,
  "reperes": {}
 },
 "ee-texte": {
  "fichier": "ee-texte.webp",
  "largeur": 780,
  "hauteur": 1092,
  "reperes": {}
 },
 "ee-type": {
  "fichier": "ee-type.webp",
  "largeur": 780,
  "hauteur": 1092,
  "reperes": {}
 },
 "ee-un-bloc": {
  "fichier": "ee-un-bloc.webp",
  "largeur": 780,
  "hauteur": 1092,
  "reperes": {}
 },
 "el-aa": {
  "fichier": "el-aa.webp",
  "largeur": 780,
  "hauteur": 1328,
  "reperes": {
   "bouton": {
    "x": 84.6,
    "y": 21.9,
    "l": 11.3,
    "h": 6.6
   },
   "onglets": {
    "x": 4.1,
    "y": 47.9,
    "l": 91.8,
    "h": 6.6
   },
   "texte": {
    "x": 4.1,
    "y": 47.9,
    "l": 29.6,
    "h": 6.6
   },
   "couleurs": {
    "x": 35.2,
    "y": 47.9,
    "l": 29.6,
    "h": 6.6
   },
   "aides": {
    "x": 66.3,
    "y": 47.9,
    "l": 29.6,
    "h": 6.6
   }
  }
 },
 "el-accueil": {
  "fichier": "el-accueil.webp",
  "largeur": 780,
  "hauteur": 1328,
  "reperes": {
   "annee": {
    "x": 4.1,
    "y": 18,
    "l": 91.8,
    "h": 7.8
   },
   "cours": {
    "x": 4.1,
    "y": 28,
    "l": 91.8,
    "h": 15.1
   },
   "entrainer": {
    "x": 4.1,
    "y": 44.9,
    "l": 91.8,
    "h": 15.1
   },
   "interro": {
    "x": 4.1,
    "y": 61.8,
    "l": 91.8,
    "h": 15.1
   },
   "code": {
    "x": 12.7,
    "y": 82.4,
    "l": 74.6,
    "h": 6.6
   }
  }
 },
 "el-aides": {
  "fichier": "el-aides.webp",
  "largeur": 780,
  "hauteur": 1328,
  "reperes": {
   "aides": {
    "x": 66.3,
    "y": 47.9,
    "l": 29.6,
    "h": 6.6
   }
  }
 },
 "el-carte": {
  "fichier": "el-carte.webp",
  "largeur": 780,
  "hauteur": 1328,
  "reperes": {
   "continuer": {
    "x": 8.5,
    "y": 70,
    "l": 83.1,
    "h": 7.8
   },
   "onglets": {
    "x": 4.1,
    "y": 82.8,
    "l": 91.8,
    "h": 9
   }
  }
 },
 "el-classe": {
  "fichier": "el-classe.webp",
  "largeur": 780,
  "hauteur": 1328,
  "reperes": {
   "interro": {
    "x": 4.1,
    "y": 55,
    "l": 91.8,
    "h": 182.1
   }
  }
 },
 "el-classe-code": {
  "fichier": "el-classe-code.webp",
  "largeur": 780,
  "hauteur": 1328,
  "reperes": {
   "champ": {
    "x": 9,
    "y": 49.3,
    "l": 82.1,
    "h": 8.7
   },
   "valider": {
    "x": 9,
    "y": 67.4,
    "l": 82.1,
    "h": 7.2
   }
  }
 },
 "el-entrainer": {
  "fichier": "el-entrainer.webp",
  "largeur": 780,
  "hauteur": 1328,
  "reperes": {
   "chapitre": {
    "x": 4.1,
    "y": 23.6,
    "l": 91.8,
    "h": 6.6
   }
  }
 },
 "el-etape": {
  "fichier": "el-etape.webp",
  "largeur": 780,
  "hauteur": 1328,
  "reperes": {
   "essentiel": {
    "x": 4.1,
    "y": 66.4,
    "l": 91.8,
    "h": 48.3
   },
   "ecouter": {
    "x": 4.1,
    "y": 48.8,
    "l": 43.6,
    "h": 6.6
   },
   "compris": {
    "x": 25.3,
    "y": 91.9,
    "l": 35.9,
    "h": 6.6
   },
   "barre": {
    "x": 0,
    "y": 90.2,
    "l": 100,
    "h": 9.8
   },
   "suivant": {
    "x": 62.7,
    "y": 91.9,
    "l": 34.7,
    "h": 6.6
   }
  }
 },
 "el-exercice": {
  "fichier": "el-exercice.webp",
  "largeur": 780,
  "hauteur": 1328,
  "reperes": {
   "aide": {
    "x": 4.1,
    "y": 90.4,
    "l": 22.4,
    "h": 7.8
   },
   "valider": {
    "x": 29.2,
    "y": 90.4,
    "l": 66.7,
    "h": 7.8
   },
   "aa": {
    "x": 84.6,
    "y": 1.2,
    "l": 11.3,
    "h": 6.6
   }
  }
 },
 "el-jebloque": {
  "fichier": "el-jebloque.webp",
  "largeur": 780,
  "hauteur": 1328,
  "reperes": {
   "aide": {
    "x": 4.1,
    "y": 90.4,
    "l": 22.4,
    "h": 7.8
   },
   "message": {
    "x": 4.1,
    "y": 74.9,
    "l": 91.8,
    "h": 12.5
   },
   "jebloque": {
    "x": 4.1,
    "y": 67,
    "l": 34.1,
    "h": 6.6
   },
   "valider": {
    "x": 29.2,
    "y": 90.4,
    "l": 66.7,
    "h": 7.8
   }
  }
 },
 "el-jebloque-panneau": {
  "fichier": "el-jebloque-panneau.webp",
  "largeur": 780,
  "hauteur": 1328,
  "reperes": {}
 },
 "el-plan": {
  "fichier": "el-plan.webp",
  "largeur": 780,
  "hauteur": 1328,
  "reperes": {
   "date": {
    "x": 8.5,
    "y": 48.4,
    "l": 56.4,
    "h": 7.2
   }
  }
 },
 "el-progression": {
  "fichier": "el-progression.webp",
  "largeur": 780,
  "hauteur": 1920,
  "reperes": {
   "onglets": {
    "x": 0,
    "y": 31.6,
    "l": 100,
    "h": 6.5
   },
   "retravailler": {
    "x": 4.1,
    "y": 39.5,
    "l": 91.8,
    "h": 27.5
   },
   "etapes": {
    "x": 8.5,
    "y": 78.2,
    "l": 83.1,
    "h": 10.9
   }
  }
 },
 "el-reviser": {
  "fichier": "el-reviser.webp",
  "largeur": 780,
  "hauteur": 1328,
  "reperes": {
   "onglets": {
    "x": 4.1,
    "y": 33.2,
    "l": 91.8,
    "h": 9
   },
   "carte": {
    "x": 4.1,
    "y": 45,
    "l": 91.8,
    "h": 42.3
   },
   "retourner": {
    "x": 8.2,
    "y": 75.8,
    "l": 83.6,
    "h": 6.6
   }
  }
 },
 "eleves": {
  "fichier": "eleves.webp",
  "largeur": 1280,
  "hauteur": 1000,
  "reperes": {
   "code": {
    "x": 28.1,
    "y": 37.3,
    "l": 13.1,
    "h": 16.8
   },
   "projeter": {
    "x": 25.5,
    "y": 62.8,
    "l": 18.4,
    "h": 4.4
   },
   "nouveau": {
    "x": 25.5,
    "y": 68,
    "l": 18.4,
    "h": 4.4
   },
   "couper": {
    "x": 25.5,
    "y": 73.2,
    "l": 18.4,
    "h": 4.4
   },
   "publie": {
    "x": 46.6,
    "y": 35,
    "l": 50.2,
    "h": 2
   },
   "interrupteurs": {
    "x": 91.2,
    "y": 39.5,
    "l": 5.6,
    "h": 4.4
   },
   "voir": {
    "x": 63.4,
    "y": 95.9,
    "l": 13.9,
    "h": 4.4
   }
  }
 },
 "espace": {
  "fichier": "espace.webp",
  "largeur": 1280,
  "hauteur": 900,
  "reperes": {
   "menu": {
    "x": 1.9,
    "y": 10.3,
    "l": 18.1,
    "h": 44.1
   },
   "premiers": {
    "x": 22.8,
    "y": 20,
    "l": 75.3,
    "h": 10.6
   },
   "aujourdhui": {
    "x": 22.8,
    "y": 32.8,
    "l": 44.8,
    "h": 62.6
   },
   "noter": {
    "x": 33,
    "y": 57.6,
    "l": 13.7,
    "h": 4.9
   },
   "projeter": {
    "x": 47.4,
    "y": 57.6,
    "l": 9.3,
    "h": 4.9
   },
   "avenir": {
    "x": 69.2,
    "y": 32.8,
    "l": 28.9,
    "h": 44.8
   },
   "annoncer": {
    "x": 71,
    "y": 62.9,
    "l": 25.3,
    "h": 12.3
   }
  }
 },
 "evaluation": {
  "fichier": "evaluation.webp",
  "largeur": 1280,
  "hauteur": 1000,
  "reperes": {
   "nom": {
    "x": 9.5,
    "y": 26.3,
    "l": 62.5,
    "h": 1.8
   },
   "chapitres": {
    "x": 8,
    "y": 57.9,
    "l": 90.2,
    "h": 26.2
   },
   "evaluationExamen": {
    "x": 9.5,
    "y": 78.7,
    "l": 7.4,
    "h": 3.8
   },
   "series": {
    "x": 41.6,
    "y": 78.8,
    "l": 2.8,
    "h": 3.6
   },
   "catalogue": {
    "x": 8,
    "y": 91.5,
    "l": 58.6,
    "h": 152.4
   }
  }
 },
 "evaluation-options": {
  "fichier": "evaluation-options.webp",
  "largeur": 1280,
  "hauteur": 900,
  "reperes": {
   "options": {
    "x": 70.1,
    "y": 43.4,
    "l": 26.4,
    "h": 45.3
   },
   "amenagee": {
    "x": 71.3,
    "y": 50.8,
    "l": 24.1,
    "h": 3.6
   },
   "generer": {
    "x": 70.1,
    "y": 81.9,
    "l": 26.4,
    "h": 5.6
   },
   "enregistrer": {
    "x": 83.6,
    "y": 88.3,
    "l": 12.9,
    "h": 7.6
   }
  }
 },
 "examen": {
  "fichier": "examen.webp",
  "largeur": 1280,
  "hauteur": 900,
  "reperes": {
   "examen": {
    "x": 16.9,
    "y": 45.9,
    "l": 6.2,
    "h": 4.3
   },
   "parties": {
    "x": 8,
    "y": 60.2,
    "l": 58.4,
    "h": 8.1
   }
  }
 },
 "exercice": {
  "fichier": "exercice.webp",
  "largeur": 1280,
  "hauteur": 900,
  "reperes": {
   "menu": {
    "x": 1.9,
    "y": 9.9,
    "l": 4.7,
    "h": 49
   },
   "entete": {
    "x": 8,
    "y": 63,
    "l": 90.2,
    "h": 28.6
   },
   "catalogue": {
    "x": 8,
    "y": 99.9,
    "l": 58.6,
    "h": 169.3
   },
   "feuille": {
    "x": 8,
    "y": 22,
    "l": 90.2,
    "h": 30.1
   }
  }
 },
 "ga-3d-deux-droites": {
  "fichier": "ga-3d-deux-droites.webp",
  "largeur": 1010,
  "hauteur": 606,
  "reperes": {}
 },
 "ga-3d-objets": {
  "fichier": "ga-3d-objets.webp",
  "largeur": 1000,
  "hauteur": 600,
  "reperes": {}
 },
 "ga-3d-ombre": {
  "fichier": "ga-3d-ombre.webp",
  "largeur": 1010,
  "hauteur": 606,
  "reperes": {}
 },
 "ga-3d-patron": {
  "fichier": "ga-3d-patron.webp",
  "largeur": 1000,
  "hauteur": 600,
  "reperes": {}
 },
 "ga-3d-quatre-vues": {
  "fichier": "ga-3d-quatre-vues.webp",
  "largeur": 1280,
  "hauteur": 720,
  "reperes": {}
 },
 "ga-3d-relation-cone": {
  "fichier": "ga-3d-relation-cone.webp",
  "largeur": 1010,
  "hauteur": 606,
  "reperes": {}
 },
 "ga-3d-relation-sphere": {
  "fichier": "ga-3d-relation-sphere.webp",
  "largeur": 1010,
  "hauteur": 606,
  "reperes": {}
 },
 "ga-3d-section": {
  "fichier": "ga-3d-section.webp",
  "largeur": 1000,
  "hauteur": 600,
  "reperes": {}
 },
 "ga-3d-solide-cone": {
  "fichier": "ga-3d-solide-cone.webp",
  "largeur": 1000,
  "hauteur": 600,
  "reperes": {}
 },
 "ga-3d-solide-coneDouble": {
  "fichier": "ga-3d-solide-coneDouble.webp",
  "largeur": 1000,
  "hauteur": 600,
  "reperes": {}
 },
 "ga-3d-solide-cube": {
  "fichier": "ga-3d-solide-cube.webp",
  "largeur": 1000,
  "hauteur": 600,
  "reperes": {}
 },
 "ga-3d-solide-cylindre": {
  "fichier": "ga-3d-solide-cylindre.webp",
  "largeur": 1000,
  "hauteur": 600,
  "reperes": {}
 },
 "ga-3d-solide-octaedre": {
  "fichier": "ga-3d-solide-octaedre.webp",
  "largeur": 1000,
  "hauteur": 600,
  "reperes": {}
 },
 "ga-3d-solide-pave": {
  "fichier": "ga-3d-solide-pave.webp",
  "largeur": 1000,
  "hauteur": 600,
  "reperes": {}
 },
 "ga-3d-solide-prisme": {
  "fichier": "ga-3d-solide-prisme.webp",
  "largeur": 1000,
  "hauteur": 600,
  "reperes": {}
 },
 "ga-3d-solide-pyramide": {
  "fichier": "ga-3d-solide-pyramide.webp",
  "largeur": 1000,
  "hauteur": 600,
  "reperes": {}
 },
 "ga-3d-solide-sphere": {
  "fichier": "ga-3d-solide-sphere.webp",
  "largeur": 1000,
  "hauteur": 600,
  "reperes": {}
 },
 "ga-3d-solide-tetraedre": {
  "fichier": "ga-3d-solide-tetraedre.webp",
  "largeur": 1000,
  "hauteur": 600,
  "reperes": {}
 },
 "ga-3d-surface-onde": {
  "fichier": "ga-3d-surface-onde.webp",
  "largeur": 1010,
  "hauteur": 606,
  "reperes": {}
 },
 "ga-3d-surface-selle": {
  "fichier": "ga-3d-surface-selle.webp",
  "largeur": 1010,
  "hauteur": 606,
  "reperes": {}
 },
 "ga-3d-trois-plans": {
  "fichier": "ga-3d-trois-plans.webp",
  "largeur": 1010,
  "hauteur": 606,
  "reperes": {}
 },
 "ga-co-equilibree": {
  "fichier": "ga-co-equilibree.webp",
  "largeur": 1188,
  "hauteur": 860,
  "reperes": {}
 },
 "ga-co-evaluation": {
  "fichier": "ga-co-evaluation.webp",
  "largeur": 800,
  "hauteur": 1000,
  "reperes": {}
 },
 "ga-co-examen": {
  "fichier": "ga-co-examen.webp",
  "largeur": 800,
  "hauteur": 1000,
  "reperes": {}
 },
 "ga-co-feuille": {
  "fichier": "ga-co-feuille.webp",
  "largeur": 800,
  "hauteur": 1000,
  "reperes": {}
 },
 "ga-co-mesure": {
  "fichier": "ga-co-mesure.webp",
  "largeur": 1188,
  "hauteur": 860,
  "reperes": {}
 },
 "ga-co-notions": {
  "fichier": "ga-co-notions.webp",
  "largeur": 1188,
  "hauteur": 860,
  "reperes": {}
 },
 "ga-co-preparer": {
  "fichier": "ga-co-preparer.webp",
  "largeur": 1188,
  "hauteur": 860,
  "reperes": {}
 },
 "ga-co-series": {
  "fichier": "ga-co-series.webp",
  "largeur": 1178,
  "hauteur": 475,
  "reperes": {}
 },
 "ga-fond-carreaux-grands": {
  "fichier": "ga-fond-carreaux-grands.webp",
  "largeur": 1280,
  "hauteur": 720,
  "reperes": {}
 },
 "ga-fond-carreaux-petits": {
  "fichier": "ga-fond-carreaux-petits.webp",
  "largeur": 1280,
  "hauteur": 720,
  "reperes": {}
 },
 "ga-fond-espace": {
  "fichier": "ga-fond-espace.webp",
  "largeur": 1280,
  "hauteur": 720,
  "reperes": {}
 },
 "ga-fond-pointe": {
  "fichier": "ga-fond-pointe.webp",
  "largeur": 1280,
  "hauteur": 720,
  "reperes": {}
 },
 "ga-fond-quadrille": {
  "fichier": "ga-fond-quadrille.webp",
  "largeur": 1280,
  "hauteur": 720,
  "reperes": {}
 },
 "ga-fond-repere": {
  "fichier": "ga-fond-repere.webp",
  "largeur": 1280,
  "hauteur": 720,
  "reperes": {}
 },
 "ga-fond-repereVierge": {
  "fichier": "ga-fond-repereVierge.webp",
  "largeur": 1280,
  "hauteur": 720,
  "reperes": {}
 },
 "ga-fond-uni": {
  "fichier": "ga-fond-uni.webp",
  "largeur": 1280,
  "hauteur": 720,
  "reperes": {}
 },
 "ga-gab-arbre": {
  "fichier": "ga-gab-arbre.webp",
  "largeur": 780,
  "hauteur": 496,
  "reperes": {}
 },
 "ga-gab-cadre": {
  "fichier": "ga-gab-cadre.webp",
  "largeur": 1004,
  "hauteur": 282,
  "reperes": {}
 },
 "ga-gab-cercle": {
  "fichier": "ga-gab-cercle.webp",
  "largeur": 704,
  "hauteur": 604,
  "reperes": {}
 },
 "ga-gab-composition": {
  "fichier": "ga-gab-composition.webp",
  "largeur": 1138,
  "hauteur": 486,
  "reperes": {}
 },
 "ga-gab-deuxVariables": {
  "fichier": "ga-gab-deuxVariables.webp",
  "largeur": 704,
  "hauteur": 436,
  "reperes": {}
 },
 "ga-gab-dichotomie": {
  "fichier": "ga-gab-dichotomie.webp",
  "largeur": 1128,
  "hauteur": 396,
  "reperes": {}
 },
 "ga-gab-doubleEntree": {
  "fichier": "ga-gab-doubleEntree.webp",
  "largeur": 664,
  "hauteur": 376,
  "reperes": {}
 },
 "ga-gab-droite": {
  "fichier": "ga-gab-droite.webp",
  "largeur": 1164,
  "hauteur": 194,
  "reperes": {}
 },
 "ga-gab-gauss": {
  "fichier": "ga-gab-gauss.webp",
  "largeur": 883,
  "hauteur": 511,
  "reperes": {}
 },
 "ga-gab-histogramme": {
  "fichier": "ga-gab-histogramme.webp",
  "largeur": 724,
  "hauteur": 544,
  "reperes": {}
 },
 "ga-gab-horner": {
  "fichier": "ga-gab-horner.webp",
  "largeur": 626,
  "hauteur": 264,
  "reperes": {}
 },
 "ga-gab-libre": {
  "fichier": "ga-gab-libre.webp",
  "largeur": 504,
  "hauteur": 216,
  "reperes": {}
 },
 "ga-gab-loi": {
  "fichier": "ga-gab-loi.webp",
  "largeur": 820,
  "hauteur": 216,
  "reperes": {}
 },
 "ga-gab-moustaches": {
  "fichier": "ga-gab-moustaches.webp",
  "largeur": 1174,
  "hauteur": 352,
  "reperes": {}
 },
 "ga-gab-multiplicatif": {
  "fichier": "ga-gab-multiplicatif.webp",
  "largeur": 926,
  "hauteur": 272,
  "reperes": {}
 },
 "ga-gab-pascal": {
  "fichier": "ga-gab-pascal.webp",
  "largeur": 676,
  "hauteur": 414,
  "reperes": {}
 },
 "ga-gab-signes": {
  "fichier": "ga-gab-signes.webp",
  "largeur": 878,
  "hauteur": 312,
  "reperes": {}
 },
 "ga-gab-solutions": {
  "fichier": "ga-gab-solutions.webp",
  "largeur": 823,
  "hauteur": 445,
  "reperes": {}
 },
 "ga-gab-statistique": {
  "fichier": "ga-gab-statistique.webp",
  "largeur": 844,
  "hauteur": 216,
  "reperes": {}
 },
 "ga-gab-triangle": {
  "fichier": "ga-gab-triangle.webp",
  "largeur": 865,
  "hauteur": 463,
  "reperes": {}
 },
 "ga-gab-valeurs": {
  "fichier": "ga-gab-valeurs.webp",
  "largeur": 624,
  "hauteur": 152,
  "reperes": {}
 },
 "ga-gab-variations": {
  "fichier": "ga-gab-variations.webp",
  "largeur": 732,
  "hauteur": 316,
  "reperes": {}
 },
 "ga-gab-venn": {
  "fichier": "ga-gab-venn.webp",
  "largeur": 584,
  "hauteur": 474,
  "reperes": {}
 },
 "ga-imp-amenagee": {
  "fichier": "ga-imp-amenagee.webp",
  "largeur": 1240,
  "hauteur": 566,
  "reperes": {}
 },
 "ga-imp-cartouche": {
  "fichier": "ga-imp-cartouche.webp",
  "largeur": 1240,
  "hauteur": 566,
  "reperes": {}
 },
 "ga-imp-completer": {
  "fichier": "ga-imp-completer.webp",
  "largeur": 1240,
  "hauteur": 566,
  "reperes": {}
 },
 "ga-imp-entier": {
  "fichier": "ga-imp-entier.webp",
  "largeur": 1240,
  "hauteur": 566,
  "reperes": {}
 },
 "ga-imp-essentiel": {
  "fichier": "ga-imp-essentiel.webp",
  "largeur": 1240,
  "hauteur": 566,
  "reperes": {}
 },
 "ga-imp-formulaire": {
  "fichier": "ga-imp-formulaire.webp",
  "largeur": 1190,
  "hauteur": 566,
  "reperes": {}
 },
 "ga-imp-grande": {
  "fichier": "ga-imp-grande.webp",
  "largeur": 1240,
  "hauteur": 566,
  "reperes": {}
 },
 "ga-imp-lexique": {
  "fichier": "ga-imp-lexique.webp",
  "largeur": 1240,
  "hauteur": 566,
  "reperes": {}
 },
 "ga-imp-noir-blanc": {
  "fichier": "ga-imp-noir-blanc.webp",
  "largeur": 1240,
  "hauteur": 566,
  "reperes": {}
 },
 "ga-imp-nom": {
  "fichier": "ga-imp-nom.webp",
  "largeur": 1240,
  "hauteur": 566,
  "reperes": {}
 },
 "ga-imp-page-garde": {
  "fichier": "ga-imp-page-garde.webp",
  "largeur": 1240,
  "hauteur": 566,
  "reperes": {}
 },
 "ga-imp-points": {
  "fichier": "ga-imp-points.webp",
  "largeur": 1240,
  "hauteur": 566,
  "reperes": {}
 },
 "ga-imp-sais-tu": {
  "fichier": "ga-imp-sais-tu.webp",
  "largeur": 1240,
  "hauteur": 566,
  "reperes": {}
 },
 "ga-imp-sans-solution": {
  "fichier": "ga-imp-sans-solution.webp",
  "largeur": 1240,
  "hauteur": 566,
  "reperes": {}
 },
 "ga-imp-saut-points": {
  "fichier": "ga-imp-saut-points.webp",
  "largeur": 1240,
  "hauteur": 566,
  "reperes": {}
 },
 "ga-ins-calculatrice": {
  "fichier": "ga-ins-calculatrice.webp",
  "largeur": 1280,
  "hauteur": 720,
  "reperes": {}
 },
 "ga-ins-compas": {
  "fichier": "ga-ins-compas.webp",
  "largeur": 1280,
  "hauteur": 720,
  "reperes": {}
 },
 "ga-ins-copier": {
  "fichier": "ga-ins-copier.webp",
  "largeur": 1280,
  "hauteur": 720,
  "reperes": {}
 },
 "ga-ins-epaisseurs": {
  "fichier": "ga-ins-epaisseurs.webp",
  "largeur": 1280,
  "hauteur": 720,
  "reperes": {}
 },
 "ga-ins-equerre": {
  "fichier": "ga-ins-equerre.webp",
  "largeur": 1280,
  "hauteur": 720,
  "reperes": {}
 },
 "ga-ins-formes": {
  "fichier": "ga-ins-formes.webp",
  "largeur": 1280,
  "hauteur": 720,
  "reperes": {}
 },
 "ga-ins-gomme": {
  "fichier": "ga-ins-gomme.webp",
  "largeur": 1280,
  "hauteur": 720,
  "reperes": {}
 },
 "ga-ins-minuteur": {
  "fichier": "ga-ins-minuteur.webp",
  "largeur": 1280,
  "hauteur": 720,
  "reperes": {}
 },
 "ga-ins-nuancier": {
  "fichier": "ga-ins-nuancier.webp",
  "largeur": 1280,
  "hauteur": 720,
  "reperes": {}
 },
 "ga-ins-stylo": {
  "fichier": "ga-ins-stylo.webp",
  "largeur": 1280,
  "hauteur": 720,
  "reperes": {}
 },
 "ga-ins-surligneur": {
  "fichier": "ga-ins-surligneur.webp",
  "largeur": 1280,
  "hauteur": 720,
  "reperes": {}
 },
 "ga-ins-texte": {
  "fichier": "ga-ins-texte.webp",
  "largeur": 1280,
  "hauteur": 720,
  "reperes": {}
 },
 "ga-lec-atkinson": {
  "fichier": "ga-lec-atkinson.webp",
  "largeur": 780,
  "hauteur": 1328,
  "reperes": {}
 },
 "ga-lec-confort": {
  "fichier": "ga-lec-confort.webp",
  "largeur": 780,
  "hauteur": 1328,
  "reperes": {}
 },
 "ga-lec-contraste": {
  "fichier": "ga-lec-contraste.webp",
  "largeur": 780,
  "hauteur": 1328,
  "reperes": {}
 },
 "ga-lec-correspondances": {
  "fichier": "ga-lec-correspondances.webp",
  "largeur": 780,
  "hauteur": 1328,
  "reperes": {}
 },
 "ga-lec-creme": {
  "fichier": "ga-lec-creme.webp",
  "largeur": 780,
  "hauteur": 1328,
  "reperes": {}
 },
 "ga-lec-dys": {
  "fichier": "ga-lec-dys.webp",
  "largeur": 780,
  "hauteur": 1328,
  "reperes": {}
 },
 "ga-lec-grand": {
  "fichier": "ga-lec-grand.webp",
  "largeur": 780,
  "hauteur": 1328,
  "reperes": {}
 },
 "ga-lec-guides": {
  "fichier": "ga-lec-guides.webp",
  "largeur": 780,
  "hauteur": 1328,
  "reperes": {}
 },
 "ga-lec-loupe": {
  "fichier": "ga-lec-loupe.webp",
  "largeur": 780,
  "hauteur": 1328,
  "reperes": {}
 },
 "ga-lec-masque": {
  "fichier": "ga-lec-masque.webp",
  "largeur": 780,
  "hauteur": 1328,
  "reperes": {}
 },
 "ga-lec-opendyslexic": {
  "fichier": "ga-lec-opendyslexic.webp",
  "largeur": 780,
  "hauteur": 1328,
  "reperes": {}
 },
 "ga-lec-regle": {
  "fichier": "ga-lec-regle.webp",
  "largeur": 780,
  "hauteur": 1328,
  "reperes": {}
 },
 "ga-lec-signes": {
  "fichier": "ga-lec-signes.webp",
  "largeur": 780,
  "hauteur": 1328,
  "reperes": {}
 },
 "ga-lec-site": {
  "fichier": "ga-lec-site.webp",
  "largeur": 780,
  "hauteur": 1328,
  "reperes": {}
 },
 "ga-lec-sombre": {
  "fichier": "ga-lec-sombre.webp",
  "largeur": 780,
  "hauteur": 1328,
  "reperes": {}
 },
 "ga-lec-unbloc": {
  "fichier": "ga-lec-unbloc.webp",
  "largeur": 780,
  "hauteur": 1328,
  "reperes": {}
 },
 "ga-lec-voix": {
  "fichier": "ga-lec-voix.webp",
  "largeur": 780,
  "hauteur": 1328,
  "reperes": {}
 },
 "ga-op-amenagee": {
  "fichier": "ga-op-amenagee.webp",
  "largeur": 800,
  "hauteur": 1000,
  "reperes": {}
 },
 "ga-op-corrige": {
  "fichier": "ga-op-corrige.webp",
  "largeur": 800,
  "hauteur": 1000,
  "reperes": {}
 },
 "ga-op-deux-colonnes": {
  "fichier": "ga-op-deux-colonnes.webp",
  "largeur": 800,
  "hauteur": 1000,
  "reperes": {}
 },
 "ga-op-duree": {
  "fichier": "ga-op-duree.webp",
  "largeur": 800,
  "hauteur": 420,
  "reperes": {}
 },
 "ga-op-formulaire": {
  "fichier": "ga-op-formulaire.webp",
  "largeur": 800,
  "hauteur": 1000,
  "reperes": {}
 },
 "ga-op-grille": {
  "fichier": "ga-op-grille.webp",
  "largeur": 800,
  "hauteur": 1000,
  "reperes": {}
 },
 "ga-op-je-verifie": {
  "fichier": "ga-op-je-verifie.webp",
  "largeur": 800,
  "hauteur": 1000,
  "reperes": {}
 },
 "ga-op-titres": {
  "fichier": "ga-op-titres.webp",
  "largeur": 800,
  "hauteur": 1000,
  "reperes": {}
 },
 "ga-op-word": {
  "fichier": "ga-op-word.webp",
  "largeur": 1178,
  "hauteur": 309,
  "reperes": {}
 },
 "gabarit-menu": {
  "fichier": "gabarit-menu.webp",
  "largeur": 1280,
  "hauteur": 720,
  "reperes": {
   "blanc": {
    "x": 53.3,
    "y": 93.1,
    "l": 3.4,
    "h": 6.1
   },
   "gabarit": {
    "x": 21.3,
    "y": 1.8,
    "l": 9,
    "h": 6.1
   },
   "menu": {
    "x": 1.3,
    "y": 10.7,
    "l": 47.8,
    "h": 68.6
   },
   "signes": {
    "x": 1.3,
    "y": 13.2,
    "l": 15.8,
    "h": 6.1
   },
   "reglages": {
    "x": 49.9,
    "y": 10.7,
    "l": 23.4,
    "h": 68.6
   },
   "poser": {
    "x": 50.9,
    "y": 53.8,
    "l": 22.1,
    "h": 6.1
   },
   "fond": {
    "x": 17,
    "y": 1.8,
    "l": 4.1,
    "h": 6.1
   }
  }
 },
 "gabarit-signes": {
  "fichier": "gabarit-signes.webp",
  "largeur": 1280,
  "hauteur": 720,
  "reperes": {
   "gabarit": {
    "x": 21.3,
    "y": 1.8,
    "l": 9,
    "h": 6.1
   },
   "objet": {
    "x": 16.6,
    "y": 18.1,
    "l": 66.7,
    "h": 40
   },
   "clavier": {
    "x": 60.2,
    "y": 58,
    "l": 39.5,
    "h": 32.4
   }
  }
 },
 "horaire": {
  "fichier": "horaire.webp",
  "largeur": 1280,
  "hauteur": 900,
  "reperes": {
   "grille": {
    "x": 24.8,
    "y": 35.5,
    "l": 12.2,
    "h": 5.2
   },
   "semaine": {
    "x": 24.8,
    "y": 42.5,
    "l": 71.4,
    "h": 55.2
   }
  }
 },
 "horaire-grille": {
  "fichier": "horaire-grille.webp",
  "largeur": 1280,
  "hauteur": 900,
  "reperes": {
   "debut": {
    "x": 26.1,
    "y": 35.5,
    "l": 22.1,
    "h": 2.8
   },
   "h0": {
    "x": 26.1,
    "y": 46.3,
    "l": 68.8,
    "h": 4.9
   },
   "pauses": {
    "x": 26.1,
    "y": 58,
    "l": 4.4,
    "h": 2.1
   },
   "mercredi": {
    "x": 26.1,
    "y": 89.3,
    "l": 26.6,
    "h": 2.8
   }
  }
 },
 "imprimer": {
  "fichier": "imprimer.webp",
  "largeur": 1280,
  "hauteur": 900,
  "reperes": {
   "quoi": {
    "x": 2.8,
    "y": 24.1,
    "l": 64.4,
    "h": 23
   },
   "points": {
    "x": 16.6,
    "y": 30.8,
    "l": 11.7,
    "h": 14.4
   },
   "dansChaque": {
    "x": 2.8,
    "y": 48.9,
    "l": 64.4,
    "h": 66.6
   },
   "apercu": {
    "x": 70.4,
    "y": 25.9,
    "l": 5.4,
    "h": 3.5
   },
   "imprimer": {
    "x": 70.4,
    "y": 81.3,
    "l": 25.5,
    "h": 5.3
   },
   "telecharger": {
    "x": 70.4,
    "y": 87.5,
    "l": 25.5,
    "h": 5.3
   }
  }
 },
 "imprimer-completer": {
  "fichier": "imprimer-completer.webp",
  "largeur": 1280,
  "hauteur": 900,
  "reperes": {
   "completer": {
    "x": 2.8,
    "y": 66,
    "l": 64.4,
    "h": 51.5
   },
   "imprimer": {
    "x": 70.4,
    "y": 61.5,
    "l": 25.5,
    "h": 5.3
   },
   "telecharger": {
    "x": 70.4,
    "y": 73.9,
    "l": 25.5,
    "h": 5.3
   }
  }
 },
 "instruments": {
  "fichier": "instruments.webp",
  "largeur": 1280,
  "hauteur": 720,
  "reperes": {
   "barre": {
    "x": 0,
    "y": 92.2,
    "l": 100,
    "h": 7.8
   },
   "copier": {
    "x": 25.7,
    "y": 93.1,
    "l": 3.4,
    "h": 6.1
   },
   "stylo": {
    "x": 29.5,
    "y": 93.1,
    "l": 3.4,
    "h": 6.1
   },
   "texte": {
    "x": 33.2,
    "y": 93.1,
    "l": 3.4,
    "h": 6.1
   },
   "equerre": {
    "x": 37,
    "y": 93.1,
    "l": 3.4,
    "h": 6.1
   },
   "compas": {
    "x": 40.7,
    "y": 93.1,
    "l": 3.4,
    "h": 6.1
   },
   "calculatrice": {
    "x": 44.5,
    "y": 93.1,
    "l": 3.4,
    "h": 6.1
   },
   "minuteur": {
    "x": 49.5,
    "y": 93.1,
    "l": 3.4,
    "h": 6.1
   },
   "blanc": {
    "x": 53.3,
    "y": 93.1,
    "l": 3.4,
    "h": 6.1
   },
   "ensemble": {
    "x": 57,
    "y": 93.1,
    "l": 3.4,
    "h": 6.1
   },
   "telecharger": {
    "x": 60.8,
    "y": 93.1,
    "l": 3.4,
    "h": 6.1
   },
   "plein": {
    "x": 64.5,
    "y": 93.1,
    "l": 3.4,
    "h": 6.1
   },
   "video": {
    "x": 68.3,
    "y": 93.1,
    "l": 3.4,
    "h": 6.1
   },
   "participation": {
    "x": 72,
    "y": 93.1,
    "l": 4.1,
    "h": 6.1
   },
   "suivant": {
    "x": 90.5,
    "y": 93.1,
    "l": 3.4,
    "h": 6.1
   },
   "quitter": {
    "x": 95.6,
    "y": 93.1,
    "l": 3.4,
    "h": 6.1
   },
   "equerreObjet": {
    "x": 0,
    "y": 0,
    "l": 100,
    "h": 100
   },
   "calculatriceObjet": {
    "x": 71.9,
    "y": 3.3,
    "l": 26.3,
    "h": 76.5
   }
  }
 },
 "lanceur": {
  "fichier": "lanceur.webp",
  "largeur": 686,
  "hauteur": 1638,
  "reperes": {
   "points": {
    "x": 9.2,
    "y": 7.4,
    "l": 81.6,
    "h": 41.8
   },
   "inclure": {
    "x": 9.2,
    "y": 49.9,
    "l": 81.6,
    "h": 20.8
   },
   "ecran": {
    "x": 9.2,
    "y": 71.5,
    "l": 81.6,
    "h": 4
   },
   "deux": {
    "x": 23.4,
    "y": 72.8,
    "l": 56.7,
    "h": 2.7
   },
   "classe": {
    "x": 9.2,
    "y": 77.5,
    "l": 81.6,
    "h": 4.4
   },
   "lancer": {
    "x": 9.2,
    "y": 84.5,
    "l": 81.6,
    "h": 3.2
   },
   "telecharger": {
    "x": 9.2,
    "y": 88.4,
    "l": 40.2,
    "h": 2.9
   }
  }
 },
 "na-annees": {
  "fichier": "na-annees.webp",
  "largeur": 1280,
  "hauteur": 900,
  "reperes": {
   "annees": {
    "x": 22.8,
    "y": 58.1,
    "l": 75.3,
    "h": 23.2
   },
   "lien": {
    "x": 38.9,
    "y": 84,
    "l": 21.5,
    "h": 4.9
   }
  }
 },
 "na-assistant": {
  "fichier": "na-assistant.webp",
  "largeur": 990,
  "hauteur": 557,
  "reperes": {}
 },
 "na-etape-1": {
  "fichier": "na-etape-1.webp",
  "largeur": 1280,
  "hauteur": 1180,
  "reperes": {
   "cases": {
    "x": 24.6,
    "y": 38.9,
    "l": 71.7,
    "h": 26.2
   },
   "suivant": {
    "x": 88.3,
    "y": 71.8,
    "l": 8,
    "h": 4.1
   },
   "etapes": {
    "x": 22.8,
    "y": 19.8,
    "l": 75.3,
    "h": 2.5
   }
  }
 },
 "na-etape-2": {
  "fichier": "na-etape-2.webp",
  "largeur": 1280,
  "hauteur": 1000,
  "reperes": {
   "ajouter": {
    "x": 24.6,
    "y": 80,
    "l": 20,
    "h": 4.8
   },
   "annotations": {
    "x": 25.8,
    "y": 62,
    "l": 69.4,
    "h": 4.4
   },
   "nom": {
    "x": 25.8,
    "y": 52.8,
    "l": 25.8,
    "h": 5
   }
  }
 },
 "noter": {
  "fichier": "noter.webp",
  "largeur": 1280,
  "hauteur": 900,
  "reperes": {
   "panneau": {
    "x": 57.8,
    "y": 0,
    "l": 42.2,
    "h": 100
   },
   "matiere": {
    "x": 59.8,
    "y": 13.6,
    "l": 38.3,
    "h": 5.8
   },
   "remarque": {
    "x": 59.8,
    "y": 35.6,
    "l": 38.3,
    "h": 5.8
   },
   "devoir": {
    "x": 59.8,
    "y": 21,
    "l": 38.3,
    "h": 5.8
   },
   "evaluation": {
    "x": 59.8,
    "y": 28.3,
    "l": 38.3,
    "h": 5.8
   },
   "enregistrerCopier": {
    "x": 71.1,
    "y": 93.3,
    "l": 13.7,
    "h": 4.9
   },
   "enregistrer": {
    "x": 85.6,
    "y": 93.3,
    "l": 12.5,
    "h": 4.9
   }
  }
 },
 "pa-3d-cachees": {
  "fichier": "pa-3d-cachees.webp",
  "largeur": 1280,
  "hauteur": 720,
  "reperes": {
   "panneau": {
    "x": 0.8,
    "y": 16.4,
    "l": 41.4,
    "h": 46.1
   }
  }
 },
 "pa-3d-objets": {
  "fichier": "pa-3d-objets.webp",
  "largeur": 1280,
  "hauteur": 720,
  "reperes": {
   "panneau": {
    "x": 0.8,
    "y": 16.4,
    "l": 41.4,
    "h": 61.1
   }
  }
 },
 "pa-3d-patron": {
  "fichier": "pa-3d-patron.webp",
  "largeur": 1280,
  "hauteur": 720,
  "reperes": {}
 },
 "pa-3d-positions": {
  "fichier": "pa-3d-positions.webp",
  "largeur": 1280,
  "hauteur": 720,
  "reperes": {
   "panneau": {
    "x": 0.8,
    "y": 16.4,
    "l": 41.4,
    "h": 63.9
   }
  }
 },
 "pa-3d-solides": {
  "fichier": "pa-3d-solides.webp",
  "largeur": 1280,
  "hauteur": 720,
  "reperes": {
   "panneau": {
    "x": 0.8,
    "y": 16.4,
    "l": 41.4,
    "h": 63.9
   }
  }
 },
 "pa-3d-surface": {
  "fichier": "pa-3d-surface.webp",
  "largeur": 1280,
  "hauteur": 720,
  "reperes": {
   "panneau": {
    "x": 0.8,
    "y": 16.4,
    "l": 41.4,
    "h": 57.2
   }
  }
 },
 "pa-3d-vues": {
  "fichier": "pa-3d-vues.webp",
  "largeur": 1280,
  "hauteur": 720,
  "reperes": {
   "vues": {
    "x": 27.3,
    "y": 80.8,
    "l": 45.4,
    "h": 7.5
   }
  }
 },
 "pa-atelier": {
  "fichier": "pa-atelier.webp",
  "largeur": 1280,
  "hauteur": 720,
  "reperes": {}
 },
 "pa-blanc": {
  "fichier": "pa-blanc.webp",
  "largeur": 1280,
  "hauteur": 720,
  "reperes": {
   "fond": {
    "x": 17,
    "y": 1.8,
    "l": 4.1,
    "h": 6.1
   }
  }
 },
 "pa-choix-pages": {
  "fichier": "pa-choix-pages.webp",
  "largeur": 1280,
  "hauteur": 720,
  "reperes": {
   "panneau": {
    "x": 6.3,
    "y": 2.2,
    "l": 87.5,
    "h": 95.6
   },
   "raccourcis": {
    "x": 8.1,
    "y": 17.3,
    "l": 83.8,
    "h": 6.1
   },
   "point": {
    "x": 76.5,
    "y": 28,
    "l": 15.4,
    "h": 6.1
   },
   "valider": {
    "x": 75,
    "y": 89.4,
    "l": 16.9,
    "h": 6.1
   }
  }
 },
 "pa-classes": {
  "fichier": "pa-classes.webp",
  "largeur": 760,
  "hauteur": 427,
  "reperes": {}
 },
 "pa-copier": {
  "fichier": "pa-copier.webp",
  "largeur": 1280,
  "hauteur": 720,
  "reperes": {}
 },
 "pa-deux-ecrans": {
  "fichier": "pa-deux-ecrans.webp",
  "largeur": 1280,
  "hauteur": 720,
  "reperes": {}
 },
 "pa-diapo": {
  "fichier": "pa-diapo.webp",
  "largeur": 1280,
  "hauteur": 720,
  "reperes": {}
 },
 "pa-ev-amenagee": {
  "fichier": "pa-ev-amenagee.webp",
  "largeur": 900,
  "hauteur": 506,
  "reperes": {}
 },
 "pa-ev-catalogue": {
  "fichier": "pa-ev-catalogue.webp",
  "largeur": 960,
  "hauteur": 540,
  "reperes": {}
 },
 "pa-ev-connaitre": {
  "fichier": "pa-ev-connaitre.webp",
  "largeur": 900,
  "hauteur": 506,
  "reperes": {}
 },
 "pa-ev-document": {
  "fichier": "pa-ev-document.webp",
  "largeur": 1202,
  "hauteur": 676,
  "reperes": {}
 },
 "pa-ev-documents": {
  "fichier": "pa-ev-documents.webp",
  "largeur": 1202,
  "hauteur": 676,
  "reperes": {}
 },
 "pa-ev-grille": {
  "fichier": "pa-ev-grille.webp",
  "largeur": 900,
  "hauteur": 506,
  "reperes": {}
 },
 "pa-ev-options": {
  "fichier": "pa-ev-options.webp",
  "largeur": 1200,
  "hauteur": 674,
  "reperes": {}
 },
 "pa-ev-periode": {
  "fichier": "pa-ev-periode.webp",
  "largeur": 1202,
  "hauteur": 676,
  "reperes": {}
 },
 "pa-ev-points": {
  "fichier": "pa-ev-points.webp",
  "largeur": 960,
  "hauteur": 540,
  "reperes": {}
 },
 "pa-ev-series": {
  "fichier": "pa-ev-series.webp",
  "largeur": 900,
  "hauteur": 506,
  "reperes": {}
 },
 "pa-ev-versions": {
  "fichier": "pa-ev-versions.webp",
  "largeur": 760,
  "hauteur": 427,
  "reperes": {}
 },
 "pa-examen": {
  "fichier": "pa-examen.webp",
  "largeur": 1160,
  "hauteur": 652,
  "reperes": {}
 },
 "pa-exemples": {
  "fichier": "pa-exemples.webp",
  "largeur": 1280,
  "hauteur": 720,
  "reperes": {}
 },
 "pa-exercice": {
  "fichier": "pa-exercice.webp",
  "largeur": 1280,
  "hauteur": 720,
  "reperes": {}
 },
 "pa-feuille-amenagee": {
  "fichier": "pa-feuille-amenagee.webp",
  "largeur": 900,
  "hauteur": 506,
  "reperes": {}
 },
 "pa-feuille-corrige": {
  "fichier": "pa-feuille-corrige.webp",
  "largeur": 780,
  "hauteur": 438,
  "reperes": {}
 },
 "pa-feuille-niveaux": {
  "fichier": "pa-feuille-niveaux.webp",
  "largeur": 1110,
  "hauteur": 624,
  "reperes": {}
 },
 "pa-feuille-qr": {
  "fichier": "pa-feuille-qr.webp",
  "largeur": 780,
  "hauteur": 438,
  "reperes": {}
 },
 "pa-generateur": {
  "fichier": "pa-generateur.webp",
  "largeur": 1280,
  "hauteur": 720,
  "reperes": {}
 },
 "pa-imp-completer": {
  "fichier": "pa-imp-completer.webp",
  "largeur": 900,
  "hauteur": 506,
  "reperes": {}
 },
 "pa-imp-dans": {
  "fichier": "pa-imp-dans.webp",
  "largeur": 900,
  "hauteur": 506,
  "reperes": {}
 },
 "pa-imp-fichier": {
  "fichier": "pa-imp-fichier.webp",
  "largeur": 1120,
  "hauteur": 630,
  "reperes": {}
 },
 "pa-imp-menu": {
  "fichier": "pa-imp-menu.webp",
  "largeur": 1120,
  "hauteur": 630,
  "reperes": {}
 },
 "pa-imp-mise": {
  "fichier": "pa-imp-mise.webp",
  "largeur": 900,
  "hauteur": 506,
  "reperes": {}
 },
 "pa-imp-quoi": {
  "fichier": "pa-imp-quoi.webp",
  "largeur": 900,
  "hauteur": 506,
  "reperes": {}
 },
 "pa-instruments": {
  "fichier": "pa-instruments.webp",
  "largeur": 1280,
  "hauteur": 720,
  "reperes": {
   "equerre": {
    "x": 0,
    "y": 0,
    "l": 100,
    "h": 100
   },
   "calculatrice": {
    "x": 71.9,
    "y": 3.3,
    "l": 26.3,
    "h": 76.5
   }
  }
 },
 "pa-lanceur": {
  "fichier": "pa-lanceur.webp",
  "largeur": 780,
  "hauteur": 438,
  "reperes": {
   "points": {
    "x": 14.1,
    "y": 6.3,
    "l": 71.8,
    "h": 156.1
   }
  }
 },
 "pa-minuteur": {
  "fichier": "pa-minuteur.webp",
  "largeur": 1280,
  "hauteur": 720,
  "reperes": {}
 },
 "pa-participation": {
  "fichier": "pa-participation.webp",
  "largeur": 1280,
  "hauteur": 720,
  "reperes": {}
 },
 "pa-planche": {
  "fichier": "pa-planche.webp",
  "largeur": 1280,
  "hauteur": 720,
  "reperes": {}
 },
 "pa-planche-annuler": {
  "fichier": "pa-planche-annuler.webp",
  "largeur": 1280,
  "hauteur": 720,
  "reperes": {}
 },
 "pa-publier": {
  "fichier": "pa-publier.webp",
  "largeur": 1280,
  "hauteur": 720,
  "reperes": {}
 },
 "pa-quitter": {
  "fichier": "pa-quitter.webp",
  "largeur": 1280,
  "hauteur": 720,
  "reperes": {}
 },
 "pa-remediation": {
  "fichier": "pa-remediation.webp",
  "largeur": 1164,
  "hauteur": 654,
  "reperes": {}
 },
 "pa-stylo": {
  "fichier": "pa-stylo.webp",
  "largeur": 1280,
  "hauteur": 720,
  "reperes": {
   "pastille": {
    "x": 0.9,
    "y": 82.8,
    "l": 6.7,
    "h": 7.8
   },
   "colonne": {
    "x": 0.9,
    "y": 42.2,
    "l": 27.5,
    "h": 39.4
   }
  }
 },
 "pa-telecharger": {
  "fichier": "pa-telecharger.webp",
  "largeur": 1280,
  "hauteur": 720,
  "reperes": {}
 },
 "pa-texte": {
  "fichier": "pa-texte.webp",
  "largeur": 1280,
  "hauteur": 720,
  "reperes": {}
 },
 "pa-video": {
  "fichier": "pa-video.webp",
  "largeur": 1280,
  "hauteur": 720,
  "reperes": {}
 },
 "pb-agenda": {
  "fichier": "pb-agenda.webp",
  "largeur": 990,
  "hauteur": 557,
  "reperes": {}
 },
 "pb-annoncer": {
  "fichier": "pb-annoncer.webp",
  "largeur": 990,
  "hauteur": 557,
  "reperes": {}
 },
 "pb-apercu": {
  "fichier": "pb-apercu.webp",
  "largeur": 1088,
  "hauteur": 612,
  "reperes": {}
 },
 "pb-code": {
  "fichier": "pb-code.webp",
  "largeur": 1280,
  "hauteur": 720,
  "reperes": {}
 },
 "pb-coince": {
  "fichier": "pb-coince.webp",
  "largeur": 816,
  "hauteur": 459,
  "reperes": {}
 },
 "pb-compte": {
  "fichier": "pb-compte.webp",
  "largeur": 646,
  "hauteur": 363,
  "reperes": {}
 },
 "pb-couper": {
  "fichier": "pb-couper.webp",
  "largeur": 990,
  "hauteur": 557,
  "reperes": {}
 },
 "pb-cours-projetes": {
  "fichier": "pb-cours-projetes.webp",
  "largeur": 990,
  "hauteur": 557,
  "reperes": {}
 },
 "pb-devoir": {
  "fichier": "pb-devoir.webp",
  "largeur": 780,
  "hauteur": 439,
  "reperes": {}
 },
 "pb-docs-actions": {
  "fichier": "pb-docs-actions.webp",
  "largeur": 708,
  "hauteur": 398,
  "reperes": {}
 },
 "pb-docs-liste": {
  "fichier": "pb-docs-liste.webp",
  "largeur": 990,
  "hauteur": 557,
  "reperes": {}
 },
 "pb-docs-partage": {
  "fichier": "pb-docs-partage.webp",
  "largeur": 708,
  "hauteur": 398,
  "reperes": {}
 },
 "pb-docs-projections": {
  "fichier": "pb-docs-projections.webp",
  "largeur": 990,
  "hauteur": 557,
  "reperes": {}
 },
 "pb-docs-reimprimer": {
  "fichier": "pb-docs-reimprimer.webp",
  "largeur": 708,
  "hauteur": 398,
  "reperes": {}
 },
 "pb-docs-versions": {
  "fichier": "pb-docs-versions.webp",
  "largeur": 708,
  "hauteur": 398,
  "reperes": {}
 },
 "pb-ensemble": {
  "fichier": "pb-ensemble.webp",
  "largeur": 990,
  "hauteur": 557,
  "reperes": {}
 },
 "pb-entete": {
  "fichier": "pb-entete.webp",
  "largeur": 708,
  "hauteur": 398,
  "reperes": {}
 },
 "pb-evenement": {
  "fichier": "pb-evenement.webp",
  "largeur": 780,
  "hauteur": 439,
  "reperes": {}
 },
 "pb-heures": {
  "fichier": "pb-heures.webp",
  "largeur": 816,
  "hauteur": 459,
  "reperes": {}
 },
 "pb-horaire": {
  "fichier": "pb-horaire.webp",
  "largeur": 990,
  "hauteur": 557,
  "reperes": {}
 },
 "pb-nom-documents": {
  "fichier": "pb-nom-documents.webp",
  "largeur": 990,
  "hauteur": 557,
  "reperes": {}
 },
 "pb-noter": {
  "fichier": "pb-noter.webp",
  "largeur": 780,
  "hauteur": 439,
  "reperes": {}
 },
 "pb-ordre": {
  "fichier": "pb-ordre.webp",
  "largeur": 990,
  "hauteur": 557,
  "reperes": {}
 },
 "pb-ordre-points": {
  "fichier": "pb-ordre-points.webp",
  "largeur": 990,
  "hauteur": 557,
  "reperes": {}
 },
 "pb-periodes": {
  "fichier": "pb-periodes.webp",
  "largeur": 990,
  "hauteur": 557,
  "reperes": {}
 },
 "pb-premiers": {
  "fichier": "pb-premiers.webp",
  "largeur": 990,
  "hauteur": 557,
  "reperes": {}
 },
 "pb-profil": {
  "fichier": "pb-profil.webp",
  "largeur": 990,
  "hauteur": 557,
  "reperes": {}
 },
 "pb-progression": {
  "fichier": "pb-progression.webp",
  "largeur": 816,
  "hauteur": 459,
  "reperes": {}
 },
 "pb-publie": {
  "fichier": "pb-publie.webp",
  "largeur": 990,
  "hauteur": 557,
  "reperes": {}
 },
 "pb-recevoir": {
  "fichier": "pb-recevoir.webp",
  "largeur": 990,
  "hauteur": 557,
  "reperes": {}
 },
 "pb-reglages-agenda": {
  "fichier": "pb-reglages-agenda.webp",
  "largeur": 990,
  "hauteur": 557,
  "reperes": {}
 },
 "pb-semaine": {
  "fichier": "pb-semaine.webp",
  "largeur": 990,
  "hauteur": 557,
  "reperes": {}
 },
 "pb-tableau": {
  "fichier": "pb-tableau.webp",
  "largeur": 990,
  "hauteur": 557,
  "reperes": {}
 },
 "pb-texte-agenda": {
  "fichier": "pb-texte-agenda.webp",
  "largeur": 1240,
  "hauteur": 698,
  "reperes": {}
 },
 "pp-ecrire-dans": {
  "fichier": "pp-ecrire-dans.webp",
  "largeur": 1280,
  "hauteur": 720,
  "reperes": {
   "ecrire": {
    "x": 8.4,
    "y": 82.2,
    "l": 53,
    "h": 8.3
   },
   "legende": {
    "x": 72.5,
    "y": 1.9,
    "l": 26.3,
    "h": 4.7
   }
  }
 },
 "pp-lanceur": {
  "fichier": "pp-lanceur.webp",
  "largeur": 760,
  "hauteur": 427,
  "reperes": {
   "bloc": {
    "x": 13.2,
    "y": 35.1,
    "l": 73.7,
    "h": 49.4
   },
   "afficher": {
    "x": 15.4,
    "y": 52,
    "l": 69.2,
    "h": 15
   },
   "preparer": {
    "x": 15.4,
    "y": 69.7,
    "l": 40.1,
    "h": 11.2
   }
  }
 },
 "pp-mode": {
  "fichier": "pp-mode.webp",
  "largeur": 1280,
  "hauteur": 720,
  "reperes": {
   "bandeau": {
    "x": 0,
    "y": 0,
    "l": 100,
    "h": 7.2
   },
   "terminer": {
    "x": 82.9,
    "y": 0.8,
    "l": 16.2,
    "h": 5.6
   }
  }
 },
 "preparer": {
  "fichier": "preparer.webp",
  "largeur": 1280,
  "hauteur": 800,
  "reperes": {
   "menu": {
    "x": 1.9,
    "y": 11.6,
    "l": 18.1,
    "h": 80.1
   },
   "projeter": {
    "x": 22.8,
    "y": 26.4,
    "l": 37,
    "h": 43.6
   },
   "chapitre": {
    "x": 38.7,
    "y": 45.5,
    "l": 19.4,
    "h": 7.9
   },
   "choisir": {
    "x": 30.5,
    "y": 54.6,
    "l": 13.7,
    "h": 5.5
   },
   "feuille": {
    "x": 61.1,
    "y": 26.4,
    "l": 37,
    "h": 43.6
   },
   "evaluation": {
    "x": 22.8,
    "y": 72,
    "l": 37,
    "h": 36.7
   },
   "remediation": {
    "x": 61.1,
    "y": 72,
    "l": 37,
    "h": 36.7
   }
  }
 },
 "profil-entete": {
  "fichier": "profil-entete.webp",
  "largeur": 1280,
  "hauteur": 900,
  "reperes": {
   "nom": {
    "x": 24.5,
    "y": 33.7,
    "l": 45.6,
    "h": 1.6
   },
   "ecoles": {
    "x": 22.8,
    "y": 50.9,
    "l": 48.9,
    "h": 31.3
   },
   "ajouterEcole": {
    "x": 57,
    "y": 52.5,
    "l": 13.1,
    "h": 4.9
   },
   "apercu": {
    "x": 74.5,
    "y": 28,
    "l": 13,
    "h": 2.7
   },
   "logo": {
    "x": 74.5,
    "y": 72.9,
    "l": 15.7,
    "h": 4.9
   }
  }
 },
 "profil-ordre": {
  "fichier": "profil-ordre.webp",
  "largeur": 1280,
  "hauteur": 900,
  "reperes": {
   "onglets": {
    "x": 24.5,
    "y": 54,
    "l": 7.2,
    "h": 5.8
   },
   "fleches": {
    "x": 52.6,
    "y": 70.3,
    "l": 7.2,
    "h": 4.9
   },
   "liste": {
    "x": 24.5,
    "y": 65.4,
    "l": 45.6,
    "h": 94.9
   }
  }
 },
 "remediation": {
  "fichier": "remediation.webp",
  "largeur": 1280,
  "hauteur": 900,
  "reperes": {
   "liste": {
    "x": 9.5,
    "y": 25.7,
    "l": 87.2,
    "h": 3.1
   },
   "bouton": {
    "x": 76.2,
    "y": 29.6,
    "l": 13,
    "h": 3.7
   },
   "questions": {
    "x": 10.6,
    "y": 46,
    "l": 84.8,
    "h": 44.4
   },
   "creer": {
    "x": 10.6,
    "y": 96.1,
    "l": 10.8,
    "h": 4.9
   }
  }
 },
 "tr-aire": {
  "fichier": "tr-aire.webp",
  "largeur": 1280,
  "hauteur": 720,
  "reperes": {
   "fenetre": {
    "x": 0.6,
    "y": 9.4,
    "l": 40.3,
    "h": 71.1
   },
   "onglets": {
    "x": 1.6,
    "y": 17.5,
    "l": 11.7,
    "h": 32.8
   },
   "courbes": {
    "x": 1.6,
    "y": 17.5,
    "l": 5.7,
    "h": 6.1
   },
   "points": {
    "x": 7.6,
    "y": 17.5,
    "l": 5.7,
    "h": 6.1
   },
   "tangente": {
    "x": 1.6,
    "y": 24.2,
    "l": 5.7,
    "h": 6.1
   },
   "aire": {
    "x": 7.6,
    "y": 24.2,
    "l": 5.7,
    "h": 6.1
   },
   "lieu": {
    "x": 1.6,
    "y": 30.8,
    "l": 5.7,
    "h": 6.1
   },
   "suite": {
    "x": 7.6,
    "y": 30.8,
    "l": 5.7,
    "h": 6.1
   },
   "valeurs": {
    "x": 1.6,
    "y": 37.5,
    "l": 5.7,
    "h": 6.1
   },
   "stat": {
    "x": 1.6,
    "y": 44.2,
    "l": 11.7,
    "h": 6.1
   },
   "reduire": {
    "x": 33,
    "y": 10,
    "l": 3.4,
    "h": 6.1
   },
   "fx": {
    "x": 30.4,
    "y": 1.8,
    "l": 3.9,
    "h": 6.1
   },
   "fond": {
    "x": 17,
    "y": 1.8,
    "l": 4.1,
    "h": 6.1
   },
   "modesAire": {
    "x": 14.2,
    "y": 17.5,
    "l": 25.8,
    "h": 6.1
   },
   "bornes": {
    "x": 14.2,
    "y": 31.4,
    "l": 25.8,
    "h": 6.1
   },
   "calcul": {
    "x": 14.2,
    "y": 44,
    "l": 25.8,
    "h": 6.1
   },
   "integrale": {
    "x": 14.2,
    "y": 56.1,
    "l": 25.8,
    "h": 6.1
   },
   "tourner": {
    "x": 14.2,
    "y": 89.1,
    "l": 25.8,
    "h": 6.1
   }
  }
 },
 "tr-asymptotes": {
  "fichier": "tr-asymptotes.webp",
  "largeur": 1280,
  "hauteur": 720,
  "reperes": {
   "fenetre": {
    "x": 0.6,
    "y": 9.4,
    "l": 40.3,
    "h": 71.1
   },
   "onglets": {
    "x": 1.6,
    "y": 17.5,
    "l": 11.7,
    "h": 32.8
   },
   "courbes": {
    "x": 1.6,
    "y": 17.5,
    "l": 5.7,
    "h": 6.1
   },
   "points": {
    "x": 7.6,
    "y": 17.5,
    "l": 5.7,
    "h": 6.1
   },
   "tangente": {
    "x": 1.6,
    "y": 24.2,
    "l": 5.7,
    "h": 6.1
   },
   "aire": {
    "x": 7.6,
    "y": 24.2,
    "l": 5.7,
    "h": 6.1
   },
   "lieu": {
    "x": 1.6,
    "y": 30.8,
    "l": 5.7,
    "h": 6.1
   },
   "suite": {
    "x": 7.6,
    "y": 30.8,
    "l": 5.7,
    "h": 6.1
   },
   "valeurs": {
    "x": 1.6,
    "y": 37.5,
    "l": 5.7,
    "h": 6.1
   },
   "stat": {
    "x": 1.6,
    "y": 44.2,
    "l": 11.7,
    "h": 6.1
   },
   "reduire": {
    "x": 33,
    "y": 10,
    "l": 3.4,
    "h": 6.1
   },
   "fx": {
    "x": 30.4,
    "y": 1.8,
    "l": 3.9,
    "h": 6.1
   },
   "fond": {
    "x": 17,
    "y": 1.8,
    "l": 4.1,
    "h": 6.1
   },
   "asymptotes": {
    "x": 14.2,
    "y": 71.1,
    "l": 16.5,
    "h": 6.1
   }
  }
 },
 "tr-conique": {
  "fichier": "tr-conique.webp",
  "largeur": 1280,
  "hauteur": 720,
  "reperes": {
   "fenetre": {
    "x": 0.6,
    "y": 9.4,
    "l": 40.3,
    "h": 71.1
   },
   "onglets": {
    "x": 1.6,
    "y": 17.5,
    "l": 11.7,
    "h": 32.8
   },
   "courbes": {
    "x": 1.6,
    "y": 17.5,
    "l": 5.7,
    "h": 6.1
   },
   "points": {
    "x": 7.6,
    "y": 17.5,
    "l": 5.7,
    "h": 6.1
   },
   "tangente": {
    "x": 1.6,
    "y": 24.2,
    "l": 5.7,
    "h": 6.1
   },
   "aire": {
    "x": 7.6,
    "y": 24.2,
    "l": 5.7,
    "h": 6.1
   },
   "lieu": {
    "x": 1.6,
    "y": 30.8,
    "l": 5.7,
    "h": 6.1
   },
   "suite": {
    "x": 7.6,
    "y": 30.8,
    "l": 5.7,
    "h": 6.1
   },
   "valeurs": {
    "x": 1.6,
    "y": 37.5,
    "l": 5.7,
    "h": 6.1
   },
   "stat": {
    "x": 1.6,
    "y": 44.2,
    "l": 11.7,
    "h": 6.1
   },
   "saisie": {
    "x": 14.2,
    "y": -17.9,
    "l": 19.5,
    "h": 20.6
   },
   "reduire": {
    "x": 33,
    "y": 10,
    "l": 3.4,
    "h": 6.1
   },
   "fx": {
    "x": 30.4,
    "y": 1.8,
    "l": 3.9,
    "h": 6.1
   },
   "fond": {
    "x": 17,
    "y": 1.8,
    "l": 4.1,
    "h": 6.1
   }
  }
 },
 "tr-courbes": {
  "fichier": "tr-courbes.webp",
  "largeur": 1280,
  "hauteur": 720,
  "reperes": {
   "fenetre": {
    "x": 0.6,
    "y": 9.4,
    "l": 40.3,
    "h": 71.1
   },
   "onglets": {
    "x": 1.6,
    "y": 17.5,
    "l": 11.7,
    "h": 32.8
   },
   "courbes": {
    "x": 1.6,
    "y": 17.5,
    "l": 5.7,
    "h": 6.1
   },
   "points": {
    "x": 7.6,
    "y": 17.5,
    "l": 5.7,
    "h": 6.1
   },
   "tangente": {
    "x": 1.6,
    "y": 24.2,
    "l": 5.7,
    "h": 6.1
   },
   "aire": {
    "x": 7.6,
    "y": 24.2,
    "l": 5.7,
    "h": 6.1
   },
   "lieu": {
    "x": 1.6,
    "y": 30.8,
    "l": 5.7,
    "h": 6.1
   },
   "suite": {
    "x": 7.6,
    "y": 30.8,
    "l": 5.7,
    "h": 6.1
   },
   "valeurs": {
    "x": 1.6,
    "y": 37.5,
    "l": 5.7,
    "h": 6.1
   },
   "stat": {
    "x": 1.6,
    "y": 44.2,
    "l": 11.7,
    "h": 6.1
   },
   "reduire": {
    "x": 33,
    "y": 10,
    "l": 3.4,
    "h": 6.1
   },
   "fx": {
    "x": 30.4,
    "y": 1.8,
    "l": 3.9,
    "h": 6.1
   },
   "fond": {
    "x": 17,
    "y": 1.8,
    "l": 4.1,
    "h": 6.1
   },
   "zeros": {
    "x": 14.2,
    "y": 49.4,
    "l": 25.8,
    "h": 6.1
   }
  }
 },
 "tr-derivee": {
  "fichier": "tr-derivee.webp",
  "largeur": 1280,
  "hauteur": 720,
  "reperes": {
   "fenetre": {
    "x": 0.6,
    "y": 9.4,
    "l": 40.3,
    "h": 71.1
   },
   "onglets": {
    "x": 1.6,
    "y": 17.5,
    "l": 11.7,
    "h": 32.8
   },
   "courbes": {
    "x": 1.6,
    "y": 17.5,
    "l": 5.7,
    "h": 6.1
   },
   "points": {
    "x": 7.6,
    "y": 17.5,
    "l": 5.7,
    "h": 6.1
   },
   "tangente": {
    "x": 1.6,
    "y": 24.2,
    "l": 5.7,
    "h": 6.1
   },
   "aire": {
    "x": 7.6,
    "y": 24.2,
    "l": 5.7,
    "h": 6.1
   },
   "lieu": {
    "x": 1.6,
    "y": 30.8,
    "l": 5.7,
    "h": 6.1
   },
   "suite": {
    "x": 7.6,
    "y": 30.8,
    "l": 5.7,
    "h": 6.1
   },
   "valeurs": {
    "x": 1.6,
    "y": 37.5,
    "l": 5.7,
    "h": 6.1
   },
   "stat": {
    "x": 1.6,
    "y": 44.2,
    "l": 11.7,
    "h": 6.1
   },
   "reduire": {
    "x": 33,
    "y": 10,
    "l": 3.4,
    "h": 6.1
   },
   "fx": {
    "x": 30.4,
    "y": 1.8,
    "l": 3.9,
    "h": 6.1
   },
   "fond": {
    "x": 17,
    "y": 1.8,
    "l": 4.1,
    "h": 6.1
   },
   "modes": {
    "x": 14.2,
    "y": 17.5,
    "l": 25.8,
    "h": 7.6
   }
  }
 },
 "tr-entre": {
  "fichier": "tr-entre.webp",
  "largeur": 1280,
  "hauteur": 720,
  "reperes": {
   "fenetre": {
    "x": 0.6,
    "y": 9.4,
    "l": 40.3,
    "h": 71.1
   },
   "onglets": {
    "x": 1.6,
    "y": 17.5,
    "l": 11.7,
    "h": 32.8
   },
   "courbes": {
    "x": 1.6,
    "y": 17.5,
    "l": 5.7,
    "h": 6.1
   },
   "points": {
    "x": 7.6,
    "y": 17.5,
    "l": 5.7,
    "h": 6.1
   },
   "tangente": {
    "x": 1.6,
    "y": 24.2,
    "l": 5.7,
    "h": 6.1
   },
   "aire": {
    "x": 7.6,
    "y": 24.2,
    "l": 5.7,
    "h": 6.1
   },
   "lieu": {
    "x": 1.6,
    "y": 30.8,
    "l": 5.7,
    "h": 6.1
   },
   "suite": {
    "x": 7.6,
    "y": 30.8,
    "l": 5.7,
    "h": 6.1
   },
   "valeurs": {
    "x": 1.6,
    "y": 37.5,
    "l": 5.7,
    "h": 6.1
   },
   "stat": {
    "x": 1.6,
    "y": 44.2,
    "l": 11.7,
    "h": 6.1
   },
   "reduire": {
    "x": 33,
    "y": 10,
    "l": 3.4,
    "h": 6.1
   },
   "fx": {
    "x": 30.4,
    "y": 1.8,
    "l": 3.9,
    "h": 6.1
   },
   "fond": {
    "x": 17,
    "y": 1.8,
    "l": 4.1,
    "h": 6.1
   },
   "modesAire": {
    "x": 14.2,
    "y": 17.5,
    "l": 25.8,
    "h": 6.1
   }
  }
 },
 "tr-lieu": {
  "fichier": "tr-lieu.webp",
  "largeur": 1280,
  "hauteur": 720,
  "reperes": {
   "fenetre": {
    "x": 0.6,
    "y": 9.4,
    "l": 40.3,
    "h": 71.1
   },
   "onglets": {
    "x": 1.6,
    "y": 17.5,
    "l": 11.7,
    "h": 32.8
   },
   "courbes": {
    "x": 1.6,
    "y": 17.5,
    "l": 5.7,
    "h": 6.1
   },
   "points": {
    "x": 7.6,
    "y": 17.5,
    "l": 5.7,
    "h": 6.1
   },
   "tangente": {
    "x": 1.6,
    "y": 24.2,
    "l": 5.7,
    "h": 6.1
   },
   "aire": {
    "x": 7.6,
    "y": 24.2,
    "l": 5.7,
    "h": 6.1
   },
   "lieu": {
    "x": 1.6,
    "y": 30.8,
    "l": 5.7,
    "h": 6.1
   },
   "suite": {
    "x": 7.6,
    "y": 30.8,
    "l": 5.7,
    "h": 6.1
   },
   "valeurs": {
    "x": 1.6,
    "y": 37.5,
    "l": 5.7,
    "h": 6.1
   },
   "stat": {
    "x": 1.6,
    "y": 44.2,
    "l": 11.7,
    "h": 6.1
   },
   "reduire": {
    "x": 33,
    "y": 10,
    "l": 3.4,
    "h": 6.1
   },
   "fx": {
    "x": 30.4,
    "y": 1.8,
    "l": 3.9,
    "h": 6.1
   },
   "fond": {
    "x": 17,
    "y": 1.8,
    "l": 4.1,
    "h": 6.1
   },
   "constructions": {
    "x": 14.2,
    "y": 9.9,
    "l": 25.8,
    "h": 12.6
   }
  }
 },
 "tr-liste": {
  "fichier": "tr-liste.webp",
  "largeur": 1280,
  "hauteur": 720,
  "reperes": {
   "fenetre": {
    "x": 0.6,
    "y": 9.4,
    "l": 40.3,
    "h": 71.1
   },
   "onglets": {
    "x": 1.6,
    "y": 17.5,
    "l": 11.7,
    "h": 32.8
   },
   "courbes": {
    "x": 1.6,
    "y": 17.5,
    "l": 5.7,
    "h": 6.1
   },
   "points": {
    "x": 7.6,
    "y": 17.5,
    "l": 5.7,
    "h": 6.1
   },
   "tangente": {
    "x": 1.6,
    "y": 24.2,
    "l": 5.7,
    "h": 6.1
   },
   "aire": {
    "x": 7.6,
    "y": 24.2,
    "l": 5.7,
    "h": 6.1
   },
   "lieu": {
    "x": 1.6,
    "y": 30.8,
    "l": 5.7,
    "h": 6.1
   },
   "suite": {
    "x": 7.6,
    "y": 30.8,
    "l": 5.7,
    "h": 6.1
   },
   "valeurs": {
    "x": 1.6,
    "y": 37.5,
    "l": 5.7,
    "h": 6.1
   },
   "stat": {
    "x": 1.6,
    "y": 44.2,
    "l": 11.7,
    "h": 6.1
   },
   "saisie": {
    "x": 14.2,
    "y": 17.5,
    "l": 19.5,
    "h": 35.6
   },
   "reduire": {
    "x": 33,
    "y": 10,
    "l": 3.4,
    "h": 6.1
   },
   "fx": {
    "x": 30.4,
    "y": 1.8,
    "l": 3.9,
    "h": 6.1
   },
   "fond": {
    "x": 17,
    "y": 1.8,
    "l": 4.1,
    "h": 6.1
   },
   "oeil": {
    "x": 32.1,
    "y": 39.2,
    "l": 3.4,
    "h": 6.1
   },
   "liste": {
    "x": 14.2,
    "y": 31.4,
    "l": 19.5,
    "h": 21.7
   }
  }
 },
 "tr-nuage": {
  "fichier": "tr-nuage.webp",
  "largeur": 1280,
  "hauteur": 720,
  "reperes": {
   "fenetre": {
    "x": 0.6,
    "y": 9.4,
    "l": 40.3,
    "h": 71.1
   },
   "onglets": {
    "x": 1.6,
    "y": 17.5,
    "l": 11.7,
    "h": 32.8
   },
   "courbes": {
    "x": 1.6,
    "y": 17.5,
    "l": 5.7,
    "h": 6.1
   },
   "points": {
    "x": 7.6,
    "y": 17.5,
    "l": 5.7,
    "h": 6.1
   },
   "tangente": {
    "x": 1.6,
    "y": 24.2,
    "l": 5.7,
    "h": 6.1
   },
   "aire": {
    "x": 7.6,
    "y": 24.2,
    "l": 5.7,
    "h": 6.1
   },
   "lieu": {
    "x": 1.6,
    "y": 30.8,
    "l": 5.7,
    "h": 6.1
   },
   "suite": {
    "x": 7.6,
    "y": 30.8,
    "l": 5.7,
    "h": 6.1
   },
   "valeurs": {
    "x": 1.6,
    "y": 37.5,
    "l": 5.7,
    "h": 6.1
   },
   "stat": {
    "x": 1.6,
    "y": 44.2,
    "l": 11.7,
    "h": 6.1
   },
   "reduire": {
    "x": 33,
    "y": 10,
    "l": 3.4,
    "h": 6.1
   },
   "fx": {
    "x": 30.4,
    "y": 1.8,
    "l": 3.9,
    "h": 6.1
   },
   "fond": {
    "x": 17,
    "y": 1.8,
    "l": 4.1,
    "h": 6.1
   }
  }
 },
 "tr-parametres": {
  "fichier": "tr-parametres.webp",
  "largeur": 1280,
  "hauteur": 720,
  "reperes": {
   "fenetre": {
    "x": 0.6,
    "y": 9.4,
    "l": 40.3,
    "h": 71.1
   },
   "onglets": {
    "x": 1.6,
    "y": 17.5,
    "l": 11.7,
    "h": 32.8
   },
   "courbes": {
    "x": 1.6,
    "y": 17.5,
    "l": 5.7,
    "h": 6.1
   },
   "points": {
    "x": 7.6,
    "y": 17.5,
    "l": 5.7,
    "h": 6.1
   },
   "tangente": {
    "x": 1.6,
    "y": 24.2,
    "l": 5.7,
    "h": 6.1
   },
   "aire": {
    "x": 7.6,
    "y": 24.2,
    "l": 5.7,
    "h": 6.1
   },
   "lieu": {
    "x": 1.6,
    "y": 30.8,
    "l": 5.7,
    "h": 6.1
   },
   "suite": {
    "x": 7.6,
    "y": 30.8,
    "l": 5.7,
    "h": 6.1
   },
   "valeurs": {
    "x": 1.6,
    "y": 37.5,
    "l": 5.7,
    "h": 6.1
   },
   "stat": {
    "x": 1.6,
    "y": 44.2,
    "l": 11.7,
    "h": 6.1
   },
   "saisie": {
    "x": 14.2,
    "y": 17.5,
    "l": 19.5,
    "h": 51.5
   },
   "reduire": {
    "x": 33,
    "y": 10,
    "l": 3.4,
    "h": 6.1
   },
   "fx": {
    "x": 30.4,
    "y": 1.8,
    "l": 3.9,
    "h": 6.1
   },
   "fond": {
    "x": 17,
    "y": 1.8,
    "l": 4.1,
    "h": 6.1
   },
   "animer": {
    "x": 14.2,
    "y": 43.1,
    "l": 3.4,
    "h": 6.1
   },
   "trace": {
    "x": 14.2,
    "y": 57,
    "l": 19.5,
    "h": 6.1
   }
  }
 },
 "tr-points": {
  "fichier": "tr-points.webp",
  "largeur": 1280,
  "hauteur": 720,
  "reperes": {
   "fenetre": {
    "x": 0.6,
    "y": 9.4,
    "l": 40.3,
    "h": 67.6
   },
   "onglets": {
    "x": 1.6,
    "y": 17.5,
    "l": 11.7,
    "h": 32.8
   },
   "courbes": {
    "x": 1.6,
    "y": 17.5,
    "l": 5.7,
    "h": 6.1
   },
   "points": {
    "x": 7.6,
    "y": 17.5,
    "l": 5.7,
    "h": 6.1
   },
   "tangente": {
    "x": 1.6,
    "y": 24.2,
    "l": 5.7,
    "h": 6.1
   },
   "aire": {
    "x": 7.6,
    "y": 24.2,
    "l": 5.7,
    "h": 6.1
   },
   "lieu": {
    "x": 1.6,
    "y": 30.8,
    "l": 5.7,
    "h": 6.1
   },
   "suite": {
    "x": 7.6,
    "y": 30.8,
    "l": 5.7,
    "h": 6.1
   },
   "valeurs": {
    "x": 1.6,
    "y": 37.5,
    "l": 5.7,
    "h": 6.1
   },
   "stat": {
    "x": 1.6,
    "y": 44.2,
    "l": 11.7,
    "h": 6.1
   },
   "reduire": {
    "x": 33,
    "y": 10,
    "l": 3.4,
    "h": 6.1
   },
   "fx": {
    "x": 30.4,
    "y": 1.8,
    "l": 3.9,
    "h": 6.1
   },
   "fond": {
    "x": 17,
    "y": 1.8,
    "l": 4.1,
    "h": 6.1
   },
   "champ": {
    "x": 14.2,
    "y": 17.5,
    "l": 19.9,
    "h": 6.1
   }
  }
 },
 "tr-rectangles": {
  "fichier": "tr-rectangles.webp",
  "largeur": 1280,
  "hauteur": 720,
  "reperes": {
   "fenetre": {
    "x": 0.6,
    "y": 9.4,
    "l": 40.3,
    "h": 71.1
   },
   "onglets": {
    "x": 1.6,
    "y": 17.5,
    "l": 11.7,
    "h": 32.8
   },
   "courbes": {
    "x": 1.6,
    "y": 17.5,
    "l": 5.7,
    "h": 6.1
   },
   "points": {
    "x": 7.6,
    "y": 17.5,
    "l": 5.7,
    "h": 6.1
   },
   "tangente": {
    "x": 1.6,
    "y": 24.2,
    "l": 5.7,
    "h": 6.1
   },
   "aire": {
    "x": 7.6,
    "y": 24.2,
    "l": 5.7,
    "h": 6.1
   },
   "lieu": {
    "x": 1.6,
    "y": 30.8,
    "l": 5.7,
    "h": 6.1
   },
   "suite": {
    "x": 7.6,
    "y": 30.8,
    "l": 5.7,
    "h": 6.1
   },
   "valeurs": {
    "x": 1.6,
    "y": 37.5,
    "l": 5.7,
    "h": 6.1
   },
   "stat": {
    "x": 1.6,
    "y": 44.2,
    "l": 11.7,
    "h": 6.1
   },
   "reduire": {
    "x": 33,
    "y": 10,
    "l": 3.4,
    "h": 6.1
   },
   "fx": {
    "x": 30.4,
    "y": 1.8,
    "l": 3.9,
    "h": 6.1
   },
   "fond": {
    "x": 17,
    "y": 1.8,
    "l": 4.1,
    "h": 6.1
   },
   "rectangles": {
    "x": 14.2,
    "y": 23.7,
    "l": 25.8,
    "h": 47.7
   }
  }
 },
 "tr-reduit": {
  "fichier": "tr-reduit.webp",
  "largeur": 1280,
  "hauteur": 720,
  "reperes": {
   "tache": {
    "x": 71.1,
    "y": 93.1,
    "l": 4.7,
    "h": 6.1
   },
   "bande": {
    "x": 0,
    "y": 84.4,
    "l": 100,
    "h": 7.8
   },
   "barre": {
    "x": 0,
    "y": 92.2,
    "l": 100,
    "h": 7.8
   }
  }
 },
 "tr-resoudre": {
  "fichier": "tr-resoudre.webp",
  "largeur": 1280,
  "hauteur": 720,
  "reperes": {
   "fenetre": {
    "x": 0.6,
    "y": 9.4,
    "l": 26.4,
    "h": 67
   },
   "onglets": {
    "x": 1.6,
    "y": 17.5,
    "l": 21.9,
    "h": 19.4
   },
   "courbes": {
    "x": 1.6,
    "y": 17.5,
    "l": 7.1,
    "h": 6.1
   },
   "points": {
    "x": 9,
    "y": 17.5,
    "l": 7.1,
    "h": 6.1
   },
   "tangente": {
    "x": 16.4,
    "y": 17.5,
    "l": 7.1,
    "h": 6.1
   },
   "aire": {
    "x": 1.6,
    "y": 24.2,
    "l": 7.1,
    "h": 6.1
   },
   "lieu": {
    "x": 9,
    "y": 24.2,
    "l": 7.1,
    "h": 6.1
   },
   "suite": {
    "x": 16.4,
    "y": 24.2,
    "l": 7.1,
    "h": 6.1
   },
   "valeurs": {
    "x": 1.6,
    "y": 30.8,
    "l": 7.1,
    "h": 6.1
   },
   "stat": {
    "x": 16.4,
    "y": 30.8,
    "l": 7.1,
    "h": 6.1
   },
   "reduire": {
    "x": 19.1,
    "y": 10,
    "l": 3.4,
    "h": 6.1
   },
   "fx": {
    "x": 30.4,
    "y": 1.8,
    "l": 3.9,
    "h": 6.1
   },
   "fond": {
    "x": 17,
    "y": 1.8,
    "l": 4.1,
    "h": 6.1
   }
  }
 },
 "tr-secante": {
  "fichier": "tr-secante.webp",
  "largeur": 1280,
  "hauteur": 720,
  "reperes": {
   "fenetre": {
    "x": 0.6,
    "y": 9.4,
    "l": 40.3,
    "h": 64.3
   },
   "onglets": {
    "x": 1.6,
    "y": 17.5,
    "l": 11.7,
    "h": 32.8
   },
   "courbes": {
    "x": 1.6,
    "y": 17.5,
    "l": 5.7,
    "h": 6.1
   },
   "points": {
    "x": 7.6,
    "y": 17.5,
    "l": 5.7,
    "h": 6.1
   },
   "tangente": {
    "x": 1.6,
    "y": 24.2,
    "l": 5.7,
    "h": 6.1
   },
   "aire": {
    "x": 7.6,
    "y": 24.2,
    "l": 5.7,
    "h": 6.1
   },
   "lieu": {
    "x": 1.6,
    "y": 30.8,
    "l": 5.7,
    "h": 6.1
   },
   "suite": {
    "x": 7.6,
    "y": 30.8,
    "l": 5.7,
    "h": 6.1
   },
   "valeurs": {
    "x": 1.6,
    "y": 37.5,
    "l": 5.7,
    "h": 6.1
   },
   "stat": {
    "x": 1.6,
    "y": 44.2,
    "l": 11.7,
    "h": 6.1
   },
   "reduire": {
    "x": 33,
    "y": 10,
    "l": 3.4,
    "h": 6.1
   },
   "fx": {
    "x": 30.4,
    "y": 1.8,
    "l": 3.9,
    "h": 6.1
   },
   "fond": {
    "x": 17,
    "y": 1.8,
    "l": 4.1,
    "h": 6.1
   },
   "modes": {
    "x": 14.2,
    "y": 17.5,
    "l": 25.8,
    "h": 6.1
   }
  }
 },
 "tr-styles": {
  "fichier": "tr-styles.webp",
  "largeur": 1280,
  "hauteur": 720,
  "reperes": {
   "fenetre": {
    "x": 0.6,
    "y": 9.4,
    "l": 40.3,
    "h": 71.1
   },
   "onglets": {
    "x": 1.6,
    "y": 17.5,
    "l": 11.7,
    "h": 32.8
   },
   "courbes": {
    "x": 1.6,
    "y": 17.5,
    "l": 5.7,
    "h": 6.1
   },
   "points": {
    "x": 7.6,
    "y": 17.5,
    "l": 5.7,
    "h": 6.1
   },
   "tangente": {
    "x": 1.6,
    "y": 24.2,
    "l": 5.7,
    "h": 6.1
   },
   "aire": {
    "x": 7.6,
    "y": 24.2,
    "l": 5.7,
    "h": 6.1
   },
   "lieu": {
    "x": 1.6,
    "y": 30.8,
    "l": 5.7,
    "h": 6.1
   },
   "suite": {
    "x": 7.6,
    "y": 30.8,
    "l": 5.7,
    "h": 6.1
   },
   "valeurs": {
    "x": 1.6,
    "y": 37.5,
    "l": 5.7,
    "h": 6.1
   },
   "stat": {
    "x": 1.6,
    "y": 44.2,
    "l": 11.7,
    "h": 6.1
   },
   "saisie": {
    "x": 14.2,
    "y": 1.1,
    "l": 19.5,
    "h": 79.1
   },
   "reduire": {
    "x": 33,
    "y": 10,
    "l": 3.4,
    "h": 6.1
   },
   "fx": {
    "x": 30.4,
    "y": 1.8,
    "l": 3.9,
    "h": 6.1
   },
   "fond": {
    "x": 17,
    "y": 1.8,
    "l": 4.1,
    "h": 6.1
   },
   "pastille": {
    "x": 14.4,
    "y": 30.3,
    "l": 3.4,
    "h": 6.1
   },
   "reglages": {
    "x": 14.2,
    "y": 37.5,
    "l": 19.5,
    "h": 42.7
   }
  }
 },
 "tr-suite": {
  "fichier": "tr-suite.webp",
  "largeur": 1280,
  "hauteur": 720,
  "reperes": {
   "fenetre": {
    "x": 0.6,
    "y": 9.4,
    "l": 40.3,
    "h": 71.1
   },
   "onglets": {
    "x": 1.6,
    "y": 17.5,
    "l": 11.7,
    "h": 32.8
   },
   "courbes": {
    "x": 1.6,
    "y": 17.5,
    "l": 5.7,
    "h": 6.1
   },
   "points": {
    "x": 7.6,
    "y": 17.5,
    "l": 5.7,
    "h": 6.1
   },
   "tangente": {
    "x": 1.6,
    "y": 24.2,
    "l": 5.7,
    "h": 6.1
   },
   "aire": {
    "x": 7.6,
    "y": 24.2,
    "l": 5.7,
    "h": 6.1
   },
   "lieu": {
    "x": 1.6,
    "y": 30.8,
    "l": 5.7,
    "h": 6.1
   },
   "suite": {
    "x": 7.6,
    "y": 30.8,
    "l": 5.7,
    "h": 6.1
   },
   "valeurs": {
    "x": 1.6,
    "y": 37.5,
    "l": 5.7,
    "h": 6.1
   },
   "stat": {
    "x": 1.6,
    "y": 44.2,
    "l": 11.7,
    "h": 6.1
   },
   "reduire": {
    "x": 33,
    "y": 10,
    "l": 3.4,
    "h": 6.1
   },
   "fx": {
    "x": 30.4,
    "y": 1.8,
    "l": 3.9,
    "h": 6.1
   },
   "fond": {
    "x": 17,
    "y": 1.8,
    "l": 4.1,
    "h": 6.1
   }
  }
 },
 "tr-tangente": {
  "fichier": "tr-tangente.webp",
  "largeur": 1280,
  "hauteur": 720,
  "reperes": {
   "fenetre": {
    "x": 0.6,
    "y": 9.4,
    "l": 40.3,
    "h": 54.7
   },
   "onglets": {
    "x": 1.6,
    "y": 17.5,
    "l": 11.7,
    "h": 32.8
   },
   "courbes": {
    "x": 1.6,
    "y": 17.5,
    "l": 5.7,
    "h": 6.1
   },
   "points": {
    "x": 7.6,
    "y": 17.5,
    "l": 5.7,
    "h": 6.1
   },
   "tangente": {
    "x": 1.6,
    "y": 24.2,
    "l": 5.7,
    "h": 6.1
   },
   "aire": {
    "x": 7.6,
    "y": 24.2,
    "l": 5.7,
    "h": 6.1
   },
   "lieu": {
    "x": 1.6,
    "y": 30.8,
    "l": 5.7,
    "h": 6.1
   },
   "suite": {
    "x": 7.6,
    "y": 30.8,
    "l": 5.7,
    "h": 6.1
   },
   "valeurs": {
    "x": 1.6,
    "y": 37.5,
    "l": 5.7,
    "h": 6.1
   },
   "stat": {
    "x": 1.6,
    "y": 44.2,
    "l": 11.7,
    "h": 6.1
   },
   "reduire": {
    "x": 33,
    "y": 10,
    "l": 3.4,
    "h": 6.1
   },
   "fx": {
    "x": 30.4,
    "y": 1.8,
    "l": 3.9,
    "h": 6.1
   },
   "fond": {
    "x": 17,
    "y": 1.8,
    "l": 4.1,
    "h": 6.1
   }
  }
 },
 "tr-transformer": {
  "fichier": "tr-transformer.webp",
  "largeur": 1280,
  "hauteur": 720,
  "reperes": {
   "fenetre": {
    "x": 0.6,
    "y": 9.4,
    "l": 40.3,
    "h": 71.1
   },
   "onglets": {
    "x": 1.6,
    "y": 17.5,
    "l": 11.7,
    "h": 32.8
   },
   "courbes": {
    "x": 1.6,
    "y": 17.5,
    "l": 5.7,
    "h": 6.1
   },
   "points": {
    "x": 7.6,
    "y": 17.5,
    "l": 5.7,
    "h": 6.1
   },
   "tangente": {
    "x": 1.6,
    "y": 24.2,
    "l": 5.7,
    "h": 6.1
   },
   "aire": {
    "x": 7.6,
    "y": 24.2,
    "l": 5.7,
    "h": 6.1
   },
   "lieu": {
    "x": 1.6,
    "y": 30.8,
    "l": 5.7,
    "h": 6.1
   },
   "suite": {
    "x": 7.6,
    "y": 30.8,
    "l": 5.7,
    "h": 6.1
   },
   "valeurs": {
    "x": 1.6,
    "y": 37.5,
    "l": 5.7,
    "h": 6.1
   },
   "stat": {
    "x": 1.6,
    "y": 44.2,
    "l": 11.7,
    "h": 6.1
   },
   "reduire": {
    "x": 33,
    "y": 10,
    "l": 3.4,
    "h": 6.1
   },
   "fx": {
    "x": 30.4,
    "y": 1.8,
    "l": 3.9,
    "h": 6.1
   },
   "fond": {
    "x": 17,
    "y": 1.8,
    "l": 4.1,
    "h": 6.1
   }
  }
 },
 "tr-valeurs": {
  "fichier": "tr-valeurs.webp",
  "largeur": 1280,
  "hauteur": 720,
  "reperes": {
   "fenetre": {
    "x": 0.6,
    "y": 9.4,
    "l": 40.3,
    "h": 70.9
   },
   "onglets": {
    "x": 1.6,
    "y": 17.5,
    "l": 11.7,
    "h": 32.8
   },
   "courbes": {
    "x": 1.6,
    "y": 17.5,
    "l": 5.7,
    "h": 6.1
   },
   "points": {
    "x": 7.6,
    "y": 17.5,
    "l": 5.7,
    "h": 6.1
   },
   "tangente": {
    "x": 1.6,
    "y": 24.2,
    "l": 5.7,
    "h": 6.1
   },
   "aire": {
    "x": 7.6,
    "y": 24.2,
    "l": 5.7,
    "h": 6.1
   },
   "lieu": {
    "x": 1.6,
    "y": 30.8,
    "l": 5.7,
    "h": 6.1
   },
   "suite": {
    "x": 7.6,
    "y": 30.8,
    "l": 5.7,
    "h": 6.1
   },
   "valeurs": {
    "x": 1.6,
    "y": 37.5,
    "l": 5.7,
    "h": 6.1
   },
   "stat": {
    "x": 1.6,
    "y": 44.2,
    "l": 11.7,
    "h": 6.1
   },
   "reduire": {
    "x": 33,
    "y": 10,
    "l": 3.4,
    "h": 6.1
   },
   "fx": {
    "x": 30.4,
    "y": 1.8,
    "l": 3.9,
    "h": 6.1
   },
   "fond": {
    "x": 17,
    "y": 1.8,
    "l": 4.1,
    "h": 6.1
   }
  }
 },
 "tr-volume": {
  "fichier": "tr-volume.webp",
  "largeur": 1280,
  "hauteur": 720,
  "reperes": {
   "fenetre": {
    "x": 0.6,
    "y": 9.4,
    "l": 40.3,
    "h": 71.1
   },
   "onglets": {
    "x": 1.6,
    "y": 17.5,
    "l": 11.7,
    "h": 32.8
   },
   "courbes": {
    "x": 1.6,
    "y": 17.5,
    "l": 5.7,
    "h": 6.1
   },
   "points": {
    "x": 7.6,
    "y": 17.5,
    "l": 5.7,
    "h": 6.1
   },
   "tangente": {
    "x": 1.6,
    "y": 24.2,
    "l": 5.7,
    "h": 6.1
   },
   "aire": {
    "x": 7.6,
    "y": 24.2,
    "l": 5.7,
    "h": 6.1
   },
   "lieu": {
    "x": 1.6,
    "y": 30.8,
    "l": 5.7,
    "h": 6.1
   },
   "suite": {
    "x": 7.6,
    "y": 30.8,
    "l": 5.7,
    "h": 6.1
   },
   "valeurs": {
    "x": 1.6,
    "y": 37.5,
    "l": 5.7,
    "h": 6.1
   },
   "stat": {
    "x": 1.6,
    "y": 44.2,
    "l": 11.7,
    "h": 6.1
   },
   "reduire": {
    "x": 33,
    "y": 10,
    "l": 3.4,
    "h": 6.1
   },
   "fx": {
    "x": 30.4,
    "y": 1.8,
    "l": 3.9,
    "h": 6.1
   },
   "fond": {
    "x": 17,
    "y": 1.8,
    "l": 4.1,
    "h": 6.1
   },
   "axes": {
    "x": 14.2,
    "y": 71,
    "l": 25.8,
    "h": 6.1
   }
  }
 }
} /* FIN */
