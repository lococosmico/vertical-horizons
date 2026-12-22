import { loadTrainingAccount, insertTrainingResult, updateTrainingResult, deleteTrainingResult, insertSelfAssessment, updateSelfAssessment, deleteSelfAssessment, saveTrainingConsent, saveSafetyCompetencyPermission, trainingErrorMessage, TrainingDataError } from './training-data.js';
import { supabaseEnvironment } from './client.js';
import { toZurichIso, zurichDateInput } from './date-time.js';
import { renderTrainingLibrary, bindTrainingLibrary } from './training-library.js';

const KEY = 'vh.my-progress.training-demo.v1';
let activeStorageKey = KEY;
let activeMode = 'account';
let activeAccountData = null;
let activeCatalog = [];
let historyCatalog = [];
const CATEGORIES = [
 ['doigts','Force des doigts','Force de préhension · mesure instrumentée.'],
 ['haut','Tirage et puissance du haut du corps','Capacités de traction et puissance spécifique; résultats dépendants du protocole.'],
 ['bas','Repères généraux des jambes','Mesures complémentaires sans validité prédictive établie pour l’escalade.'],
 ['endurance','Endurance du tronc','Repères généraux; transfert à la performance d’escalade limité.'],
 ['mobilite','Mobilité et mouvement spécifique','La mesure spécifique ROCT est à distinguer des tests généraux de mobilité.'],
];

