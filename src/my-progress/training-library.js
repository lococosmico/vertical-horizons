// Training card photography: licensed Pexels images; credits and source URLs are documented in docs/TRAINING_LIBRARY_PHOTO_CREDITS.md.
const PROPOSALS = [
  {
    id: 'aerobic-endurance',
    title: 'Endurance aérobie',
    category: 'Endurance',
    level: 'Tous niveaux · variante adaptée',
    equipment: 'Mur d’escalade, traversée ou circuit facile',
    objective: 'Rester en mouvement à faible intensité, développer la capacité à soutenir un effort facile et apprendre à gérer son rythme.',
    format: [
      'Préparer le corps par une montée progressive en difficulté.',
      'Réaliser 3 passages de 4 minutes sur un terrain facile, à une intensité où la respiration reste contrôlée.',
      'Récupérer environ 3 minutes entre les passages. Adapter la durée si la qualité du mouvement baisse.',
      'Terminer par quelques minutes faciles et noter les sensations.'
    ],
    cues: 'Rester loin de l’échec, respirer régulièrement, relâcher les prises quand c’est possible et privilégier la fluidité.',
    recovery: 'Garder une journée facile ou de repos après une séance inhabituelle ou fatigante. Ne pas augmenter en même temps la durée, l’intensité et le nombre de passages.',
    limits: 'Le format 3 × 4 minutes est une proposition pédagogique de départ, pas une dose universellement validée. Le niveau du mur, la continuité des prises et les temps de repos changent fortement la difficulté.',
    evidence: 'Une revue systématique de 74 études identifie l’endurance cardiorespiratoire spécifique comme un déterminant pertinent de la performance. Cela ne valide pas automatiquement ce format précis.',
    source: 'https://pubmed.ncbi.nlm.nih.gov/39216626/',
    sourceLabel: 'Revue systématique · 2025',
    plan: {
      title: 'VH · Endurance facile · 3 × 4 min',
      activity_type: 'climbing_training',
      duration_minutes: 40,
      perceived_effort: 4,
      description: 'Proposition pédagogique VH : 3 passages faciles de 4 min, avec environ 3 min de récupération. Rester en contrôle et adapter au niveau du mur. Format indicatif, non individualisé.',
      exercises: [
        { exercise_name: 'Échauffement progressif', category: 'technique', duration_seconds: 600, rest_seconds: 60, intensity: 2, notes: 'Escalade facile, mouvements progressifs et sans précipitation.' },
        { exercise_name: 'Endurance facile · passage 1', category: 'endurance', sets: 1, duration_seconds: 240, rest_seconds: 180, intensity: 4, notes: 'Rythme confortable. Arrêter avant la dégradation de la technique.' },
        { exercise_name: 'Endurance facile · passage 2', category: 'endurance', sets: 1, duration_seconds: 240, rest_seconds: 180, intensity: 4, notes: 'Même intensité que le premier passage.' },
        { exercise_name: 'Endurance facile · passage 3', category: 'endurance', sets: 1, duration_seconds: 240, rest_seconds: 180, intensity: 4, notes: 'Ne pas forcer si la qualité du mouvement diminue.' },
        { exercise_name: 'Retour au calme et bilan', category: 'recovery', duration_seconds: 300, intensity: 1, notes: 'Noter le ressenti et la récupération.' }
      ]
    }
  },
  {
    id: 'power-endurance',
    title: 'Puissance-endurance',
    category: 'Efforts intermittents',
    level: 'Intermédiaire · expérience régulière du mur',
    equipment: 'Bloc facile à modéré, circuit ou voies courtes',
    objective: 'Apprendre à répéter des efforts soutenus tout en conservant une exécution propre et une récupération suffisante.',
    format: [
      'Faire un échauffement complet et plusieurs passages faciles.',
      'Choisir un circuit connu, sans mouvement limite ni prise douloureuse.',
      'Réaliser jusqu’à 4 passages de 60 secondes à intensité contrôlée, puis récupérer environ 3 minutes.',
      'Réduire le nombre de passages si la précision, la coordination ou la sécurité se dégradent.'
    ],
    cues: 'Le but est de répéter un effort soutenu, pas d’accumuler des essais ratés. Garder des mouvements propres et une marge de sécurité.',
    recovery: 'Cette séance est exigeante. L’espacer des autres séances intenses et éviter d’ajouter une deuxième séance dure simplement parce que la première semblait courte.',
    limits: 'Le nombre de passages et leur durée sont un exemple VH modifiable, pas une prescription issue d’un essai clinique. Éviter les circuits maximaux et les répétitions jusqu’à l’échec.',
    evidence: 'Les capacités de force et d’endurance musculaire sont pertinentes pour l’escalade selon les revues de performance. Les dosages précis de puissance-endurance restent très dépendants du niveau et du type de voie.',
    source: 'https://pubmed.ncbi.nlm.nih.gov/39216626/',
    sourceLabel: 'Revue systématique · 2025',
    plan: {
      title: 'VH · Intervalles contrôlés · 4 × 60 s',
      activity_type: 'climbing_training',
      duration_minutes: 45,
      perceived_effort: 6,
      description: 'Proposition pédagogique VH : jusqu’à 4 passages de 60 s sur un circuit adapté, avec environ 3 min de repos. Arrêter avant la perte de qualité. À adapter au niveau et à la récupération.',
      exercises: [
        { exercise_name: 'Échauffement progressif', category: 'technique', duration_seconds: 900, intensity: 2, notes: 'Progression graduelle, plusieurs passages faciles.' },
        { exercise_name: 'Circuit soutenu · passage 1', category: 'intervals', duration_seconds: 60, rest_seconds: 180, intensity: 6, notes: 'Effort soutenu mais contrôlé, aucune tentative limite.' },
        { exercise_name: 'Circuit soutenu · passage 2', category: 'intervals', duration_seconds: 60, rest_seconds: 180, intensity: 6, notes: 'Garder la même qualité gestuelle.' },
        { exercise_name: 'Circuit soutenu · passage 3', category: 'intervals', duration_seconds: 60, rest_seconds: 180, intensity: 6, notes: 'Réduire le nombre de passages si nécessaire.' },
        { exercise_name: 'Circuit soutenu · passage 4', category: 'intervals', duration_seconds: 60, rest_seconds: 180, intensity: 6, notes: 'Optionnel : uniquement si la technique reste propre.' },
        { exercise_name: 'Retour au calme et bilan', category: 'recovery', duration_seconds: 300, intensity: 1, notes: 'Noter la difficulté et la récupération.' }
      ]
    }
  },
  {
    id: 'general-strength',
    title: 'Force générale & épaules',
    category: 'Renforcement',
    level: 'Tous niveaux · choisir une variante facile',
    equipment: 'Élastique, barre basse ou poids du corps',
    objective: 'Développer la force générale du haut du corps et travailler les mouvements de poussée, de tirage et le contrôle des épaules.',
    format: [
      'Choisir deux ou trois exercices que l’on sait réaliser sans douleur.',
      'Commencer par 2 séries de 8 répétitions contrôlées, sans aller à l’échec.',
      'Récupérer suffisamment pour garder la même qualité sur la série suivante.',
      'Augmenter d’abord la maîtrise du mouvement, puis seulement la difficulté.'
    ],
    cues: 'Mouvement contrôlé, amplitude confortable, respiration continue et arrêt de la série avant compensation ou perte de contrôle.',
    recovery: 'Laisser le temps de récupérer entre deux séances de renforcement sollicitant les mêmes groupes musculaires.',
    limits: 'Cette proposition développe des capacités générales; elle ne garantit pas la prévention d’une blessure. Adapter les variantes à l’expérience et à l’équipement.',
    evidence: 'Une revue sur le renforcement chez les grimpeurs rapporte des résultats encourageants pour certaines interventions de force, notamment pour les épaules et les coudes. Les données ne démontrent pas que n’importe quel circuit dit « antagoniste » protège tout le monde.',
    source: 'https://pubmed.ncbi.nlm.nih.gov/38162697/',
    sourceLabel: 'Revue systématique · 2023',
    plan: {
      title: 'VH · Renforcement général · poussée et tirage',
      activity_type: 'strength_training',
      duration_minutes: 35,
      perceived_effort: 5,
      description: 'Proposition pédagogique VH : deux séries faciles et propres par exercice, sans aller à l’échec. Choisir des variantes adaptées à son expérience.',
      exercises: [
        { exercise_name: 'Échauffement des épaules', category: 'mobility', duration_seconds: 300, intensity: 1, notes: 'Mouvements contrôlés, sans douleur.' },
        { exercise_name: 'Tirage horizontal adapté', category: 'strength', sets: 2, repetitions: 8, rest_seconds: 90, intensity: 5, notes: 'Choisir une variante maîtrisée, garder le tronc stable.' },
        { exercise_name: 'Pompes adaptées', category: 'strength', sets: 2, repetitions: 8, rest_seconds: 90, intensity: 5, notes: 'Incliner les mains ou réduire l’amplitude si nécessaire.' },
        { exercise_name: 'Rotation externe avec élastique', category: 'strength', sets: 2, repetitions: 10, rest_seconds: 60, intensity: 4, notes: 'Faible résistance, geste lent et sans douleur.' },
        { exercise_name: 'Retour au calme', category: 'recovery', duration_seconds: 180, intensity: 1, notes: 'Noter la variante et l’effort perçu.' }
      ]
    }
  },
  {
    id: 'core-control',
    title: 'Gainage & tension corporelle',
    category: 'Tronc et coordination',
    level: 'Tous niveaux · variantes progressives',
    equipment: 'Tapis ou sol stable',
    objective: 'Améliorer le contrôle du tronc et la capacité à transmettre les forces entre les membres, sans rechercher des durées maximales.',
    format: [
      'Choisir deux exercices simples : planche, gainage latéral ou dead bug.',
      'Faire 2 séries courtes de 15 à 25 secondes, ou 6 à 8 répétitions lentes.',
      'Récupérer 45 à 60 secondes et garder une respiration normale.',
      'Arrêter dès que le bassin, le dos ou les épaules ne restent plus contrôlés.'
    ],
    cues: 'La qualité prime sur la durée. Une variante plus facile réalisée correctement est préférable à une posture tenue en compensation.',
    recovery: 'Peut se placer après une séance facile ou dans une séance générale de renforcement. Ne pas transformer le gainage en test de résistance quotidien.',
    limits: 'Le transfert direct vers un meilleur niveau d’escalade n’est pas garanti. Il s’agit d’un travail général de contrôle corporel.',
    evidence: 'La force et l’endurance musculaires sont des capacités pertinentes pour l’escalade, mais cela ne valide pas une durée de planche précise ni un effet direct de ce circuit sur la performance.',
    source: 'https://pubmed.ncbi.nlm.nih.gov/39216626/',
    sourceLabel: 'Revue systématique · 2025',
    plan: {
      title: 'VH · Contrôle du tronc · séance courte',
      activity_type: 'strength_training',
      duration_minutes: 20,
      perceived_effort: 4,
      description: 'Proposition pédagogique VH : travail de contrôle du tronc à faible volume, sans séries à l’échec. Adapter les variantes et interrompre si la posture se dégrade.',
      exercises: [
        { exercise_name: 'Échauffement et mobilité facile', category: 'mobility', duration_seconds: 180, intensity: 1, notes: 'Mouvements doux et contrôlés.' },
        { exercise_name: 'Planche adaptée', category: 'core', sets: 2, duration_seconds: 20, rest_seconds: 60, intensity: 4, notes: 'Garder la respiration et un alignement confortable.' },
        { exercise_name: 'Gainage latéral adapté', category: 'core', sets: 2, duration_seconds: 15, rest_seconds: 60, intensity: 4, notes: 'Variante genoux au sol si nécessaire.' },
        { exercise_name: 'Dead bug contrôlé', category: 'core', sets: 2, repetitions: 8, rest_seconds: 60, intensity: 4, notes: 'Alterner les côtés sans creuser le dos.' }
      ]
    }
  },
  {
    id: 'finger-strength',
    title: 'Force des doigts',
    category: 'Force spécifique',
    level: 'Grimpeurs expérimentés uniquement',
    equipment: 'Poutre adaptée et dispositif de délestage fiable',
    objective: 'Comprendre les principes de charge spécifique des doigts et les raisons pour lesquelles ce travail doit être individualisé.',
    format: [
      'Avant toute séance, vérifier l’expérience réelle avec la poutre, la tolérance aux charges et l’absence de douleur.',
      'Ne pas commencer par des suspensions maximales, des petites prises ou du campus sur la seule base d’une fiche d’application.',
      'Faire évaluer la technique, le choix de prise, la charge et la progression par un professionnel compétent si l’on débute ce type de travail.',
      'En cas de douleur, arrêter le travail spécifique et ne pas tenter de la « tester » avec une charge supplémentaire.'
    ],
    cues: 'Le travail des doigts est fortement spécifique et exigeant. L’expérience de grimpe ne signifie pas automatiquement que les doigts tolèrent une nouvelle charge.',
    recovery: 'Les séances de force des doigts sont des séances intenses à planifier en tenant compte de l’escalade, des autres charges et de la récupération.',
    limits: 'Cette fiche n’est pas un protocole à reproduire. Le campus et les suspensions maximales ne sont pas des exercices d’initiation. Aucune charge personnalisée n’est proposée ici.',
    evidence: 'Une étude rétrospective publiée en 2024, fondée sur des séances et tests consignés par des utilisateurs de Crimpd, a observé des améliorations avec plusieurs formats de charge. Elle n’était pas un essai randomisé : les résultats sont prometteurs mais ne définissent pas une recette universelle.',
    source: 'https://pubmed.ncbi.nlm.nih.gov/39560837/',
    sourceLabel: 'Étude rétrospective · 2024'
  },
  {
    id: 'mobility-recovery',
    title: 'Mobilité & récupération active',
    category: 'Récupération',
    level: 'Tous niveaux',
    equipment: 'Aucun ou élastique léger',
    objective: 'Prendre le temps de bouger doucement, retrouver une amplitude confortable et identifier les signes de fatigue avant la prochaine séance.',
    format: [
      'Choisir quelques mouvements doux pour les poignets, les épaules, les hanches et les chevilles.',
      'Rester dans une amplitude confortable, sans rebond et sans forcer la fin de course.',
      'Alterner mouvements, respiration calme et pauses.',
      'Terminer en évaluant son envie de grimper, sa fatigue et les éventuelles douleurs.'
    ],
    cues: 'La mobilité ne doit pas devenir un étirement forcé. Une récupération active doit rester facile et laisser une sensation de fraîcheur.',
    recovery: 'Cette séance ne remplace ni le sommeil, ni les jours de repos, ni une adaptation du volume si la fatigue s’accumule.',
    limits: 'Les revues disponibles ne montrent pas que les étirements ou l’échauffement garantissent une réduction des blessures de surutilisation. Utiliser cette proposition pour la préparation et le confort, pas comme assurance anti-blessure.',
    evidence: 'Une revue systématique sur les blessures de surutilisation chez les adultes grimpeurs n’a pas trouvé d’association protectrice claire pour les étirements, l’échauffement ou le retour au calme. Les preuves restent limitées et hétérogènes.',
    source: 'https://pubmed.ncbi.nlm.nih.gov/38162697/',
    sourceLabel: 'Revue systématique · 2023'
  }
];

