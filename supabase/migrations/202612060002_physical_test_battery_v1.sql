-- Vertical Horizons physical test battery v1.0.
-- Additive catalogue release. Existing result rows and historic protocol snapshots are preserved.
-- This migration is applied by isolated CI only until explicitly authorized for a remote project.

insert into public.training_test_catalog
  (id,category,name,capacity,unit,status,evidence_level,source_url,equipment,protocol_steps,protocol_version,precautions,published,updated_at)
values
  (
    'doigts-isometriques','doigts','Force isométrique des doigts',
    'Charge totale maximale soutenue en prise pendant 5 secondes','kg',
    'Test MIFS étudié chez les grimpeurs · protocole de référence à conserver',
    'Fiabilité test-retest élevée et association modérée au niveau dans l’étude',
    'https://pubmed.ncbi.nlm.nih.gov/32149883/',
    'Réglette de 20 mm, système de poulie/contrepoids étalonné et chronomètre.',
    '["Réservé aux grimpeurs expérimentés, sans douleur ni blessure récente aux doigts, poignets ou coudes. Faire un échauffement progressif.","Fixer une réglette de 20 mm, une préhension demi-arquée et une prise unilatérale. Utiliser une poulie pour ajouter ou retirer de la charge afin de permettre un maintien contrôlé de 5 secondes.","Consigner le poids corporel et la charge totale effectivement soutenue selon la méthode du dispositif. Réaliser jusqu’à 3 essais avec une récupération complète; retenir la meilleure tentative valide.","Conserver le même montage, la même profondeur, la même main et la même méthode de calcul lors des évaluations suivantes. Arrêter immédiatement en cas de douleur."]'::jsonb,
    'VH battery 1.0',
    'Test exigeant pour les doigts, réservé aux grimpeurs expérimentés et sans douleur. Le résultat dépend du montage et ne se compare pas entre appareils. Respecter l’échauffement, le maintien de 5 s, la prise et la récupération. Arrêter si douleur.',
    true,now()
  ),
  (
    'tractions-strictes','haut','Tractions strictes',
    'Endurance de force de tirage du haut du corps','répétitions',
    'Tractions citées dans une revue systématique escalade 2025 · niveau dépendant',
    'Fiabilité rapportée et discrimination de certains niveaux · pas de seuil universel',
    'https://pubmed.ncbi.nlm.nih.gov/39216626/',
    'Barre fixe stable et prise clairement définie.',
    '["Choisir et conserver la prise (pronation, largeur des épaules recommandée) et l’amplitude.","Départ bras tendus, tirer jusqu’à ce que le menton dépasse clairement la barre, sans élan ni balancement.","Réaliser des répétitions propres; arrêter lorsque l’amplitude ou le contrôle ne sont plus respectés.","Noter le poids corporel et toute assistance éventuelle. Ne pas comparer des variantes différentes."]'::jsonb,
    'VH battery 1.0',
    'La prise, l’amplitude, le tempo et les critères de répétition modifient le résultat. Utiliser la même barre et la même technique à chaque évaluation. Arrêter en cas de douleur à l’épaule ou au coude.',
    true,now()
  ),
  (
    'pompes-strictes','haut','Pompes strictes',
    'Endurance de poussée du haut du corps','répétitions',
    'Proposition VH · transfert à la performance en escalade non établi',
    'Standardisation proposée · pas de norme de performance',
    null,
    'Sol stable et repère de profondeur fixe (par exemple un bloc de hauteur constante).',
    '["Définir la largeur des mains, la position des pieds et un repère de profondeur identique à chaque séance.","Garder une ligne stable tête-tronc-bassin; descendre jusqu’au repère sans douleur.","Revenir bras tendus sans verrouillage forcé; compter uniquement les répétitions respectant tous les critères.","Arrêter lorsque la position ou l’amplitude n’est plus maintenue. Noter toute adaptation."]'::jsonb,
    'VH battery 1.0',
    'Proposition de suivi Vertical Horizons, non validée pour l’escalade. Le résultat dépend de la profondeur, de l’inclinaison, de la largeur des mains et du tempo. Consigner ces paramètres et garder la même variante.',
    true,now()
  ),
  (
    'squat-une-jambe','bas','Squat unilatéral vers une cible',
    'Contrôle et endurance de force unilatérale des jambes','répétitions valides / 5',
    'Proposition VH · transfert à la performance en escalade non établi',
    'Standardisation proposée · contrôle observé, pas de score clinique',
    null,
    'Banc ou cible de hauteur constante, repère au sol facultatif.',
    '["Choisir une hauteur de cible et une profondeur sans douleur; mesurer et consigner cette hauteur.","Réaliser jusqu’à 5 répétitions par jambe, sans assistance des mains, avec le même placement des pieds.","Compter une répétition seulement si la cible est touchée de façon contrôlée, le pied reste stable et l’équilibre est conservé.","Arrêter en cas de douleur, de perte d’équilibre ou de compensation importante. Enregistrer séparément gauche et droite."]'::jsonb,
    'VH battery 1.0',
    'Proposition VH de suivi descriptif. La hauteur de cible, l’équilibre, les chaussures et l’amplitude doivent rester constants. Une répétition valide n’est pas une évaluation diagnostique. Ne pas poursuivre en cas de douleur.',
    true,now()
  ),
  (
    'saut-contre-mouvement','bas','Saut vertical avec contre-mouvement',
    'Puissance des membres inférieurs','cm',
    'CMJ inclus dans une batterie FSC 2025 pour l’escalade de vitesse · interprétation spécifique',
    'Étudié pour la puissance en vitesse · ne pas généraliser au bloc ou à la difficulté',
    'https://pmc.ncbi.nlm.nih.gov/articles/PMC10203485/',
    'Tapis de saut, plateforme ou méthode de mesure de hauteur documentée.',
    '["Utiliser la même surface, le même dispositif et la même méthode de calcul de hauteur à chaque test.","Définir une position standard (mains sur les hanches recommandées) et réaliser un contre-mouvement suivi d’un saut vertical maximal.","Effectuer jusqu’à 3 essais avec récupération suffisante; retenir la meilleure mesure valide.","Noter la méthode de mesure et la position des bras. Arrêter en cas de douleur ou d’instabilité à la réception."]'::jsonb,
    'VH battery 1.0',
    'Le matériel, la technique et l’utilisation des bras changent la mesure. Les résultats publiés en escalade sont hétérogènes; aucun seuil ni barème VH n’est fourni. Ne comparer qu’une méthode identique.',
    true,now()
  ),
  (
    'gainage-ventral','endurance','Gainage ventral',
    'Endurance isométrique du tronc en position ventrale','secondes',
    'Proposition VH · fiabilité générale étudiée, transfert escalade non établi',
    'Signal limité selon le niveau · protocole VH non validé',
    'https://pubmed.ncbi.nlm.nih.gov/35064915/',
    'Tapis de sol et chronomètre.',
    '["Se placer sur les avant-bras et les pieds, coudes sous les épaules, corps aligné.","Démarrer le chronomètre lorsque la position est stabilisée.","Arrêter lorsque le bassin s’affaisse ou monte durablement, que l’alignement est perdu ou qu’une douleur apparaît.","Appliquer le même critère d’arrêt et la même variante à chaque test; utiliser une limite de 120 secondes."]'::jsonb,
    'VH battery 1.0',
    'Proposition de suivi VH. Les tests de gainage dépendent du critère d’arrêt et de la technique. Noter la variante; une mesure longue n’est pas nécessairement meilleure. Arrêter en cas de douleur.',
    true,now()
  ),
  (
    'gainage-lateral','endurance','Gainage latéral',
    'Endurance isométrique latérale du tronc','secondes',
    'Proposition VH · mesure de suivi bilatérale',
    'Données générales limitées · transfert escalade non établi',
    'https://pubmed.ncbi.nlm.nih.gov/35064915/',
    'Tapis de sol et chronomètre.',
    '["Se placer sur un avant-bras, coude sous l’épaule, jambes tendues ou variante standardisée.","Aligner tête, tronc et bassin; démarrer le chronomètre une fois la position stabilisée.","Arrêter lorsque l’alignement n’est plus maintenu ou qu’une douleur apparaît; limite de 90 secondes.","Mesurer séparément les deux côtés, dans les mêmes conditions et avec la même variante."]'::jsonb,
    'VH battery 1.0',
    'Proposition de suivi VH. Comparer uniquement le même côté et la même variante. Les différences gauche/droite ne constituent pas un diagnostic. Arrêter en cas de douleur.',
    true,now()
  ),
  (
    'fente-cheville','mobilite','Fente genou-au-mur',
    'Dorsiflexion de cheville en charge','cm',
    'Protocole de mobilité général · transfert à l’escalade non établi',
    'Fiabilité étudiée en mobilité générale',
    'https://pubmed.ncbi.nlm.nih.gov/23997389/',
    'Mur et règle ou repère au sol.',
    '["Choisir la condition pied nu ou chaussé et la conserver.","Garder le talon au sol et avancer le genou dans l’axe du pied jusqu’au mur, sans douleur.","Mesurer la distance entre le gros orteil et le mur, séparément à gauche et à droite.","Utiliser le même repère et la même méthode de mesure lors des répétitions."]'::jsonb,
    'VH battery 1.0',
    'Une mesure de mobilité ne pose pas de diagnostic et ne prédit pas la performance. Le chaussage, le placement du pied et la méthode changent le résultat.',
    true,now()
  )
