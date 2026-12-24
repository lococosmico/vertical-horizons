const PROPOSALS = [
  {
    id: 'aerobic-endurance',
    title: 'Endurance aérobie',
    category: 'Endurance',
    level: 'Profil standard · escalade régulière, sans plan structuré',
    equipment: 'Mur avec traversée ou circuit continu facile, chronomètre',
    objective: 'Construire une base aérobie spécifique en maintenant une escalade facile et fluide, sans accumuler de forte fatigue dans les avant-bras.',
    sessionDuration: '35–40 min',
    sessionIntensity: 'RPE 3–4/10 · respiration contrôlée et conversation possible',
    format: [
      'Échauffement : 10 min d’escalade très facile, puis 2 passages de 1 min en augmentant progressivement l’amplitude.',
      'Choisir une traversée ou un circuit connu nettement sous son niveau habituel : effort perçu 3–4/10, respiration contrôlée et possibilité de parler.',
      'Réaliser 3 passages de 4 min de mouvement continu. Récupérer 3 min entre les passages, sans grimper pendant le repos.',
      'Arrêter ou réduire à 2–3 min si les avant-bras se chargent nettement ou si les pieds deviennent imprécis; terminer par 5 min faciles.'
    ],
    cues: 'La séance doit rester facile : garder une marge nette, respirer régulièrement, relâcher les mains et conserver une pose de pieds précise du début à la fin.',
    recovery: 'Laisser idéalement une journée facile avant une nouvelle séance exigeante. Au début, ne modifier qu’un paramètre à la fois : durée, intensité ou nombre de passages.',
    limits: 'Le format 3 × 4 min est un exemple de départ, pas une dose validée pour tous. Le choix du circuit et la continuité des prises modifient fortement la difficulté; réduire la durée si la qualité baisse.',
    evidence: 'Une revue systématique de 74 études identifie l’endurance cardiorespiratoire spécifique comme un déterminant pertinent de la performance. Cela ne valide pas automatiquement ce format précis.',
    source: 'https://pubmed.ncbi.nlm.nih.gov/39216626/',
    sourceLabel: 'Revue systématique · 2025',
    plan: {
      title: 'VH · Endurance facile · 3 × 4 min',
      activity_type: 'climbing_training',
      duration_minutes: 40,
      perceived_effort: 4,
      description: 'Séance exemple pour un grimpeur régulier qui commence l’entraînement structuré : 10 min d’échauffement, 3 × 4 min faciles avec 3 min de repos, puis 5 min de retour au calme. À réviser après les tests My Progress.',
      exercises: [
        { exercise_name: 'Échauffement progressif', category: 'technique', duration_seconds: 600, rest_seconds: 60, intensity: 2, notes: '10 min d’escalade très facile et 2 progressions d’une minute.' },
        { exercise_name: 'Endurance facile · passage 1', category: 'endurance', sets: 1, duration_seconds: 240, rest_seconds: 180, intensity: 4, notes: 'RPE 3–4/10; garder une respiration contrôlée et des pieds précis.' },
        { exercise_name: 'Endurance facile · passage 2', category: 'endurance', sets: 1, duration_seconds: 240, rest_seconds: 180, intensity: 4, notes: 'Répéter à la même intensité; récupérer 3 min avant ce passage.' },
        { exercise_name: 'Endurance facile · passage 3', category: 'endurance', sets: 1, duration_seconds: 240, rest_seconds: 180, intensity: 4, notes: 'Ne faire ce troisième passage que si la technique et la respiration restent stables.' },
        { exercise_name: 'Retour au calme et bilan', category: 'recovery', duration_seconds: 300, intensity: 1, notes: '5 min faciles puis noter le RPE, la durée réellement tenue et les sensations.' }
      ]
    }
  },
  {
    id: 'power-endurance',
    title: 'Puissance-endurance',
    category: 'Efforts intermittents',
    level: 'Après une base aérobie · effort contrôlé',
    equipment: 'Circuit connu sur mur ou bloc facile, chronomètre',
    objective: 'Apprendre à répéter de courts efforts modérés à soutenus avec une récupération complète, sans travailler à l’échec.',
    sessionDuration: '40–45 min',
    sessionIntensity: 'RPE 5–6/10 · 3 répétitions propres, sans échec',
    format: [
      'Réserver cette séance à un grimpeur déjà habitué à grimper régulièrement et qui tolère bien les séances faciles; commencer par 12–15 min d’échauffement progressif.',
      'Choisir un circuit déjà maîtrisé, sans mouvement maximal, sans prise douloureuse et sans passage qui oblige à sauter.',
      'Réaliser 3 passages de 45 s à RPE 5–6/10, puis récupérer 4 min complètes entre les passages.',
      'Arrêter après 2 passages si la précision des pieds, la coordination ou la maîtrise de l’effort diminuent. Ne pas ajouter de répétition pour compenser.'
    ],
    cues: 'La dernière répétition doit ressembler à la première. Garder une réserve, des mouvements contrôlés et une respiration qui redevient normale pendant le repos.',
    recovery: 'Laisser au moins 48 h avant une autre séance intense d’escalade ou de renforcement. Si la fatigue persiste le lendemain, remplacer la prochaine séance dure par une séance facile ou du repos.',
    limits: 'Cette séance n’est pas le premier entraînement à introduire. C’est un exemple standard à utiliser seulement si la base facile est bien tolérée; le volume devra être ajusté après les tests et selon la récupération.',
    evidence: 'Les capacités de force et d’endurance musculaire sont pertinentes pour l’escalade selon les revues de performance. Les dosages précis de puissance-endurance restent très dépendants du niveau et du type de voie.',
    source: 'https://pubmed.ncbi.nlm.nih.gov/39216626/',
    sourceLabel: 'Revue systématique · 2025',
    plan: {
      title: 'VH · Intervalles contrôlés · 3 × 45 s',
      activity_type: 'climbing_training',
      duration_minutes: 40,
      perceived_effort: 5,
      description: 'Exemple de progression après une base facile : 12–15 min d’échauffement, 3 × 45 s sur un circuit connu à RPE 5–6/10, avec 4 min de repos, puis retour au calme. À adapter après les tests My Progress.',
      exercises: [
        { exercise_name: 'Échauffement progressif', category: 'technique', duration_seconds: 720, intensity: 2, notes: '12 min d’escalade facile, puis quelques mouvements progressivement plus engagés.' },
        { exercise_name: 'Circuit contrôlé · passage 1', category: 'intervals', duration_seconds: 45, rest_seconds: 240, intensity: 5, notes: 'RPE 5–6/10, circuit connu et mouvements propres.' },
        { exercise_name: 'Circuit contrôlé · passage 2', category: 'intervals', duration_seconds: 45, rest_seconds: 240, intensity: 5, notes: 'Récupérer 4 min complètes et conserver la qualité du premier passage.' },
        { exercise_name: 'Circuit contrôlé · passage 3', category: 'intervals', duration_seconds: 45, rest_seconds: 240, intensity: 5, notes: 'Optionnel : arrêter après deux passages si la technique se dégrade.' },
        { exercise_name: 'Retour au calme et bilan', category: 'recovery', duration_seconds: 300, intensity: 1, notes: 'Noter la difficulté et la récupération.' }
      ]
    }
  },
  {
    id: 'general-strength',
    title: 'Force générale & épaules',
    category: 'Renforcement',
    level: 'Profil standard · renforcement complémentaire',
    equipment: 'Élastique, barre basse ou support stable, tapis',
    objective: 'Ajouter une courte séance de poussée, de tirage et de contrôle des épaules à la pratique régulière de l’escalade.',
    sessionDuration: '30–35 min',
    sessionIntensity: 'RPE 5–6/10 · garder 2–3 répétitions en réserve',
    format: [
      'Faire 5 min de mobilisation des épaules et des poignets, puis une série facile de chaque mouvement.',
      'Tirage horizontal avec élastique ou barre basse : 2 × 8–10 répétitions, repos 90 s.',
      'Pompes inclinées sur un support stable (ou au sol si la variante est maîtrisée) : 2 × 8 répétitions, repos 90 s.',
      'Rotation externe avec élastique : 2 × 12 répétitions par côté, repos 60 s. Terminer sans aller à l’échec.'
    ],
    cues: 'Garder le tronc stable, les épaules contrôlées et une amplitude confortable. Choisir une variante qui laisse 2–3 répétitions possibles à la fin de chaque série.',
    recovery: 'Commencer par une séance de renforcement par semaine. Laisser environ 48 h avant de solliciter fortement les mêmes groupes musculaires; ajuster si les séances d’escalade sont déjà exigeantes.',
    limits: 'Le renforcement général complète l’escalade, mais ne garantit pas la prévention des blessures. Les variantes et le volume doivent être ajustés à la technique, au matériel et aux résultats des tests.',
    evidence: 'Une revue sur le renforcement chez les grimpeurs rapporte des résultats encourageants pour certaines interventions de force, notamment pour les épaules et les coudes. Les données ne démontrent pas que n’importe quel circuit dit « antagoniste » protège tout le monde.',
    source: 'https://pubmed.ncbi.nlm.nih.gov/38162697/',
    sourceLabel: 'Revue systématique · 2023',
    plan: {
      title: 'VH · Renforcement général · poussée et tirage',
      activity_type: 'strength_training',
      duration_minutes: 35,
      perceived_effort: 5,
      description: 'Séance exemple de 30–35 min : mobilisation, tirage horizontal 2 × 8–10, pompes 2 × 8 et rotation externe 2 × 12 par côté. Garder 2–3 répétitions en réserve; adapter après les tests.',
      exercises: [
        { exercise_name: 'Échauffement des épaules', category: 'mobility', duration_seconds: 300, intensity: 1, notes: '5 min de mobilisation progressive, sans douleur.' },
        { exercise_name: 'Tirage horizontal adapté', category: 'strength', sets: 2, repetitions: 8, rest_seconds: 90, intensity: 5, notes: '2 × 8–10 répétitions; garder le tronc stable et 2–3 répétitions en réserve.' },
        { exercise_name: 'Pompes adaptées', category: 'strength', sets: 2, repetitions: 8, rest_seconds: 90, intensity: 5, notes: '2 × 8 répétitions; incliner les mains pour conserver une exécution propre.' },
        { exercise_name: 'Rotation externe avec élastique', category: 'strength', sets: 2, repetitions: 10, rest_seconds: 60, intensity: 4, notes: '2 × 12 par côté avec élastique léger, sans rotation du tronc.' },
        { exercise_name: 'Retour au calme', category: 'recovery', duration_seconds: 180, intensity: 1, notes: 'Noter la variante et l’effort perçu.' }
      ]
    }
  },
  {
    id: 'core-control',
    title: 'Gainage & tension corporelle',
    category: 'Tronc et coordination',
    level: 'Profil standard · séance courte de complément',
    equipment: 'Tapis ou sol stable, chronomètre',
    objective: 'Améliorer le contrôle du bassin et du tronc pour mieux coordonner les appuis, sans transformer le gainage en test maximal.',
    sessionDuration: '15–20 min',
    sessionIntensity: 'RPE 4/10 · posture stable et respiration libre',
    format: [
      'Préparer le corps pendant 3 min avec des mouvements faciles du tronc et des hanches.',
      'Planche ventrale sur les avant-bras : 2 × 20 s, repos 45 s.',
      'Gainage latéral : 2 × 15 s de chaque côté, repos 45 s entre les séries.',
      'Dead bug : 2 × 8 répétitions par côté, repos 45 s. Arrêter chaque série avant de perdre le contrôle du bassin.'
    ],
    cues: 'Respirer pendant chaque répétition, garder le bassin stable et réduire la durée ou l’amplitude dès que le dos se creuse ou que le corps tourne.',
    recovery: 'Une ou deux séances courtes par semaine suffisent comme point de départ. Éviter de placer ce travail juste avant une séance d’escalade exigeante si le tronc est encore fatigué.',
    limits: 'Ce travail est général : il ne prédit pas le niveau en escalade et ne remplace pas l’observation des mouvements sur le mur. Le volume sera revu après les tests.',
    evidence: 'La force et l’endurance musculaires sont des capacités pertinentes pour l’escalade, mais cela ne valide pas une durée de planche précise ni un effet direct de ce circuit sur la performance.',
    source: 'https://pubmed.ncbi.nlm.nih.gov/39216626/',
    sourceLabel: 'Revue systématique · 2025',
    plan: {
      title: 'VH · Contrôle du tronc · séance courte',
      activity_type: 'strength_training',
      duration_minutes: 20,
      perceived_effort: 4,
      description: 'Séance exemple de 15–20 min : planche 2 × 20 s, gainage latéral 2 × 15 s de chaque côté et dead bug 2 × 8 par côté. Repos 45 s; arrêter avant toute compensation.',
      exercises: [
        { exercise_name: 'Échauffement et mobilité facile', category: 'mobility', duration_seconds: 180, intensity: 1, notes: '3 min de mouvements faciles pour préparer le tronc et les hanches.' },
        { exercise_name: 'Planche adaptée', category: 'core', sets: 2, duration_seconds: 20, rest_seconds: 60, intensity: 4, notes: '2 × 20 s; respirer librement et garder le bassin aligné.' },
        { exercise_name: 'Gainage latéral adapté', category: 'core', sets: 2, duration_seconds: 15, rest_seconds: 60, intensity: 4, notes: '2 × 15 s de chaque côté; genoux au sol si nécessaire.' },
        { exercise_name: 'Dead bug contrôlé', category: 'core', sets: 2, repetitions: 8, rest_seconds: 60, intensity: 4, notes: '2 × 8 par côté; alterner sans creuser le bas du dos.' }
      ]
    }
  },
  {
    id: 'finger-strength',
    title: 'Force des doigts',
    category: 'Force spécifique',
    level: 'Pas de séance automatique · individualisation après les tests',
    equipment: 'Aucun matériel à charger avant l’évaluation de départ',
    objective: 'Déterminer d’abord si un travail spécifique des doigts est pertinent et quelle modalité serait tolérable; aucune charge standard ne peut être déduite du seul niveau de grimpe.',
    sessionDuration: 'À déterminer après les tests',
    sessionIntensity: 'Aucune charge ni suspension standard proposée',
    format: [
      'Ne pas commencer les suspensions lestées, les suspensions maximales ou le campus simplement parce que l’on grimpe régulièrement.',
      'Réaliser d’abord les tests de My Progress dans les conditions prévues, sans les transformer en séance d’entraînement.',
      'Examiner les résultats avec l’historique de grimpe, l’expérience de poutre, la récupération et les éventuelles douleurs récentes.',
      'Décider ensuite si un entraînement des doigts est nécessaire et définir une prise, une préhension, une charge et une progression adaptées. En cas de douleur, ne pas charger.'
    ],
    cues: 'Les doigts et les tissus qui les entourent doivent s’adapter progressivement. Le grade habituel ne suffit pas à définir une charge sûre ni utile.',
    recovery: 'La fréquence et les repos ne seront définis qu’après les tests et l’analyse de la charge totale d’escalade. Ne pas ajouter ce travail à une semaine déjà exigeante.',
    limits: 'Cette fiche est informative et ne propose volontairement aucune séance automatique. Les tests ne suffisent pas, à eux seuls, à autoriser une charge maximale; la douleur ou une blessure récente nécessitent de suspendre le travail spécifique.',
    evidence: 'Une étude rétrospective publiée en 2024, fondée sur des séances et tests consignés par des utilisateurs de Crimpd, a observé des améliorations avec plusieurs formats de charge. Elle n’était pas un essai randomisé : les résultats sont prometteurs mais ne définissent pas une recette universelle.',
    source: 'https://pubmed.ncbi.nlm.nih.gov/39560837/',
    sourceLabel: 'Étude rétrospective · 2024'
  },
  {
    id: 'mobility-recovery',
    title: 'Mobilité & récupération active',
    category: 'Récupération',
    level: 'Tous niveaux · récupération légère',
    equipment: 'Sol stable, mur ou tapis',
    objective: 'Réaliser une courte routine de mobilité douce après une journée chargée ou lors d’une journée facile, sans chercher à gagner de l’amplitude à tout prix.',
    sessionDuration: '12–15 min',
    sessionIntensity: 'RPE 1–2/10 · aucun mouvement douloureux',
    format: [
      'Mobiliser poignets et épaules pendant 3 min avec des cercles et des mouvements contrôlés, sans forcer.',
      'Faire 2 × 8 rotations thoraciques lentes de chaque côté, avec 30 s de repos.',
      'Faire 2 × 8 mobilisations de hanches et de chevilles de chaque côté, dans une amplitude confortable.',
      'Terminer par 2–3 min de respiration calme et noter la fatigue ou les douleurs éventuelles.'
    ],
    cues: 'Rester loin de la douleur, ne pas rebondir et ne pas chercher à gagner l’amplitude en forçant. La routine doit laisser une sensation de facilité.',
    recovery: 'Cette routine peut être réalisée les jours faciles, mais ne remplace ni le sommeil ni une journée de repos lorsque la fatigue s’accumule.',
    limits: 'La routine peut améliorer le confort et la familiarité avec les mouvements, mais ne garantit pas de prévenir les blessures ni d’augmenter les performances. Adapter après les tests si une limitation est observée.',
    evidence: 'Une revue systématique sur les blessures de surutilisation chez les adultes grimpeurs n’a pas trouvé d’association protectrice claire pour les étirements, l’échauffement ou le retour au calme. Les preuves restent limitées et hétérogènes.',
    source: 'https://pubmed.ncbi.nlm.nih.gov/38162697/',
    sourceLabel: 'Revue systématique · 2023',
    plan: {
      title: 'VH · Mobilité facile · 12 min',
      activity_type: 'climbing_training',
      duration_minutes: 15,
      perceived_effort: 2,
      description: 'Séance exemple de récupération légère : mobilité des poignets et épaules, rotations thoraciques, hanches et chevilles, puis respiration calme. Aucun étirement forcé; adapter après les tests.',
      exercises: [
        { exercise_name: 'Mobilité des poignets et épaules', category: 'mobility', duration_seconds: 180, intensity: 1, notes: '3 min de cercles et de mouvements contrôlés, sans douleur.' },
        { exercise_name: 'Rotations thoraciques', category: 'mobility', sets: 2, repetitions: 8, rest_seconds: 30, intensity: 1, notes: '2 × 8 de chaque côté, amplitude confortable.' },
        { exercise_name: 'Mobilité des hanches et chevilles', category: 'mobility', sets: 2, repetitions: 8, rest_seconds: 30, intensity: 1, notes: '2 × 8 de chaque côté, sans rebond ni compensation.' },
        { exercise_name: 'Respiration et retour au calme', category: 'recovery', duration_seconds: 180, intensity: 1, notes: '3 min de respiration calme; noter les sensations.' }
      ]
    }
  }
];