const esc = (value = '') => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const planById = new Map(PROPOSALS.filter(item => item.plan).map(item => [item.id, item.plan]));

function proposalCard(item) {
  const planAction = item.plan
    ? '<button class="tl-primary" type="button" data-training-plan="' + esc(item.id) + '">Préparer cette séance dans mon agenda ↗</button>'
    : '<p class="tl-no-plan">Lecture pédagogique · pas de charge automatique proposée.</p>';
  const photos = {
    'aerobic-endurance': {
      url: 'https://images.pexels.com/photos/5384637/pexels-photo-5384637.jpeg?auto=compress&cs=tinysrgb&w=1200',
      alt: 'Deux grimpeurs évoluent sur un mur intérieur pendant une séance.',
      photographer: 'Allan Mas',
      source: 'https://www.pexels.com/photo/climbers-training-on-climbing-wall-5384637/'
    },
    'power-endurance': {
      url: 'https://images.pexels.com/photos/5383758/pexels-photo-5383758.jpeg?auto=compress&cs=tinysrgb&w=1200',
      alt: 'Grimpeur engagé sur un mur de bloc en salle.',
      photographer: 'Allan Mas',
      source: 'https://www.pexels.com/photo/muscular-climber-training-in-modern-gym-5383758/'
    },
    'general-strength': {
      url: 'https://images.pexels.com/photos/3837439/pexels-photo-3837439.jpeg?auto=compress&cs=tinysrgb&w=1200',
      alt: 'Sportif réalisant des pompes avec kettlebells.',
      photographer: 'Andrea Piacquadio',
      source: 'https://www.pexels.com/photo/muscular-sportsman-pushing-up-on-kettlebells-3837439/'
    },
    'core-control': {
      url: 'https://images.pexels.com/photos/4945275/pexels-photo-4945275.jpeg?auto=compress&cs=tinysrgb&w=1200',
      alt: 'Sportive maintenant une position de planche sur un tapis.',
      photographer: 'Anastasia Shuraeva',
      source: 'https://www.pexels.com/photo/woman-planking-on-a-yoga-mat-4945275/'
    },
    'finger-strength': {
      url: 'https://images.pexels.com/photos/5384161/pexels-photo-5384161.jpeg?auto=compress&cs=tinysrgb&w=1200',
      alt: 'Gros plan des mains d’un grimpeur sur des prises.',
      photographer: 'Allan Mas',
      source: 'https://www.pexels.com/photo/crop-climber-hanging-on-wall-5384161/'
    },
    'mobility-recovery': {
      url: 'https://images.pexels.com/photos/5384415/pexels-photo-5384415.jpeg?auto=compress&cs=tinysrgb&w=1200',
      alt: 'Grimpeuse réalisant un mouvement d’étirement près du mur.',
      photographer: 'Allan Mas',
      source: 'https://www.pexels.com/photo/climber-preparing-for-training-in-gym-5384415/'
    }
  };
  const photo = photos[item.id];
  const svgRef = photo
    ? '<figure class="tl-proposal-photo"><img src="' + esc(photo.url) + '" alt="' + esc(photo.alt) + '" class="tl-proposal-svg" width="1200" height="800" loading="lazy" decoding="async" /><figcaption>Photo : ' + esc(photo.photographer) + ' · <a href="' + esc(photo.source) + '" target="_blank" rel="noopener noreferrer">Pexels</a></figcaption></figure>'
    : '';
  return '<article class="tl-card"><div class="tl-card-top"><span class="tl-category">' + esc(item.category) + '</span><span class="tl-level">' + esc(item.level) + '</span></div>' +
    '<h3>' + esc(item.title) + '</h3><p class="tl-objective">' + esc(item.objective) + '</p>' + svgRef +
    '<details class="tl-details"><summary>Voir la proposition et les précautions</summary><div class="tl-detail-body">' +
    '<p><strong>Matériel :</strong> ' + esc(item.equipment) + '</p><h4>Comment l\'aborder</h4><ol>' + item.format.map(line => '<li>' + esc(line) + '</li>').join('') + '</ol>' +
    '<h4>Repères de qualité</h4><p>' + esc(item.cues) + '</p><h4>Récupération</h4><p>' + esc(item.recovery) + '</p>' +
    '<h4>Limites et sécurité</h4><p>' + esc(item.limits) + '</p><div class="tl-evidence"><strong>Ce que montrent les recherches</strong><p>' + esc(item.evidence) + '</p><a href="' + esc(item.source) + '" target="_blank" rel="noopener noreferrer">' + esc(item.sourceLabel) + ' · consulter la source ↗</a></div>' + planAction + '</div></details></article>';
}