export const TESTS = [
  {
    "id": "doigts-isometriques",
    "name": "Force isométrique des doigts",
    "category": "doigts",
    "capacity": "Charge totale maximale soutenue pendant 5 secondes",
    "unit": "kg",
    "status": "Protocole MIFS étudié · prise choisie parmi deux positions autorisées, sans pouce",
    "level": "Fiabilité test-retest élevée dans l’étude · association modérée avec la performance autodéclarée",
    "source": "https://pubmed.ncbi.nlm.nih.gov/32149883/",
    "secondarySource": "https://pubmed.ncbi.nlm.nih.gov/41103490/",
    "equipment": "Réglette de 20 mm, système de poulie/contrepoids étalonné et chronomètre.",
    "protocol": [
      "Réservé aux grimpeurs expérimentés, sans douleur ni blessure récente aux doigts, poignets ou coudes. Réaliser un échauffement progressif et une familiarisation avec la prise.",
      "Utiliser une réglette fixe de 20 mm de profondeur et une suspension unilatérale, bras au-dessus de la tête, épaules engagées et coude légèrement fléchi. Choisir une position half-crimp (PIP environ 90°) ou open-hand (PIP environ 160–180°); dans les deux cas, le pouce reste désengagé.",
      "Utiliser une poulie pour ajouter ou retirer la charge. Une tentative valide correspond à 5 secondes de suspension, pieds décollés, sans changement de prise. Augmenter progressivement la charge; l’étude utilisait généralement 1–5 kg puis 0,5–1 kg à l’approche du maximum.",
      "Accorder au moins 120 secondes de récupération entre les tentatives unilatérales. L’étude rapporte en moyenne cinq tentatives et visait huit tentatives ou moins; retenir la charge totale maximale maintenue 5 secondes.",
      "Consigner le poids corporel, l’ajustement de charge, la charge totale (poids corporel + ajustement), le côté et la position choisie. Garder la même configuration lors des suivis et arrêter immédiatement en cas de douleur."
    ],
    "version": "VH battery 1.1",
    "sideMode": true,
    "trackBodyweight": true,
    "relativeLoad": true,
    "step": "0.1",
    "conditionsOptions": [
      "Réglette 20 mm · demi-arquée (half-crimp) · pouce désengagé · unilatéral · 5 s",
      "Réglette 20 mm · préhension ouverte (open-hand) · pouce désengagé · unilatéral · 5 s",
      "Autre profondeur ou position · hors protocole MIFS (préciser en remarque)"
    ],
    "equipmentOptions": [
      "Système de poulie et contrepoids étalonnés",
      "Système de charge / décharge calibré",
      "Autre dispositif (à préciser en remarque)"
    ],
    "transfer": "Torr et al. ont étudié une suspension unilatérale sur réglette de 20 mm, avec 5 secondes de maintien et une poulie pour ajuster la charge. Les participants choisissaient le half-crimp ou l’open-hand, sans engager le pouce; la position devait rester identique pendant chaque tentative. La fiabilité élevée et l’association modérée avec la performance concernent le protocole étudié et ne créent ni norme universelle ni seuil individuel.",
    "caution": "Évaluation maximale exigeante, à réaliser uniquement sans douleur et avec un montage de poulie sécurisé et un encadrement compétent. Le résultat est une charge totale propre au protocole, pas une valeur directement comparable entre appareils. Arrêter immédiatement en cas de douleur ou de perte de contrôle.",
    "bodyweightRequired": true
  },
  {
    "id": "half-crimp-20mm",
    "name": "Half-crimp 20 mm",
    "category": "doigts",
    "capacity": "Charge totale soutenue 5 secondes en demi-arquée sur réglette de 20 mm",
    "unit": "kg",
    "status": "Proposition VH · variante spécifique de suivi, non validée séparément",
    "level": "Fiabilité et transfert non établis pour cette variante VH",
    "source": "https://pubmed.ncbi.nlm.nih.gov/32149883/",
    "secondarySource": "https://pubmed.ncbi.nlm.nih.gov/41103490/",
    "equipment": "Réglette de 20 mm avec repères de main, système de poulie/contrepoids étalonné et chronomètre.",
    "protocol": [
      "Réservé aux grimpeurs expérimentés, sans douleur ni blessure récente aux doigts, poignets ou coudes. Réaliser un échauffement progressif complet.",
      "Fixer une réglette de 20 mm de profondeur. Placer les doigts en demi-arquée (PIP environ 90°, articulation distale neutre ou légèrement étendue); le pouce reste relâché et désengagé, sans venir envelopper l’index.",
      "Utiliser une poulie pour ajuster la charge et viser un maintien contrôlé de 5 secondes. Consigner le poids corporel et la charge totale soutenue selon la méthode du dispositif.",
      "Conserver le même montage, la même profondeur, la même main et la même position des doigts lors des évaluations suivantes. Arrêter immédiatement en cas de douleur.",
      "Cette variante fixe le half-crimp pour le suivi VH; elle ne doit pas être présentée comme un protocole dont la fiabilité propre aurait déjà été démontrée."
    ],
    "version": "VH battery 1.1",
    "sideMode": true,
    "trackBodyweight": true,
    "relativeLoad": true,
    "step": "0.1",
    "conditionsOptions": [
      "Réglette 20 mm · demi-arquée (half-crimp) · pouce désengagé · unilatéral · 5 s",
      "Autre profondeur ou position · hors protocole VH (préciser en remarque)"
    ],
    "equipmentOptions": [
      "Système de poulie et contrepoids étalonnés",
      "Système de charge / décharge calibré",
      "Autre dispositif (à préciser en remarque)"
    ],
    "transfer": "Cette fiche est une proposition VH de suivi en half-crimp. Le protocole MIFS publié par Torr et al. autorisait aussi une position open-hand choisie par le participant; ses résultats ne valident donc pas séparément cette variante VH standardisée en half-crimp. Utiliser uniquement pour un suivi personnel avec matériel, profondeur, position et méthode de calcul constants.",
    "caution": "Test maximal exigeant, réservé aux grimpeurs expérimentés et sans douleur, avec une poulie sécurisée et un encadrement compétent. Le résultat dépend du montage et n’est pas comparable entre appareils. Arrêter immédiatement en cas de douleur ou de perte de contrôle.",
    "bodyweightRequired": true
  },
  {
    "id": "open-hand-20mm",
    "name": "Open-hand 20 mm",
    "category": "doigts",
    "capacity": "Charge totale soutenue 5 secondes en préhension ouverte sur réglette de 20 mm",
    "unit": "kg",
    "status": "Proposition VH · variante spécifique de suivi, non validée séparément",
    "level": "Fiabilité et transfert non établis pour cette variante VH",
    "source": "https://pubmed.ncbi.nlm.nih.gov/32149883/",
    "secondarySource": "https://pubmed.ncbi.nlm.nih.gov/41103490/",
    "equipment": "Réglette de 20 mm avec repères de main, système de poulie/contrepoids étalonné et chronomètre.",
    "protocol": [
      "Réservé aux grimpeurs expérimentés, sans douleur ni blessure récente aux doigts, poignets ou coudes. Réaliser un échauffement progressif complet.",
      "Fixer une réglette de 20 mm de profondeur. Utiliser une préhension open-hand : articulation PIP presque étendue (environ 160–180°), doigts fléchis naturellement sur le bord et pouce désengagé.",
      "Utiliser une poulie pour ajuster la charge et viser un maintien contrôlé de 5 secondes. Consigner le poids corporel et la charge totale soutenue selon la méthode du dispositif.",
      "Conserver le même montage, la même profondeur, la même main et la même position des doigts lors des évaluations suivantes. Arrêter immédiatement en cas de douleur.",
      "Cette variante fixe l’open-hand pour le suivi VH; elle ne doit pas être présentée comme un protocole dont la fiabilité propre aurait déjà été démontrée."
    ],
    "version": "VH battery 1.1",
    "sideMode": true,
    "trackBodyweight": true,
    "relativeLoad": true,
    "step": "0.1",
    "conditionsOptions": [
      "Réglette 20 mm · préhension open-hand · pouce désengagé · unilatéral · 5 s",
      "Autre profondeur ou position · hors protocole VH (préciser en remarque)"
    ],
    "equipmentOptions": [
      "Système de poulie et contrepoids étalonnés",
      "Système de charge / décharge calibré",
      "Autre dispositif (à préciser en remarque)"
    ],
    "transfer": "Cette fiche est une proposition VH de suivi en open-hand. Torr et al. ont autorisé cette position dans leur protocole MIFS, sans engagement du pouce, mais cela ne valide pas séparément le montage et les règles de mesure VH. Comparer uniquement des mesures réalisées dans des conditions strictement identiques.",
    "caution": "Test maximal exigeant, réservé aux grimpeurs expérimentés et sans douleur, avec une poulie sécurisée et un encadrement compétent. Le résultat dépend du montage et n’est pas comparable entre appareils. Arrêter immédiatement en cas de douleur ou de perte de contrôle.",
    "bodyweightRequired": true
  },
  {
    "id": "weighted-pinch",
    "name": "Pince lestée",
    "category": "doigts",
    "capacity": "Force de pince avec charge ajoutée",
    "unit": "kg",
    "status": "Proposition VH · adaptation lestée d’une mesure de pince",
    "level": "La littérature décrit la pince au dynamomètre; cette variante VH n’est pas validée",
    "source": "https://pmc.ncbi.nlm.nih.gov/articles/PMC10203485/",
    "secondarySource": null,
    "equipment": "Dispositif de pince calibré, système de charge progressif, chronomètre.",
    "protocol": [
      "Réservé aux grimpeurs expérimentés, sans douleur ni blessure récente aux doigts, paume ou poignet. Faire un échauffement progressif complet.",
      "Saisir le dispositif de pince avec le pouce opposé aux doigts (pouce-index ou index-moyen, selon la variante). Maintenir 5 secondes et utiliser le système de charge progressif pour ajouter une résistance contrôlée.",
      "Consigner la charge de pince effectivement soutenue. Le poids corporel peut être noté comme contexte, mais aucune normalisation par le poids corporel n’est validée pour cette variante. Réaliser jusqu'à 3 essais avec une récupération complète; retenir la meilleure tentative valide.",
      "Conserver le même dispositif, la même prise et la même méthode de calcul lors des évaluations suivantes. Arrêter immédiatement en cas de douleur.",
      "Noter la variante de préhension (pouce-index, index-moyen) et la taille du dispositif pour chaque essai."
    ],
    "version": "VH battery 1.1",
    "sideMode": true,
    "trackBodyweight": true,
    "step": "0.1",
    "conditionsOptions": [
      "Pince pouce-index · maintien 5 s",
      "Pince index-moyen · maintien 5 s",
      "Autre variante de préhension (préciser)"
    ],
    "equipmentOptions": [
      "Dispositif de pince calibré",
      "Système de charge progressif",
      "Autre dispositif (à préciser en remarque)"
    ],
    "transfer": "La revue Langer et al. (2023) recense des tests de pince réalisés au dynamomètre chez des grimpeurs. La présente fiche utilise un dispositif lesté différent : les résultats de ces tests ne valident pas cette variante VH. Le maintien cible de 5 secondes et la limite de trois tentatives sont des choix de standardisation VH, pas un protocole publié validé. Fiabilité et transfert non établis; aucune normalisation par poids corporel n’est revendiquée. Utiliser uniquement comme suivi personnel avec un dispositif et une prise constants.",
    "caution": "Test réservé aux grimpeurs expérimentés et sans douleur à la paume ou au poignet. Éviter les charges excessives qui pourraient provoquer des lésions des extenseurs. Consigner la variante de préhension à chaque essai.",
    "bodyweightRequired": false
  },
  {
    "id": "inclined-sloper",
    "name": "Sloper incliné",
    "category": "doigts",
    "capacity": "Préhension sur sloper incliné",
    "unit": "kg",
    "status": "Proposition VH · mesure exploratoire dépendante de la géométrie",
    "level": "Fiabilité et transfert non établis pour ce montage",
    "source": null,
    "secondarySource": null,
    "equipment": "Prise sloper à angle variable, chronomètre, système de charge progressif optionnel.",
    "protocol": [
      "Réservé aux grimpeurs expérimentés, sans douleur aux doigts, à la paume ou au poignet. Réaliser un échauffement progressif sans fatigue.",
      "Choisir une prise arrondie et documenter sa géométrie : angle et référence de mesure, diamètre, texture et surface de contact.",
      "Utiliser une préhension ouverte confortable, sans imposer une position de doigts particulière ni fermer volontairement en arquée. Si une charge est ajoutée, la mesurer avec le même dispositif à chaque séance.",
      "Consigner le poids corporel et la charge totale soutenue. Dans les remarques, préciser si le test est unilatéral ou bilatéral, la main utilisée et la configuration exacte. Arrêter immédiatement en cas de douleur.",
      "Cette mesure est une proposition exploratoire VH; aucune fiabilité ou validité de ce montage précis n’est revendiquée."
    ],
    "version": "VH battery 1.1",
    "sideMode": false,
    "trackBodyweight": true,
    "step": "0.1",
    "maxValue": 100,
    "conditionsOptions": [
      "Sloper 30° · préhension ouverte · maintien 5 s",
      "Sloper 45° · préhension ouverte · maintien 5 s",
      "Sloper 60° · préhension ouverte · maintien 5 s"
    ],
    "equipmentOptions": [
      "Prise sloper à angle réglable",
      "Prise sloper diamètre moyen",
      "Autre géométrie (préciser)"
    ],
    "transfer": "Aucune étude spécifique n’est revendiquée pour ce montage. L’angle, le diamètre, la texture, la surface de contact et la position de la main modifient fortement la difficulté. Utiliser uniquement comme repère personnel descriptif, sans comparaison avec d’autres appareils ou avec un niveau d’escalade.",
    "caution": "Attention à la charge sur le poignet lors de la préhension sur sloper. Arrêter immédiatement en cas de douleur. La géométrie doit être consignée à chaque essai pour permettre une comparaison significative. Non recommandé pour les grimpeurs ayant antécédents de problèmes de poignet.",
    "bodyweightRequired": true
  },
  {
    "id": "tractions-strictes",
    "name": "Tractions strictes",
    "category": "haut",
    "capacity": "Endurance de force de tirage du haut du corps",
    "unit": "répétitions",
    "status": "Tractions citées dans une revue systématique escalade 2025 · niveau dépendant",
    "level": "Fiabilité rapportée et discrimination de certains niveaux · pas de seuil universel",
    "source": "https://pubmed.ncbi.nlm.nih.gov/39216626/",
    "equipment": "Barre fixe stable.",
    "protocol": [
      "Définir et conserver la prise et l’amplitude.",
      "Départ bras tendus; menton au-dessus de la barre sans élan ni balancement.",
      "Compter les répétitions propres, arrêter dès que l’amplitude ou le contrôle n’est plus respecté.",
      "Noter le poids corporel et l’assistance éventuelle."
    ],
    "version": "VH battery 1.0",
    "trackBodyweight": true,
    "step": "1",
    "maxValue": 100,
    "conditionsOptions": [
      "Pronation · largeur épaules · amplitude complète",
      "Supination · largeur épaules · amplitude complète",
      "Autre prise ou amplitude (préciser)"
    ],
    "equipmentOptions": [
      "Barre fixe standard",
      "Barre avec poignées spécifiques",
      "Autre installation"
    ],
    "transfer": "La revue Faggian et al. (2025) rapporte que le nombre de tractions peut distinguer certains niveaux de grimpeurs et présente une bonne fiabilité dans plusieurs groupes. Cette variante mesure surtout l’endurance de force de tirage; elle ne constitue pas une mesure isolée de force maximale.",
    "caution": "La prise, l’amplitude, le tempo et les critères changent le résultat. Garder la même technique. Arrêter en cas de douleur."
  },
  {
    "id": "pompes-strictes",
    "name": "Pompes strictes",
    "category": "haut",
    "capacity": "Endurance de poussée du haut du corps",
    "unit": "répétitions",
    "status": "Proposition VH · transfert à l’escalade non établi",
    "level": "Standardisation proposée · pas de norme de performance",
    "source": null,
    "equipment": "Sol stable et repère de profondeur fixe.",
    "protocol": [
      "Définir largeur des mains, position des pieds et profondeur.",
      "Garder tête-tronc-bassin alignés et toucher le repère sans douleur.",
      "Revenir bras tendus; compter seulement les répétitions répondant aux critères.",
      "Arrêter dès que la position ou l’amplitude n’est plus maintenue."
    ],
    "version": "VH battery 1.0",
    "step": "1",
    "maxValue": 150,
    "conditionsOptions": [
      "Mains largeur épaules · poitrine au repère fixe",
      "Mains plus larges · poitrine au repère fixe",
      "Pompes inclinées · hauteur d’appui à consigner"
    ],
    "equipmentOptions": [
      "Sol et repère de profondeur",
      "Banc / support incliné",
      "Autre installation"
    ],
    "transfer": "Proposition descriptive de poussée et de suivi individuel. Aucune validité prédictive pour l’escalade n’est revendiquée.",
    "caution": "Proposition VH non validée pour l’escalade. La profondeur, l’inclinaison, la largeur des mains et le tempo changent le résultat; garder la même variante."
  },
  {
    "id": "squat-une-jambe",
    "name": "Squat unilatéral vers une cible",
    "category": "bas",
    "capacity": "Contrôle et endurance de force unilatérale des jambes",
    "unit": "répétitions valides / 5",
    "status": "Proposition VH · transfert à l’escalade non établi",
    "level": "Standardisation proposée · pas de score clinique",
    "source": null,
    "equipment": "Banc ou cible de hauteur constante.",
    "protocol": [
      "Choisir et mesurer une hauteur de cible sans douleur.",
      "Réaliser jusqu’à 5 répétitions par jambe sans aide des mains.",
      "Valider chaque répétition si la cible est touchée de façon contrôlée, pied stable et équilibre conservé.",
      "Consigner le nombre de répétitions valides par jambe (gauche/droite).",
      "Enregistrer le cas échéant le niveau d’assistance/support utilisé (corde, partenaire, élastique).",
      "Arrêter en cas de douleur ou de perte d’équilibre; consigner gauche et droite séparément."
    ],
    "version": "VH battery 1.0",
    "sideMode": true,
    "assistanceMode": true,
    "step": "1",
    "maxValue": 5,
    "bodyweightRequired": true,
    "conditionsOptions": [
      "Cible fixe · bras devant · 5 répétitions",
      "Cible fixe · mains sur les hanches",
      "Variante adaptée (préciser)"
    ],
    "equipmentOptions": [
      "Banc / box stable",
      "Chaise stable avec hauteur mesurée",
      "Autre cible stable"
    ],
    "transfer": "Les tests de membres inférieurs apparaissent dans la littérature d’escalade, mais les données de fiabilité et de validité restent insuffisantes. Ceci est une proposition de suivi, pas un indicateur de niveau.",
    "caution": "Proposition VH descriptive. Hauteur, équilibre, chaussures et amplitude constants. Aucun diagnostic. Arrêter en cas de douleur. Consigner toujours le niveau d’assistance/support utilisé."
  },
  {
    "id": "gainage-ventral",
    "name": "Gainage ventral",
    "category": "endurance",
    "capacity": "Endurance isométrique du tronc en position ventrale",
    "unit": "secondes",
    "status": "Test de planche observé dans la littérature escalade · adaptation VH à valider",
    "level": "Signal limité selon le niveau · protocole VH non validé",
    "source": "https://pubmed.ncbi.nlm.nih.gov/39216626/",
    "equipment": "Tapis de sol et chronomètre.",
    "protocol": [
      "Avant-bras et pieds au sol, coudes sous épaules, corps aligné.",
      "Démarrer lorsque la position est stabilisée.",
      "Arrêter lorsque le bassin ou l’alignement ne sont plus maintenus ou si douleur.",
      "Garder la même variante et appliquer une limite de 120 secondes."
    ],
    "version": "VH battery 1.0",
    "step": "1",
    "maxValue": 120,
    "conditionsOptions": [
      "Avant-bras · appui pieds · ligne neutre",
      "Variante genoux au sol",
      "Autre variante (préciser)"
    ],
    "equipmentOptions": [
      "Tapis de sol",
      "Sol stable sans tapis"
    ],
    "transfer": "Une revue de 2025 rapporte que le temps de maintien en planche distinguait certains groupes de grimpeurs de bas niveau et intermédiaires, sans démontrer une relation universelle à la performance. La variante VH de 120 secondes reste une proposition de suivi à valider.",
    "caution": "La littérature rapporte un signal discriminant limité entre niveaux bas et intermédiaires, pas une mesure générale du niveau. La variante VH et le plafond de 120 s restent à valider. Le critère d’arrêt et la technique influencent fortement le résultat. Arrêter en cas de douleur."
  },
  {
    "id": "gainage-lateral",
    "name": "Gainage latéral",
    "category": "endurance",
    "capacity": "Endurance isométrique latérale du tronc",
    "unit": "secondes",
    "status": "Proposition VH · mesure de suivi bilatérale",
    "level": "Données générales limitées · transfert escalade non établi",
    "source": "https://pubmed.ncbi.nlm.nih.gov/35064915/",
    "equipment": "Tapis de sol et chronomètre.",
    "protocol": [
      "Avant-bras au sol, coude sous épaule; jambes tendues ou variante choisie.",
      "Aligner tête, tronc et bassin; démarrer une fois stable.",
      "Arrêter dès que l’alignement est perdu ou en cas de douleur; limite de 90 secondes.",
      "Mesurer séparément les deux côtés, dans les mêmes conditions."
    ],
    "version": "VH battery 1.0",
    "sideMode": true,
    "step": "1",
    "maxValue": 90,
    "conditionsOptions": [
      "Jambes tendues · pieds empilés",
      "Jambes tendues · pieds décalés",
      "Genoux fléchis · variante adaptée"
    ],
    "equipmentOptions": [
      "Tapis de sol",
      "Sol stable sans tapis"
    ],
    "transfer": "Certaines variantes de side bridge ont des données de fiabilité modérées en population générale. Le lien avec la performance en escalade n’est pas établi.",
    "caution": "Proposition VH. Comparer le même côté et la même variante. Les différences gauche/droite ne sont pas un diagnostic. Arrêter en cas de douleur."
  },
  {
    "id": "fente-cheville",
    "name": "Fente genou-au-mur",
    "category": "mobilite",
    "capacity": "Dorsiflexion de cheville en charge",
    "unit": "cm",
    "status": "Protocole de mobilité général · transfert à l’escalade limité",
    "level": "Fiabilité étudiée en mobilité générale",
    "source": "https://pubmed.ncbi.nlm.nih.gov/23997389/",
    "equipment": "Mur et règle ou repère au sol.",
    "protocol": [
      "Choisir pied nu ou chaussé et conserver la condition.",
      "Garder le talon au sol et avancer le genou dans l’axe sans douleur.",
      "Mesurer gros orteil–mur séparément gauche/droite.",
      "Utiliser le même repère et la même méthode à chaque répétition."
    ],
    "version": "VH battery 1.0",
    "sideMode": true,
    "step": "0.1",
    "conditionsOptions": [
      "Pied nu · genou dans l’axe · talon au sol",
      "Chaussures · genou dans l’axe · talon au sol"
    ],
    "equipmentOptions": [
      "Mur et règle graduée",
      "Repère au sol / mètre ruban"
    ],
    "transfer": "Renseigne la mobilité de cheville en charge. Transfert à la performance en escalade non établi.",
    "caution": "Ne pose pas de diagnostic et ne prédit pas la performance. Chaussage, placement du pied et méthode changent le résultat."
  },
  {
    id: 'doigts-endurance-intermittente',
    name: 'Endurance intermittente des doigts',
    category: 'doigts',
    capacity: 'Nombre de cycles intermittents valides avant arrêt',
    unit: 'cycles',
    status: 'Adaptation VH inspirée d’un protocole publié 8:4 s · variante VH non validée',
    level: 'La fiabilité publiée concerne un protocole précis, pas cette adaptation avec assistance',
    source: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10203485/',
    equipment: 'Réglette fixe de 30 mm, assistance/délestage mesurable, chronomètre et système de sécurité.',
    protocol: [
      'Réservé aux grimpeurs expérimentés, sans douleur récente aux doigts, poignets ou coudes. Ne pas réaliser en cas de douleur.',
      'La littérature décrit notamment un test bilatéral sur une réglette de 30 mm, en « open crimp », sur un panneau incliné à 120° selon la référence de l’étude, avec 8 secondes de suspension et 4 secondes de repos. Cette fiche VH est une adaptation de terrain avec assistance mesurée; elle ne reproduit pas à l’identique le protocole publié.',
      'Pour la variante VH, réaliser une suspension bilatérale, bras tendus. Si le panneau de référence à 120° est disponible, le conserver; sinon noter précisément son inclinaison. Conserver exactement la même réglette, la même position « open crimp » et la même assistance/surcharge à chaque suivi. Ne pas assimiler « open crimp » à « open-hand ».',
      'Compter uniquement les cycles complets de 8 secondes, sans glissement ni changement de prise. Arrêter dès qu’un cycle complet ne peut plus être tenu, si la technique se dégrade ou en cas de douleur.',
      'Noter le poids corporel et la charge d’assistance/surcharge dans les remarques. Ne pas comparer cette variante VH aux résultats publiés ni à des protocoles instrumentés différents.'
    ],
    version: 'VH intermittent finger hang 1.1',
    trackBodyweight: true,
    bodyweightRequired: true,
    assistanceMode: true,
    step: '1',
    conditionsOptions: [
      'Réglette 30 mm · panneau 120° · open crimp · bilatéral · 8 s / 4 s · assistance mesurée (VH)',
      'Autre profondeur ou préhension (protocole à préciser)'
    ],
    equipmentOptions: [
      'Poutre avec délestage calibré',
      'Système de poulie et contrepoids mesuré',
      'Autre dispositif (à préciser)'
    ],
    transfer: 'Langer et al. (2023) décrit le protocole Medernach comme bilatéral, sur 30 mm, en open crimp, avec un panneau à 120° et un ratio 8:4 s chez des grimpeurs de bloc avancés. La variante VH avec assistance mesurée diffère du protocole publié; sa fiabilité propre n’est pas établie et ses résultats ne sont pas directement comparables.',
    caution: 'Test spécifique exigeant, réservé aux grimpeurs expérimentés. Comparer uniquement la même réglette, la même préhension, la même assistance et le même critère d’arrêt. Une douleur impose l’arrêt.'
  },
  {
    id: 'puissance-traction-slap',
    name: 'Puissance de traction · Power slap',
    category: 'haut',
    capacity: 'Hauteur maximale atteinte par la main',
    unit: 'cm',
    status: 'Test spécifique étudié · fiabilité élevée et différenciation de niveaux rapportées; protocole à standardiser',
    level: 'Mesure de puissance du haut du corps, protocole spécifique et supervision recommandée',
    source: 'https://pubmed.ncbi.nlm.nih.gov/33652414/',
    sourceLabel: 'Étude multicentrique IRCRA · 2021',
    secondarySource: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10203485/',
    secondarySourceLabel: 'Revue systématique des tests de performance en escalade · 2023',
    equipment: 'Structure stable avec réglette de départ de 25 mm (référence IRCRA), panneau gradué vertical, tapis et supervision.',
    protocol: [
      'Réservé aux grimpeurs expérimentés capables de réaliser une traction explosive contrôlée, sans douleur à l’épaule, au coude ou au doigt.',
      'Suspendre les deux mains à la réglette de départ de 25 mm, bras tendus. Réaliser une traction explosive sans élan ni balancement.',
      'Libérer la main dominante et toucher le repère le plus haut possible. Mesurer la hauteur atteinte au-dessus du repère de départ.',
      'Réaliser jusqu’à trois tentatives valides avec récupération complète; conserver la meilleure hauteur et le même bras lors des suivis.',
      'Utiliser une installation sécurisée et un encadrant. Ne pas transformer le test en séance de campus ni répéter les tentatives en cas de perte de contrôle.'
    ],
    version: 'VH power slap 1.1',
    step: '1',
    sideMode: true,
    conditionsOptions: [
      'Réglette de départ 25 mm · traction explosive · une main dominante · côté enregistré'
    ],
    equipmentOptions: [
      'Réglette 25 mm + panneau gradué + tapis',
      'Structure de mesure de hauteur validée'
    ],
    transfer: 'Draper et al. (2021) ont inclus le Power Slap dans la batterie IRCRA multicentrique (132 grimpeurs, 7 pays) et rapporté une différenciation des niveaux. La fiabilité élevée est étayée par les études antérieures et par la revue de Langer et al. (2023), qui rapporte une fiabilité inter- et intra-session très élevée pour plusieurs variantes. Cette fiche standardise la variante à une main dominante; les trois tentatives sont un choix VH, pas une règle universelle. Interpréter la hauteur comme une mesure spécifique de puissance, pas comme un score global.',
    caution: 'Test explosif réservé aux grimpeurs expérimentés, avec installation et supervision adaptées. Aucun essai en cas de douleur ou de fatigue résiduelle. Arrêter si l’épaule ou le coude ne contrôle pas le mouvement.'
  },
  {
    id: 'endurance-escalade-circuit',
    name: 'Endurance spécifique · circuit à cadence constante',
    category: 'haut',
    capacity: 'Temps de maintien d’un effort spécifique standardisé',
    unit: 'secondes',
    status: 'Exploratoire VH · adaptation de terrain; standardisation et fiabilité terrain encore limitées',
    level: 'Niveau adapté au circuit choisi; ne pas utiliser un circuit maximal',
    source: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11904605/',
    equipment: 'Mur légèrement déversant ou treadwall; circuit facile et cadence sonore reproductible.',
    protocol: [
      'Choisir un circuit techniquement facile et continu, sur un mur légèrement déversant. Décrire les prises, l’inclinaison et la séquence pour pouvoir la reproduire.',
      'Établir une cadence constante, avec mouvements fluides et sans repos ajouté. Faire un échauffement progressif complet.',
      'Commencer à la cadence fixée et poursuivre jusqu’à la durée prévue ou jusqu’à l’impossibilité de conserver la cadence et la qualité gestuelle.',
      'Consigner le temps total, l’angle, la séquence, la cadence et, si disponible, la fréquence cardiaque moyenne.',
      'Utiliser exactement le même circuit et le même rythme lors des suivis. Cette version VH de terrain est exploratoire et ne fournit pas de norme de performance.'
    ],
    version: 'VH climbing endurance circuit 1.0',
    step: '1',
    maxValue: 1800,
    conditionsOptions: [
      'Circuit fixe · léger dévers · cadence sonore constante',
      'Treadwall · vitesse et inclinaison fixes',
      'Autre circuit (décrire précisément)'
    ],
    equipmentOptions: [
      'Mur/circuit identifié et métronome',
      'Treadwall avec vitesse et inclinaison mesurées'
    ],
    transfer: 'Faggian et al. (2025) décrivent l’endurance cardiorespiratoire spécifique comme déterminante et proposent les tests treadwall/circuit. Les auteurs soulignent toutefois les difficultés de faisabilité, de fiabilité et de standardisation. Ce format de terrain est une adaptation VH.',
    caution: 'Éviter l’échec dangereux et choisir un circuit sans mouvement limite. Arrêter en cas de douleur, vertige ou perte de contrôle. Ne pas comparer deux circuits différents.'
  },
  {
    id: 'roct-flexibilite-escalade',
    name: 'Rock-over climbing test · ROCT',
    category: 'mobilite',
    capacity: 'Distance entre la main de départ et la main haute, rapportée à la taille corporelle',
    unit: '% taille corporelle',
    status: 'Test spécifique étudié · fiabilité élevée; validité modérée et mesure influencée par la force',
    level: 'Matériel spécifique et installation standardisée nécessaires',
    source: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11904605/',
    equipment: 'Panneau/structure de test, prises de départ et barreau en bois gradué.',
    protocol: [
      'Régler les prises de départ à la hauteur du participant et à une largeur correspondant à la distance entre les épaules.',
      'Depuis la position mains/pieds sur les prises de départ, lever un pied sur le barreau en bois.',
      'En contrôlant le déplacement, atteindre la prise la plus haute possible avec la main opposée grâce à l’extension de la jambe.',
      'Mesurer la distance entre la main de départ et la prise haute atteinte en centimètres, puis mesurer la taille corporelle. Calculer distance ÷ taille × 100 et saisir le résultat en pourcentage; noter les deux mesures brutes dans les remarques.',
      'Conserver exactement la même installation pour les suivis. Le score publié est relatif à la taille corporelle; ne pas saisir la distance brute en centimètres dans ce champ. Le test dépend aussi de la force et de la coordination, pas uniquement de la souplesse.'
    ],
    version: 'VH ROCT 1.1',
    sideMode: true,
    step: '0.1',
    conditionsOptions: [
      'Position de départ standard · barreau gradué · côté gauche',
      'Position de départ standard · barreau gradué · côté droit',
      'Autre installation (à préciser)'
    ],
    equipmentOptions: [
      'Structure ROCT standardisée',
      'Installation équivalente avec distances mesurées'
    ],
    transfer: 'Faggian et al. (2025) décrivent le score ROCT comme la distance entre la main de départ et la prise haute, rapportée à la taille corporelle. La revue rapporte une fiabilité élevée mais une validité modérée; la force influence également le résultat. La version VH demande donc de saisir un pourcentage de la taille, avec les distances brutes conservées dans les remarques.',
    caution: 'Ne pas forcer l’amplitude ni provoquer de douleur. Le protocole exige une structure mesurée et une position identique. Ce résultat ne constitue pas un diagnostic de mobilité.'
  }
];
activeCatalog = TESTS;

