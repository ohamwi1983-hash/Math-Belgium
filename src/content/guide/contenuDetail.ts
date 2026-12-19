// Fichier ÉCRIT par scripts/guide/inventaire-contenu.mjs (lancé par `npm run build`) — ne pas le modifier à la main.
// Par chapitre : exercices et ateliers de chaque point, quiz de fin (/guide/contenu/<niveau>/<chapitre>). Chargé à la demande.
import type { DetailChapitreContenu } from './contenuTypes'

export const DETAIL_CONTENU: Record<string, DetailChapitreContenu> = {
 "4e/fonction-second-degre": {
  "points": [
   {
    "n": 1,
    "id": "allure-parabole",
    "titre": "Allure et rôle de a",
    "exercices": [],
    "ateliers": [
     {
      "nom": "L'expérience de Galilée",
      "tag": "galilee-trajectoire-widget"
     }
    ]
   },
   {
    "n": 2,
    "id": "lire-coefficients",
    "titre": "Lire a, b et c",
    "exercices": [
     {
      "titre": "Lire une parabole sur un graphique",
      "code": "gen123",
      "competences": [
       "Connaître"
      ],
      "href": "/entrainement/4e/gen123"
     }
    ],
    "ateliers": []
   },
   {
    "n": 3,
    "id": "tableau-valeurs",
    "titre": "Tableau de valeurs",
    "exercices": [
     {
      "titre": "Premier ou second degré ? Différences secondes",
      "code": "gen124",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen124"
     }
    ],
    "ateliers": [
     {
      "nom": "Premier ou second degré ?",
      "tag": "differences-secondes-widget"
     }
    ]
   },
   {
    "n": 4,
    "id": "sommet-axe",
    "titre": "Sommet et axe",
    "exercices": [],
    "ateliers": [
     {
      "nom": "Fais varier a, b et c",
      "tag": "parabole-widget"
     }
    ]
   },
   {
    "n": 5,
    "id": "domaine-image",
    "titre": "Domaine et image",
    "exercices": [],
    "ateliers": []
   },
   {
    "n": 6,
    "id": "zeros",
    "titre": "Les zéros",
    "exercices": [],
    "ateliers": []
   },
   {
    "n": 7,
    "id": "signes-variations",
    "titre": "Signes et variations",
    "exercices": [
     {
      "titre": "Analyse d'une fonction du second degré",
      "code": "gen7",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen7"
     }
    ],
    "ateliers": []
   },
   {
    "n": 8,
    "id": "translations",
    "titre": "Les translations",
    "exercices": [],
    "ateliers": []
   },
   {
    "n": 9,
    "id": "etirement-symetrie",
    "titre": "Étirer, comprimer, retourner",
    "exercices": [
     {
      "titre": "Transformations graphiques",
      "code": "gen8",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen8"
     }
    ],
    "ateliers": [
     {
      "nom": "Fais varier TH, EV/CV et TV",
      "tag": "transformations-widget"
     }
    ]
   },
   {
    "n": 10,
    "id": "forme-canonique",
    "titre": "La forme canonique",
    "exercices": [
     {
      "titre": "Forme canonique et transformations",
      "code": "gen9",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen9"
     }
    ],
    "ateliers": [
     {
      "nom": "Pourquoi « compléter le carré » ?",
      "tag": "completer-le-carre-widget"
     }
    ]
   },
   {
    "n": 11,
    "id": "trois-ecritures",
    "titre": "Trois écritures",
    "exercices": [
     {
      "titre": "Retrouver l’équation d’une parabole",
      "code": "gen125",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen125"
     },
     {
      "titre": "Trois écritures d'une parabole",
      "code": "gen126",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen126"
     },
     {
      "titre": "Associer paraboles et équations",
      "code": "gen128",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen128"
     }
    ],
    "ateliers": [
     {
      "nom": "Une parabole, trois écritures",
      "tag": "trois-formes-widget"
     },
     {
      "nom": "Retrouver l'équation",
      "tag": "parabole-par-points-widget"
     }
    ]
   },
   {
    "n": 12,
    "id": "modeliser",
    "titre": "Modéliser",
    "exercices": [],
    "ateliers": []
   },
   {
    "n": 13,
    "id": "optimum",
    "titre": "Trouver l'optimum",
    "exercices": [
     {
      "titre": "Problèmes d'optimisation",
      "code": "gen55",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/4e/gen55"
     }
    ],
    "ateliers": [
     {
      "nom": "Chercher l'optimum",
      "tag": "optimisation-enclos-widget"
     }
    ]
   },
   {
    "n": 14,
    "id": "revision",
    "titre": "Révision : vrai ou faux",
    "exercices": [
     {
      "titre": "La fonction du second degré — quiz vrai/faux",
      "code": "gen60",
      "competences": [
       "Connaître"
      ],
      "href": "/entrainement/4e/gen60"
     },
     {
      "titre": "Détective d'erreurs : fonction du second degré",
      "code": "gen127",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/4e/gen127"
     }
    ],
    "ateliers": []
   }
  ],
  "quiz": []
 },
 "4e/equations-inequations-second-degre": {
  "points": [
   {
    "n": 1,
    "id": "sans-discriminant",
    "titre": "Sans discriminant",
    "exercices": [],
    "ateliers": []
   },
   {
    "n": 2,
    "id": "formule-discriminant",
    "titre": "Le discriminant",
    "exercices": [
     {
      "titre": "Méthode la plus rapide",
      "code": "gen1",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen1"
     }
    ],
    "ateliers": [
     {
      "nom": "A, b, c et le discriminant",
      "tag": "discriminant-racines-widget"
     },
     {
      "nom": "Compléter un vrai carré",
      "tag": "completer-le-carre-widget"
     }
    ]
   },
   {
    "n": 3,
    "id": "somme-produit",
    "titre": "Somme et produit",
    "exercices": [
     {
      "titre": "Méthode et nombre de solutions",
      "code": "gen113",
      "competences": [
       "Connaître"
      ],
      "href": "/entrainement/4e/gen113"
     },
     {
      "titre": "Signe des racines sans les calculer",
      "code": "gen114",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen114"
     }
    ],
    "ateliers": [
     {
      "nom": "Les 6 situations en un coup d'œil",
      "tag": "methodes-resolution-widget"
     },
     {
      "nom": "Racines, somme et produit",
      "tag": "viete-racines-widget"
     }
    ]
   },
   {
    "n": 4,
    "id": "factoriser-ecrire",
    "titre": "Factoriser, écrire l'équation",
    "exercices": [
     {
      "titre": "Relations entre racines et coefficients",
      "code": "gen67",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen67"
     }
    ],
    "ateliers": []
   },
   {
    "n": 5,
    "id": "parametre-bicarree",
    "titre": "Paramètre et bicarrée",
    "exercices": [
     {
      "titre": "Équation à paramètre m",
      "code": "gen115",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/4e/gen115"
     },
     {
      "titre": "Bicarrées et changement de variable",
      "code": "gen116",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen116"
     }
    ],
    "ateliers": [
     {
      "nom": "Faire varier le paramètre",
      "tag": "parametre-m-widget"
     },
     {
      "nom": "Équation bicarrée : poser t = x²",
      "tag": "bicarree-widget"
     }
    ]
   },
   {
    "n": 6,
    "id": "etudier-signe",
    "titre": "Signe d'un trinôme",
    "exercices": [],
    "ateliers": []
   },
   {
    "n": 7,
    "id": "inequation-second-degre",
    "titre": "Inéquation du second degré",
    "exercices": [
     {
      "titre": "Tableau de signes",
      "code": "gen2",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen2"
     },
     {
      "titre": "Construire une inéquation à partir de sa solution",
      "code": "gen120",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/4e/gen120"
     },
     {
      "titre": "Parabole et droite : intersection et position",
      "code": "gen118",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen118"
     },
     {
      "titre": "Lire une inéquation sur un graphique",
      "code": "gen117",
      "competences": [
       "Connaître"
      ],
      "href": "/entrainement/4e/gen117"
     }
    ],
    "ateliers": [
     {
      "nom": "Le tableau de signes en direct",
      "tag": "signe-trinome-widget"
     },
     {
      "nom": "Parabole et droite",
      "tag": "parabole-droite-widget"
     }
    ]
   },
   {
    "n": 8,
    "id": "signe-produit",
    "titre": "Signe d'un produit",
    "exercices": [
     {
      "titre": "Tableau de signes à plusieurs facteurs",
      "code": "gen5",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen5"
     }
    ],
    "ateliers": [
     {
      "nom": "2 ou 3 facteurs à la fois",
      "tag": "signe-produit-widget"
     }
    ]
   },
   {
    "n": 9,
    "id": "simplifier",
    "titre": "Simplifier une fraction",
    "exercices": [
     {
      "titre": "Simplifier des fractions",
      "code": "gen3",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen3"
     }
    ],
    "ateliers": [
     {
      "nom": "Le point creux",
      "tag": "simplification-trou-widget"
     }
    ]
   },
   {
    "n": 10,
    "id": "inconnue-denominateur",
    "titre": "L'inconnue au dénominateur",
    "exercices": [
     {
      "titre": "L'inconnue au dénominateur",
      "code": "gen4",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen4"
     }
    ],
    "ateliers": [
     {
      "nom": "D'où vient la racine étrangère ?",
      "tag": "racine-etrangere-rationnelle-widget"
     }
    ]
   },
   {
    "n": 11,
    "id": "inequations-rationnelles",
    "titre": "Inéquations rationnelles",
    "exercices": [
     {
      "titre": "Inéquations rationnelles",
      "code": "gen6",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen6"
     }
    ],
    "ateliers": [
     {
      "nom": "Pourquoi pas de produit en croix ?",
      "tag": "signe-produit-widget"
     }
    ]
   },
   {
    "n": 12,
    "id": "contexte",
    "titre": "Équations en contexte",
    "exercices": [
     {
      "titre": "Équations/inéquations en contexte",
      "code": "gen57",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/4e/gen57"
     },
     {
      "titre": "Problèmes avec une fraction",
      "code": "gen119",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/4e/gen119"
     }
    ],
    "ateliers": [
     {
      "nom": "Un seuil, un domaine",
      "tag": "seuil-ballon-widget"
     }
    ]
   },
   {
    "n": 13,
    "id": "revision",
    "titre": "Révision : vrai ou faux",
    "exercices": [
     {
      "titre": "Équations et inéquations du second degré — quiz vrai/faux",
      "code": "gen61",
      "competences": [
       "Connaître"
      ],
      "href": "/entrainement/4e/gen61"
     },
     {
      "titre": "Détective d'erreurs : second degré",
      "code": "gen121",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/4e/gen121"
     }
    ],
    "ateliers": []
   }
  ],
  "quiz": []
 },
 "4e/caracteristiques-fonctions-reference": {
  "points": [
   {
    "n": 1,
    "id": "definition-fonction",
    "titre": "Qu'est-ce qu'une fonction ?",
    "exercices": [],
    "ateliers": []
   },
   {
    "n": 2,
    "id": "domaine",
    "titre": "Domaine sur un graphique",
    "exercices": [],
    "ateliers": []
   },
   {
    "n": 3,
    "id": "image-zeros",
    "titre": "Image et zéros",
    "exercices": [],
    "ateliers": []
   },
   {
    "n": 4,
    "id": "parite",
    "titre": "Parité",
    "exercices": [],
    "ateliers": []
   },
   {
    "n": 5,
    "id": "variations",
    "titre": "Variations et extremums",
    "exercices": [
     {
      "titre": "Caractéristiques d'une fonction (lecture graphique)",
      "code": "gen12",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen12"
     }
    ],
    "ateliers": []
   },
   {
    "n": 6,
    "id": "resoudre-graphiquement",
    "titre": "Résoudre graphiquement",
    "exercices": [
     {
      "titre": "Lire un graphique en contexte",
      "code": "gen70",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/4e/gen70"
     }
    ],
    "ateliers": [
     {
      "nom": "Lire une courbe : image, antécédents, inéquation, extremums",
      "tag": "lire-courbe-widget"
     }
    ]
   },
   {
    "n": 7,
    "id": "six-fonctions",
    "titre": "Les six familles",
    "exercices": [],
    "ateliers": [
     {
      "nom": "Miroir ou demi-tour ?",
      "tag": "familles-parite-widget"
     }
    ]
   },
   {
    "n": 8,
    "id": "carre-cube",
    "titre": "x² et x³",
    "exercices": [],
    "ateliers": []
   },
   {
    "n": 9,
    "id": "racines",
    "titre": "√x et ∛x",
    "exercices": [],
    "ateliers": []
   },
   {
    "n": 10,
    "id": "inverse",
    "titre": "La fonction 1/x",
    "exercices": [],
    "ateliers": [
     {
      "nom": "Teste toi-même la monotonie",
      "tag": "inverse-monotonie-widget"
     }
    ]
   },
   {
    "n": 11,
    "id": "valeur-absolue",
    "titre": "La fonction |x|",
    "exercices": [],
    "ateliers": []
   },
   {
    "n": 12,
    "id": "algebrique",
    "titre": "Étude algébrique",
    "exercices": [
     {
      "titre": "Caractéristiques algébriques d'une fonction de référence",
      "code": "gen13",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen13"
     },
     {
      "titre": "Problèmes modélisés par une fonction de référence",
      "code": "gen68",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/4e/gen68"
     }
    ],
    "ateliers": [
     {
      "nom": "Combien de solutions ?",
      "tag": "combien-zeros-widget"
     },
     {
      "nom": "Pourquoi vérifier après avoir élevé au carré ?",
      "tag": "solution-etrangere-widget"
     }
    ]
   },
   {
    "n": 13,
    "id": "transformations",
    "titre": "Transformer une fonction",
    "exercices": [
     {
      "titre": "Transformations graphiques — fonctions de référence",
      "code": "gen10",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen10"
     }
    ],
    "ateliers": [
     {
      "nom": "Transformer pas à pas",
      "tag": "pas-a-pas-transformations-widget"
     },
     {
      "nom": "Les 8 paramètres en direct",
      "tag": "transformation-8-parametres-widget"
     }
    ]
   },
   {
    "n": 14,
    "id": "forme-canonique",
    "titre": "Vers la forme canonique",
    "exercices": [
     {
      "titre": "Forme canonique et transformations — fonctions de référence",
      "code": "gen11",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen11"
     }
    ],
    "ateliers": []
   },
   {
    "n": 15,
    "id": "domaine-image-transformee",
    "titre": "Domaine et image",
    "exercices": [
     {
      "titre": "Choisir le bon modèle",
      "code": "gen69",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/4e/gen69"
     },
     {
      "titre": "Le portrait-robot d'une fonction",
      "code": "gen71",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/4e/gen71"
     },
     {
      "titre": "Domaine et ensemble image après transformations",
      "code": "gen72",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/4e/gen72"
     }
    ],
    "ateliers": []
   },
   {
    "n": 16,
    "id": "revision",
    "titre": "Révision : vrai ou faux",
    "exercices": [
     {
      "titre": "Caractéristiques d'une fonction & fonctions de référence — quiz vrai/faux",
      "code": "gen62",
      "competences": [
       "Connaître"
      ],
      "href": "/entrainement/4e/gen62"
     }
    ],
    "ateliers": []
   }
  ],
  "quiz": []
 },
 "4e/statistique-descriptive": {
  "points": [
   {
    "n": 1,
    "id": "vocabulaire",
    "titre": "Le vocabulaire",
    "exercices": [],
    "ateliers": []
   },
   {
    "n": 2,
    "id": "frequences",
    "titre": "Tableau de fréquences",
    "exercices": [
     {
      "titre": "Tableau de fréquences",
      "code": "gen30",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen30"
     },
     {
      "titre": "Diagrammes et graphiques trompeurs",
      "code": "gen111",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen111"
     }
    ],
    "ateliers": []
   },
   {
    "n": 3,
    "id": "histogramme",
    "titre": "Classes et histogramme",
    "exercices": [
     {
      "titre": "Regroupement en classes et histogramme",
      "code": "gen31",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen31"
     }
    ],
    "ateliers": [
     {
      "nom": "Combien de classes choisir ?",
      "tag": "choix-classes-widget"
     },
     {
      "nom": "Sur quelle classe tombe x ?",
      "tag": "frontiere-classe-widget"
     }
    ]
   },
   {
    "n": 4,
    "id": "moyenne",
    "titre": "Moyenne pondérée",
    "exercices": [
     {
      "titre": "Moyenne pondérée",
      "code": "gen32",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen32"
     },
     {
      "titre": "Retrouver une valeur manquante",
      "code": "gen109",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/4e/gen109"
     }
    ],
    "ateliers": []
   },
   {
    "n": 5,
    "id": "mediane-quartiles",
    "titre": "Médiane et quartiles",
    "exercices": [],
    "ateliers": []
   },
   {
    "n": 6,
    "id": "polygone-cumule",
    "titre": "Polygone des cumulés",
    "exercices": [],
    "ateliers": [
     {
      "nom": "Le seuil, en valeurs isolées puis en classes",
      "tag": "seuil-cumule-widget"
     }
    ]
   },
   {
    "n": 7,
    "id": "mode",
    "titre": "Le mode",
    "exercices": [
     {
      "titre": "Paramètres de position",
      "code": "gen33",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen33"
     }
    ],
    "ateliers": []
   },
   {
    "n": 8,
    "id": "valeur-centrale",
    "titre": "Quelle valeur centrale ?",
    "exercices": [
     {
      "titre": "Moyenne ou médiane ? La valeur aberrante",
      "code": "gen110",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/4e/gen110"
     }
    ],
    "ateliers": [
     {
      "nom": "La valeur aberrante",
      "tag": "valeur-aberrante-widget"
     }
    ]
   },
   {
    "n": 9,
    "id": "boite",
    "titre": "Boîte à moustaches",
    "exercices": [
     {
      "titre": "Boîte à moustaches",
      "code": "gen36",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen36"
     }
    ],
    "ateliers": [
     {
      "nom": "Une boîte à moustaches vivante",
      "tag": "boite-moustaches-vivante-widget"
     }
    ]
   },
   {
    "n": 10,
    "id": "etendue",
    "titre": "L'étendue",
    "exercices": [],
    "ateliers": []
   },
   {
    "n": 11,
    "id": "variance-ecart-type",
    "titre": "Variance et écart-type",
    "exercices": [
     {
      "titre": "Paramètres de dispersion",
      "code": "gen34",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen34"
     }
    ],
    "ateliers": [
     {
      "nom": "Même moyenne, dispersion différente",
      "tag": "dispersion-comparee-widget"
     }
    ]
   },
   {
    "n": 12,
    "id": "transformer-donnees",
    "titre": "Transformer les données",
    "exercices": [
     {
      "titre": "Effet d'une transformation des données",
      "code": "gen108",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/4e/gen108"
     }
    ],
    "ateliers": []
   },
   {
    "n": 13,
    "id": "tchebychev",
    "titre": "Inégalité de Bienaymé-Tchebychev",
    "exercices": [
     {
      "titre": "Inégalité de Bienaymé-Tchebychev",
      "code": "gen37",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen37"
     }
    ],
    "ateliers": [
     {
      "nom": "Une garantie minimale",
      "tag": "tchebychev-garantie-widget"
     }
    ]
   },
   {
    "n": 14,
    "id": "comparaison",
    "titre": "Comparer deux séries",
    "exercices": [
     {
      "titre": "Comparaison de deux séries statistiques",
      "code": "gen38",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/4e/gen38"
     }
    ],
    "ateliers": [
     {
      "nom": "Deux séries, deux courbes cumulées",
      "tag": "deux-courbes-cumulees-widget"
     }
    ]
   },
   {
    "n": 15,
    "id": "revision",
    "titre": "Révision et synthèse",
    "exercices": [
     {
      "titre": "Synthèse — Statistique descriptive complète",
      "code": "gen35",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen35"
     },
     {
      "titre": "Détective d'erreurs : statistique",
      "code": "gen112",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/4e/gen112"
     },
     {
      "titre": "Statistique descriptive à une variable — quiz vrai/faux",
      "code": "gen59",
      "competences": [
       "Connaître"
      ],
      "href": "/entrainement/4e/gen59"
     }
    ],
    "ateliers": []
   }
  ],
  "quiz": []
 },
 "4e/cercle-trigonometrique-triangles": {
  "points": [
   {
    "n": 1,
    "id": "cercle",
    "titre": "Placer un angle",
    "exercices": [
     {
      "titre": "Placement et lecture sur le cercle trigonométrique",
      "code": "gen14",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen14"
     }
    ],
    "ateliers": [
     {
      "nom": "Explore le cercle",
      "tag": "cercle-explorateur-widget"
     }
    ]
   },
   {
    "n": 2,
    "id": "identite",
    "titre": "Identité fondamentale",
    "exercices": [
     {
      "titre": "L'un sans l'autre",
      "code": "gen16",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen16"
     }
    ],
    "ateliers": [
     {
      "nom": "Le piège du ±",
      "tag": "identite-signe-widget"
     }
    ]
   },
   {
    "n": 3,
    "id": "remarquables",
    "titre": "Valeurs remarquables",
    "exercices": [
     {
      "titre": "Valeurs remarquables",
      "code": "gen15",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen15"
     },
     {
      "titre": "Lire sur le cercle trigonométrique",
      "code": "gen122",
      "competences": [
       "Connaître"
      ],
      "href": "/entrainement/4e/gen122"
     }
    ],
    "ateliers": [
     {
      "nom": "La famille d'un angle",
      "tag": "valeurs-remarquables-widget"
     }
    ]
   },
   {
    "n": 4,
    "id": "associes",
    "titre": "Angles associés",
    "exercices": [
     {
      "titre": "Angles associés",
      "code": "gen17",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen17"
     },
     {
      "titre": "Valeur exacte sans calculatrice",
      "code": "gen76",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen76"
     }
    ],
    "ateliers": [
     {
      "nom": "Les quatre miroirs",
      "tag": "angles-associes-widget"
     }
    ]
   },
   {
    "n": 5,
    "id": "equations",
    "titre": "Équations trigonométriques",
    "exercices": [
     {
      "titre": "Quel angle ?",
      "code": "gen18",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen18"
     },
     {
      "titre": "Équations trigonométriques à transformer",
      "code": "gen78",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen78"
     },
     {
      "titre": "Le cercle dans le réel : rotations en contexte",
      "code": "gen79",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/4e/gen79"
     }
    ],
    "ateliers": [
     {
      "nom": "Quand 2 solutions deviennent 1",
      "tag": "equation-trig-cas-limite-widget"
     },
     {
      "nom": "Roue et hauteur",
      "tag": "roue-hauteur-widget"
     }
    ]
   },
   {
    "n": 6,
    "id": "loi-sinus",
    "titre": "Loi des sinus",
    "exercices": [
     {
      "titre": "Cas ambigu : 0, 1 ou 2 triangles ?",
      "code": "gen74",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen74"
     }
    ],
    "ateliers": [
     {
      "nom": "Le cas ambigu (SSA)",
      "tag": "triangle-cas-ambigu-widget"
     }
    ]
   },
   {
    "n": 7,
    "id": "loi-cosinus",
    "titre": "Loi des cosinus",
    "exercices": [],
    "ateliers": [
     {
      "nom": "Un triangle qui se déforme",
      "tag": "triangle-deformable-widget"
     }
    ]
   },
   {
    "n": 8,
    "id": "quelle-formule",
    "titre": "Quelle formule ?",
    "exercices": [
     {
      "titre": "Triangle quelconque",
      "code": "gen19",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen19"
     },
     {
      "titre": "Résoudre complètement un triangle",
      "code": "gen73",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen73"
     },
     {
      "titre": "Le détective d'erreurs",
      "code": "gen81",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/4e/gen81"
     }
    ],
    "ateliers": [
     {
      "nom": "Quelle loi ?",
      "tag": "quelle-loi-widget"
     }
    ]
   },
   {
    "n": 9,
    "id": "aire-triangle",
    "titre": "Aire d'un triangle",
    "exercices": [
     {
      "titre": "Aire d'un triangle quelconque",
      "code": "gen75",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen75"
     }
    ],
    "ateliers": []
   },
   {
    "n": 10,
    "id": "triangulation",
    "titre": "Triangles liés",
    "exercices": [
     {
      "titre": "Triangles liés",
      "code": "gen58",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/4e/gen58"
     },
     {
      "titre": "Composer deux forces ou deux vitesses",
      "code": "gen80",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/4e/gen80"
     },
     {
      "titre": "Du texte au triangle",
      "code": "gen77",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/4e/gen77"
     }
    ],
    "ateliers": [
     {
      "nom": "La triangulation",
      "tag": "triangulation-widget"
     }
    ]
   },
   {
    "n": 11,
    "id": "revision",
    "titre": "Révision : vrai ou faux",
    "exercices": [
     {
      "titre": "Cercle trigonométrique & triangles quelconques — quiz vrai/faux",
      "code": "gen63",
      "competences": [
       "Connaître"
      ],
      "href": "/entrainement/4e/gen63"
     }
    ],
    "ateliers": []
   }
  ],
  "quiz": []
 },
 "4e/calcul-vectoriel": {
  "points": [
   {
    "n": 1,
    "id": "definition",
    "titre": "Qu'est-ce qu'un vecteur ?",
    "exercices": [],
    "ateliers": [
     {
      "nom": "Vecteurs égaux et parallélogramme",
      "tag": "egalite-parallelogramme-widget"
     }
    ]
   },
   {
    "n": 2,
    "id": "oppose",
    "titre": "Vecteurs opposés",
    "exercices": [],
    "ateliers": []
   },
   {
    "n": 3,
    "id": "multiplicationGeometrique",
    "titre": "Multiplier par un réel",
    "exercices": [
     {
      "titre": "Construction graphique de vecteurs",
      "code": "gen23",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen23"
     }
    ],
    "ateliers": [
     {
      "nom": "Multiplier par k",
      "tag": "multiplication-k-widget"
     }
    ]
   },
   {
    "n": 4,
    "id": "additionGeometrique",
    "titre": "Additionner deux vecteurs",
    "exercices": [
     {
      "titre": "Construire une somme, une différence, un point",
      "code": "gen83",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen83"
     }
    ],
    "ateliers": [
     {
      "nom": "Additionner et soustraire",
      "tag": "somme-vecteurs-widget"
     }
    ]
   },
   {
    "n": 5,
    "id": "soustractionGeometrique",
    "titre": "Soustraire un vecteur",
    "exercices": [],
    "ateliers": []
   },
   {
    "n": 6,
    "id": "chasles",
    "titre": "Relation de Chasles",
    "exercices": [
     {
      "titre": "Réduction d'une somme de vecteurs (Chasles)",
      "code": "gen27",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen27"
     },
     {
      "titre": "Chasles sans figure : réduire et démontrer une égalité vectorielle",
      "code": "gen130",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen130"
     }
    ],
    "ateliers": [
     {
      "nom": "Le défi Chasles",
      "tag": "chasles-defi-widget"
     }
    ]
   },
   {
    "n": 7,
    "id": "decompositionGeometrique",
    "titre": "Décomposer un vecteur",
    "exercices": [
     {
      "titre": "Décomposer un vecteur selon deux directions",
      "code": "gen82",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen82"
     }
    ],
    "ateliers": [
     {
      "nom": "Décomposer un vecteur",
      "tag": "decomposition-vecteur-widget"
     }
    ]
   },
   {
    "n": 8,
    "id": "composantes",
    "titre": "Les composantes",
    "exercices": [],
    "ateliers": [
     {
      "nom": "Arrivée moins départ",
      "tag": "arrivee-moins-depart-widget"
     }
    ]
   },
   {
    "n": 9,
    "id": "additionReperes",
    "titre": "Additionner dans un repère",
    "exercices": [],
    "ateliers": []
   },
   {
    "n": 10,
    "id": "multiplicationReperes",
    "titre": "Multiplier dans un repère",
    "exercices": [
     {
      "titre": "Composantes de combinaisons linéaires",
      "code": "gen22",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen22"
     }
    ],
    "ateliers": []
   },
   {
    "n": 11,
    "id": "norme",
    "titre": "Norme et distance",
    "exercices": [
     {
      "titre": "Norme d'un vecteur et distance entre 2 points",
      "code": "gen26",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen26"
     },
     {
      "titre": "Carte au trésor et randonnée : déplacements successifs",
      "code": "gen86",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/4e/gen86"
     }
    ],
    "ateliers": [
     {
      "nom": "Distances et nature d'un triangle",
      "tag": "distance-triangle-widget"
     },
     {
      "nom": "La carte au trésor",
      "tag": "carte-tresor-widget"
     }
    ]
   },
   {
    "n": 12,
    "id": "relation",
    "titre": "Translation et milieu",
    "exercices": [
     {
      "titre": "Relation vectorielle (guidée)",
      "code": "gen21",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen21"
     },
     {
      "titre": "Relation vectorielle",
      "code": "gen20",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen20"
     }
    ],
    "ateliers": [
     {
      "nom": "Placer un point grâce à un vecteur",
      "tag": "milieu-piege-widget"
     },
     {
      "nom": "Le quatrième sommet",
      "tag": "egalite-parallelogramme-widget"
     }
    ]
   },
   {
    "n": 13,
    "id": "colinearite",
    "titre": "Colinéarité et alignement",
    "exercices": [
     {
      "titre": "Colinéarité et alignement de points",
      "code": "gen24",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen24"
     },
     {
      "titre": "Viser une cible : trajectoires rectilignes",
      "code": "gen89",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/4e/gen89"
     },
     {
      "titre": "Démontrer avec des vecteurs",
      "code": "gen85",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/4e/gen85"
     }
    ],
    "ateliers": [
     {
      "nom": "Colinéarité ou orthogonalité ?",
      "tag": "test-colinearite-widget"
     }
    ]
   },
   {
    "n": 14,
    "id": "orthogonalite",
    "titre": "Orthogonalité",
    "exercices": [
     {
      "titre": "Orthogonalité et Pythagore généralisé",
      "code": "gen25",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen25"
     },
     {
      "titre": "Nature d'un quadrilatère",
      "code": "gen84",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen84"
     }
    ],
    "ateliers": []
   },
   {
    "n": 15,
    "id": "directeur",
    "titre": "Vecteurs directeurs",
    "exercices": [
     {
      "titre": "Vecteurs directeurs d'une droite",
      "code": "gen129",
      "competences": [
       "Connaître"
      ],
      "href": "/entrainement/4e/gen129"
     }
    ],
    "ateliers": [
     {
      "nom": "Les vecteurs directeurs d'une droite",
      "tag": "vecteur-directeur-widget"
     }
    ]
   },
   {
    "n": 16,
    "id": "comparaison",
    "titre": "Comparer des vecteurs",
    "exercices": [
     {
      "titre": "Comparaison visuelle de vecteurs sur figure",
      "code": "gen28",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen28"
     }
    ],
    "ateliers": [
     {
      "nom": "Longueur, direction, sens",
      "tag": "longueur-direction-sens-widget"
     }
    ]
   },
   {
    "n": 17,
    "id": "applications",
    "titre": "La résultante (physique)",
    "exercices": [
     {
      "titre": "Applications physiques (résultante de vecteurs)",
      "code": "gen29",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/4e/gen29"
     },
     {
      "titre": "Traverser une rivière : vitesses en composantes",
      "code": "gen87",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/4e/gen87"
     },
     {
      "titre": "Équilibre de forces en composantes",
      "code": "gen90",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/4e/gen90"
     },
     {
      "titre": "Chantier et terrains : alignement, équerre, parallélisme, milieu",
      "code": "gen88",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/4e/gen88"
     }
    ],
    "ateliers": [
     {
      "nom": "La règle du parallélogramme",
      "tag": "resultante-vecteurs-widget"
     },
     {
      "nom": "Traverser la rivière",
      "tag": "traversee-riviere-widget"
     },
     {
      "nom": "L'équilibre de trois forces",
      "tag": "equilibre-forces-widget"
     }
    ]
   },
   {
    "n": 18,
    "id": "revision",
    "titre": "Révision : vrai ou faux",
    "exercices": [
     {
      "titre": "Le détective d'erreurs vectoriel",
      "code": "gen91",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/4e/gen91"
     }
    ],
    "ateliers": []
   }
  ],
  "quiz": [
   {
    "titre": "Calcul vectoriel — quiz vrai/faux",
    "code": "gen64",
    "competences": [
     "Connaître"
    ],
    "href": "/entrainement/4e/gen64"
   }
  ]
 },
 "4e/geometrie-analytique-plane": {
  "points": [
   {
    "n": 1,
    "id": "vectorielle-parametriques",
    "titre": "Vectorielle et paramétriques",
    "exercices": [],
    "ateliers": []
   },
   {
    "n": 2,
    "id": "equation-cartesienne",
    "titre": "Équation cartésienne",
    "exercices": [],
    "ateliers": [
     {
      "nom": "Une droite, quatre écritures",
      "tag": "droite-formes-widget"
     }
    ]
   },
   {
    "n": 3,
    "id": "caracteristiques",
    "titre": "Pente et angle",
    "exercices": [
     {
      "titre": "Caractéristiques d'une droite",
      "code": "gen46",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen46"
     }
    ],
    "ateliers": [
     {
      "nom": "Pente et angle",
      "tag": "pente-angle-widget"
     }
    ]
   },
   {
    "n": 4,
    "id": "ecrire-equation",
    "titre": "Écrire l'équation",
    "exercices": [
     {
      "titre": "Équation d'une droite",
      "code": "gen42",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen42"
     }
    ],
    "ateliers": []
   },
   {
    "n": 5,
    "id": "lire-tracer",
    "titre": "Lire et tracer",
    "exercices": [
     {
      "titre": "Lecture graphique",
      "code": "gen43",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen43"
     },
     {
      "titre": "Construction graphique",
      "code": "gen44",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen44"
     },
     {
      "titre": "Lire une droite : associer droites et équations",
      "code": "gen132",
      "competences": [
       "Connaître"
      ],
      "href": "/entrainement/4e/gen132"
     }
    ],
    "ateliers": []
   },
   {
    "n": 6,
    "id": "paralleles",
    "titre": "Droites parallèles",
    "exercices": [],
    "ateliers": []
   },
   {
    "n": 7,
    "id": "perpendiculaires",
    "titre": "Droites perpendiculaires",
    "exercices": [
     {
      "titre": "Relations entre droites",
      "code": "gen45",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen45"
     },
     {
      "titre": "Droites dépendant d'un paramètre",
      "code": "gen95",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen95"
     }
    ],
    "ateliers": [
     {
      "nom": "Parallèles, perpendiculaires ou sécantes ?",
      "tag": "relations-droites-widget"
     }
    ]
   },
   {
    "n": 8,
    "id": "intersection",
    "titre": "Intersection de deux droites",
    "exercices": [
     {
      "titre": "Intersection entre deux droites",
      "code": "gen48",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen48"
     },
     {
      "titre": "Trajectoires et rencontre",
      "code": "gen97",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/4e/gen97"
     }
    ],
    "ateliers": [
     {
      "nom": "Deux mobiles",
      "tag": "deux-mobiles-widget"
     }
    ]
   },
   {
    "n": 9,
    "id": "distance",
    "titre": "Distance point-droite",
    "exercices": [
     {
      "titre": "Distance point-droite et droite-droite",
      "code": "gen47",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen47"
     },
     {
      "titre": "Droites remarquables d'un triangle",
      "code": "gen94",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/4e/gen94"
     },
     {
      "titre": "Projeté orthogonal, symétrique et réflexion",
      "code": "gen96",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/4e/gen96"
     }
    ],
    "ateliers": [
     {
      "nom": "La plus courte distance",
      "tag": "distance-droite-widget"
     },
     {
      "nom": "Droites remarquables",
      "tag": "droites-remarquables-widget"
     },
     {
      "nom": "Réflexion, où viser ?",
      "tag": "reflexion-viser-widget"
     }
    ]
   },
   {
    "n": 10,
    "id": "notion-lieu",
    "titre": "Lieu géométrique",
    "exercices": [
     {
      "titre": "Traduire un lieu géométrique en équation",
      "code": "gen131",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen131"
     }
    ],
    "ateliers": [
     {
      "nom": "Le lieu se dessine",
      "tag": "lieu-trace-widget"
     }
    ]
   },
   {
    "n": 11,
    "id": "cercle",
    "titre": "Le cercle",
    "exercices": [
     {
      "titre": "Équation depuis un graphe",
      "code": "gen49",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen49"
     },
     {
      "titre": "Centre et rayon",
      "code": "gen50",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen50"
     },
     {
      "titre": "Tangente et position relative",
      "code": "gen92",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen92"
     },
     {
      "titre": "Déterminer un cercle par des conditions",
      "code": "gen93",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/4e/gen93"
     }
    ],
    "ateliers": [
     {
      "nom": "Centre, rayon et équation",
      "tag": "cercle-equation-widget"
     }
    ]
   },
   {
    "n": 12,
    "id": "foyer-directrice",
    "titre": "Parabole : définition",
    "exercices": [
     {
      "titre": "Construction graphique de la parabole",
      "code": "gen53",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen53"
     }
    ],
    "ateliers": [
     {
      "nom": "Foyer et directrice",
      "tag": "parabole-foyer-widget"
     }
    ]
   },
   {
    "n": 13,
    "id": "equation-parabole",
    "titre": "Équation de la parabole",
    "exercices": [
     {
      "titre": "Équation depuis un graphe",
      "code": "gen51",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen51"
     },
     {
      "titre": "Sommet, foyer, p, directrice",
      "code": "gen52",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen52"
     }
    ],
    "ateliers": []
   },
   {
    "n": 14,
    "id": "lieux",
    "titre": "Intersection de deux lieux",
    "exercices": [
     {
      "titre": "Lieux géométriques",
      "code": "gen54",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/4e/gen54"
     },
     {
      "titre": "Intersection de deux cercles",
      "code": "gen98",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen98"
     }
    ],
    "ateliers": [
     {
      "nom": "Droite et cercle",
      "tag": "droite-cercle-widget"
     },
     {
      "nom": "Deux cercles",
      "tag": "deux-cercles-widget"
     }
    ]
   },
   {
    "n": 15,
    "id": "revision",
    "titre": "Révision : vrai ou faux",
    "exercices": [
     {
      "titre": "Détective d'erreurs : géométrie analytique",
      "code": "gen99",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/4e/gen99"
     }
    ],
    "ateliers": []
   }
  ],
  "quiz": [
   {
    "titre": "Géométrie analytique plane — quiz vrai/faux",
    "code": "gen65",
    "competences": [
     "Connaître"
    ],
    "href": "/entrainement/4e/gen65"
   }
  ]
 },
 "4e/geometrie-dans-espace": {
  "points": [
   {
    "n": 1,
    "id": "cavaliere",
    "titre": "Perspective cavalière",
    "exercices": [
     {
      "titre": "Dessiner en perspective cavalière",
      "code": "gen104",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen104"
     },
     {
      "titre": "Lire un solide en perspective : vocabulaire et positions",
      "code": "gen133",
      "competences": [
       "Connaître"
      ],
      "href": "/entrainement/4e/gen133"
     }
    ],
    "ateliers": [
     {
      "nom": "Régler la perspective cavalière",
      "tag": "cavaliere-reglage-widget"
     }
    ]
   },
   {
    "n": 2,
    "id": "determiner-plan",
    "titre": "Déterminer un plan",
    "exercices": [
     {
      "titre": "Ces données déterminent-elles un plan ?",
      "code": "gen100",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen100"
     },
     {
      "titre": "Points d'un plan sur un solide",
      "code": "gen133",
      "competences": [
       "Connaître"
      ],
      "href": "/entrainement/4e/gen133"
     }
    ],
    "ateliers": [
     {
      "nom": "Le livre de plans",
      "tag": "livre-plans-widget"
     }
    ]
   },
   {
    "n": 3,
    "id": "deux-droites",
    "titre": "Positions de deux droites",
    "exercices": [
     {
      "titre": "Positions de deux droites et plan déterminé",
      "code": "gen100",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen100"
     }
    ],
    "ateliers": [
     {
      "nom": "Positions dans le cube",
      "tag": "positions-cube-widget"
     }
    ]
   },
   {
    "n": 4,
    "id": "position",
    "titre": "Droite et plan",
    "exercices": [
     {
      "titre": "Position d'une droite par rapport à un plan",
      "code": "gen39",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen39"
     }
    ],
    "ateliers": [
     {
      "nom": "Une droite et un plan dans le cube",
      "tag": "positions-cube-widget"
     }
    ]
   },
   {
    "n": 5,
    "id": "deux-plans",
    "titre": "Positions de deux plans",
    "exercices": [
     {
      "titre": "Positions de deux plans",
      "code": "gen101",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen101"
     },
     {
      "titre": "Intersection de deux plans par parallélisme",
      "code": "gen134",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen134"
     }
    ],
    "ateliers": [
     {
      "nom": "Deux plans dans le cube",
      "tag": "deux-plans-cube-widget"
     }
    ]
   },
   {
    "n": 6,
    "id": "trois-plans",
    "titre": "Trois plans",
    "exercices": [
     {
      "titre": "Positions de deux plans et de trois plans",
      "code": "gen101",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen101"
     },
     {
      "titre": "Réalité ou illusion ?",
      "code": "gen135",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/4e/gen135"
     }
    ],
    "ateliers": [
     {
      "nom": "Trois plans",
      "tag": "trois-plans-widget"
     }
    ]
   },
   {
    "n": 7,
    "id": "parallelisme",
    "titre": "Critères de parallélisme",
    "exercices": [
     {
      "titre": "Démontrer un parallélisme",
      "code": "gen103",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/4e/gen103"
     }
    ],
    "ateliers": [
     {
      "nom": "La droite témoin",
      "tag": "droite-temoin-widget"
     }
    ]
   },
   {
    "n": 8,
    "id": "point-de-percee",
    "titre": "Point de percée",
    "exercices": [
     {
      "titre": "Point de percée par plan auxiliaire",
      "code": "gen102",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen102"
     }
    ],
    "ateliers": [
     {
      "nom": "Le plan auxiliaire",
      "tag": "plan-auxiliaire-widget"
     }
    ]
   },
   {
    "n": 9,
    "id": "intersection-plans",
    "titre": "Intersection de deux plans",
    "exercices": [
     {
      "titre": "Intersection de deux plans : un point et une direction",
      "code": "gen134",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen134"
     }
    ],
    "ateliers": []
   },
   {
    "n": 10,
    "id": "section",
    "titre": "Section plane",
    "exercices": [
     {
      "titre": "Section plane d'un solide",
      "code": "gen40",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen40"
     }
    ],
    "ateliers": [
     {
      "nom": "La section d'un cube",
      "tag": "section-cube-widget"
     }
    ]
   },
   {
    "n": 11,
    "id": "fenetre-durer",
    "titre": "La fenêtre de Dürer",
    "exercices": [],
    "ateliers": [
     {
      "nom": "La fenêtre de Dürer",
      "tag": "fenetre-durer-widget"
     }
    ]
   },
   {
    "n": 12,
    "id": "point-de-fuite",
    "titre": "Point de fuite",
    "exercices": [
     {
      "titre": "Perspective centrale : point de fuite",
      "code": "gen105",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen105"
     }
    ],
    "ateliers": [
     {
      "nom": "Construire en perspective centrale",
      "tag": "point-de-fuite-widget"
     }
    ]
   },
   {
    "n": 13,
    "id": "ombre",
    "titre": "Ombre au soleil",
    "exercices": [
     {
      "titre": "Ombre au soleil",
      "code": "gen41",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen41"
     },
     {
      "titre": "Ombre à la lampe : projection centrale",
      "code": "gen106",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/4e/gen106"
     }
    ],
    "ateliers": [
     {
      "nom": "Soleil ou lampe ?",
      "tag": "ombre-soleil-lampe-widget"
     }
    ]
   },
   {
    "n": 14,
    "id": "revision",
    "titre": "Révision : vrai ou faux",
    "exercices": [
     {
      "titre": "Détective d'erreurs : géométrie dans l'espace",
      "code": "gen107",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/4e/gen107"
     }
    ],
    "ateliers": []
   }
  ],
  "quiz": [
   {
    "titre": "Géométrie dans l'espace — quiz vrai/faux",
    "code": "gen66",
    "competences": [
     "Connaître"
    ],
    "href": "/entrainement/4e/gen66"
   }
  ]
 },
 "5e-4h/fonctions-composees": {
  "points": [
   {
    "n": 1,
    "id": "vocabulaire-fonction",
    "titre": "Vocabulaire",
    "exercices": [],
    "ateliers": [
     {
      "nom": "Projections : domaine et image",
      "tag": "projections-domaine-image-widget"
     }
    ]
   },
   {
    "n": 2,
    "id": "domaine",
    "titre": "Domaine de définition",
    "exercices": [
     {
      "titre": "Domaine de définition",
      "code": "5gen1",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-4h/5gen1"
     },
     {
      "titre": "Lire domaine et image sur un graphique",
      "code": "5gen59",
      "competences": [
       "Connaître"
      ],
      "href": "/entrainement/5e-4h/5gen59"
     }
    ],
    "ateliers": [
     {
      "nom": "Le détecteur de domaine",
      "tag": "detecteur-domaine-widget"
     }
    ]
   },
   {
    "n": 3,
    "id": "composer-deux-fonctions",
    "titre": "Composer deux fonctions",
    "exercices": [
     {
      "titre": "Composée en un point",
      "code": "5gen60",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-4h/5gen60"
     }
    ],
    "ateliers": [
     {
      "nom": "La machine à composer",
      "tag": "composition-machine-widget"
     },
     {
      "nom": "Composer en un point",
      "tag": "composer-en-un-point-widget"
     }
    ]
   },
   {
    "n": 4,
    "id": "ordre-composition",
    "titre": "L'ordre compte",
    "exercices": [
     {
      "titre": "Composer des polynômes",
      "code": "5gen61",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-4h/5gen61"
     }
    ],
    "ateliers": [
     {
      "nom": "F∘g = g∘f ?",
      "tag": "commutent-affines-widget"
     },
     {
      "nom": "Le constructeur de composées",
      "tag": "constructeur-composees-widget"
     }
    ]
   },
   {
    "n": 5,
    "id": "decomposer-fonction",
    "titre": "Décomposer",
    "exercices": [
     {
      "titre": "Décomposer une fonction composée",
      "code": "5gen2",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-4h/5gen2"
     }
    ],
    "ateliers": []
   },
   {
    "n": 6,
    "id": "domaine-composee",
    "titre": "Domaine d'une composée",
    "exercices": [
     {
      "titre": "Composer f et g",
      "code": "5gen3",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-4h/5gen3"
     },
     {
      "titre": "Domaine d’une composée par l’image",
      "code": "5gen62",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-4h/5gen62"
     }
    ],
    "ateliers": [
     {
      "nom": "La simplification qui ment",
      "tag": "simplification-piege-widget"
     },
     {
      "nom": "La double condition, visualisée",
      "tag": "domaine-composee-widget"
     },
     {
      "nom": "Image ∩ domaine",
      "tag": "image-inter-domaine-widget"
     }
    ]
   },
   {
    "n": 7,
    "id": "graphique",
    "titre": "Lecture graphique",
    "exercices": [
     {
      "titre": "Composée de fonctions — lecture graphique",
      "code": "5gen4",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-4h/5gen4"
     },
     {
      "titre": "Composée sur un seul repère (droite y = x)",
      "code": "5gen63",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-4h/5gen63"
     },
     {
      "titre": "Détective d’erreurs : fonctions et composées",
      "code": "5gen58",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/5e-4h/5gen58"
     }
    ],
    "ateliers": [
     {
      "nom": "Lire une composée en rebondissant sur y = x",
      "tag": "composition-graphique-widget"
     }
    ]
   },
   {
    "n": 8,
    "id": "isoler-reinjecter",
    "titre": "Fonctions en contexte",
    "exercices": [],
    "ateliers": [
     {
      "nom": "Le bidon optimal",
      "tag": "bidon-optimal-widget"
     }
    ]
   },
   {
    "n": 9,
    "id": "operations-fonctions",
    "titre": "Somme, produit, quotient",
    "exercices": [
     {
      "titre": "Somme, produit et quotient : domaine et zéros",
      "code": "5gen83",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-4h/5gen83"
     }
    ],
    "ateliers": [
     {
      "nom": "Additionner les ordonnées",
      "tag": "additionner-ordonnees-widget"
     }
    ]
   },
   {
    "n": 10,
    "id": "cout-recette-profit",
    "titre": "Coût, recette, bénéfice",
    "exercices": [
     {
      "titre": "Problèmes-contexte",
      "code": "5gen5",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/5e-4h/5gen5"
     }
    ],
    "ateliers": [
     {
      "nom": "Le seuil de rentabilité",
      "tag": "seuil-rentabilite-widget"
     }
    ]
   }
  ],
  "quiz": [
   {
    "titre": "Quiz vrai ou faux — tout le chapitre",
    "code": "5gen39",
    "competences": [
     "Connaître"
    ],
    "href": "/entrainement/5e-4h/5gen39"
   }
  ]
 },
 "5e-4h/trigonometrie": {
  "points": [
   {
    "n": 1,
    "id": "encadrer-nombre-pi",
    "titre": "Encadrer π",
    "exercices": [
     {
      "titre": "Encadrer π comme Archimède",
      "code": "5gen56",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-4h/5gen56"
     }
    ],
    "ateliers": [
     {
      "nom": "Fais varier le nombre de côtés n",
      "tag": "archimede-widget"
     }
    ]
   },
   {
    "n": 2,
    "id": "radian",
    "titre": "Le radian",
    "exercices": [],
    "ateliers": [
     {
      "nom": "Le radian, un rayon enroulé",
      "tag": "radian-enroule-widget"
     }
    ]
   },
   {
    "n": 3,
    "id": "arc-secteur",
    "titre": "Arcs et secteurs",
    "exercices": [
     {
      "titre": "Arcs et secteurs",
      "code": "5gen6",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-4h/5gen6"
     }
    ],
    "ateliers": []
   },
   {
    "n": 4,
    "id": "polygones",
    "titre": "Figures composées",
    "exercices": [
     {
      "titre": "Polygones, arcs et secteurs",
      "code": "5gen7",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-4h/5gen7"
     }
    ],
    "ateliers": [
     {
      "nom": "Secteur, triangle et segment en direct",
      "tag": "secteur-segment-widget"
     }
    ]
   },
   {
    "n": 5,
    "id": "geometrie-cercle",
    "titre": "Segments circulaires",
    "exercices": [
     {
      "titre": "Problèmes de géométrie du cercle",
      "code": "5gen12",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/5e-4h/5gen12"
     }
    ],
    "ateliers": [
     {
      "nom": "Lentille et essuie-glace",
      "tag": "lentille-essuie-glace-widget"
     }
    ]
   },
   {
    "n": 6,
    "id": "cercle-trigonometrique",
    "titre": "Cercle trigonométrique",
    "exercices": [],
    "ateliers": []
   },
   {
    "n": 7,
    "id": "valeurs-exactes",
    "titre": "Valeurs exactes",
    "exercices": [
     {
      "titre": "Angles en radians sur le cercle",
      "code": "5gen51",
      "competences": [
       "Connaître"
      ],
      "href": "/entrainement/5e-4h/5gen51"
     }
    ],
    "ateliers": []
   },
   {
    "n": 8,
    "id": "fonction-sinus",
    "titre": "La fonction sinus",
    "exercices": [],
    "ateliers": [
     {
      "nom": "Le cercle trigonométrique relié au graphique",
      "tag": "cercle-trigo-widget"
     }
    ]
   },
   {
    "n": 9,
    "id": "fonction-cosinus",
    "titre": "La fonction cosinus",
    "exercices": [],
    "ateliers": []
   },
   {
    "n": 10,
    "id": "fonction-tangente",
    "titre": "La fonction tangente",
    "exercices": [],
    "ateliers": []
   },
   {
    "n": 11,
    "id": "parametres-sinusoide",
    "titre": "Paramètres d'une sinusoïde",
    "exercices": [
     {
      "titre": "Paramètres d'une fonction sinusoïdale",
      "code": "5gen8",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-4h/5gen8"
     },
     {
      "titre": "Construire une sinusoïde point par point",
      "code": "5gen52",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-4h/5gen52"
     }
    ],
    "ateliers": [
     {
      "nom": "Fais varier A, T (ou ω), φ et b",
      "tag": "sinusoide-widget"
     }
    ]
   },
   {
    "n": 12,
    "id": "lecture-graphique",
    "titre": "Lecture graphique",
    "exercices": [
     {
      "titre": "Paramètres — lecture graphique",
      "code": "5gen9",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-4h/5gen9"
     },
     {
      "titre": "Associer formules et courbes",
      "code": "5gen53",
      "competences": [
       "Connaître"
      ],
      "href": "/entrainement/5e-4h/5gen53"
     }
    ],
    "ateliers": [
     {
      "nom": "La courbe mystère",
      "tag": "courbe-mystere-widget"
     }
    ]
   },
   {
    "n": 13,
    "id": "extremums",
    "titre": "Extremums d'une sinusoïde",
    "exercices": [
     {
      "titre": "Extremums d'une fonction sinusoïdale",
      "code": "5gen11",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-4h/5gen11"
     }
    ],
    "ateliers": [
     {
      "nom": "Le lien avec le cercle trigonométrique",
      "tag": "extremums-sinusoide-widget"
     }
    ]
   },
   {
    "n": 14,
    "id": "equations-de-base",
    "titre": "Équations de base",
    "exercices": [],
    "ateliers": []
   },
   {
    "n": 15,
    "id": "equation-argument",
    "titre": "trig(ax + b) = c",
    "exercices": [],
    "ateliers": [
     {
      "nom": "Résous trig(ax+b) = c en direct",
      "tag": "equation-trig-widget"
     }
    ]
   },
   {
    "n": 16,
    "id": "equations-a-transformer",
    "titre": "Équations à transformer",
    "exercices": [
     {
      "titre": "Équations trigonométriques trig(ax+b)=k",
      "code": "5gen10",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-4h/5gen10"
     }
    ],
    "ateliers": [
     {
      "nom": "T = cos x, garder ou rejeter",
      "tag": "substitution-cos-widget"
     },
     {
      "nom": "Les solutions sont des intersections",
      "tag": "intersections-trig-widget"
     }
    ]
   },
   {
    "n": 17,
    "id": "modeliser-sinusoide",
    "titre": "Modéliser en contexte",
    "exercices": [
     {
      "titre": "Choisir φ quand le départ n'est pas un extremum",
      "code": "5gen54",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-4h/5gen54"
     },
     {
      "titre": "Modéliser une fonction sinusoïdale en contexte",
      "code": "5gen13",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-4h/5gen13"
     },
     {
      "titre": "Modéliser des relevés réels par une sinusoïde",
      "code": "5gen57",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/5e-4h/5gen57"
     }
    ],
    "ateliers": [
     {
      "nom": "La durée du jour selon la latitude",
      "tag": "duree-jour-latitude-widget"
     },
     {
      "nom": "Construis le modèle pas à pas",
      "tag": "modele-sinusoidal-widget"
     }
    ]
   },
   {
    "n": 18,
    "id": "inequations-sinusoidales",
    "titre": "Inéquations",
    "exercices": [
     {
      "titre": "Inéquations trigonométriques",
      "code": "5gen55",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-4h/5gen55"
     },
     {
      "titre": "Détective d'erreurs : trigonométrie",
      "code": "5gen50",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/5e-4h/5gen50"
     }
    ],
    "ateliers": [
     {
      "nom": "Au-dessus du seuil sur la grande roue",
      "tag": "seuil-grande-roue-widget"
     }
    ]
   }
  ],
  "quiz": [
   {
    "titre": "Quiz vrai ou faux — tout le chapitre",
    "code": "5gen40",
    "competences": [
     "Connaître"
    ],
    "href": "/entrainement/5e-4h/5gen40"
   }
  ]
 },
 "5e-4h/suites": {
  "points": [
   {
    "n": 1,
    "id": "suite-numerique",
    "titre": "Suite numérique",
    "exercices": [],
    "ateliers": []
   },
   {
    "n": 2,
    "id": "arithmetique-formule",
    "titre": "Suite arithmétique",
    "exercices": [],
    "ateliers": []
   },
   {
    "n": 3,
    "id": "somme-arithmetique",
    "titre": "Somme arithmétique",
    "exercices": [],
    "ateliers": [
     {
      "nom": "La double échelle",
      "tag": "gauss-double-echelle-widget"
     }
    ]
   },
   {
    "n": 4,
    "id": "inconnue-arithmetique",
    "titre": "Inconnue (arithmétique)",
    "exercices": [
     {
      "titre": "Suites arithmétiques, formule générale et termes",
      "code": "5gen14",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-4h/5gen14"
     }
    ],
    "ateliers": []
   },
   {
    "n": 5,
    "id": "geometrique-formule",
    "titre": "Suite géométrique",
    "exercices": [
     {
      "titre": "Définir et reconnaître une suite",
      "code": "5gen44",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-4h/5gen44"
     }
    ],
    "ateliers": [
     {
      "nom": "Arithmétique, géométrique, ou ni l'une ni l'autre ?",
      "tag": "arithmetique-ou-geometrique-widget"
     }
    ]
   },
   {
    "n": 6,
    "id": "pourcentages-raison",
    "titre": "Pourcentages",
    "exercices": [],
    "ateliers": []
   },
   {
    "n": 7,
    "id": "somme-geometrique",
    "titre": "Somme géométrique",
    "exercices": [
     {
      "titre": "Sommes de termes consécutifs",
      "code": "5gen45",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-4h/5gen45"
     }
    ],
    "ateliers": []
   },
   {
    "n": 8,
    "id": "inconnue-geometrique",
    "titre": "Inconnue (géométrique)",
    "exercices": [
     {
      "titre": "Suites géométriques, formule générale et termes",
      "code": "5gen15",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-4h/5gen15"
     },
     {
      "titre": "Trois termes consécutifs",
      "code": "5gen46",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-4h/5gen46"
     }
    ],
    "ateliers": []
   },
   {
    "n": 9,
    "id": "limite-convergence",
    "titre": "Convergence et divergence",
    "exercices": [],
    "ateliers": [
     {
      "nom": "Les 4 comportements en direct",
      "tag": "convergence-suite-widget"
     }
    ]
   },
   {
    "n": 10,
    "id": "somme-infinie-geometrique",
    "titre": "Somme infinie",
    "exercices": [
     {
      "titre": "Somme infinie en situation",
      "code": "5gen48",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/5e-4h/5gen48"
     }
    ],
    "ateliers": [
     {
      "nom": "Une infinité de termes, une somme finie",
      "tag": "somme-infinie-zenon-widget"
     }
    ]
   },
   {
    "n": 11,
    "id": "comparer-degres",
    "titre": "Comparer les degrés",
    "exercices": [
     {
      "titre": "Convergence et divergence des suites",
      "code": "5gen16",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-4h/5gen16"
     }
    ],
    "ateliers": []
   },
   {
    "n": 12,
    "id": "problemes-classiques",
    "titre": "Problèmes classiques",
    "exercices": [
     {
      "titre": "Problèmes classiques sur les suites",
      "code": "5gen17",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/5e-4h/5gen17"
     },
     {
      "titre": "Modéliser une situation par une suite",
      "code": "5gen47",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/5e-4h/5gen47"
     },
     {
      "titre": "Détective d'erreurs : suites",
      "code": "5gen49",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/5e-4h/5gen49"
     }
    ],
    "ateliers": [
     {
      "nom": "La légende de l'échiquier",
      "tag": "echiquier-widget"
     },
     {
      "nom": "Fibonacci et le nombre d'or",
      "tag": "fibonacci-nombre-d-or-widget"
     },
     {
      "nom": "L'angle d'or du tournesol",
      "tag": "angle-d-or-widget"
     }
    ]
   },
   {
    "n": 13,
    "id": "comparaison-suites",
    "titre": "Rang de bascule",
    "exercices": [
     {
      "titre": "Comparaison numérique de deux suites",
      "code": "5gen18",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-4h/5gen18"
     }
    ],
    "ateliers": [
     {
      "nom": "Trouve le rang de bascule",
      "tag": "comparaison-suites-widget"
     }
    ]
   },
   {
    "n": 14,
    "id": "recurrente-affine",
    "titre": "Récurrente affine",
    "exercices": [
     {
      "titre": "Suite récurrente affine et régime permanent",
      "code": "5gen19",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/5e-4h/5gen19"
     }
    ],
    "ateliers": [
     {
      "nom": "Le piège de L en direct",
      "tag": "suite-recurrente-affine-widget"
     }
    ]
   }
  ],
  "quiz": [
   {
    "titre": "Quiz vrai ou faux — tout le chapitre",
    "code": "5gen41",
    "competences": [
     "Connaître"
    ],
    "href": "/entrainement/5e-4h/5gen41"
   }
  ]
 },
 "5e-4h/limites-asymptotes": {
  "points": [
   {
    "n": 1,
    "id": "bornes-domaine",
    "titre": "Bornes du domaine",
    "exercices": [],
    "ateliers": []
   },
   {
    "n": 2,
    "id": "limite-en-un-reel",
    "titre": "Limite en un réel",
    "exercices": [],
    "ateliers": [
     {
      "nom": "Aussi près que tu veux",
      "tag": "aussi-pres-que-tu-veux-widget"
     }
    ]
   },
   {
    "n": 3,
    "id": "gauche-droite",
    "titre": "Gauche et droite",
    "exercices": [],
    "ateliers": []
   },
   {
    "n": 4,
    "id": "limites-en-infini",
    "titre": "Limite en l'infini",
    "exercices": [],
    "ateliers": []
   },
   {
    "n": 5,
    "id": "operations-limites",
    "titre": "Formes indéterminées",
    "exercices": [],
    "ateliers": [
     {
      "nom": "∞ − ∞ ne vaut rien d'avance",
      "tag": "infini-moins-infini-widget"
     }
    ]
   },
   {
    "n": 6,
    "id": "limites-polynome",
    "titre": "Limites d'un polynôme",
    "exercices": [],
    "ateliers": []
   },
   {
    "n": 7,
    "id": "rationnelle-en-un-reel",
    "titre": "Rationnelle en un réel",
    "exercices": [],
    "ateliers": [
     {
      "nom": "Nid-de-poule ou gouffre ?",
      "tag": "point-vide-ou-asymptote-widget"
     }
    ]
   },
   {
    "n": 8,
    "id": "rationnelle-en-infini",
    "titre": "Rationnelle en l'infini",
    "exercices": [
     {
      "titre": "Limites, reconnaissance et calcul",
      "code": "5gen20",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-4h/5gen20"
     }
    ],
    "ateliers": [
     {
      "nom": "Le terme dominant écrase les autres",
      "tag": "terme-dominant-widget"
     }
    ]
   },
   {
    "n": 9,
    "id": "expression-conjuguee",
    "titre": "Expression conjuguée",
    "exercices": [
     {
      "titre": "Limites avec racines carrées : expression conjuguée",
      "code": "5gen64",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-4h/5gen64"
     }
    ],
    "ateliers": []
   },
   {
    "n": 10,
    "id": "definir-asymptote",
    "titre": "Définir une asymptote",
    "exercices": [],
    "ateliers": []
   },
   {
    "n": 11,
    "id": "calcul-asymptote-oblique",
    "titre": "Asymptote oblique",
    "exercices": [
     {
      "titre": "Asymptote oblique",
      "code": "5gen21",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-4h/5gen21"
     }
    ],
    "ateliers": [
     {
      "nom": "Prends du recul",
      "tag": "zoom-arriere-asymptote-widget"
     },
     {
      "nom": "Les 4 cas du degré en direct",
      "tag": "degre-asymptote-widget"
     }
    ]
   },
   {
    "n": 12,
    "id": "lecture-graphique",
    "titre": "Lecture graphique",
    "exercices": [
     {
      "titre": "Limites et asymptotes — lecture graphique",
      "code": "5gen22",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-4h/5gen22"
     },
     {
      "titre": "Du tableau de limites au graphique",
      "code": "5gen66",
      "competences": [
       "Connaître"
      ],
      "href": "/entrainement/5e-4h/5gen66"
     }
    ],
    "ateliers": [
     {
      "nom": "De quel côté ça part ?",
      "tag": "cote-asymptote-widget"
     }
    ]
   },
   {
    "n": 13,
    "id": "limites-contexte",
    "titre": "Limites en contexte",
    "exercices": [
     {
      "titre": "Limites et asymptotes en contexte",
      "code": "5gen23",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/5e-4h/5gen23"
     }
    ],
    "ateliers": [
     {
      "nom": "La cuve d'eau salée",
      "tag": "cuve-eau-salee-widget"
     },
     {
      "nom": "Plancher ou plafond, jamais atteint",
      "tag": "plancher-plafond-widget"
     }
    ]
   },
   {
    "n": 14,
    "id": "etude-complete",
    "titre": "Étude complète",
    "exercices": [
     {
      "titre": "Étude complète",
      "code": "5gen24",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-4h/5gen24"
     },
     {
      "titre": "Retrouver une fonction à partir de ses asymptotes",
      "code": "5gen65",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-4h/5gen65"
     },
     {
      "titre": "Détective d’erreurs : limites",
      "code": "5gen67",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/5e-4h/5gen67"
     }
    ],
    "ateliers": [
     {
      "nom": "Où la courbe recoupe-t-elle son asymptote ?",
      "tag": "recoupement-widget"
     }
    ]
   }
  ],
  "quiz": [
   {
    "titre": "Quiz vrai ou faux — tout le chapitre",
    "code": "5gen42",
    "competences": [
     "Connaître"
    ],
    "href": "/entrainement/5e-4h/5gen42"
   }
  ]
 },
 "5e-4h/derivees-applications": {
  "points": [
   {
    "n": 1,
    "id": "taux-moyen",
    "titre": "Taux de variation",
    "exercices": [],
    "ateliers": []
   },
   {
    "n": 2,
    "id": "derivee-en-un-point",
    "titre": "f′(a) par la définition",
    "exercices": [
     {
      "titre": "Calculer f′(a) par la définition",
      "code": "5gen26",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-4h/5gen26"
     }
    ],
    "ateliers": [
     {
      "nom": "De la sécante à la tangente",
      "tag": "secante-tangente-widget"
     }
    ]
   },
   {
    "n": 3,
    "id": "tangente-equation",
    "titre": "Tangentes",
    "exercices": [
     {
      "titre": "Tangentes",
      "code": "5gen28",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-4h/5gen28"
     },
     {
      "titre": "Lire f(a) et f′(a) sur un graphique",
      "code": "5gen73",
      "competences": [
       "Connaître"
      ],
      "href": "/entrainement/5e-4h/5gen73"
     }
    ],
    "ateliers": [
     {
      "nom": "Zoome sur la courbe",
      "tag": "zoom-tangente-widget"
     }
    ]
   },
   {
    "n": 4,
    "id": "approximation-affine",
    "titre": "Approximation affine",
    "exercices": [
     {
      "titre": "Approximation affine",
      "code": "5gen68",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-4h/5gen68"
     }
    ],
    "ateliers": [
     {
      "nom": "L'erreur de l'approximation affine",
      "tag": "approximation-erreur-widget"
     }
    ]
   },
   {
    "n": 5,
    "id": "derivabilite",
    "titre": "Fonction dérivée",
    "exercices": [
     {
      "titre": "Dérivable ou non en a ?",
      "code": "5gen75",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-4h/5gen75"
     }
    ],
    "ateliers": []
   },
   {
    "n": 6,
    "id": "interpreter-derivee",
    "titre": "Interpréter f′(a)",
    "exercices": [
     {
      "titre": "Taux de variation instantané en contexte",
      "code": "5gen70",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-4h/5gen70"
     }
    ],
    "ateliers": []
   },
   {
    "n": 7,
    "id": "derivees-de-reference",
    "titre": "Dérivées de référence",
    "exercices": [],
    "ateliers": []
   },
   {
    "n": 8,
    "id": "somme-produit-quotient",
    "titre": "Somme, produit, quotient",
    "exercices": [],
    "ateliers": [
     {
      "nom": "Le rectangle qui grandit",
      "tag": "rectangle-produit-widget"
     }
    ]
   },
   {
    "n": 9,
    "id": "regle-chaine",
    "titre": "Règle de la chaîne",
    "exercices": [
     {
      "titre": "Fonction dérivée",
      "code": "5gen27",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-4h/5gen27"
     }
    ],
    "ateliers": [
     {
      "nom": "Les engrenages de la chaîne",
      "tag": "engrenages-chaine-widget"
     }
    ]
   },
   {
    "n": 10,
    "id": "sens-variation",
    "titre": "Signe de f′",
    "exercices": [],
    "ateliers": []
   },
   {
    "n": 11,
    "id": "concavite",
    "titre": "Signe de f″",
    "exercices": [
     {
      "titre": "Association graphique/mots ↔ signe de f′/f″",
      "code": "5gen25",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-4h/5gen25"
     }
    ],
    "ateliers": [
     {
      "nom": "F, f′ et f″ côte à côte",
      "tag": "f-fprime-fseconde-widget"
     }
    ]
   },
   {
    "n": 12,
    "id": "etude-locale",
    "titre": "Étude locale",
    "exercices": [
     {
      "titre": "Étude locale (extremums et points critiques)",
      "code": "5gen29",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-4h/5gen29"
     },
     {
      "titre": "Déterminer une fonction par des conditions",
      "code": "5gen69",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/5e-4h/5gen69"
     }
    ],
    "ateliers": [
     {
      "nom": "Point critique ou vrai extremum ?",
      "tag": "point-critique-signe-widget"
     }
    ]
   },
   {
    "n": 13,
    "id": "lecture-graphique-derivees",
    "titre": "Lecture graphique",
    "exercices": [
     {
      "titre": "Lecture graphique — dérivées et applications",
      "code": "5gen30",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-4h/5gen30"
     },
     {
      "titre": "Du graphique de f′ aux variations de f",
      "code": "5gen74",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-4h/5gen74"
     }
    ],
    "ateliers": [
     {
      "nom": "Du graphique de f′ à la courbe de f",
      "tag": "fprime-vers-f-widget"
     }
    ]
   },
   {
    "n": 14,
    "id": "etudier-fonction",
    "titre": "Étude complète",
    "exercices": [
     {
      "titre": "Étudier une fonction",
      "code": "5gen31",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-4h/5gen31"
     },
     {
      "titre": "Détective d’erreurs : dérivées",
      "code": "5gen72",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/5e-4h/5gen72"
     }
    ],
    "ateliers": [
     {
      "nom": "Construis l'étude complète",
      "tag": "etude-complete-widget"
     }
    ]
   },
   {
    "n": 15,
    "id": "optimisation-geometrique",
    "titre": "Optimisation géométrique",
    "exercices": [
     {
      "titre": "Optimisation géométrique",
      "code": "5gen32",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/5e-4h/5gen32"
     },
     {
      "titre": "Optimisation : distance et temps minimaux",
      "code": "5gen71",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/5e-4h/5gen71"
     }
    ],
    "ateliers": [
     {
      "nom": "La boîte en carton",
      "tag": "boite-carton-widget"
     },
     {
      "nom": "La canette optimale",
      "tag": "canette-optimale-widget"
     }
    ]
   },
   {
    "n": 16,
    "id": "contexte-economique",
    "titre": "Contexte économique",
    "exercices": [
     {
      "titre": "Contexte économique",
      "code": "5gen33",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/5e-4h/5gen33"
     }
    ],
    "ateliers": [
     {
      "nom": "Rm = Cm au bénéfice maximal",
      "tag": "recette-benefice-widget"
     },
     {
      "nom": "La dichotomie pas à pas",
      "tag": "dichotomie-widget"
     }
    ]
   },
   {
    "n": 17,
    "id": "extrema-bornes",
    "titre": "Extremums sur [a ; b]",
    "exercices": [
     {
      "titre": "Extrema en contexte borné",
      "code": "5gen34",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/5e-4h/5gen34"
     }
    ],
    "ateliers": [
     {
      "nom": "Le basculement vers la borne",
      "tag": "extrema-bornes-widget"
     }
    ]
   },
   {
    "n": 18,
    "id": "vitesse-position",
    "titre": "Vitesse et position",
    "exercices": [
     {
      "titre": "Vitesse et position",
      "code": "5gen35",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/5e-4h/5gen35"
     }
    ],
    "ateliers": [
     {
      "nom": "Le mobile sur sa piste",
      "tag": "mobile-piste-widget"
     }
    ]
   }
  ],
  "quiz": [
   {
    "titre": "Quiz vrai ou faux — tout le chapitre",
    "code": "5gen43",
    "competences": [
     "Connaître"
    ],
    "href": "/entrainement/5e-4h/5gen43"
   }
  ]
 },
 "5e-4h/statistique-deux-variables": {
  "points": [
   {
    "n": 1,
    "id": "nuage-point-moyen",
    "titre": "Nuage et point moyen",
    "exercices": [
     {
      "titre": "Point moyen et valeurs manquantes",
      "code": "5gen77",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-4h/5gen77"
     }
    ],
    "ateliers": []
   },
   {
    "n": 2,
    "id": "ajustement",
    "titre": "Affine ou pas ?",
    "exercices": [
     {
      "titre": "Lire un nuage de points",
      "code": "5gen76",
      "competences": [
       "Connaître"
      ],
      "href": "/entrainement/5e-4h/5gen76"
     }
    ],
    "ateliers": [
     {
      "nom": "Jusqu’où prévoir ?",
      "tag": "jusqu-ou-prevoir-widget"
     }
    ]
   },
   {
    "n": 3,
    "id": "mayer",
    "titre": "Droite de Mayer",
    "exercices": [
     {
      "titre": "Droite de Mayer",
      "code": "5gen36",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-4h/5gen36"
     }
    ],
    "ateliers": [
     {
      "nom": "Nuage, point moyen et droite de Mayer",
      "tag": "nuage-mayer-widget"
     }
    ]
   },
   {
    "n": 4,
    "id": "moindres-carres",
    "titre": "Moindres carrés",
    "exercices": [
     {
      "titre": "Droite des moindres carrés",
      "code": "5gen37",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-4h/5gen37"
     },
     {
      "titre": "Quel est le meilleur ajustement ?",
      "code": "5gen79",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/5e-4h/5gen79"
     }
    ],
    "ateliers": [
     {
      "nom": "Ta droite contre celle des moindres carrés",
      "tag": "moindres-carres-widget"
     }
    ]
   },
   {
    "n": 5,
    "id": "correlation",
    "titre": "Covariance et r",
    "exercices": [
     {
      "titre": "Covariance et coefficient de corrélation",
      "code": "5gen38",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-4h/5gen38"
     }
    ],
    "ateliers": [
     {
      "nom": "Les quatre quadrants de la covariance",
      "tag": "quadrants-covariance-widget"
     },
     {
      "nom": "Changer d’unités",
      "tag": "changer-unites-widget"
     },
     {
      "nom": "Devine r",
      "tag": "devine-r-widget"
     }
    ]
   },
   {
    "n": 6,
    "id": "interpreter",
    "titre": "Interpréter",
    "exercices": [
     {
      "titre": "Modéliser et prévoir en contexte",
      "code": "5gen78",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/5e-4h/5gen78"
     },
     {
      "titre": "Corrélation ou causalité ?",
      "code": "5gen80",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/5e-4h/5gen80"
     },
     {
      "titre": "Détective d’erreurs : statistique à deux variables",
      "code": "5gen81",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/5e-4h/5gen81"
     }
    ],
    "ateliers": [
     {
      "nom": "Le point aberrant",
      "tag": "point-aberrant-widget"
     }
    ]
   }
  ],
  "quiz": [
   {
    "titre": "Quiz vrai ou faux — tout le chapitre",
    "code": "5gen82",
    "competences": [
     "Connaître"
    ],
    "href": "/entrainement/5e-4h/5gen82"
   }
  ]
 },
 "5e-6h/nombres-reels-suites": {
  "points": [
   {
    "n": 1,
    "id": "irrationnels",
    "titre": "Irrationnels",
    "exercices": [
     {
      "titre": "Rationnel ou irrationnel ?",
      "code": "56gen14",
      "competences": [
       "Connaître"
      ],
      "href": "/entrainement/5e-6h/56gen14"
     },
     {
      "titre": "Démontrer qu’un nombre est irrationnel",
      "code": "56gen15",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen15"
     }
    ],
    "ateliers": [
     {
      "nom": "L’angle d’or du tournesol",
      "tag": "angle-d-or-widget"
     }
    ]
   },
   {
    "n": 2,
    "id": "ecritures-decimales",
    "titre": "Écritures décimales",
    "exercices": [
     {
      "titre": "Écriture décimale et fraction",
      "code": "56gen16",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen16"
     }
    ],
    "ateliers": []
   },
   {
    "n": 3,
    "id": "axiomes",
    "titre": "Axiomes de ℝ",
    "exercices": [
     {
      "titre": "Énoncés quantifiés et axiomes",
      "code": "56gen17",
      "competences": [
       "Connaître"
      ],
      "href": "/entrainement/5e-6h/56gen17"
     }
    ],
    "ateliers": [
     {
      "nom": "Des intervalles emboîtés autour de Φ",
      "tag": "phi-intervalles-widget"
     }
    ]
   },
   {
    "n": 4,
    "id": "valeur-absolue",
    "titre": "Valeur absolue",
    "exercices": [
     {
      "titre": "Équations et inéquations avec valeurs absolues",
      "code": "56gen18",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen18"
     },
     {
      "titre": "Écrire sans valeur absolue",
      "code": "56gen19",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen19"
     }
    ],
    "ateliers": [
     {
      "nom": "Valeur absolue et distance sur la droite",
      "tag": "valeur-absolue-distance-widget"
     }
    ]
   },
   {
    "n": 5,
    "id": "approcher-densite",
    "titre": "Approcher un réel",
    "exercices": [
     {
      "titre": "Héron et encadrements successifs",
      "code": "56gen20",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen20"
     }
    ],
    "ateliers": [
     {
      "nom": "Les rectangles de Héron",
      "tag": "heron-rectangles-widget"
     }
    ]
   },
   {
    "n": 6,
    "id": "definir-suite",
    "titre": "Définir une suite",
    "exercices": [
     {
      "titre": "Définir et reconnaître une suite",
      "code": "56gen3",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen3"
     },
     {
      "titre": "Suite récurrente affine et régime permanent",
      "code": "56gen12",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen12"
     }
    ],
    "ateliers": [
     {
      "nom": "Le point fixe en direct",
      "tag": "suite-recurrente-affine-widget"
     },
     {
      "nom": "Calculatrice… prudence !",
      "tag": "calculatrice-prudence-widget"
     }
    ]
   },
   {
    "n": 7,
    "id": "suites-arithmetiques",
    "titre": "Suites arithmétiques",
    "exercices": [
     {
      "titre": "Suites arithmétiques, formule générale et termes",
      "code": "56gen1",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen1"
     },
     {
      "titre": "Calculer avec le symbole Σ",
      "code": "56gen21",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen21"
     }
    ],
    "ateliers": [
     {
      "nom": "La double échelle",
      "tag": "gauss-double-echelle-widget"
     }
    ]
   },
   {
    "n": 8,
    "id": "suites-geometriques",
    "titre": "Suites géométriques",
    "exercices": [
     {
      "titre": "Suites géométriques, formule générale et termes",
      "code": "56gen2",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen2"
     },
     {
      "titre": "Sommes de termes consécutifs",
      "code": "56gen4",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen4"
     },
     {
      "titre": "Trois termes consécutifs",
      "code": "56gen5",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen5"
     },
     {
      "titre": "Modéliser une situation par une suite",
      "code": "56gen9",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/5e-6h/56gen9"
     },
     {
      "titre": "Comparaison numérique de deux suites",
      "code": "56gen11",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen11"
     }
    ],
    "ateliers": [
     {
      "nom": "Arithmétique, géométrique, ou ni l’une ni l’autre ?",
      "tag": "arithmetique-ou-geometrique-widget"
     },
     {
      "nom": "La légende de l’échiquier",
      "tag": "echiquier-widget"
     },
     {
      "nom": "Trouve le rang de bascule",
      "tag": "comparaison-suites-widget"
     }
    ]
   },
   {
    "n": 9,
    "id": "limite-suite",
    "titre": "Limite d’une suite",
    "exercices": [
     {
      "titre": "Convergence et divergence des suites",
      "code": "56gen6",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen6"
     },
     {
      "titre": "Rang à partir duquel |uₙ − ℓ| < ε",
      "code": "56gen22",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen22"
     }
    ],
    "ateliers": [
     {
      "nom": "Les comportements à l’infini en direct",
      "tag": "convergence-suite-widget"
     },
     {
      "nom": "Fibonacci et le nombre d’or",
      "tag": "fibonacci-nombre-d-or-widget"
     }
    ]
   },
   {
    "n": 10,
    "id": "sommes-infinies",
    "titre": "Sommes infinies",
    "exercices": [
     {
      "titre": "Somme infinie en situation",
      "code": "56gen7",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/5e-6h/56gen7"
     },
     {
      "titre": "Problèmes classiques sur les suites",
      "code": "56gen8",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/5e-6h/56gen8"
     },
     {
      "titre": "Détective d’erreurs : suites",
      "code": "56gen10",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/5e-6h/56gen10"
     }
    ],
    "ateliers": [
     {
      "nom": "Une infinité de termes, une somme finie",
      "tag": "somme-infinie-zenon-widget"
     },
     {
      "nom": "La série harmonique diverge",
      "tag": "serie-harmonique-widget"
     },
     {
      "nom": "Flocon de von Koch et triangle de Sierpinski",
      "tag": "fractales-widget"
     }
    ]
   },
   {
    "n": 11,
    "id": "interets",
    "titre": "Intérêts",
    "exercices": [
     {
      "titre": "Intérêt simple",
      "code": "56gen24",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen24"
     },
     {
      "titre": "Intérêts composés",
      "code": "56gen25",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen25"
     }
    ],
    "ateliers": [
     {
      "nom": "Intérêt simple ou intérêts composés ?",
      "tag": "simple-compose-widget"
     }
    ]
   },
   {
    "n": 12,
    "id": "taux-equivalents",
    "titre": "Taux équivalents",
    "exercices": [
     {
      "titre": "Taux équivalents et taux réel",
      "code": "56gen26",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen26"
     }
    ],
    "ateliers": []
   },
   {
    "n": 13,
    "id": "annuites",
    "titre": "Annuités",
    "exercices": [
     {
      "titre": "Annuités : placement et remboursement",
      "code": "56gen27",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen27"
     }
    ],
    "ateliers": [
     {
      "nom": "La ligne du temps des annuités",
      "tag": "ligne-temps-annuites-widget"
     }
    ]
   },
   {
    "n": 14,
    "id": "credit",
    "titre": "Crédit",
    "exercices": [
     {
      "titre": "Crédit et tableau d’amortissement",
      "code": "56gen28",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/5e-6h/56gen28"
     },
     {
      "titre": "Quelle formule ? Reconnaître le problème financier",
      "code": "56gen23",
      "competences": [
       "Connaître"
      ],
      "href": "/entrainement/5e-6h/56gen23"
     }
    ],
    "ateliers": [
     {
      "nom": "Simulateur de crédit",
      "tag": "simulateur-credit-widget"
     }
    ]
   }
  ],
  "quiz": [
   {
    "titre": "Quiz vrai ou faux — tout le chapitre",
    "code": "56gen13",
    "competences": [
     "Connaître"
    ],
    "href": "/entrainement/5e-6h/56gen13"
   }
  ]
 },
 "5e-6h/fonctions-trigonometriques": {
  "points": [
   {
    "n": 1,
    "id": "encadrer-pi",
    "titre": "Archimède et π",
    "exercices": [
     {
      "titre": "Encadrer π comme Archimède",
      "code": "56gen29",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen29"
     }
    ],
    "ateliers": [
     {
      "nom": "Fais varier le nombre de côtés n",
      "tag": "archimede-widget"
     }
    ]
   },
   {
    "n": 2,
    "id": "arcs-secteurs",
    "titre": "Arcs et secteurs",
    "exercices": [
     {
      "titre": "Arcs et secteurs",
      "code": "56gen30",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen30"
     }
    ],
    "ateliers": [
     {
      "nom": "Le radian, un rayon enroulé",
      "tag": "radian-enroule-widget"
     }
    ]
   },
   {
    "n": 3,
    "id": "polygones",
    "titre": "Figures composées",
    "exercices": [
     {
      "titre": "Polygones, arcs et secteurs",
      "code": "56gen31",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen31"
     }
    ],
    "ateliers": [
     {
      "nom": "Secteur, triangle et segment en direct",
      "tag": "secteur-segment-widget"
     }
    ]
   },
   {
    "n": 4,
    "id": "geometrie-cercle",
    "titre": "Segments circulaires",
    "exercices": [
     {
      "titre": "Problèmes de géométrie du cercle",
      "code": "56gen32",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/5e-6h/56gen32"
     }
    ],
    "ateliers": [
     {
      "nom": "Lentille et essuie-glace",
      "tag": "lentille-essuie-glace-widget"
     }
    ]
   },
   {
    "n": 5,
    "id": "cercle-radian",
    "titre": "Cercle et radian",
    "exercices": [
     {
      "titre": "Angles en radians sur le cercle",
      "code": "56gen33",
      "competences": [
       "Connaître"
      ],
      "href": "/entrainement/5e-6h/56gen33"
     },
     {
      "titre": "Degrés, radians et mesure principale",
      "code": "56gen43",
      "competences": [
       "Connaître"
      ],
      "href": "/entrainement/5e-6h/56gen43"
     },
     {
      "titre": "Repérer un angle par son sinus, son cosinus ou sa tangente",
      "code": "56gen44",
      "competences": [
       "Connaître"
      ],
      "href": "/entrainement/5e-6h/56gen44"
     }
    ],
    "ateliers": [
     {
      "nom": "La droite des réels s'enroule autour du cercle",
      "tag": "enroulement-reels-widget"
     }
    ]
   },
   {
    "n": 6,
    "id": "sinus-cosinus",
    "titre": "Sinus et cosinus",
    "exercices": [
     {
      "titre": "Angles associés : sin(π − a), cos(π⁄2 + a)…",
      "code": "56gen45",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen45"
     }
    ],
    "ateliers": [
     {
      "nom": "La roue de vélo dessine la courbe du sinus",
      "tag": "roue-velo-sinus-widget"
     },
     {
      "nom": "L'ombre du rayon dessine la courbe du cosinus",
      "tag": "ombre-rayon-cosinus-widget"
     },
     {
      "nom": "Le cercle trigonométrique relié au graphique",
      "tag": "cercle-trigo-widget"
     },
     {
      "nom": "Les quatre miroirs, en radians",
      "tag": "angles-associes-rad-widget"
     }
    ]
   },
   {
    "n": 7,
    "id": "tangente",
    "titre": "Fonction tangente",
    "exercices": [
     {
      "titre": "Caractéristiques de sin, cos et tan",
      "code": "56gen46",
      "competences": [
       "Connaître"
      ],
      "href": "/entrainement/5e-6h/56gen46"
     }
    ],
    "ateliers": [
     {
      "nom": "La tangente lue sur le cercle",
      "tag": "tangente-cercle-widget"
     }
    ]
   },
   {
    "n": 8,
    "id": "parametres",
    "titre": "Paramètres d'une sinusoïde",
    "exercices": [
     {
      "titre": "Paramètres d'une fonction sinusoïdale",
      "code": "56gen34",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen34"
     },
     {
      "titre": "Construire une sinusoïde point par point",
      "code": "56gen35",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen35"
     },
     {
      "titre": "Écrire une sinusoïde sous la forme A sin(ωx + φ) + b",
      "code": "56gen47",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen47"
     }
    ],
    "ateliers": [
     {
      "nom": "Fais varier A, T (ou ω), φ et b",
      "tag": "sinusoide-widget"
     }
    ]
   },
   {
    "n": 9,
    "id": "lecture-graphique",
    "titre": "Lecture graphique",
    "exercices": [
     {
      "titre": "Paramètres — lecture graphique",
      "code": "56gen36",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen36"
     },
     {
      "titre": "Associer formules et courbes",
      "code": "56gen37",
      "competences": [
       "Connaître"
      ],
      "href": "/entrainement/5e-6h/56gen37"
     }
    ],
    "ateliers": [
     {
      "nom": "La courbe mystère",
      "tag": "courbe-mystere-widget"
     }
    ]
   },
   {
    "n": 10,
    "id": "modeliser",
    "titre": "Modéliser en contexte",
    "exercices": [
     {
      "titre": "Choisir φ quand le départ n'est pas un extremum",
      "code": "56gen38",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen38"
     },
     {
      "titre": "Modéliser une fonction sinusoïdale en contexte",
      "code": "56gen39",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen39"
     },
     {
      "titre": "Détective d'erreurs : trigonométrie",
      "code": "56gen40",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/5e-6h/56gen40"
     },
     {
      "titre": "Modéliser des relevés réels par une sinusoïde",
      "code": "56gen41",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/5e-6h/56gen41"
     }
    ],
    "ateliers": [
     {
      "nom": "La durée du jour selon la latitude",
      "tag": "duree-jour-latitude-widget"
     },
     {
      "nom": "Construis le modèle pas à pas",
      "tag": "modele-sinusoidal-widget"
     }
    ]
   },
   {
    "n": 11,
    "id": "ondes-marees",
    "titre": "Son, courant, marées",
    "exercices": [
     {
      "titre": "Le son : période, fréquence et longueur d'onde",
      "code": "56gen48",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen48"
     },
     {
      "titre": "Tension et courant alternatifs : lire un oscillogramme",
      "code": "56gen50",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/5e-6h/56gen50"
     },
     {
      "titre": "Règle des douzièmes : hauteur de la marée",
      "code": "56gen49",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen49"
     }
    ],
    "ateliers": [
     {
      "nom": "Période, fréquence et longueur d’onde d’un son",
      "tag": "onde-sonore-widget"
     },
     {
      "nom": "La règle des douzièmes",
      "tag": "regle-douziemes-widget"
     }
    ]
   }
  ],
  "quiz": [
   {
    "titre": "Quiz vrai ou faux — tout le chapitre",
    "code": "56gen42",
    "competences": [
     "Connaître"
    ],
    "href": "/entrainement/5e-6h/56gen42"
   }
  ]
 },
 "5e-6h/equations-inequations-trigonometriques": {
  "points": [
   {
    "n": 1,
    "id": "formules-addition",
    "titre": "Formules d'addition",
    "exercices": [
     {
      "titre": "Formules trigonométriques",
      "code": "56gen122",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen122"
     }
    ],
    "ateliers": [
     {
      "nom": "Deux cordes égales, une formule",
      "tag": "formule-addition-widget"
     }
    ]
   },
   {
    "n": 2,
    "id": "duplication-carnot",
    "titre": "Angle double, Carnot",
    "exercices": [
     {
      "titre": "Formules trigonométriques",
      "code": "56gen122",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen122"
     }
    ],
    "ateliers": []
   },
   {
    "n": 3,
    "id": "produit-somme",
    "titre": "Formules de Simpson",
    "exercices": [
     {
      "titre": "Formules trigonométriques",
      "code": "56gen122",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen122"
     }
    ],
    "ateliers": []
   },
   {
    "n": 4,
    "id": "equations-elementaires",
    "titre": "Équations élémentaires",
    "exercices": [
     {
      "titre": "Équations trigonométriques trig(ax+b)=k",
      "code": "56gen119",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen119"
     }
    ],
    "ateliers": [
     {
      "nom": "Résous trig(ax+b) = c en direct",
      "tag": "equation-trig-widget"
     },
     {
      "nom": "Les solutions sont des intersections",
      "tag": "intersections-trig-widget"
     }
    ]
   },
   {
    "n": 5,
    "id": "equations-formules",
    "titre": "Équations avec formules",
    "exercices": [
     {
      "titre": "Équations avec formules",
      "code": "56gen123",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen123"
     }
    ],
    "ateliers": [
     {
      "nom": "T = cos x, garder ou rejeter",
      "tag": "substitution-cos-widget"
     }
    ]
   },
   {
    "n": 6,
    "id": "a-cos-b-sin",
    "titre": "a cos x + b sin x = c",
    "exercices": [
     {
      "titre": "a·cos x + b·sin x = c",
      "code": "56gen124",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen124"
     }
    ],
    "ateliers": [
     {
      "nom": "Deux courbes, une seule sinusoïde",
      "tag": "a-cos-b-sin-widget"
     }
    ]
   },
   {
    "n": 7,
    "id": "inequations-trigonometriques",
    "titre": "Inéquations",
    "exercices": [
     {
      "titre": "Inéquations sur le cercle",
      "code": "56gen125",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen125"
     },
     {
      "titre": "Inéquations trigonométriques",
      "code": "56gen120",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen120"
     }
    ],
    "ateliers": [
     {
      "nom": "Au-dessus du seuil sur la grande roue",
      "tag": "seuil-grande-roue-widget"
     }
    ]
   },
   {
    "n": 8,
    "id": "extremums-sinusoide",
    "titre": "Extremums d'une sinusoïde",
    "exercices": [
     {
      "titre": "Extremums d'une fonction sinusoïdale",
      "code": "56gen121",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen121"
     },
     {
      "titre": "Détective d’erreurs : équations trigonométriques",
      "code": "56gen178",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/5e-6h/56gen178"
     }
    ],
    "ateliers": [
     {
      "nom": "Le lien avec le cercle trigonométrique",
      "tag": "extremums-sinusoide-widget"
     }
    ]
   }
  ],
  "quiz": []
 },
 "5e-6h/limites-et-asymptotes": {
  "points": [
   {
    "n": 1,
    "id": "domaine-operations",
    "titre": "Domaine et opérations",
    "exercices": [
     {
      "titre": "Domaine de définition",
      "code": "56gen51",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen51"
     },
     {
      "titre": "Opérations sur les fonctions : domaine et zéros",
      "code": "56gen66",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen66"
     }
    ],
    "ateliers": [
     {
      "nom": "Le détecteur de domaine",
      "tag": "detecteur-domaine-widget"
     },
     {
      "nom": "Construire une courbe point par point",
      "tag": "operations-courbes-widget"
     }
    ]
   },
   {
    "n": 2,
    "id": "composer-decomposer",
    "titre": "Composer, décomposer",
    "exercices": [
     {
      "titre": "Décomposer une fonction composée",
      "code": "56gen52",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen52"
     },
     {
      "titre": "Composée en un point",
      "code": "56gen53",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen53"
     },
     {
      "titre": "Composer f et g",
      "code": "56gen54",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen54"
     },
     {
      "titre": "Composée de fonctions — lecture graphique",
      "code": "56gen55",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen55"
     }
    ],
    "ateliers": [
     {
      "nom": "La machine à composer",
      "tag": "composition-machine-widget"
     },
     {
      "nom": "La simplification qui ment",
      "tag": "simplification-piege-widget"
     },
     {
      "nom": "La double condition, visualisée",
      "tag": "domaine-composee-widget"
     },
     {
      "nom": "Lire une composée en rebondissant sur y = x",
      "tag": "composition-graphique-widget"
     }
    ]
   },
   {
    "n": 3,
    "id": "limite-reel",
    "titre": "Limite en un réel",
    "exercices": [
     {
      "titre": "Limite en un réel : suites et tableaux",
      "code": "56gen67",
      "competences": [
       "Connaître"
      ],
      "href": "/entrainement/5e-6h/56gen67"
     }
    ],
    "ateliers": [
     {
      "nom": "Aussi près que tu veux",
      "tag": "aussi-pres-que-tu-veux-widget"
     },
     {
      "nom": "Approcher a par des suites",
      "tag": "suites-approchent-widget"
     }
    ]
   },
   {
    "n": 4,
    "id": "limites-infinies",
    "titre": "Infini et asymptotes",
    "exercices": [],
    "ateliers": []
   },
   {
    "n": 5,
    "id": "definition-formelle",
    "titre": "Définition ε–δ",
    "exercices": [
     {
      "titre": "Définition ε–δ : trouver δ pour un ε donné",
      "code": "56gen68",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen68"
     }
    ],
    "ateliers": [
     {
      "nom": "La bande ε et δ",
      "tag": "bande-epsilon-delta-widget"
     }
    ]
   },
   {
    "n": 6,
    "id": "sandwich-comparaison",
    "titre": "Sandwich",
    "exercices": [
     {
      "titre": "Théorème du sandwich",
      "code": "56gen69",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen69"
     }
    ],
    "ateliers": [
     {
      "nom": "Les deux gendarmes",
      "tag": "gendarmes-widget"
     }
    ]
   },
   {
    "n": 7,
    "id": "regles-calcul",
    "titre": "Règles de calcul",
    "exercices": [
     {
      "titre": "Opérations dans ℝ̄ et formes indéterminées",
      "code": "56gen70",
      "competences": [
       "Connaître"
      ],
      "href": "/entrainement/5e-6h/56gen70"
     },
     {
      "titre": "Limite d’une fonction composée",
      "code": "56gen71",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen71"
     }
    ],
    "ateliers": [
     {
      "nom": "∞ − ∞ ne vaut rien d'avance",
      "tag": "infini-moins-infini-widget"
     }
    ]
   },
   {
    "n": 8,
    "id": "rationnelles-reel",
    "titre": "Rationnelles en un réel",
    "exercices": [
     {
      "titre": "Limites, reconnaissance et calcul",
      "code": "56gen57",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen57"
     }
    ],
    "ateliers": [
     {
      "nom": "Nid-de-poule ou gouffre ?",
      "tag": "point-vide-ou-asymptote-widget"
     },
     {
      "nom": "Le piège de la calculatrice",
      "tag": "calculatrice-piege-widget"
     }
    ]
   },
   {
    "n": 9,
    "id": "rationnelles-infini",
    "titre": "Rationnelles à l'infini",
    "exercices": [
     {
      "titre": "Détective d’erreurs : limites",
      "code": "56gen58",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/5e-6h/56gen58"
     }
    ],
    "ateliers": [
     {
      "nom": "Le terme dominant écrase les autres",
      "tag": "terme-dominant-widget"
     }
    ]
   },
   {
    "n": 10,
    "id": "binome-conjugue",
    "titre": "Binôme conjugué",
    "exercices": [
     {
      "titre": "Limites avec racines carrées : expression conjuguée",
      "code": "56gen59",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen59"
     },
     {
      "titre": "Discuter une limite selon un paramètre r",
      "code": "56gen72",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen72"
     }
    ],
    "ateliers": []
   },
   {
    "n": 11,
    "id": "limites-trigonometriques",
    "titre": "Limites trigonométriques",
    "exercices": [
     {
      "titre": "sin x ⁄ x et limites trigonométriques",
      "code": "56gen73",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen73"
     }
    ],
    "ateliers": [
     {
      "nom": "Sin x, x et tan x sur le cercle",
      "tag": "sinus-tangente-cercle-widget"
     }
    ]
   },
   {
    "n": 12,
    "id": "asymptotes-cauchy",
    "titre": "Asymptotes et Cauchy",
    "exercices": [
     {
      "titre": "Asymptote oblique",
      "code": "56gen60",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen60"
     }
    ],
    "ateliers": [
     {
      "nom": "Prends du recul",
      "tag": "zoom-arriere-asymptote-widget"
     },
     {
      "nom": "Les 4 cas du degré en direct",
      "tag": "degre-asymptote-widget"
     }
    ]
   },
   {
    "n": 13,
    "id": "asymptotes-irrationnelles",
    "titre": "Fonctions irrationnelles",
    "exercices": [
     {
      "titre": "Asymptotes d’une fonction irrationnelle",
      "code": "56gen74",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen74"
     }
    ],
    "ateliers": []
   },
   {
    "n": 14,
    "id": "lecture-graphique",
    "titre": "Lecture graphique",
    "exercices": [
     {
      "titre": "Limites et asymptotes — lecture graphique",
      "code": "56gen56",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen56"
     },
     {
      "titre": "Du tableau de limites au graphique",
      "code": "56gen61",
      "competences": [
       "Connaître"
      ],
      "href": "/entrainement/5e-6h/56gen61"
     },
     {
      "titre": "Retrouver une fonction à partir de ses asymptotes",
      "code": "56gen62",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen62"
     }
    ],
    "ateliers": [
     {
      "nom": "De quel côté ça part ?",
      "tag": "cote-asymptote-widget"
     }
    ]
   },
   {
    "n": 15,
    "id": "contexte-etude",
    "titre": "En contexte",
    "exercices": [
     {
      "titre": "Limites et asymptotes en contexte",
      "code": "56gen63",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/5e-6h/56gen63"
     }
    ],
    "ateliers": [
     {
      "nom": "La cuve d'eau salée",
      "tag": "cuve-eau-salee-widget"
     },
     {
      "nom": "Plancher ou plafond, jamais atteint",
      "tag": "plancher-plafond-d-widget"
     }
    ]
   },
   {
    "n": 16,
    "id": "etude-fonction",
    "titre": "Étude complète",
    "exercices": [
     {
      "titre": "Étude complète",
      "code": "56gen64",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen64"
     }
    ],
    "ateliers": [
     {
      "nom": "Où la courbe recoupe-t-elle son asymptote ?",
      "tag": "recoupement-k-widget"
     }
    ]
   }
  ],
  "quiz": [
   {
    "titre": "Quiz vrai ou faux — tout le chapitre",
    "code": "56gen65",
    "competences": [
     "Connaître"
    ],
    "href": "/entrainement/5e-6h/56gen65"
   }
  ]
 },
 "5e-6h/continuite": {
  "points": [
   {
    "n": 1,
    "id": "continuite-reel",
    "titre": "Continuité en un réel",
    "exercices": [
     {
      "titre": "Continue en a ?",
      "code": "56gen75",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen75"
     },
     {
      "titre": "Rendre f continue : le paramètre",
      "code": "56gen76",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen76"
     }
    ],
    "ateliers": [
     {
      "nom": "Recoller les morceaux",
      "tag": "recoller-morceaux-widget"
     }
    ]
   },
   {
    "n": 2,
    "id": "critere-epsilon-delta",
    "titre": "Critère ε–δ",
    "exercices": [
     {
      "titre": "Trouver δ pour ε",
      "code": "56gen80",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen80"
     }
    ],
    "ateliers": []
   },
   {
    "n": 3,
    "id": "continuite-intervalle",
    "titre": "Sur un intervalle",
    "exercices": [],
    "ateliers": []
   },
   {
    "n": 4,
    "id": "partie-entiere",
    "titre": "Partie entière",
    "exercices": [
     {
      "titre": "La partie entière",
      "code": "56gen77",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen77"
     }
    ],
    "ateliers": [
     {
      "nom": "La partie entière",
      "tag": "partie-entiere-widget"
     }
    ]
   },
   {
    "n": 5,
    "id": "valeurs-intermediaires",
    "titre": "Valeurs intermédiaires",
    "exercices": [
     {
      "titre": "Valeurs intermédiaires et Bolzano",
      "code": "56gen78",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen78"
     },
     {
      "titre": "Dichotomie",
      "code": "56gen79",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen79"
     },
     {
      "titre": "Détective d’erreurs : continuité",
      "code": "56gen177",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/5e-6h/56gen177"
     }
    ],
    "ateliers": [
     {
      "nom": "La dichotomie",
      "tag": "dichotomie-bolzano-widget"
     }
    ]
   }
  ],
  "quiz": [
   {
    "titre": "Vrai ou faux : continuité",
    "code": "56gen81",
    "competences": [
     "Connaître"
    ],
    "href": "/entrainement/5e-6h/56gen81"
   }
  ]
 },
 "5e-6h/derivees-et-applications": {
  "points": [
   {
    "n": 1,
    "id": "nombre-derive",
    "titre": "Nombre dérivé",
    "exercices": [
     {
      "titre": "Calculer f′(a) par la définition",
      "code": "56gen82",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen82"
     }
    ],
    "ateliers": [
     {
      "nom": "De la sécante à la tangente",
      "tag": "secante-tangente-widget"
     }
    ]
   },
   {
    "n": 2,
    "id": "equation-tangente",
    "titre": "Tangente",
    "exercices": [
     {
      "titre": "Tangentes",
      "code": "56gen83",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen83"
     },
     {
      "titre": "Lire f(a) et f′(a) sur un graphique",
      "code": "56gen84",
      "competences": [
       "Connaître"
      ],
      "href": "/entrainement/5e-6h/56gen84"
     }
    ],
    "ateliers": [
     {
      "nom": "Zoome sur la courbe",
      "tag": "zoom-tangente-widget"
     }
    ]
   },
   {
    "n": 3,
    "id": "fonction-derivee-usuelles",
    "titre": "Dérivées usuelles",
    "exercices": [
     {
      "titre": "Puissances à exposant rationnel et radicaux",
      "code": "56gen102",
      "competences": [
       "Connaître"
      ],
      "href": "/entrainement/5e-6h/56gen102"
     }
    ],
    "ateliers": []
   },
   {
    "n": 4,
    "id": "regles-derivation",
    "titre": "Somme, produit, quotient",
    "exercices": [
     {
      "titre": "Fonction dérivée",
      "code": "56gen85",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen85"
     }
    ],
    "ateliers": [
     {
      "nom": "Le rectangle qui grandit",
      "tag": "rectangle-produit-widget"
     }
    ]
   },
   {
    "n": 5,
    "id": "derivee-composee",
    "titre": "Règle de la chaîne",
    "exercices": [
     {
      "titre": "Dériver une composée : racines, puissances et trigonométrie",
      "code": "56gen103",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen103"
     }
    ],
    "ateliers": [
     {
      "nom": "Les engrenages de la chaîne",
      "tag": "engrenages-chaine-widget"
     }
    ]
   },
   {
    "n": 6,
    "id": "points-non-derivables",
    "titre": "Points non dérivables",
    "exercices": [
     {
      "titre": "Dérivable ou non en a ?",
      "code": "56gen86",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen86"
     }
    ],
    "ateliers": [
     {
      "nom": "Les demi-tangentes à gauche et à droite",
      "tag": "demi-tangentes-widget"
     }
    ]
   },
   {
    "n": 7,
    "id": "lagrange-croissance",
    "titre": "Lagrange et croissance",
    "exercices": [
     {
      "titre": "Théorèmes de Lagrange et de Rolle",
      "code": "56gen104",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen104"
     }
    ],
    "ateliers": [
     {
      "nom": "Une tangente parallèle à la sécante",
      "tag": "lagrange-rolle-widget"
     }
    ]
   },
   {
    "n": 8,
    "id": "extremums-etude-locale",
    "titre": "Extremums",
    "exercices": [
     {
      "titre": "Étude locale (extremums et points critiques)",
      "code": "56gen87",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen87"
     },
     {
      "titre": "Extrema en contexte borné",
      "code": "56gen88",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/5e-6h/56gen88"
     }
    ],
    "ateliers": [
     {
      "nom": "Point critique ou vrai extremum ?",
      "tag": "point-critique-signe-widget"
     },
     {
      "nom": "Le basculement vers la borne",
      "tag": "extrema-bornes-widget"
     }
    ]
   },
   {
    "n": 9,
    "id": "concavite-inflexion",
    "titre": "Concavité",
    "exercices": [
     {
      "titre": "Association graphique/mots ↔ signe de f′/f″",
      "code": "56gen89",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen89"
     },
     {
      "titre": "Points critiques : extremum, inflexion ou point non dérivable",
      "code": "56gen105",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen105"
     }
    ],
    "ateliers": [
     {
      "nom": "F, f′ et f″ côte à côte",
      "tag": "f-fprime-fseconde-widget"
     }
    ]
   },
   {
    "n": 10,
    "id": "lecture-graphique-fprime",
    "titre": "Lecture graphique",
    "exercices": [
     {
      "titre": "Lecture graphique — dérivées et applications",
      "code": "56gen90",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen90"
     },
     {
      "titre": "Du graphique de f′ aux variations de f",
      "code": "56gen91",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen91"
     }
    ],
    "ateliers": [
     {
      "nom": "Du graphique de f′ à la courbe de f",
      "tag": "fprime-vers-f-widget"
     }
    ]
   },
   {
    "n": 11,
    "id": "etude-complete-derivees",
    "titre": "Étude complète",
    "exercices": [
     {
      "titre": "Étudier une fonction",
      "code": "56gen92",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen92"
     },
     {
      "titre": "Déterminer une fonction par des conditions",
      "code": "56gen93",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/5e-6h/56gen93"
     },
     {
      "titre": "Détective d’erreurs : dérivées",
      "code": "56gen94",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/5e-6h/56gen94"
     }
    ],
    "ateliers": [
     {
      "nom": "Construis l'étude complète",
      "tag": "etude-complete-widget"
     }
    ]
   },
   {
    "n": 12,
    "id": "regle-hospital",
    "titre": "L'Hospital",
    "exercices": [
     {
      "titre": "Règle de L'Hospital",
      "code": "56gen106",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen106"
     }
    ],
    "ateliers": []
   },
   {
    "n": 13,
    "id": "approximation-newton",
    "titre": "Approximation et Newton",
    "exercices": [
     {
      "titre": "Approximation affine",
      "code": "56gen95",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen95"
     },
     {
      "titre": "Méthode de Newton-Raphson",
      "code": "56gen107",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen107"
     }
    ],
    "ateliers": [
     {
      "nom": "L'erreur de l'approximation affine",
      "tag": "approximation-erreur-widget"
     },
     {
      "nom": "La méthode de Newton-Raphson",
      "tag": "newton-raphson-widget"
     }
    ]
   },
   {
    "n": 14,
    "id": "optimiser-geometrie",
    "titre": "Optimisation",
    "exercices": [
     {
      "titre": "Optimisation géométrique",
      "code": "56gen96",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/5e-6h/56gen96"
     },
     {
      "titre": "Optimisation : distance et temps minimaux",
      "code": "56gen97",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/5e-6h/56gen97"
     }
    ],
    "ateliers": [
     {
      "nom": "La boîte en carton",
      "tag": "boite-carton-widget"
     },
     {
      "nom": "La canette optimale",
      "tag": "canette-optimale-widget"
     }
    ]
   },
   {
    "n": 15,
    "id": "cout-marginal-benefice",
    "titre": "Économie",
    "exercices": [
     {
      "titre": "Contexte économique",
      "code": "56gen98",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/5e-6h/56gen98"
     }
    ],
    "ateliers": [
     {
      "nom": "Rm = Cm au bénéfice maximal",
      "tag": "recette-benefice-widget"
     },
     {
      "nom": "La dichotomie pas à pas",
      "tag": "dichotomie-widget"
     }
    ]
   },
   {
    "n": 16,
    "id": "vitesses-taux-lies",
    "titre": "Vitesses et taux liés",
    "exercices": [
     {
      "titre": "Taux de variation instantané en contexte",
      "code": "56gen99",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen99"
     },
     {
      "titre": "Vitesse et position",
      "code": "56gen100",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/5e-6h/56gen100"
     },
     {
      "titre": "Taux liés : des vitesses qui dépendent l'une de l'autre",
      "code": "56gen108",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/5e-6h/56gen108"
     }
    ],
    "ateliers": [
     {
      "nom": "Le mobile sur sa piste",
      "tag": "mobile-piste-widget"
     }
    ]
   }
  ],
  "quiz": [
   {
    "titre": "Vrai ou faux : dérivées et applications",
    "code": "56gen101",
    "competences": [
     "Connaître"
    ],
    "href": "/entrainement/5e-6h/56gen101"
   }
  ]
 },
 "5e-6h/orthogonalite-espace": {
  "points": [
   {
    "n": 1,
    "id": "droites-orthogonales",
    "titre": "Droites orthogonales",
    "exercices": [
     {
      "titre": "Positions relatives de deux droites",
      "code": "56gen126",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen126"
     }
    ],
    "ateliers": [
     {
      "nom": "Deux droites dans un cube",
      "tag": "orthogonalite-cube-widget"
     }
    ]
   },
   {
    "n": 2,
    "id": "droite-perpendiculaire-plan",
    "titre": "Droite perpendiculaire à un plan",
    "exercices": [
     {
      "titre": "Droite perpendiculaire à un plan",
      "code": "56gen127",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen127"
     }
    ],
    "ateliers": [
     {
      "nom": "Deux équerres suffisent",
      "tag": "droite-plan-widget"
     }
    ]
   },
   {
    "n": 3,
    "id": "critere-droites-orthogonales",
    "titre": "Critère d'orthogonalité",
    "exercices": [],
    "ateliers": []
   },
   {
    "n": 4,
    "id": "plans-perpendiculaires",
    "titre": "Plans perpendiculaires",
    "exercices": [
     {
      "titre": "Plans perpendiculaires",
      "code": "56gen128",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen128"
     }
    ],
    "ateliers": []
   },
   {
    "n": 5,
    "id": "perpendiculaire-commune",
    "titre": "Perpendiculaire commune",
    "exercices": [],
    "ateliers": [
     {
      "nom": "La perpendiculaire commune pas à pas",
      "tag": "perpendiculaire-commune-widget"
     }
    ]
   },
   {
    "n": 6,
    "id": "distances",
    "titre": "Distances",
    "exercices": [
     {
      "titre": "Distances dans un cube",
      "code": "56gen129",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/5e-6h/56gen129"
     }
    ],
    "ateliers": [
     {
      "nom": "Distances dans un cube",
      "tag": "distances-cube-widget"
     }
    ]
   },
   {
    "n": 7,
    "id": "plan-mediateur",
    "titre": "Plan médiateur",
    "exercices": [
     {
      "titre": "Détective d’erreurs : orthogonalité dans l’espace",
      "code": "56gen179",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/5e-6h/56gen179"
     }
    ],
    "ateliers": [
     {
      "nom": "Le plan médiateur",
      "tag": "plan-mediateur-widget"
     }
    ]
   }
  ],
  "quiz": [
   {
    "titre": "Vrai ou faux : orthogonalité dans l'espace",
    "code": "56gen130",
    "competences": [
     "Connaître"
    ],
    "href": "/entrainement/5e-6h/56gen130"
   }
  ]
 },
 "5e-6h/geometrie-vectorielle": {
  "points": [
   {
    "n": 1,
    "id": "repere-espace",
    "titre": "Repère de l'espace",
    "exercices": [
     {
      "titre": "Coordonnées d'un point de l'espace",
      "code": "56gen131",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen131"
     }
    ],
    "ateliers": [
     {
      "nom": "Placer un point dans l'espace",
      "tag": "repere-espace-widget"
     }
    ]
   },
   {
    "n": 2,
    "id": "vecteurs-espace",
    "titre": "Vecteurs de l'espace",
    "exercices": [],
    "ateliers": []
   },
   {
    "n": 3,
    "id": "somme-chasles",
    "titre": "Somme et Chasles",
    "exercices": [
     {
      "titre": "Somme de vecteurs dans un parallélépipède",
      "code": "56gen134",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen134"
     },
     {
      "titre": "Parallélogramme dans l'espace",
      "code": "56gen141",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen141"
     }
    ],
    "ateliers": [
     {
      "nom": "Additionner des vecteurs dans l'espace",
      "tag": "somme-vecteurs-espace-widget"
     }
    ]
   },
   {
    "n": 4,
    "id": "produit-reel",
    "titre": "Multiplier par un réel",
    "exercices": [
     {
      "titre": "Placer un point dans un cube",
      "code": "56gen135",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen135"
     }
    ],
    "ateliers": []
   },
   {
    "n": 5,
    "id": "composantes",
    "titre": "Les composantes",
    "exercices": [
     {
      "titre": "Point défini par une relation vectorielle",
      "code": "56gen132",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen132"
     },
     {
      "titre": "Combinaison de vecteurs de l'espace",
      "code": "56gen133",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen133"
     },
     {
      "titre": "Milieu et centre de gravité",
      "code": "56gen139",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen139"
     },
     {
      "titre": "Décomposer un vecteur dans un parallélépipède",
      "code": "56gen140",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen140"
     }
    ],
    "ateliers": []
   },
   {
    "n": 6,
    "id": "norme-distance",
    "titre": "Norme et distance",
    "exercices": [
     {
      "titre": "Norme et distance dans l'espace",
      "code": "56gen138",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen138"
     },
     {
      "titre": "Avions et drone : vecteurs-positions",
      "code": "56gen142",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/5e-6h/56gen142"
     }
    ],
    "ateliers": []
   },
   {
    "n": 7,
    "id": "colinearite-alignement",
    "titre": "Colinéaires et alignés",
    "exercices": [
     {
      "titre": "Vecteurs colinéaires, points alignés",
      "code": "56gen136",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen136"
     }
    ],
    "ateliers": []
   },
   {
    "n": 8,
    "id": "coplanarite",
    "titre": "Coplanarité",
    "exercices": [
     {
      "titre": "Points coplanaires, vecteurs coplanaires",
      "code": "56gen137",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/5e-6h/56gen137"
     }
    ],
    "ateliers": [
     {
      "nom": "Trois vecteurs coplanaires ou non ?",
      "tag": "coplanaires-widget"
     }
    ]
   },
   {
    "n": 9,
    "id": "travail-force",
    "titre": "Travail d'une force",
    "exercices": [
     {
      "titre": "Travail d'une force",
      "code": "56gen150",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/5e-6h/56gen150"
     }
    ],
    "ateliers": [
     {
      "nom": "Le travail d'une force",
      "tag": "travail-force-widget"
     }
    ]
   },
   {
    "n": 10,
    "id": "produit-scalaire",
    "titre": "Produit scalaire",
    "exercices": [
     {
      "titre": "Produit scalaire : la définition",
      "code": "56gen143",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen143"
     }
    ],
    "ateliers": []
   },
   {
    "n": 11,
    "id": "projection-orthogonale",
    "titre": "Par projection",
    "exercices": [
     {
      "titre": "Produit scalaire par projection",
      "code": "56gen144",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen144"
     },
     {
      "titre": "Produit scalaire dans une figure",
      "code": "56gen145",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/5e-6h/56gen145"
     }
    ],
    "ateliers": [
     {
      "nom": "Le produit scalaire par projection",
      "tag": "produit-scalaire-projection-widget"
     }
    ]
   },
   {
    "n": 12,
    "id": "proprietes-produit-scalaire",
    "titre": "Propriétés",
    "exercices": [],
    "ateliers": []
   },
   {
    "n": 13,
    "id": "produit-scalaire-composantes",
    "titre": "Avec les composantes",
    "exercices": [
     {
      "titre": "Produit scalaire par les composantes",
      "code": "56gen146",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen146"
     }
    ],
    "ateliers": []
   },
   {
    "n": 14,
    "id": "angle-vecteurs",
    "titre": "Angle de deux vecteurs",
    "exercices": [
     {
      "titre": "Angle entre deux vecteurs",
      "code": "56gen147",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen147"
     }
    ],
    "ateliers": [
     {
      "nom": "Le produit scalaire avec les composantes",
      "tag": "angle-vecteurs-espace-widget"
     }
    ]
   },
   {
    "n": 15,
    "id": "vecteurs-orthogonaux",
    "titre": "Vecteurs orthogonaux",
    "exercices": [
     {
      "titre": "Vecteurs orthogonaux et paramètres",
      "code": "56gen148",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen148"
     }
    ],
    "ateliers": []
   },
   {
    "n": 16,
    "id": "al-kashi",
    "titre": "Théorème d'Al Kashi",
    "exercices": [
     {
      "titre": "Théorème d'Al Kashi",
      "code": "56gen149",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen149"
     },
     {
      "titre": "Équilibre de forces dans l'espace",
      "code": "56gen151",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/5e-6h/56gen151"
     }
    ],
    "ateliers": [
     {
      "nom": "La somme de deux forces",
      "tag": "resultante-vecteurs-widget"
     }
    ]
   },
   {
    "n": 17,
    "id": "applications-geometriques",
    "titre": "Démontrer en géométrie",
    "exercices": [
     {
      "titre": "Détective d’erreurs : géométrie vectorielle",
      "code": "56gen180",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/5e-6h/56gen180"
     }
    ],
    "ateliers": []
   }
  ],
  "quiz": [
   {
    "titre": "Vrai ou faux : géométrie vectorielle",
    "code": "56gen152",
    "competences": [
     "Connaître"
    ],
    "href": "/entrainement/5e-6h/56gen152"
   }
  ]
 },
 "5e-6h/geometrie-analytique-espace": {
  "points": [
   {
    "n": 1,
    "id": "vecteur-directeur-droite",
    "titre": "Équation vectorielle",
    "exercices": [],
    "ateliers": []
   },
   {
    "n": 2,
    "id": "equations-parametriques-droite",
    "titre": "Équations paramétriques",
    "exercices": [
     {
      "titre": "Équations d'une droite de l'espace",
      "code": "56gen153",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen153"
     }
    ],
    "ateliers": [
     {
      "nom": "Une droite de l'espace",
      "tag": "droite-espace-widget"
     }
    ]
   },
   {
    "n": 3,
    "id": "equations-cartesiennes-droite",
    "titre": "Équations cartésiennes",
    "exercices": [
     {
      "titre": "Droite donnée par deux plans",
      "code": "56gen154",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen154"
     }
    ],
    "ateliers": []
   },
   {
    "n": 4,
    "id": "equations-plan",
    "titre": "Équations d'un plan",
    "exercices": [
     {
      "titre": "Équations d'un plan",
      "code": "56gen155",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen155"
     }
    ],
    "ateliers": []
   },
   {
    "n": 5,
    "id": "equation-cartesienne-plan",
    "titre": "Équation cartésienne",
    "exercices": [],
    "ateliers": []
   },
   {
    "n": 6,
    "id": "vecteur-normal",
    "titre": "Vecteur normal",
    "exercices": [
     {
      "titre": "Plan et vecteur normal",
      "code": "56gen156",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen156"
     }
    ],
    "ateliers": [
     {
      "nom": "Vecteur normal et distance au plan",
      "tag": "distance-point-plan-widget"
     }
    ]
   },
   {
    "n": 7,
    "id": "traces-plan",
    "titre": "Traces d'un plan",
    "exercices": [
     {
      "titre": "Plans et droites particuliers",
      "code": "56gen157",
      "competences": [
       "Connaître"
      ],
      "href": "/entrainement/5e-6h/56gen157"
     },
     {
      "titre": "Traces d'un plan",
      "code": "56gen158",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen158"
     }
    ],
    "ateliers": [
     {
      "nom": "Les traces d'un plan",
      "tag": "traces-plan-widget"
     }
    ]
   },
   {
    "n": 8,
    "id": "matrices-determinants",
    "titre": "Matrices et déterminants",
    "exercices": [
     {
      "titre": "Lire et écrire une matrice",
      "code": "56gen165",
      "competences": [
       "Connaître"
      ],
      "href": "/entrainement/5e-6h/56gen165"
     },
     {
      "titre": "Déterminant d'ordre 2, règle de Sarrus",
      "code": "56gen166",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen166"
     }
    ],
    "ateliers": [
     {
      "nom": "La règle de Sarrus pas à pas",
      "tag": "sarrus-widget"
     }
    ]
   },
   {
    "n": 9,
    "id": "mineurs-cofacteurs",
    "titre": "Mineurs et cofacteurs",
    "exercices": [
     {
      "titre": "Mineurs, cofacteurs, développement",
      "code": "56gen167",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen167"
     }
    ],
    "ateliers": []
   },
   {
    "n": 10,
    "id": "proprietes-determinants",
    "titre": "Propriétés des déterminants",
    "exercices": [
     {
      "titre": "Propriétés des déterminants",
      "code": "56gen168",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen168"
     }
    ],
    "ateliers": []
   },
   {
    "n": 11,
    "id": "plan-par-determinant",
    "titre": "Plan par un déterminant",
    "exercices": [
     {
      "titre": "Équation d'un plan par un déterminant",
      "code": "56gen169",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen169"
     }
    ],
    "ateliers": []
   },
   {
    "n": 12,
    "id": "parallelisme-orthogonalite",
    "titre": "Parallèles et orthogonaux",
    "exercices": [
     {
      "titre": "Deux plans : parallèles, perpendiculaires",
      "code": "56gen159",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen159"
     },
     {
      "titre": "Deux droites de l'espace",
      "code": "56gen161",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen161"
     }
    ],
    "ateliers": []
   },
   {
    "n": 13,
    "id": "intersections",
    "titre": "Point de percée",
    "exercices": [
     {
      "titre": "Droite et plan : point de percée, parallélisme",
      "code": "56gen160",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen160"
     }
    ],
    "ateliers": []
   },
   {
    "n": 14,
    "id": "distances",
    "titre": "Distances",
    "exercices": [
     {
      "titre": "Distance d'un point à un plan",
      "code": "56gen162",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen162"
     },
     {
      "titre": "Distance d'un point à une droite",
      "code": "56gen163",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen163"
     }
    ],
    "ateliers": []
   },
   {
    "n": 15,
    "id": "perpendiculaire-commune",
    "titre": "Perpendiculaire commune",
    "exercices": [
     {
      "titre": "Perpendiculaire commune de deux droites gauches",
      "code": "56gen164",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/5e-6h/56gen164"
     }
    ],
    "ateliers": []
   },
   {
    "n": 16,
    "id": "systemes-substitution",
    "titre": "Systèmes et substitution",
    "exercices": [
     {
      "titre": "Solution unique ou non ?",
      "code": "56gen172",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/5e-6h/56gen172"
     }
    ],
    "ateliers": []
   },
   {
    "n": 17,
    "id": "methode-gauss",
    "titre": "Méthode de Gauss",
    "exercices": [
     {
      "titre": "Méthode de Gauss, ligne par ligne",
      "code": "56gen170",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen170"
     }
    ],
    "ateliers": []
   },
   {
    "n": 18,
    "id": "regle-cramer",
    "titre": "Règle de Cramer",
    "exercices": [
     {
      "titre": "Règle de Cramer",
      "code": "56gen171",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen171"
     }
    ],
    "ateliers": []
   },
   {
    "n": 19,
    "id": "interpretation-geometrique",
    "titre": "Interprétation géométrique",
    "exercices": [
     {
      "titre": "Interprétation géométrique d'un système",
      "code": "56gen173",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen173"
     }
    ],
    "ateliers": [
     {
      "nom": "Trois plans et leurs points communs",
      "tag": "systeme-trois-plans-widget"
     }
    ]
   },
   {
    "n": 20,
    "id": "discussion-parametre",
    "titre": "Discuter un système",
    "exercices": [
     {
      "titre": "Discuter un système avec un paramètre",
      "code": "56gen174",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/5e-6h/56gen174"
     },
     {
      "titre": "Détective d'erreurs : géométrie analytique de l'espace",
      "code": "56gen175",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/5e-6h/56gen175"
     }
    ],
    "ateliers": []
   }
  ],
  "quiz": [
   {
    "titre": "Vrai ou faux : géométrie analytique de l'espace",
    "code": "56gen176",
    "competences": [
     "Connaître"
    ],
    "href": "/entrainement/5e-6h/56gen176"
   }
  ]
 },
 "5e-6h/statistique-a-deux-variables": {
  "points": [
   {
    "n": 1,
    "id": "nuage-et-point-moyen",
    "titre": "Nuage et point moyen",
    "exercices": [
     {
      "titre": "Point moyen et valeurs manquantes",
      "code": "56gen109",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen109"
     }
    ],
    "ateliers": []
   },
   {
    "n": 2,
    "id": "ajuster-affine-ou-pas",
    "titre": "Affine ou pas ?",
    "exercices": [
     {
      "titre": "Lire un nuage de points",
      "code": "56gen110",
      "competences": [
       "Connaître"
      ],
      "href": "/entrainement/5e-6h/56gen110"
     }
    ],
    "ateliers": [
     {
      "nom": "Jusqu’où prévoir ?",
      "tag": "jusqu-ou-prevoir-widget"
     }
    ]
   },
   {
    "n": 3,
    "id": "droite-de-mayer",
    "titre": "Droite de Mayer",
    "exercices": [
     {
      "titre": "Droite de Mayer",
      "code": "56gen111",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen111"
     }
    ],
    "ateliers": [
     {
      "nom": "Nuage, point moyen et droite de Mayer",
      "tag": "nuage-mayer-widget"
     }
    ]
   },
   {
    "n": 4,
    "id": "droite-moindres-carres",
    "titre": "Moindres carrés",
    "exercices": [
     {
      "titre": "Droite des moindres carrés",
      "code": "56gen112",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen112"
     },
     {
      "titre": "Quel est le meilleur ajustement ?",
      "code": "56gen113",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/5e-6h/56gen113"
     }
    ],
    "ateliers": [
     {
      "nom": "Ta droite contre celle des moindres carrés",
      "tag": "moindres-carres-widget"
     }
    ]
   },
   {
    "n": 5,
    "id": "covariance-et-correlation",
    "titre": "Covariance et r",
    "exercices": [
     {
      "titre": "Covariance et coefficient de corrélation",
      "code": "56gen114",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/5e-6h/56gen114"
     }
    ],
    "ateliers": [
     {
      "nom": "Les quatre quadrants de la covariance",
      "tag": "quadrants-covariance-widget"
     },
     {
      "nom": "Changer d’unités",
      "tag": "changer-unites-widget"
     },
     {
      "nom": "Devine r",
      "tag": "devine-r-widget"
     }
    ]
   },
   {
    "n": 6,
    "id": "interpreter-la-liaison",
    "titre": "Interpréter",
    "exercices": [
     {
      "titre": "Modéliser et prévoir en contexte",
      "code": "56gen115",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/5e-6h/56gen115"
     },
     {
      "titre": "Corrélation ou causalité ?",
      "code": "56gen116",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/5e-6h/56gen116"
     },
     {
      "titre": "Détective d’erreurs : statistique à deux variables",
      "code": "56gen117",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/5e-6h/56gen117"
     }
    ],
    "ateliers": [
     {
      "nom": "Le point aberrant",
      "tag": "point-aberrant-widget"
     }
    ]
   }
  ],
  "quiz": [
   {
    "titre": "Quiz vrai ou faux — tout le chapitre",
    "code": "56gen118",
    "competences": [
     "Connaître"
    ],
    "href": "/entrainement/5e-6h/56gen118"
   }
  ]
 },
 "6e-4h/fonctions-exponentielles-logarithmes": {
  "points": [
   {
    "n": 1,
    "id": "reciproque",
    "titre": "Réciproque",
    "exercices": [],
    "ateliers": [
     {
      "nom": "Le miroir f / f⁻¹",
      "tag": "reciproque-miroir-widget"
     }
    ]
   },
   {
    "n": 2,
    "id": "injective",
    "titre": "Fonction injective",
    "exercices": [
     {
      "titre": "Graphique de la réciproque",
      "code": "64gen1",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-4h/64gen1"
     }
    ],
    "ateliers": [
     {
      "nom": "La droite horizontale",
      "tag": "droite-horizontale-widget"
     }
    ]
   },
   {
    "n": 3,
    "id": "croissance-exponentielle",
    "titre": "Croissance exponentielle",
    "exercices": [],
    "ateliers": [
     {
      "nom": "Rapports ou différences ?",
      "tag": "rapports-differences-widget"
     }
    ]
   },
   {
    "n": 4,
    "id": "exponentielle",
    "titre": "Fonction exponentielle",
    "exercices": [
     {
      "titre": "Puissances à exposant réel sans calculatrice",
      "code": "64gen2",
      "competences": [
       "Connaître"
      ],
      "href": "/entrainement/6e-4h/64gen2"
     }
    ],
    "ateliers": []
   },
   {
    "n": 5,
    "id": "graphique-exponentielle",
    "titre": "Graphique de aˣ",
    "exercices": [
     {
      "titre": "Lire une courbe exponentielle",
      "code": "64gen3",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-4h/64gen3"
     }
    ],
    "ateliers": [
     {
      "nom": "Fais varier la base a",
      "tag": "exponentielle-widget"
     }
    ]
   },
   {
    "n": 6,
    "id": "nombre-e",
    "titre": "Le nombre e",
    "exercices": [],
    "ateliers": [
     {
      "nom": "Vers e : (1 + 1⁄n)ⁿ et les intérêts composés",
      "tag": "vers-e-widget"
     }
    ]
   },
   {
    "n": 7,
    "id": "logarithme",
    "titre": "Fonction logarithme",
    "exercices": [],
    "ateliers": [
     {
      "nom": "Le miroir expₐ / logₐ",
      "tag": "log-exp-miroir-widget"
     }
    ]
   },
   {
    "n": 8,
    "id": "graphique-logarithme",
    "titre": "Graphique de logₐ",
    "exercices": [],
    "ateliers": []
   },
   {
    "n": 9,
    "id": "proprietes",
    "titre": "Propriétés des logarithmes",
    "exercices": [
     {
      "titre": "Propriétés du logarithme",
      "code": "64gen4",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-4h/64gen4"
     }
    ],
    "ateliers": []
   },
   {
    "n": 10,
    "id": "equations",
    "titre": "Équations",
    "exercices": [
     {
      "titre": "Équations exponentielles et logarithmiques",
      "code": "64gen5",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-4h/64gen5"
     },
     {
      "titre": "Détective d’erreurs : exponentielles et logarithmes",
      "code": "64gen14",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/6e-4h/64gen14"
     }
    ],
    "ateliers": [
     {
      "nom": "D’où vient la fausse solution ?",
      "tag": "solution-parasite-log-widget"
     }
    ]
   },
   {
    "n": 11,
    "id": "problemes",
    "titre": "Problèmes",
    "exercices": [
     {
      "titre": "Problèmes de croissance exponentielle",
      "code": "64gen11",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/6e-4h/64gen11"
     }
    ],
    "ateliers": [
     {
      "nom": "Dater un reste organique",
      "tag": "datation-carbone14-widget"
     }
    ]
   },
   {
    "n": 12,
    "id": "derivees",
    "titre": "Dérivées",
    "exercices": [
     {
      "titre": "Domaine et dérivée de fonctions exponentielles",
      "code": "64gen7",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-4h/64gen7"
     },
     {
      "titre": "Domaine et dérivée de fonctions logarithmes",
      "code": "64gen8",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-4h/64gen8"
     },
     {
      "titre": "Graphique de la fonction dérivée",
      "code": "64gen10",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-4h/64gen10"
     }
    ],
    "ateliers": [
     {
      "nom": "Trouve la base dont la tangente a une pente de 1",
      "tag": "tangente-exponentielle-widget"
     }
    ]
   },
   {
    "n": 13,
    "id": "hospital",
    "titre": "Règle de l’Hospital",
    "exercices": [
     {
      "titre": "Limites et règle de l’Hospital",
      "code": "64gen9",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-4h/64gen9"
     }
    ],
    "ateliers": [
     {
      "nom": "Le rattrapage : aˣ contre xⁿ",
      "tag": "rattrapage-exponentielle-widget"
     }
    ]
   },
   {
    "n": 14,
    "id": "echelles",
    "titre": "Échelles logarithmiques",
    "exercices": [
     {
      "titre": "Échelles logarithmiques",
      "code": "64gen12",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/6e-4h/64gen12"
     },
     {
      "titre": "Linéariser des données",
      "code": "64gen13",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/6e-4h/64gen13"
     }
    ],
    "ateliers": [
     {
      "nom": "Repère normal ou semi-logarithmique",
      "tag": "echelle-semi-log-widget"
     },
     {
      "nom": "La règle à calcul",
      "tag": "regle-a-calcul-widget"
     }
    ]
   },
   {
    "n": 15,
    "id": "inequations",
    "titre": "Inéquations",
    "exercices": [
     {
      "titre": "Inéquations exponentielles et logarithmiques",
      "code": "64gen6",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-4h/64gen6"
     }
    ],
    "ateliers": [
     {
      "nom": "Domaine d’abord, solution ensuite",
      "tag": "inequation-logarithmique-widget"
     }
    ]
   }
  ],
  "quiz": [
   {
    "titre": "Quiz vrai/faux : réviser tout le chapitre",
    "code": "64gen15",
    "competences": [
     "Connaître"
    ],
    "href": "/entrainement/6e-4h/64gen15"
   }
  ]
 },
 "6e-4h/integrales-primitives": {
  "points": [
   {
    "n": 1,
    "id": "integrale-definie",
    "titre": "Intégrale définie",
    "exercices": [],
    "ateliers": []
   },
   {
    "n": 2,
    "id": "approximation",
    "titre": "Rectangles et trapèzes",
    "exercices": [
     {
      "titre": "Intégrales et primitives : problèmes",
      "code": "64gen26",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/6e-4h/64gen26"
     }
    ],
    "ateliers": [
     {
      "nom": "Plus n grandit, plus c’est précis",
      "tag": "sommes-riemann-widget"
     }
    ]
   },
   {
    "n": 3,
    "id": "proprietes",
    "titre": "Propriétés",
    "exercices": [
     {
      "titre": "L’intégrale lue sur un graphique (aire signée)",
      "code": "64gen20",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-4h/64gen20"
     }
    ],
    "ateliers": []
   },
   {
    "n": 4,
    "id": "primitive",
    "titre": "Primitive",
    "exercices": [
     {
      "titre": "Quelle primitive ? (condition initiale)",
      "code": "64gen17",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-4h/64gen17"
     }
    ],
    "ateliers": [
     {
      "nom": "Fais glisser la constante",
      "tag": "famille-primitives-widget"
     },
     {
      "nom": "Choisis la bonne courbe",
      "tag": "condition-initiale-widget"
     }
    ]
   },
   {
    "n": 5,
    "id": "theoreme-fondamental",
    "titre": "Théorème fondamental",
    "exercices": [
     {
      "titre": "La fonction aire",
      "code": "64gen18",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-4h/64gen18"
     },
     {
      "titre": "Intégrales définies et valeur moyenne",
      "code": "64gen19",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-4h/64gen19"
     }
    ],
    "ateliers": [
     {
      "nom": "La fonction aire",
      "tag": "fonction-aire-widget"
     }
    ]
   },
   {
    "n": 6,
    "id": "primitives-usuelles",
    "titre": "Primitives usuelles",
    "exercices": [
     {
      "titre": "Calcul de primitives",
      "code": "64gen16",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-4h/64gen16"
     }
    ],
    "ateliers": []
   },
   {
    "n": 7,
    "id": "methodes",
    "titre": "Autres méthodes",
    "exercices": [
     {
      "titre": "Calcul de primitives",
      "code": "64gen16",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-4h/64gen16"
     }
    ],
    "ateliers": [
     {
      "nom": "Quel facteur dériver ?",
      "tag": "ipp-choix-widget"
     }
    ]
   },
   {
    "n": 8,
    "id": "changement-bornes",
    "titre": "Substitution et bornes",
    "exercices": [
     {
      "titre": "Intégrales définies et valeur moyenne",
      "code": "64gen19",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-4h/64gen19"
     }
    ],
    "ateliers": []
   },
   {
    "n": 9,
    "id": "aire-courbe",
    "titre": "Aire sous une courbe",
    "exercices": [
     {
      "titre": "Calcul d’aires par intégrale",
      "code": "64gen22",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-4h/64gen22"
     }
    ],
    "ateliers": [
     {
      "nom": "Intégrale ou aire ?",
      "tag": "aire-signee-widget"
     }
    ]
   },
   {
    "n": 10,
    "id": "aire-deux-courbes",
    "titre": "Aire entre deux courbes",
    "exercices": [
     {
      "titre": "Calcul d’aires par intégrale",
      "code": "64gen22",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-4h/64gen22"
     }
    ],
    "ateliers": []
   },
   {
    "n": 11,
    "id": "volumes",
    "titre": "Volumes de révolution",
    "exercices": [
     {
      "titre": "Volumes de révolution",
      "code": "64gen24",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-4h/64gen24"
     },
     {
      "titre": "Contenance d’objets de révolution",
      "code": "64gen25",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/6e-4h/64gen25"
     }
    ],
    "ateliers": [
     {
      "nom": "Fais tourner la surface",
      "tag": "solide-revolution-widget"
     }
    ]
   },
   {
    "n": 12,
    "id": "applications",
    "titre": "Applications",
    "exercices": [
     {
      "titre": "Intégrales et primitives : problèmes",
      "code": "64gen26",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/6e-4h/64gen26"
     },
     {
      "titre": "Le détective d’erreurs : intégrales et primitives",
      "code": "64gen21",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/6e-4h/64gen21"
     }
    ],
    "ateliers": [
     {
      "nom": "Le rectangle de même aire",
      "tag": "rectangle-valeur-moyenne-widget"
     }
    ]
   }
  ],
  "quiz": [
   {
    "titre": "Quiz vrai/faux : réviser tout le chapitre",
    "code": "64gen27",
    "competences": [
     "Connaître"
    ],
    "href": "/entrainement/6e-4h/64gen27"
   }
  ]
 },
 "6e-4h/probabilite": {
  "points": [
   {
    "n": 1,
    "id": "experience-aleatoire",
    "titre": "Expérience et événements",
    "exercices": [],
    "ateliers": []
   },
   {
    "n": 2,
    "id": "operations-evenements",
    "titre": "Ou, et, indépendants",
    "exercices": [
     {
      "titre": "Indépendants ou incompatibles ?",
      "code": "64gen60",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-4h/64gen60"
     }
    ],
    "ateliers": []
   },
   {
    "n": 3,
    "id": "frequence-probabilite",
    "titre": "Fréquence et probabilité",
    "exercices": [
     {
      "titre": "Fréquence et probabilité",
      "code": "64gen58",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-4h/64gen58"
     }
    ],
    "ateliers": [
     {
      "nom": "La fréquence se stabilise",
      "tag": "stabilisation-frequences-widget"
     }
    ]
   },
   {
    "n": 4,
    "id": "proprietes",
    "titre": "Propriétés",
    "exercices": [],
    "ateliers": []
   },
   {
    "n": 5,
    "id": "equiprobabilite",
    "titre": "Équiprobabilité",
    "exercices": [
     {
      "titre": "Probabilités géométriques",
      "code": "64gen62",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-4h/64gen62"
     },
     {
      "titre": "Quand l'intuition se trompe",
      "code": "64gen65",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/6e-4h/64gen65"
     }
    ],
    "ateliers": [
     {
      "nom": "La grille des 36 couples",
      "tag": "deux-des-widget"
     }
    ]
   },
   {
    "n": 6,
    "id": "arbre-pondere",
    "titre": "Arbre pondéré",
    "exercices": [
     {
      "titre": "Tirages et arbres",
      "code": "64gen61",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-4h/64gen61"
     },
     {
      "titre": "Probabilité : problèmes",
      "code": "64gen64",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/6e-4h/64gen64"
     }
    ],
    "ateliers": [
     {
      "nom": "La fiabilité d’un montage",
      "tag": "fiabilite-montage-widget"
     },
     {
      "nom": "L’arbre des tirages",
      "tag": "arbre-tirages-widget"
     }
    ]
   },
   {
    "n": 7,
    "id": "venn-tableau",
    "titre": "Venn et tableau",
    "exercices": [
     {
      "titre": "Probabilités et ensembles",
      "code": "64gen57",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-4h/64gen57"
     }
    ],
    "ateliers": [
     {
      "nom": "Le diagramme et le tableau",
      "tag": "venn-double-entree-widget"
     }
    ]
   },
   {
    "n": 8,
    "id": "probabilite-conditionnelle",
    "titre": "Probabilité conditionnelle",
    "exercices": [
     {
      "titre": "Indépendance et probabilité conditionnelle",
      "code": "64gen63",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-4h/64gen63"
     },
     {
      "titre": "Arbre, tableau, effectifs : une situation, trois écritures",
      "code": "64gen59",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-4h/64gen59"
     },
     {
      "titre": "Détective d'erreurs : probabilités",
      "code": "64gen66",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/6e-4h/64gen66"
     }
    ],
    "ateliers": []
   }
  ],
  "quiz": [
   {
    "titre": "Quiz vrai/faux : réviser tout le chapitre",
    "code": "64gen67",
    "competences": [
     "Connaître"
    ],
    "href": "/entrainement/6e-4h/64gen67"
   }
  ]
 },
 "6e-4h/combinatoire": {
  "points": [
   {
    "n": 1,
    "id": "groupements",
    "titre": "Dénombrer, petites cases",
    "exercices": [],
    "ateliers": []
   },
   {
    "n": 2,
    "id": "arrangements",
    "titre": "Arrangements",
    "exercices": [
     {
      "titre": "Dénombrement fondamental et arrangements",
      "code": "64gen70",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-4h/64gen70"
     }
    ],
    "ateliers": []
   },
   {
    "n": 3,
    "id": "permutations",
    "titre": "Permutations, factorielle",
    "exercices": [
     {
      "titre": "Factorielles : simplifier, puis calculer",
      "code": "64gen72",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-4h/64gen72"
     }
    ],
    "ateliers": []
   },
   {
    "n": 4,
    "id": "permutations-repetitions",
    "titre": "Anagrammes",
    "exercices": [
     {
      "titre": "Anagrammes et contraintes",
      "code": "64gen73",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-4h/64gen73"
     }
    ],
    "ateliers": [
     {
      "nom": "Anagrammes",
      "tag": "anagrammes-fusion-widget"
     }
    ]
   },
   {
    "n": 5,
    "id": "combinaisons",
    "titre": "Combinaisons",
    "exercices": [
     {
      "titre": "Au moins un : le complément",
      "code": "64gen74",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/6e-4h/64gen74"
     },
     {
      "titre": "Sélections avec contraintes",
      "code": "64gen75",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-4h/64gen75"
     }
    ],
    "ateliers": []
   },
   {
    "n": 6,
    "id": "reconnaitre-groupement",
    "titre": "Reconnaître le groupement",
    "exercices": [
     {
      "titre": "Quelle formule ? Reconnaître le groupement",
      "code": "64gen71",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-4h/64gen71"
     },
     {
      "titre": "Problèmes de dénombrement",
      "code": "64gen76",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/6e-4h/64gen76"
     },
     {
      "titre": "Détective d’erreurs : analyse combinatoire",
      "code": "64gen79",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/6e-4h/64gen79"
     }
    ],
    "ateliers": [
     {
      "nom": "L’ordre et la répétition",
      "tag": "ordre-repetition-widget"
     }
    ]
   },
   {
    "n": 7,
    "id": "probabilites",
    "titre": "Retour aux probabilités",
    "exercices": [
     {
      "titre": "Probabilités par dénombrement",
      "code": "64gen77",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-4h/64gen77"
     }
    ],
    "ateliers": [
     {
      "nom": "Mains de poker",
      "tag": "mains-poker-widget"
     }
    ]
   },
   {
    "n": 8,
    "id": "triangle-pascal",
    "titre": "Triangle de Pascal",
    "exercices": [
     {
      "titre": "Triangle de Pascal et propriétés",
      "code": "64gen78",
      "competences": [
       "Connaître"
      ],
      "href": "/entrainement/6e-4h/64gen78"
     }
    ],
    "ateliers": [
     {
      "nom": "Le triangle de Pascal vivant",
      "tag": "pascal-vivant-widget"
     }
    ]
   }
  ],
  "quiz": [
   {
    "titre": "Quiz vrai/faux : réviser tout le chapitre",
    "code": "64gen80",
    "competences": [
     "Connaître"
    ],
    "href": "/entrainement/6e-4h/64gen80"
   }
  ]
 },
 "6e-4h/lois-probabilite": {
  "points": [
   {
    "n": 1,
    "id": "variable-discrete",
    "titre": "Variable discrète et loi",
    "exercices": [],
    "ateliers": []
   },
   {
    "n": 2,
    "id": "esperance-variance",
    "titre": "Espérance et variance",
    "exercices": [
     {
      "titre": "Variable aléatoire discrète, loi et espérance",
      "code": "64gen83",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-4h/64gen83"
     },
     {
      "titre": "Variance et écart-type",
      "code": "64gen84",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-4h/64gen84"
     }
    ],
    "ateliers": [
     {
      "nom": "La balance de l’espérance",
      "tag": "balance-esperance-widget"
     },
     {
      "nom": "Simulateur de jeu",
      "tag": "simulateur-jeu-esperance-widget"
     }
    ]
   },
   {
    "n": 3,
    "id": "loi-uniforme-discrete",
    "titre": "Loi uniforme discrète",
    "exercices": [],
    "ateliers": []
   },
   {
    "n": 4,
    "id": "loi-binomiale",
    "titre": "Loi binomiale",
    "exercices": [
     {
      "titre": "Loi binomiale",
      "code": "64gen85",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-4h/64gen85"
     }
    ],
    "ateliers": [
     {
      "nom": "Compter les chemins à k succès",
      "tag": "binomiale-positions-widget"
     }
    ]
   },
   {
    "n": 5,
    "id": "variable-continue",
    "titre": "Variable continue et densité",
    "exercices": [
     {
      "titre": "Densité de probabilité",
      "code": "64gen87",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-4h/64gen87"
     },
     {
      "titre": "Fonction de répartition",
      "code": "64gen86",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-4h/64gen86"
     }
    ],
    "ateliers": [
     {
      "nom": "Densité et fonction de répartition",
      "tag": "densite-repartition-widget"
     }
    ]
   },
   {
    "n": 6,
    "id": "discrete-ou-continue",
    "titre": "Discrète ou continue",
    "exercices": [
     {
      "titre": "Discrète ou continue ?",
      "code": "64gen88",
      "competences": [
       "Connaître"
      ],
      "href": "/entrainement/6e-4h/64gen88"
     }
    ],
    "ateliers": []
   },
   {
    "n": 7,
    "id": "loi-uniforme-continue",
    "titre": "Loi uniforme continue",
    "exercices": [
     {
      "titre": "Loi uniforme continue",
      "code": "64gen89",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-4h/64gen89"
     }
    ],
    "ateliers": []
   },
   {
    "n": 8,
    "id": "loi-normale",
    "titre": "Loi normale",
    "exercices": [
     {
      "titre": "Courbe de Gauss : aires et 68 ⁄ 95 ⁄ 99,7 %",
      "code": "64gen92",
      "competences": [
       "Connaître"
      ],
      "href": "/entrainement/6e-4h/64gen92"
     }
    ],
    "ateliers": [
     {
      "nom": "68,3 %, 95,4 % et 99,7 %",
      "tag": "regle-empirique-widget"
     }
    ]
   },
   {
    "n": 9,
    "id": "calculer-loi-normale",
    "titre": "Calculer avec la table",
    "exercices": [
     {
      "titre": "Loi normale en situation",
      "code": "64gen90",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-4h/64gen90"
     },
     {
      "titre": "Lire la table de la loi normale",
      "code": "64gen91",
      "competences": [
       "Connaître"
      ],
      "href": "/entrainement/6e-4h/64gen91"
     },
     {
      "titre": "Loi normale : retrouver μ ou σ",
      "code": "64gen93",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/6e-4h/64gen93"
     },
     {
      "titre": "Détective d’erreurs : variables aléatoires",
      "code": "64gen96",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/6e-4h/64gen96"
     }
    ],
    "ateliers": [
     {
      "nom": "Deux échelles, x et t",
      "tag": "deux-echelles-standardisation-widget"
     },
     {
      "nom": "La table de Φ",
      "tag": "table-phi-widget"
     }
    ]
   },
   {
    "n": 10,
    "id": "suit-loi-normale",
    "titre": "Suit-elle une loi normale ?",
    "exercices": [],
    "ateliers": []
   },
   {
    "n": 11,
    "id": "approximation-normale",
    "titre": "Binomiale et normale",
    "exercices": [
     {
      "titre": "Approcher une loi binomiale par une loi normale",
      "code": "64gen94",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-4h/64gen94"
     }
    ],
    "ateliers": [
     {
      "nom": "De la loi binomiale à la loi normale",
      "tag": "binomiale-vers-normale-widget"
     }
    ]
   },
   {
    "n": 12,
    "id": "loi-poisson",
    "titre": "Loi de Poisson",
    "exercices": [
     {
      "titre": "Loi de Poisson",
      "code": "64gen95",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-4h/64gen95"
     }
    ],
    "ateliers": [
     {
      "nom": "Poisson ou binomiale ?",
      "tag": "poisson-ou-binomiale-widget"
     }
    ]
   }
  ],
  "quiz": [
   {
    "titre": "Quiz vrai/faux : réviser tout le chapitre",
    "code": "64gen97",
    "competences": [
     "Connaître"
    ],
    "href": "/entrainement/6e-4h/64gen97"
   }
  ]
 },
 "6e-4h/calcul-vectoriel-espace": {
  "points": [
   {
    "n": 1,
    "id": "repere",
    "titre": "Repérer un point",
    "exercices": [
     {
      "titre": "Coordonnées d'un point de l'espace",
      "code": "64gen28",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-4h/64gen28"
     }
    ],
    "ateliers": [
     {
      "nom": "Placer un point dans l’espace",
      "tag": "repere-espace-widget"
     }
    ]
   },
   {
    "n": 2,
    "id": "distance-origine",
    "titre": "Distance à l’origine",
    "exercices": [],
    "ateliers": []
   },
   {
    "n": 3,
    "id": "vecteurs",
    "titre": "Vecteurs de l’espace",
    "exercices": [
     {
      "titre": "Somme de vecteurs dans un parallélépipède",
      "code": "64gen29",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-4h/64gen29"
     },
     {
      "titre": "Placer un point dans un cube",
      "code": "64gen30",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-4h/64gen30"
     },
     {
      "titre": "Parallélogramme dans l'espace",
      "code": "64gen31",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-4h/64gen31"
     },
     {
      "titre": "Décomposer un vecteur dans un parallélépipède",
      "code": "64gen35",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-4h/64gen35"
     }
    ],
    "ateliers": [
     {
      "nom": "Additionner des vecteurs dans l’espace",
      "tag": "somme-vecteurs-espace-widget"
     }
    ]
   },
   {
    "n": 4,
    "id": "colineaires-coplanaires",
    "titre": "Colinéaires et coplanaires",
    "exercices": [],
    "ateliers": [
     {
      "nom": "Trois vecteurs coplanaires ou non ?",
      "tag": "coplanaires-widget"
     }
    ]
   },
   {
    "n": 5,
    "id": "composantes",
    "titre": "Les composantes",
    "exercices": [
     {
      "titre": "Combinaison de vecteurs de l'espace",
      "code": "64gen33",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-4h/64gen33"
     }
    ],
    "ateliers": []
   },
   {
    "n": 6,
    "id": "composantes-ab-milieu",
    "titre": "Vecteur AB et milieu",
    "exercices": [
     {
      "titre": "Point défini par une relation vectorielle",
      "code": "64gen32",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-4h/64gen32"
     },
     {
      "titre": "Milieu d’un segment",
      "code": "64gen34",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-4h/64gen34"
     },
     {
      "titre": "Vecteurs colinéaires, points alignés",
      "code": "64gen38",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-4h/64gen38"
     },
     {
      "titre": "Points coplanaires, vecteurs coplanaires",
      "code": "64gen39",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/6e-4h/64gen39"
     }
    ],
    "ateliers": []
   },
   {
    "n": 7,
    "id": "distance-norme",
    "titre": "Distance et norme",
    "exercices": [
     {
      "titre": "Norme et distance dans l'espace",
      "code": "64gen36",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-4h/64gen36"
     },
     {
      "titre": "Avions : vecteurs-positions",
      "code": "64gen37",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/6e-4h/64gen37"
     }
    ],
    "ateliers": []
   },
   {
    "n": 8,
    "id": "orthogonaux",
    "titre": "Vecteurs orthogonaux",
    "exercices": [
     {
      "titre": "Vecteurs orthogonaux",
      "code": "64gen40",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-4h/64gen40"
     },
     {
      "titre": "Détective d’erreurs : calcul vectoriel dans l’espace",
      "code": "64gen41",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/6e-4h/64gen41"
     }
    ],
    "ateliers": []
   }
  ],
  "quiz": [
   {
    "titre": "Quiz vrai/faux : réviser tout le chapitre",
    "code": "64gen42",
    "competences": [
     "Connaître"
    ],
    "href": "/entrainement/6e-4h/64gen42"
   }
  ]
 },
 "6e-4h/analytique-espace": {
  "points": [
   {
    "n": 1,
    "id": "vecteur-directeur",
    "titre": "Vecteur directeur",
    "exercices": [
     {
      "titre": "Plans et droites particuliers",
      "code": "64gen47",
      "competences": [
       "Connaître"
      ],
      "href": "/entrainement/6e-4h/64gen47"
     }
    ],
    "ateliers": []
   },
   {
    "n": 2,
    "id": "equations-droite",
    "titre": "Équations d’une droite",
    "exercices": [
     {
      "titre": "Équations d’une droite de l’espace",
      "code": "64gen43",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-4h/64gen43"
     }
    ],
    "ateliers": [
     {
      "nom": "Une droite de l’espace",
      "tag": "droite-espace-widget"
     }
    ]
   },
   {
    "n": 3,
    "id": "equations-plan",
    "titre": "Équations d’un plan",
    "exercices": [
     {
      "titre": "Équations d’un plan",
      "code": "64gen45",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-4h/64gen45"
     }
    ],
    "ateliers": []
   },
   {
    "n": 4,
    "id": "traces-plan",
    "titre": "Traces d’un plan",
    "exercices": [
     {
      "titre": "Traces d’un plan",
      "code": "64gen48",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-4h/64gen48"
     }
    ],
    "ateliers": [
     {
      "nom": "Les traces d’un plan",
      "tag": "traces-plan-widget"
     }
    ]
   },
   {
    "n": 5,
    "id": "vecteur-normal",
    "titre": "Vecteur normal",
    "exercices": [
     {
      "titre": "Plan et vecteur normal",
      "code": "64gen46",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-4h/64gen46"
     }
    ],
    "ateliers": []
   },
   {
    "n": 6,
    "id": "droites-orthogonales",
    "titre": "Droites orthogonales",
    "exercices": [],
    "ateliers": []
   },
   {
    "n": 7,
    "id": "parallelisme-orthogonalite",
    "titre": "Parallèles et orthogonaux",
    "exercices": [
     {
      "titre": "Deux plans : parallèles ou perpendiculaires",
      "code": "64gen49",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-4h/64gen49"
     }
    ],
    "ateliers": []
   },
   {
    "n": 8,
    "id": "intersection-deux-plans",
    "titre": "Intersections",
    "exercices": [
     {
      "titre": "Droite donnée par deux plans",
      "code": "64gen44",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-4h/64gen44"
     },
     {
      "titre": "Droite et plan : point de percée",
      "code": "64gen50",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-4h/64gen50"
     },
     {
      "titre": "Deux droites de l’espace",
      "code": "64gen51",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-4h/64gen51"
     }
    ],
    "ateliers": []
   },
   {
    "n": 9,
    "id": "trois-plans",
    "titre": "Trois plans",
    "exercices": [
     {
      "titre": "Positions de trois plans",
      "code": "64gen53",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-4h/64gen53"
     }
    ],
    "ateliers": [
     {
      "nom": "La position de trois plans",
      "tag": "trois-plans-widget"
     }
    ]
   },
   {
    "n": 10,
    "id": "methode-gauss",
    "titre": "Méthode de Gauss",
    "exercices": [
     {
      "titre": "Méthode de Gauss",
      "code": "64gen52",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-4h/64gen52"
     }
    ],
    "ateliers": []
   },
   {
    "n": 11,
    "id": "interpretation-solutions",
    "titre": "Interpréter les solutions",
    "exercices": [],
    "ateliers": [
     {
      "nom": "Trois plans et leurs points communs",
      "tag": "systeme-trois-plans-widget"
     }
    ]
   },
   {
    "n": 12,
    "id": "problemes",
    "titre": "Résoudre un problème",
    "exercices": [
     {
      "titre": "Détective d’erreurs : géométrie analytique de l’espace",
      "code": "64gen55",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/6e-4h/64gen55"
     }
    ],
    "ateliers": []
   }
  ],
  "quiz": [
   {
    "titre": "Quiz vrai/faux : réviser tout le chapitre",
    "code": "64gen56",
    "competences": [
     "Connaître"
    ],
    "href": "/entrainement/6e-4h/64gen56"
   }
  ]
 },
 "6e-6h/fonctions-reciproques-cyclometriques": {
  "points": [
   {
    "n": 1,
    "id": "definir-reciproque",
    "titre": "Fonction réciproque",
    "exercices": [
     {
      "titre": "Fonctions injectives / surjectives / bijectives",
      "code": "6gen1",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen1"
     }
    ],
    "ateliers": [
     {
      "nom": "La droite horizontale",
      "tag": "droite-horizontale-widget"
     }
    ]
   },
   {
    "n": 2,
    "id": "trouver-reciproque",
    "titre": "Expression et graphique",
    "exercices": [
     {
      "titre": "Graphe de la réciproque",
      "code": "6gen154",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen154"
     }
    ],
    "ateliers": [
     {
      "nom": "La machine qui défait",
      "tag": "machine-reciproque-widget"
     },
     {
      "nom": "Le miroir f / f⁻¹",
      "tag": "reciproque-miroir-widget"
     }
    ]
   },
   {
    "n": 3,
    "id": "restreindre-domaine",
    "titre": "Restreindre le domaine",
    "exercices": [],
    "ateliers": []
   },
   {
    "n": 4,
    "id": "deriver-reciproque",
    "titre": "Dérivée d'une réciproque",
    "exercices": [
     {
      "titre": "Dérivée d'une réciproque en un point",
      "code": "6gen155",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen155"
     }
    ],
    "ateliers": [
     {
      "nom": "Des pentes inverses",
      "tag": "pentes-inverses-widget"
     }
    ]
   },
   {
    "n": 5,
    "id": "definir-arcfonctions",
    "titre": "Fonctions cyclométriques",
    "exercices": [],
    "ateliers": [
     {
      "nom": "Le même miroir, appliqué à sin/cos/tan",
      "tag": "cyclometrique-miroir-widget"
     }
    ]
   },
   {
    "n": 6,
    "id": "proprietes-arcfonctions",
    "titre": "Parité et valeurs remarquables",
    "exercices": [
     {
      "titre": "arcsin, arccos, arctan",
      "code": "6gen2",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen2"
     }
    ],
    "ateliers": [
     {
      "nom": "Arcsin(sin θ), arccos(cos θ), arctan(tan θ)",
      "tag": "arc-de-trig-widget"
     }
    ]
   },
   {
    "n": 7,
    "id": "composer-arcfonctions",
    "titre": "Arcfonction et trigonométrie",
    "exercices": [
     {
      "titre": "Identités trig∘arc et arc∘trig",
      "code": "6gen153",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen153"
     },
     {
      "titre": "Restreindre pour inverser",
      "code": "6gen159",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen159"
     }
    ],
    "ateliers": [
     {
      "nom": "Réfraction et angle limite",
      "tag": "refraction-widget"
     }
    ]
   },
   {
    "n": 8,
    "id": "equations",
    "titre": "Équations avec arcfonctions",
    "exercices": [
     {
      "titre": "Équations avec fonctions cyclométriques",
      "code": "6gen3",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen3"
     }
    ],
    "ateliers": [
     {
      "nom": "Équation et condition d'existence",
      "tag": "equation-ce-widget"
     }
    ]
   },
   {
    "n": 9,
    "id": "derivees",
    "titre": "Dérivées des arcfonctions",
    "exercices": [
     {
      "titre": "Dérivées de fonctions cyclométriques",
      "code": "6gen4",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen4"
     },
     {
      "titre": "Problèmes avec arcfonctions",
      "code": "6gen156",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/6e-6h/6gen156"
     }
    ],
    "ateliers": [
     {
      "nom": "La tangente et sa pente",
      "tag": "cyclometrique-tangente-widget"
     },
     {
      "nom": "L'angle de vue",
      "tag": "angle-de-vue-widget"
     }
    ]
   },
   {
    "n": 10,
    "id": "graphiques",
    "titre": "Reconnaître le graphe",
    "exercices": [
     {
      "titre": "Associer graphique et expression",
      "code": "6gen5",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/6e-6h/6gen5"
     },
     {
      "titre": "Détective d'erreurs : réciproques et arcfonctions",
      "code": "6gen152",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/6e-6h/6gen152"
     },
     {
      "titre": "Lire une transformée c + k·arc(mx + n)",
      "code": "6gen158",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen158"
     }
    ],
    "ateliers": [
     {
      "nom": "Les transformées c + k·arc(mx + n)",
      "tag": "transformees-arc-widget"
     }
    ]
   },
   {
    "n": 11,
    "id": "etude",
    "titre": "Étude complète",
    "exercices": [
     {
      "titre": "Étude d'une fonction cyclométrique",
      "code": "6gen157",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/6e-6h/6gen157"
     }
    ],
    "ateliers": []
   }
  ],
  "quiz": [
   {
    "titre": "Quiz vrai/faux : réviser tout le chapitre",
    "code": "6gen64",
    "competences": [
     "Connaître"
    ],
    "href": "/entrainement/6e-6h/6gen64"
   }
  ]
 },
 "6e-6h/fonctions-exponentielles": {
  "points": [
   {
    "n": 1,
    "id": "lineaire-ou-exponentielle",
    "titre": "Linéaire ou exponentielle",
    "exercices": [],
    "ateliers": []
   },
   {
    "n": 2,
    "id": "definir-exponentielle",
    "titre": "Définir aˣ",
    "exercices": [],
    "ateliers": []
   },
   {
    "n": 3,
    "id": "courbe-exponentielle",
    "titre": "Graphique de aˣ",
    "exercices": [
     {
      "titre": "Lire une courbe exponentielle",
      "code": "6gen148",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen148"
     }
    ],
    "ateliers": [
     {
      "nom": "Fais varier la base a",
      "tag": "exponentielle-widget"
     }
    ]
   },
   {
    "n": 4,
    "id": "puissances-reelles",
    "titre": "Puissances réelles",
    "exercices": [
     {
      "titre": "Puissances à exposant réel sans calculatrice",
      "code": "6gen146",
      "competences": [
       "Connaître"
      ],
      "href": "/entrainement/6e-6h/6gen146"
     }
    ],
    "ateliers": []
   },
   {
    "n": 5,
    "id": "reconnaitre-exponentielle",
    "titre": "Reconnaître le modèle",
    "exercices": [
     {
      "titre": "Modèle exponentiel lu dans un tableau",
      "code": "6gen147",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen147"
     }
    ],
    "ateliers": [
     {
      "nom": "Rapports ou différences ?",
      "tag": "rapports-differences-widget"
     }
    ]
   },
   {
    "n": 6,
    "id": "deriver-exponentielle",
    "titre": "Dérivée et nombre e",
    "exercices": [
     {
      "titre": "Tangente à une exponentielle et nombre ln a",
      "code": "6gen149",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen149"
     },
     {
      "titre": "Domaine et dérivée",
      "code": "6gen7",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen7"
     },
     {
      "titre": "Intérêts composés et nombre e",
      "code": "6gen151",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/6e-6h/6gen151"
     }
    ],
    "ateliers": [
     {
      "nom": "Trouve la base dont la tangente a une pente de 1",
      "tag": "tangente-exponentielle-widget"
     },
     {
      "nom": "Vers e : (1 + 1⁄n)ⁿ et les intérêts composés",
      "tag": "vers-e-widget"
     }
    ]
   },
   {
    "n": 7,
    "id": "graphique",
    "titre": "Graphique de la dérivée",
    "exercices": [
     {
      "titre": "Graphique de la dérivée",
      "code": "6gen8",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen8"
     }
    ],
    "ateliers": [
     {
      "nom": "F et f′ côte à côte",
      "tag": "f-fprime-exponentielle-widget"
     },
     {
      "nom": "F(x) et f(−x), leurs deux tangentes",
      "tag": "parite-derivee-widget"
     }
    ]
   },
   {
    "n": 8,
    "id": "calcul-limites",
    "titre": "Limites et dominance",
    "exercices": [
     {
      "titre": "Calcul de limites",
      "code": "6gen6",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen6"
     },
     {
      "titre": "Limites de référence et croissances comparées",
      "code": "6gen145",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen145"
     }
    ],
    "ateliers": [
     {
      "nom": "Le rattrapage : aˣ contre xⁿ",
      "tag": "rattrapage-exponentielle-widget"
     }
    ]
   },
   {
    "n": 9,
    "id": "equations",
    "titre": "Équations exponentielles",
    "exercices": [
     {
      "titre": "Équations exponentielles",
      "code": "6gen9",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen9"
     }
    ],
    "ateliers": []
   },
   {
    "n": 10,
    "id": "inequations",
    "titre": "Inéquations exponentielles",
    "exercices": [
     {
      "titre": "Inéquations exponentielles",
      "code": "6gen10",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen10"
     }
    ],
    "ateliers": [
     {
      "nom": "Le piège central, en direct",
      "tag": "inequation-exponentielle-widget"
     }
    ]
   },
   {
    "n": 11,
    "id": "etude",
    "titre": "Étude complète",
    "exercices": [
     {
      "titre": "Étudier une fonction exponentielle",
      "code": "6gen11",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen11"
     }
    ],
    "ateliers": []
   },
   {
    "n": 12,
    "id": "modeles-exponentiels",
    "titre": "Problèmes et modèles",
    "exercices": [
     {
      "titre": "Problèmes d'exponentielles",
      "code": "6gen12",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/6e-6h/6gen12"
     },
     {
      "titre": "Modèle L + C·qᵗ : se rapprocher d'une valeur limite",
      "code": "6gen150",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/6e-6h/6gen150"
     },
     {
      "titre": "Détective d'erreurs : exponentielles",
      "code": "6gen144",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/6e-6h/6gen144"
     }
    ],
    "ateliers": [
     {
      "nom": "Un seul modèle, deux visages",
      "tag": "croissance-saturation-widget"
     }
    ]
   }
  ],
  "quiz": [
   {
    "titre": "Quiz vrai/faux : réviser tout le chapitre",
    "code": "6gen65",
    "competences": [
     "Connaître"
    ],
    "href": "/entrainement/6e-6h/6gen65"
   }
  ]
 },
 "6e-6h/fonctions-logarithmes": {
  "points": [
   {
    "n": 1,
    "id": "definir-logarithme",
    "titre": "Définition",
    "exercices": [],
    "ateliers": []
   },
   {
    "n": 2,
    "id": "caracteristiques-graphiques",
    "titre": "Le graphique",
    "exercices": [],
    "ateliers": [
     {
      "nom": "Le miroir expₐ / logₐ",
      "tag": "log-exp-miroir-widget"
     }
    ]
   },
   {
    "n": 3,
    "id": "echelle-logarithmique",
    "titre": "Échelle logarithmique",
    "exercices": [],
    "ateliers": [
     {
      "nom": "Repère normal ou semi-logarithmique",
      "tag": "echelle-semi-log-widget"
     },
     {
      "nom": "La règle à calcul",
      "tag": "regle-a-calcul-widget"
     }
    ]
   },
   {
    "n": 4,
    "id": "calculer-logarithmes",
    "titre": "Propriétés du logarithme",
    "exercices": [
     {
      "titre": "Propriétés du logarithme",
      "code": "6gen13",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen13"
     },
     {
      "titre": "Grands nombres et logarithme décimal",
      "code": "6gen92",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/6e-6h/6gen92"
     }
    ],
    "ateliers": []
   },
   {
    "n": 5,
    "id": "changement-de-base",
    "titre": "Changement de base",
    "exercices": [
     {
      "titre": "Comparer et encadrer des logarithmes sans calculatrice",
      "code": "6gen86",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen86"
     }
    ],
    "ateliers": []
   },
   {
    "n": 6,
    "id": "logarithme-neperien",
    "titre": "Logarithme népérien",
    "exercices": [],
    "ateliers": []
   },
   {
    "n": 7,
    "id": "equations",
    "titre": "Résoudre une équation",
    "exercices": [
     {
      "titre": "Résoudre une équation exponentielle ou logarithmique",
      "code": "6gen14",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen14"
     }
    ],
    "ateliers": [
     {
      "nom": "D'où vient la solution parasite ?",
      "tag": "solution-parasite-log-widget"
     }
    ]
   },
   {
    "n": 8,
    "id": "inequations",
    "titre": "Inéquations logarithmiques",
    "exercices": [
     {
      "titre": "Résoudre une inéquation logarithmique",
      "code": "6gen15",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen15"
     }
    ],
    "ateliers": [
     {
      "nom": "Domaine d'abord, solution ensuite",
      "tag": "inequation-logarithmique-widget"
     }
    ]
   },
   {
    "n": 9,
    "id": "deriver-logarithmes",
    "titre": "Dérivée du logarithme",
    "exercices": [
     {
      "titre": "Domaine, dérivée et dérivation logarithmique",
      "code": "6gen16",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen16"
     },
     {
      "titre": "Tangentes aux courbes logarithmiques",
      "code": "6gen87",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen87"
     }
    ],
    "ateliers": []
   },
   {
    "n": 10,
    "id": "croissances-comparees",
    "titre": "Croissances comparées",
    "exercices": [],
    "ateliers": [
     {
      "nom": "Qui finit par gagner ?",
      "tag": "croissance-comparee-log-widget"
     }
    ]
   },
   {
    "n": 11,
    "id": "exprimer-avec-exp",
    "titre": "Passer par la base e",
    "exercices": [
     {
      "titre": "Calculer des limites",
      "code": "6gen17",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen17"
     }
    ],
    "ateliers": []
   },
   {
    "n": 12,
    "id": "parametres",
    "titre": "Retrouver des paramètres",
    "exercices": [
     {
      "titre": "Paramètres depuis des conditions graphiques",
      "code": "6gen18",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen18"
     },
     {
      "titre": "Lire une courbe logarithmique",
      "code": "6gen85",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen85"
     }
    ],
    "ateliers": [
     {
      "nom": "A, b et le piège du point en x = e",
      "tag": "parametres-graphiques-widget"
     }
    ]
   },
   {
    "n": 13,
    "id": "hyperboliques",
    "titre": "Fonctions hyperboliques",
    "exercices": [
     {
      "titre": "Sinus et cosinus hyperboliques",
      "code": "6gen19",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen19"
     }
    ],
    "ateliers": [
     {
      "nom": "Chaînette ou parabole ?",
      "tag": "chainette-widget"
     }
    ]
   },
   {
    "n": 14,
    "id": "graphique",
    "titre": "Graphique de la dérivée",
    "exercices": [
     {
      "titre": "Graphique de la fonction dérivée",
      "code": "6gen20",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen20"
     }
    ],
    "ateliers": [
     {
      "nom": "Dessiner f′ à partir de f",
      "tag": "f-et-fprime-widget"
     }
    ]
   },
   {
    "n": 15,
    "id": "etude",
    "titre": "Étude complète",
    "exercices": [
     {
      "titre": "Étudier une fonction (synthèse)",
      "code": "6gen21",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen21"
     },
     {
      "titre": "Optimiser un modèle logarithmique",
      "code": "6gen91",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/6e-6h/6gen91"
     }
    ],
    "ateliers": []
   },
   {
    "n": 16,
    "id": "problemes",
    "titre": "Échelles et demi-vie",
    "exercices": [
     {
      "titre": "Logarithmes : problèmes",
      "code": "6gen22",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/6e-6h/6gen22"
     },
     {
      "titre": "Échelles logarithmiques : rapports et sommes",
      "code": "6gen90",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/6e-6h/6gen90"
     },
     {
      "titre": "Le détective d'erreurs : logarithmes",
      "code": "6gen88",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/6e-6h/6gen88"
     },
     {
      "titre": "Linéariser des données : du tableau au modèle",
      "code": "6gen89",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/6e-6h/6gen89"
     }
    ],
    "ateliers": [
     {
      "nom": "Dater un reste organique",
      "tag": "datation-carbone14-widget"
     }
    ]
   }
  ],
  "quiz": [
   {
    "titre": "Quiz vrai/faux : réviser tout le chapitre",
    "code": "6gen66",
    "competences": [
     "Connaître"
    ],
    "href": "/entrainement/6e-6h/6gen66"
   }
  ]
 },
 "6e-6h/primitives-integrales": {
  "points": [
   {
    "n": 1,
    "id": "integrale-definie",
    "titre": "Intégrale définie",
    "exercices": [],
    "ateliers": []
   },
   {
    "n": 2,
    "id": "approximation-numerique",
    "titre": "Approcher une intégrale",
    "exercices": [],
    "ateliers": [
     {
      "nom": "Plus n grandit, plus c'est précis",
      "tag": "sommes-riemann-widget"
     }
    ]
   },
   {
    "n": 3,
    "id": "proprietes-integrale",
    "titre": "Propriétés",
    "exercices": [
     {
      "titre": "L'intégrale lue sur un graphique (aire signée)",
      "code": "6gen77",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen77"
     },
     {
      "titre": "Comparer et encadrer des intégrales",
      "code": "6gen79",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen79"
     }
    ],
    "ateliers": []
   },
   {
    "n": 4,
    "id": "notion-primitive",
    "titre": "Primitive",
    "exercices": [],
    "ateliers": [
     {
      "nom": "Fais glisser C",
      "tag": "famille-primitives-widget"
     }
    ]
   },
   {
    "n": 5,
    "id": "theoreme-fondamental",
    "titre": "Théorème fondamental",
    "exercices": [
     {
      "titre": "La fonction aire",
      "code": "6gen78",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen78"
     }
    ],
    "ateliers": [
     {
      "nom": "La fonction aire",
      "tag": "fonction-aire-widget"
     },
     {
      "nom": "Le rectangle de même aire",
      "tag": "rectangle-valeur-moyenne-widget"
     }
    ]
   },
   {
    "n": 6,
    "id": "primitives-usuelles",
    "titre": "Primitives usuelles",
    "exercices": [
     {
      "titre": "Calcul de primitives",
      "code": "6gen23",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen23"
     }
    ],
    "ateliers": []
   },
   {
    "n": 7,
    "id": "conditioninitiale",
    "titre": "Condition initiale",
    "exercices": [
     {
      "titre": "Quelle primitive ? (condition initiale)",
      "code": "6gen24",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen24"
     }
    ],
    "ateliers": [
     {
      "nom": "Choisis la bonne piste",
      "tag": "condition-initiale-widget"
     }
    ]
   },
   {
    "n": 8,
    "id": "substitution",
    "titre": "Substitution",
    "exercices": [],
    "ateliers": []
   },
   {
    "n": 9,
    "id": "changement-variable",
    "titre": "Changement de variable",
    "exercices": [],
    "ateliers": []
   },
   {
    "n": 10,
    "id": "integration-parties",
    "titre": "Par parties",
    "exercices": [],
    "ateliers": [
     {
      "nom": "Quel facteur dériver ?",
      "tag": "ipp-choix-widget"
     }
    ]
   },
   {
    "n": 11,
    "id": "fonctions-trigonometriques",
    "titre": "Fonctions trigonométriques",
    "exercices": [],
    "ateliers": []
   },
   {
    "n": 12,
    "id": "fractions-rationnelles",
    "titre": "Fractions rationnelles",
    "exercices": [],
    "ateliers": []
   },
   {
    "n": 13,
    "id": "calcul-integrale-definie",
    "titre": "Calculer une intégrale",
    "exercices": [
     {
      "titre": "Intégrales définies, paramètre et valeur moyenne",
      "code": "6gen25",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen25"
     }
    ],
    "ateliers": []
   },
   {
    "n": 14,
    "id": "aires",
    "titre": "Calcul d'aires",
    "exercices": [
     {
      "titre": "Calcul d'aires par intégrale",
      "code": "6gen26",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen26"
     },
     {
      "titre": "Aires de formes réelles",
      "code": "6gen81",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/6e-6h/6gen81"
     }
    ],
    "ateliers": [
     {
      "nom": "Intégrale ou aire ?",
      "tag": "aire-signee-widget"
     }
    ]
   },
   {
    "n": 15,
    "id": "volumes",
    "titre": "Volumes de révolution",
    "exercices": [
     {
      "titre": "Volumes de révolution",
      "code": "6gen27",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen27"
     },
     {
      "titre": "Contenance d'objets de révolution",
      "code": "6gen83",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/6e-6h/6gen83"
     }
    ],
    "ateliers": [
     {
      "nom": "Fais tourner la région",
      "tag": "solide-revolution-widget"
     }
    ]
   },
   {
    "n": 16,
    "id": "longueurarc",
    "titre": "Longueur d'un arc",
    "exercices": [
     {
      "titre": "Longueur d'un arc de courbe",
      "code": "6gen28",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen28"
     }
    ],
    "ateliers": [
     {
      "nom": "Mesurer une courbe avec des segments",
      "tag": "longueur-polygonale-widget"
     }
    ]
   },
   {
    "n": 17,
    "id": "problemes",
    "titre": "Problèmes en contexte",
    "exercices": [
     {
      "titre": "Intégrales et primitives : problèmes",
      "code": "6gen29",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/6e-6h/6gen29"
     },
     {
      "titre": "Le détective d'erreurs : intégrales et primitives",
      "code": "6gen84",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/6e-6h/6gen84"
     },
     {
      "titre": "Inégalités de revenus : courbe de Lorenz et coefficient de Gini",
      "code": "6gen82",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/6e-6h/6gen82"
     },
     {
      "titre": "Accumuler une grandeur : débits, puissances, consommations",
      "code": "6gen80",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/6e-6h/6gen80"
     }
    ],
    "ateliers": [
     {
      "nom": "Déplacement ou distance ?",
      "tag": "distance-deplacement-widget"
     }
    ]
   }
  ],
  "quiz": [
   {
    "titre": "Quiz vrai/faux : réviser tout le chapitre",
    "code": "6gen67",
    "competences": [
     "Connaître"
    ],
    "href": "/entrainement/6e-6h/6gen67"
   }
  ]
 },
 "6e-6h/nombres-complexes": {
  "points": [
   {
    "n": 1,
    "id": "ensemble-c",
    "titre": "L'ensemble ℂ",
    "exercices": [],
    "ateliers": []
   },
   {
    "n": 2,
    "id": "plan-gauss",
    "titre": "Le plan de Gauss",
    "exercices": [],
    "ateliers": []
   },
   {
    "n": 3,
    "id": "addition",
    "titre": "Addition",
    "exercices": [],
    "ateliers": [
     {
      "nom": "Les opérations, vues dans le plan",
      "tag": "operations-plan-complexe-widget"
     }
    ]
   },
   {
    "n": 4,
    "id": "multiplication",
    "titre": "Multiplication",
    "exercices": [],
    "ateliers": []
   },
   {
    "n": 5,
    "id": "inverse-quotient",
    "titre": "Inverse et quotient",
    "exercices": [
     {
      "titre": "Opérations de base et puissances de i",
      "code": "6gen34",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen34"
     }
    ],
    "ateliers": []
   },
   {
    "n": 6,
    "id": "racines-carrees",
    "titre": "Racines carrées",
    "exercices": [
     {
      "titre": "Affixes et racines carrées",
      "code": "6gen35",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen35"
     }
    ],
    "ateliers": [
     {
      "nom": "La racine carrée, vue dans le plan",
      "tag": "racine-carree-complexe-widget"
     }
    ]
   },
   {
    "n": 7,
    "id": "equationscomplexes",
    "titre": "Équations dans ℂ",
    "exercices": [
     {
      "titre": "Équations dans ℂ",
      "code": "6gen36",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen36"
     }
    ],
    "ateliers": [
     {
      "nom": "Les racines qui se rencontrent",
      "tag": "racines-qui-se-rencontrent-widget"
     }
    ]
   },
   {
    "n": 8,
    "id": "module-argument",
    "titre": "Module et argument",
    "exercices": [],
    "ateliers": []
   },
   {
    "n": 9,
    "id": "forme-exponentielle",
    "titre": "Forme exponentielle",
    "exercices": [],
    "ateliers": [
     {
      "nom": "Eⁱᶿ, le point qui tourne",
      "tag": "euler-cercle-widget"
     }
    ]
   },
   {
    "n": 10,
    "id": "proprietes-trigo",
    "titre": "Produit et quotient",
    "exercices": [
     {
      "titre": "Forme trigonométrique, module et argument",
      "code": "6gen37",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen37"
     },
     {
      "titre": "Valeurs exactes par deux écritures d'un même complexe",
      "code": "6gen94",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/6e-6h/6gen94"
     }
    ],
    "ateliers": [
     {
      "nom": "Modules et arguments",
      "tag": "produit-modules-arguments-widget"
     }
    ]
   },
   {
    "n": 11,
    "id": "formulemoivre",
    "titre": "Formule de Moivre",
    "exercices": [
     {
      "titre": "Formule de Moivre",
      "code": "6gen38",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen38"
     },
     {
      "titre": "Linéariser avec les formules d'Euler",
      "code": "6gen93",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen93"
     }
    ],
    "ateliers": [
     {
      "nom": "La spirale des puissances",
      "tag": "spirale-puissances-widget"
     }
    ]
   },
   {
    "n": 12,
    "id": "racinesniemes",
    "titre": "Racines n-ièmes",
    "exercices": [
     {
      "titre": "Racines n-ièmes d'un nombre complexe",
      "code": "6gen39",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen39"
     },
     {
      "titre": "Polygones réguliers et racines n-ièmes",
      "code": "6gen97",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/6e-6h/6gen97"
     }
    ],
    "ateliers": [
     {
      "nom": "N racines, un polygone régulier",
      "tag": "racines-niemes-widget"
     }
    ]
   },
   {
    "n": 13,
    "id": "transformationsplan",
    "titre": "Transformations du plan",
    "exercices": [
     {
      "titre": "Transformations du plan via les nombres complexes",
      "code": "6gen40",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen40"
     },
     {
      "titre": "Lire et placer dans le plan complexe",
      "code": "6gen95",
      "competences": [
       "Connaître"
      ],
      "href": "/entrainement/6e-6h/6gen95"
     }
    ],
    "ateliers": [
     {
      "nom": "Classer et composer z′ = az + b",
      "tag": "transformation-az-b-widget"
     }
    ]
   },
   {
    "n": 14,
    "id": "trianglescomplexes",
    "titre": "Triangles et affixes",
    "exercices": [
     {
      "titre": "Propriétés géométriques de triangles",
      "code": "6gen41",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen41"
     }
    ],
    "ateliers": [
     {
      "nom": "Le triangle et son rapport d'affixes",
      "tag": "triangle-rapport-affixes-widget"
     }
    ]
   },
   {
    "n": 15,
    "id": "problemesavances",
    "titre": "Problèmes avancés",
    "exercices": [
     {
      "titre": "Nombres complexes — problèmes avancés",
      "code": "6gen42",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/6e-6h/6gen42"
     },
     {
      "titre": "Électricité : impédances complexes",
      "code": "6gen96",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/6e-6h/6gen96"
     },
     {
      "titre": "Régions du plan complexe",
      "code": "6gen98",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen98"
     },
     {
      "titre": "Détective d'erreurs : nombres complexes",
      "code": "6gen99",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/6e-6h/6gen99"
     }
    ],
    "ateliers": [
     {
      "nom": "Lieux géométriques",
      "tag": "lieux-complexes-widget"
     }
    ]
   }
  ],
  "quiz": [
   {
    "titre": "Quiz de révision — vrai ou faux sur tout le chapitre",
    "code": "6gen68",
    "competences": [
     "Connaître"
    ],
    "href": "/entrainement/6e-6h/6gen68"
   }
  ]
 },
 "6e-6h/probabilites": {
  "points": [
   {
    "n": 1,
    "id": "experience-aleatoire",
    "titre": "Expérience et événements",
    "exercices": [],
    "ateliers": []
   },
   {
    "n": 2,
    "id": "operations-evenements",
    "titre": "Ou, et, incompatibles",
    "exercices": [],
    "ateliers": []
   },
   {
    "n": 3,
    "id": "frequence-probabilite",
    "titre": "Fréquence et probabilité",
    "exercices": [
     {
      "titre": "Fréquence et probabilité",
      "code": "6gen75",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen75"
     }
    ],
    "ateliers": [
     {
      "nom": "La fréquence se stabilise",
      "tag": "stabilisation-frequences-widget"
     }
    ]
   },
   {
    "n": 4,
    "id": "proprietes",
    "titre": "Propriétés",
    "exercices": [],
    "ateliers": []
   },
   {
    "n": 5,
    "id": "equiprobabilite",
    "titre": "Équiprobabilité",
    "exercices": [
     {
      "titre": "Probabilités géométriques",
      "code": "6gen162",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen162"
     }
    ],
    "ateliers": []
   },
   {
    "n": 6,
    "id": "arbre-pondere",
    "titre": "Arbres et tirages",
    "exercices": [
     {
      "titre": "Tirages, arbres et dénombrement",
      "code": "6gen31",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen31"
     }
    ],
    "ateliers": [
     {
      "nom": "L'arbre des tirages",
      "tag": "arbre-tirages-widget"
     }
    ]
   },
   {
    "n": 7,
    "id": "venn-tableau",
    "titre": "Venn, grille, tableau",
    "exercices": [
     {
      "titre": "Probabilités et ensembles",
      "code": "6gen30",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen30"
     }
    ],
    "ateliers": [
     {
      "nom": "La grille des 36 issues",
      "tag": "deux-des-widget"
     },
     {
      "nom": "Les deux pièges du tableau",
      "tag": "venn-double-entree-widget"
     }
    ]
   },
   {
    "n": 8,
    "id": "denombrement",
    "titre": "Permutations et dérangements",
    "exercices": [],
    "ateliers": [
     {
      "nom": "Lettres et enveloppes",
      "tag": "derangements-widget"
     }
    ]
   },
   {
    "n": 9,
    "id": "probabilite-conditionnelle",
    "titre": "Probabilité conditionnelle",
    "exercices": [
     {
      "titre": "Arbre, tableau, effectifs",
      "code": "6gen74",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen74"
     }
    ],
    "ateliers": []
   },
   {
    "n": 10,
    "id": "independance",
    "titre": "Indépendance",
    "exercices": [
     {
      "titre": "Indépendants ou incompatibles ?",
      "code": "6gen160",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen160"
     }
    ],
    "ateliers": []
   },
   {
    "n": 11,
    "id": "probabilites-totales-bayes",
    "titre": "Probabilités totales et Bayes",
    "exercices": [
     {
      "titre": "Indépendance, conditionnement et Bayes",
      "code": "6gen32",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen32"
     }
    ],
    "ateliers": [
     {
      "nom": "Le piège central de Bayes",
      "tag": "bayes-test-medical-widget"
     }
    ]
   },
   {
    "n": 12,
    "id": "probabilitesproblemes",
    "titre": "Épreuves répétées et problèmes",
    "exercices": [
     {
      "titre": "Probabilités — problèmes",
      "code": "6gen33",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/6e-6h/6gen33"
     },
     {
      "titre": "Quand l'intuition se trompe",
      "code": "6gen76",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/6e-6h/6gen76"
     },
     {
      "titre": "Détective d'erreurs : probabilités",
      "code": "6gen163",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/6e-6h/6gen163"
     },
     {
      "titre": "Quel jeu choisir ?",
      "code": "6gen161",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/6e-6h/6gen161"
     }
    ],
    "ateliers": [
     {
      "nom": "Positions et complément",
      "tag": "binomiale-positions-widget"
     },
     {
      "nom": "Le paradoxe des anniversaires",
      "tag": "anniversaires-widget"
     },
     {
      "nom": "La fiabilité d'un montage",
      "tag": "fiabilite-montage-widget"
     },
     {
      "nom": "Le jeu de Monty Hall",
      "tag": "monty-hall-widget"
     }
    ]
   }
  ],
  "quiz": [
   {
    "titre": "Les probabilités — quiz vrai/faux",
    "code": "6gen69",
    "competences": [
     "Connaître"
    ],
    "href": "/entrainement/6e-6h/6gen69"
   }
  ]
 },
 "6e-6h/analyse-combinatoire": {
  "points": [
   {
    "n": 1,
    "id": "denombrer-groupements",
    "titre": "Dénombrer, groupements",
    "exercices": [
     {
      "titre": "Dénombrement fondamental et arrangements",
      "code": "6gen43",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen43"
     }
    ],
    "ateliers": []
   },
   {
    "n": 2,
    "id": "arrangements-simples",
    "titre": "Arrangements simples",
    "exercices": [],
    "ateliers": []
   },
   {
    "n": 3,
    "id": "arrangements-repetition",
    "titre": "Arrangements avec répétitions",
    "exercices": [],
    "ateliers": []
   },
   {
    "n": 4,
    "id": "permutations-simples",
    "titre": "Permutations simples",
    "exercices": [],
    "ateliers": [
     {
      "nom": "Table ronde et collier",
      "tag": "table-ronde-collier-widget"
     }
    ]
   },
   {
    "n": 5,
    "id": "permutations-repetition",
    "titre": "Permutations avec répétitions",
    "exercices": [
     {
      "titre": "Anagrammes et contraintes",
      "code": "6gen103",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen103"
     }
    ],
    "ateliers": [
     {
      "nom": "Anagrammes",
      "tag": "anagrammes-fusion-widget"
     }
    ]
   },
   {
    "n": 6,
    "id": "combinaisons-simples",
    "titre": "Combinaisons simples",
    "exercices": [
     {
      "titre": "Factorielles et équations combinatoires",
      "code": "6gen101",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen101"
     }
    ],
    "ateliers": []
   },
   {
    "n": 7,
    "id": "combinaisons-repetition",
    "titre": "Combinaisons avec répétitions",
    "exercices": [
     {
      "titre": "Étoiles et barres",
      "code": "6gen104",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen104"
     }
    ],
    "ateliers": [
     {
      "nom": "Étoiles et barres",
      "tag": "etoiles-barres-widget"
     }
    ]
   },
   {
    "n": 8,
    "id": "choisir-groupement",
    "titre": "Reconnaître le groupement",
    "exercices": [
     {
      "titre": "Quelle formule ? Reconnaître le groupement",
      "code": "6gen100",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen100"
     }
    ],
    "ateliers": [
     {
      "nom": "Ordre et répétition",
      "tag": "ordre-repetition-widget"
     }
    ]
   },
   {
    "n": 9,
    "id": "denombrements-combines",
    "titre": "Dénombrements combinés",
    "exercices": [
     {
      "titre": "Dénombrement combiné et sélections contraintes",
      "code": "6gen44",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen44"
     },
     {
      "titre": "Au moins un : le complément",
      "code": "6gen105",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/6e-6h/6gen105"
     }
    ],
    "ateliers": []
   },
   {
    "n": 10,
    "id": "triangle-de-pascal",
    "titre": "Triangle de Pascal",
    "exercices": [
     {
      "titre": "Triangle de Pascal et propriétés",
      "code": "6gen102",
      "competences": [
       "Connaître"
      ],
      "href": "/entrainement/6e-6h/6gen102"
     }
    ],
    "ateliers": [
     {
      "nom": "Le triangle de Pascal vivant",
      "tag": "pascal-vivant-widget"
     }
    ]
   },
   {
    "n": 11,
    "id": "binome-newton",
    "titre": "Binôme de Newton",
    "exercices": [
     {
      "titre": "Binôme de Newton",
      "code": "6gen45",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen45"
     },
     {
      "titre": "Terme indépendant",
      "code": "6gen107",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen107"
     }
    ],
    "ateliers": [
     {
      "nom": "Les 2ⁿ mots de (a + b)ⁿ",
      "tag": "mots-binome-widget"
     },
     {
      "nom": "(1 + ε)ⁿ ≈ 1 + nε",
      "tag": "approximation-binome-widget"
     }
    ]
   },
   {
    "n": 12,
    "id": "denombrementproblemes",
    "titre": "Problèmes de dénombrement",
    "exercices": [
     {
      "titre": "Dénombrement combinatoire pur — problèmes",
      "code": "6gen46",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/6e-6h/6gen46"
     },
     {
      "titre": "Chemins dans un quadrillage",
      "code": "6gen106",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/6e-6h/6gen106"
     }
    ],
    "ateliers": [
     {
      "nom": "Mains de poker",
      "tag": "mains-poker-widget"
     }
    ]
   },
   {
    "n": 13,
    "id": "probabilitehypergeometrique",
    "titre": "Tirages sans remise",
    "exercices": [
     {
      "titre": "Probabilité hypergéométrique",
      "code": "6gen47",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen47"
     }
    ],
    "ateliers": [
     {
      "nom": "Avec ou sans remise ?",
      "tag": "hypergeometrique-binomiale-widget"
     }
    ]
   },
   {
    "n": 14,
    "id": "binomialesequence",
    "titre": "Loi binomiale",
    "exercices": [
     {
      "titre": "Probabilité binomiale et séquence exacte",
      "code": "6gen48",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen48"
     },
     {
      "titre": "Avec ou sans remise ? Choisir le modèle",
      "code": "6gen108",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/6e-6h/6gen108"
     },
     {
      "titre": "Détective d'erreurs : analyse combinatoire",
      "code": "6gen109",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/6e-6h/6gen109"
     }
    ],
    "ateliers": []
   }
  ],
  "quiz": [
   {
    "titre": "Analyse combinatoire — quiz vrai/faux",
    "code": "6gen70",
    "competences": [
     "Connaître"
    ],
    "href": "/entrainement/6e-6h/6gen70"
   }
  ]
 },
 "6e-6h/variables-aleatoires": {
  "points": [
   {
    "n": 1,
    "id": "loi-et-repartition",
    "titre": "Loi et répartition",
    "exercices": [],
    "ateliers": []
   },
   {
    "n": 2,
    "id": "esperance-ecart-type",
    "titre": "Espérance et variance",
    "exercices": [
     {
      "titre": "Variables aléatoires discrètes et espérance",
      "code": "6gen49",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen49"
     },
     {
      "titre": "Variance et écart-type d'une loi discrète",
      "code": "6gen110",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen110"
     },
     {
      "titre": "Transformation affine Y = aX + b",
      "code": "6gen111",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen111"
     }
    ],
    "ateliers": [
     {
      "nom": "La balance de l’espérance",
      "tag": "balance-esperance-widget"
     },
     {
      "nom": "Simulateur de jeu",
      "tag": "simulateur-jeu-esperance-widget"
     }
    ]
   },
   {
    "n": 3,
    "id": "uniforme-discrete",
    "titre": "Loi uniforme discrète",
    "exercices": [],
    "ateliers": []
   },
   {
    "n": 4,
    "id": "bernoulli-binomiale",
    "titre": "Loi binomiale",
    "exercices": [
     {
      "titre": "Loi binomiale",
      "code": "6gen50",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen50"
     }
    ],
    "ateliers": [
     {
      "nom": "La fréquence se stabilise",
      "tag": "stabilisation-frequences-widget"
     },
     {
      "nom": "La loi binomiale complète",
      "tag": "binomiale-positions-widget"
     }
    ]
   },
   {
    "n": 5,
    "id": "variablecontinue",
    "titre": "Densité de probabilité",
    "exercices": [
     {
      "titre": "Fonction de répartition",
      "code": "6gen112",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen112"
     },
     {
      "titre": "Densité de probabilité",
      "code": "6gen113",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen113"
     }
    ],
    "ateliers": [
     {
      "nom": "Densité et fonction de répartition",
      "tag": "densite-repartition-widget"
     },
     {
      "nom": "La fonction aire (rappel)",
      "tag": "fonction-aire-widget"
     },
     {
      "nom": "La valeur moyenne d’une fonction (rappel)",
      "tag": "rectangle-valeur-moyenne-widget"
     }
    ]
   },
   {
    "n": 6,
    "id": "discreteoucontinue",
    "titre": "Discrète ou continue",
    "exercices": [
     {
      "titre": "Discrète ou continue ?",
      "code": "6gen114",
      "competences": [
       "Connaître"
      ],
      "href": "/entrainement/6e-6h/6gen114"
     }
    ],
    "ateliers": []
   },
   {
    "n": 7,
    "id": "loiuniformecontinue",
    "titre": "Loi uniforme continue",
    "exercices": [
     {
      "titre": "Loi uniforme continue",
      "code": "6gen115",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen115"
     }
    ],
    "ateliers": []
   },
   {
    "n": 8,
    "id": "courbe-de-gauss",
    "titre": "Courbe de Gauss",
    "exercices": [
     {
      "titre": "Courbe de Gauss : aires et règle empirique",
      "code": "6gen117",
      "competences": [
       "Connaître"
      ],
      "href": "/entrainement/6e-6h/6gen117"
     }
    ],
    "ateliers": [
     {
      "nom": "La règle empirique",
      "tag": "regle-empirique-widget"
     },
     {
      "nom": "Règle empirique et garantie de Tchebychev",
      "tag": "tchebychev-garantie-widget"
     }
    ]
   },
   {
    "n": 9,
    "id": "calculer-avec-phi",
    "titre": "Calculer avec Φ",
    "exercices": [
     {
      "titre": "Loi normale",
      "code": "6gen51",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen51"
     },
     {
      "titre": "Lire la table de Φ",
      "code": "6gen116",
      "competences": [
       "Connaître"
      ],
      "href": "/entrainement/6e-6h/6gen116"
     },
     {
      "titre": "Loi normale : retrouver μ ou σ",
      "code": "6gen120",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/6e-6h/6gen120"
     }
    ],
    "ateliers": [
     {
      "nom": "Deux échelles, x et z",
      "tag": "deux-echelles-standardisation-widget"
     },
     {
      "nom": "La table de Φ",
      "tag": "table-phi-widget"
     }
    ]
   },
   {
    "n": 10,
    "id": "tester-normalite",
    "titre": "Vérifier la normalité",
    "exercices": [],
    "ateliers": []
   },
   {
    "n": 11,
    "id": "binomiale-vers-normale",
    "titre": "Binomiale vers normale",
    "exercices": [
     {
      "titre": "Approximation normale avec correction de continuité",
      "code": "6gen118",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen118"
     }
    ],
    "ateliers": [
     {
      "nom": "De la binomiale à la normale",
      "tag": "binomiale-vers-normale-widget"
     }
    ]
   },
   {
    "n": 12,
    "id": "epreuves-composees-bayes",
    "titre": "Composées et Bayes",
    "exercices": [
     {
      "titre": "Extensions binomiale, normale et Bayes",
      "code": "6gen52",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/6e-6h/6gen52"
     }
    ],
    "ateliers": [
     {
      "nom": "Bayes à deux catégories (rappel)",
      "tag": "bayes-test-medical-widget"
     },
     {
      "nom": "Bayes à 3 catégories",
      "tag": "bayes-trois-categories-widget"
     }
    ]
   },
   {
    "n": 13,
    "id": "loipoisson",
    "titre": "Loi de Poisson et choix du modèle",
    "exercices": [
     {
      "titre": "Loi de Poisson",
      "code": "6gen53",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen53"
     },
     {
      "titre": "Poisson : λ inconnu, valeur la plus probable, seuil d'alerte",
      "code": "6gen121",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/6e-6h/6gen121"
     },
     {
      "titre": "Choisir le modèle",
      "code": "6gen119",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/6e-6h/6gen119"
     },
     {
      "titre": "Détective d'erreurs : variables aléatoires",
      "code": "6gen122",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/6e-6h/6gen122"
     }
    ],
    "ateliers": [
     {
      "nom": "Poisson ou binomiale ?",
      "tag": "poisson-ou-binomiale-widget"
     }
    ]
   }
  ],
  "quiz": [
   {
    "titre": "Variables aléatoires et lois de probabilités — quiz vrai/faux",
    "code": "6gen71",
    "competences": [
     "Connaître"
    ],
    "href": "/entrainement/6e-6h/6gen71"
   }
  ]
 },
 "6e-6h/lieux-geometriques": {
  "points": [
   {
    "n": 1,
    "id": "choisir-repere",
    "titre": "Choisir un repère",
    "exercices": [],
    "ateliers": [
     {
      "nom": "Repère orthonormé ou affine ?",
      "tag": "repere-affine-widget"
     }
    ]
   },
   {
    "n": 2,
    "id": "caracteriser-droite",
    "titre": "La droite (rappels)",
    "exercices": [],
    "ateliers": [
     {
      "nom": "Parallèles, perpendiculaires ou sécantes ?",
      "tag": "relations-droites-widget"
     }
    ]
   },
   {
    "n": 3,
    "id": "problemes-droite",
    "titre": "Problèmes sur les droites",
    "exercices": [],
    "ateliers": [
     {
      "nom": "La plus courte distance",
      "tag": "distance-droite-widget"
     }
    ]
   },
   {
    "n": 4,
    "id": "triangle-coordonnees",
    "titre": "Points remarquables",
    "exercices": [
     {
      "titre": "Constructions analytiques dans le triangle",
      "code": "6gen54",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen54"
     },
     {
      "titre": "Points remarquables et droite d'Euler",
      "code": "6gen124",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen124"
     }
    ],
    "ateliers": [
     {
      "nom": "Les points remarquables du triangle",
      "tag": "points-remarquables-widget"
     },
     {
      "nom": "L’aire variable",
      "tag": "aire-variable-widget"
     }
    ]
   },
   {
    "n": 5,
    "id": "equation-cercle",
    "titre": "Cercles",
    "exercices": [
     {
      "titre": "Cercles",
      "code": "6gen55",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen55"
     },
     {
      "titre": "Reconnaître droites, points et cercles remarquables",
      "code": "6gen125",
      "competences": [
       "Connaître"
      ],
      "href": "/entrainement/6e-6h/6gen125"
     }
    ],
    "ateliers": [
     {
      "nom": "Centre, rayon et équation",
      "tag": "cercle-equation-widget"
     },
     {
      "nom": "Le cercle par trois points",
      "tag": "triangle-deformable-widget"
     },
     {
      "nom": "Cercles de rayon r par deux points",
      "tag": "cercles-deux-points-widget"
     }
    ]
   },
   {
    "n": 6,
    "id": "tangentes-cercle",
    "titre": "Tangentes",
    "exercices": [
     {
      "titre": "Tangentes et position relative droite–cercle",
      "code": "6gen126",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen126"
     }
    ],
    "ateliers": [
     {
      "nom": "Tangentes menées par un point",
      "tag": "tangentes-point-widget"
     },
     {
      "nom": "Droite et cercle",
      "tag": "droite-cercle-widget"
     }
    ]
   },
   {
    "n": 7,
    "id": "methode-generale-demonstration",
    "titre": "Démontrer en coordonnées",
    "exercices": [
     {
      "titre": "Démontrer par la géométrie analytique",
      "code": "6gen123",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/6e-6h/6gen123"
     }
    ],
    "ateliers": []
   },
   {
    "n": 8,
    "id": "lieux-elimination",
    "titre": "Lieux directs",
    "exercices": [
     {
      "titre": "Lieux géométriques et élimination de paramètre",
      "code": "6gen56",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen56"
     },
     {
      "titre": "Traduire un lieu : réciproque et points exclus",
      "code": "6gen128",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/6e-6h/6gen128"
     },
     {
      "titre": "Quelle est la nature du lieu ?",
      "code": "6gen127",
      "competences": [
       "Connaître"
      ],
      "href": "/entrainement/6e-6h/6gen127"
     }
    ],
    "ateliers": [
     {
      "nom": "Trace le lieu",
      "tag": "trace-lieu-widget"
     }
    ]
   },
   {
    "n": 9,
    "id": "methode-generatrices",
    "titre": "Génératrices",
    "exercices": [
     {
      "titre": "Problèmes de lieux : méthode des génératrices",
      "code": "6gen57",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/6e-6h/6gen57"
     },
     {
      "titre": "Lieux en contexte : un point qui bouge",
      "code": "6gen130",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/6e-6h/6gen130"
     }
    ],
    "ateliers": [
     {
      "nom": "L’arc capable des radars",
      "tag": "arc-capable-widget"
     },
     {
      "nom": "Les génératrices en mouvement",
      "tag": "generatrices-animees-widget"
     }
    ]
   },
   {
    "n": 10,
    "id": "lieu-parametrique",
    "titre": "Lieux paramétriques",
    "exercices": [
     {
      "titre": "Courbe paramétrée : élimination et restriction",
      "code": "6gen129",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen129"
     },
     {
      "titre": "Détective d'erreurs : lieux, droites et cercles",
      "code": "6gen131",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/6e-6h/6gen131"
     }
    ],
    "ateliers": [
     {
      "nom": "Une courbe paramétrée",
      "tag": "courbe-parametree-widget"
     }
    ]
   }
  ],
  "quiz": [
   {
    "titre": "Lieux géométriques — quiz vrai/faux",
    "code": "6gen72",
    "competences": [
     "Connaître"
    ],
    "href": "/entrainement/6e-6h/6gen72"
   }
  ]
 },
 "6e-6h/coniques": {
  "points": [
   {
    "n": 1,
    "id": "caracteriser-parabole",
    "titre": "La parabole",
    "exercices": [],
    "ateliers": [
     {
      "nom": "Trace un lieu (rappel)",
      "tag": "trace-lieu-widget"
     },
     {
      "nom": "La parabole, foyer et directrice (rappel)",
      "tag": "parabole-foyer-widget"
     }
    ]
   },
   {
    "n": 2,
    "id": "caracteriser-ellipse",
    "titre": "L'ellipse",
    "exercices": [],
    "ateliers": [
     {
      "nom": "Le jardinier, somme ou différence",
      "tag": "jardinier-coniques-widget"
     },
     {
      "nom": "Un cercle aplati par les unités (rappel)",
      "tag": "repere-affine-widget"
     }
    ]
   },
   {
    "n": 3,
    "id": "caracteriser-hyperbole",
    "titre": "L'hyperbole",
    "exercices": [
     {
      "titre": "Identifier et caractériser une conique",
      "code": "6gen58",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen58"
     },
     {
      "titre": "Lire une conique sur sa figure ou son équation réduite",
      "code": "6gen132",
      "competences": [
       "Connaître"
      ],
      "href": "/entrainement/6e-6h/6gen132"
     },
     {
      "titre": "Représenter une conique",
      "code": "6gen133",
      "competences": [
       "Connaître"
      ],
      "href": "/entrainement/6e-6h/6gen133"
     },
     {
      "titre": "Hyperbole équilatère et xy = k",
      "code": "6gen137",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen137"
     }
    ],
    "ateliers": []
   },
   {
    "n": 4,
    "id": "caracteristiques-communes",
    "titre": "Excentricité et directrices",
    "exercices": [
     {
      "titre": "Équation d'une conique depuis ses caractéristiques",
      "code": "6gen59",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen59"
     },
     {
      "titre": "Équation depuis foyer, directrice et excentricité",
      "code": "6gen135",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen135"
     }
    ],
    "ateliers": [
     {
      "nom": "Le curseur d’excentricité",
      "tag": "excentricite-curseur-widget"
     },
     {
      "nom": "Section du cône et sphères de Dandelin",
      "tag": "dandelin-cone-widget"
     }
    ]
   },
   {
    "n": 5,
    "id": "reduire-equation",
    "titre": "Réduire une équation",
    "exercices": [
     {
      "titre": "Réduire par translation et donner tous les éléments",
      "code": "6gen134",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen134"
     }
    ],
    "ateliers": [
     {
      "nom": "Réduire par translation",
      "tag": "reduire-translation-widget"
     }
    ]
   },
   {
    "n": 6,
    "id": "airefocale",
    "titre": "Rayons focaux et aire",
    "exercices": [
     {
      "titre": "Aire, rayons focaux et excentricité",
      "code": "6gen60",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/6e-6h/6gen60"
     },
     {
      "titre": "Rayons focaux et triangle focal",
      "code": "6gen136",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen136"
     },
     {
      "titre": "Orbites et ellipses : Kepler",
      "code": "6gen141",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/6e-6h/6gen141"
     }
    ],
    "ateliers": [
     {
      "nom": "Le triangle focal",
      "tag": "triangle-focal-widget"
     }
    ]
   },
   {
    "n": 7,
    "id": "intersection",
    "titre": "Droite et conique",
    "exercices": [
     {
      "titre": "Intersection d'une conique et d'une droite",
      "code": "6gen61",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen61"
     }
    ],
    "ateliers": [
     {
      "nom": "Droite et conique",
      "tag": "droite-conique-widget"
     }
    ]
   },
   {
    "n": 8,
    "id": "tangente-en-un-point",
    "titre": "Tangente en un point",
    "exercices": [
     {
      "titre": "Tangente par la dérivée et forme dédoublée",
      "code": "6gen138",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen138"
     }
    ],
    "ateliers": [
     {
      "nom": "Tangente et forme dédoublée",
      "tag": "tangente-dedoublee-widget"
     }
    ]
   },
   {
    "n": 9,
    "id": "tangentes-pente-et-point",
    "titre": "Pente ou point donné",
    "exercices": [
     {
      "titre": "Tangentes à une conique",
      "code": "6gen62",
      "competences": [
       "Appliquer"
      ],
      "href": "/entrainement/6e-6h/6gen62"
     },
     {
      "titre": "Position d'une droite et d'une conique selon un paramètre",
      "code": "6gen139",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/6e-6h/6gen139"
     }
    ],
    "ateliers": []
   },
   {
    "n": 10,
    "id": "proprietes-optiques",
    "titre": "Propriétés optiques",
    "exercices": [
     {
      "titre": "Propriétés optiques des coniques",
      "code": "6gen63",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/6e-6h/6gen63"
     },
     {
      "titre": "Miroirs en contexte",
      "code": "6gen140",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/6e-6h/6gen140"
     },
     {
      "titre": "Hyperbole de navigation : LORAN",
      "code": "6gen142",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/6e-6h/6gen142"
     },
     {
      "titre": "Détective d'erreurs : coniques",
      "code": "6gen143",
      "competences": [
       "Transférer"
      ],
      "href": "/entrainement/6e-6h/6gen143"
     }
    ],
    "ateliers": [
     {
      "nom": "Trois miroirs",
      "tag": "trois-miroirs-widget"
     },
     {
      "nom": "Le LORAN",
      "tag": "loran-widget"
     }
    ]
   }
  ],
  "quiz": [
   {
    "titre": "Les coniques — quiz vrai/faux",
    "code": "6gen73",
    "competences": [
     "Connaître"
    ],
    "href": "/entrainement/6e-6h/6gen73"
   }
  ]
 }
}