export function renderTrainingLibrary() {
  return '<section class="tl-module" aria-labelledby="tl-title">' +
    '<header class="tl-hero"><div><p class="tl-overline">VERTICAL HORIZONS · APPRENDRE À S’ENTRAÎNER</p><h2 id="tl-title">Des idées pour progresser, <em>en comprenant pourquoi.</em></h2>' +
    '<p>Des propositions pour explorer différentes capacités, apprendre à doser son effort et construire progressivement son autonomie. Ce ne sont pas des programmes personnalisés.</p><div class="tl-hero-actions"><span>Bibliothèque de départ · édition bêta</span><span>FR · EN · ES</span></div></div><div class="tl-hero-mark" aria-hidden="true"><span>VH</span><small>TRAINING LAB</small></div></header>' +
    '<section class="tl-learning-note"><div><p class="tl-overline">COMMENT UTILISER CET ESPACE</p><h3>Comprendre · essayer · observer · ajuster</h3><p>Choisissez une idée adaptée à votre expérience. Lisez les précautions, préparez une séance réaliste, puis notez ce que vous avez réellement fait et comment vous avez récupéré.</p></div><ol><li><strong>Comprendre</strong><span>Quelle capacité est travaillée ?</span></li><li><strong>Adapter</strong><span>À mon niveau, mon matériel et ma semaine.</span></li><li><strong>Observer</strong><span>Effort, qualité du mouvement et récupération.</span></li></ol></section>' +
    '<div class="tl-section-heading"><div><p class="tl-overline">BIBLIOTHÈQUE DE PROPOSITIONS</p><h3>Explorer les capacités</h3></div><span>6 thèmes · contenu original VH</span></div>' +
    '<div class="tl-grid">' + PROPOSALS.map(proposalCard).join('') + '</div>' +
    '<section class="tl-warmup"><div><p class="tl-overline">AVANT DE COMMENCER</p><h3>Préparer la séance sans confondre échauffement et prévention garantie</h3><p>Commencer progressivement, par des mouvements faciles et des prises confortables, puis augmenter graduellement la difficulté. Réduire ou arrêter si une douleur apparaît ou si la technique se dégrade.</p></div><a href="https://www.hopkinsmedicine.org/health/conditions-and-diseases/sports-injuries/rock-climbing-common-injuries-and-prevention-tips" target="_blank" rel="noopener noreferrer">Conseils médicaux de préparation à l’escalade ↗</a></section>' +
    '<section class="tl-rest"><div><p class="tl-overline">APRÈS L\'EFFORT</p><h3>Repos et récupération</h3><p>Accorder au corps un temps de récupération adapté après chaque séance. Prévoir généralement 48 heures ou davantage entre deux séances intenses de force des doigts, en adaptant ce délai à la récupération individuelle. Accorder une récupération complète entre les tentatives maximales.</p></div></section>' +
    '<section class="tl-safety"><div><p class="tl-overline">SÉCURITÉ & LIMITES</p><p>Arrêter immédiatement en cas de douleur aiguë ou d\'irritation articulaire. Ne jamais tester une zone douloureuse ou récemment blessée. Respecter les précautions de chaque protocole : échauffement obligatoire avant toute charge, maintien contrôlé sans à-coup, récupération complète entre essais. Les résultats de la batterie ne constituent pas un diagnostic médical ni une classification du niveau d\'escalade. Chaque progression est individuelle et dépend du protocole, du matériel et du contexte.</p></div></section>' +
    '<section class="tl-evidence"><div><p class="tl-overline">BASE EVIDENTIELLE</p><p>Les protocoles de cette bibliothèque s\'appuient sur la littérature scientifique disponible (revues systématiques 2023-2025) et sur l\'expérience pratique Vertical Horizons. Chaque fiche indique le niveau de preuve (usage documenté, exploratoire, proposition VH) et les limitations connues (dépendance au dispositif, variabilité inter-individuelle, absence de validation clinique). Les formats chiffrés sont des exemples de départ, pas des seuils scientifiques ni des prescriptions individuelles. Elles ne remplacent pas une évaluation personnalisée.</p></div></section>' +
    '<section class="tl-next"><div><p class="tl-overline">ÉTAPE SUIVANTE · JANVIER 2027</p><h3>Des repères avant les tests</h3><p>La phase de découverte se déroule pendant les fêtes. Une séance collective de tests est envisagée à partir des 13–14 janvier 2027. Les modalités seront précisées au groupe ; aucun résultat n’est requis pour explorer cette bibliothèque.</p></div><span class="tl-date">13–14<br><small>JAN</small></span></section>' +
    '<section class="tl-community"><div><p class="tl-overline">LA PROGRESSION SE PARTAGE AUSSI</p><h3>Retrouver la communauté d’escalade</h3><p>Pour proposer une sortie, rejoindre une « quedada » ou échanger avec d’autres grimpeurs, ouvrez Beta Climbing. Les espaces communautaires sont séparés du journal personnel et leur accès reste sur invitation.</p></div><a class="tl-secondary" href="climbing/index.html">Ouvrir Salidas, Quedadas & Chat ↗</a></section>' +
    '<p class="tl-disclaimer">Contenu pédagogique général, rédigé pour Vertical Horizons. Les formats chiffrés sont des exemples de départ, pas des seuils scientifiques ni des prescriptions individuelles. Ils ne remplacent pas une évaluation, un encadrement adapté ou un avis médical lorsque celui-ci est nécessaire. Une séance planifiée n\'est enregistrée qu\'après votre confirmation dans le formulaire My Progress.</p>' +
    '</section>';
}

export function trainingPlanDraft(id, translate = value => value) {
  const plan = planById.get(id);
  if (!plan) return null;
  return {
    title: translate(plan.title),
    activity_type: plan.activity_type,
    activity_date: new Date().toISOString(),
    duration_minutes: plan.duration_minutes,
    perceived_effort: plan.perceived_effort,
    status: 'planned',
    description: translate(plan.description),
    _exercises: plan.exercises.map(exercise => ({
      ...exercise,
      exercise_name: translate(exercise.exercise_name),
      notes: translate(exercise.notes || '')
    }))
  };
}

export function bindTrainingLibrary(app, onPlan = () => {}) {
  app.querySelectorAll('[data-training-plan]').forEach(button => button.addEventListener('click', () => {
    const translate = value => window.VH_I18N?.translate?.(value) || value;
    const draft = trainingPlanDraft(button.dataset.trainingPlan, translate);
    if (draft) onPlan(draft);
  }));
}

export const TRAINING_PROPOSALS = PROPOSALS;