const DIMENSIONS = {
  Mental:['Confiance','Concentration','Gestion de l’appréhension','Gestion de la pression'],
  Motivation:['Motivation','Régularité','Plaisir','Engagement dans la pratique'],
  Technique:['Précision','Coordination','Efficacité du mouvement','Utilisation des pieds','Lecture gestuelle'],
  Tactique:['Lecture des voies','Séquençage','Gestion des repos','Gestion de l’effort','Adaptation'],
  Autonomie:['Échauffement','Sécurité','Planification','Choix des objectifs','Analyse de ses erreurs'],
};
const esc = (value='') => String(value).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const dateLabel = (value) => new Intl.DateTimeFormat('fr-CH',{dateStyle:'medium',timeZone:'Europe/Zurich'}).format(new Date(value));
const today = () => zurichDateInput();
const blank = () => ({ results:[], reflections:[], coachNotes:[], sharing:{results:false,reflections:false,observations:false} });
function load(){if(activeMode==='account')return activeAccountData||blank();try{const raw=JSON.parse(localStorage.getItem(activeStorageKey));if(!raw||!Array.isArray(raw.results)||!Array.isArray(raw.reflections))return blank();return {...blank(),...raw,sharing:{...blank().sharing,...(raw.sharing||{})}};}catch{return blank();}}
function save(data){if(activeMode==='account')throw new Error('Use the Supabase training repository for account data.');localStorage.setItem(activeStorageKey,JSON.stringify(data));}
const average = values => values.length ? (values.reduce((a,b)=>a+b,0)/values.length).toFixed(1) : '—';

export const MENTAL_ITEMS = [
  { id:'confidence', label:'Confiance perçue', prompt:'Je me sens capable de gérer les difficultés adaptées à mon niveau.' },
  { id:'focus', label:'Concentration', prompt:'Je parviens à maintenir mon attention sur les informations utiles pendant l’ascension.' },
  { id:'apprehension', label:'Gestion de l’appréhension', prompt:'Je reconnais mon appréhension et prends mes décisions sans précipitation.' },
  { id:'pressure', label:'Gestion de la pression', prompt:'Sous pression, je conserve la capacité de choisir une action adaptée.' },
  { id:'recovery', label:'Récupération mentale', prompt:'Après un essai difficile, je retrouve un état propice à la suite.' },
];
export const SAFETY_GROUPS = [
  { id:'indoor', title:'Escalade en salle', context:'Moulinette et voies équipées en structure artificielle', skills:[
    ['indoor-second','Escalader en moulinette / de second'],
    ['indoor-belay-second','Assurer un grimpeur en moulinette'],
    ['indoor-lead','Escalader de premier'],
    ['indoor-belay-lead','Assurer un premier de cordée'],
    ['indoor-checks','Effectuer le contrôle mutuel et communiquer'],
    ['indoor-fall','Gérer l’assurage et les situations de chute dans un cadre adapté'],
  ]},
  { id:'outdoor', title:'Escalade sportive extérieure', context:'Voies équipées sur rocher', skills:[
    ['outdoor-second','Escalader de second en falaise'],
    ['outdoor-lead','Escalader de premier en falaise'],
    ['outdoor-belay','Assurer un premier en falaise'],
    ['outdoor-rope','Gérer le clippage et la corde selon la voie'],
    ['outdoor-anchor','Effectuer les manœuvres de haut de voie adaptées au site'],
    ['outdoor-risk','Évaluer l’équipement, l’environnement et les conditions'],
  ]},
  { id:'multipitch', title:'Voies longues / grandes voies', context:'Progression en plusieurs longueurs et gestion des relais', skills:[
    ['multi-rope','Organiser et gérer les cordes'],
    ['multi-anchor','Construire et contrôler un relais adapté'],
    ['multi-belay','Assurer depuis un relais'],
    ['multi-changeover','Gérer les transitions entre longueurs'],
    ['multi-rappel','Préparer et effectuer une descente en rappel'],
    ['multi-retreat','Évaluer une retraite et gérer les imprévus'],
  ]},
  { id:'trad', title:'Autoprotection / escalade traditionnelle', context:'Protections amovibles et choix des placements', skills:[
    ['trad-equipment','Identifier et choisir les protections adaptées'],
    ['trad-placement','Placer et évaluer des protections amovibles'],
    ['trad-anchor','Construire et contrôler un relais sur protections'],
    ['trad-risk','Évaluer la qualité du rocher et les conséquences d’une protection'],
  ]},
  { id:'boulder', title:'Bloc', context:'Salle et extérieur', skills:[
    ['boulder-landing','Identifier les zones de réception et les risques'],
    ['boulder-mats','Placer et ajuster les tapis / crash pads'],
    ['boulder-spotting','Assurer une parade adaptée lorsque nécessaire'],
    ['boulder-fall','Adopter une réception et une conduite de chute adaptées au contexte'],
  ]},
];
const SAFETY_LEVELS = [
  ['not_assessed','Non évalué'],
  ['1','1 · Connaît les principes'],
  ['2','2 · Réalise avec supervision'],
  ['3','3 · Autonome en situations habituelles'],
  ['4','4 · S’adapte à des situations complexes'],
];
export const MENTAL_VERSION = 'vh-mental-checkin-1.0';
export const TECHNIQUE_VERSION = 'vh-technique-self-assessment-1.0';
export const SAFETY_VERSION = 'vh-safety-self-assessment-1.0';
export const TECHNIQUE_ITEMS = [
  { id:'support-base', label:'Base de soutien et précision des appuis', prompt:'Je place mes pieds et mes mains avec précision et conserve une base de soutien adaptée.' },
  { id:'transitions', label:'Transitions et fluidité', prompt:'Je passe d’une position à l’autre avec des transitions contrôlées et sans mouvements inutiles.' },
  { id:'coordination', label:'Coordination globale', prompt:'Je coordonne les membres et le bassin pour réaliser les mouvements avec continuité.' },
  { id:'movement-solutions', label:'Répertoire de solutions gestuelles', prompt:'Je sais choisir et adapter plusieurs solutions techniques selon les prises et la morphologie du passage.' },
  { id:'tactics', label:'Lecture, tactique et gestion des repos', prompt:'Je repère les séquences, anticipe mes choix et utilise les repos de manière adaptée.' },
];
const latestAssessment = (data, version) => data.reflections.filter(item=>item.questionnaireVersion===version).slice().sort((a,b)=>b.date.localeCompare(a.date))[0] || null;


function badge(text,kind='') { return `<span class="tr-badge ${kind}">${esc(text)}</span>`; }
function chart(values,label){
  if(values.length<2)return `<div class="tr-chart-empty">Deux évaluations comparables ou plus permettront d’afficher une évolution.</div>`;
  const min=Math.min(...values.map(v=>Number(v.value))),max=Math.max(...values.map(v=>Number(v.value))),range=max-min||1;
  const pts=values.map((v,i)=>`${30+i*260/(values.length-1)},${110-(Number(v.value)-min)*78/range}`).join(' ');
  return `<div class="tr-chart-wrap"><svg viewBox="0 0 300 132" role="img" aria-label="${esc(label)}"><path d="M30 14V110H290" fill="none" stroke="#c9cec5" stroke-width="1"/><polyline points="${pts}" fill="none" stroke="#d58c55" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>${values.map((v,i)=>`<circle cx="${30+i*260/(values.length-1)}" cy="${110-(Number(v.value)-min)*78/range}" r="4" fill="#203c35"><title>${esc(dateLabel(v.date))}: ${esc(v.value)} ${esc(v.unit||'')}</title></circle>`).join('')}</svg><p class="tr-chart-caption">${esc(label)} · ${esc(values[0].unit||'')} · protocole identique requis</p></div>`;
}
function renderTestChart(test,series,label){
 if(test?.id==='doigts-isometriques'){
  const relative=series.filter(item=>Number(item.bodyweight)>0).map(item=>({...item,value:Number(item.value)/Number(item.bodyweight)*100,unit:'% du poids corporel'}));
  if(relative.length<2)return '<div class="tr-chart-empty">Pour afficher la courbe MIFS relative, il faut au moins deux mesures comparables avec le poids corporel renseigné.</div>';
  return chart(relative,label+' · charge relative au poids corporel');
 }
 return chart(series,label);
}


