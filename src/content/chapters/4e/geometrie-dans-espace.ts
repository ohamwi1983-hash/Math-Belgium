import type { ChapterContent } from '../../types'
import { lexiqueGeometrieDansEspace } from '../../lexiques/4e/geometrie-dans-espace'

export const geometrieDansEspace: ChapterContent = {
  level: '4e',
  levelSlug: '4e',
  chapterNumber: 8,
  title: "Géométrie dans l'espace",
  slug: 'geometrie-dans-espace',
  lede:
    "Un solide a trois dimensions. Une feuille de papier n'en a que deux. Il faut donc d'abord " +
    "apprendre à **dessiner** un solide, avant de raisonner dessus. Ce chapitre commence par la " +
    "perspective cavalière. C'est la règle qui te permet de dessiner un cube ou un prisme sur papier, " +
    "sans tromper l'œil. Tu apprends ensuite les mots de base de la géométrie dans l'espace. Tu vois " +
    "comment fixer un plan et situer deux droites ou deux plans. Tu vois aussi comment reconnaître " +
    "un parallélisme et construire un point de percée. Tu utilises enfin tout ça pour répondre à trois questions " +
    "concrètes. Où se trouve une droite par rapport à un plan ? Quelle forme a la section d'un solide " +
    "coupé par un plan ? Comment dessiner l'ombre d'un objet éclairé de travers ? Contrairement au " +
    "chapitre sur les droites et les cercles du plan, il n'y a ici aucune coordonnée. Tout se lit et " +
    "se justifie sur le dessin, jamais par un calcul.",

  sections: [
    {
      id: 'cavaliere',
      number: 1,
      title: 'Perspective cavalière — dessiner un solide en 3D',
      kicker: 'x à l\'horizontale, z à la verticale, y en profondeur à 45° et réduit de moitié',
      titreCourt: 'Perspective cavalière',
      partie: 'Dessiner l\'espace, positionner droites et plans',
      essentiel: [
        'Perspective cavalière : l\'axe x reste horizontal et l\'axe z vertical, en vraie grandeur. L\'axe y (la profondeur) se trace à 45° et est réduit de moitié.',
        'La face avant se dessine en vraie grandeur. Les fuyantes sont parallèles et de même longueur. Les faces qui contiennent la profondeur deviennent des parallélogrammes. Les arêtes cachées se tracent en pointillés.',
      ],
      enTroisPhrases: [
        'La perspective cavalière sert à dessiner un solide en 3D sur une feuille.',
        'La face avant est en vraie grandeur ; la profondeur se trace à 45° et est réduite de moitié.',
        'Les arêtes cachées se tracent en pointillés.',
      ],
      cartes: [
        { question: 'Comment dessine-t-on une profondeur de 4 cm ?', reponse: 'Par une fuyante à 45°, de 2 cm : la moitié de la profondeur réelle.' },
        { question: 'Quelles faces d\'un pavé gardent leur vraie forme sur le dessin ?', reponse: 'Seules les faces avant et arrière.' },
        { question: 'Comment trace-t-on une arête cachée ?', reponse: 'En pointillés.' },
        { question: 'Une longueur en profondeur se lit-elle directement sur le dessin ?', reponse: 'Non : elle paraît deux fois plus courte qu\'en réalité.' },
        { question: 'Trois points sont alignés sur un dessin en cavalière. Le sont-ils dans la réalité ?', reponse: 'Pas forcément : ce que garde la perspective parallèle se lit de la réalité vers le dessin, pas l\'inverse.' },
      ],
      blocks: [
        { kind: 'video', title: 'Perspective cavalière : dessiner un solide en 3D', youtubeId: 'mMPfyBxK9pg' },
        {
          kind: 'para',
          text:
            "Un solide a trois dimensions. Une feuille de papier n'en a que deux. La " +
            '**perspective cavalière** résout ce problème. C\'est une **convention** : une règle de ' +
            "dessin que tout le monde suit, ici pour tous les dessins du chapitre. L'axe x reste " +
            "horizontal, à l'échelle réelle. L'axe z (la hauteur) reste vertical, à l'échelle réelle. " +
            "L'axe y (la profondeur, ce qui « rentre » dans la feuille) part en biais à 45°. Mais il est " +
            '**réduit de moitié**. Sans cette réduction, un cube semblerait étiré vers l\'arrière !',
        },
        {
          kind: 'intuition',
          label: 'Pourquoi une convention, et pas juste dessiner ce qu\'on voit ?',
          text:
            'Une photo ou ton œil font déjà de la perspective tout seuls. Les objets lointains ' +
            'paraissent plus petits. Les lignes parallèles semblent se rapprocher au loin. Mais un ' +
            'dessin technique doit rester **lisible et comparable** d\'un exercice à l\'autre. Ses ' +
            'angles et ses longueurs suivent toujours la même règle. C\'est tout le rôle de la ' +
            'perspective cavalière : une convention fixée une fois pour toutes. Ce n\'est pas un effet ' +
            'qu\'on invente à chaque dessin.',
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'solidCavaliere',
            size: 'large',
            showAxes: true,
            caption:
              'le sommet arrière-bas-gauche est caché derrière le solide. Ses 3 arêtes se ' +
              'tracent en pointillés, jamais en trait plein',
          },
        },
        {
          kind: 'attention',
          label: 'Une longueur en profondeur ne se lit jamais sur le dessin',
          text:
            "À cause de la réduction de moitié, un segment porté par l'axe y paraît deux fois plus " +
            'court qu\'en réalité ! Une face qui contient la direction y (le dessus, le dessous, les ' +
            'côtés) se dessine même comme un parallélogramme. Elle n\'est jamais dessinée comme un ' +
            "rectangle. Seules les faces avant et arrière gardent leur vraie forme. C'est pourquoi aucun " +
            "exercice de ce chapitre ne te demande de mesurer une longueur à la règle sur le croquis. " +
            'Tu raisonnes toujours sur les **sommets nommés** et sur leurs liens : être dans un même ' +
            'plan, être parallèles, se couper. Tu ne raisonnes jamais sur une distance lue à l\'œil.',
        },
        {
          kind: 'atelier',
          tag: 'cavaliere-reglage-widget',
          label: 'Manipule toi-même : régler la perspective cavalière',
          caption:
            'Change l\'angle de fuite et le coefficient de réduction des fuyantes. La face avant reste ' +
            'en vraie grandeur. Les faces du dessus et des côtés deviennent des parallélogrammes. ' +
            'L\'arête fuyante [BC] n\'est dessinée qu\'à k fois sa vraie longueur. Avec k = 1, le cube ' +
            'paraît étiré vers l\'arrière. La convention du cours est 45° et 0,5.',
        },
        {
          kind: 'methode',
          label: 'Méthode — dessiner un solide en perspective cavalière',
          items: [
            'Dessine la **face avant** en vraie grandeur, avec ses vraies longueurs. Ses largeurs ' +
              'restent horizontales, ses hauteurs verticales.',
            'Depuis chaque sommet de la face avant, trace une **fuyante** : le segment qui montre la ' +
              'profondeur. Elle part à 45° de l\'horizontale, vers la droite et vers le haut. Sa longueur ' +
              'est **la moitié** de la profondeur réelle. Une profondeur de 4 cm se dessine donc avec une ' +
              'fuyante de 2 cm.',
            'Mesure cette longueur à la règle, **le long de la fuyante**. Le bout d\'une fuyante ne ' +
              'tombe jamais sur un nœud du quadrillage. Compter « un carreau en diagonale » par ' +
              'centimètre ne réduit pas de moitié. En effet, la diagonale d\'un carreau mesure environ 1,4 cm.',
            'Relie les sommets arrière. Toutes les fuyantes sont parallèles et de même longueur. La ' +
              'face arrière est superposable à la face avant : elle a exactement la même forme.',
            'Pour une pyramide droite, le pied de la hauteur est le centre de la base, au croisement ' +
              'de ses diagonales. La hauteur est verticale, donc en vraie grandeur.',
            'Trace en **pointillés** les arêtes cachées : celles qui ne sont le bord d\'aucune face que ' +
              'tu vois.',
          ],
        },
        {
          kind: 'application',
          titre: 'Comment un jeu vidéo 3D dessine un monde sur ton écran plat',
          illustrations: [
            {
              kind: 'planeSketch',
              width: 320,
              height: 200,
              lines: [
                { points: [{ x: 40, y: 100 }, { x: 280, y: 60 }], tone: 'accent', dashed: true, arrow: true },
                { points: [{ x: 140, y: 40 }, { x: 140, y: 160 }], tone: 'ink' },
              ],
              points: [
                { x: 40, y: 100, label: 'caméra virtuelle', tone: 'ink', labelDy: 18 },
                { x: 280, y: 60, label: 'sommet 3D', tone: 'accent', labelDx: -90, labelDy: -10 },
                { x: 140, y: 83.33, label: 'pixel projeté', tone: 'good', labelDx: -8, labelDy: -10 },
              ],
              freeLabels: [{ x: 140, y: 30, text: 'écran (plan de projection)', tone: 'ink' }],
              caption:
                'Le moteur trace une droite de la caméra vers chaque sommet 3D. Il calcule le pixel ' +
                "où cette droite traverse le plan de l'écran. Cette règle fixe est répétée pour tous " +
                'les sommets de tous les objets. C\'est la perspective centrale des points [[#fenetre-durer,#point-de-fuite]].',
            },
          ],
          text:
            "Un écran d'ordinateur ou de téléphone est plat. Pourtant, les jeux vidéo en 3D affichent " +
            'des mondes qui ont une vraie profondeur. C\'est exactement le problème de ce point. Le ' +
            'moteur du jeu le résout avec une **caméra virtuelle**. Pour chaque sommet d\'un objet 3D, il ' +
            'calcule où cette caméra « voit » ce sommet sur un plan de projection. Il suit des règles de ' +
            'perspective fixes (position de la caméra, angle de vue, distance de projection). Tous les rayons partent d\'un même point, l\'œil de la caméra. C\'est la ' +
            '**perspective centrale** des points [[#fenetre-durer,#point-de-fuite]], et non la cavalière, où l\'on projette ' +
            'parallèlement. Dans les deux cas, une règle fixe transforme un monde en trois dimensions en ' +
            'une image plate. Le jeu l\'applique des millions de fois par seconde, à chaque sommet de ' +
            'chaque objet 3D.',
          domaines: ['Informatique', 'Jeux vidéo'],
        },
        {
          kind: 'para',
          text:
            'Trois familles de solides reviennent dans ce chapitre. Le **parallélépipède** : six faces, ' +
            'parallèles deux à deux, comme une boîte. Le **cube** en est un cas particulier. Le ' +
            '**prisme** : deux faces parallèles et superposables, reliées par des rectangles. Le ' +
            '**tétraèdre** : quatre sommets, quatre faces triangulaires. Chaque solide est toujours ' +
            'dessiné de la même façon. Seuls les éléments qu\'on choisit dessus changent d\'un exercice ' +
            'à l\'autre : un plan, une droite, des points de section.',
        },
        { kind: 'subheading', text: 'Une autre convention : la perspective centrale' },
        {
          kind: 'para',
          text:
            "La perspective cavalière n'est pas la seule façon de dessiner l'espace. Les peintres de la " +
            'Renaissance ont inventé la **perspective centrale**. Les droites qui s\'éloignent de celui qui ' +
            'regarde (les **fuyantes**) semblent se rejoindre en un **point de fuite**. C\'est comme les ' +
            'rails d\'une voie ferrée. Elle est plus proche de ce que voit l\'œil, mais plus longue à ' +
            'construire. Tu la découvres aux points [[#fenetre-durer,#point-de-fuite]]. Tous les autres dessins du chapitre restent ' +
            'en cavalière. La cavalière garde le parallélisme de **toutes** les droites. La perspective ' +
            'centrale ne le garde que pour les droites parallèles à la vitre, comme les verticales.',
        },
        {
          kind: 'historique',
          titre: 'Un seul homme a donné son nom à toute cette discipline',
          text:
            'Représenter un solide en trois dimensions sur une feuille plane, c\'est ce que fait la ' +
            'perspective cavalière de ce point. C\'est aussi le sujet d\'une branche entière des ' +
            'mathématiques : la **géométrie descriptive**. Elle est fondée en 1795 par le Français ' +
            '**Gaspard Monge**. Avant lui, les techniques de dessin (plans d\'architecte, dessins ' +
            'd\'ingénieur, perspectives de peintre) étaient des savoir-faire appris par la pratique. ' +
            'Elles passaient d\'atelier en atelier, sans théorie commune. Monge les réunit en un système ' +
            'précis, qui repose sur deux projections perpendiculaires d\'un même objet. Ce système aide ' +
            'tant à construire des fortifications qu\'il reste secret pendant des années. C\'est à ' +
            'l\'École du génie de Mézières que Monge l\'enseigne. Le système n\'est enseigné publiquement ' +
            'qu\'en 1795. Monge devient l\'un des fondateurs de l\'École polytechnique. La géométrie ' +
            'descriptive y reste enseignée pendant près de deux siècles.',
          image: {
            src: '/images/historique/monge.jpg',
            alt: 'Portrait de Gaspard Monge',
            caption: 'Gaspard Monge (1746–1818), fondateur de la géométrie descriptive.',
          },
        },
        {
          kind: 'entrainement',
          title: 'Dessiner en perspective cavalière',
          generatorId: 'gen104',
          description: [
            'Termine sur un quadrillage le dessin d\'un pavé, d\'un prisme droit ou d\'une pyramide dont ' +
              'tu connais les vraies dimensions. Place les sommets arrière au bout de fuyantes à 45° ' +
              'réduites de moitié (ou le sommet de la pyramide). Trace ensuite les arêtes cachées en ' +
              'pointillés.',
          ],
          chantier: '4e',
          whereLabel: '4e → « 104. Dessiner en perspective cavalière »',
        },
        {
          kind: 'entrainement',
          title: 'Lire un solide en perspective : vocabulaire et positions',
          generatorId: 'gen133',
          description: [
            'Sur un cube, un pavé, un prisme ou un tétraèdre dessiné en perspective cavalière, lis le ' +
              'dessin d\'un coup d\'œil. Repère les faces en vraie grandeur ou déformées, les arêtes ' +
              'cachées, la vraie longueur d\'une fuyante. Trouve les points nommés d\'un plan, et les ' +
              'paires de droites sécantes, parallèles ou gauches.',
          ],
          chantier: '4e',
          whereLabel: '4e → « 133. Lire un solide en perspective : vocabulaire et positions »',
        },
        {
          kind: 'para',
          text:
            'La perspective cavalière est une **perspective parallèle**. Chaque point du solide est envoyé ' +
            'sur la feuille en suivant une même direction, la même pour tous les points. C\'est une projection ' +
            'parallèle, comme l\'ombre d\'un objet au soleil (point [[#ombre]]). Le dessin garde certaines ' +
            'propriétés de l\'objet réel, mais pas toutes. Le tableau dit ce qui passe de la réalité au dessin.',
        },
        {
          kind: 'featureTable',
          caption: 'ce que la perspective parallèle garde, de la réalité vers le dessin',
          headers: ['Dans la réalité…', '… sur le dessin en perspective parallèle'],
          rows: [
            ['Le point $A$ est sur la droite $d$.', 'Le dessin de $A$ est sur le dessin de $d$.'],
            ['$A$, $B$ et $C$ sont alignés.', 'Leurs dessins sont alignés.'],
            ['$d_1$ et $d_2$ sont parallèles.', 'Leurs dessins sont parallèles, ou se superposent.'],
            ['$d_1$ et $d_2$ se coupent en $P$.', 'Leurs dessins se coupent au dessin de $P$, sauf s\'ils se superposent.'],
            ['$A$, $B$ et $C$ sont sur une même droite, et $AB = k \\cdot BC$.', 'Sur le dessin aussi, $AB = k \\cdot BC$ : le milieu d\'un segment reste son milieu.'],
          ],
        },
        {
          kind: 'attention',
          label: 'Le tableau se lit dans un seul sens',
          text:
            'Il va de la réalité vers le dessin, jamais dans l\'autre sens. Ce que tu vois sur le dessin n\'est ' +
            'donc pas forcément vrai dans la réalité.',
          items: [
            'Trois points alignés sur le dessin ne le sont pas forcément dans la réalité.',
            'Deux droites qui se coupent sur le dessin ne sont pas forcément sécantes : elles peuvent être gauches.',
            'Deux droites parallèles sur le dessin ne le sont pas forcément dans la réalité.',
            'Par contre, trois points non alignés sur le dessin ne sont jamais alignés dans la réalité.',
            'Les longueurs et les angles ne sont pas gardés. Seules les figures d\'un plan parallèle à la feuille, ' +
              'comme la face avant, sont dessinées en vraie grandeur.',
          ],
        },
        {
          kind: 'historique',
          titre: 'Pourquoi dit-on « cavalière » ?',
          text:
            'Le mot vient des forteresses. Un **cavalier** était une haute butte de terre, construite derrière ' +
            'les remparts et plus haute qu\'eux. Depuis le cavalier, on voyait le terrain d\'en haut et de biais, ' +
            'comme sur un dessin en perspective cavalière. Les ingénieurs militaires dessinaient ainsi leurs plans ' +
            'de forteresses : les longueurs de face y gardent leur vraie mesure. Les peintres de Chine et du Japon ' +
            'utilisaient déjà une perspective parallèle sur leurs longs rouleaux peints. Les personnages du fond ' +
            'n\'y rapetissent pas. À la Renaissance, les peintres italiens choisissent au contraire la perspective ' +
            'centrale. Entre 1452 et 1465 environ, Fra Filippo Lippi peint les murs de la cathédrale de Prato, en ' +
            'Italie. Dans sa fresque « Le Banquet d\'Hérode », le carrelage du sol file vers un point de fuite.',
        },
      ],
    },

    {
      id: 'determiner-plan',
      number: 2,
      title: 'Déterminer un plan',
      kicker: "4 façons équivalentes de fixer un plan, sans jamais en donner l'équation",
      titreCourt: 'Déterminer un plan',
      partie: 'Dessiner l\'espace, positionner droites et plans',
      essentiel: [
        'Un plan est déterminé (fixé d\'une seule façon) par l\'une de ces données. Trois points **non alignés** ; une droite et un point **hors** de cette droite ; deux droites **sécantes** ; deux droites **parallèles** distinctes.',
        'Trois points alignés ne fixent aucun plan : une infinité de plans passent par la droite qui les porte. Deux droites gauches n\'ont aucun plan commun.',
      ],
      enTroisPhrases: [
        'On cherche ce qu\'il faut pour fixer un seul plan.',
        'Trois points non alignés suffisent, ou deux droites sécantes, ou deux droites parallèles distinctes.',
        'Trois points alignés ne fixent aucun plan : une infinité de plans passent par eux.',
      ],
      cartes: [
        { question: 'Quelles sont les 4 façons de déterminer un plan ?', reponse: 'Trois points non alignés ; une droite et un point hors d\'elle ; deux droites sécantes ; deux droites parallèles distinctes.' },
        { question: 'Trois points alignés déterminent-ils un plan ?', reponse: 'Non : une infinité de plans passent par la droite qui les porte.' },
        { question: 'Comment désigne-t-on le plus souvent un plan ?', reponse: 'Par trois de ses points : « le plan (ABC) ».' },
      ],
      blocks: [
        { kind: 'video', title: 'Déterminer un plan', youtubeId: 'FIkfKl9pX_U' },
        {
          kind: 'para',
          text:
            'Une droite est fixée par un point et une direction. Un plan, lui, est fixé par l\'une de ' +
            'ces 4 données. Trois points non alignés. Une droite et un point hors d\'elle. Deux droites ' +
            '**sécantes** (qui se coupent). Deux droites parallèles distinctes. On dit que ces ' +
            'données **déterminent** le plan : elles en fixent un seul. Jamais d\'équation à trois ' +
            'inconnues dans ce chapitre !',
        },
        {
          kind: 'intuition',
          label: 'Pourquoi 3 points, et pas 2 ?',
          text:
            'Deux points suffisent à fixer une droite. Mais autour de cette seule droite, une infinité ' +
            'de plans peuvent encore tourner. C\'est comme les pages d\'un livre, qui tournent toutes ' +
            'autour de la reliure. Un troisième point bloque un seul de ces plans, à condition qu\'il ne ' +
            'soit **pas** sur la droite. Voilà pourquoi un tabouret à 3 pieds n\'est jamais bancal, quel ' +
            'que soit le sol. Un tabouret à 4 pieds, lui, peut vaciller si un seul pied est un peu plus ' +
            'court.',
        },
        {
          kind: 'illustrationGroup',
          items: [
            {
              kind: 'planeSketch',
              width: 150,
              height: 110,
              planes: [{ points: [{ x: 15, y: 95 }, { x: 115, y: 95 }, { x: 135, y: 25 }, { x: 35, y: 25 }], style: 'plan' }],
              lines: [{ points: [{ x: 45, y: 80 }, { x: 92, y: 86 }, { x: 68, y: 42 }], tone: 'accent', closed: true }],
              points: [
                { x: 45, y: 80, label: 'A', tone: 'ink', labelDx: -13, labelDy: 14 },
                { x: 92, y: 86, label: 'B', tone: 'ink', labelDx: 5, labelDy: 2 },
                { x: 68, y: 42, label: 'C', tone: 'ink', labelDx: 4, labelDy: -6 },
              ],
              caption: '3 points non alignés → plan (ABC)',
            },
            {
              kind: 'planeSketch',
              width: 150,
              height: 110,
              planes: [{ points: [{ x: 15, y: 95 }, { x: 115, y: 95 }, { x: 135, y: 25 }, { x: 35, y: 25 }], style: 'plan' }],
              lines: [{ points: [{ x: 25, y: 55 }, { x: 128, y: 65 }], tone: 'accent' }],
              points: [{ x: 75, y: 32, label: 'A', tone: 'ink', labelDx: 7, labelDy: -4 }],
              freeLabels: [{ x: 30, y: 49, text: 'd', tone: 'accent' }],
              caption: 'une droite + un point extérieur → plan (A, d)',
            },
            {
              kind: 'planeSketch',
              width: 150,
              height: 110,
              planes: [{ points: [{ x: 15, y: 95 }, { x: 115, y: 95 }, { x: 135, y: 25 }, { x: 35, y: 25 }], style: 'plan' }],
              lines: [
                { points: [{ x: 25, y: 82 }, { x: 128, y: 42 }], tone: 'accent' },
                { points: [{ x: 35, y: 42 }, { x: 118, y: 82 }], tone: 'good' },
              ],
              points: [{ x: 76, y: 62, tone: 'ink' }],
              caption: '2 droites sécantes → un plan unique',
            },
            {
              kind: 'planeSketch',
              width: 150,
              height: 110,
              planes: [{ points: [{ x: 15, y: 95 }, { x: 115, y: 95 }, { x: 135, y: 25 }, { x: 35, y: 25 }], style: 'plan' }],
              lines: [
                { points: [{ x: 25, y: 80 }, { x: 128, y: 58 }], tone: 'accent' },
                { points: [{ x: 32, y: 52 }, { x: 132, y: 30 }], tone: 'good' },
              ],
              caption: '2 droites parallèles distinctes → un plan unique',
            },
          ],
        },
        {
          kind: 'attention',
          label: 'Ce qui ne détermine pas un plan',
          text:
            'Trois points **alignés** ne fixent aucun plan : une infinité de plans passent par la ' +
            'droite qui les porte. Deux droites **gauches** non plus : aucun plan ne les contient ' +
            'toutes les deux (point [[#deux-droites]]).',
        },
        {
          kind: 'atelier',
          tag: 'livre-plans-widget',
          label: 'Manipule toi-même : le livre de plans',
          caption:
            'Une droite d, la reliure, et un plan qui tourne autour d\'elle comme une page. Ajoute un ' +
            'point hors de d : un seul plan le contient, la page s\'arrête. Un point sur d n\'arrête rien. ' +
            'En mode « Deux droites », la page s\'arrête sur le plan commun de deux droites sécantes ou ' +
            'parallèles. Avec deux droites gauches, elle ne contient jamais la seconde.',
        },
        {
          kind: 'rappel',
          label: 'À retenir',
          items: [
            "Comme dans le plan, une droite de l'espace reste déterminée par 2 points distincts. " +
              'Un plan se désigne le plus souvent par 3 de ses points : « le plan (ABC) ». Plus ' +
              'rarement, on le désigne par une lettre grecque (α, β, π…). Tout théorème de géométrie ' +
              'plane que tu connais reste vrai à l\'intérieur d\'un plan de l\'espace. En effet, un plan ' +
              'de l\'espace n\'est qu\'une copie du plan habituel, posée quelque part en 3D.',
          ],
        },
        {
          kind: 'entrainement',
          title: 'Ces données déterminent-elles un plan ?',
          generatorId: 'gen100',
          description: [
            'Sur un solide en perspective cavalière, décide si des données déterminent un plan. Ce sont ' +
              'trois points, une droite et un point, ou deux droites. Nomme ensuite ce plan, ou explique ' +
              'pourquoi il n\'existe pas ou n\'est pas unique.',
          ],
          chantier: '4e',
          whereLabel: '4e → « 100. Positions de deux droites et plan déterminé »',
        },
        {
          kind: 'entrainement',
          title: 'Points d\'un plan sur un solide',
          generatorId: 'gen133',
          description: [
            'Variante « Points d\'un plan » : un plan est nommé par trois points d\'un solide en ' +
              'perspective cavalière. Coche tous les autres points nommés qui sont dans ce plan : un ' +
              'sommet sur une parallèle, un milieu d\'arête… Ne te laisse pas tromper par le dessin.',
          ],
          chantier: '4e',
          whereLabel: '4e → « 133. Lire un solide en perspective : vocabulaire et positions »',
        },
        {
          kind: 'application',
          titre: 'Retrouver une couche de roche avec trois forages',
          domaines: ['Géologie', 'Mines et forages'],
          text:
            'Sous nos pieds, les roches forment des couches. ' +
            'Sur une petite zone, une couche est presque plate, mais souvent penchée : ' +
            'on la voit comme un morceau de plan. ' +
            'Pour la trouver, les géologues creusent des forages, des trous étroits et verticaux. ' +
            'Un forage indique la profondeur où il touche la couche : cela donne un point de la couche. ' +
            'Deux forages ne suffisent pas. Une infinité de plans passent par deux points. ' +
            'Avec trois forages qui ne sont pas alignés, on a trois points non alignés. ' +
            'Ils fixent un seul plan, comme dans ce point. ' +
            'Les géologues en déduisent de quel côté la couche descend, et de combien. ' +
            'Ils prévoient ensuite à quelle profondeur un quatrième forage la touchera. ' +
            'On appelle cela le **problème des trois points**.',
        },
        {
          kind: 'intuition',
          label: 'Et si les trois pieds n\'ont pas la même longueur ?',
          text:
            'Le tabouret ne boite pas pour autant : il penche. Les bouts des trois pieds sont trois points non ' +
            'alignés. Ils se posent toujours tous les trois sur un sol plat, et seule l\'assise est inclinée. Pour ' +
            'poser une planche sur des piquets, c\'est pareil. Sur deux piquets, la planche peut encore tourner. ' +
            'Trois piquets non alignés la tiennent. Avec quatre piquets mal réglés, l\'un d\'eux ne touche pas la ' +
            'planche.',
        },
        {
          kind: 'rappel',
          label: 'Dessiner un plan, une droite',
          items: [
            'Sur un dessin, on montre un plan par un **parallélogramme**. C\'est seulement un morceau du plan, vu ' +
              'en perspective : le vrai plan est infini.',
            'Une droite se dessine par un trait, mais elle continue elle aussi au-delà du trait.',
            'Deux points fixent une droite. Ils ne fixent ni un plan, ni un cercle : une infinité de cercles ' +
              'passent par deux points de l\'espace.',
          ],
        },
      ],
    },

    {
      id: 'deux-droites',
      number: 3,
      title: 'Positions de deux droites : sécantes, parallèles ou gauches',
      kicker: 'une troisième possibilité, impossible dans le plan : les droites gauches',
      titreCourt: 'Positions de deux droites',
      partie: 'Dessiner l\'espace, positionner droites et plans',
      essentiel: [
        'Deux droites distinctes de l\'espace sont soit **coplanaires** (parallèles ou sécantes), soit **gauches**. Gauches veut dire qu\'aucun plan ne les contient toutes les deux.',
        'Deux droites parallèles sont toujours coplanaires. Deux droites qui se croisent sur le dessin ne sont pas forcément sécantes.',
        'Pour prouver que deux droites sont gauches, montre qu\'elles ne sont ni sécantes, ni parallèles. Souvent, l\'une perce un plan qui contient l\'autre, en un point qui n\'est pas sur l\'autre.',
      ],
      enTroisPhrases: [
        'Dans l\'espace, deux droites peuvent ne jamais se couper sans être parallèles.',
        'Elles sont soit **coplanaires** (parallèles ou sécantes), soit **gauches** : aucun plan ne les contient.',
        'Deux droites qui se croisent sur le dessin ne sont pas forcément sécantes.',
      ],
      cartes: [
        { question: 'Que veut dire « deux droites gauches » ?', reponse: 'Aucun plan ne les contient toutes les deux : elles ne sont ni sécantes, ni parallèles.' },
        { question: 'Deux droites parallèles peuvent-elles ne pas être coplanaires ?', reponse: 'Non : deux droites parallèles sont toujours coplanaires.' },
        { question: 'Dans le cube ABCDEFGH, quelle est la position de (AB) et (CG) ?', reponse: 'Gauches : (CG) perce la base (ABC) au seul point C, qui n\'est pas sur (AB). Et elles ne sont pas parallèles.' },
        { question: 'Deux droites se croisent sur le dessin : sont-elles sécantes ?', reponse: 'Pas forcément : en perspective, des droites gauches semblent souvent se couper.' },
      ],
      blocks: [
        {
          kind: 'para',
          text:
            'Dans le plan, deux droites distinctes sont toujours soit sécantes, soit parallèles. ' +
            '**Sécantes** veut dire qu\'elles se coupent en un point. Dans l\'espace, une troisième ' +
            'situation apparaît, impossible sur une seule feuille. Deux droites peuvent n\'avoir ' +
            '**aucun plan commun**. On dit alors qu\'elles sont **gauches**. Elles ne sont ni sécantes ni ' +
            'parallèles : elles ne se croisent jamais, et elles ne sont jamais parallèles non plus.',
        },
        {
          kind: 'intuition',
          label: 'Pour visualiser des droites gauches',
          text:
            'Imagine deux avions qui volent à des hauteurs différentes. Vues d\'en haut sur une carte, ' +
            'leurs routes semblent se croiser. Dans les airs, ils ne se heurtent jamais : ils n\'ont ni ' +
            'point commun, ni même direction. C\'est exactement ça, deux droites **gauches**. Cette ' +
            'situation n\'existe pas sur une feuille de papier, en géométrie plane.',
        },
        {
          kind: 'illustrationGroup',
          items: [
            {
              kind: 'solidCavaliere',
              size: 'small',
              highlightedLines: [
                { from: 'A', to: 'F', tone: 'accent' },
                { from: 'B', to: 'E', tone: 'good' },
              ],
              freePoints: [{ x: 60, y: 75, tone: 'ink' }],
              caption: 'sécantes — un point commun, coplanaires',
            },
            {
              kind: 'solidCavaliere',
              size: 'small',
              highlightedLines: [
                { from: 'A', to: 'B', tone: 'accent' },
                { from: 'H', to: 'G', tone: 'good' },
              ],
              caption: 'parallèles — même direction, coplanaires',
            },
            {
              kind: 'solidCavaliere',
              size: 'small',
              highlightedLines: [
                { from: 'A', to: 'B', tone: 'accent' },
                { from: 'C', to: 'G', tone: 'good' },
              ],
              caption: 'gauches — aucun point commun, aucun plan commun',
            },
          ],
        },
        {
          kind: 'methode',
          label: 'Propriété',
          items: [
            'Deux droites distinctes de l\'espace sont soit **coplanaires**, soit **gauches**. ' +
              'Coplanaires veut dire « dans un même plan » : elles sont alors parallèles ou sécantes. ' +
              'Deux droites parallèles sont **toujours** coplanaires ! C\'est vrai même quand elles ' +
              'semblent être sur deux faces différentes du solide, comme (AB) et (HG) ci-dessus.',
          ],
        },
        {
          kind: 'rappel',
          label: "Pourquoi ce cas n'existe pas dans le plan",
          items: [
            "Sur une feuille, deux droites tracées sont forcément sur cette même feuille, donc dans un " +
              'même plan. « Gauches » n\'a de sens qu\'en trois dimensions. Regarde (AB) et (CG) ' +
              'ci-dessus. L\'une est sur la base, l\'autre monte tout droit à l\'arrière du cube. Elles ' +
              'n\'ont en commun ni point, ni direction, ni plan.',
          ],
        },
        {
          kind: 'methode',
          label: 'Prouver que deux droites sont gauches',
          items: [
            'Montre qu\'elles ne sont **ni sécantes, ni parallèles**.',
            'Technique classique : l\'une des droites perce (traverse) un plan qui contient l\'autre, en ' +
              'un seul point. Et ce point n\'est pas sur l\'autre droite.',
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — (AB) et (CG) sont gauches',
          blocks: [
            { kind: 'para', text: 'Dans le cube $ABCDEFGH$, on montre que $(AB)$ et $(CG)$ ne sont **ni sécantes, ni parallèles**.' },
            { kind: 'para', text: '**Pas sécantes.** $(AB)$ est dans le plan de la base $(ABC)$. $(CG)$ n\'est pas dans ce ' +
              'plan, car $G$ n\'est pas dans la base. Pourtant, elle a le point $C$ dans ce plan : elle perce ' +
              'donc $(ABC)$ au seul point $C$. Un point commun à $(AB)$ et $(CG)$ serait dans $(ABC)$ et sur ' +
              '$(CG)$ : ce serait $C$. Or $C$ n\'est pas sur $(AB)$. Les deux droites n\'ont donc aucun point commun.' },
            { kind: 'para', text: '**Pas parallèles.** $ABCD$ est un carré : la parallèle à $(AB)$ qui passe par $C$ est ' +
              '$(CD)$. Par un point, il ne passe qu\'une seule parallèle à une droite donnée : c\'est donc la ' +
              'seule. Or $(CG)$ est une autre droite qui passe par $C$. Elle n\'est donc pas parallèle à $(AB)$.' },
            { kind: 'para', text: 'Ni sécantes, ni parallèles : $(AB)$ et $(CG)$ sont **gauches**.' },
          ],
        },
        {
          kind: 'atelier',
          tag: 'positions-cube-widget',
          label: 'Manipule toi-même : positions dans le cube',
          caption:
            'Choisis deux droites, ou une droite et un plan (point [[#position]]), par leurs points nommés. ' +
            'L\'atelier donne leur position et la justifie, comme dans le cours. Le point de percée peut ' +
            'tomber hors du solide : le plan est infini. Fais tourner le cube pour vérifier. Deux droites ' +
            'gauches peuvent sembler se croiser sur le dessin. En mode Défi, réponds d\'après la vue ' +
            'cavalière en un seul essai. Tourne ensuite le cube pour contrôler.',
        },
        {
          kind: 'methode',
          label: 'Méthode — deux droites sur un solide dessiné',
          items: [
            'Cherche un plan qui contient les **quatre** points qui nomment les deux droites. ' +
              'S\'il n\'en existe aucun, les droites sont **gauches**.',
            'S\'il en existe un, regarde dans ce plan. Même direction → **parallèles** ; sinon → ' +
              '**sécantes**. Leur point commun peut être un point nommé, un point d\'une face, ou même un ' +
              'point **hors** du solide. Prolonge les droites : le plan est infini.',
            'Deux droites qui se croisent **sur le dessin** ne sont pas forcément sécantes. En ' +
              'perspective, des droites gauches semblent souvent se couper.',
          ],
        },
        {
          kind: 'rappel',
          label: 'Ces données déterminent-elles un plan ?',
          items: [
            'Un seul plan : trois points **non alignés**, une droite et un point **hors** d\'elle, deux ' +
              'droites **sécantes** ou **parallèles** distinctes.',
            'Une infinité de plans : trois points **alignés** ; une droite et un point **situé sur** ' +
              'cette droite. Pense aux pages d\'un livre autour de leur reliure.',
            'Aucun plan : deux droites **gauches**.',
          ],
        },
        {
          kind: 'entrainement',
          title: 'Positions de deux droites et plan déterminé',
          generatorId: 'gen100',
          description: [
            'Sur un solide en perspective cavalière (cube, parallélépipède, prisme, pyramide ou ' +
              'tétraèdre), trouve le plan commun à deux droites. Décide si elles sont sécantes, ' +
              'parallèles ou gauches, et justifie-le. Ou bien décide si trois points, une droite et un ' +
              'point, ou deux droites déterminent un plan. Nomme-le ensuite, ou explique pourquoi.',
          ],
          chantier: '4e',
          whereLabel: '4e → « 100. Positions de deux droites et plan déterminé »',
        },
        {
          kind: 'illustrationGroup',
          items: [
            {
              kind: 'solidCavaliere',
              size: 'small',
              highlightedLines: [
                { from: 'A', to: 'G', tone: 'accent' },
                { from: 'C', to: 'E', tone: 'good' },
              ],
              caption: '(AG) et (CE) — diagonales du rectangle ACGE',
            },
            {
              kind: 'solidCavaliere',
              size: 'small',
              highlightedLines: [
                { from: 'B', to: 'D', tone: 'accent' },
                { from: 'F', to: 'H', tone: 'good' },
              ],
              caption: '(BD) et (FH) — côtés du rectangle BDHF',
            },
            {
              kind: 'solidCavaliere',
              size: 'small',
              highlightedLines: [
                { from: 'E', to: 'B', tone: 'accent' },
                { from: 'D', to: 'G', tone: 'good' },
              ],
              caption: '(EB) et (DG) — dans deux faces parallèles',
            },
          ],
        },
        {
          kind: 'exemple',
          badge: 'trois paires de droites dans le cube',
          formula: 'Dans le cube $ABCDEFGH$, quelle est la position de $(AG)$ et $(CE)$ ? De $(BD)$ et $(FH)$ ? De $(EB)$ et $(DG)$ ?',
          steps: [
            {
              tag: '(AG) et (CE)',
              text:
                'les points $A$, $C$, $G$ et $E$ sont dans le rectangle $ACGE$. $(AG)$ et $(CE)$ en sont les ' +
                'diagonales : elles se coupent au centre du rectangle, qui est aussi le centre du cube.',
            },
            { tag: '(BD) et (FH)', text: '$BDHF$ est un rectangle : $(BD)$ et $(FH)$ sont deux côtés opposés.' },
            {
              tag: '(EB) et (DG) : pas sécantes',
              text:
                '$(EB)$ est dans la face avant $ABFE$, $(DG)$ dans la face arrière $DCGH$. Ces deux faces sont dans ' +
                'des plans parallèles : les droites n\'ont aucun point commun.',
            },
            {
              tag: '(EB) et (DG) : pas parallèles',
              text:
                '$EBCH$ est un rectangle, donc $(HC)$ est parallèle à $(EB)$. $(HC)$ et $(DG)$ sont les diagonales ' +
                'de la face arrière : elles se coupent en son centre. Par ce centre, il ne passe qu\'une parallèle ' +
                'à $(EB)$ : c\'est $(HC)$, pas $(DG)$.',
            },
          ],
          result: {
            tag: 'conclusion',
            text: '$(AG)$ et $(CE)$ sont sécantes, $(BD)$ et $(FH)$ parallèles, $(EB)$ et $(DG)$ gauches.',
          },
        },
        {
          kind: 'astuce',
          label: 'Deux bâtons se touchent-ils ? Passe par le sol',
          text:
            'Deux bâtons sont appuyés contre un mur. Sur le dessin, ils semblent se croiser. Pour savoir s\'ils se ' +
            'touchent vraiment, passe par le sol.',
          items: [
            'Pour chaque bout de bâton, marque le point du sol juste en dessous : son **pied**. Relie les deux ' +
              'pieds de chaque bâton : tu obtiens deux segments au sol.',
            'Si les bâtons se touchent en un point $M$, le pied de $M$ est sur ces deux segments : il est à leur ' +
              'croisement.',
            'Monte à la verticale depuis ce croisement. Si la verticale coupe les deux bâtons au même point, ils se ' +
              'touchent.',
            'Sinon, un bâton passe au-dessus de l\'autre : leurs droites sont gauches.',
          ],
        },
        { kind: 'video', title: 'Positions de deux droites : sécantes, parallèles ou gauches', youtubeId: 'CmN1yRMyjXM' },
      ],
    },

    {
      id: 'position',
      number: 4,
      title: "Position d'une droite par rapport à un plan",
      kicker: 'incluse, parallèle ou sécante — 3 questions, toujours dans le même ordre',
      titreCourt: 'Droite et plan',
      partie: 'Dessiner l\'espace, positionner droites et plans',
      essentiel: [
        'Trois questions, dans cet ordre. Les 2 points de la droite sont-ils dans le plan (**incluse**) ? Sinon, la droite est-elle parallèle à une droite du plan (**parallèle**) ? Sinon, elle est **sécante**.',
        'Le plan est toujours infini. Le point d\'intersection peut tomber sur un sommet, à l\'intérieur d\'une arête, ou en dehors du solide dessiné.',
      ],
      enTroisPhrases: [
        'On cherche si une droite est dans un plan, le coupe ou lui est parallèle.',
        'Deux de ses points dans le plan : elle est **incluse** ; parallèle à une droite du plan : **parallèle**.',
        'Sinon elle est **sécante** ; le point d\'intersection peut sortir du solide dessiné.',
      ],
      cartes: [
        { question: 'Quelles sont les trois positions possibles d\'une droite par rapport à un plan ?', reponse: 'Incluse, parallèle ou sécante.' },
        { question: 'Dans le cube ABCDEFGH, position de (AB) par rapport au plan (EFGH) ?', reponse: 'Parallèle : (AB) est parallèle à (EF), une droite du plan.' },
        { question: 'Dans le même cube, position de (AG) par rapport au plan (EFGH) ?', reponse: 'Sécante, au sommet G.' },
        { question: 'Le point d\'intersection doit-il tomber sur le solide dessiné ?', reponse: 'Non : le plan est infini, le point peut tomber en dehors du solide.' },
      ],
      blocks: [
        { kind: 'video', title: 'Position d\'une droite par rapport à un plan', youtubeId: 'tEyREDftHPU' },
        {
          kind: 'para',
          text:
            'Un plan est désigné par **3 points nommés** du solide, le plus souvent des sommets. ' +
            'Une droite est désignée par **2 points nommés**. Ce sont deux sommets, ou un sommet et un ' +
            'point nommé sur une arête (comme le milieu I d\'une arête). Jamais par une équation. La ' +
            'question posée a toujours une seule des trois réponses suivantes, jamais une quatrième. La ' +
            'droite est **incluse** dans le plan : elle est tout entière dedans. Ou elle est ' +
            '**parallèle** au plan, sans être dedans. Ou elle est **sécante** au plan : elle le coupe en ' +
            'un seul point.',
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'solidCavaliere',
            size: 'large',
            vertexLabels: [
              { vertex: 'A', tone: 'ink' },
              { vertex: 'B', tone: 'ink' },
              { vertex: 'C', tone: 'ink' },
              { vertex: 'D', tone: 'ink' },
              { vertex: 'E', tone: 'plan' },
              { vertex: 'F', tone: 'plan' },
              { vertex: 'G', tone: 'plan', dotTone: 'accent' },
              { vertex: 'H', tone: 'plan' },
            ],
            highlightedPlane: { vertices: ['E', 'F', 'G', 'H'] },
            highlightedLines: [{ from: 'A', to: 'G', tone: 'accent' }],
            caption:
              'cube ABCDEFGH : plan (EFGH) en violet, droite (AG) en orange. Elle est sécante : elle ' +
              'coupe le plan exactement au sommet G',
          },
        },
        {
          kind: 'methode',
          label: 'Méthode — 3 questions, toujours dans cet ordre',
          items: [
            'Les 2 points de la droite sont-ils tous les deux dans le plan ? Si oui → **incluse**.',
            'Sinon, pose la question suivante. La droite est-elle parallèle à **une droite du plan** ' +
              '(critère du point [[#parallelisme]]) ? Si oui → **parallèle**. Elle ne rencontre jamais le plan.',
            'Sinon → **sécante**. Le plan est toujours vu comme **infini**, jamais limité aux arêtes ' +
              'dessinées du solide. La droite le coupe donc en un seul point. Ce point peut tomber pile ' +
              'sur un sommet nommé, à l\'intérieur d\'une arête, ou même en dehors du solide dessiné.',
          ],
        },
        {
          kind: 'atelier',
          tag: 'positions-cube-widget',
          label: 'Manipule toi-même : une droite et un plan dans le cube',
          caption:
            'Choisis le mode « Droite et plan », puis une droite et un plan par leurs points nommés. ' +
            'L\'atelier pose les 3 questions du cours dans l\'ordre et donne la position. Le point de ' +
            'percée peut tomber hors du solide : fais tourner le cube pour le voir. Le mode Défi te fait ' +
            'répondre d\'après la vue cavalière, en un seul essai.',
        },
        {
          kind: 'illustrationGroup',
          items: [
            {
              kind: 'solidCavaliere',
              size: 'small',
              highlightedPlane: { vertices: ['E', 'F', 'G', 'H'] },
              highlightedLines: [{ from: 'E', to: 'G', tone: 'accent' }],
              caption: 'incluse — les 2 points sont dans le plan',
            },
            {
              kind: 'solidCavaliere',
              size: 'small',
              highlightedPlane: { vertices: ['E', 'F', 'G', 'H'] },
              highlightedLines: [{ from: 'A', to: 'B', tone: 'accent' }],
              caption: 'parallèle — même direction, jamais au contact',
            },
            {
              kind: 'solidCavaliere',
              size: 'small',
              highlightedPlane: { vertices: ['E', 'F', 'G', 'H'] },
              highlightedLines: [{ from: 'A', to: 'G', tone: 'accent' }],
              freePoints: [{ x: 119.75, y: 15.25, tone: 'accent' }],
              caption: 'sécante — coupe le plan en un point unique',
            },
          ],
        },
        {
          kind: 'exemple',
          badge: 'cube ABCDEFGH',
          formula:
            'Plan (EFGH) : la face du dessus. Droite (AG) : la grande diagonale du cube. Quelle ' +
            'est la position de (AG) par rapport à (EFGH) ?',
          steps: [
            {
              tag: 'question 1 — inclusion',
              text: 'A est-il dans (EFGH) ? Non : A est un sommet de la base. Donc la droite n\'est pas incluse.',
            },
            {
              tag: 'question 2 — un point commun',
              text:
                'G est à la fois sur (AG) et dans (EFGH). Une droite qui a un point commun avec un ' +
                'plan, sans être dedans, ne peut pas lui être parallèle.',
            },
          ],
          result: {
            tag: 'conclusion',
            text: '(AG) est donc sécante à (EFGH). L\'intersection tombe exactement sur le sommet G, déjà nommé sur le solide.',
          },
        },
        {
          kind: 'exemple',
          badge: 'une droite parallèle au plan',
          formula: 'Dans le même cube, quelle est la position de (AB) par rapport à (EFGH) ?',
          steps: [
            { tag: 'question 1 — inclusion', text: 'A et B sont sur la base, pas dans (EFGH) : la droite n\'est pas incluse.' },
            { tag: 'question 2 — parallélisme', text: '(AB) est parallèle à (EF) (ABFE est un carré). Et (EF) est une droite du plan (EFGH).' },
          ],
          result: { tag: 'conclusion', text: '(AB) est parallèle à (EFGH) : elle ne le rencontre jamais.' },
        },
        {
          kind: 'piege',
          label: 'Le plan dessiné n\'est qu\'un extrait du vrai plan, infini',
          text:
            'Le plan reste toujours infini, même si le dessin ne montre que la face du solide qui le ' +
            'porte ! Une droite peut donc couper le plan en un point situé **en dehors** du solide ' +
            'dessiné. Elle peut aussi le couper à l\'intérieur d\'une arête, pas seulement en un sommet.',
        },
        {
          kind: 'entrainement',
          title: "Position d'une droite par rapport à un plan",
          generatorId: 'gen39',
          description: [
            'Classe la position d\'une droite par rapport à un plan, sur un solide en perspective ' +
              'cavalière (parallélépipède, cube ou prisme). Justifie ensuite ton choix selon le cas ' +
              'trouvé : sommets du plan, droite parallèle, ou point d\'intersection. Ce point peut tomber ' +
              'sur un point nommé d\'une arête.',
          ],
          chantier: '4e',
          whereLabel: "4e → « 39. Position d'une droite par rapport à un plan »",
        },
      ],
    },

    {
      id: 'deux-plans',
      number: 5,
      title: 'Positions de deux plans',
      kicker: 'parallèles (ou confondus), ou sécants suivant une droite — jamais un point isolé',
      titreCourt: 'Positions de deux plans',
      partie: 'Dessiner l\'espace, positionner droites et plans',
      essentiel: [
        'Deux plans distincts sont **parallèles** (aucun point commun) ou **sécants**. Leur intersection est alors toujours une droite entière, jamais un point isolé. Deux noms peuvent aussi désigner le même plan : les plans sont alors **confondus**.',
        'Si un plan coupe deux plans parallèles, les deux droites d\'intersection sont parallèles. Et toute droite qui coupe l\'un de deux plans parallèles coupe aussi l\'autre.',
      ],
      enTroisPhrases: [
        'Deux plans de l\'espace sont parallèles, sécants ou confondus.',
        'Deux plans sécants se coupent toujours selon une droite entière, jamais en un seul point.',
        'Un plan qui coupe deux plans parallèles donne deux droites parallèles.',
      ],
      cartes: [
        { question: 'Deux plans sécants peuvent-ils n\'avoir qu\'un seul point commun ?', reponse: 'Non : leur intersection est toujours une droite entière.' },
        { question: 'Le plan (ACGE) coupe les faces opposées (ABCD) et (EFGH) du cube : que dire de (AC) et (EG) ?', reponse: 'Elles sont parallèles.' },
        { question: 'I milieu de [AE], J milieu de [BF] : position des plans (ABJ) et (EFI) ?', reponse: 'Confondus : c\'est le plan de la face ABFE.' },
      ],
      blocks: [
        {
          kind: 'para',
          text:
            'Deux plans sont soit **parallèles** (aucun point commun), soit **sécants**. Ils peuvent ' +
            'aussi être **confondus** : ce sont deux noms pour un même plan. S\'ils sont sécants, leur ' +
            'intersection n\'est jamais un point isolé. C\'est toujours une **droite entière**. Si deux ' +
            'plans distincts ont un point commun, ils ont en fait toute une droite commune. Elle passe ' +
            'par ce point.',
        },
        {
          kind: 'para',
          text:
            '**Conséquence** : si deux plans sécants ont plusieurs points communs, tous ces points sont ' +
            'sur leur droite d\'intersection (la droite commune). Ils sont donc ' +
            '**alignés**. C\'est la méthode pour démontrer que trois points de l\'espace sont alignés.',
        },
        {
          kind: 'illustrationGroup',
          items: [
            {
              kind: 'planeSketch',
              width: 220,
              height: 150,
              planes: [
                { points: [{ x: 40, y: 55 }, { x: 170, y: 45 }, { x: 190, y: 15 }, { x: 60, y: 25 }], style: 'plan' },
                { points: [{ x: 30, y: 110 }, { x: 160, y: 100 }, { x: 180, y: 70 }, { x: 50, y: 80 }], style: 'plan' },
              ],
              caption: 'parallèles — aucun point commun',
            },
            {
              kind: 'planeSketch',
              width: 220,
              height: 150,
              planes: [
                { points: [{ x: 20, y: 115 }, { x: 150, y: 95 }, { x: 170, y: 35 }, { x: 40, y: 55 }], style: 'plan' },
                { points: [{ x: 35, y: 130 }, { x: 165, y: 65 }, { x: 145, y: 10 }, { x: 15, y: 75 }], style: 'planDashed' },
              ],
              lines: [{ points: [{ x: 58, y: 95 }, { x: 135, y: 50 }], tone: 'accent' }],
              freeLabels: [{ x: 140, y: 46, text: 'd', tone: 'accent' }],
              caption: 'sécants — intersection = une droite entière',
            },
          ],
        },
        {
          kind: 'methode',
          label: '2 propriétés utiles',
          items: [
            'Un plan π coupe un plan α suivant une droite d. Alors π coupe **tout plan parallèle** à α ' +
              'suivant une droite d′ **parallèle** à d.',
            'Si deux plans sont parallèles, **toute droite qui coupe l\'un coupe l\'autre** aussi.',
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration par l\'absurde — la propriété 1',
          blocks: [
            {
              kind: 'para',
              text:
                'On raisonne **par l\'absurde**. On suppose le contraire de ce qu\'on veut prouver. On ' +
                'arrive alors à une contradiction : deux choses impossibles en même temps. La ' +
                'supposition était donc fausse.',
            },
            {
              kind: 'para',
              text:
                'Soit α et α′ deux plans parallèles, et π un plan qui les coupe suivant d et d′. Les ' +
                'droites d et d′ sont toutes les deux dans π. Elles sont coplanaires, donc sécantes ou ' +
                'parallèles.',
            },
            {
              kind: 'para',
              text:
                'Supposons-les sécantes en un point M. M est sur d, donc dans α. M est aussi sur d′, donc ' +
                'dans α′. Les plans α et α′ auraient un point commun : c\'est impossible, ils sont ' +
                'parallèles. La supposition est fausse : d et d′ sont **parallèles**.',
            },
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — la propriété 2',
          blocks: [
            { kind: 'para', text: 'Soit $\\alpha$ et $\\alpha\'$ deux plans parallèles (aucun point commun). Soit $d$ une ' +
              'droite qui coupe $\\alpha$ en un seul point $A$. Le point $A$ n\'est pas dans $\\alpha\'$ : $d$ ' +
              'n\'est donc pas incluse dans $\\alpha\'$. Il reste à montrer qu\'elle rencontre $\\alpha\'$.' },
            { kind: 'para', text: 'Supposons le contraire : $d$ n\'a aucun point commun avec $\\alpha\'$. Prenons un point $B$ de ' +
              '$\\alpha\'$, et le plan $\\pi$ déterminé par $d$ et $B$. Ce plan coupe $\\alpha\'$ (en $B$) sans être ' +
              'confondu avec lui (il contient $A$). Il le coupe donc suivant une droite $d\'$. De même, il coupe ' +
              '$\\alpha$ suivant une droite $d\'\'$ qui passe par $A$. Par la propriété 1, $d\'\' \\parallel d\'$.' },
            { kind: 'para', text: 'Dans le plan $\\pi$, les droites $d$ et $d\'$ sont coplanaires. Elles n\'ont aucun point ' +
              'commun, puisque $d\'$ est dans $\\alpha\'$ : elles sont donc parallèles. Les droites $d$ et $d\'\'$ ' +
              'passent toutes les deux par $A$ et sont parallèles à $d\'$. Or par un point, il ne passe qu\'une ' +
              'seule parallèle à une droite. Donc $d = d\'\'$, et $d$ serait incluse dans $\\alpha$.' },
            { kind: 'para', text: 'C\'est impossible : $d$ coupe $\\alpha$ en un seul point. La supposition est fausse : $d$ coupe ' +
              'aussi $\\alpha\'$, en un seul point.' },
          ],
        },
        {
          kind: 'exemple',
          badge: 'deux plans parallèles coupés par un troisième',
          formula: 'Dans le cube, le plan (ACGE) coupe la base (ABCD) et la face (EFGH). Que dire de (AC) et de (EG) ?',
          steps: [
            { tag: 'deux plans parallèles', text: '(ABCD) et (EFGH) sont deux faces opposées du cube' },
            { tag: 'les intersections', text: '(ACGE) coupe (ABCD) suivant (AC), et (EFGH) suivant (EG)' },
          ],
          result: { tag: 'résultat', text: '(AC) ∥ (EG), par la propriété 1' },
        },
        {
          kind: 'methode',
          label: 'Méthode — deux plans nommés par leurs points',
          items: [
            'Les trois points qui nomment le second plan sont-ils tous dans le premier ? Si oui, les ' +
              'deux noms désignent le **même plan** : les plans sont **confondus**.',
            'Sinon, cherche **un point commun**. C\'est un point nommé qui est dans les deux plans. Ou ' +
              'c\'est le point de rencontre de deux droites, une de chaque plan, **tracées dans une même ' +
              'face**. S\'il en existe un, les plans sont **sécants**. Un second point commun donne leur ' +
              'droite d\'intersection (point [[#intersection-plans]]).',
            'S\'il n\'y en a aucun, vérifie le critère du point [[#parallelisme]]. Deux droites **sécantes** du premier ' +
              'plan doivent être parallèles à deux droites du second. Les plans sont alors **parallèles**.',
          ],
        },
        {
          kind: 'atelier',
          tag: 'deux-plans-cube-widget',
          label: 'Manipule toi-même : deux plans dans le cube',
          caption:
            'Nomme deux plans par trois points chacun (sommets, milieux, centres). L\'atelier dit s\'ils ' +
            'sont confondus, parallèles ou sécants. S\'ils sont sécants, il trace leur droite commune. Il ' +
            'construit ses points dans une même face, là où se croisent les droites des deux plans dans ' +
            'cette face. Fais tourner le cube : deux morceaux de plans qui ne se touchent pas peuvent ' +
            'être sécants.',
        },
        {
          kind: 'piege',
          label: 'Deux morceaux de plans qui ne se touchent pas',
          text:
            'Sur le dessin, un plan n\'est montré que par un morceau : une face, ou le triangle de ses ' +
            'trois points. Deux morceaux qui ne se touchent pas peuvent très bien appartenir à des plans ' +
            '**sécants**. Leur droite d\'intersection passe ailleurs, parfois même hors du solide. À ' +
            'l\'inverse, deux noms sans aucune lettre commune peuvent désigner le **même** plan.',
        },
        {
          kind: 'exemple',
          badge: 'deux noms pour un même plan',
          formula: 'Dans le cube ABCDEFGH, I est le milieu de [AE] et J celui de [BF]. Quelle est la position des plans (ABJ) et (EFI) ?',
          steps: [
            { tag: 'les points de (EFI)', text: 'E et F sont des sommets de la face ABFE. I est sur l\'arête [AE], donc lui aussi dans cette face' },
            { tag: 'les points de (ABJ)', text: 'A et B sont des sommets de la face ABFE, et J est sur l\'arête [BF]' },
          ],
          result: { tag: 'conclusion', text: 'E, F et I, non alignés, sont dans le plan (ABJ). Les plans (ABJ) et (EFI) sont donc confondus : c\'est la face ABFE' },
        },
        {
          kind: 'entrainement',
          title: 'Positions de deux plans',
          generatorId: 'gen101',
          description: [
            'Sur un solide en perspective cavalière, décide si deux plans nommés par leurs points sont ' +
              'parallèles, confondus ou sécants. S\'ils sont sécants, trouve deux points communs, parfois ' +
              'construits dans une même face. Justifie ensuite ta réponse.',
          ],
          chantier: '4e',
          whereLabel: '4e → « 101. Positions de deux plans et de trois plans »',
        },
        {
          kind: 'entrainement',
          title: 'Intersection de deux plans par parallélisme',
          generatorId: 'gen134',
          description: [
            'Un plan (PQR) coupe une face d\'un cube ou d\'un pavé suivant [PQ]. Construis son ' +
              'intersection avec la face opposée par la parallèle à (PQ), grâce à la propriété 1. ' +
              'Autre variante : deux plans qui contiennent des droites parallèles. Trouve un point ' +
              'commun, la direction, puis la droite d\'intersection.',
          ],
          chantier: '4e',
          whereLabel: '4e → « 134. Intersection de deux plans par parallélisme »',
        },
        {
          kind: 'historique',
          titre: 'Trois points alignés, grâce à deux plans',
          text:
            'Le Lyonnais **Girard Desargues** (1591–1661) est architecte et ingénieur. ' +
            'Il cherche des règles sûres pour dessiner en perspective. ' +
            'Son théorème le plus célèbre paraît en 1648, dans un livre de son ami le graveur Abraham Bosse. ' +
            'Voici l\'idée, dans l\'espace. Deux triangles ABC et A′B′C′ sont posés dans deux plans sécants. ' +
            'Les droites (AA′), (BB′) et (CC′) passent par un même point. ' +
            'Alors les côtés (AB) et (A′B′) se coupent, (BC) et (B′C′) aussi, (AC) et (A′C′) aussi. ' +
            'Les trois points obtenus sont toujours alignés. Pourquoi ? Chacun est dans les deux plans à la fois. ' +
            'Il est donc sur leur droite d\'intersection, comme dans ce point. ' +
            'Desargues a aussi démontré le même résultat pour deux triangles dessinés dans un seul plan.',
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — la droite commune passe par le point commun',
          blocks: [
            {
              kind: 'para',
              text:
                'Deux plans distincts $\\alpha$ et $\\beta$ ont un point commun $A$. On admet qu\'ils ont alors une ' +
                'droite commune $d$. On montre que $d$ passe par $A$.',
            },
            {
              kind: 'para',
              text:
                'On raisonne **par l\'absurde**. Supposons que $A$ n\'est pas sur $d$. La droite $d$ et le point $A$ ' +
                'déterminent alors un seul plan (point [[#determiner-plan]]).',
            },
            {
              kind: 'para',
              text:
                'Or $\\alpha$ contient $d$ et $A$ : c\'est ce plan-là. $\\beta$ contient aussi $d$ et $A$ : c\'est ' +
                'encore ce plan-là. Les plans $\\alpha$ et $\\beta$ seraient donc confondus. C\'est impossible : ils ' +
                'sont distincts.',
            },
            {
              kind: 'para',
              text: 'La supposition est fausse : $A$ est sur $d$. La droite commune passe bien par le point commun.',
            },
          ],
        },
        { kind: 'video', title: 'Positions de deux plans', youtubeId: 'iYSiJ0VrCyQ' },
      ],
    },

    {
      id: 'trois-plans',
      number: 6,
      title: 'Positions de trois plans',
      kicker: 'droites d\'intersection sécantes en un point, parallèles, ou confondues',
      titreCourt: 'Trois plans',
      partie: 'Dessiner l\'espace, positionner droites et plans',
      essentiel: [
        'Trois plans sécants deux à deux : leurs droites d\'intersection sont **sécantes en un même point**, **parallèles**, ou **confondues**. Elles ne sont jamais placées n\'importe comment.',
        'Méthode : trouve la droite d\'intersection d de deux des plans. Étudie ensuite la position de d par rapport au troisième. Elle le perce (un seul point commun), y est incluse (une droite commune) ou lui est parallèle (aucun point commun).',
      ],
      enTroisPhrases: [
        'On étudie comment trois plans peuvent se couper.',
        'Cherche la droite commune à deux plans, puis sa position par rapport au troisième.',
        'Les droites d\'intersection sont sécantes en un même point, parallèles ou confondues.',
      ],
      cartes: [
        { question: 'Quels sont les trois cas pour trois plans sécants deux à deux ?', reponse: 'Droites d\'intersection sécantes en un point (le coin d\'une pièce), parallèles (le Toblerone) ou confondues (les pages d\'un livre).' },
        { question: 'Deux des trois plans sont parallèles : combien de points communs aux trois ?', reponse: 'Aucun.' },
        { question: 'Les plans (ABC), (ABF) et (DCF) du cube ont-ils un point commun ?', reponse: 'Non : (AB) est parallèle à (DCF) sans y être incluse.' },
      ],
      blocks: [
        { kind: 'video', title: 'Positions de trois plans', youtubeId: 'hPHrAbau6jk' },
        {
          kind: 'intuition',
          label: 'Pour visualiser',
          text:
            'Pense au coin de ta chambre. Le sol et deux murs se rencontrent **en un seul point**, ' +
            'l\'angle de la pièce : c\'est le premier cas. Le deuxième, ce sont les trois faces d\'une ' +
            'barre de Toblerone (un prisme à base triangulaire). Elles se coupent deux à deux suivant ' +
            'trois arêtes **parallèles**. Le troisième, ce sont les pages d\'un livre ouvert. Elles ' +
            'passent toutes par **la même droite**, la reliure.',
        },
        {
          kind: 'para',
          text:
            'Prends trois plans distincts, sécants deux à deux : chaque paire de plans se coupe. Les ' +
            'droites d\'intersection obtenues ne sont jamais placées n\'importe comment. Soit elles sont ' +
            'toutes les trois **sécantes en un même point**. Soit elles sont toutes les trois ' +
            '**parallèles entre elles**. Soit elles sont **confondues** : les trois plans ont alors une ' +
            'droite commune.',
        },
        {
          kind: 'illustrationGroup',
          items: [
            {
              kind: 'planeSketch',
              width: 150,
              height: 110,
              lines: [
                { points: [{ x: 20, y: 25 }, { x: 75, y: 55 }], tone: 'accent' },
                { points: [{ x: 130, y: 20 }, { x: 75, y: 55 }], tone: 'good' },
                { points: [{ x: 75, y: 100 }, { x: 75, y: 55 }], tone: 'attn' },
              ],
              points: [{ x: 75, y: 55, tone: 'ink' }],
              caption: 'sécantes en un point commun',
            },
            {
              kind: 'planeSketch',
              width: 150,
              height: 110,
              lines: [
                { points: [{ x: 20, y: 90 }, { x: 45, y: 15 }], tone: 'accent' },
                { points: [{ x: 65, y: 95 }, { x: 90, y: 20 }], tone: 'good' },
                { points: [{ x: 110, y: 100 }, { x: 135, y: 25 }], tone: 'attn' },
              ],
              caption: 'parallèles entre elles (prisme)',
            },
            {
              kind: 'planeSketch',
              width: 150,
              height: 110,
              planes: [
                { points: [{ x: 75, y: 15 }, { x: 75, y: 100 }, { x: 18, y: 88 }, { x: 18, y: 27 }], style: 'plan' },
                { points: [{ x: 75, y: 15 }, { x: 75, y: 100 }, { x: 132, y: 92 }, { x: 132, y: 31 }], style: 'plan' },
                { points: [{ x: 75, y: 15 }, { x: 75, y: 100 }, { x: 104, y: 106 }, { x: 104, y: 21 }], style: 'planDashed' },
              ],
              lines: [{ points: [{ x: 75, y: 10 }, { x: 75, y: 105 }], tone: 'accent' }],
              caption: 'une droite commune (livre ouvert)',
            },
          ],
        },
        {
          kind: 'atelier',
          tag: 'trois-plans-widget',
          label: 'Manipule toi-même : trois plans',
          caption:
            'Trois plans sécants deux à deux se coupent suivant des droites jamais placées n\'importe ' +
            'comment. Elles passent par un même point (le coin d\'une pièce). Ou elles sont parallèles ' +
            '(les faces d\'une barre de Toblerone). Ou elles sont confondues (les pages d\'un livre ' +
            'ouvert). Fais tourner chaque scène pour bien voir. Compare avec deux plans parallèles ' +
            'coupés par un troisième.',
        },
        {
          kind: 'methode',
          label: 'Méthode — combien de points communs ont trois plans ?',
          items: [
            'Prends deux des trois plans. S\'ils sont **parallèles**, les trois plans n\'ont **aucun ' +
              'point commun**.',
            'Sinon, trouve leur droite d\'intersection d : deux points communs suffisent.',
            'Étudie la position de d par rapport au troisième plan (point [[#position]]). Si d le perce : **un ' +
              'seul point commun**. Si d y est incluse : **une droite commune**. Si d lui est parallèle ' +
              'sans y être incluse : **aucun point commun**. C\'est le cas du Toblerone.',
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — les droites d\'intersection de trois plans',
          blocks: [
            { kind: 'para', text: 'Soit $\\alpha$, $\\beta$ et $\\gamma$ trois plans distincts, sécants deux à deux. Appelons $d$ la ' +
              'droite commune à $\\alpha$ et $\\beta$. Étudions sa position par rapport à $\\gamma$ : elle le ' +
              'perce, elle y est incluse, ou elle lui est parallèle.' },
            { kind: 'para', text: '**Premier cas** : $d$ perce $\\gamma$ en un point $M$. Ce point est dans $\\alpha$, $\\beta$ et $\\gamma$. ' +
              'La droite commune à $\\alpha$ et $\\gamma$ passe donc par $M$. La droite commune à $\\beta$ et ' +
              '$\\gamma$ aussi. Les trois droites d\'intersection sont **concourantes** en $M$ : elles passent ' +
              'par un même point.' },
            { kind: 'para', text: '**Deuxième cas** : $d$ est incluse dans $\\gamma$. Elle est alors commune à $\\alpha$ et $\\gamma$. Or ' +
              'deux plans sécants n\'ont qu\'une droite commune : c\'est $d$. De même pour $\\beta$ et $\\gamma$. ' +
              'Les trois droites sont **confondues**.' },
            { kind: 'para', text: '**Troisième cas** : $d$ est parallèle à $\\gamma$ (aucun point commun). La droite $e$ commune à ' +
              '$\\alpha$ et $\\gamma$ est dans $\\alpha$, comme $d$. Elle est aussi dans $\\gamma$, que $d$ ne ' +
              'rencontre pas. Donc $d$ et $e$ sont coplanaires sans point commun : elles sont parallèles. De ' +
              'même, la droite $f$ commune à $\\beta$ et $\\gamma$ est parallèle à $d$. Enfin, $e$ et $f$ sont ' +
              'dans $\\gamma$. Un point commun à $e$ et $f$ serait dans $\\alpha$ et $\\beta$, donc sur $d$ : ' +
              'c\'est impossible. Les trois droites sont **parallèles**.' },
          ],
        },
        {
          kind: 'exemple',
          badge: 'trois plans du cube sans point commun',
          formula: 'Dans le cube ABCDEFGH, les plans (ABC), (ABF) et (DCF) ont-ils un point commun ?',
          steps: [
            { tag: 'deux des plans', text: '(ABC) et (ABF) se coupent suivant (AB)' },
            {
              tag: 'position par rapport au troisième',
              text: '(DCF) est le plan DCFE. (AB) est parallèle à (DC), une droite de ce plan, et A n\'y est pas. Donc (AB) est parallèle à (DCF) sans y être incluse',
            },
          ],
          result: { tag: 'conclusion', text: 'aucun point commun. Les trois plans se coupent deux à deux suivant (AB), (DC) et (EF), trois droites parallèles : c\'est le Toblerone' },
        },
        {
          kind: 'entrainement',
          title: 'Positions de deux plans et de trois plans',
          generatorId: 'gen101',
          description: [
            'Sur un solide en perspective cavalière, décide si deux plans sont parallèles, confondus ' +
              'ou sécants. S\'ils sont sécants, trouve deux points communs, parfois construits. Ou décide ' +
              'si trois plans ont un seul point commun, une droite commune ou aucun point commun. ' +
              'Justifie ensuite ta réponse.',
          ],
          chantier: '4e',
          whereLabel: '4e → « 101. Positions de deux plans et de trois plans »',
        },
        {
          kind: 'entrainement',
          title: 'Réalité ou illusion ?',
          generatorId: 'gen135',
          description: [
            'Un solide est dessiné en perspective cavalière, avec des faces supposées planes : peut-il ' +
              'exister ? Repère les trois plans en jeu et prolonge ses arêtes de côté sur le dessin. ' +
              'Conclus avec le théorème des trois plans : leurs droites d\'intersection doivent être ' +
              'concourantes ou parallèles.',
          ],
          chantier: '4e',
          whereLabel: '4e → « 135. Réalité ou illusion ? »',
        },
      ],
    },

    {
      id: 'parallelisme',
      number: 7,
      title: "Critères de parallélisme dans l'espace",
      kicker: '3 critères à connaître, chacun ramène à une comparaison de directions',
      titreCourt: 'Critères de parallélisme',
      partie: 'Dessiner l\'espace, positionner droites et plans',
      essentiel: [
        'Une droite parallèle à **une droite d\'un plan** est parallèle à ce plan, ou incluse dans ce plan. Deux plans sont parallèles si deux droites **sécantes** du premier sont parallèles à deux droites du second.',
        'Par un point, il ne passe qu\'une seule parallèle à une droite donnée. Prouver un parallélisme, c\'est toujours le prouver entre deux **droites**, dans une figure plane (parallélogramme, droite des milieux).',
      ],
      enTroisPhrases: [
        'On prouve qu\'une droite et un plan, ou deux plans, sont parallèles.',
        'Une droite parallèle à une droite d\'un plan est parallèle à ce plan, ou incluse dedans.',
        'Deux plans sont parallèles si deux droites **sécantes** de l\'un sont parallèles à deux droites de l\'autre.',
      ],
      cartes: [
        { question: 'Quand une droite est-elle parallèle à un plan ?', reponse: 'Quand elle est parallèle à une droite de ce plan sans être incluse dans le plan.' },
        { question: 'Quand deux plans sont-ils parallèles ?', reponse: 'Quand deux droites sécantes du premier sont parallèles à deux droites du second.' },
        { question: 'Tétraèdre ABCD, I et J milieux de [DA] et [DB] : pourquoi (IJ) est-elle parallèle au plan (ABC) ?', reponse: 'Par la droite des milieux, (IJ) est parallèle à (AB), une droite du plan (ABC).' },
        { question: 'Deux droites sans point commun sont-elles forcément parallèles ?', reponse: 'Non : elles peuvent être gauches.' },
      ],
      blocks: [
        {
          kind: 'methode',
          label: '3 critères',
          items: [
            '**Une seule parallèle** — par un point donné de l\'espace, il ne passe qu\'**une seule** ' +
              'droite parallèle à une droite donnée.',
            '**Droite ∥ plan** — une droite parallèle à **une droite d\'un plan** est parallèle à ce ' +
              'plan, ou incluse dedans. Si l\'un de ses points n\'est pas dans le ' +
              'plan, elle lui est donc parallèle. C\'est le cas « parallèle » du point [[#position]].',
            '**Plan ∥ plan** — deux plans sont parallèles si deux droites sécantes du premier sont ' +
              'parallèles à deux droites du second.',
          ],
        },
        {
          kind: 'astuce',
          label: 'Toujours ramener à une comparaison de directions',
          text:
            'Les trois critères (des règles qui suffisent pour conclure) suivent la même logique. ' +
            'Prouver un parallélisme dans l\'espace, c\'est toujours prouver un parallélisme entre deux ' +
            '**droites** ! On ne décide jamais « à l\'œil » que deux plans entiers sont parallèles. Un ' +
            'plan ne se compare à un autre qu\'à travers les droites qu\'il contient.',
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — le critère de parallélisme d\'une droite et d\'un plan',
          blocks: [
            { kind: 'para', text: 'Soit $d$ une droite parallèle à une droite $d\'$ du plan $\\alpha$, et non incluse dans ' +
              '$\\alpha$. On montre que $d$ n\'a aucun point commun avec $\\alpha$.' },
            { kind: 'para', text: '$d$ n\'est pas incluse dans $\\alpha$, donc $d \\neq d\'$. Deux droites parallèles distinctes ' +
              'déterminent un plan $\\beta$. Ce plan contient $d\'$, donc il a des points communs avec ' +
              '$\\alpha$. Il n\'est pas confondu avec $\\alpha$, puisqu\'il contient $d$. Les plans $\\alpha$ et ' +
              '$\\beta$ sont donc sécants, suivant la droite $d\'$.' },
            { kind: 'para', text: 'Supposons que $d$ rencontre $\\alpha$ en un point $M$. $M$ est sur $d$, donc dans $\\beta$. ' +
              'Il est aussi dans $\\alpha$ : il est donc sur leur droite commune $d\'$. Les droites $d$ et $d\'$ ' +
              'auraient le point commun $M$. C\'est impossible : elles sont parallèles et distinctes.' },
            { kind: 'para', text: 'La supposition est fausse : $d$ n\'a aucun point commun avec $\\alpha$, elle lui est ' +
              '**parallèle**.' },
          ],
        },
        {
          kind: 'exemple',
          badge: 'deux plans parallèles dans le cube',
          formula: 'Montre que les plans (AFH) et (BDG) sont parallèles.',
          steps: [
            { tag: '1re paire', text: '(FH) ∥ (BD) : BDHF est un rectangle' },
            { tag: '2e paire', text: '(AF) ∥ (DG) : ADGF est un rectangle' },
            { tag: 'deux droites sécantes', text: '(FH) et (AF) se coupent en F, dans le plan (AFH)' },
          ],
          result: { tag: 'résultat', text: 'deux droites sécantes de (AFH) sont parallèles à deux droites de (BDG) : les plans sont parallèles' },
        },
        {
          kind: 'methode',
          label: "Justifier que deux droites de l'espace sont parallèles",
          items: [
            'Cherche une **figure plane** qui contient les deux droites : une face du solide, un plan ' +
              'diagonal, un triangle. Dans ce plan, utilise une propriété de géométrie plane.',
            '**Côtés opposés d\'un parallélogramme** (rectangle, carré) : dans le cube, $ABFE$ est un ' +
              'carré, donc $(AB) \\parallel (EF)$ ; $BDHF$ est un rectangle, donc $(BD) \\parallel (FH)$.',
            '**Droite des milieux** : dans un triangle, la droite qui joint les milieux de deux côtés est ' +
              'parallèle au troisième côté.',
            '**Milieux de deux côtés opposés d\'un parallélogramme** : la droite qui les joint est ' +
              'parallèle aux deux autres côtés.',
          ],
        },
        {
          kind: 'exemple',
          badge: 'une droite parallèle à un plan',
          formula:
            'Dans le tétraèdre $ABCD$, $I$ est le milieu de $[DA]$ et $J$ celui de $[DB]$. Montre que la ' +
            'droite $(IJ)$ est parallèle au plan $(ABC)$.',
          steps: [
            { tag: 'critère', text: 'il suffit de trouver une droite du plan $(ABC)$ parallèle à $(IJ)$ : on l\'appelle une droite témoin' },
            { tag: 'droite témoin', text: '$(AB)$, dont les deux points nomment le plan $(ABC)$' },
            { tag: 'justification', text: 'dans le triangle $DAB$, $I$ et $J$ sont les milieux de $[DA]$ et $[DB]$. Par la droite des milieux, $(IJ)$ est parallèle à $(AB)$' },
          ],
          result: { tag: 'conclusion', text: '$(IJ)$ est parallèle à $(AB)$, une droite du plan $(ABC)$. Donc la droite $(IJ)$ est parallèle au plan $(ABC)$' },
        },
        {
          kind: 'attention',
          label: 'La droite témoin doit être dans le plan',
          text:
            'Une droite parallèle à $(IJ)$ ne prouve rien si elle n\'est pas une droite du plan : elle ' +
            'pourrait le percer. Et « aucun point commun » ou « dans deux faces parallèles » ne prouve ' +
            'jamais que deux droites sont parallèles. Elles pourraient être gauches.',
        },
        {
          kind: 'atelier',
          tag: 'droite-temoin-widget',
          label: 'Manipule toi-même : la droite témoin',
          caption:
            'Choisis une droite et un plan : les droites du cube parallèles à la droite s\'allument. En ' +
            'vert, celles qui sont dans le plan : les vraies témoins. En rouge pointillé, celles qui sont ' +
            'hors du plan et ne prouvent rien. En mode « Deux plans », il faut deux témoins sécantes pour ' +
            'conclure que les plans sont parallèles.',
        },
        {
          kind: 'entrainement',
          title: 'Démontrer un parallélisme',
          generatorId: 'gen103',
          description: [
            'Sur un solide en perspective cavalière, démontre qu\'une droite est parallèle à un plan, ou ' +
              'que deux plans sont parallèles. Choisis le critère du cours et la ou les droites témoins. ' +
              'Justifie ensuite chaque parallélisme (rectangle, parallélogramme, droite des milieux).',
            'Variante « Trois points alignés » : sur une pyramide SABC, démontre que trois points I, J, K ' +
              'sont alignés. Ils sont communs à deux plans sécants, donc sur leur droite d\'intersection. ' +
              'Dans le cas particulier d\'un côté parallèle à la base, conclus par le théorème du toit.',
          ],
          chantier: '4e',
          whereLabel: '4e → « 103. Démontrer un parallélisme »',
        },
        {
          kind: 'application',
          titre: 'Poser un sol bien horizontal avec un niveau',
          domaines: ['Construction', 'Bricolage'],
          text:
            'Un carreleur doit poser un sol bien horizontal. Il pose son **niveau à bulle** sur la dalle. ' +
            'Si la bulle est au centre, la droite le long du niveau est horizontale. ' +
            'Elle est donc parallèle au plan horizontal. Mais une seule droite ne suffit pas : ' +
            'la dalle peut encore pencher dans l\'autre sens. ' +
            'Le carreleur tourne alors son niveau et le pose en croix. ' +
            'Il vérifie ainsi deux droites **sécantes** de la dalle. ' +
            'Si toutes les deux sont horizontales, le plan de la dalle est parallèle au plan horizontal. ' +
            'C\'est le critère de ce point. Deux droites parallèles ne suffiraient pas : ' +
            'la dalle pourrait pencher entre elles. Certains niveaux ont une bulle ronde, dans une petite fiole. ' +
            'Ils contrôlent les deux directions d\'un seul coup.',
        },
        {
          kind: 'methode',
          label: 'Les critères marchent aussi dans l\'autre sens',
          items: [
            'Si une droite $d$ est parallèle à un plan $\\alpha$, alors $\\alpha$ contient une droite parallèle à ' +
              '$d$. Prends un point $A$ de $\\alpha$. Le plan déterminé par $d$ et $A$ coupe $\\alpha$ suivant une ' +
              'droite qui passe par $A$. Elle est dans le même plan que $d$, sans point commun avec elle : elle est ' +
              'parallèle à $d$.',
            'Si deux plans sont parallèles, chaque droite de l\'un est parallèle à l\'autre plan : elle ne peut ' +
              'pas le rencontrer.',
          ],
        },
        {
          kind: 'attention',
          label: 'Vrai ou faux ? Des phrases qui piègent',
          text: 'Teste toujours une phrase sur un solide que tu connais bien, comme le cube $ABCDEFGH$.',
          items: [
            '« Par un point, il ne passe qu\'une seule droite parallèle à un plan. » Faux. Par $E$, les droites ' +
              '$(EF)$, $(EH)$ et $(EG)$ sont toutes parallèles au plan $(ABC)$.',
            '« Deux plans parallèles à une même droite sont parallèles. » Faux : $(ABC)$ et $(DCG)$ sont tous les ' +
              'deux parallèles à $(EF)$. Pourtant, ils se coupent suivant $(DC)$.',
            '« Un plan qui contient une droite parallèle à un autre plan est parallèle à cet autre plan. » Faux : ' +
              '$(ABG)$ contient $(AB)$, parallèle au plan $(EFG)$. Pourtant, $(ABG)$ coupe $(EFG)$ suivant $(HG)$.',
            '« Deux droites parallèles à une même troisième droite sont parallèles entre elles. » Vrai, comme ' +
              'dans le plan. Elles peuvent aussi être confondues.',
            '« Deux plans parallèles à un même troisième plan sont parallèles entre eux. » Vrai aussi, ou ' +
              'confondus.',
          ],
        },
        { kind: 'video', title: 'Critères de parallélisme dans l\'espace', youtubeId: 'xhw2N494BuQ' },
      ],
    },

    {
      id: 'point-de-percee',
      number: 8,
      title: 'Point de percée d\'une droite dans un plan',
      kicker: 'un plan auxiliaire pour ramener un problème 3D à une intersection 2D',
      titreCourt: 'Point de percée',
      partie: 'Constructions sur un solide',
      // Redécoupage du 17/12/2026 (synthèses 8 et 9 du manuel) : l'ancien point `percee` « Point de percée et
      // intersection de deux plans » est coupé en deux. Ce point en est l'héritier principal (titre, « L'essentiel »,
      // première carte « S'entraîner ») ; la sous-partie « Intersection de deux plans » forme le point suivant.
      anciensIds: ['percee'],
      essentiel: [
        'Point de percée de d dans α : prends un plan auxiliaire π, qui contient d et coupe α. Trouve la droite b commune à π et α. Le point cherché est l\'intersection de d et b, coplanaires dans π.',
      ],
      enTroisPhrases: [
        'On cherche où une droite traverse un plan : son point de percée.',
        'Prends un plan en plus, qui contient la droite et coupe le plan donné.',
        'La droite commune à ces deux plans coupe la droite de départ au point de percée.',
      ],
      cartes: [
        { question: 'Quelles conditions doit remplir le plan auxiliaire π ?', reponse: 'Il contient la droite d et il est sécant au plan α.' },
        { question: 'À quoi le plan auxiliaire ramène-t-il le problème ?', reponse: 'À l\'intersection de deux droites coplanaires : d et la droite b commune à π et α.' },
        { question: 'On connaît les pieds $M_1$ et $N_1$ de deux points $M$ et $N$. Où la droite $(MN)$ perce-t-elle le sol ?', reponse: 'Au point où $(MN)$ coupe $(M_1N_1)$ : les deux droites sont dans le même plan vertical.' },
      ],
      origineCartes: ['percee:0', 'percee:1', null],
      origineBlocs: ['percee:0', 'percee:1', 'percee:2', 'percee:3', 'percee:4', 'percee:5', null, null, 'percee:13', null],
      blocks: [
        {
          kind: 'para',
          text:
            'Quand une droite d traverse un plan α, elle le fait en un point : son **point de percée**. ' +
            'Ce point n\'est en général pas facile à trouver sur le dessin. La méthode classique ' +
            'construit un **plan auxiliaire** π : un plan en plus, qui sert d\'outil. On le choisit pour ' +
            'qu\'il contienne d et qu\'il coupe α. La droite commune à π et à α ramène alors le problème ' +
            'à une simple intersection de deux droites coplanaires.',
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'planeSketch',
            width: 260,
            height: 180,
            planes: [
              { points: [{ x: 20, y: 155 }, { x: 190, y: 145 }, { x: 215, y: 95 }, { x: 45, y: 105 }], style: 'plan' },
              { points: [{ x: 55, y: 28 }, { x: 175, y: 18 }, { x: 158, y: 142 }, { x: 38, y: 152 }], style: 'planDashed' },
            ],
            lines: [
              { points: [{ x: 95, y: 22 }, { x: 118, y: 150 }], tone: 'accent' },
              { points: [{ x: 68, y: 140 }, { x: 148, y: 126 }], tone: 'good' },
            ],
            points: [{ x: 115, y: 132, tone: 'ink' }],
            freeLabels: [
              { x: 99, y: 16, text: 'd', tone: 'accent' },
              { x: 152, y: 122, text: 'b', tone: 'good' },
              { x: 200, y: 90, text: 'π', tone: 'plan' },
              { x: 26, y: 150, text: 'α', tone: 'plan' },
              // Déplacé sous le point et vers la gauche (était 90,150, puis 122,128 avant ça) :
              // à 90,150 le texte était traversé par la droite d (qui se termine en 118,150) et
              // frôlé par l'extrémité gauche de b (68,140) — constaté à l'écran. En 35,172, le
              // texte passe sous les deux extrémités de droites, dans la marge basse du cadre.
              { x: 35, y: 172, text: 'point de percée', tone: 'ink' },
            ],
            caption:
              'π contient d et coupe α suivant b. Le point de percée cherché est l\'intersection ' +
              'de d et b, coplanaires dans π',
          },
        },
        {
          kind: 'methode',
          label: 'Méthode — point de percée de d dans α',
          items: [
            'Choisis un plan auxiliaire π qui **contient d** et qui est **sécant à α**. Le choix ' +
              'dépend des données du problème.',
            'Trouve la droite b, commune aux plans π et α.',
            'Le point cherché, s\'il existe, est l\'intersection des droites d et b. C\'est un ' +
              'problème 2D : d et b sont maintenant coplanaires dans π.',
          ],
        },
        {
          kind: 'exemple',
          badge: 'point de percée hors du solide',
          formula: 'Dans le cube ABCDEFGH, J est le milieu de [BF]. Trouve le point de percée de (AJ) dans le plan (EFGH).',
          steps: [
            { tag: 'plan auxiliaire', text: 'la face avant (ABFE) contient (AJ)' },
            { tag: 'droite commune', text: '(ABFE) coupe (EFGH) suivant (EF)' },
            { tag: 'intersection 2D', text: 'dans le plan (ABFE), (AJ) et (EF) se coupent en un point K' },
            { tag: 'position de K', text: 'les triangles JBA et JFK ont les mêmes angles : opposés par le sommet en J, droits en B et F. De plus, JB = JF. Ils sont donc égaux, et FK = AB = EF' },
          ],
          result: { tag: 'résultat', text: 'K est sur le prolongement de [EF], au-delà de F, avec F milieu de [EK]. Il est en dehors du cube' },
        },
        {
          kind: 'astuce',
          label: 'Choisir le plan auxiliaire',
          text:
            'Si d est dans une face du solide, cette face est souvent le meilleur choix. Sa droite ' +
            'commune avec α se lit sur le dessin. Sinon, prends un plan qui contient d et un sommet bien ' +
            'choisi : souvent un plan diagonal. Pour trouver sa droite commune b avec α, repère deux ' +
            'points communs. S\'il en manque un, construis-le. C\'est la rencontre de deux droites ' +
            'tracées dans une même face : l\'une dans π, l\'autre dans α. Ne prends jamais pour point de ' +
            'percée l\'endroit où d croise une arête sur le dessin. En effet, d et cette arête sont ' +
            'souvent gauches.',
        },
        {
          kind: 'atelier',
          tag: 'plan-auxiliaire-widget',
          label: 'Manipule toi-même : le plan auxiliaire',
          caption:
            'Choisis une droite d, un plan α, puis un plan auxiliaire π. Ce peut être un plan du cube, ou ' +
            'le plan qui contient d et un sommet. Un plan qui ne contient pas d est refusé, avec la ' +
            'raison. Sinon, l\'atelier trace la droite b commune à π et α. Il trace ensuite le point de ' +
            'percée, intersection de d et b, qui peut tomber hors du cube. Le réglage de départ reproduit ' +
            'l\'exemple de (AJ).',
        },
        {
          kind: 'exemple',
          badge: 'une perche au-dessus du sol',
          formula:
            'Une perche droite est tenue en l\'air, au-dessus d\'un sol plat. Ses deux bouts sont $M$ et $N$. On ' +
            'connaît leurs pieds $M_1$ et $N_1$ : les points du sol juste en dessous. Où la droite $(MN)$ perce-t-elle ' +
            'le sol ?',
          steps: [
            {
              tag: 'plan auxiliaire',
              text: 'le plan vertical qui contient $(MN)$. Il contient aussi les verticales $(MM_1)$ et $(NN_1)$.',
            },
            { tag: 'droite commune', text: 'ce plan vertical coupe le sol suivant la droite $(M_1N_1)$.' },
            {
              tag: 'intersection 2D',
              text: 'dans le plan vertical, $(MN)$ et $(M_1N_1)$ se coupent en un point $P$. Il faut souvent les prolonger.',
            },
          ],
          result: {
            tag: 'résultat',
            text:
              '$P$ est le point de percée de $(MN)$ dans le sol. Si $M$ et $N$ sont à la même hauteur, $(MN)$ est ' +
              'parallèle à $(M_1N_1)$ : elle ne perce pas le sol.',
          },
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'planeSketch',
            width: 320,
            height: 200,
            planes: [{ points: [{ x: 20, y: 180 }, { x: 230, y: 180 }, { x: 290, y: 100 }, { x: 80, y: 100 }], style: 'ground' }],
            lines: [
              { points: [{ x: 60, y: 60 }, { x: 60, y: 160 }], tone: 'faint', dashed: true },
              { points: [{ x: 160, y: 95 }, { x: 160, y: 130 }], tone: 'faint', dashed: true },
              { points: [{ x: 60, y: 160 }, { x: 160, y: 130 }], tone: 'good' },
              { points: [{ x: 160, y: 130 }, { x: 213.8, y: 113.8 }], tone: 'good', dashed: true },
              { points: [{ x: 60, y: 60 }, { x: 160, y: 95 }], tone: 'accent' },
              { points: [{ x: 160, y: 95 }, { x: 213.8, y: 113.8 }], tone: 'accent', dashed: true },
            ],
            points: [
              { x: 60, y: 60, label: 'M', tone: 'accent', labelDx: -16, labelDy: -4 },
              { x: 160, y: 95, label: 'N', tone: 'accent', labelDx: -4, labelDy: -10 },
              { x: 60, y: 160, label: 'M₁', tone: 'good', labelDx: -22, labelDy: 14 },
              { x: 160, y: 130, label: 'N₁', tone: 'good', labelDx: -6, labelDy: 18 },
              { x: 213.8, y: 113.8, label: 'P', tone: 'ink', labelDx: 8, labelDy: -6 },
            ],
            freeLabels: [{ x: 236, y: 172, text: 'sol', tone: 'ink' }],
            caption:
              'le plan vertical de la perche coupe le sol suivant $(M_1N_1)$. Prolongée, la perche perce le sol en ' +
              '$P$, sur $(M_1N_1)$ prolongée',
          },
        },
        {
          kind: 'entrainement',
          title: 'Point de percée par plan auxiliaire',
          generatorId: 'gen102',
          description: [
            'Sur un solide en perspective cavalière, construis pas à pas le point où une droite perce un ' +
              'plan. Choisis un plan auxiliaire qui contient la droite. Trouve sa droite commune avec le ' +
              'plan, parfois grâce à un point construit. Désigne enfin le point de percée, qui peut tomber ' +
              'hors du solide.',
          ],
          chantier: '4e',
          whereLabel: '4e → « 102. Point de percée par plan auxiliaire »',
        },
        { kind: 'video', title: 'Point de percée d\'une droite dans un plan', youtubeId: '0Q6klZkRfcQ' },
      ],
    },

    {
      id: 'intersection-plans',
      number: 9,
      title: 'Intersection de deux plans',
      kicker: 'deux points communs, ou un point commun et une direction : le théorème du toit',
      titreCourt: 'Intersection de deux plans',
      partie: 'Constructions sur un solide',
      // Né du redécoupage du 17/12/2026 : la sous-partie « Intersection de deux plans » de l'ancien point `percee`
      // (blocs 6 à 12 et la carte gen134). Le sous-titre garde son texte : c'est la clé des sous-parties du carnet.
      essentiel: [
        'Intersection de deux plans sécants : trouve deux points distincts communs aux deux plans. Ou trouve un point commun et la direction de la droite. Le théorème du toit donne cette direction : parallèle aux deux droites parallèles que contiennent les plans.',
      ],
      enTroisPhrases: [
        'On cherche la droite commune à deux plans sécants.',
        'Il suffit de deux points communs, ou d\'un point commun et d\'une direction.',
        'Le théorème du toit donne cette direction quand les plans contiennent deux droites parallèles.',
      ],
      cartes: [
        { question: 'Que faut-il pour trouver la droite d\'intersection de deux plans ?', reponse: 'Deux points distincts communs aux deux plans.' },
        { question: 'Quelle est l\'intersection des plans (ACGE) et (BDHF) du cube ?', reponse: 'La droite (OO′), qui joint le centre O de ABCD et le centre O′ de EFGH.' },
        { question: 'Que dit le théorème du toit ?', reponse: 'Deux plans sécants contiennent deux droites parallèles : leur droite d\'intersection est parallèle à ces deux droites.' },
        { question: 'Trois points sont chacun dans deux plans sécants. Pourquoi sont-ils alignés ?', reponse: 'Ils sont tous sur la droite d\'intersection des deux plans.' },
      ],
      origineCartes: ['percee:2', 'percee:3', null, null],
      origineBlocs: ['percee:6', 'percee:7', 'percee:8', 'percee:9', 'percee:10', 'percee:11', 'percee:12', null, null, 'percee:14', null],
      blocks: [
        { kind: 'subheading', text: 'Intersection de deux plans' },
        {
          kind: 'para',
          text:
            'Pour trouver la droite commune à deux plans sécants, il suffit de trouver deux points ' +
            'distincts, communs aux deux plans.',
        },
        {
          kind: 'methode',
          label: '2 méthodes',
          items: [
            'Repère **deux points distincts** dont tu peux montrer qu\'ils sont chacun dans les deux ' +
              'plans. Parfois, ça revient à chercher les points de percée de deux droites d\'un plan dans ' +
              'l\'autre plan.',
            'Repère **un point commun** aux deux plans. Trouve ensuite la direction de la droite ' +
              'd\'intersection, grâce aux propriétés connues de la figure. Le plus souvent, c\'est le ' +
              'théorème du toit ci-dessous.',
          ],
        },
        {
          kind: 'methode',
          label: 'Théorème du toit',
          items: [
            'Deux plans sécants contiennent chacun une droite, et ces deux droites sont **parallèles**. ' +
              'Alors la droite d\'intersection des deux plans est **parallèle** à ces deux droites (ou ' +
              'confondue avec l\'une d\'elles).',
            'C\'est comme le faîtage d\'un toit (la ligne tout en haut). Les deux pans du toit ' +
              'contiennent les gouttières, qui sont parallèles. Le faîtage, leur droite commune, leur ' +
              'est parallèle.',
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — le théorème du toit',
          blocks: [
            { kind: 'para', text: 'Soit $\\alpha$ et $\\beta$ deux plans sécants suivant la droite $\\Delta$. Soit $d$ une ' +
              'droite de $\\alpha$ et $d\'$ une droite de $\\beta$, avec $d \\parallel d\'$. On montre que ' +
              '$\\Delta \\parallel d$.' },
            { kind: 'para', text: 'Si $d$ est aussi dans $\\beta$, elle est commune aux deux plans : $d = \\Delta$. Sinon, $d$ est ' +
              'parallèle à la droite $d\'$ du plan $\\beta$, sans y être incluse. Par le critère du point [[#parallelisme]], ' +
              'elle est parallèle à $\\beta$ : elle n\'a aucun point commun avec lui.' },
            { kind: 'para', text: 'Les droites $d$ et $\\Delta$ sont toutes les deux dans $\\alpha$. Or $\\Delta$ est dans ' +
              '$\\beta$, que $d$ ne rencontre pas : elles n\'ont donc aucun point commun. Coplanaires sans ' +
              'point commun, elles sont **parallèles**. On échange ensuite les rôles de $\\alpha$ et ' +
              '$\\beta$ : le même raisonnement montre que $\\Delta \\parallel d\'$.' },
          ],
        },
        {
          kind: 'exemple',
          badge: 'intersection de deux plans',
          formula: 'Trouve la droite d\'intersection des plans (ACGE) et (BDHF).',
          steps: [
            { tag: '1er point commun', text: 'O, centre de ABCD, est sur (AC) et sur (BD) : il appartient aux deux plans' },
            { tag: '2e point commun', text: 'O′, centre de EFGH, est sur (EG) et sur (FH) : il appartient lui aussi aux deux plans' },
          ],
          result: { tag: 'résultat', text: 'deux points communs distincts suffisent. Les plans se coupent suivant la droite verticale (OO′)' },
        },
        {
          kind: 'exemple',
          badge: 'un point commun et une direction',
          formula: 'Dans le cube ABCDEFGH, trouve la droite d\'intersection des plans (ABG) et (DCF).',
          steps: [
            { tag: 'les deux plans', text: '(ABG) est le plan du rectangle ABGH, (DCF) celui du rectangle DCFE' },
            { tag: 'un point commun', text: 'dans la face ADHE, la diagonale [AH] est dans (ABG) et la diagonale [DE] dans (DCF). Elles se coupent en P, le centre de cette face. P est donc dans les deux plans' },
            { tag: 'la direction', text: '(AB) est dans (ABG), (DC) dans (DCF), et (AB) ∥ (DC) (ABCD est un carré). Par le théorème du toit, la droite cherchée est parallèle à (AB)' },
          ],
          result: { tag: 'résultat', text: 'les plans se coupent suivant la parallèle à (AB) qui passe par P. Elle passe aussi par Q, le centre de la face BCGF' },
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — trois points alignés sur une pyramide',
          blocks: [
            {
              kind: 'para',
              text:
                'Dans la pyramide $SABC$, on place $M$ sur $[SA]$, $N$ sur $[SB]$ et $P$ sur $[SC]$, sans toucher ' +
                'les sommets. Les droites $(MN)$ et $(AB)$ se coupent en $I$. De même, $(NP)$ et $(BC)$ se coupent ' +
                'en $J$, et $(MP)$ et $(AC)$ en $K$. On montre que $I$, $J$ et $K$ sont alignés.',
            },
            {
              kind: 'para',
              text:
                '$I$ est sur $(MN)$, donc dans le plan $(MNP)$. Il est aussi sur $(AB)$, donc dans le plan $(ABC)$. ' +
                'De la même façon, $J$ et $K$ sont dans ces deux plans.',
            },
            {
              kind: 'para',
              text:
                'Ces deux plans sont distincts, car $M$ n\'est pas dans $(ABC)$. Ils ont le point commun $I$ : ils ' +
                'sont sécants. Leurs points communs sont tous sur leur droite d\'intersection (point [[#deux-plans]]). ' +
                'Donc $I$, $J$ et $K$ sont **alignés**.',
            },
            {
              kind: 'para',
              text:
                'Si seul $K$ n\'existe pas, c\'est que $(MP)$ est parallèle à $(AC)$. Le plan $(MNP)$ contient ' +
                '$(MP)$ et le plan $(ABC)$ contient $(AC)$. Par le théorème du toit, leur droite d\'intersection ' +
                '$(IJ)$ est parallèle à $(AC)$.',
            },
            {
              kind: 'para',
              text:
                'Si aucun des trois points n\'existe, $(MN)$ est parallèle à $(AB)$ et $(NP)$ à $(BC)$. Deux droites ' +
                'sécantes de $(MNP)$ sont parallèles à deux droites de $(ABC)$ : les deux plans sont parallèles ' +
                '(point [[#parallelisme]]).',
            },
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'planeSketch',
            width: 340,
            height: 210,
            lines: [
              { points: [{ x: 228.6, y: 20 }, { x: 146, y: 150.6 }], tone: 'ink' },
              { points: [{ x: 228.6, y: 20 }, { x: 254, y: 150.6 }], tone: 'ink' },
              { points: [{ x: 228.6, y: 20 }, { x: 313.7, y: 120.9 }], tone: 'ink' },
              { points: [{ x: 146, y: 150.6 }, { x: 254, y: 150.6 }, { x: 313.7, y: 120.9 }], tone: 'ink' },
              { points: [{ x: 146, y: 150.6 }, { x: 313.7, y: 120.9 }], tone: 'faint', dashed: true },
              { points: [{ x: 174.9, y: 104.9 }, { x: 241.3, y: 85.3 }, { x: 258.4, y: 55.3 }], tone: 'accent' },
              { points: [{ x: 174.9, y: 104.9 }, { x: 258.4, y: 55.3 }], tone: 'accent', dashed: true },
              { points: [{ x: 174.9, y: 104.9 }, { x: 20, y: 150.6 }], tone: 'accent', dashed: true },
              { points: [{ x: 146, y: 150.6 }, { x: 20, y: 150.6 }], tone: 'faint', dashed: true },
              { points: [{ x: 241.3, y: 85.3 }, { x: 184.4, y: 185.2 }], tone: 'accent', dashed: true },
              { points: [{ x: 254, y: 150.6 }, { x: 184.4, y: 185.2 }], tone: 'faint', dashed: true },
              { points: [{ x: 174.9, y: 104.9 }, { x: 77.5, y: 162.7 }], tone: 'accent', dashed: true },
              { points: [{ x: 146, y: 150.6 }, { x: 77.5, y: 162.7 }], tone: 'faint', dashed: true },
              { points: [{ x: 10, y: 148.5 }, { x: 214, y: 191.4 }], tone: 'good' },
            ],
            points: [
              { x: 228.6, y: 20, label: 'S', tone: 'ink', labelDx: 6, labelDy: -2 },
              { x: 146, y: 150.6, label: 'A', tone: 'ink', labelDx: -4, labelDy: -8 },
              { x: 254, y: 150.6, label: 'B', tone: 'ink', labelDx: 6, labelDy: 12 },
              { x: 313.7, y: 120.9, label: 'C', tone: 'ink', labelDx: 6, labelDy: 4 },
              { x: 174.9, y: 104.9, label: 'M', tone: 'accent', labelDx: -16, labelDy: -4 },
              { x: 241.3, y: 85.3, label: 'N', tone: 'accent', labelDx: 6, labelDy: 6 },
              { x: 258.4, y: 55.3, label: 'P', tone: 'accent', labelDx: 6, labelDy: -2 },
              { x: 20, y: 150.6, label: 'I', tone: 'good', labelDx: -2, labelDy: -8 },
              { x: 77.5, y: 162.7, label: 'K', tone: 'good', labelDx: -4, labelDy: 16 },
              { x: 184.4, y: 185.2, label: 'J', tone: 'good', labelDx: -4, labelDy: 16 },
            ],
            caption:
              '$I$, $J$ et $K$ sont à la fois dans le plan $(MNP)$ et dans le plan $(ABC)$ : ils sont sur leur ' +
              'droite d\'intersection, en vert',
          },
        },
        {
          kind: 'entrainement',
          title: 'Intersection de deux plans : un point et une direction',
          generatorId: 'gen134',
          description: [
            'Variante « Un point commun et une direction » : trouve un point commun à deux plans dans ' +
              'une même face. Trouve ensuite la direction de leur droite d\'intersection : elle est ' +
              'parallèle aux droites parallèles que contient chacun des plans. Trace enfin cette droite.',
          ],
          chantier: '4e',
          whereLabel: '4e → « 134. Intersection de deux plans par parallélisme »',
        },
        { kind: 'video', title: 'Intersection de deux plans', youtubeId: 'YxPl5ik_J5A' },
      ],
    },

    {
      id: 'section',
      number: 10,
      title: "Section plane d'un solide",
      kicker: 'chaque face traversée fournit exactement 2 sommets de la section',
      titreCourt: 'Section plane',
      partie: 'Constructions sur un solide',
      essentiel: [
        'Un plan qui traverse un solide convexe le coupe suivant **un seul polygone fermé**. Chaque face traversée apporte exactement **deux** sommets de la section.',
        'Deux coups, répétés jusqu\'à fermer le polygone. Un **segment direct** dès qu\'une face a ses 2 points connus. Sinon, un **point auxiliaire**, au croisement de deux droites d\'une même face. L\'une est dans le plan de coupe, l\'autre dans le plan de la face visée.',
        'Un seul point connu sur une face ne suffit jamais pour tracer son côté de section.',
      ],
      enTroisPhrases: [
        'Un plan qui coupe un solide dessine un polygone : la section.',
        'Si une face a deux points connus, relie-les par un segment.',
        'Un seul point connu sur une face ne suffit jamais : cherche un point en plus.',
      ],
      cartes: [
        { question: 'Combien de sommets de la section chaque face traversée apporte-t-elle ?', reponse: 'Exactement deux.' },
        { question: 'Une face n\'a qu\'un seul point de section connu : peut-on tracer son côté ?', reponse: 'Non : il faut les deux points de la même face avant de les relier.' },
        { question: 'Comment construit-on un point auxiliaire ?', reponse: 'On croise deux droites d\'une même face. L\'une est dans le plan de coupe, l\'autre dans le plan de la face visée.' },
        { question: 'Sur un parallélépipède, que dire des côtés de section sur deux faces opposées ?', reponse: 'Ils sont parallèles : un plan coupe deux plans parallèles suivant deux droites parallèles.' },
      ],
      blocks: [
        { kind: 'video', title: 'Section plane d\'un solide', youtubeId: '8gGPj3qd72I' },
        {
          kind: 'para',
          text:
            'Coupe un solide convexe (sans creux, comme un cube) par un plan qui ne touche aucun ' +
            'sommet. Tu obtiens toujours **un seul polygone fermé** : la section. Jamais deux morceaux ' +
            'séparés. Chaque face vraiment traversée y apporte **exactement deux sommets**. Le plan de ' +
            'coupe traverse toujours une face convexe en exactement deux points : jamais un seul, ' +
            'jamais trois.',
        },
        {
          kind: 'intuition',
          label: 'Comme trancher un pain',
          text:
            'Imagine une baguette de pain qu\'on coupe au couteau. Coupée bien droite, la tranche est ' +
            'presque un cercle. Couteau penché, la tranche s\'allonge et devient ovale. La forme de la ' +
            'coupe dépend de l\'**angle du couteau**, pas de la baguette seule. C\'est le même principe ' +
            'pour un solide. La forme de la section dépend de la façon dont le plan traverse le solide.',
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'solidCavaliere',
            size: 'large',
            sectionPolygon: {
              points: [
                { x: 70, y: 140 },
                { x: 170, y: 105 },
                { x: 205.36, y: 104.64 },
                { x: 105.36, y: 139.64 },
              ],
            },
            freePoints: [
              { x: 70, y: 140, label: 'P', tone: 'accent' },
              { x: 170, y: 105, label: 'Q', tone: 'accent' },
              { x: 205.36, y: 104.64, label: 'R', tone: 'accent' },
              { x: 105.36, y: 139.64, label: 'S', tone: 'accent' },
            ],
            caption: '4 arêtes verticales traversées → 4 points de section P, Q, R, S → un seul polygone fermé',
          },
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — exactement deux sommets par face traversée',
          blocks: [
            { kind: 'para', text: 'Le plan de coupe $\\pi$ ne passe par aucun sommet. Il traverse une face convexe, située dans le ' +
              'plan $\\varphi$. Les deux plans sont sécants : ils se coupent suivant une droite $\\ell$. La partie ' +
              'de la section qui est sur la face, c\'est la partie de $\\ell$ qui est dans la face.' },
            { kind: 'para', text: '**Au moins deux points.** $\\ell$ traverse la face : elle y entre en un point du bord. Elle en ' +
              'ressort en un autre point du bord.' },
            { kind: 'para', text: '**Pas plus de deux.** Supposons trois points $X$, $Y$ et $Z$ du bord sur $\\ell$, avec $Y$ entre ' +
              '$X$ et $Z$. $Y$ est sur un côté de la face. Comme la face est convexe, elle est tout entière d\'un ' +
              'même côté de la droite qui porte ce côté. $X$ et $Z$ sont donc de ce même côté, ou sur cette ' +
              'droite. Or $Y$, qui est entre eux, est sur la droite : $X$ et $Z$ y sont aussi. Alors $\\ell$ porte ' +
              'ce côté de la face et passe par ses sommets. C\'est impossible.' },
            { kind: 'para', text: 'La face apporte donc **exactement deux** sommets à la section, reliés par un côté.' },
          ],
        },
        {
          kind: 'methode',
          label: 'Méthode — 2 coups possibles, répétés jusqu\'à fermeture',
          items: [
            '**Segment direct** — dès qu\'une face a ses **2** points de section déjà connus, relie-les. ' +
              'Tu obtiens un côté du polygone de section.',
            '**Point auxiliaire** — quand plus aucune face n\'a ses 2 points connus, vise une face à ' +
              'moitié connue. Elle n\'a qu\'un seul point de section. Choisis **deux droites situées dans une même ' +
              'face**. L\'une est dans le **plan de coupe** : le plus souvent, un côté de section déjà ' +
              'tracé. L\'autre est dans le **plan de la face visée** : une arête de cette face, par ' +
              'exemple. Prolonge-les jusqu\'à leur intersection I. I est à la fois dans le plan de coupe ' +
              'et dans le plan de la face visée. La droite qui relie I au point déjà connu de cette face ' +
              'porte son côté de section. Elle coupe son arête au point manquant.',
            'Répète ces deux étapes jusqu\'à ce que **tous les côtés attendus** du polygone soient ' +
              'tracés : le polygone est alors fermé.',
          ],
        },
        {
          kind: 'attention',
          label: 'Un point auxiliaire doit être un point nouveau',
          text:
            'Croiser un côté déjà tracé avec une arête qui passe par l\'une de ses extrémités ne ' +
            'construit rien. Les deux droites se coupent en un point déjà connu ! Le point auxiliaire ' +
            'n\'est utile que s\'il est différent de tous les points déjà trouvés. Le plus souvent, il ' +
            'tombe en dehors du solide, sur le prolongement des droites.',
        },
        {
          kind: 'piege',
          label: 'Piège central — un seul point connu ne suffit jamais',
          text:
            'L\'erreur la plus fréquente de cet exercice ? Tracer directement le segment de section ' +
            'd\'une face qui n\'a **qu\'un seul** point de section connu ! Il faut toujours les deux ' +
            'points de la même face avant de pouvoir les relier.',
        },
        {
          kind: 'rappel',
          label: 'Une autre construction classique, par parallèles',
          items: [
            'Sur un **parallélépipède**, il existe une deuxième technique. Elle utilise les faces ' +
              'opposées, qui sont parallèles. Un plan coupe deux plans parallèles suivant deux droites ' +
              'parallèles. Par le point connu sur une face, trace la parallèle au côté de section ' +
              'tracé sur la face opposée. Elle coupe l\'arête cherchée exactement au bon endroit. ' +
              'Cette technique ne marche que grâce aux faces parallèles du parallélépipède. Le point ' +
              'auxiliaire par intersection, lui, marche aussi sur un tétraèdre.',
          ],
        },
        {
          kind: 'exemple',
          badge: '4 faces traversées',
          formula:
            'Le plan de coupe traverse les 4 arêtes verticales du parallélépipède ABCDEFGH. On connaît ' +
            'au départ P sur [AE] (arête avant gauche) et Q sur [BF] (arête avant droite). On connaît ' +
            'aussi R sur [CG] (arête arrière droite). Ils sont à trois hauteurs différentes.',
          steps: [
            { tag: '1 — segment direct', text: 'la face avant a ses 2 points connus (P et Q) → on trace [PQ].' },
            { tag: '2 — segment direct', text: 'la face droite a ses 2 points connus (Q et R) → on trace [QR].' },
            {
              tag: '3 — plus de segment direct disponible',
              text: 'la face arrière n\'a qu\'un point connu (R), la face gauche aussi (P).',
            },
            {
              tag: '4 — deux points auxiliaires dans le plan du sol',
              text:
                'croiser [QR] avec (CG) ne donnerait que R, déjà connu : aucun point nouveau. On passe ' +
                'par le plan de la base (ABCD). Dans la face avant, (PQ) et (AB) se coupent en I. Dans la ' +
                'face droite, (QR) et (BC) se coupent en J. I et J sont à la fois dans le plan de coupe et ' +
                'dans le plan de la base. (IJ) est donc leur droite commune.',
            },
            {
              tag: '5 — point auxiliaire de la face arrière',
              text:
                'dans le plan de la base, (IJ) et (CD) se coupent en K, hors du solide. K est dans le plan ' +
                'de coupe et dans le plan (CDHG). La droite (KR) porte donc le côté de section de la face ' +
                'arrière. Elle coupe l\'arête [DH] au point S.',
            },
          ],
          result: {
            tag: 'conclusion',
            text:
              'les 4 côtés [PQ], [QR], [RS] et [SP] ferment le polygone de section. Chaque face ' +
              'traversée y a bien apporté exactement 2 sommets. Contrôle : [RS] est parallèle à [PQ], ' +
              'car les faces avant et arrière sont parallèles.',
          },
        },
        {
          kind: 'exemple',
          badge: 'section d\'un tétraèdre par point auxiliaire',
          formula: 'Tétraèdre ABCD : P sur [AB], Q sur [AC], R sur [BD]. Construis la section par le plan (PQR).',
          steps: [
            { tag: '1 — face ABC, segment direct', text: 'P et Q sont connus → on trace [PQ]' },
            { tag: '2 — face ABD, segment direct', text: 'P et R sont connus → on trace [PR]' },
            { tag: '3 — face BCD : un seul point connu (R)', text: 'point auxiliaire : dans le plan (ABC), (PQ) est dans le plan de coupe et (BC) dans le plan (BCD). Elles se coupent en I, hors du solide' },
            { tag: '4 — côté de la face BCD', text: 'I est à la fois dans le plan de coupe et dans le plan (BCD). La droite (IR) porte donc le côté de section de cette face. Elle coupe [CD] en S' },
            { tag: '5 — face ACD, segment direct', text: 'Q et S sont connus → on trace [QS]' },
          ],
          result: { tag: 'résultat', text: 'la section est le quadrilatère PQSR : 4 faces traversées, 4 sommets' },
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'planeSketch',
            width: 380,
            height: 205,
            planes: [
              { points: [{ x: 85, y: 100 }, { x: 244, y: 148 }, { x: 248.2, y: 166.4 }, { x: 126, y: 150 }], style: 'plan' },
            ],
            lines: [
              { points: [{ x: 140, y: 20 }, { x: 30, y: 180 }, { x: 270, y: 180 }], tone: 'ink', closed: true },
              { points: [{ x: 140, y: 20 }, { x: 190, y: 130 }], tone: 'faint', dashed: true },
              { points: [{ x: 30, y: 180 }, { x: 190, y: 130 }], tone: 'faint', dashed: true },
              { points: [{ x: 270, y: 180 }, { x: 190, y: 130 }], tone: 'faint', dashed: true },
              { points: [{ x: 85, y: 100 }, { x: 244, y: 148 }], tone: 'accent' },
              { points: [{ x: 85, y: 100 }, { x: 126, y: 150 }], tone: 'accent', dashed: true },
              { points: [{ x: 244, y: 148 }, { x: 350, y: 180 }], tone: 'attn', dashed: true },
              { points: [{ x: 270, y: 180 }, { x: 350, y: 180 }], tone: 'faint', dashed: true },
              { points: [{ x: 350, y: 180 }, { x: 126, y: 150 }], tone: 'attn', dashed: true },
              { points: [{ x: 244, y: 148 }, { x: 248.2, y: 166.4 }], tone: 'accent', dashed: true },
            ],
            points: [
              { x: 140, y: 20, label: 'A', tone: 'ink', labelDx: 8, labelDy: -2 },
              { x: 30, y: 180, label: 'B', tone: 'ink', labelDx: -14, labelDy: 14 },
              { x: 270, y: 180, label: 'C', tone: 'ink', labelDx: -4, labelDy: 18 },
              { x: 190, y: 130, label: 'D', tone: 'ink', labelDx: 4, labelDy: -8 },
              { x: 85, y: 100, label: 'P', tone: 'accent', labelDx: -16, labelDy: 0 },
              { x: 244, y: 148, label: 'Q', tone: 'accent', labelDx: 6, labelDy: -6 },
              { x: 126, y: 150, label: 'R', tone: 'accent', labelDx: -6, labelDy: 18 },
              { x: 248.2, y: 166.4, label: 'S', tone: 'accent', labelDx: -16, labelDy: 6 },
              { x: 350, y: 180, label: 'I', tone: 'good', labelDx: 6, labelDy: 16 },
            ],
            caption:
              'point auxiliaire : (PQ) et (BC) se coupent en I, hors du tétraèdre. (IR) donne S sur ' +
              '[CD]. Les côtés cachés de la section sont en pointillés',
          },
        },
        {
          kind: 'exemple',
          badge: 'section triangulaire',
          formula: 'Dans le cube ABCDEFGH, P est sur [AB], Q sur [BC] et R sur [BF]. Construis la section par le plan (PQR).',
          steps: [
            { tag: 'trois segments directs', text: 'P et Q sont dans la face ABCD, Q et R dans BCGF, R et P dans ABFE. On trace [PQ], [QR] et [RP]' },
          ],
          result: { tag: 'résultat', text: 'la section est le triangle PQR : 3 faces traversées, 3 sommets, aucun point auxiliaire' },
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'solidCavaliere',
            size: 'large',
            sectionPolygon: {
              points: [
                { x: 130, y: 190 },
                { x: 187.68, y: 172.32 },
                { x: 170, y: 132 },
              ],
            },
            freePoints: [
              { x: 130, y: 190, label: 'P', tone: 'accent' },
              { x: 187.68, y: 172.32, label: 'Q', tone: 'accent' },
              { x: 170, y: 132, label: 'R', tone: 'accent' },
            ],
            vertexLabels: [
              { vertex: 'A', tone: 'ink' },
              { vertex: 'B', tone: 'ink' },
              { vertex: 'C', tone: 'ink' },
              { vertex: 'D', tone: 'ink' },
              { vertex: 'E', tone: 'ink' },
              { vertex: 'F', tone: 'ink' },
              { vertex: 'G', tone: 'ink' },
              { vertex: 'H', tone: 'ink' },
            ],
            caption: 'un plan qui coupe le coin B du cube traverse 3 faces : la section est un triangle',
          },
        },
        {
          kind: 'atelier',
          tag: 'section-cube-widget',
          label: 'Manipule toi-même : la section d\'un cube',
          caption:
            'Place trois points P, Q et R sur des arêtes du cube. Le plan (PQR) le coupe suivant un ' +
            'polygone, coloré en orange. Chaque face traversée apporte exactement deux sommets de la ' +
            'section. On obtient donc un triangle, un quadrilatère, un pentagone ou un hexagone selon le ' +
            'nombre de faces coupées. Fais tourner le cube pour voir la section sous tous les angles. ' +
            'Reviens ensuite à la vue cavalière du cours. Le réglage de départ reproduit l\'exemple ' +
            '« 4 faces traversées ».',
        },
        {
          kind: 'application',
          titre: 'Comment une imprimante 3D construit un objet, tranche par tranche',
          illustrations: [
            {
              kind: 'planeSketch',
              width: 320,
              height: 220,
              lines: [
                { points: [{ x: 100, y: 200 }, { x: 220, y: 200 }, { x: 180, y: 40 }, { x: 140, y: 40 }], tone: 'ink', closed: true },
                { points: [{ x: 107.5, y: 170 }, { x: 212.5, y: 170 }], tone: 'accent', dashed: true },
                { points: [{ x: 115, y: 140 }, { x: 205, y: 140 }], tone: 'accent', dashed: true },
                { points: [{ x: 122.5, y: 110 }, { x: 197.5, y: 110 }], tone: 'accent', dashed: true },
                { points: [{ x: 130, y: 80 }, { x: 190, y: 80 }], tone: 'accent', dashed: true },
                { points: [{ x: 60, y: 195 }, { x: 60, y: 45 }], tone: 'good', arrow: true },
              ],
              freeLabels: [
                { x: 213, y: 174, text: 'tranche', tone: 'accent' },
                { x: 40, y: 120, text: 'sens d\'impression', tone: 'good' },
              ],
              caption:
                "Le slicer coupe le modèle 3D par des plans horizontaux, à intervalles réguliers. " +
                "Chaque intersection donne le contour d'une tranche. Les tranches sont imprimées du " +
                'bas vers le haut, l\'une après l\'autre.',
            },
          ],
          text:
            "Une imprimante 3D ne dépose jamais un objet entier d'un coup. Elle le construit couche " +
            'par couche, en empilant des tranches horizontales très fines. Avant d\'imprimer, un ' +
            'logiciel (le « slicer », mot anglais pour « trancheur ») calcule la forme de **chaque** ' +
            'tranche. Il coupe le modèle 3D par un plan horizontal, à intervalles réguliers. C\'est ' +
            'exactement l\'opération que tu viens d\'apprendre dans ce point. Elle est répétée parfois ' +
            'plusieurs centaines de fois pour un seul objet. Plus les tranches sont fines, plus l\'objet ' +
            'final est lisse. Plus elles sont épaisses, plus l\'impression est rapide, mais l\'objet est ' +
            'alors « strié » (couvert de petites lignes).',
          domaines: ['Ingénierie', 'Fabrication'],
        },
        {
          kind: 'entrainement',
          title: "Section plane d'un solide",
          generatorId: 'gen40',
          description: [
            'Reconstruis peu à peu le polygone de section d\'un solide en perspective cavalière. ' +
              'Avance d\'un point ou d\'un segment à la fois. Trace un segment direct dès que 2 points d\'une face sont ' +
              'connus. Sinon, construis un point auxiliaire. Le dernier côté se referme tout seul. ' +
              'Variantes : un point donné à l\'intérieur d\'une face, ou des points donnés sur le ' +
              'prolongement d\'une arête (hors du solide). Autre variante : la section par un plan ' +
              'parallèle à un plan donné, construite à coups de parallèles. Le corrigé se termine par le ' +
              'tableau qui dit dans quelles faces sont les points.',
          ],
          chantier: '4e',
          whereLabel: "4e → « 40. Section plane d'un solide »",
        },
        {
          kind: 'para',
          text:
            'Sur un solide compliqué, on perd vite le fil. Tiens alors un **tableau des faces**, avec une colonne ' +
            'par face. Dans chaque colonne, écris les points de section qui sont dans le plan de cette face. Voici le ' +
            'tableau de l\'exemple « section d\'un tétraèdre par point auxiliaire ».',
        },
        {
          kind: 'featureTable',
          caption:
            'chaque point est écrit dans toutes les colonnes dont il est dans le plan. I est hors du solide, mais ' +
            'dans les plans (ABC) et (BCD)',
          headers: ['Plan (ABC)', 'Plan (ABD)', 'Plan (ACD)', 'Plan (BCD)'],
          rows: [
            ['$P$', '$P$', '$Q$', '$R$'],
            ['$Q$', '$R$', '$S$', '$I$'],
            ['$I$', '', '', '$S$'],
          ],
        },
        {
          kind: 'methode',
          label: 'Lire le tableau des faces',
          items: [
            'Une colonne a deux points de section qui sont sur la face : trace le segment qui les joint. C\'est un ' +
              'côté de la section.',
            'Une colonne n\'a qu\'un point sur la face : il faut un point de plus dans le plan de cette face. C\'est ' +
              'le rôle du point auxiliaire, comme $I$ pour le plan $(BCD)$.',
            'Un point auxiliaire s\'écrit dans deux colonnes : celle de la face où on le construit, et celle de la ' +
              'face visée.',
            'Quand chaque face traversée a ses deux sommets de section, la section est finie. Ici, ses côtés sont ' +
              '$[PQ]$, $[PR]$, $[RS]$ et $[QS]$.',
          ],
        },
        {
          kind: 'attention',
          label: 'Un solide avec un creux',
          text:
            'La règle « un seul polygone fermé » vaut pour un solide convexe, sans creux. Coupe une poutre en ' +
            'forme de L ou une marche d\'escalier : la section peut avoir un creux, elle aussi. Elle peut même être ' +
            'en plusieurs morceaux. Les deux coups de la méthode restent les mêmes, face par face.',
        },
      ],
    },

    {
      id: 'fenetre-durer',
      number: 11,
      title: 'La fenêtre de Dürer : le dispositif de la perspective centrale',
      kicker: 'vision monoculaire à travers une vitre quadrillée — un cadre popularisé par Dürer',
      titreCourt: 'La fenêtre de Dürer',
      partie: 'Perspective centrale et ombres',
      essentiel: [
        'La fenêtre de Dürer : le peintre regarde la scène d\'un seul œil (vision **monoculaire**) à travers une vitre quadrillée. Il reporte ensuite les endroits où les lignes de vision coupent le quadrillage.',
        'Un objet proche et petit et un objet éloigné et grand peuvent traverser la vitre au même endroit. Ils ont alors la même taille apparente.',
      ],
      enTroisPhrases: [
        'La fenêtre de Dürer montre comment un peintre dessine en perspective.',
        'Il regarde d\'un seul œil à travers une vitre quadrillée et reporte ce qu\'il voit.',
        'Un objet proche et petit peut avoir la même taille apparente qu\'un objet loin et grand.',
      ],
      cartes: [
        { question: 'Pourquoi le peintre ferme-t-il un œil ?', reponse: 'Pour que toute la scène se projette de façon cohérente sur une seule vitre plane : sa vision est monoculaire.' },
        { question: 'Que veut dire le mot « perspective » ?', reponse: 'Il vient du latin **perspectiva** : « voir au travers ».' },
      ],
      blocks: [
        { kind: 'video', title: 'La fenêtre de Dürer : le dispositif de la perspective centrale', youtubeId: 'JKYlaotG-8w' },
        {
          kind: 'para',
          text:
            'Les peintres de la Renaissance ont mis au point les règles de la perspective centrale. Ils ' +
            'utilisaient un **perspectographe** : un appareil qui aide à dessiner ce qu\'on voit. Le ' +
            'peintre allemand Dürer (1471–1528) l\'a décrit et dessiné en 1525. Il reprenait une idée ' +
            'déjà proposée par Alberti (le « voile », 1435). La « fenêtre de Dürer » est faite d\'un ' +
            'cadre en bois et d\'une vitre quadrillée. On la place devant la scène à représenter.',
        },
        {
          kind: 'para',
          text:
            'Le peintre regarde la scène à travers un « œilleton » (un petit trou), en fermant un œil. ' +
            'Sa vision est donc **monoculaire** : avec un seul œil. Ce qu\'il peint ne correspond jamais ' +
            'tout à fait à ce que voient ses deux yeux ensemble. Avec les deux yeux, on parle de vision ' +
            'binoculaire.',
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'planeSketch',
            width: 340,
            height: 200,
            lines: [
              { points: [{ x: 20, y: 100 }, { x: 280, y: 48 }], tone: 'accent' },
              { points: [{ x: 20, y: 100 }, { x: 280, y: 152 }], tone: 'accent' },
              { points: [{ x: 140, y: 60 }, { x: 140, y: 140 }], tone: 'ink' },
              { points: [{ x: 200, y: 64 }, { x: 200, y: 136 }], tone: 'good' },
              { points: [{ x: 280, y: 48 }, { x: 280, y: 152 }], tone: 'bad' },
            ],
            points: [{ x: 20, y: 100, tone: 'ink' }],
            freeLabels: [
              { x: 8, y: 116, text: 'œil', tone: 'ink' },
              { x: 128, y: 50, text: 'vitre', tone: 'ink' },
              { x: 172, y: 150, text: 'objet proche', tone: 'good' },
              { x: 255, y: 168, text: 'objet éloigné', tone: 'bad' },
            ],
            caption:
              'un objet proche et petit (vert) et un objet éloigné et grand (rouge) traversent la ' +
              'vitre exactement au même endroit. Ils ont donc la même taille apparente à travers la ' +
              'fenêtre',
          },
        },
        {
          kind: 'para',
          text:
            'Pourquoi ? Regarde l\'œil, l\'image d\'un bâton vertical sur la vitre et le bâton lui-même. ' +
            'Ils forment deux triangles de même sommet (l\'œil), dont les bases sont parallèles. Par le ' +
            'théorème de Thalès, vu en 3e, on trouve la taille de l\'image. Elle vaut **hauteur du ' +
            'bâton × distance œil–vitre ÷ distance œil–bâton**. Un bâton deux fois plus loin doit donc ' +
            'être deux fois plus grand pour avoir la même image.',
        },
        {
          kind: 'atelier',
          tag: 'fenetre-durer-widget',
          label: 'Manipule toi-même : la fenêtre de Dürer',
          caption:
            'Règle la distance et la hauteur de deux bâtons vus à travers la vitre de Dürer, avec un ' +
            'seul œil. Chaque rayon visuel coupe la vitre. L\'image d\'un bâton mesure hauteur × ' +
            '(distance œil–vitre) ÷ (distance œil–bâton). Appuie sur « Même taille apparente ». Un ' +
            'bâton deux fois plus loin doit être deux fois plus grand pour avoir la même image.',
        },
        {
          kind: 'para',
          text:
            'Le peintre repère où les lignes de vision, qui partent de l\'œil, coupent le quadrillage ' +
            'de la vitre. Il reporte ensuite ce qu\'il voit sur une feuille quadrillée identique. C\'est ' +
            'toute la méthode ! Le mot « perspective » vient d\'ailleurs du latin **perspectiva**, qui ' +
            'veut dire « voir au travers ».',
        },
        {
          kind: 'piege',
          label: 'Une vision volontairement appauvrie',
          text:
            'En fermant un œil, le peintre renonce à la vision binoculaire. C\'est la vision des deux ' +
            'yeux ensemble, qui perçoit un peu de relief. C\'est un choix nécessaire : toute la scène ' +
            'doit se projeter de la même façon sur une seule vitre plane.',
        },
        {
          kind: 'para',
          text:
            'Un appareil photo forme une image à travers son objectif. Cette image suit le même principe ' +
            'que celle qui se forme au fond de l\'œil, sur la rétine. Ce n\'est pas tout à fait pareil : ' +
            'le globe de l\'œil est rond, pas plat. Les règles de la perspective centrale se voient donc ' +
            'directement sur une photo.',
        },
        {
          kind: 'historique',
          titre: 'Avant Dürer, une expérience avec un miroir',
          text:
            "Près d'un siècle avant la vitre quadrillée de Dürer, l'architecte florentin **Filippo " +
            'Brunelleschi** fait une expérience, vers 1415. C\'est la toute première preuve que la ' +
            'perspective centrale peut se construire avec une précision mathématique. Il peint le ' +
            'baptistère de Florence sur un petit panneau de bois, percé d\'un trou au centre. Le ' +
            'spectateur regarde par ce trou, par l\'arrière du panneau, en tenant un miroir devant lui. ' +
            'Le reflet de la peinture se superpose exactement au vrai baptistère, visible au-dessus du ' +
            'miroir. L\'illusion est si parfaite que les spectateurs ne distinguent plus la peinture de ' +
            'la réalité. Cette expérience est plus qu\'un tour de magie. Elle prouve que l\'espace peut ' +
            'être projeté sur un plan selon des règles géométriques fixes, qu\'on peut vérifier.',
          image: {
            src: '/images/historique/brunelleschi.jpg',
            alt: 'Portrait de Filippo Brunelleschi',
            caption:
              'Filippo Brunelleschi (1377–1446), gravure sur cuivre de Nicolas de Larmessin, ' +
              'publiée en 1682 (Académie des Sciences et des Arts d\'Isaac Bullart).',
          },
        },
        {
          kind: 'historique',
          titre: 'Dürer dessine les machines à dessiner',
          text:
            'En 1525, le peintre allemand **Albrecht Dürer** publie un livre de géométrie pour les artistes : ' +
            '« Instruction sur la manière de mesurer ». Il y dessine plusieurs appareils pour dessiner en ' +
            'perspective. Il ne les a pas tous inventés. En 1435, Alberti décrivait déjà son « voile » dans son ' +
            'livre De pictura : un tissu fin, quadrillé, tendu entre l\'œil et la scène. Sur la gravure ci-dessous, ' +
            'un long fil tendu remplace le regard. Il part d\'un point fixe sur le mur, à droite : c\'est l\'œil. ' +
            'Un homme pose le bout du fil sur un point du luth. L\'autre repère où le fil traverse le cadre. Il ' +
            'reporte ce point sur un panneau fixé au cadre. Point après point, le luth apparaît en perspective ' +
            'centrale. Le mot « perspective » vient d\'ailleurs du verbe latin perspicere, « voir à travers ».',
          image: {
            src: '/images/historique/durer-luth.jpg',
            alt: 'Gravure de Dürer : deux hommes dessinent un luth à travers un cadre, avec un fil tendu',
            caption:
              'Albrecht Dürer, gravure sur bois de l\'« Instruction sur la manière de mesurer », 1525. Domaine ' +
              'public, via Wikimedia Commons.',
          },
        },
      ],
    },

    {
      id: 'point-de-fuite',
      number: 12,
      title: 'Point de fuite et construction en perspective centrale',
      kicker: 'les fuyantes parallèles convergent vers un même point de fuite, sur la ligne d\'horizon',
      titreCourt: 'Point de fuite',
      partie: 'Perspective centrale et ombres',
      essentiel: [
        'Des droites horizontales parallèles qui s\'éloignent (les **fuyantes**) semblent se couper en un même **point de fuite**. Ce point est sur la ligne d\'horizon, à la hauteur de l\'œil. Chaque direction a son propre point de fuite.',
        'Les droites parallèles à la vitre (verticales, horizontales de face) restent parallèles sur le dessin.',
        'Le milieu d\'un segment fuyant se trouve avec les diagonales de la face qui le contient. Il n\'est jamais au milieu de sa longueur dessinée.',
      ],
      enTroisPhrases: [
        'En perspective centrale, les droites qui s\'éloignent semblent se rejoindre.',
        'Ces **fuyantes** parallèles se coupent en un **point de fuite**, sur la ligne d\'horizon.',
        'Les droites parallèles à la vitre restent parallèles sur le dessin.',
      ],
      cartes: [
        { question: 'Où se trouve la ligne d\'horizon d\'une image ?', reponse: 'À la hauteur de l\'œil du peintre (ou de l\'objectif de l\'appareil photo).' },
        { question: 'Quelles droites gardent leur parallélisme en perspective centrale ?', reponse: 'Celles qui sont parallèles à la vitre : les verticales et les horizontales de face.' },
        { question: 'Comment trouver le vrai milieu d\'un segment fuyant ?', reponse: 'Par l\'intersection des diagonales de la face qui le contient.' },
        { question: 'Une boîte est vue par un coin. Combien de points de fuite ont ses arêtes horizontales ?', reponse: 'Deux, tous les deux sur la ligne d\'horizon. Ses arêtes verticales restent verticales.' },
      ],
      blocks: [
        {
          kind: 'intuition',
          label: 'Tu as déjà vu ça',
          text:
            'Tu as déjà vu cet effet cent fois, sans y penser. Les rails d\'une voie ferrée, ou les ' +
            'lignes blanches d\'une route, semblent se rapprocher. Ils semblent même se rejoindre tout ' +
            'là-bas, à l\'horizon. Pourtant, en réalité, les rails restent parallèles, à la même ' +
            'distance l\'un de l\'autre partout. C\'est ce point de rencontre apparent que la perspective ' +
            'centrale reproduit sur le papier.',
        },
        {
          kind: 'para',
          text:
            'La **ligne d\'horizon** d\'une peinture est à la hauteur de l\'œil du peintre. Sur une ' +
            'photo, elle est à la hauteur de l\'objectif.',
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'planeSketch',
            width: 340,
            height: 180,
            lines: [
              { points: [{ x: 10, y: 160 }, { x: 170, y: 70 }], tone: 'ink' },
              { points: [{ x: 330, y: 160 }, { x: 170, y: 70 }], tone: 'ink' },
              { points: [{ x: 50, y: 160 }, { x: 170, y: 70 }], tone: 'faint', dashed: true },
              { points: [{ x: 290, y: 160 }, { x: 170, y: 70 }], tone: 'faint', dashed: true },
              { points: [{ x: 0, y: 70 }, { x: 340, y: 70 }], tone: 'faint', dashed: true },
            ],
            points: [{ x: 170, y: 70, tone: 'accent' }],
            freeLabels: [
              { x: 130, y: 50, text: 'point de fuite', tone: 'accent' },
              { x: 128, y: 88, text: "ligne d'horizon", tone: 'ink' },
            ],
            caption:
              'en perspective centrale, des rails pourtant parallèles dans la réalité semblent se ' +
              'rejoindre en un seul point',
          },
        },
        {
          kind: 'para',
          text:
            'Prends des droites horizontales, parallèles entre elles, qui s\'éloignent de celui qui ' +
            'regarde : ce sont des **fuyantes**. Elles semblent se couper en un même point de cette ' +
            'ligne : leur **point de fuite**. Chaque direction a son propre point de fuite. Les droites ' +
            'parallèles à la vitre (les verticales, les horizontales de face) n\'en ont pas. Elles ' +
            'restent parallèles sur le dessin.',
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — des fuyantes parallèles ont un même point de fuite',
          blocks: [
            { kind: 'para', text: 'L\'œil est en $O$, devant une vitre plane. L\'image d\'une droite $d$ est la droite où le plan ' +
              'qui contient $O$ et $d$ coupe la vitre. Soit $d_1$ et $d_2$ deux droites parallèles, non ' +
              'parallèles à la vitre.' },
            { kind: 'para', text: 'Par $O$, il ne passe qu\'une seule parallèle $\\delta$ à $d_1$. Elle est aussi parallèle à ' +
              '$d_2$. Elle n\'est pas parallèle à la vitre : elle la perce en un point $F$.' },
            { kind: 'para', text: 'Le plan qui contient $O$ et $d_1$ contient aussi $\\delta$. En effet, $\\delta$ et $d_1$ sont deux ' +
              'parallèles, dont l\'une passe par $O$. Ce plan coupe donc la vitre suivant une droite qui ' +
              'passe par $F$ : l\'image de $d_1$ passe par $F$. Le même raisonnement vaut pour $d_2$.' },
            { kind: 'para', text: 'Les images de $d_1$ et de $d_2$ passent par le même point $F$, leur **point de fuite**. Si les ' +
              'droites sont horizontales, $\\delta$ est horizontale et passe par l\'œil. Alors $F$ est à la ' +
              'hauteur de l\'œil, sur la ligne d\'horizon.' },
          ],
        },
        {
          kind: 'para',
          text:
            'Les méthodes de construction viennent directement de ce principe. On les combine avec les ' +
            'propriétés déjà connues des plans, des droites et des figures planes. C\'est surtout le ' +
            'cas des propriétés du trapèze.',
        },
        {
          kind: 'methode',
          label: 'Exemple de construction — une maison et son toit',
          items: [
            'Dessine la façade en vraie grandeur. Elle est parallèle à la vitre : ses verticales et ses ' +
              'horizontales restent parallèles.',
            'Depuis chaque coin de la façade, trace la fuyante vers le point de fuite. Choisis la ' +
              'profondeur : les coins de la face arrière sont sur ces fuyantes. Cette face arrière est ' +
              'un rectangle plus petit, lui aussi de face.',
            'Le pignon avant est le triangle du toit, au-dessus de la façade. Son sommet S est sur la ' +
              'verticale qui passe par le centre de la façade, à la hauteur voulue. Ce centre est ' +
              'l\'intersection des diagonales de la façade.',
            'Le faîtage est une fuyante : trace-le de S vers le point de fuite. Il coupe la verticale ' +
              'du centre de la face arrière (trouvé par ses diagonales) au sommet S′ du pignon arrière. ' +
              'Relie enfin S′ aux coins du haut de la face arrière pour fermer le toit.',
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'planeSketch',
            width: 340,
            height: 190,
            lines: [
              { points: [{ x: 0, y: 50 }, { x: 340, y: 50 }], tone: 'faint', dashed: true },
              { points: [{ x: 174, y: 128 }, { x: 200, y: 50 }], tone: 'faint', dashed: true },
              { points: [{ x: 174, y: 89 }, { x: 200, y: 50 }], tone: 'faint', dashed: true },
              { points: [{ x: 141.5, y: 69.5 }, { x: 200, y: 50 }], tone: 'faint', dashed: true },
              { points: [{ x: 60, y: 170 }, { x: 160, y: 110 }], tone: 'faint' },
              { points: [{ x: 160, y: 170 }, { x: 60, y: 110 }], tone: 'faint' },
              { points: [{ x: 60, y: 170 }, { x: 109, y: 128 }], tone: 'faint', dashed: true },
              { points: [{ x: 109, y: 128 }, { x: 174, y: 128 }], tone: 'faint', dashed: true },
              { points: [{ x: 109, y: 128 }, { x: 109, y: 89 }], tone: 'faint', dashed: true },
              { points: [{ x: 60, y: 170 }, { x: 160, y: 170 }, { x: 160, y: 110 }, { x: 60, y: 110 }], tone: 'ink', closed: true },
              { points: [{ x: 160, y: 170 }, { x: 174, y: 128 }, { x: 174, y: 89 }, { x: 160, y: 110 }], tone: 'ink' },
              { points: [{ x: 60, y: 110 }, { x: 110, y: 80 }, { x: 160, y: 110 }], tone: 'accent' },
              { points: [{ x: 110, y: 80 }, { x: 141.5, y: 69.5 }, { x: 174, y: 89 }], tone: 'accent' },
            ],
            points: [
              { x: 200, y: 50, label: 'point de fuite', tone: 'accent', labelDx: -30, labelDy: -10 },
              { x: 110, y: 80, label: 'S', tone: 'accent', labelDx: -14, labelDy: -6 },
              { x: 141.5, y: 69.5, label: 'S′', tone: 'accent', labelDx: -6, labelDy: -10 },
            ],
            freeLabels: [{ x: 8, y: 44, text: "ligne d'horizon", tone: 'ink' }],
            caption:
              'façade en vraie grandeur, fuyantes vers le point de fuite, faîtage SS′ lui aussi ' +
              'fuyant. Les verticales restent parallèles',
          },
        },
        {
          kind: 'astuce',
          label: 'Trouver le milieu d\'une fuyante',
          text:
            'Sur le dessin, le milieu d\'un segment fuyant n\'est **pas** au milieu de sa longueur ' +
            'dessinée. La partie éloignée paraît plus courte. Trace plutôt les diagonales de la face ' +
            'qui le contient (un trapèze sur le dessin). Trace ensuite la parallèle aux côtés de face ' +
            'qui passe par leur intersection (une verticale pour un mur). Elle coupe le segment en son ' +
            'vrai milieu. C\'est la « propriété du trapèze » annoncée plus haut. Les diagonales d\'un ' +
            'rectangle se coupent en son centre, et ce point reste le bon malgré la perspective.',
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — le milieu d\'une fuyante par les diagonales',
          blocks: [
            { kind: 'para', text: 'Le rectangle $ABCD$ est dessiné en perspective centrale. Ses côtés $[AD]$ et $[BC]$ sont ' +
              'parallèles à la vitre ; $[AB]$ et $[DC]$ sont fuyants. Sur le dessin, la face devient un trapèze.' },
            { kind: 'para', text: 'Dans la réalité, les diagonales d\'un rectangle se coupent en son centre $O$. La parallèle à ' +
              '$(AD)$ qui passe par $O$ coupe $[AB]$ en son milieu $M$.' },
            { kind: 'para', text: 'Sur le dessin, chaque droite devient une droite. Un point commun à deux droites reste commun à ' +
              'leurs images. Donc l\'image de $O$ est l\'intersection des diagonales du trapèze. La parallèle ' +
              'à $(AD)$ qui passe par $O$ est parallèle à la vitre. Son image reste donc parallèle aux images ' +
              'de $[AD]$ et $[BC]$.' },
            { kind: 'para', text: 'Prends la parallèle aux côtés de face qui passe par l\'intersection des diagonales du trapèze. ' +
              'C\'est l\'image de la droite $(OM)$. Elle coupe donc le côté fuyant en l\'image du **vrai ' +
              'milieu** $M$ de $[AB]$.' },
          ],
        },
        {
          kind: 'atelier',
          tag: 'point-de-fuite-widget',
          label: 'Manipule toi-même : construire en perspective centrale',
          caption:
            'Déplace la ligne d\'horizon et le point de fuite : la maison se redessine en perspective ' +
            'centrale. Les verticales et les horizontales de la façade restent parallèles. Seules les ' +
            'fuyantes se rejoignent au point de fuite. Le faîtage est une fuyante. Le pignon arrière se ' +
            'place grâce aux diagonales de la face arrière. Active « Milieu en perspective » : le vrai ' +
            'milieu n\'est pas au milieu du dessin. Compare enfin avec la même maison en cavalière.',
        },
        {
          kind: 'attention',
          label: 'Deux perspectives, deux résultats différents',
          text:
            'Un même solide dessiné en perspective cavalière et en perspective à point de fuite ne ' +
            'donne jamais le même dessin ! La perspective cavalière garde le parallélisme des arêtes : ' +
            'deux arêtes parallèles le restent sur le papier. La perspective à point de fuite ne le ' +
            'garde que pour les droites parallèles à la vitre. Les fuyantes, elles, se rejoignent en ' +
            'leur point de fuite.',
        },
        {
          kind: 'historique',
          titre: 'Le premier manuel écrit de la perspective',
          text:
            "L'expérience de Brunelleschi restait une démonstration, pas une méthode qu'on peut " +
            'transmettre. C\'est l\'architecte et savant **Leon Battista Alberti** qui écrit enfin les ' +
            'règles précises de la perspective centrale. Il le fait dans son livre De pictura (1435), en latin, ' +
            'avec le principe du point de fuite que tu viens d\'étudier. Grâce à ce texte, toute une ' +
            'génération de peintres de la Renaissance applique ces règles. Ils n\'ont pas à les ' +
            'redécouvrir par essais et erreurs, comme Brunelleschi. En quelques dizaines d\'années, ' +
            'grâce surtout à Alberti, la perspective centrale devient la règle de la peinture ' +
            'occidentale.',
          image: {
            src: '/images/historique/alberti.jpg',
            alt: 'Statue de Leon Battista Alberti',
            caption:
              'Statue de Leon Battista Alberti par Giovanni Lusini, Florence. Photo : Frieda, ' +
              'CC BY-SA 3.0, via Wikimedia Commons.',
          },
        },
        {
          kind: 'methode',
          label: 'Compléter un carrelage, une rangée de poteaux, placer un objet',
          items: [
            'Un **carrelage** de carreaux carrés : les côtés qui s\'éloignent sont des fuyantes vers le ' +
              'point de fuite F. Les lignes des rangs, parallèles à la vitre, restent horizontales. Les ' +
              'diagonales des carreaux sont parallèles entre elles : elles ont **leur propre point de ' +
              'fuite** sur la ligne d\'horizon. Prolonge la diagonale d\'un carreau du 1er rang. Elle ' +
              'coupe les fuyantes aux coins des rangs suivants. On ne reporte jamais une profondeur ' +
              'mesurée sur le dessin.',
            'Une **rangée de poteaux** de même hauteur : les pieds et les sommets sont sur deux ' +
              'fuyantes. Elles se rejoignent au point de fuite. Chaque poteau reste vertical. Pour ' +
              'garder le même écart, joins le sommet d\'un poteau au **milieu** du suivant. Cette droite ' +
              'touche le sol au pied du poteau d\'après. Le milieu d\'un poteau se lit facilement. Un ' +
              'poteau est parallèle à la vitre, donc son milieu reste au milieu du dessin.',
            'Un **objet de face** placé plus loin (un panneau, une fenêtre) garde sa forme, mais ' +
              'rétrécit. Ses coins sont sur les fuyantes qui partent des coins de l\'objet de devant. ' +
              'Ses côtés restent horizontaux et verticaux.',
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'planeSketch',
            width: 340,
            height: 195,
            lines: [
              { points: [{ x: 0, y: 40 }, { x: 340, y: 40 }], tone: 'faint', dashed: true },
              { points: [{ x: 50, y: 180 }, { x: 130.0, y: 86.7 }], tone: 'ink' },
              { points: [{ x: 130.0, y: 86.7 }, { x: 170, y: 40 }], tone: 'faint', dashed: true },
              { points: [{ x: 110, y: 180 }, { x: 150.0, y: 86.7 }], tone: 'ink' },
              { points: [{ x: 150.0, y: 86.7 }, { x: 170, y: 40 }], tone: 'faint', dashed: true },
              { points: [{ x: 170, y: 180 }, { x: 170.0, y: 86.7 }], tone: 'ink' },
              { points: [{ x: 170.0, y: 86.7 }, { x: 170, y: 40 }], tone: 'faint', dashed: true },
              { points: [{ x: 230, y: 180 }, { x: 190.0, y: 86.7 }], tone: 'ink' },
              { points: [{ x: 190.0, y: 86.7 }, { x: 170, y: 40 }], tone: 'faint', dashed: true },
              { points: [{ x: 290, y: 180 }, { x: 210.0, y: 86.7 }], tone: 'ink' },
              { points: [{ x: 210.0, y: 86.7 }, { x: 170, y: 40 }], tone: 'faint', dashed: true },
              { points: [{ x: 50, y: 180 }, { x: 290, y: 180 }], tone: 'ink' },
              { points: [{ x: 98.0, y: 124 }, { x: 242.0, y: 124 }], tone: 'ink' },
              { points: [{ x: 118.6, y: 100 }, { x: 221.4, y: 100 }], tone: 'ink' },
              { points: [{ x: 130.0, y: 86.7 }, { x: 210.0, y: 86.7 }], tone: 'ink' },
              { points: [{ x: 50, y: 180 }, { x: 260, y: 40 }], tone: 'accent', dashed: true },
            ],
            points: [
              { x: 170, y: 40, label: 'F', tone: 'accent', labelDx: -4, labelDy: -10 },
              { x: 260, y: 40, label: 'V', tone: 'accent', labelDx: -4, labelDy: -10 },
            ],
            freeLabels: [{ x: 8, y: 32, text: "ligne d'horizon", tone: 'ink' }],
            caption:
              'carrelage en perspective centrale. Prolongée, la diagonale d\'un carreau du 1er rang ' +
              '(pointillé orange) passe par les coins des rangs suivants. Elle passe aussi par V, le point de fuite ' +
              'des diagonales. Les lignes des rangs restent horizontales',
          },
        },
        {
          kind: 'entrainement',
          title: 'Perspective centrale : point de fuite',
          generatorId: 'gen105',
          description: [
            'Construis sur une vitre quadrillée, avec la règle et l\'équerre. Trouve le point de fuite ' +
              'd\'une boîte et le 2e rang d\'un carrelage, grâce aux diagonales. Ou trouve le poteau ' +
              'suivant d\'une rangée. Place aussi un panneau plus loin sur les mêmes fuyantes. Repère ' +
              'enfin ce que la perspective centrale garde, ou non, par rapport à la cavalière.',
          ],
          chantier: '4e',
          whereLabel: '4e → « 105. Perspective centrale : point de fuite »',
        },
        {
          kind: 'methode',
          label: 'Deux points de fuite : un objet vu par un coin',
          items: [
            'Regarde une boîte par un de ses coins : aucune de ses faces n\'est parallèle à la vitre. Ses arêtes ' +
              'horizontales vont alors dans deux directions.',
            'Chaque direction a son point de fuite, $F_1$ ou $F_2$. Les deux sont sur la ligne d\'horizon, car ces ' +
              'arêtes sont horizontales.',
            'Les arêtes verticales restent verticales : elles sont parallèles à la vitre.',
            'Pour dessiner, trace d\'abord l\'arête verticale de devant. Relie ses deux bouts à $F_1$ et à $F_2$. ' +
              'Place les autres arêtes verticales sur ces fuyantes, puis relie leurs bouts aux points de fuite.',
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'planeSketch',
            width: 350,
            height: 175,
            lines: [
              { points: [{ x: 0, y: 40 }, { x: 350, y: 40 }], tone: 'faint', dashed: true },
              { points: [{ x: 192.4, y: 121.1 }, { x: 325, y: 40 }], tone: 'faint', dashed: true },
              { points: [{ x: 192.4, y: 70.4 }, { x: 325, y: 40 }], tone: 'faint', dashed: true },
              { points: [{ x: 149, y: 62.4 }, { x: 325, y: 40 }], tone: 'faint', dashed: true },
              { points: [{ x: 96.4, y: 117.7 }, { x: 27, y: 40 }], tone: 'faint', dashed: true },
              { points: [{ x: 96.4, y: 69.1 }, { x: 27, y: 40 }], tone: 'faint', dashed: true },
              { points: [{ x: 149, y: 62.4 }, { x: 27, y: 40 }], tone: 'faint', dashed: true },
              { points: [{ x: 96.4, y: 117.7 }, { x: 132.4, y: 157.9 }, { x: 192.4, y: 121.1 }], tone: 'ink' },
              { points: [{ x: 96.4, y: 69.1 }, { x: 132.4, y: 84.2 }, { x: 192.4, y: 70.4 }, { x: 149, y: 62.4 }], tone: 'ink', closed: true },
              { points: [{ x: 96.4, y: 117.7 }, { x: 96.4, y: 69.1 }], tone: 'ink' },
              { points: [{ x: 132.4, y: 157.9 }, { x: 132.4, y: 84.2 }], tone: 'accent' },
              { points: [{ x: 192.4, y: 121.1 }, { x: 192.4, y: 70.4 }], tone: 'ink' },
            ],
            points: [
              { x: 27, y: 40, label: 'F₂', tone: 'accent', labelDx: -6, labelDy: -10 },
              { x: 325, y: 40, label: 'F₁', tone: 'accent', labelDx: -6, labelDy: -10 },
            ],
            freeLabels: [{ x: 210, y: 32, text: "ligne d'horizon", tone: 'ink' }],
            caption:
              'une boîte vue par un coin. Les arêtes horizontales filent vers $F_1$ ou vers $F_2$, deux points de la ' +
              'ligne d\'horizon. L\'arête de devant, en orange, et les autres arêtes verticales restent verticales',
          },
        },
        {
          kind: 'methode',
          label: 'Un plan incliné : une rampe, un toit',
          items: [
            'Les bords d\'une rampe qui monte en s\'éloignant sont parallèles, mais pas horizontaux. Ils se rejoignent ' +
              'en un point de fuite $F\'$ situé **au-dessus** de la ligne d\'horizon.',
            '$F\'$ est à la verticale de $F$, le point de fuite des droites du sol qui vont dans la même direction. ' +
              'Ce sont par exemple les bords du sol sous la rampe.',
            'Une rampe qui descend en s\'éloignant a son point de fuite **en dessous** de la ligne d\'horizon. Sur ' +
              'un toit vu de côté, les deux pans ont ainsi deux points de fuite, l\'un au-dessus et l\'autre en ' +
              'dessous.',
            'Pourquoi ? Trace par l\'œil la parallèle à cette direction. Elle perce la vitre au point de fuite, ' +
              'comme dans la démonstration de ce point. Si la direction monte, cette parallèle monte aussi : elle ' +
              'perce la vitre plus haut que l\'œil.',
          ],
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'planeSketch',
            width: 340,
            height: 210,
            lines: [
              { points: [{ x: 0, y: 85 }, { x: 340, y: 85 }], tone: 'faint', dashed: true },
              { points: [{ x: 170, y: 85 }, { x: 170, y: 25 }], tone: 'attn', dashed: true },
              { points: [{ x: 115.5, y: 194.1 }, { x: 144.5, y: 136.1 }, { x: 195.5, y: 136.1 }, { x: 224.5, y: 194.1 }], tone: 'faint' },
              { points: [{ x: 144.5, y: 136.1 }, { x: 144.5, y: 104.1 }], tone: 'faint', dashed: true },
              { points: [{ x: 195.5, y: 136.1 }, { x: 195.5, y: 104.1 }], tone: 'faint', dashed: true },
              { points: [{ x: 144.5, y: 136.1 }, { x: 170, y: 85 }], tone: 'faint', dashed: true },
              { points: [{ x: 195.5, y: 136.1 }, { x: 170, y: 85 }], tone: 'faint', dashed: true },
              { points: [{ x: 115.5, y: 194.1 }, { x: 224.5, y: 194.1 }, { x: 195.5, y: 104.1 }, { x: 144.5, y: 104.1 }], tone: 'accent', closed: true },
              { points: [{ x: 144.5, y: 104.1 }, { x: 170, y: 25 }], tone: 'accent', dashed: true },
              { points: [{ x: 195.5, y: 104.1 }, { x: 170, y: 25 }], tone: 'accent', dashed: true },
            ],
            points: [
              { x: 170, y: 85, label: 'F', tone: 'ink', labelDx: 8, labelDy: 14 },
              { x: 170, y: 25, label: 'F′', tone: 'accent', labelDx: 8, labelDy: -4 },
            ],
            freeLabels: [
              { x: 8, y: 79, text: "ligne d'horizon", tone: 'ink' },
              { x: 232, y: 170, text: 'rampe', tone: 'accent' },
            ],
            caption:
              'les bords de la rampe montent en s\'éloignant : ils filent vers $F\'$, au-dessus de la ligne ' +
              'd\'horizon. Les bords du sol, juste en dessous, filent vers $F$, à la verticale de $F\'$',
          },
        },
        { kind: 'video', title: 'Point de fuite et construction en perspective centrale', youtubeId: '1ymYU_cBjVA' },
      ],
    },

    {
      id: 'ombre',
      number: 13,
      title: 'Ombre au soleil — projection parallèle',
      kicker: 'la direction n\'est jamais donnée en nombres — seulement par un exemple déjà résolu',
      titreCourt: 'Ombre au soleil',
      partie: 'Perspective centrale et ombres',
      essentiel: [
        'Au soleil, les rayons sont parallèles. La direction se lit sur un exemple déjà résolu. Par chaque point, on trace ensuite la parallèle à cette direction, jusqu\'au sol ou au premier obstacle.',
        'Le sens compte : une direction de sens opposé projette l\'ombre du mauvais côté. Et la verticale n\'est pas la direction du soleil.',
        'Sous une lampe, les rayons partent tous de la lampe (projection centrale). Les droites qui portent les ombres de poteaux verticaux passent toutes par le pied $L_0$ de la lampe. On les prolonge au-delà du pied des poteaux.',
      ],
      enTroisPhrases: [
        'Au soleil, on dessine l\'ombre d\'un objet par une projection parallèle.',
        'Les rayons sont parallèles : par chaque point, trace la parallèle jusqu\'au sol.',
        'Sous une lampe, les rayons partent tous de la lampe : c\'est une projection centrale.',
      ],
      cartes: [
        { question: 'Comment connaît-on la direction du soleil ?', reponse: 'Par un exemple déjà résolu : un point et son ombre déjà connue.' },
        { question: 'Au soleil, que dire des ombres de deux piquets verticaux ?', reponse: 'Elles sont parallèles.' },
        { question: 'Sous une lampe, par quel point passent les droites qui portent les ombres de deux poteaux ?', reponse: 'Par le pied $L_0$ de la lampe, juste sous elle : on prolonge les ombres au-delà du pied des poteaux.' },
        { question: 'Un rayon rencontre un obstacle avant le sol : où se forme l\'ombre ?', reponse: 'Sur le premier obstacle rencontré.' },
      ],
      blocks: [
        {
          kind: 'para',
          text:
            'Le soleil éclaire selon une **direction fixe**. Cette direction n\'est jamais donnée en ' +
            'nombres. Tu la trouves grâce à un exemple déjà résolu : un point et son ombre, sur ' +
            'le même dessin. Tu peux alors projeter n\'importe quel autre point : trouver ' +
            'son ombre. On parle de **projection parallèle**, car tous les rayons sont parallèles. Le ' +
            'raisonnement suit toujours les 4 mêmes temps.',
        },
        {
          kind: 'methode',
          label: 'Méthode — 4 temps',
          items: [
            'Trouve la direction du soleil, à partir de l\'exemple déjà résolu (le point et son ombre ' +
              'déjà connue).',
            'Pour chaque point à projeter, trace la droite parallèle à cette direction.',
            'Trouve où cette droite rencontre le sol. Ou bien le **premier** solide-obstacle placé ' +
              'avant le sol, sur lequel le rayon s\'arrête.',
            'Relie entre eux les points-ombres trouvés, pour reconstituer l\'ombre complète de l\'objet.',
          ],
        },
        {
          kind: 'astuce',
          label: 'Sur le dessin : passer par la trace au sol',
          text:
            'Sur un dessin en perspective, on ne voit pas tout seul le point où une droite oblique ' +
            '« rencontre le sol ». Le sol est lui aussi dessiné en perspective. Pour un bâton vertical, ' +
            'trace d\'abord **au sol**, depuis son pied, la parallèle à l\'ombre du piquet-exemple. Cette ' +
            'droite au sol s\'appelle la trace au sol du bâton. Trace ensuite, depuis le sommet du bâton, ' +
            'la parallèle à la direction du soleil. Ces deux droites sont coplanaires : elles sont dans ' +
            'le plan vertical qui contient le bâton et la direction du soleil. Leur intersection est ' +
            'l\'ombre du sommet.',
        },
        { kind: 'subheading', text: 'Le piège central — confondre la verticale et la vraie direction oblique' },
        {
          kind: 'illustrationGroup',
          items: [
            {
              kind: 'planeSketch',
              width: 120,
              height: 110,
              lines: [{ points: [{ x: 22, y: 22 }, { x: 92, y: 88 }], tone: 'good', arrow: true }],
              freeLabels: [{ x: 72, y: 30, text: '✓', tone: 'good' }],
              caption: 'direction correcte — oblique, vers le bas',
            },
            {
              kind: 'planeSketch',
              width: 120,
              height: 110,
              lines: [{ points: [{ x: 57, y: 18 }, { x: 57, y: 90 }], tone: 'bad', arrow: true }],
              freeLabels: [{ x: 72, y: 30, text: '✗', tone: 'bad' }],
              caption: 'piège — verticale (projection orthogonale)',
            },
            {
              kind: 'planeSketch',
              width: 120,
              height: 110,
              lines: [{ points: [{ x: 92, y: 88 }, { x: 22, y: 22 }], tone: 'bad', arrow: true }],
              freeLabels: [{ x: 72, y: 30, text: '✗', tone: 'bad' }],
              caption: 'piège — même droite, sens opposé',
            },
          ],
        },
        {
          kind: 'piege',
          label: 'Le sens compte, pas seulement la direction',
          text:
            'Une direction de sens **opposé** à la vraie direction du soleil reste parallèle à elle ! ' +
            'Mais elle projette l\'ombre du mauvais côté du piquet. Elle est donc refusée, exactement ' +
            'comme la confusion avec la verticale. Ce n\'est pas un simple test de parallélisme. Ici, la ' +
            'vérification tient compte du **sens**, pas seulement de la direction.',
        },
        {
          kind: 'illustration',
          illustration: {
            kind: 'planeSketch',
            width: 400,
            height: 220,
            planes: [
              { points: [{ x: 50, y: 190 }, { x: 270, y: 190 }, { x: 347.78, y: 112.22 }, { x: 127.78, y: 112.22 }], style: 'ground' },
            ],
            lines: [
              { points: [{ x: 141.21, y: 168.79 }, { x: 224.14, y: 175.86 }], tone: 'ink' },
              { points: [{ x: 141.21, y: 168.79 }, { x: 141.21, y: 78.79 }], tone: 'ink' },
              { points: [{ x: 224.14, y: 175.86 }, { x: 224.14, y: 120.86 }], tone: 'ink' },
              { points: [{ x: 141.21, y: 78.79 }, { x: 232.43, y: 147.57 }], tone: 'accent', arrow: true },
              { points: [{ x: 224.14, y: 120.86 }, { x: 279.89, y: 162.89 }], tone: 'accent', arrow: true },
              { points: [{ x: 232.43, y: 147.57 }, { x: 279.89, y: 162.89 }], tone: 'good', dashed: true },
            ],
            points: [
              { x: 141.21, y: 168.79, tone: 'ink' },
              { x: 224.14, y: 175.86, tone: 'ink' },
              { x: 141.21, y: 78.79, tone: 'ink' },
              { x: 224.14, y: 120.86, tone: 'ink' },
              { x: 232.43, y: 147.57, tone: 'good' },
              { x: 279.89, y: 162.89, tone: 'good' },
            ],
            freeLabels: [
              { x: 105, y: 68, text: 'piquet 1', tone: 'ink' },
              { x: 196, y: 112, text: 'piquet 2', tone: 'ink' },
              { x: 216, y: 185, text: 'ombre reconstituée', tone: 'good' },
            ],
            caption:
              'même direction pour les deux piquets → deux points-ombres. Reliés (en vert), ils ' +
              'reconstituent l\'ombre complète de la barre',
          },
        },
        {
          kind: 'exemple',
          badge: 'objet à 2 points',
          formula: 'Une barre rigide relie le sommet de deux piquets plantés dans le sol. Reconstitue son ombre complète.',
          steps: [
            { tag: '1 — direction', text: 'trouvée grâce à l\'exemple déjà résolu, sur le même dessin.' },
            {
              tag: '2 — piquet 1',
              text: 'depuis le sommet du piquet 1, droite parallèle à la direction du soleil → elle rencontre le sol au premier point-ombre.',
            },
            { tag: '3 — piquet 2', text: 'même construction, même direction, depuis le sommet du piquet 2 → second point-ombre.' },
          ],
          result: {
            tag: '4 — reconstitution',
            text: 'le segment qui relie les deux points-ombres est l\'ombre complète de la barre. Ce n\'est jamais l\'ombre de chaque piquet pris à part.',
          },
        },
        {
          kind: 'astuce',
          label: '3 variantes du même raisonnement',
          text: 'Le même raisonnement en 4 temps se décline en 3 variantes, selon ce que donne l\'énoncé.',
          items: [
            '**Un seul piquet, sol plat** — un seul point à projeter, choix direct.',
            '**Avec obstacles** — la direction n\'est confirmée qu\'une fois pour toute la scène. On ' +
              'projette le sommet du bâton. Le rayon s\'arrête au **premier** solide-obstacle qu\'il ' +
              'rencontre, et l\'ombre se forme sur lui. Si aucun obstacle n\'est sur son trajet, l\'ombre ' +
              'atteint le sol, comme sans obstacle.',
            '**Direction inconnue** — il faut d\'abord trouver la direction elle-même. Pour cela, ' +
              'utilise un sommet réel du solide et son ombre déjà connue. Ensuite seulement, tu projettes les ' +
              'autres sommets.',
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — au soleil, les ombres de deux poteaux verticaux sont parallèles',
          blocks: [
            { kind: 'para', text: 'Deux poteaux verticaux $[AA\']$ et $[BB\']$ sont plantés dans un sol plan, aux pieds $A$ et $B$. ' +
              'Les rayons du soleil sont tous parallèles. L\'ombre du poteau $[AA\']$ est dans le plan ' +
              '$\\pi_A$ qui contient le poteau et le rayon qui part de $A\'$. De même, celle de $[BB\']$ est ' +
              'dans le plan $\\pi_B$ du poteau et du rayon qui part de $B\'$.' },
            { kind: 'para', text: 'Le poteau $(AA\')$ et le rayon qui part de $A\'$ sont deux droites sécantes de $\\pi_A$. ' +
              'Elles sont parallèles au poteau $(BB\')$ (deux verticales) et au rayon qui part de $B\'$, deux ' +
              'droites de $\\pi_B$. Par le critère du point [[#parallelisme]], $\\pi_A$ et $\\pi_B$ sont parallèles (ou confondus).' },
            { kind: 'para', text: 'Le sol coupe ces deux plans parallèles suivant les droites qui portent les ombres. Par la ' +
              'propriété 1 du point [[#deux-plans]], ces droites sont **parallèles**. Elles peuvent aussi être confondues, ' +
              'si les deux poteaux sont dans un même plan de rayons.' },
          ],
        },
        {
          kind: 'rappel',
          label: 'Pour aller plus loin — l\'ombre d\'une lampe',
          items: [
            'Une lampe éclaire depuis un **point** : ses rayons ne sont plus parallèles, ils partent ' +
              'tous de la lampe. C\'est une **projection centrale**, comme la perspective des points [[#fenetre-durer,#point-de-fuite]], ' +
              'où les rayons partent de l\'œil.',
            'Conséquence visible : au soleil, les ombres de piquets verticaux sont parallèles entre ' +
              'elles. Sous un lampadaire, elles partent dans des directions différentes. Les droites qui ' +
              'les portent passent toutes par le pied du lampadaire (on les prolonge au-delà du pied des ' +
              'piquets). Les ombres elles-mêmes partent du côté opposé et ne l\'atteignent jamais.',
          ],
        },
        {
          kind: 'atelier',
          tag: 'ombre-soleil-lampe-widget',
          label: 'Manipule toi-même : soleil ou lampe ?',
          caption:
            'Éclaire trois piquets par le soleil, puis par une lampe. Au soleil, les rayons sont ' +
            'parallèles : les ombres le sont aussi. Chacune est proportionnelle à la hauteur de son ' +
            'piquet (c\'est une projection parallèle). Avec une lampe, les rayons partent d\'un même ' +
            'point. Les droites qui portent les ombres passent par le pied de la lampe (c\'est une ' +
            'projection centrale). Si la lampe est plus basse qu\'un piquet, l\'ombre de ce piquet ne ' +
            's\'arrête jamais.',
        },
        {
          kind: 'methode',
          label: 'Méthode — construire une ombre à la lampe',
          items: [
            'Repère la lampe L et son **pied** L₀ : le point du sol situé juste en dessous de la lampe.',
            'Pour le sommet S d\'un objet vertical, trace le rayon qui part de L et passe par S.',
            'Trace la **trace au sol** : la droite qui part de L₀ et passe par le pied de l\'objet. Le ' +
              'rayon et la trace sont dans le même plan vertical. Leur intersection est l\'ombre de S, ' +
              'du côté opposé à la lampe.',
            'Si l\'ombre rencontre un mur vertical, elle y monte **verticalement**. Elle part du point ' +
              'où la trace au sol touche le pied du mur. Elle monte jusqu\'au rayon qui part de L.',
            'Pour **retrouver la lampe** : prolonge deux ombres au-delà du pied de leur poteau. Elles se ' +
              'coupent en L₀. La lampe L est à la verticale de L₀. Elle est sur les rayons qui joignent ' +
              'chaque ombre au sommet de son poteau.',
          ],
        },
        {
          kind: 'exempleLibre',
          label: 'Démonstration — sous une lampe, les droites des ombres passent par L₀',
          blocks: [
            { kind: 'para', text: 'La lampe $L$ éclaire un sol plan. $L_0$ est le point du sol situé à la verticale de $L$. Un ' +
              'poteau vertical $[AA\']$ a son pied $A$ sur le sol, ailleurs qu\'en $L_0$.' },
            { kind: 'para', text: 'Les droites $(LL_0)$ et $(AA\')$ sont deux verticales distinctes, donc parallèles : elles ' +
              'déterminent un plan vertical $\\pi$. Ce plan contient $L$ et $A\'$, donc le rayon $(LA\')$. Il ' +
              'contient aussi l\'ombre $S$ du sommet $A\'$, au bout de ce rayon.' },
            { kind: 'para', text: '$\\pi$ coupe le sol suivant une droite. Elle contient les points $A$, $L_0$ et $S$, qui sont ' +
              'tous dans $\\pi$ et sur le sol. La droite qui porte l\'ombre $[AS]$ passe donc par $L_0$. C\'est ' +
              'vrai pour chaque poteau : les droites des ombres passent toutes par le pied de la lampe.' },
          ],
        },
        {
          kind: 'piege',
          label: 'Ne pas tracer les ombres parallèles',
          text:
            'Sous une lampe, les ombres de deux poteaux ne sont **pas** parallèles. Elles peuvent en ' +
            'avoir l\'air sur un petit dessin. Leurs droites se coupent au pied L₀ de la lampe. Et la trace au ' +
            'sol part de L₀, pas du point L dessiné en haut du mât.',
        },
        {
          kind: 'application',
          titre: 'Calculer l\'ombre portée d\'un panneau solaire avant de l\'installer',
          text:
            'Avant d\'installer des panneaux solaires sur un toit ou au sol, les ingénieurs font une ' +
            'vérification. Aucun panneau ne doit faire d\'ombre à son voisin quand le soleil est bas. ' +
            'Sinon, ce voisin produit moins d\'électricité. Ce calcul est **exactement** celui de ce ' +
            'point. On connaît la direction du soleil à un instant donné : son azimut (sa direction sur ' +
            'l\'horizon) et sa hauteur. Ces deux valeurs changent selon l\'heure, la date et la latitude ' +
            '(la position nord-sud sur la Terre). On connaît aussi la hauteur de chaque panneau. On ' +
            'projette alors son sommet au sol pour connaître la longueur et la position de son ombre. ' +
            'C\'est ce calcul qui fixe l\'espacement minimal entre deux rangées de panneaux, sur une ' +
            'grande installation solaire.',
          domaines: ['Énergie', 'Ingénierie'],
          image: {
            src: '/images/application/panneaux-solaires.jpg',
            alt: 'Panneaux solaires installés sur un toit',
            caption: 'Panneaux solaires sur un toit. Photo : Pujanak, domaine public, via Wikimedia Commons.',
          },
          illustrations: [
            {
              kind: 'planeSketch',
              width: 400,
              height: 220,
              lines: [
                { points: [{ x: 10, y: 200 }, { x: 390, y: 200 }], tone: 'ink' },
                { points: [{ x: 40, y: 200 }, { x: 126.6, y: 150 }], tone: 'accent' },
                { points: [{ x: 126.6, y: 150 }, { x: 263.95, y: 200 }], tone: 'attn', dashed: true },
                { points: [{ x: 263.95, y: 200 }, { x: 350.55, y: 150 }], tone: 'accent' },
              ],
              points: [{ x: 263.95, y: 200, label: 'espacement minimal', tone: 'good', labelDy: 18 }],
              freeLabels: [
                { x: 60, y: 175, text: 'panneau 1', tone: 'accent' },
                { x: 320, y: 175, text: 'panneau 2', tone: 'accent' },
                { x: 180, y: 195, text: 'ombre portée', tone: 'ink' },
                { x: 100, y: 125, text: 'soleil bas (≈20°)', tone: 'ink' },
              ],
              caption:
                "Avec le soleil bas (hauteur ≈ 20°), l'ombre du sommet du panneau 1 s'étend loin au " +
                "sol. Le panneau 2 ne peut commencer qu'à partir de là. Sinon, il serait lui-même à " +
                "l'ombre une partie de la journée. C'est la projection vue dans ce point, utilisée " +
                'pour fixer un espacement minimal.',
            },
          ],
        },
        {
          kind: 'entrainement',
          title: 'Ombre au soleil',
          generatorId: 'gen41',
          description: [
            'Retrouve la direction de la lumière à partir d\'un exemple déjà résolu. Projette ensuite un ' +
              'ou plusieurs points pour reconstituer une ombre. Elle est au sol, ou sur le premier ' +
              'solide-obstacle que le rayon rencontre. Construis enfin l\'ombre d\'un solide posé au sol : ' +
              'cube, caisse ou pyramide. Pars de l\'ombre d\'une arête ou d\'un piquet. Trace ensuite son contour.',
          ],
          chantier: '4e',
          whereLabel: '4e → « 41. Ombre au soleil »',
        },
        {
          kind: 'entrainement',
          title: 'Ombre à la lampe : projection centrale',
          generatorId: 'gen106',
          description: [
            'Les rayons partent tous de la lampe. Construis l\'ombre d\'un poteau, d\'un cube ou d\'un ' +
              'pavé, ou d\'un poteau dont l\'ombre monte sur un mur. Utilise le rayon qui part de la lampe, ' +
              'et la trace au sol qui passe par son pied. Ou retrouve la lampe à partir de deux ' +
              'ombres.',
          ],
          chantier: '4e',
          whereLabel: '4e → « 106. Ombre à la lampe : projection centrale »',
        },
        {
          kind: 'historique',
          titre: 'Mesurer la Terre avec deux ombres',
          text:
            'Vers 240 avant J.-C., **Ératosthène** dirige la grande bibliothèque d\'Alexandrie, en Égypte. ' +
            'Il apprend un fait curieux sur Syène (aujourd\'hui Assouan), plus au sud. ' +
            'Là-bas, à midi, le jour le plus long de l\'année, un bâton vertical n\'a pas d\'ombre. ' +
            'Le même jour, à Alexandrie, un bâton vertical a une ombre. ' +
            'Ératosthène fait la même hypothèse que toi dans ce point : les rayons du Soleil sont parallèles. ' +
            'À Alexandrie, ces rayons font avec le bâton un angle d\'un cinquantième de tour, environ $7{,}2^\\circ$. ' +
            'Les deux bâtons pointent vers le centre de la Terre. ' +
            'Ce même angle sépare donc les deux villes, vu du centre de la Terre. ' +
            'Le tour de la Terre vaut alors $50$ fois la distance entre les deux villes : ' +
            '$50 \\times 5\\,000 = 250\\,000$ stades. On ne connaît pas la longueur exacte de son stade. ' +
            'Son résultat est proche des $40\\,000$ km réels. ' +
            'Ce récit nous vient de Cléomède, un auteur grec qui écrit bien plus tard.',
        },
        { kind: 'video', title: 'Ombre au soleil : la projection parallèle', youtubeId: 'RCsxtZ_k8OQ' },
      ],
    },

    {
      id: 'revision',
      number: 14,
      title: 'Révision — quiz vrai/faux',
      kicker: '245 affirmations en 7 thèmes',
      titreCourt: 'Révision : vrai ou faux',
      partie: 'Perspective centrale et ombres',
      essentiel: [
        'Le quiz vrai/faux reprend tout le chapitre en 7 thèmes, dans l\'ordre des points. Le détective d\'erreurs cherche la ligne fausse d\'une copie.',
      ],
      enTroisPhrases: [
        'Ce point reprend tout le chapitre de géométrie dans l\'espace.',
        'Tu révises les positions de droites et de plans, les sections et la perspective.',
        'Le détective d\'erreurs t\'apprend à trouver la ligne fausse dans une copie.',
      ],
      cartes: [
        { question: 'Une copie conclut que deux droites sont sécantes parce que leurs traits se croisent sur le dessin. Quelle est l\'erreur ?', reponse: 'Un croisement des traits n\'est pas un point commun : des droites gauches semblent souvent se couper en perspective.' },
        { question: 'Une copie dessine une profondeur de 4 cm par une fuyante de 4 cm. Quelle est l\'erreur ?', reponse: 'La fuyante n\'est pas réduite : elle doit mesurer 2 cm, à 45°.' },
      ],
      blocks: [
        { kind: 'video', title: 'Synthèse du chapitre', youtubeId: 'y9OlAV4pqK4' },
        {
          kind: 'para',
          text:
            'Un quiz vrai/faux couvre tout le chapitre, en 7 thèmes qui suivent l\'ordre des points. ' +
            'Les thèmes : perspective cavalière ; plans et positions de deux droites ; position d\'une ' +
            'droite par rapport à un plan. Puis : plans, parallélisme et point de percée ; section ' +
            'plane ; perspective centrale ; ombres au soleil et à la lampe. Contrairement au chapitre ' +
            'sur les droites et cercles du plan, aucune affirmation ne porte sur une coordonnée. Elles ' +
            'testent les définitions et le raisonnement géométrique, jamais un calcul. Le quiz se trouve ' +
            'dans l\'onglet Réviser (synthèse).',
        },
        {
          kind: 'entrainement',
          title: "Détective d'erreurs : géométrie dans l'espace",
          generatorId: 'gen107',
          description: [
            'Un élève a travaillé sur un solide dessiné en perspective cavalière. Il a étudié la position ' +
              'de trois paires de droites, ou des données qui déterminent un plan. Ou bien il a construit ' +
              'une section, prouvé que deux plans sont parallèles, ou dessiné un pavé. Mais une ligne de ' +
              'sa copie est fausse. Ce peut être un croisement des traits pris pour un point commun, ou ' +
              'trois points alignés. Ce peut être un segment tracé sur une face qui ne contient qu\'un des ' +
              'deux points. Ou encore une droite témoin hors du plan, une fuyante non réduite ou mal ' +
              'inclinée… Trouve la ligne, nomme l\'erreur et corrige-la.',
          ],
          chantier: '4e',
          whereLabel: "4e → « 107. Détective d'erreurs : géométrie dans l'espace »",
        },
      ],
    },
  ],

  formulaire: {
    groups: [
      {
        title: 'Perspective cavalière',
        formulas: [
          { text: 'Axes $x$ et $z$ : conservés à l\'échelle réelle' },
          { text: 'Axe $y$ (profondeur) : direction à 45°, longueur $\\times \\dfrac{1}{2}$' },
          {
            text: 'Fuyante : longueur dessinée = profondeur réelle $\\div 2$, mesurée à la règle le long de la fuyante',
            condition: 'jamais « un carreau en diagonale » par centimètre : la diagonale d\'un carreau mesure environ $1{,}4$ cm',
          },
          { text: 'Pyramide droite : pied de la hauteur au croisement des diagonales de la base ; hauteur verticale, en vraie grandeur' },
          { text: 'Arêtes cachées : en pointillés' },
        ],
      },
      {
        title: 'Déterminer un plan',
        formulas: [
          { text: '3 points non alignés' },
          { text: 'une droite + un point extérieur' },
          { text: '2 droites sécantes' },
          { text: '2 droites parallèles distinctes' },
        ],
      },
      {
        title: 'Critères de parallélisme',
        formulas: [
          { text: 'Une seule parallèle : par un point donné, une seule parallèle à une droite donnée' },
          {
            text: 'Droite ∥ plan : $d \\parallel \\alpha$',
            condition: 'si $d \\parallel$ une droite de $\\alpha$ et si un point de $d$ n\'est pas dans $\\alpha$ (sinon $d$ est incluse)',
          },
          { text: 'Plan ∥ plan : 2 droites sécantes de l\'un, ∥ à 2 droites de l\'autre' },
          { text: 'Droites gauches : ni sécantes, ni parallèles (aucun plan commun)' },
          { text: 'Trois plans sécants deux à deux : intersections concourantes, parallèles ou confondues' },
        ],
      },
      {
        title: 'Deux plans, point de percée',
        formulas: [
          { text: 'Deux plans distincts : parallèles (aucun point commun) ou sécants suivant une droite' },
          { text: 'Deux noms pour un même plan : les trois points de l\'un sont dans l\'autre → plans confondus' },
          { text: 'Droite d\'intersection de deux plans : deux points communs distincts' },
          {
            text: 'Point commun construit : rencontre de deux droites tracées dans une même face, une de chaque plan',
            condition: 'jamais un simple croisement des traits sur le dessin',
          },
          { text: 'Un plan coupe deux plans parallèles suivant deux droites parallèles' },
          { text: 'Deux plans parallèles : toute droite qui coupe l\'un coupe l\'autre' },
          {
            text: 'Point de percée de $d$ dans $\\alpha$ : plan auxiliaire $\\pi$ qui contient $d$, droite $b$ commune à $\\pi$ et $\\alpha$, puis $d \\cap b$',
            condition: '$\\pi$ contient $d$ et coupe $\\alpha$',
          },
        ],
      },
      {
        title: 'Justifier un parallélisme',
        formulas: [
          { text: 'Côtés opposés d\'un parallélogramme (rectangle, carré) : parallèles' },
          { text: 'Droite des milieux : la droite qui joint les milieux de deux côtés d\'un triangle est parallèle au troisième côté' },
          { text: 'Milieux de deux côtés opposés d\'un parallélogramme : la droite qui les joint est parallèle aux deux autres côtés' },
          { text: 'Droite témoin : une droite **du plan**, parallèle à la droite étudiée' },
        ],
      },
      {
        title: 'Section plane d\'un solide',
        formulas: [
          { text: 'Chaque face traversée → exactement **2** sommets de la section' },
          { text: 'Résultat : toujours un seul polygone fermé' },
          {
            text: 'Point auxiliaire : intersection d\'une droite du plan de coupe et d\'une droite du plan de la face visée',
            condition: 'les deux droites dans une même face, et un point **nouveau**',
          },
          { text: 'Parallélépipède : deux faces opposées → deux côtés de section parallèles' },
        ],
      },
      {
        title: 'Perspective centrale',
        formulas: [
          { text: 'Ligne d\'horizon : à la hauteur de l\'œil (ou de l\'objectif)' },
          { text: 'Fuyantes horizontales parallèles entre elles → un même point de fuite, sur la ligne d\'horizon' },
          { text: 'Les droites parallèles à la vitre restent parallèles ; seules les fuyantes convergent' },
          { text: 'Milieu d\'une fuyante : par les diagonales de la face qui la contient' },
          { text: 'Carrelage : les diagonales des carreaux, parallèles entre elles, ont leur propre point de fuite sur la ligne d\'horizon' },
          { text: 'Rangée de poteaux : joindre le sommet d\'un poteau au milieu du suivant donne, au sol, le pied du poteau d\'après' },
        ],
      },
      {
        title: 'Ombre au soleil',
        formulas: [
          { text: 'Rayons parallèles : une seule direction pour toute la scène, lue sur un exemple déjà résolu' },
          {
            text: 'Ombre d\'un point : parallèle à la direction du soleil, jusqu\'au sol ou au premier obstacle',
            condition: 'oblique, jamais verticale — et dans le bon sens',
          },
          { text: 'Bâton vertical : trace au sol depuis le pied, parallèle à l\'ombre de l\'exemple' },
        ],
      },
      {
        title: 'Ombre à la lampe',
        formulas: [
          { text: 'Rayons issus de la lampe $L$ : ombre de $S$ sur le rayon $(LS)$' },
          {
            text: 'Trace au sol : la droite qui part du pied $L_0$ de la lampe et passe par le pied de l\'objet',
            condition: 'l\'ombre du sommet est à l\'intersection du rayon et de la trace, du côté opposé à la lampe',
          },
          { text: 'Mur vertical : l\'ombre y monte verticalement, depuis le point où la trace touche le pied du mur' },
          { text: 'Retrouver la lampe : deux ombres prolongées se coupent en $L_0$ ; $L$ est à la verticale de $L_0$' },
        ],
      },
    ],
  },

  recap: {
    items: [
      'Perspective cavalière — $x$ et $z$ restent à l\'échelle réelle. $y$ part en biais à ' +
        '$45^\\circ$, réduit de moitié. On ne lit jamais une longueur en profondeur à la règle sur le ' +
        'dessin. La perspective centrale (point de fuite) est plus réaliste. Mais elle ne garde le ' +
        'parallélisme que pour les droites parallèles à la vitre. Elle est aussi plus longue à faire ' +
        'à main levée.',
      'Dessiner en cavalière — face avant en vraie grandeur. Depuis chaque sommet, une fuyante à ' +
        '$45^\\circ$ : on mesure à la règle la moitié de la profondeur. Jamais « un carreau en ' +
        'diagonale » par centimètre. Pied de la hauteur d\'une pyramide au croisement des diagonales ' +
        'de sa base. Arêtes cachées en pointillés.',
      'Déterminer un plan — 4 façons équivalentes : 3 points non alignés, ou une droite + un ' +
        'point extérieur. Ou 2 droites sécantes, ou 2 droites parallèles distinctes. Jamais une ' +
        'équation.',
      'Deux droites — sécantes ou parallèles (toujours coplanaires), ou **gauches** (aucun plan ' +
        'commun). C\'est un troisième cas, impossible dans le plan. Un croisement des traits sur le ' +
        'dessin n\'est jamais un point commun : il faut le prouver.',
      'Position droite/plan — 3 questions, toujours dans le même ordre. Les 2 points sont-ils dans ' +
        'le plan ? La droite est-elle parallèle à une droite du plan ? Sinon, elle est sécante. Le ' +
        'plan reste toujours infini, jamais limité au solide dessiné.',
      'Deux plans — parallèles, confondus (deux noms pour un même plan), ou sécants suivant une ' +
        'droite entière (jamais un point isolé). On trouve cette droite par deux points communs, ou ' +
        'par un point commun et sa direction. Trois plans sécants deux à deux donnent des droites ' +
        'd\'intersection sécantes en un même point, parallèles, ou confondues.',
      'Parallélisme — toujours ramené à une comparaison de directions. Droite $\\parallel$ droite ' +
        'd\'un plan, ou 2 droites sécantes d\'un plan $\\parallel$ 2 droites de l\'autre.',
      'Démontrer un parallélisme — la droite témoin doit être **dans** le plan. On prouve chaque ' +
        'parallélisme de deux droites dans une figure plane. Pense aux côtés opposés d\'un ' +
        'parallélogramme, à la droite des milieux, aux milieux de deux côtés opposés d\'un ' +
        'parallélogramme.',
      'Point de percée — construis un plan auxiliaire qui contient la droite et qui coupe le plan ' +
        'donné. Le point cherché devient alors une simple intersection 2D, dans ce plan auxiliaire. ' +
        'Ce n\'est jamais le croisement de la droite et d\'une arête sur le dessin : elles sont ' +
        'souvent gauches.',
      'Section plane — un solide convexe coupé donne toujours un seul polygone fermé. Chaque face ' +
        'traversée fournit exactement 2 sommets. Segment direct si les 2 points d\'une face sont ' +
        'déjà connus. Sinon, construis un point auxiliaire par intersection de deux droites ' +
        'coplanaires (ou, sur un parallélépipède, par une parallèle).',
      'Perspective centrale — d\'abord un dispositif : la fenêtre de Dürer, vision monoculaire à ' +
        'travers une vitre quadrillée. Puis un principe : des horizontales parallèles qui ' +
        's\'éloignent (les fuyantes) se rejoignent en un même point de fuite. Ce point est sur la ' +
        'ligne d\'horizon. Chaque direction a le sien. Les verticales et les droites parallèles à la vitre ' +
        'restent parallèles. Seules les fuyantes se rejoignent.',
      'Ombre au soleil — la direction n\'est jamais donnée en nombres : tu la trouves grâce à un ' +
        'exemple déjà résolu. La projection est toujours oblique, jamais verticale. Elle tient ' +
        'compte du sens, pas seulement de la direction. Relie les points-ombres pour reconstituer ' +
        'l\'ombre complète.',
      'Ombre à la lampe — les rayons partent tous de la lampe $L$ (projection centrale). L\'ombre ' +
        'du sommet d\'un poteau est sur le rayon qui part de $L$. Elle est aussi sur la trace au sol, ' +
        'qui part du pied $L_0$. Les droites qui portent les ombres passent toutes par $L_0$. Les ' +
        'ombres ne sont donc pas parallèles.',
    ],
    checklist: {
      label: 'Avant de rendre ta copie',
      items: [
        'Ai-je bien vérifié les 2 points de la droite avant de conclure à une inclusion ?',
        'Avant d\'écrire « gauches », ai-je bien exclu « sécantes » et « parallèles » ?',
        'Deux droites qui ne se croisent pas sur mon dessin sont-elles vraiment parallèles, ou ' +
          'simplement gauches ?',
        'Ai-je confondu la projection verticale avec la vraie direction oblique du soleil ?',
        'Ai-je tenté un segment direct sur une face qui n\'avait qu\'un seul point de section ' +
          'connu ?',
        'Ai-je bien accepté que le point d\'intersection puisse tomber en dehors du solide ' +
          'dessiné ?',
        'Ma droite témoin est-elle bien une droite **du** plan, et pas seulement n\'importe ' +
          'quelle parallèle ?',
        'Sous une lampe, ma trace au sol part-elle bien du pied $L_0$, et pas du point $L$ en haut ' +
          'du mât ?',
      ],
    },
    forward:
      'Un même réflexe sert dans tout le chapitre. On ramène une question 3D à une comparaison de ' +
      'directions, ou à une intersection 2D dans un plan bien choisi. Trouve toujours la position ' +
      'des objets l\'un par rapport à l\'autre avant de calculer quoi que ce soit. Découpe une ' +
      'construction compliquée en étapes que tu peux vérifier, une à une. Et ne confonds jamais ce ' +
      'que tu crois voir avec la vraie propriété géométrique.',
    entrainement: {
      kind: 'entrainement',
      title: "Géométrie dans l'espace — quiz vrai/faux",
      generatorId: 'gen66',
      description: [
        '245 affirmations pré-écrites, réparties en 7 thèmes (35 par thème), qui reprennent tout ' +
          'ce chapitre. Un seul essai par question ; la justification est toujours révélée.',
      ],
      chantier: '4e',
      whereLabel: "4e → « 66. Géométrie dans l'espace — quiz vrai/faux »",
    },
  },
  lexique: lexiqueGeometrieDansEspace,
}