on conflict (id) do update set
  category=excluded.category,
  name=excluded.name,
  capacity=excluded.capacity,
  unit=excluded.unit,
  status=excluded.status,
  evidence_level=excluded.evidence_level,
  source_url=excluded.source_url,
  equipment=excluded.equipment,
  protocol_steps=excluded.protocol_steps,
  protocol_version=excluded.protocol_version,
  precautions=excluded.precautions,
  published=excluded.published,
  updated_at=excluded.updated_at;

-- Release a new immutable snapshot for each protocol. Previous snapshots remain
-- queryable; only the current pointer changes.
update public.training_test_protocol_versions
set is_current=false
where test_id in (
  'doigts-isometriques','tractions-strictes','pompes-strictes','squat-une-jambe',
  'saut-contre-mouvement','gainage-ventral','gainage-lateral','fente-cheville'
) and is_current;

insert into public.training_test_protocol_versions
  (test_id,protocol_version,category,name,capacity,unit,status,evidence_level,source_url,equipment,protocol_steps,precautions,is_current)
select
  id,protocol_version,category,name,capacity,unit,status,evidence_level,source_url,equipment,protocol_steps,precautions,true
from public.training_test_catalog
where id in (
  'doigts-isometriques','tractions-strictes','pompes-strictes','squat-une-jambe',
  'saut-contre-mouvement','gainage-ventral','gainage-lateral','fente-cheville'
)
on conflict (test_id,protocol_version) do update set
  category=excluded.category,
  name=excluded.name,
  capacity=excluded.capacity,
  unit=excluded.unit,
  status=excluded.status,
  evidence_level=excluded.evidence_level,
  source_url=excluded.source_url,
  equipment=excluded.equipment,
  protocol_steps=excluded.protocol_steps,
  precautions=excluded.precautions,
  is_current=true;