function renderMentalRadar(assessment) {
  if (!assessment) return '<div class="tr-chart-empty">Votre profil mental apparaîtra après votre première auto-évaluation.</div>';
  const count = MENTAL_ITEMS.length, cx = 145, cy = 128, radius = 82;
  const point = (index, value) => {
    const angle = (-Math.PI/2) + index * Math.PI*2/count;
    const r = radius * Math.max(0,Math.min(5,Number(value)||0)) / 5;
    return [cx + Math.cos(angle)*r, cy + Math.sin(angle)*r];
  };
  const ring = level => MENTAL_ITEMS.map((_,i)=>{const p=point(i,level);return p.join(',');}).join(' ');
  const values = MENTAL_ITEMS.map(item=>Number(assessment.scores?.['mental-'+item.id]||0));
  const polygon = values.map((value,i)=>point(i,value).join(',')).join(' ');
  const axes = MENTAL_ITEMS.map((item,i)=>{const p=point(i,5);return '<line x1="'+cx+'" y1="'+cy+'" x2="'+p[0]+'" y2="'+p[1]+'" class="tr-radar-axis"/>';}).join('');
  const rings = [1,2,3,4,5].map(level=>'<polygon points="'+ring(level)+'" class="tr-radar-ring"/>').join('');
  const dots = values.map((value,i)=>{const p=point(i,value);return '<circle cx="'+p[0]+'" cy="'+p[1]+'" r="3.5" class="tr-radar-dot"><title>'+esc(MENTAL_ITEMS[i].label)+': '+value+'/5</title></circle>';}).join('');
  return '<div class="tr-radar-layout"><svg class="tr-radar" viewBox="0 0 290 256" role="img" aria-label="Profil personnel de cinq facteurs psychologiques, échelle de 1 à 5">'+rings+axes+'<polygon points="'+polygon+'" class="tr-radar-profile"/>'+dots+'</svg><div class="tr-radar-legend">'+MENTAL_ITEMS.map((item,i)=>'<div><span>'+esc(item.label)+'</span><b>'+values[i]+'/5</b></div>').join('')+'</div></div><p class="tr-footnote">Auto-évaluation personnelle sur 5 · outil de réflexion VH non validé psychométriquement · dernière saisie : '+dateLabel(assessment.date)+'.</p>';
}
function renderCapabilityCheckinRadar(assessment,items,prefix){
 if(!assessment)return '<div class="tr-chart-empty">Aucune auto-évaluation technique pour le moment.</div>';
 const count=items.length,cx=145,cy=128,radius=82;
 const point=(index,value)=>{const angle=-Math.PI/2+index*Math.PI*2/count,r=radius*Math.max(0,Math.min(5,Number(value)||0))/5;return[cx+Math.cos(angle)*r,cy+Math.sin(angle)*r];};
 const ring=level=>items.map((_,index)=>point(index,level).join(',')).join(' ');
 const values=items.map(item=>Number(assessment.scores?.[prefix+item.id]||0));
 const polygon=values.map((value,index)=>point(index,value).join(',')).join(' ');
 const axes=items.map((item,index)=>{const p=point(index,5);return '<line x1="'+cx+'" y1="'+cy+'" x2="'+p[0]+'" y2="'+p[1]+'" class="tr-radar-axis"/>';}).join('');
 const rings=[1,2,3,4,5].map(level=>'<polygon points="'+ring(level)+'" class="tr-radar-ring"/>').join('');
 const dots=values.map((value,index)=>{const p=point(index,value);return '<circle cx="'+p[0]+'" cy="'+p[1]+'" r="3.5" class="tr-radar-dot"><title>'+esc(items[index].label)+': '+value+'/5</title></circle>';}).join('');
 return '<div class="tr-radar-layout"><svg class="tr-radar" viewBox="0 0 290 256" role="img" aria-label="Auto-évaluation technique de cinq dimensions, échelle de 1 à 5">'+rings+axes+'<polygon points="'+polygon+'" class="tr-radar-profile"/>'+dots+'</svg><div class="tr-radar-legend">'+items.map((item,index)=>'<div><span>'+esc(item.label)+'</span><b>'+values[index]+'/5</b></div>').join('')+'</div></div><p class="tr-footnote">Auto-évaluation VH · échelle 1–5 · adaptation non validée comme outil objectif · '+dateLabel(assessment.date)+'.</p>';
}

function renderPillarCard(icon,number,title,description,meta,action,label) {
  return '<article class="tr-pillar-card"><div class="tr-pillar-top"><span class="tr-pillar-icon" aria-hidden="true">'+icon+'</span><span class="tr-pillar-number">'+number+'</span></div><p class="tr-overline">'+esc(label)+'</p><h2>'+esc(title)+'</h2><p>'+esc(description)+'</p><div class="tr-pillar-meta">'+esc(meta)+'</div><button class="tr-outline-button" data-tr-action="'+action+'">Explorer <span aria-hidden="true">→</span></button></article>';
}