const esc = (value = '') => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const planById = new Map(PROPOSALS.filter(item => item.plan).map(item => [item.id, item.plan]));

function proposalCard(item) {
  const planAction = item.plan
    ? '<button class="tl-primary" type="button" data-training-plan="' + esc(item.id) + '">Préparer cette séance dans mon agenda ↗</button>'
    : '<p class="tl-no-plan">Lecture pédagogique · pas de charge automatique proposée.</p>';
  const sessionMeta = '<p class="tl-session-meta"><strong>Durée indicative :</strong> ' + esc(item.sessionDuration || 'À adapter') + '<span>' + esc(item.sessionIntensity || '') + '</span></p>';
  return '<article class="tl-card"><div class="tl-card-top"><span class="tl-category">' + esc(item.category) + '</span><span class="tl-level">' + esc(item.level) + '</span></div>' +
    '<h3>' + esc(item.title) + '</h3><p class="tl-objective">' + esc(item.objective) + '</p>' + sessionMeta +
    '<details class="tl-details"><summary>Voir la proposition et les précautions</summary><div class="tl-detail-body">' +
    '<p><strong>Matériel :</strong> ' + esc(item.equipment) + '</p><h4>Comment l\'aborder</h4><ol>' + item.format.map(line => '<li>' + esc(line) + '</li>').join('') + '</ol>' +
    '<h4>Repères de qualité</h4><p>' + esc(item.cues) + '</p><h4>Récupération</h4><p>' + esc(item.recovery) + '</p>' +
    '<h4>Limites et sécurité</h4><p>' + esc(item.limits) + '</p><div class="tl-evidence"><strong>Ce que montrent les recherches</strong><p>' + esc(item.evidence) + '</p><a href="' + esc(item.source) + '" target="_blank" rel="noopener noreferrer">' + esc(item.sourceLabel) + ' · consulter la source ↗</a></div>' + planAction + '</div></details></article>';
}

