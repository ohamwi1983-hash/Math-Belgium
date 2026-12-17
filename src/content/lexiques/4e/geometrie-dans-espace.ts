import type { MotDuCours } from '../../types'

/**
 * « Mots du cours » du chapitre 4e « Géométrie dans l'espace » (français simple, 01/12/2026). Définitions
 * SIMPLES (1 ou 2 phrases courtes), exemples tirés du chapitre quand c'est possible, `etape` = section où le
 * mot est expliqué (bouton « Revoir le point n »). Voir `.claude/rules/content-authoring.md`, « Français
 * simple et mots du cours ».
 */
export const lexiqueGeometrieDansEspace: MotDuCours[] = [
  // Point 1 : perspective cavalière
  {
    mot: 'perspective cavalière',
    formes: ['cavalière'],
    definition: 'Une façon de dessiner un solide sur une feuille. La face avant est en vraie grandeur, la profondeur part à 45° et elle est réduite de moitié.',
    exemple: 'Un cube de 4 cm : une face avant de 4 cm sur 4 cm, et des fuyantes de 2 cm.',
    etape: 'cavaliere',
  },
  {
    mot: 'perspective parallèle',
    formes: ['perspectives parallèles'],
    definition: 'Un dessin où chaque point est envoyé sur la feuille en suivant une même direction. La perspective cavalière en est une.',
    exemple: 'Trois points alignés dans la réalité restent alignés sur le dessin.',
    etape: 'cavaliere',
  },
  {
    mot: 'convention',
    formes: ['conventions'],
    definition: 'Une règle que tout le monde choisit de suivre, pour que les dessins se lisent tous de la même façon.',
    exemple: 'La convention du cours : fuyantes à 45°, réduites de moitié.',
    etape: 'cavaliere',
  },
  {
    mot: 'vraie grandeur',
    definition: 'Dessiné avec ses vraies longueurs et ses vrais angles, sans déformation.',
    exemple: 'La face avant d\'un cube se dessine en vraie grandeur : c\'est un vrai carré.',
    etape: 'cavaliere',
  },
  {
    mot: 'fuyante',
    formes: ['fuyantes', 'fuyant', 'fuyants', 'segment fuyant'],
    definition: 'Une droite ou un segment qui s\'éloigne de celui qui regarde. Sur le dessin, elle part vers l\'arrière, dans la profondeur.',
    exemple: 'En cavalière, une profondeur de 4 cm se dessine par une fuyante de 2 cm, à 45°.',
    etape: 'cavaliere',
  },
  {
    mot: 'arête',
    formes: ['arêtes'],
    definition: 'Un segment où deux faces d\'un solide se touchent.',
    exemple: 'Un cube a 12 arêtes, comme [AB] ou [CG].',
    etape: 'cavaliere',
  },
  {
    mot: 'arête cachée',
    formes: ['arêtes cachées'],
    definition: 'Une arête qu\'on ne verrait pas, car le solide la cache. Elle se trace en pointillés.',
    exemple: 'Les 3 arêtes du sommet arrière-bas-gauche d\'un cube.',
    etape: 'cavaliere',
  },
  {
    mot: 'superposable',
    formes: ['superposables'],
    definition: 'Deux figures superposables ont exactement la même forme et la même taille.',
    exemple: 'La face arrière d\'un cube est superposable à sa face avant.',
    etape: 'cavaliere',
  },
  {
    mot: 'parallélépipède',
    formes: ['parallélépipèdes'],
    definition: 'Un solide à six faces, parallèles deux à deux, comme une boîte.',
    exemple: 'Une brique, une boîte à chaussures. Le cube en est un cas particulier.',
    etape: 'cavaliere',
  },
  {
    mot: 'prisme',
    formes: ['prismes', 'prisme droit'],
    definition: 'Un solide avec deux faces parallèles et superposables, reliées par des rectangles.',
    exemple: 'Une barre de Toblerone est un prisme à base triangulaire.',
    etape: 'cavaliere',
  },
  {
    mot: 'tétraèdre',
    formes: ['tétraèdres'],
    definition: 'Un solide à quatre sommets et quatre faces triangulaires.',
    exemple: 'Le tétraèdre ABCD a pour faces ABC, ABD, ACD et BCD.',
    etape: 'cavaliere',
  },
  {
    mot: 'pyramide',
    formes: ['pyramides', 'pyramide droite'],
    definition: 'Un solide qui a une base (un polygone) et des faces triangulaires qui se rejoignent en un même sommet.',
    exemple: 'La pyramide SABC a pour base le triangle ABC et pour sommet S.',
    etape: 'cavaliere',
  },
  // Point 2 : déterminer un plan
  {
    mot: 'déterminer',
    formes: ['déterminé', 'déterminée', 'déterminent', 'détermine', 'déterminer un plan'],
    definition: 'Des données déterminent un plan quand un seul plan passe par elles. Elles le fixent d\'une seule façon.',
    exemple: 'Trois points non alignés A, B et C déterminent le plan (ABC).',
    etape: 'determiner-plan',
  },
  {
    mot: 'sécant',
    formes: ['sécante', 'sécantes', 'sécants'],
    definition: 'Qui se coupent. Deux droites sécantes ont un seul point commun ; deux plans sécants ont une droite commune.',
    exemple: 'Dans le cube, (AF) et (BE) sont sécantes.',
    etape: 'determiner-plan',
  },
  // Point 3 : deux droites
  {
    mot: 'coplanaires',
    formes: ['coplanaire'],
    definition: 'Dans un même plan.',
    exemple: '(AB) et (HG) sont coplanaires : elles sont dans le plan ABGH.',
    etape: 'deux-droites',
  },
  {
    mot: 'droites gauches',
    formes: ['gauches'],
    definition: 'Deux droites qu\'aucun plan ne contient toutes les deux. Elles ne sont ni sécantes, ni parallèles.',
    exemple: 'Dans le cube, (AB) et (CG) sont gauches.',
    etape: 'deux-droites',
  },
  {
    mot: 'percer',
    formes: ['perce', 'percent'],
    pasDans: ['percé d\'un trou'],
    definition: 'Une droite perce un plan quand elle le traverse en un seul point.',
    exemple: 'La droite (CG) perce la base (ABC) au point C.',
    etape: 'deux-droites',
  },
  // Point 4 : droite et plan
  {
    mot: 'incluse',
    formes: ['inclus', 'incluses'],
    definition: 'Une droite incluse dans un plan est tout entière dans ce plan.',
    exemple: 'La droite (EG) est incluse dans le plan (EFGH).',
    etape: 'position',
  },
  {
    mot: 'intersection',
    formes: ['intersections'],
    definition: 'Ce que deux objets ont en commun, là où ils se coupent. C\'est un point pour deux droites sécantes, une droite pour deux plans sécants.',
    exemple: 'L\'intersection de la droite (AG) et du plan (EFGH) est le point G.',
    etape: 'position',
  },
  // Point 5 : deux plans
  {
    mot: 'confondus',
    formes: ['confondues', 'confondu', 'confondue'],
    pasDans: ['Ai-je confondu'],
    definition: 'Deux plans (ou deux droites) confondus sont en fait le même plan, avec deux noms.',
    exemple: 'Les plans (ABJ) et (EFI) sont confondus : c\'est la face ABFE.',
    etape: 'deux-plans',
  },
  {
    mot: 'droite d\'intersection',
    formes: ['droites d\'intersection'],
    definition: 'La droite commune à deux plans sécants.',
    exemple: 'Les plans (ACGE) et (BDHF) ont pour droite d\'intersection (OO′).',
    etape: 'deux-plans',
  },
  {
    mot: 'par l\'absurde',
    definition: 'Raisonner par l\'absurde, c\'est supposer le contraire de ce qu\'on veut prouver. On arrive alors à une chose impossible.',
    exemple: 'Si d et d′ étaient sécantes, les plans parallèles α et α′ auraient un point commun : c\'est impossible.',
    etape: 'deux-plans',
  },
  // Point 6 : trois plans
  {
    mot: 'sécants deux à deux',
    formes: ['sécantes deux à deux'],
    definition: 'Des plans sécants deux à deux : chaque paire de plans se coupe.',
    exemple: 'Le sol et deux murs d\'une chambre sont sécants deux à deux.',
    etape: 'trois-plans',
  },
  {
    mot: 'concourantes',
    formes: ['concourante', 'concourants'],
    definition: 'Des droites concourantes passent toutes par un même point.',
    exemple: 'Le sol et deux murs se coupent suivant trois droites concourantes, au coin de la pièce.',
    etape: 'trois-plans',
  },
  // Point 7 : critères de parallélisme
  {
    mot: 'critère',
    formes: ['critères'],
    definition: 'Une règle qui suffit pour conclure.',
    exemple: 'Deux droites sécantes d\'un plan, parallèles à deux droites d\'un autre plan : les deux plans sont parallèles.',
    etape: 'parallelisme',
  },
  {
    mot: 'droite témoin',
    formes: ['droites témoins', 'témoin', 'témoins'],
    definition: 'Une droite du plan, parallèle à la droite étudiée. Elle prouve que cette droite est parallèle au plan.',
    exemple: '$(AB)$ est la droite témoin qui prouve que $(IJ)$ est parallèle au plan $(ABC)$.',
    etape: 'parallelisme',
  },
  {
    mot: 'droite des milieux',
    definition: 'Dans un triangle, la droite qui joint les milieux de deux côtés. Elle est parallèle au troisième côté.',
    exemple: 'Dans le triangle $DAB$, $I$ et $J$ sont les milieux de $[DA]$ et $[DB]$ : $(IJ) \\parallel (AB)$.',
    etape: 'parallelisme',
  },
  // Point 8 : point de percée ; point 9 : intersection de deux plans (redécoupage du 17/12/2026)
  {
    mot: 'point de percée',
    formes: ['points de percée'],
    definition: 'Le point où une droite traverse un plan.',
    exemple: 'La droite (AJ) perce le plan (EFGH) au point K, en dehors du cube.',
    etape: 'point-de-percee',
  },
  {
    mot: 'plan auxiliaire',
    formes: ['plans auxiliaires', 'auxiliaire'],
    definition: 'Un plan en plus, qui sert d\'outil. Il contient la droite et coupe le plan donné.',
    exemple: 'Pour la droite (AJ) et le plan (EFGH), la face ABFE sert de plan auxiliaire.',
    etape: 'point-de-percee',
  },
  {
    mot: 'théorème du toit',
    definition: 'Deux plans sécants contiennent deux droites parallèles. Alors leur droite d\'intersection est parallèle à ces deux droites.',
    exemple: 'Le faîtage d\'un toit est parallèle aux deux gouttières.',
    etape: 'intersection-plans',
  },
  {
    mot: 'faîtage',
    definition: 'La ligne tout en haut d\'un toit, là où les deux pans se rejoignent.',
    exemple: 'Dans la maison en perspective, le faîtage SS′ est une fuyante.',
    etape: 'intersection-plans',
  },
  // Point 10 : section plane
  {
    mot: 'section',
    formes: ['sections', 'section plane', 'sections planes', 'polygone de section'],
    definition: 'La figure obtenue quand on coupe un solide par un plan.',
    exemple: 'Un plan qui coupe le coin B d\'un cube donne une section en forme de triangle.',
    etape: 'section',
  },
  {
    mot: 'plan de coupe',
    definition: 'Le plan qui coupe le solide.',
    exemple: 'Le plan (PQR) est le plan de coupe du cube.',
    etape: 'section',
  },
  {
    mot: 'convexe',
    formes: ['convexes'],
    definition: 'Un solide ou une figure convexe n\'a pas de creux : le segment entre deux de ses points reste dedans.',
    exemple: 'Un cube, un tétraèdre, un carré sont convexes.',
    etape: 'section',
  },
  {
    mot: 'segment direct',
    definition: 'Le côté de section qu\'on trace tout de suite, quand une face a déjà ses deux points connus.',
    exemple: 'P et Q sont connus sur la face avant : on trace directement [PQ].',
    etape: 'section',
  },
  {
    mot: 'point auxiliaire',
    formes: ['points auxiliaires'],
    definition: 'Un point construit en plus, au croisement de deux droites d\'une même face. Il aide à trouver un côté de la section.',
    exemple: 'Dans le tétraèdre ABCD, le point I où se coupent (PQ) et (BC).',
    etape: 'section',
  },
  // Point 11 : fenêtre de Dürer
  {
    mot: 'perspective centrale',
    formes: ['perspective à point de fuite'],
    definition: 'Une façon de dessiner comme l\'œil voit. Les droites qui s\'éloignent semblent se rejoindre en un point de fuite.',
    exemple: 'Sur une photo, les rails d\'une voie ferrée semblent se rejoindre au loin.',
    etape: 'cavaliere',
  },
  {
    mot: 'fenêtre de Dürer',
    definition: 'Un cadre avec une vitre quadrillée. Le peintre regarde la scène à travers, d\'un seul œil, et reporte ce qu\'il voit.',
    exemple: 'Dürer l\'a décrite et dessinée en 1525.',
    etape: 'fenetre-durer',
  },
  {
    mot: 'perspectographe',
    definition: 'Un appareil qui aide à dessiner en perspective ce qu\'on voit.',
    exemple: 'La fenêtre de Dürer est un perspectographe.',
    etape: 'fenetre-durer',
  },
  {
    mot: 'monoculaire',
    definition: 'Avec un seul œil.',
    exemple: 'Le peintre ferme un œil : sa vision est monoculaire.',
    etape: 'fenetre-durer',
  },
  {
    mot: 'binoculaire',
    definition: 'Avec les deux yeux ensemble. Cette vision perçoit un peu de relief.',
    exemple: 'Tu vois normalement en vision binoculaire.',
    etape: 'fenetre-durer',
  },
  {
    mot: 'taille apparente',
    definition: 'La taille qu\'un objet semble avoir quand on le regarde.',
    exemple: 'Un bâton deux fois plus loin et deux fois plus grand a la même taille apparente.',
    etape: 'fenetre-durer',
  },
  // Point 12 : point de fuite
  {
    mot: 'point de fuite',
    formes: ['points de fuite'],
    definition: 'Le point du dessin où des fuyantes parallèles semblent se rejoindre.',
    exemple: 'Les rails d\'une voie ferrée semblent se rejoindre en un point de fuite, sur la ligne d\'horizon.',
    etape: 'point-de-fuite',
  },
  {
    mot: 'ligne d\'horizon',
    definition: 'La ligne horizontale du dessin, à la hauteur de l\'œil. Les points de fuite des droites horizontales sont sur elle.',
    exemple: 'Sur une photo, la ligne d\'horizon est à la hauteur de l\'objectif.',
    etape: 'point-de-fuite',
  },
  // Point 13 : ombres
  {
    mot: 'projection parallèle',
    definition: 'Une projection où tous les rayons sont parallèles, comme ceux du soleil.',
    exemple: 'L\'ombre d\'un piquet au soleil.',
    etape: 'ombre',
  },
  {
    mot: 'projection centrale',
    definition: 'Une projection où tous les rayons partent d\'un même point, comme ceux d\'une lampe.',
    exemple: 'L\'ombre d\'un poteau sous un lampadaire.',
    etape: 'ombre',
  },
  {
    mot: 'trace au sol',
    definition: 'Une droite tracée sur le sol, qui passe par le pied de l\'objet. L\'ombre de son sommet est sur cette droite.',
    exemple: 'Sous une lampe, la trace au sol part du pied $L_0$ de la lampe et passe par le pied du poteau.',
    etape: 'ombre',
  },
]