function resultRow(item){
 const test=historyCatalog.find(candidate=>candidate.id===item.testId);
 const side=item.side?' · '+esc(item.side):'';
 const bodyweight=item.bodyweight?' · '+esc(item.bodyweight)+' kg':'';
 const relativeLoad=test?.relativeLoad&&item.bodyweight&&item.unit==='kg'&&Number(item.bodyweight)>0?' · '+(Number(item.value)/Number(item.bodyweight)).toFixed(2).replace('.',',')+' × poids corporel <small>ratio descriptif</small>':'';
 const conditions=item.conditions?' · '+esc(item.conditions):'';
 const equipment=item.equipment?' · '+esc(item.equipment):'';
 const assistance=item.assistance&&test?.assistanceMode?' · Assistance : '+esc(item.assistance):'';
 return '<article class="tr-result-row"><span class="tr-result-icon" aria-hidden="true">⌁</span><div><strong>'+esc(test?.name||'Test physique')+'</strong><small>'+dateLabel(item.date)+' · '+esc(item.protocolLabel||'')+side+bodyweight+relativeLoad+'</small><small>'+conditions+equipment+assistance+'</small></div><b>'+esc(item.value)+' <small>'+esc(item.unit||'')+'</small></b></article>';
}
function renderPhysicalOverview(data){
 const total=activeCatalog.length||TESTS.length,activeIds=new Set(activeCatalog.map(item=>item.id));
 const activeResults=data.results.filter(item=>activeIds.has(item.testId));
 const completed=new Set(activeResults.map(item=>item.testId)).size,groups=new Map();
 for(const item of activeResults){
  const key=JSON.stringify([item.testId,item.protocolLabel,item.side||'',item.conditions||'',item.equipment||'',item.assistance||'',item.unit]);
  groups.set(key,[...(groups.get(key)||[]),item]);
 }
 const series=[...groups.values()].filter(items=>items.length>=2).map(items=>items.slice().sort((a,b)=>a.date.localeCompare(b.date)));
 series.sort((a,b)=>b[b.length-1].date.localeCompare(a[a.length-1].date));
 const chosen=series[0]||[],test=chosen.length?activeCatalog.find(item=>item.id===chosen[0].testId):null;
 const progress=Math.min(100,Math.round(completed/Math.max(1,total)*100));
 return '<section class="tr-physical-highlight"><div class="tr-physical-highlight-head"><div><p class="tr-overline">BATTERIE PHYSIQUE · VERTICAL HORIZONS</p><h2>'+total+' tests pour explorer les capacités physiques</h2><p>Des mesures séparées, répétables et interprétées avec prudence. Aucun score global.</p></div><div class="tr-battery-count"><strong>'+completed+'<small> / '+total+'</small></strong><span>tests renseignés</span></div></div><div class="tr-battery-progress" role="progressbar" aria-label="Tests physiques renseignés" aria-valuenow="'+completed+'" aria-valuemin="0" aria-valuemax="'+total+'"><span style="width:'+progress+'%"></span></div><div class="tr-physical-highlight-bottom"><div class="tr-physical-chart"><p class="tr-overline">'+(chosen.length?esc(test?.name||'Évolution physique'):'ÉVOLUTION PHYSIQUE')+'</p>'+(chosen.length?renderTestChart(test,chosen.slice(-6),test?.name||'Mesure physique'):'<div class="tr-chart-empty">Deux mesures strictement comparables sont nécessaires pour afficher une courbe. Les résultats de tests différents ne sont jamais fusionnés.</div>')+'</div><div class="tr-physical-actions"><button class="tr-primary" data-tr-action="goto-physical">Ouvrir les '+total+' tests →</button><button class="tr-outline-button" data-tr-action="goto-progress">Voir mon historique ↗</button><p class="tr-footnote">'+data.results.length+' résultat(s) sauvegardé(s) · '+series.length+' série(s) comparable(s)</p></div></div></section>';
}
function renderOverview(data){
 const mental=latestAssessment(data,MENTAL_VERSION),safety=latestAssessment(data,SAFETY_VERSION);
 const evaluatedSafety=safety?Object.values(safety.scores||{}).filter(value=>value!=='not_assessed'&&value!==''&&value!==null).length:0;
 const totalSafety=SAFETY_GROUPS.reduce((sum,group)=>sum+group.skills.length,0);
 const latest=data.results.slice().sort((a,b)=>b.date.localeCompare(a.date)).slice(0,3);
 return '<section class="tr-hero"><div><p class="tr-overline">VERTICAL HORIZONS · CLIMBING PROFILE</p><h1>Comprendre sa progression<br><em>dans toutes ses dimensions.</em></h1><p>Un tableau de bord pour relier tests physiques, ressenti personnel et compétences techniques, sans mélanger leurs échelles.</p><div class="tr-hero-actions"><button class="tr-primary" data-tr-action="goto-physical">Commencer les tests ↗</button><button class="tr-hero-link" data-tr-action="goto-progress">Voir l’évolution</button></div></div><div class="tr-hero-art" aria-hidden="true"><div class="tr-sun"></div><div class="tr-ridge ridge-back"></div><div class="tr-ridge ridge-front"></div><span class="tr-art-label">CLIMBING PROFILE</span></div></section><div class="tr-notice"><span class="tr-notice-dot"></span><div><strong>'+(activeMode==='demo'?'Mode démonstration local':'Compte My Progress')+'</strong><p>'+(activeMode==='demo'?'Les données restent dans ce navigateur.':'Vos résultats sont privés dans votre compte. Le partage avec un instructeur dépend de vos autorisations.')+'</p></div><button class="tr-text-button" data-tr-action="privacy">Confidentialité →</button></div>'+renderPhysicalOverview(data)+'<div class="tr-section-head"><div><p class="tr-overline">CLIMBING PROFILE</p><h2>Quatre domaines complémentaires</h2><p class="tr-muted">Aucun score global : chaque domaine possède ses propres méthodes et échelles.</p></div></div><div class="tr-pillar-grid">'+renderPillarCard('◈','01','Physique','Force spécifique, puissance et endurance; compléments généraux clairement séparés.',data.results.length+' résultat(s) enregistré(s)','goto-physical',activeCatalog.length+' tests & repères')+renderPillarCard('⌁','02','Technique du mouvement','Appuis, transitions, coordination, solutions gestuelles et tactique.',latestAssessment(data,TECHNIQUE_VERSION)?'Dernière auto-évaluation · '+dateLabel(latestAssessment(data,TECHNIQUE_VERSION).date):'Aucune auto-évaluation','goto-technique','5 dimensions · autoévaluation VH')+renderPillarCard('◎','03','Mental','Confiance, concentration, appréhension et pression.',mental?'Dernière auto-évaluation · '+dateLabel(mental.date):'Aucune auto-évaluation','goto-mental','Repères personnels')+renderPillarCard('◇','04','Sécurité & autonomie','26 compétences par discipline; observations instructeur séparées.',evaluatedSafety+' / '+totalSafety+' compétences renseignées','goto-safety','Matrice contextualisée')+'</div><div class="tr-overview-columns"><section class="tr-overview-panel"><div class="tr-section-head"><div><p class="tr-overline">MENTAL · PROFIL PERSONNEL</p><h2>Votre dernier repère</h2></div><button class="tr-text-button" data-tr-action="goto-mental">Évaluer →</button></div>'+renderMentalRadar(mental)+'</section><section class="tr-overview-panel"><div class="tr-section-head"><div><p class="tr-overline">DONNÉES & PARTAGE</p><h2>Votre espace personnel</h2></div></div><div class="tr-stats tr-stats-compact"><article><span class="tr-stat-label">Tests physiques</span><strong>'+data.results.length+'</strong><small>Résultats enregistrés</small></article><article><span class="tr-stat-label">Auto-évaluations</span><strong>'+data.reflections.filter(item=>item.questionnaireVersion===MENTAL_VERSION).length+'</strong><small>Repères mentaux</small></article><article><span class="tr-stat-label">Partage</span><strong>'+(Object.values(data.sharing).some(Boolean)?'Actif':'Privé')+'</strong><small>Autorisations séparées</small></article></div><p class="tr-footnote">Vous gardez le contrôle de vos données. Un instructeur ne voit que les catégories que vous avez explicitement choisi de partager.</p></section></div><div class="tr-goals-link"><div><p class="tr-overline">GARDER LE CAP</p><h2>Relier l’évaluation aux objectifs.</h2><p>Transformez vos observations en priorités de travail et retrouvez vos objectifs existants dans My Progress.</p></div><button class="tr-outline-button" data-tr-action="goto-goals">Mes objectifs →</button></div><div class="tr-section-head"><div><p class="tr-overline">DERNIERS REPÈRES</p><h2>Mesures physiques récentes</h2></div><button class="tr-text-button" data-tr-action="goto-progress">Voir l’évolution →</button></div>'+(latest.length?'<div class="tr-result-list">'+latest.map(resultRow).join('')+'</div>':'<div class="tr-empty"><div class="tr-empty-icon">⌁</div><div><h3>Tout commence ici</h3><p>Ajoutez un premier test reproductible pour construire votre historique physique.</p></div><button class="tr-primary" data-tr-action="goto-physical">Voir les tests</button></div>');
}
// Card photos are illustrative only; protocol instructions remain the source of measurement details.
function testCard(test){
 const proposed=/proposition|exploratoire|adaptation VH à valider/i.test(test.status||'');
 const photos = {
   'doigts-isometriques': { id:'5916185', photographer:'Tima Miroshnichenko', source:'https://www.pexels.com/photo/close-up-photo-of-a-hand-holding-on-a-grip-5916185/', alt:'Gros plan d’une main de grimpeur sur une prise.' },
   'half-crimp-20mm': { id:'5384161', photographer:'Allan Mas', source:'https://www.pexels.com/photo/crop-climber-hanging-on-wall-5384161/', alt:'Main de grimpeur engagée sur une prise en salle.' },
   'open-hand-20mm': { id:'6675620', photographer:'cottonbro studio', source:'https://www.pexels.com/photo/person-hand-holding-on-a-rock-climbing-wall-6675620/', alt:'Main ouverte en contact avec des prises d’escalade.' },
   'weighted-pinch': { id:'7591314', photographer:'Pavel Danilyuk', source:'https://www.pexels.com/photo/a-person-gripping-on-a-black-climbing-hold-7591314/', alt:'Main saisissant une prise d’escalade en gros plan.' },
   'inclined-sloper': { id:'8729220', photographer:'Katya Wolf', source:'https://www.pexels.com/photo/climber-holding-on-a-rock-8729220/', alt:'Main de grimpeur en préhension ouverte sur une prise arrondie.' },
   'squat-une-jambe': { id:'15491992', photographer:'Jonathan Borba', source:'https://www.pexels.com/photo/a-woman-doing-squats-in-a-park-15491992/', alt:'Sportive réalisant un squat sur une jambe.' }
 };
 const photo = photos[test.id];
 const svgRef = photo ? `<figure class="tr-test-photo"><img src="https://images.pexels.com/photos/${photo.id}/pexels-photo-${photo.id}.jpeg?auto=compress&amp;cs=tinysrgb&amp;w=900" alt="${esc(photo.alt)}" class="tr-test-svg" width="900" height="600" loading="lazy" decoding="async" /><figcaption>Photo : ${esc(photo.photographer)} · <a href="${esc(photo.source)}" target="_blank" rel="noopener noreferrer">Pexels</a> · illustration, pas un protocole</figcaption></figure>` : '';
 return '<article class="tr-test-card '+(proposed?'tr-test-card-proposal':'')+'"><div class="tr-card-top">'+badge(test.level,'sage')+'<span class="tr-card-mark">'+(proposed?'VH':'↗')+'</span></div><p class="tr-overline">'+esc(CATEGORIES.find(x=>x[0]===test.category)?.[1]||'Évaluation')+'</p><h3>'+esc(test.name)+'</h3><p>'+esc(test.capacity)+'</p>'+svgRef+'<span class="tr-evidence-tag '+(proposed?'is-proposal':'')+'">'+(proposed?'PROPOSITION VH':'ÉTAT DES CONNAISSANCES')+'</span><button class="tr-primary tr-test-open" data-tr-action="test-detail" data-id="'+test.id+'">Protocole & résultat →</button></article>';
}
function renderTests(data){
 const count=activeCatalog.length;
 return '<div class="tr-page-intro tr-tests-intro"><p class="tr-overline">BATTERIE PHYSIQUE · 01 / 04</p><h1>Mesurer. Comparer.<br><em>Comprendre, sans surinterpréter.</em></h1><p>'+count+' protocoles pour suivre des capacités physiques pertinentes ou utiles à titre exploratoire. Les résultats restent individuels et dépendent du protocole, du niveau et du matériel.</p><div class="tr-tests-intro-meta"><strong>'+count+' tests</strong><span>Protocoles versionnés</span><span>Pas de score global</span></div></div><div class="tr-callout"><strong>Précaution :</strong> ces évaluations ne sont pas un bilan médical. Ne testez pas une zone douloureuse ou récemment blessée. Les tests maximaux, notamment des doigts, demandent une familiarité technique et un encadrement compétent. Arrêtez si douleur, vertige ou perte de contrôle.</div><div class="tr-filter-row"><span>'+count+' fiches · choisir un test pour consulter le protocole</span><select id="tr-filter" aria-label="Filtrer par capacité"><option value="">Toutes les capacités</option>'+CATEGORIES.map(([id,name])=>'<option value="'+id+'">'+name+'</option>').join('')+'</select></div>'+CATEGORIES.map(([id,name,desc])=>'<section class="tr-category" data-tr-category="'+id+'"><div class="tr-section-head"><div><p class="tr-overline">CAPACITÉ</p><h2>'+name+'</h2><p>'+desc+'</p></div>'+badge(activeCatalog.filter(t=>t.category===id).length+' '+(activeCatalog.filter(t=>t.category===id).length===1?'test':'tests'))+'</div><div class="tr-test-grid">'+activeCatalog.filter(t=>t.category===id).map(testCard).join('')+'</div></section>').join('')+'<p class="tr-footnote">Les tests marqués « Proposition VH » sont des mesures exploratoires dont la fiabilité ou le transfert ne sont pas établis. Les tests issus de la littérature ont eux aussi des limites selon le sexe, le niveau, la discipline et le matériel. Aucun résultat isolé ne classe un grimpeur; il n’existe pas de score global validé pour cette batterie.</p>'+testDetail(data.selectedTest)+resultDialog(data.selectedTest)+'</section>';
}
function testDetail(id){
 if(!id)return '';
 const t=activeCatalog.find(x=>x.id===id);if(!t)return '';
 const proposed=/proposition|exploratoire|adaptation VH à valider/i.test(t.status||'');
 return '<dialog class="tr-dialog" id="tr-detail"><button class="tr-dialog-close" data-tr-action="close-dialog" aria-label="Fermer">×</button><p class="tr-overline">'+esc(t.capacity)+'</p><h2>'+esc(t.name)+'</h2>'+badge(t.level,'sage')+'<p class="tr-dialog-status">'+esc(t.status)+'</p><div class="tr-detail-grid"><div><h3>Matériel</h3><p>'+esc(t.equipment)+'</p><h3>Protocole · '+esc(t.version)+'</h3><ol>'+t.protocol.map(p=>'<li>'+esc(p)+'</li>').join('')+'</ol><h3>Transfert à l’escalade</h3><p>'+esc(t.transfer||(proposed?'Transfert à la performance en escalade non établi.':'Les résultats dépendent de la discipline, du niveau et du protocole; aucune conclusion individuelle ne peut être tirée d’une seule mesure.'))+'</p><h3>Précautions & limites</h3><p>'+esc(t.caution)+'</p></div><aside><span class="tr-overline">À CONSIGNER</span><strong>'+esc(t.unit)+'</strong><p>Gardez la même configuration et le même matériel pour suivre une évolution.</p>'+(t.source?'<a href="'+t.source+'" target="_blank" rel="noopener noreferrer">Étude / revue de référence ↗</a>':'<span>Aucune étude spécifique n’est revendiquée pour cette proposition.</span>')+(t.secondarySource?'<a href="'+t.secondarySource+'" target="_blank" rel="noopener noreferrer">Revue systématique MIFS · 2025 ↗</a>':'')+'<button class="tr-primary" data-tr-action="record" data-id="'+t.id+'">Enregistrer un résultat</button></aside></div></dialog>';
}
function resultDialog(id,existing=null){
 if(!id)return '';
 const t=activeCatalog.find(x=>x.id===id);if(!t)return '';
 const val=key=>esc(existing?.[key]??'');
 const sideOptions=t.sideMode?'<label>Côté évalué<select name="side" required><option value="">Choisir</option><option value="Gauche" '+(existing?.side==='Gauche'?'selected':'')+'>Gauche</option><option value="Droit" '+(existing?.side==='Droit'?'selected':'')+'>Droit</option></select></label>':'';
 const bodyweight=t.trackBodyweight?'<label>Poids corporel (kg)'+(t.bodyweightRequired?' · obligatoire':' · facultatif')+'<input name="bodyweight" type="number" min="20" max="300" step="0.1" value="'+val('bodyweight')+'" '+(t.bodyweightRequired?'required':'')+' inputmode="decimal"></label>':'';
 const assistance=t.assistanceMode?'<label>Assistance/support<select name="assistance"><option value="" '+(existing?.assistance===''?'selected':'')+'>Aucun</option><option value="Corde" '+(existing?.assistance==='Corde'?'selected':'')+'>Corde</option><option value="Partenaire" '+(existing?.assistance==='Partenaire'?'selected':'')+'>Partenaire</option><option value="Élastique" '+(existing?.assistance==='Élastique'?'selected':'')+'>Élastique</option><option value="Poulie / contrepoids" '+(existing?.assistance==='Poulie / contrepoids'?'selected':'')+'>Poulie / contrepoids</option><option value="Murs de sécurité" '+(existing?.assistance==='Murs de sécurité'?'selected':'')+'>Murs de sécurité</option></select></label>':'';
 const conditions=[...new Set([existing?.conditions,...(t.conditionsOptions||['Protocole standard de la fiche'])].filter(Boolean))];
 const equipment=[...new Set([existing?.equipment,...(t.equipmentOptions||[t.equipment||'Matériel du protocole'])].filter(Boolean))];
 return '<dialog class="tr-dialog tr-form-dialog" id="tr-record"><button class="tr-dialog-close" data-tr-action="close-dialog" aria-label="Fermer">×</button><p class="tr-overline">NOUVEAU REPÈRE · '+esc(existing?.protocolLabel||t.version)+'</p><h2>'+esc(t.name)+'</h2><form id="tr-result-form" class="tr-form"><input type="hidden" name="testId" value="'+t.id+'"><input type="hidden" name="protocolVersion" value="'+esc(existing?.protocolLabel||t.version)+'"><input type="hidden" name="resultUnit" value="'+esc(existing?.unit||t.unit)+'"><input type="hidden" name="id" value="'+val('id')+'"><input type="hidden" name="attempt" value="'+(existing?.attempt||1)+'"><label class="tr-result-primary">Résultat · '+esc(t.unit)+'<input name="value" type="number" min="0" max="'+(t.maxValue||100000)+'" step="'+(t.step||'any')+'" value="'+val('value')+'" required inputmode="decimal" placeholder="Saisir la mesure"></label><label>Date<input name="date" type="date" value="'+(val('date')||today())+'" required></label>'+sideOptions+bodyweight+assistance+'<label class="tr-wide">Configuration réalisée<select name="conditions" required>'+conditions.map(option=>'<option value="'+esc(option)+'" '+(existing?.conditions===option?'selected':'')+'>'+esc(option)+'</option>').join('')+'</select></label><label class="tr-wide">Matériel utilisé<select name="equipment">'+equipment.map(option=>'<option value="'+esc(option)+'" '+(existing?.equipment===option?'selected':'')+'>'+esc(option)+'</option>').join('')+'</select></label><details class="tr-advanced-fields"><summary>Ajouter un commentaire ou une précision (facultatif)</summary><label>Remarque<textarea name="notes" maxlength="600" placeholder="Ex. hauteur de cible, assistance, sensations ou incident technique…">'+val('notes')+'</textarea></label></details><p class="tr-form-note">'+(activeMode==='demo'?'Mode local : rien n’est envoyé à Supabase.':'Enregistrement privé dans votre compte My Progress, protégé par les policies RLS.')+' Pour comparer deux mesures, conservez la même variante, la même configuration et le même matériel.</p><div class="tr-form-error" id="tr-result-error" role="alert"></div><button class="tr-primary" type="submit">'+(existing?'Enregistrer les modifications':activeMode==='demo'?'Enregistrer dans ce navigateur':'Enregistrer dans mon compte My Progress')+'</button></form></dialog>';
}
function renderReflection(data){
 const ordered=data.reflections.filter(r=>r.questionnaireVersion===MENTAL_VERSION).slice().sort((a,b)=>b.date.localeCompare(a.date));
 const last=ordered[0]||null;
 const rows=ordered.map((r,i)=>'<article class="tr-reflection-row"><div><strong>'+dateLabel(r.date)+'</strong><small>'+ (i===0?'Dernière saisie':'Repère personnel') +'</small></div><div class="tr-score-chips">'+MENTAL_ITEMS.map(item=>'<span>'+esc(item.label.slice(0,7))+' <b>'+esc(r.scores?.['mental-'+item.id]??'—')+'/5</b></span>').join('')+'</div><span class="tr-row-actions"><button data-tr-edit-assessment="mental" data-id="'+esc(r.id)+'">Modifier</button><button data-tr-delete-assessment data-id="'+esc(r.id)+'">Supprimer</button></span></article>').join('');
 return '<div class="tr-page-intro"><p class="tr-overline">03 · MENTAL</p><h1>Votre expérience compte.<br><em>Apprenez à l’observer.</em></h1><p>Un point de repère personnel sur la confiance, l’attention et la gestion de la pression en escalade.</p><div class="tr-callout">Cet outil de réflexion a été créé pour My Progress. Il n’est pas un questionnaire psychométrique validé, ne constitue pas un diagnostic et ne remplace pas la CAS-20 ou un accompagnement psychologique. Les instruments scientifiques seront intégrés séparément, après vérification des versions et des droits d’utilisation.</div></div><section class="tr-mental-summary"><div class="tr-section-head"><div><p class="tr-overline">VOTRE PROFIL</p><h2>Radar de perception personnelle</h2></div></div>'+renderMentalRadar(last)+'</section><form id="tr-mental-form" class="tr-reflection-form" data-assessment-version="'+MENTAL_VERSION+'"><input type="hidden" name="id"><div class="tr-form-top"><div><span class="tr-overline">NOUVELLE AUTO-ÉVALUATION</span><h2>Comment vous vous situez aujourd’hui</h2></div><label>Date<input name="date" type="date" value="'+today()+'" required></label></div><p class="tr-scale-hint">Pour chaque phrase, choisissez une valeur de 1 (pas du tout) à 5 (tout à fait). Répondez selon votre expérience récente, sans chercher la « bonne » réponse.</p>'+MENTAL_ITEMS.map(item=>'<fieldset class="tr-dimension"><legend><span>'+esc(item.label)+'</span><small>1 à 5</small></legend><p class="tr-question-prompt">'+esc(item.prompt)+'</p><div class="tr-rating"><span class="tr-scale-end">Pas du tout</span><div role="radiogroup" aria-label="'+esc(item.label)+'">'+[1,2,3,4,5].map(n=>'<label><input type="radio" name="mental-'+item.id+'" value="'+n+'" '+(last?.scores?.['mental-'+item.id]===n?'checked':'')+' required><span>'+n+'</span></label>').join('')+'</div><span class="tr-scale-end">Tout à fait</span></div></fieldset>').join('')+'<details class="tr-advanced-fields"><summary>Ajouter des précisions personnelles (facultatif)</summary><div class="tr-form-grid"><label>Un point d’appui<textarea name="strength" maxlength="500" placeholder="Dans quelles situations vous sentez-vous à l’aise ?"></textarea></label><label>Un aspect à travailler<textarea name="growth" maxlength="500" placeholder="Quel aspect aimeriez-vous développer ?"></textarea></label><label class="tr-wide">Contexte / note personnelle<textarea name="note" maxlength="700"></textarea></label></div></details><div class="tr-form-error" id="tr-mental-error" role="alert"></div><button class="tr-primary" type="submit">Enregistrer mon repère mental</button></form>'+(rows?'<section class="tr-history"><div class="tr-section-head"><div><p class="tr-overline">HISTORIQUE</p><h2>Évaluations précédentes</h2></div></div>'+rows+'</section>':'');
}