export function renderTrainingLibrary() {
  return '<section class="tl-module" aria-labelledby="tl-title">' +
    '<header class="tl-hero"><div><p class="tl-overline">VERTICAL HORIZONS · APPRENDRE À S’ENTRAÎNER</p><h2 id="tl-title">Des idées pour progresser, <em>en comprenant pourquoi.</em></h2>' +
    '<p>Des propositions pour explorer différentes capacités, apprendre à doser son effort et construire progressivement son autonomie. Ce ne sont pas des programmes personnalisés.</p><div class="tl-hero-actions"><span>Bibliothèque de départ · édition bêta</span><span>FR · EN · ES</span></div></div><div class="tl-hero-mark" aria-hidden="true"><span>VH</span><small>TRAINING LAB</small></div></header>' +
    '<section class="tl-profile-note"><p class="tl-overline">PROFIL DE RÉFÉRENCE · AVANT LES TESTS</p><p><strong>Profil standard :</strong> grimpeur régulier (environ 2 séances d’escalade par semaine), sans entraînement structuré préalable et sans douleur actuelle. Ces séances sont des exemples de départ, pas un programme personnalisé.</p><p><strong>Après les tests physiques de My Progress, les exercices, les charges, le volume, l’intensité, les temps de repos et les priorités devront être adaptés à vos résultats.</strong></p></section>' +
    '<section class="tl-learning-note"><div><p class="tl-overline">COMMENT UTILISER CET ESPACE</p><h3>Comprendre · essayer · observer · ajuster</h3><p>Choisissez une seule proposition à la fois. Notez l’effort réel, la qualité des mouvements et la récupération. Après les tests, les séances seront ajustées à vos capacités mesurées plutôt qu’à ce profil standard.</p></div><ol><li><strong>Comprendre</strong><span>Quelle capacité est travaillée ?</span></li><li><strong>Adapter</strong><span>À mon niveau, mon matériel et ma semaine.</span></li><li><strong>Observer</strong><span>Effort, qualité du mouvement et récupération.</span></li></ol></section>' +
    '<div class="tl-section-heading"><div><p class="tl-overline">BIBLIOTHÈQUE DE PROPOSITIONS</p><h3>Exemples pour un profil standard</h3></div><span>6 thèmes · contenu original VH</span></div>' +
    '<div class="tl-grid">' + PROPOSALS.map(proposalCard).join('') + '</div>' +
    '<section class="tl-warmup"><div><p class="tl-overline">AVANT DE COMMENCER</p><h3>Préparer la séance sans confondre échauffement et prévention garantie</h3><p>Commencer progressivement, par des mouvements faciles et des prises confortables, puis augmenter graduellement la difficulté. Réduire ou arrêter si une douleur apparaît ou si la technique se dégrade.</p></div><a href="https://www.hopkinsmedicine.org/health/conditions-and-diseases/sports-injuries/rock-climbing-common-injuries-and-prevention-tips" target="_blank" rel="noopener noreferrer">Conseils médicaux de préparation à l’escalade ↗</a></section>' +
    '<section class="tl-rest"><div><p class="tl-overline">APRÈS L\'EFFORT</p><h3>Repos et récupération</h3><p>Accorder au corps un temps de récupération adapté après chaque séance. Prévoir généralement 48 heures ou davantage entre deux séances intenses de force des doigts, en adaptant ce délai à la récupération individuelle. Accorder une récupération complète entre les tentatives maximales.</p></div></section>' +
    '<section class="tl-safety"><div><p class="tl-overline">SÉCURITÉ & LIMITES</p><p>Arrêter immédiatement en cas de douleur aiguë ou d\'irritation articulaire. Ne jamais tester une zone douloureuse ou récemment blessée. Respecter les précautions de chaque protocole : échauffement obligatoire avant toute charge, maintien contrôlé sans à-coup, récupération complète entre essais. Les résultats de la batterie ne constituent pas un diagnostic médical ni une classification du niveau d\'escalade. Chaque progression est individuelle et dépend du protocole, du matériel et du contexte.</p></div></section>' +
    '<section class="tl-evidence"><div><p class="tl-overline">ÉTAT DES CONNAISSANCES</p><p>Les protocoles de cette bibliothèque s\'appuient sur la littérature scientifique disponible (revues systématiques 2023-2025) et sur l\'expérience pratique Vertical Horizons. Chaque fiche indique le niveau de preuve (usage documenté, exploratoire, proposition VH) et les limitations connues (dépendance au dispositif, variabilité inter-individuelle, absence de validation clinique). Les formats chiffrés sont des exemples de départ, pas des seuils scientifiques ni des prescriptions individuelles. Ces propositions ne remplacent pas une évaluation personnalisée.</p></div></section>' +
    '<section class="tl-community"><div><p class="tl-overline">LA PROGRESSION SE PARTAGE AUSSI</p><h3>Retrouver la communauté d’escalade</h3><p>Pour proposer une sortie, participer à une rencontre ou échanger avec d’autres grimpeurs, ouvrez Beta Climbing. Les espaces communautaires sont distincts du carnet personnel et accessibles uniquement sur invitation.</p></div><a class="tl-secondary" href="climbing/index.html">Ouvrir Beta Climbing ↗</a></section>' +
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