function renderTechnique(data){
 const ordered=data.reflections.filter(row=>row.questionnaireVersion===TECHNIQUE_VERSION).slice().sort((a,b)=>b.date.localeCompare(a.date));
 const last=ordered[0]||null;
 const history=ordered.map((row,index)=>'<article class="tr-reflection-row"><div><strong>'+dateLabel(row.date)+'</strong><small>'+(index===0?'Dernière auto-évaluation':'Historique')+'</small></div><div class="tr-score-chips">'+TECHNIQUE_ITEMS.map(item=>'<span>'+esc(item.label.slice(0,10))+' <b>'+esc(row.scores?.['technique-'+item.id]??'—')+'/5</b></span>').join('')+'</div><span class="tr-row-actions"><button data-tr-edit-assessment="technique" data-id="'+esc(row.id)+'">Modifier</button><button data-tr-delete-assessment data-id="'+esc(row.id)+'">Supprimer</button></span></article>').join('');
 return '<div class="tr-page-intro"><p class="tr-overline">TECHNIQUE · MOUVEMENT</p><h1>Observer le mouvement.<br><em>Développer son répertoire.</em></h1><p>Une auto-évaluation structurée autour de cinq dimensions du mouvement en escalade.</p><div class="tr-callout"><strong>Cadre scientifique :</strong> les domaines s’inspirent des dimensions observées par le CM-PAT de Taylor et al. (2020), un outil vidéo coté par des évaluateurs. Ce formulaire VH est une adaptation originale d’auto-réflexion : ce n’est pas le CM-PAT, n’en reproduit pas les items et n’est pas validé comme mesure objective. Une observation par un coach sur vidéo reste différente d’une auto-évaluation.</div></div><section class="tr-mental-summary"><div class="tr-section-head"><div><p class="tr-overline">VOTRE PROFIL DE MOUVEMENT</p><h2>Cinq repères techniques</h2></div></div>'+renderCapabilityCheckinRadar(last,TECHNIQUE_ITEMS,'technique-')+'</section><form id="tr-technique-form" class="tr-reflection-form" data-assessment-version="'+TECHNIQUE_VERSION+'"><input type="hidden" name="id"><div class="tr-form-top"><div><span class="tr-overline">AUTO-ÉVALUATION TECHNIQUE VH</span><h2>Dans votre escalade récente</h2></div><label>Date<input name="date" type="date" value="'+today()+'" required></label></div><p class="tr-scale-hint">Évaluez votre capacité habituelle dans des passages adaptés à votre niveau : 1 (rarement maîtrisé) à 5 (maîtrisé de façon régulière). Notez le contexte et la discipline.</p>'+TECHNIQUE_ITEMS.map(item=>'<fieldset class="tr-dimension"><legend><span>'+esc(item.label)+'</span><small>1 à 5</small></legend><p class="tr-question-prompt">'+esc(item.prompt)+'</p><div class="tr-rating"><span class="tr-scale-end">Rarement</span><div role="radiogroup" aria-label="'+esc(item.label)+'">'+[1,2,3,4,5].map(value=>'<label><input type="radio" name="technique-'+item.id+'" value="'+value+'" '+(last?.scores?.['technique-'+item.id]===value?'checked':'')+' required><span>'+value+'</span></label>').join('')+'</div><span class="tr-scale-end">Régulièrement</span></div></fieldset>').join('')+'<details class="tr-advanced-fields"><summary>Ajouter le contexte et les points à travailler</summary><div class="tr-form-grid"><label>Discipline / contexte<input name="strength" maxlength="500" placeholder="Bloc, voie, dévers, dalle…"></label><label>Priorité technique<textarea name="growth" maxlength="500" placeholder="Quel geste ou quelle situation voulez-vous améliorer ?"></textarea></label><label class="tr-wide">Notes personnelles<textarea name="note" maxlength="700"></textarea></label></div></details><div class="tr-form-error" id="tr-technique-error" role="alert"></div><button class="tr-primary" type="submit">Enregistrer mon profil technique</button></form>'+(history?'<section class="tr-history"><div class="tr-section-head"><div><p class="tr-overline">HISTORIQUE</p><h2>Auto-évaluations précédentes</h2></div></div>'+history+'</section>':'');
}

function safetyPermissionStatus(permission,generalConsent,now=Date.now()){
 if(!generalConsent)return 'Suspendu · consentement général désactivé';
 if(!permission?.allowCoachObservation)return 'Non autorisé';
 if(permission.expiresAt&&Date.parse(permission.expiresAt)<=now)return 'Expiré · modifiez la date pour réactiver';
 return permission.expiresAt?'Autorisé jusqu’au '+dateLabel(permission.expiresAt):'Autorisé sans date d’expiration';
}
function renderSafetyPermissionControls(data){
 if(activeMode==='demo')return '<section class="tr-safety-sharing"><div><p class="tr-overline">PARTAGE DES OBSERVATIONS</p><h2>Autorisations par compétence</h2></div><div class="tr-callout">Cette fonction nécessite une connexion à votre compte My Progress. Le mode démonstration ne crée ni permissions ni observations fictives.</div></section>';
 const permissions=new Map((data.safetyPermissions||[]).map(item=>[item.contextId+':'+item.competencyId,item]));
 const generalConsent=!!data.sharing?.observations;
 const groups=SAFETY_GROUPS.map((group,index)=>{
  const rows=group.skills.map(([id,label])=>{
   const key=group.id+':'+id,permission=permissions.get(key),checked=!!permission?.allowCoachObservation,expiry=permission?.expiresAt?String(permission.expiresAt).slice(0,10):'';
   return '<article class="tr-permission-row"><div class="tr-permission-name"><strong>'+esc(label)+'</strong><small>'+esc(safetyPermissionStatus(permission,generalConsent))+'</small></div><label class="tr-permission-toggle"><input type="checkbox" data-tr-safety-permission="'+esc(key)+'" '+(checked?'checked':'')+' '+(generalConsent?'':'disabled')+'><span>Autoriser</span></label><label class="tr-permission-expiry">Date d’expiration <input type="date" data-tr-safety-expiry="'+esc(key)+'" value="'+esc(expiry)+'" '+(generalConsent?'':'disabled')+'></label></article>';
  }).join('');
  const count=generalConsent?group.skills.filter(([id])=>{const permission=permissions.get(group.id+':'+id);return permission?.allowCoachObservation&&(!permission.expiresAt||Date.parse(permission.expiresAt)>Date.now());}).length:0;
  return '<details class="tr-safety-group tr-permission-group" '+(index===0?'open':'')+'><summary><span><b>'+String(index+1).padStart(2,'0')+' · '+esc(group.title)+'</b><small>'+esc(group.context)+'</small></span><span class="tr-safety-count">'+count+' / '+group.skills.length+' actives</span></summary><div class="tr-permission-list">'+rows+'</div></details>';
 }).join('');
 return '<section class="tr-safety-sharing"><div class="tr-section-head"><div><p class="tr-overline">PARTAGE DES OBSERVATIONS</p><h2>Choisir ce que l’instructeur peut observer</h2><p>Vous autorisez chaque compétence séparément. Une absence d’autorisation signifie aucun accès.</p></div><button class="tr-text-button" type="button" data-tr-action="privacy">Consentement général →</button></div>'+(generalConsent?'<p class="tr-permission-state is-active">Consentement général actif · seules les compétences autorisées et non expirées sont accessibles.</p>':'<div class="tr-callout">Le consentement général « Autoriser les observations du professeur » est désactivé. Vos choix individuels sont conservés, mais aucun instructeur ne peut les consulter ni ajouter une observation.</div>')+'<form id="tr-safety-permissions-form">'+groups+'<p class="tr-footnote">Sans date : autorisation sans expiration automatique. La révocation empêche les prochains accès de l’instructeur, mais ne supprime pas votre historique.</p><div class="tr-form-error" id="tr-safety-permissions-error" role="alert"></div><button class="tr-primary" type="submit" '+(generalConsent?'':'disabled')+'>Enregistrer mes autorisations</button></form></section>';
}
function renderSafetyObservationHistory(data){
 const observations=(data.safetyObservations||[]).slice().sort((a,b)=>b.date.localeCompare(a.date));
 if(!observations.length)return '<section class="tr-safety-observations"><div class="tr-section-head"><div><p class="tr-overline">REGARD DE L’INSTRUCTEUR</p><h2>Observations par compétence</h2></div></div><div class="tr-empty"><div class="tr-empty-icon">◇</div><div><h3>Aucune observation structurée</h3><p>Les observations apparaîtront ici lorsqu’un instructeur aura consigné une tâche autorisée. Votre autoévaluation restera indépendante.</p></div></div></section>';
 const labels=new Map(SAFETY_GROUPS.flatMap(group=>group.skills.map(([id,label])=>[group.id+':'+id,{label,context:group.title}])));
 const rows=observations.map(item=>{
  const meta=labels.get(item.contextId+':'+item.competencyId)||{label:item.competencyId,context:item.contextId};
  const observed=item.evidenceStatus==='observed';
  return '<article class="tr-safety-observation"><div class="tr-safety-observation-top"><div><small>'+esc(meta.context)+' · '+dateLabel(item.date)+'</small><h3>'+esc(meta.label)+'</h3></div>'+badge(observed?'Niveau observé · '+item.observedLevel+'/4':'Éléments insuffisants',observed?'sage':'')+'</div>'+(item.setting?'<p class="tr-observation-setting">Situation · '+esc(item.setting)+'</p>':'')+'<p>'+esc(item.observation)+'</p>'+(item.nextFocus?'<small>Prochain point de travail · '+esc(item.nextFocus)+'</small>':'')+'<small class="tr-observation-author">Observation enregistrée par un instructeur autorisé</small></article>';
 }).join('');
 return '<section class="tr-safety-observations"><div class="tr-section-head"><div><p class="tr-overline">REGARD DE L’INSTRUCTEUR</p><h2>Observations par compétence</h2><p>Éléments observés en situation · distincts de votre autoévaluation.</p></div>'+badge(observations.length+' observation(s)')+'</div><div class="tr-safety-observation-list">'+rows+'</div><p class="tr-footnote">Les niveaux sont contextuels et descriptifs. Ils ne constituent ni une certification, ni une qualification, ni une autorisation d’encadrer.</p></section>';
}

function renderSafety(data){
 const ordered=data.reflections.filter(r=>r.questionnaireVersion===SAFETY_VERSION).slice().sort((a,b)=>b.date.localeCompare(a.date));
 const last=ordered[0]||null;
 const assessed=last?Object.values(last.scores||{}).filter(value=>value!=='not_assessed'&&value!==''&&value!==null).length:0;
 const total=SAFETY_GROUPS.reduce((sum,group)=>sum+group.skills.length,0);
 const groupMarkup=SAFETY_GROUPS.map((group,index)=>'<details class="tr-safety-group" '+(index===0?'open':'')+'><summary><span><b>'+String(index+1).padStart(2,'0')+' · '+esc(group.title)+'</b><small>'+esc(group.context)+'</small></span><span class="tr-safety-count">'+group.skills.filter(([id])=>last?.scores?.['safety-'+id]&&last.scores['safety-'+id]!=='not_assessed').length+' / '+group.skills.length+'</span></summary><div class="tr-safety-skills">'+group.skills.map(([id,label])=>'<label class="tr-safety-skill"><span>'+esc(label)+'</span><select name="safety-'+id+'" aria-label="'+esc(label)+'">'+SAFETY_LEVELS.map(([value,text])=>'<option value="'+value+'" '+((last?.scores?.['safety-'+id]??'not_assessed')===value?'selected':'')+'>'+text+'</option>').join('')+'</select></label>').join('')+'</div></details>').join('');
 const history=ordered.map((r,i)=>'<article class="tr-reflection-row"><div><strong>'+dateLabel(r.date)+'</strong><small>'+ (i===0?'Dernière autoévaluation':'Historique') +'</small></div><div class="tr-score-chips"><span>Compétences renseignées <b>'+Object.values(r.scores||{}).filter(v=>v!=='not_assessed'&&v!==''&&v!==null).length+'/'+total+'</b></span></div><span class="tr-row-actions"><button data-tr-edit-assessment="safety" data-id="'+esc(r.id)+'">Modifier</button><button data-tr-delete-assessment data-id="'+esc(r.id)+'">Supprimer</button></span></article>').join('');
 return '<div class="tr-page-intro"><p class="tr-overline">04 · SÉCURITÉ</p><h1>Compétences de sécurité.<br><em>Autonomie et vigilance.</em></h1><p>Cartographiez votre expérience par discipline et par contexte, sans confondre autoévaluation, compétence observée et qualification professionnelle.</p><div class="tr-callout"><strong>Important :</strong> cette matrice est un outil d’auto-positionnement, pas une certification ni une validation de sécurité. Les manœuvres critiques doivent être évaluées en situation réelle par un professionnel compétent. Un niveau déclaré ne prouve pas une capacité à enseigner ou à encadrer.</div></div><section class="tr-safety-overview"><div><p class="tr-overline">COUVERTURE DU PROFIL</p><strong>'+assessed+' <small>/ '+total+'</small></strong><p>compétences renseignées dans la dernière autoévaluation</p></div><div class="tr-coverage-track"><span style="width:'+Math.round(assessed/total*100)+'%"></span></div></section><form id="tr-safety-form" class="tr-reflection-form" data-assessment-version="'+SAFETY_VERSION+'"><input type="hidden" name="id"><div class="tr-form-top"><div><span class="tr-overline">AUTOÉVALUATION TECHNIQUE</span><h2>Mon niveau actuel par compétence</h2></div><label>Date<input name="date" type="date" value="'+today()+'" required></label></div><p class="tr-scale-hint">Choisissez le niveau qui décrit le mieux votre expérience actuelle. « Non évalué » signifie que vous ne souhaitez pas encore vous positionner.</p>'+groupMarkup+'<details class="tr-advanced-fields"><summary>Ajouter mon expérience et des notes (facultatif)</summary><div class="tr-form-grid"><label class="tr-wide">Expérience et contexte<textarea name="note" maxlength="1500" placeholder="Sites, fréquence de pratique, conditions rencontrées, formations suivies…"></textarea></label><label>Points maîtrisés<textarea name="strength" maxlength="500"></textarea></label><label>Compétences à travailler<textarea name="growth" maxlength="500"></textarea></label></div></details><div class="tr-form-error" id="tr-safety-error" role="alert"></div><button class="tr-primary" type="submit">Enregistrer mon profil technique</button></form>'+renderSafetyPermissionControls(data)+renderSafetyObservationHistory(data)+(history?'<section class="tr-history"><div class="tr-section-head"><div><p class="tr-overline">HISTORIQUE</p><h2>Évaluations précédentes</h2></div></div>'+history+'</section>':'');
}

function renderCoachSection(data){if(data.coachNotes.length)return data.coachNotes.map(note=>`<article class="tr-coach-note"><div><strong>${dateLabel(note.date)} · ${esc(note.domain)}</strong><p data-no-translate>${esc(note.observation)}</p>${note.nextFocus?`<small>Prochain point de travail · ${esc(note.nextFocus)}</small>`:''}</div></article>`).join('');return `<div class="tr-empty tr-coach-empty"><div class="tr-empty-icon">◎</div><div><h3>${activeMode==='demo'?'Aucune observation de démonstration':'Aucune observation partagée pour le moment'}</h3><p>${activeMode==='demo'?'Le mode démo ne crée pas de faux commentaires de professeur.':'Les observations apparaîtront après saisie du professeur, si vous avez autorisé ce partage.'}</p></div>${activeMode==='account'?`<button class="tr-text-button" data-tr-action="privacy">Gérer l’autorisation →</button>`:''}</div>`;}

function renderProgress(data){
  const displayCatalog=historyCatalog.length?historyCatalog:activeCatalog;
  const matched=displayCatalog.filter(t=>data.results.some(r=>r.testId===t.id));
  const physical=matched.length?matched.map(t=>{const testRows=data.results.filter(r=>r.testId===t.id),groups=new Map(),archived=!activeCatalog.some(active=>active.id===t.id);for(const r of testRows){const key=JSON.stringify([r.protocolLabel,r.side||'',r.conditions,r.equipment||'',r.assistance||'',r.unit]);groups.set(key,[...(groups.get(key)||[]),r]);}return [...groups.values()].map((series,index)=>{series.sort((a,b)=>a.date.localeCompare(b.date));const historyNote=archived?'<p class="tr-footnote">Test historique · absent de la batterie active. Les résultats sont conservés pour consultation; la modification n’est pas disponible.</p>':'';return '<article class="tr-progress-card"><div><h3>'+esc(t.name)+(groups.size>1?' · Configuration '+(index+1):'')+'</h3>'+historyNote+'<p>Cette série regroupe uniquement les entrées dont le côté, l’unité, le protocole, les conditions, le matériel et l’assistance consignés sont identiques. Vérifiez que la configuration réelle l’est aussi.</p></div>'+renderTestChart(t,series,t.name)+series.slice().reverse().map(resultRow).join('')+'</article>';}).join('');}).join(''):'<div class="tr-empty"><div class="tr-empty-icon">↗</div><div><h3>Vos mesures apparaîtront ici</h3><p>Enregistrez plusieurs résultats avec un protocole stable pour visualiser une tendance.</p></div><button class="tr-outline-button" data-tr-action="goto-physical">Voir les tests</button></div>';
  const mental=data.reflections.filter(r=>r.questionnaireVersion===MENTAL_VERSION).slice().sort((a,b)=>a.date.localeCompare(b.date));
  const technique=data.reflections.filter(r=>r.questionnaireVersion===TECHNIQUE_VERSION).slice().sort((a,b)=>a.date.localeCompare(b.date));
  const safety=data.reflections.filter(r=>r.questionnaireVersion===SAFETY_VERSION).slice().sort((a,b)=>b.date.localeCompare(a.date));
  const legacy=data.reflections.filter(r=>r.questionnaireVersion==='vh-reflection-1.0');
  const mentalHistory=mental.length?MENTAL_ITEMS.map(item=>{const series=mental.filter(r=>Number.isFinite(Number(r.scores?.['mental-'+item.id]))).map(r=>({date:r.date,value:Number(r.scores['mental-'+item.id]),unit:'/5'}));return '<article class="tr-progress-card tr-dimension-progress"><div><h3>'+esc(item.label)+'</h3><p>Repère subjectif personnel · échelle 1–5 · aucune norme ni interprétation clinique.</p><strong>'+(series.length?series.at(-1).value:'—')+'<small> / 5</small></strong></div>'+chart(series,item.label)+'</article>';}).join(''):'<div class="tr-empty"><div class="tr-empty-icon">◎</div><div><h3>Votre profil mental apparaîtra ici</h3><p>Enregistrez plusieurs autoévaluations pour observer vos propres tendances.</p></div><button class="tr-outline-button" data-tr-action="goto-mental">Faire le point</button></div>';
  const techniqueHistory=technique.length?TECHNIQUE_ITEMS.map(item=>{const series=technique.filter(row=>Number.isFinite(Number(row.scores?.['technique-'+item.id]))).map(row=>({date:row.date,value:Number(row.scores['technique-'+item.id]),unit:'/5'}));return '<article class="tr-progress-card tr-dimension-progress"><div><h3>'+esc(item.label)+'</h3><p>Auto-évaluation VH inspirée de dimensions du CM-PAT · non validée comme mesure objective.</p><strong>'+(series.length?series.at(-1).value:'—')+'<small> / 5</small></strong></div>'+chart(series,item.label)+'</article>';}).join(''):'<div class="tr-empty"><h3>Votre profil technique apparaîtra ici</h3><p>Renseignez l’auto-évaluation du mouvement pour observer vos tendances.</p><button class="tr-outline-button" data-tr-action="goto-technique">Faire le point</button></div>';
  const latestSafety=safety[0]||null;
  const safetyCount=latestSafety?Object.values(latestSafety.scores||{}).filter(v=>v!=='not_assessed'&&v!==''&&v!==null).length:0;
  const safetySummary=latestSafety?'<div class="tr-safety-overview"><div><p class="tr-overline">DERNIÈRE AUTOÉVALUATION · '+dateLabel(latestSafety.date)+'</p><strong>'+safetyCount+' <small>/ '+SAFETY_GROUPS.reduce((n,g)=>n+g.skills.length,0)+'</small></strong><p>compétences renseignées · niveaux déclarés, non validés</p></div></div>':'<div class="tr-empty"><div class="tr-empty-icon">◇</div><div><h3>Aucune compétence renseignée</h3><p>La matrice technique et sécurité vous permettra de noter votre expérience par discipline.</p></div><button class="tr-outline-button" data-tr-action="goto-safety">Ouvrir la matrice</button></div>';
  const legacyHistory=legacy.length?'<details class="tr-legacy-history"><summary>Anciennes autoévaluations générales ('+legacy.length+')</summary>'+legacy.slice().sort((a,b)=>b.date.localeCompare(a.date)).map(r=>'<p>'+dateLabel(r.date)+' · '+Object.entries(r.scores||{}).map(([k,v])=>esc(k)+': '+esc(v)+'/5').join(' · ')+'</p>').join('')+'</details>':'';
  return '<div class="tr-page-intro"><p class="tr-overline">PROGRESSION · HISTORIQUE</p><h1>Observer les évolutions,<br><em>sans mélanger les mesures.</em></h1><p>Les séries sont séparées par protocole et par type d’évaluation. Une progression personnelle n’est pas une norme de performance.</p></div><section class="tr-progress-section"><div class="tr-section-head"><div><p class="tr-overline">01 · Physique</p><h2>Mesures physiques</h2></div>'+badge(data.results.length+' résultats')+'</div>'+physical+'</section><section class="tr-progress-section"><div class="tr-section-head"><div><p class="tr-overline">02 · TECHNIQUE</p><h2>Repères du mouvement</h2></div>'+badge(technique.length+' évaluations')+'</div>'+techniqueHistory+'</section><section class="tr-progress-section"><div class="tr-section-head"><div><p class="tr-overline">03 · MENTAL</p><h2>Repères psychologiques personnels</h2></div>'+badge(mental.length+' évaluations')+'</div>'+mentalHistory+legacyHistory+'</section><section class="tr-progress-section"><div class="tr-section-head"><div><p class="tr-overline">04 · SÉCURITÉ</p><h2>Compétences de sécurité et autonomie</h2></div>'+badge(safety.length+' évaluations')+'</div>'+safetySummary+'</section><section class="tr-progress-section"><div class="tr-section-head"><div><p class="tr-overline">REGARD DU PROFESSEUR</p><h2>Observations partagées</h2></div>'+badge('Autorisation distincte')+'</div>'+renderCoachSection(data)+'</section>';
 }function renderPrivacy(data){return `<div class="tr-page-intro"><p class="tr-overline">VOS DONNÉES</p><h1>Le partage, à votre rythme.</h1><p>${activeMode==='demo'?'En démonstration, ces réglages ne donnent aucun accès réel au professeur.':'Ces autorisations sont enregistrées séparément dans votre compte My Progress et imposées par RLS.'}</p></div><div class="tr-privacy-card"><div class="tr-callout">${activeMode==='demo'?'DÉMO LOCALE · Les commutateurs sont enregistrés uniquement dans ce navigateur.':'Chaque autorisation est distincte. Les données restent privées par défaut; une relation de coaching active et les règles RLS sont également requises.'}</div>${[['results','Partager mes résultats de tests'],['reflections','Partager mes auto-évaluations'],['observations','Autoriser les observations du professeur']].map(([key,label])=>`<label class="tr-consent"><span><strong>${label}</strong><small>Autorisation séparée · désactivée par défaut</small></span><input type="checkbox" data-tr-share="${key}" ${data.sharing[key]?'checked':''}><i aria-hidden="true"></i></label>`).join('')}${activeMode==='demo'?'<button class="tr-outline-button" data-tr-action="reset-demo">Effacer les données de démonstration</button>':''}<p class="tr-footnote">La révocation bloque les accès suivants via RLS. Elle ne supprime pas les données déjà enregistrées.</p></div>`;}

function moduleFrame(view,mode,content){
 const nav=[['training','Vue d’ensemble'],['training-library','Idées & séances'],['training-tests','01 · Physique'],['training-technique','02 · Technique'],['training-reflection','03 · Mental'],['training-safety','04 · Sécurité'],['training-progress','Progression'],['training-privacy','Partage & confidentialité']];
 const title=nav.find(([id])=>id===view)?.[1]||nav[0][1];
 return `<div class="training-module"><div class="tr-module-heading"><div><p class="tr-overline">VERTICAL HORIZONS · MY PROGRESS</p><h1>Entraînement</h1></div>${view==='training-library'?'':`<label class="tr-mode-control"><span>Source des données</span><select data-tr-mode aria-label="Choisir le mode de données"><option value="account" ${mode==='account'?'selected':''} ${supabaseEnvironment==='test'?'':'disabled'}>Mon compte Supabase</option><option value="demo" ${mode==='demo'?'selected':''}>Démonstration locale</option></select></label>`}</div><nav class="tr-tabs" aria-label="Navigation Entraînement">${nav.map(([id,label])=>`<button data-tr-view="${id}" class="${id===view?'active':''}" ${id===view?'aria-current="page"':''}>${label}</button>`).join('')}</nav><div class="tr-content" data-tr-current="${title}">${content}</div></div>`;
}

export async function renderTraining(view='training',state={}){
 activeMode=state.mode==='demo'?'demo':'account';
 activeStorageKey = `${KEY}.${String(state.userId||'local').replace(/[^a-zA-Z0-9-]/g,'').slice(0,80)}`;
 if(view==='training-library') return moduleFrame(view,activeMode,renderTrainingLibrary());
 let data;
 try {
   if(activeMode==='demo'){data=load();activeCatalog=TESTS;historyCatalog=TESTS;}
   else {if(!state.userId)throw new TrainingDataError('TRAINING_ACCESS_DENIED',{code:'TRAINING_ACCESS_DENIED'});activeAccountData=await loadTrainingAccount(state.userId);data=activeAccountData;const activeIds=new Set(TESTS.map(item=>item.id)),archivedById=new Map();for(const item of activeAccountData.catalog||[]){if(activeIds.has(item.id))continue;const previous=archivedById.get(item.id);if(!previous||(item.isCurrent&&!previous.isCurrent)||(item.isCurrent===previous.isCurrent&&String(item.capturedAt||'')>String(previous.capturedAt||'')))archivedById.set(item.id,item);}historyCatalog=[...TESTS,...archivedById.values()];/* The checked-in list is the active UI catalogue; remote snapshots are retained only to label historical results. */activeCatalog=TESTS;}
   data.selectedTest=state.selectedTest||null;
   const content=view==='training-library'?renderTrainingLibrary():view==='training-tests'?renderTests(data):view==='training-reflection'?renderReflection(data):view==='training-technique'?renderTechnique(data):view==='training-safety'?renderSafety(data):view==='training-progress'?renderProgress(data):view==='training-privacy'?renderPrivacy(data):renderOverview(data);
   return moduleFrame(view,activeMode,content);
 } catch(error) {
   activeAccountData=null;activeCatalog=[];historyCatalog=[];
   const message=trainingErrorMessage(error);
   return moduleFrame(view,activeMode,`<div class="tr-page-intro"><p class="tr-overline">DONNÉES DU COMPTE</p><h1>Connexion Entraînement indisponible</h1><div class="tr-callout">${esc(message)}</div><button class="tr-outline-button" data-tr-action="retry">Réessayer</button></div>`);
 }
}

export function bindTraining(app,navigate,{userId,mode=activeMode,onModeChange=()=>{},onPlan=()=>{}}={}){
 bindTrainingLibrary(app,onPlan);
 app.querySelectorAll('[data-tr-view]').forEach(button=>button.addEventListener('click',()=>navigate(button.dataset.trView)));
 app.querySelectorAll('[data-tr-action="goto-tests"],[data-tr-action="goto-physical"]').forEach(button=>button.addEventListener('click',()=>navigate('training-tests')));
 app.querySelectorAll('[data-tr-action="goto-reflection"],[data-tr-action="goto-mental"]').forEach(button=>button.addEventListener('click',()=>navigate('training-reflection')));
 app.querySelectorAll('[data-tr-action="goto-safety"]').forEach(button=>button.addEventListener('click',()=>navigate('training-safety')));
 app.querySelectorAll('[data-tr-action="goto-technique"]').forEach(button=>button.addEventListener('click',()=>navigate('training-technique')));
 app.querySelectorAll('[data-tr-action="goto-progress"]').forEach(button=>button.addEventListener('click',()=>navigate('training-progress')));
 app.querySelectorAll('[data-tr-action="goto-goals"]').forEach(button=>button.addEventListener('click',()=>navigate('goals')));
 app.querySelectorAll('[data-tr-action="privacy"]').forEach(button=>button.addEventListener('click',()=>navigate('training-privacy')));
 app.querySelector('[data-tr-mode]')?.addEventListener('change',e=>onModeChange(e.currentTarget.value));
 app.querySelector('[data-tr-action="retry"]')?.addEventListener('click',()=>navigate('training'));
 app.querySelectorAll('[data-tr-action="test-detail"]').forEach(button=>button.addEventListener('click',()=>{const holder=document.createElement('div');holder.innerHTML=testDetail(button.dataset.id)+resultDialog(button.dataset.id);const detail=holder.firstElementChild,record=holder.lastElementChild;document.body.append(detail,record);detail.showModal();bindDialog(detail,record,app,navigate,{userId,mode});}));
 app.querySelectorAll('[data-tr-edit-result]').forEach(button=>button.addEventListener('click',()=>{const item=load().results.find(row=>row.id===button.dataset.trEditResult),holder=document.createElement('div');if(!item)return;const current=activeCatalog.find(test=>test.id===item.testId);if(!current||current.version!==item.protocolLabel){showTrainingError(app,'Ce protocole historique n’est pas disponible pour modifier ce résultat. La version enregistrée est conservée.');return;}holder.innerHTML=resultDialog(item.testId,item);const dialog=holder.firstElementChild;document.body.append(dialog);dialog.showModal();dialog.querySelector('[data-tr-action="close-dialog"]').addEventListener('click',()=>{dialog.close();dialog.remove();});bindResultForm(dialog,app,navigate,{userId,mode});}));
 app.querySelectorAll('[data-tr-delete-result]').forEach(button=>button.addEventListener('click',()=>deleteResult(button.dataset.trDeleteResult,app,navigate,{userId,mode})));
 const filter=app.querySelector('#tr-filter');filter?.addEventListener('change',()=>app.querySelectorAll('[data-tr-category]').forEach(section=>section.hidden=!!filter.value&&section.dataset.trCategory!==filter.value));
 app.querySelectorAll('[data-tr-share]').forEach(input=>input.addEventListener('change',async()=>{
  const data=load(),key=input.dataset.trShare,previous=data.sharing[key];
  if(key==='observations'&&input.checked!==previous){
   const message=input.checked
    ?'Réactiver le consentement général rendra de nouveau accessibles les compétences individuelles encore autorisées et non expirées. Continuer ?'
    :'Retirer le consentement général suspendra immédiatement les accès de l’instructeur. Vos autorisations par compétence seront conservées, mais inactives. Continuer ?';
   if(!confirm(message)){input.checked=previous;return;}
  }
  data.sharing[key]=input.checked;
  try{if(mode==='demo')save(data);else await saveTrainingConsent(userId,key,input.checked);if(mode==='account')navigate('training-privacy');}
  catch(error){input.checked=previous;showTrainingError(app,trainingErrorMessage(error));}
 }));
 app.querySelector('[data-tr-action="reset-demo"]')?.addEventListener('click',()=>{if(mode==='demo'&&confirm('Effacer les résultats et auto-évaluations de démonstration de ce navigateur ?')){save(blank());navigate('training-privacy');}});
 app.querySelector('#tr-result-form')?.addEventListener('submit',e=>{e.preventDefault();persistResult(e.currentTarget,app,navigate,{userId,mode});});
 app.querySelector('#tr-reflection-form')?.addEventListener('submit',e=>{e.preventDefault();persistReflection(e.currentTarget,app,navigate,{userId,mode});});
 app.querySelector('#tr-mental-form')?.addEventListener('submit',e=>{e.preventDefault();persistProfileAssessment(e.currentTarget,app,navigate,{userId,mode},MENTAL_VERSION,MENTAL_ITEMS.map(item=>'mental-'+item.id),'tr-mental-error');});
 app.querySelector('#tr-technique-form')?.addEventListener('submit',e=>{e.preventDefault();persistProfileAssessment(e.currentTarget,app,navigate,{userId,mode},TECHNIQUE_VERSION,TECHNIQUE_ITEMS.map(item=>'technique-'+item.id),'tr-technique-error');});
 app.querySelector('#tr-safety-form')?.addEventListener('submit',e=>{e.preventDefault();persistProfileAssessment(e.currentTarget,app,navigate,{userId,mode},SAFETY_VERSION,SAFETY_GROUPS.flatMap(group=>group.skills.map(([id])=>'safety-'+id)),'tr-safety-error');});
 app.querySelector('#tr-safety-permissions-form')?.addEventListener('submit',async e=>{
  e.preventDefault();
  if(mode!=='account'||!userId)return;
  const form=e.currentTarget,errorNode=form.querySelector('#tr-safety-permissions-error'),button=form.querySelector('button[type="submit"]');
  const existing=new Map((activeAccountData?.safetyPermissions||[]).map(item=>[item.contextId+':'+item.competencyId,item]));
  const changes=[];
  for(const group of SAFETY_GROUPS)for(const [id] of group.skills){
   const key=group.id+':'+id,checkbox=form.querySelector('[data-tr-safety-permission="'+key+'"]'),dateInput=form.querySelector('[data-tr-safety-expiry="'+key+'"]');
   if(!checkbox||!dateInput)continue;
   const previous=existing.get(key),allowed=checkbox.checked,expiryDate=dateInput.value;
   if(expiryDate&&expiryDate<today()&&allowed){errorNode.textContent='Une date d’expiration ne peut pas être antérieure à aujourd’hui.';return;}
   let expiresAt=null;
   try{expiresAt=expiryDate?toZurichIso(expiryDate+'T23:59'):null;}catch{errorNode.textContent='Vérifiez les dates d’expiration saisies.';return;}
   const previousDate=previous?.expiresAt?String(previous.expiresAt).slice(0,10):'';
   if(!previous&&!allowed&&!expiresAt)continue;
   if(previous&&previous.allowCoachObservation===allowed&&previousDate===expiryDate)continue;
   changes.push({contextId:group.id,competencyId:id,allowed,expiresAt});
  }
  if(!changes.length){errorNode.textContent='Aucune modification à enregistrer.';return;}
  button.disabled=true;errorNode.textContent='';
  try{
   for(const item of changes)await saveSafetyCompetencyPermission(userId,item.contextId,item.competencyId,item.allowed,item.expiresAt);
   activeAccountData=null;navigate('training-safety');
  }catch(error){errorNode.textContent=trainingErrorMessage(error);}
  finally{button.disabled=false;}
 });
 app.querySelectorAll('[data-tr-edit-assessment]').forEach(button=>button.addEventListener('click',()=>editProfileAssessment(app,button.dataset.trEditAssessment,button.dataset.id)));
 app.querySelectorAll('[data-tr-delete-assessment]').forEach(button=>button.addEventListener('click',()=>deleteProfileAssessment(button.dataset.id,app,navigate,{userId,mode},app.querySelector('#tr-safety-form')?'training-safety':app.querySelector('#tr-technique-form')?'training-technique':'training-reflection')));
 app.querySelectorAll('[data-tr-edit-reflection]').forEach(button=>button.addEventListener('click',()=>editReflectionForm(app,button.dataset.trEditReflection)));
 app.querySelectorAll('[data-tr-delete-reflection]').forEach(button=>button.addEventListener('click',()=>deleteReflection(button.dataset.trDeleteReflection,app,navigate,{userId,mode})));
}

function editProfileAssessment(app,type,id){
 const selector=type==='mental'?'#tr-mental-form':type==='technique'?'#tr-technique-form':'#tr-safety-form';
 const form=app.querySelector(selector);
 const item=load().reflections.find(row=>row.id===id);
 if(!form||!item)return;
 form.elements.id.value=item.id;
 form.elements.date.value=item.date;
 for(const [key,value] of Object.entries(item.scores||{})){
   const field=form.elements.namedItem(key);
   if(!field)continue;
   if(field instanceof RadioNodeList){const input=form.querySelector('input[name="'+CSS.escape(key)+'"][value="'+CSS.escape(String(value))+'"]');if(input)input.checked=true;}
   else field.value=String(value);
 }
 for(const key of ['strength','growth','note'])if(form.elements.namedItem(key))form.elements.namedItem(key).value=item[key]||'';
 form.scrollIntoView({behavior:'smooth',block:'start'});
}

async function deleteProfileAssessment(id,app,navigate,ctx,returnView){
 if(!confirm('Supprimer cette auto-évaluation ? Cette action est définitive.'))return;
 try{
   if(ctx.mode==='demo'){const data=load();data.reflections=data.reflections.filter(row=>row.id!==id);save(data);}
   else await deleteSelfAssessment(id,ctx.userId);
   activeAccountData=null;navigate(returnView);
 }catch(error){showTrainingError(app,trainingErrorMessage(error));}
}

async function persistProfileAssessment(form,app,navigate,ctx,version,keys,errorId){
 const fd=new FormData(form),scores={},errorNode=app.querySelector('#'+errorId);
 for(const key of keys){
   const raw=fd.get(key);
   if(raw===null||raw===''){errorNode.textContent='Complétez les repères avant d’enregistrer.';return;}
   scores[key]=raw==='not_assessed'?'not_assessed':Number(raw);
 }
 const id=fd.get('id')||null;
 const row={id,date:fd.get('date'),questionnaireVersion:version,scores,strength:String(fd.get('strength')||'').trim(),growth:String(fd.get('growth')||'').trim(),note:String(fd.get('note')||'').trim(),enteredBySelf:true};
 const button=form.querySelector('button[type=submit]');button.disabled=true;errorNode.textContent='';
 try{
   if(ctx.mode==='demo'){
     const data=load();
     if(id)data.reflections=data.reflections.map(item=>item.id===id?{...item,...row}:item);
     else data.reflections.push({...row,id:crypto.randomUUID()});
     save(data);
   }else if(id)await updateSelfAssessment(id,ctx.userId,row);
   else await insertSelfAssessment(ctx.userId,row);
   activeAccountData=null;navigate('training-progress');
 }catch(error){errorNode.textContent=trainingErrorMessage(error);}
 finally{button.disabled=false;}
}

function showTrainingError(app,message){let node=app.querySelector('#tr-operation-error');if(!node){node=document.createElement('p');node.id='tr-operation-error';node.className='tr-form-error';node.setAttribute('role','alert');app.prepend(node);}node.textContent=message;}
async function persistResult(form,app,navigate,ctx,dialogRoot=form.closest('dialog')){
 const fd=new FormData(form),value=Number(fd.get('value')),err=form.querySelector('#tr-result-error');if(!Number.isFinite(value)||value<0){err.textContent='Saisissez une valeur positive.';return;}
 const test=activeCatalog.find(t=>t.id===fd.get('testId'));if(!test){err.textContent='Ce test n’est plus dans le catalogue. Rechargez la page.';return;}
 const id=fd.get('id')||null,row={id,testId:test.id,value,unit:fd.get('resultUnit')||test.unit,date:fd.get('date'),side:fd.get('side'),attempt:Number(fd.get('attempt')),bodyweight:fd.get('bodyweight')?Number(fd.get('bodyweight')):null,conditions:fd.get('conditions').trim(),equipment:fd.get('equipment').trim(),notes:fd.get('notes').trim(),protocolLabel:fd.get('protocolVersion')||test.version,assistance:fd.get('assistance')||null};
 const button=form.querySelector('button[type=submit]');button.disabled=true;
 try{if(ctx.mode==='demo'){const data=load();if(id)data.results=data.results.map(item=>item.id===id?{...item,...row,enteredBy:'client'}:item);else data.results.push({...row,id:crypto.randomUUID(),enteredBy:'client',enteredBySelf:true});save(data);}else if(id)await updateTrainingResult(id,ctx.userId,row);else await insertTrainingResult(ctx.userId,ctx.userId,row);if(dialogRoot){dialogRoot.close();dialogRoot.remove();}activeAccountData=null;navigate('training-progress');}catch(error){err.textContent=trainingErrorMessage(error);}finally{button.disabled=false;}
}
async function deleteResult(id,app,navigate,ctx){if(!confirm('Supprimer ce résultat ? Cette action est définitive.'))return;try{if(ctx.mode==='demo'){const data=load();data.results=data.results.filter(row=>row.id!==id);save(data);}else await deleteTrainingResult(id,ctx.userId);activeAccountData=null;navigate('training-progress');}catch(error){showTrainingError(app,trainingErrorMessage(error));}}
function editReflectionForm(app,id){const item=load().reflections.find(row=>row.id===id),form=app.querySelector('#tr-reflection-form');if(!item||!form)return;form.elements.id.value=item.id;form.elements.date.value=item.date;form.elements.strength.value=item.strength||'';form.elements.growth.value=item.growth||'';form.elements.note.value=item.note||'';for(const [name,value]of Object.entries(item.scores)){const input=form.querySelector(`input[name="${CSS.escape(name)}"][value="${value}"]`);if(input)input.checked=true;}form.scrollIntoView({behavior:'smooth',block:'start'});}
async function persistReflection(form,app,navigate,ctx){const fd=new FormData(form),scores={};for(const group of Object.keys(DIMENSIONS))for(let i=0;i<DIMENSIONS[group].length;i++){const value=fd.get(`${group}-${i}`);if(!value){app.querySelector('#tr-reflection-error').textContent='Complétez chaque repère avant d’enregistrer.';return;}scores[`${group}-${i}`]=Number(value);}const id=fd.get('id')||null,row={id,date:fd.get('date'),questionnaireVersion:'vh-reflection-1.0',scores,strength:fd.get('strength').trim(),growth:fd.get('growth').trim(),note:fd.get('note').trim(),enteredBySelf:true};const button=form.querySelector('button[type=submit]');button.disabled=true;try{if(ctx.mode==='demo'){const data=load();if(id)data.reflections=data.reflections.map(item=>item.id===id?row:item);else data.reflections.push({...row,id:crypto.randomUUID()});save(data);}else if(id)await updateSelfAssessment(id,ctx.userId,row);else await insertSelfAssessment(ctx.userId,row);activeAccountData=null;navigate('training-progress');}catch(error){app.querySelector('#tr-reflection-error').textContent=trainingErrorMessage(error);}finally{button.disabled=false;}}
async function deleteReflection(id,app,navigate,ctx){if(!confirm('Supprimer cette auto-évaluation ? Cette action est définitive.'))return;try{if(ctx.mode==='demo'){const data=load();data.reflections=data.reflections.filter(row=>row.id!==id);save(data);}else await deleteSelfAssessment(id,ctx.userId);activeAccountData=null;navigate('training-reflection');}catch(error){showTrainingError(app,trainingErrorMessage(error));}}
function bindDialog(detail,record,app,navigate,ctx){detail.querySelector('[data-tr-action="close-dialog"]')?.addEventListener('click',()=>{detail.close();detail.remove();record.remove();});detail.querySelector('[data-tr-action="record"]')?.addEventListener('click',()=>{detail.close();record.showModal();});record.querySelector('[data-tr-action="close-dialog"]')?.addEventListener('click',()=>{record.close();record.remove();detail.remove();});bindResultForm(record,app,navigate,ctx);}
function bindResultForm(dialog,app,navigate,ctx){dialog.querySelector('#tr-result-form')?.addEventListener('submit',e=>{e.preventDefault();persistResult(e.currentTarget,app,navigate,ctx,dialog);});}
