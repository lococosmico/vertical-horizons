(() => {
'use strict';
const KEY='vh.my-progress.language.v2', CLIMB_KEY='vh.climbing.language.v2', languages=['fr','en','es'], locales={fr:'fr-CH',en:'en-GB',es:'es-ES'};
const rows=[
['Aller au contenu','Skip to content','Saltar al contenido'],
['Fonctionnalités','Features','Funciones'],
['Confidentialité','Privacy','Privacidad'],
['Se connecter','Log in','Iniciar sesión'],
['Créer mon espace','Create my space','Crear mi espacio'],
['Votre progression,','Your progress,','Tu progreso,'],
['à votre rythme.','at your own pace.','a tu ritmo.'],
['Le carnet qui relie vos séances, vos projets et votre entraînement.','A logbook that brings together your sessions, projects and training.','Un diario que reúne tus sesiones, proyectos y entrenamiento.'],
['Gardez une trace de vos sorties, retrouvez l’historique de vos voies et observez votre progression physique, mentale et technique — sans classement ni pression.','Keep track of your climbing days, revisit your route history and follow your physical, mental and technical development — without rankings or pressure.','Registra tus salidas, consulta el historial de tus vías y observa tu evolución física, mental y técnica, sin clasificaciones ni presión.'],
['J’ai déjà un compte','I already have an account','Ya tengo una cuenta'],
['Gratuit pour démarrer','Free to get started','Gratis para empezar'],
['Privé par défaut','Private by default','Privado por defecto'],
['Coaching facultatif','Optional coaching','Acompañamiento opcional'],
['APERÇU','PREVIEW','VISTA PREVIA'],
['Tests & mesures','Tests & measurements','Pruebas y mediciones'],
['Physique','Physical','Físico'],
['Technique & sécurité','Technical & Safety','Técnica y seguridad'],
['Repères personnels','Personal reflections','Referencias personales'],
['Compétences par contexte','Skills by context','Competencias según el contexto'],
['Chaque séance compte.','Every session counts.','Cada sesión cuenta.'],
['De la séance au prochain objectif.','From each session to your next goal.','De cada sesión a tu próximo objetivo.'],
['Tout ce qui aide à comprendre votre pratique, réuni dans un carnet simple à retrouver et à faire évoluer.','Everything that helps you understand your climbing, brought together in one simple logbook that grows with you.','Todo lo que te ayuda a comprender tu práctica, reunido en un diario sencillo que puedes consultar y ampliar.'],
['Noter vos séances','Log your sessions','Registra tus sesiones'],
['Escalade en salle ou en falaise, entraînement et autres activités. Ajoutez durée, lieu, notes et photos quand cela vous est utile.','Indoor or outdoor climbing, training and other activities. Add duration, location, notes and photos whenever useful.','Escalada en rocódromo o en roca, entrenamiento y otras actividades. Añade duración, lugar, notas y fotos cuando te resulte útil.'],
['Garder vos projets en vue','Keep your projects in sight','Ten tus proyectos presentes'],
['Consignez voies et blocs, degrés, essais et réalisations. Retrouvez votre historique et les objectifs que vous souhaitez travailler.','Record routes and boulders, grades, attempts and sends. Review your history and the goals you want to work on.','Registra vías y bloques, grados, intentos y encadenamientos. Consulta tu historial y los objetivos que quieres trabajar.'],
['Observer trois dimensions','Explore three dimensions','Observa tres dimensiones'],
['Suivez des repères Physique, Mental et Technique & sécurité. Chaque dimension garde ses propres méthodes : aucun score global ne résume votre niveau.','Track Physical, Mental and Technical & Safety indicators. Each dimension keeps its own methods: no single score is used to sum up your ability.','Sigue referencias físicas, mentales y de técnica y seguridad. Cada dimensión conserva sus propios métodos: ninguna puntuación global resume tu nivel.'],
['Partager, seulement si vous le décidez','Share only when you choose','Comparte solo cuando tú lo decidas'],
['Demandez un suivi coaching et choisissez ensuite les catégories que vous souhaitez partager. Votre carnet reste privé par défaut.','Request coaching support, then choose which categories you want to share. Your logbook remains private by default.','Solicita seguimiento de coaching y después elige qué categorías quieres compartir. Tu diario permanece privado por defecto.'],
['Commencer est simple.','Getting started is simple.','Empezar es sencillo.'],
['Pas besoin d’avoir un programme parfait. Le carnet prend de la valeur au fil de votre pratique.','You do not need a perfect training plan. Your logbook becomes more useful as you use it.','No necesitas tener un plan perfecto. El diario gana valor a medida que lo utilizas.'],
['Créez votre espace','Create your space','Crea tu espacio'],
['Inscrivez-vous avec votre adresse e-mail et confirmez-la pour accéder à votre compte personnel.','Sign up with your email address and confirm it to access your personal account.','Regístrate con tu correo electrónico y confírmalo para acceder a tu cuenta personal.'],
['Enregistrez ce qui compte','Record what matters','Registra lo que importa'],
['Ajoutez une séance, un essai ou un objectif. Retrouvez vos repères au même endroit.','Add a session, an attempt or a goal. Keep all your reference points together.','Añade una sesión, un intento o un objetivo. Reúne todas tus referencias en un mismo lugar.'],
['Faites-en votre outil','Make it your tool','Hazlo tu herramienta'],
['Consultez votre évolution et activez un suivi coaching uniquement si vous en avez envie.','Review your progress and enable coaching support only if you want it.','Consulta tu evolución y activa el seguimiento de coaching solo cuando te apetezca.'],
['Vos données restent sous votre contrôle.','Your data stays under your control.','Tus datos siguen bajo tu control.'],
['Votre carnet est privé par défaut. Un coach ne peut consulter vos données qu’après une relation de suivi approuvée et les autorisations que vous choisissez d’accorder.','Your logbook is private by default. A coach can only view your data after a coaching relationship has been approved and you have chosen which permissions to grant.','Tu diario es privado por defecto. Un coach solo puede consultar tus datos después de aprobarse una relación de seguimiento y de que tú concedas los permisos que elijas.'],
['Vos résultats et auto-évaluations restent personnels tant que vous ne les partagez pas.','Your results and self-assessments stay personal unless you choose to share them.','Tus resultados y autoevaluaciones siguen siendo personales mientras no decidas compartirlos.'],
['Les autorisations sont séparées et peuvent être retirées.','Permissions are separate and can be withdrawn.','Los permisos son independientes y pueden revocarse.'],
['Les auto-évaluations de sécurité décrivent votre propre perception ; elles ne constituent pas une certification de sécurité.','Safety self-assessments describe your own perception; they are not a safety certification.','Las autoevaluaciones de seguridad describen tu propia percepción; no constituyen una certificación de seguridad.'],
['QUESTIONS FRÉQUENTES','FREQUENTLY ASKED QUESTIONS','PREGUNTAS FRECUENTES'],
['À savoir avant de commencer.','What to know before you start.','Lo que conviene saber antes de empezar.'],
['Mes données sont-elles visibles par le coach ?','Can my coach see my data?','¿Mi coach puede ver mis datos?'],
['Non, pas automatiquement. Une demande de suivi doit être approuvée, puis vous choisissez les informations à partager. Vous pouvez retirer ces autorisations.','No, not automatically. A coaching request must be approved, then you choose what information to share. You can withdraw these permissions.','No, no automáticamente. La solicitud de seguimiento debe aprobarse y después eliges qué información compartir. Puedes retirar esos permisos.'],
['Les repères Physique, Mental et Technique & sécurité sont-ils des tests de certification ?','Are Physical, Mental and Technical & Safety indicators certification tests?','¿Las referencias de condición física, mental y técnica y seguridad son pruebas de certificación?'],
['Non. Ils servent à structurer votre suivi personnel. Les auto-évaluations de sécurité ne certifient pas une compétence d’assurage ou d’encadrement, et les mesures physiques ne sont pas un bilan médical.','No. They help structure your personal tracking. Safety self-assessments do not certify belaying or coaching skills, and physical measurements are not a medical assessment.','No. Sirven para estructurar tu seguimiento personal. Las autoevaluaciones de seguridad no certifican competencias de aseguramiento o enseñanza, y las mediciones físicas no son una evaluación médica.'],
['Comment accéder à mon carnet ?','How do I access my logbook?','¿Cómo accedo a mi diario?'],
['Créez un compte, confirmez votre adresse e-mail, puis connectez-vous. Vous pourrez commencer à enregistrer vos séances et vos projets.','Create an account, confirm your email address and log in. You can then start recording your sessions and projects.','Crea una cuenta, confirma tu correo electrónico e inicia sesión. Después podrás empezar a registrar tus sesiones y proyectos.'],
['La suite de votre progression commence ici.','The next step in your progress starts here.','El siguiente paso de tu evolución empieza aquí.'],
['Créez votre espace et commencez avec votre prochaine séance. Vous pourrez enrichir votre carnet à votre rythme.','Create your space and start with your next session. You can build your logbook at your own pace.','Crea tu espacio y empieza con tu próxima sesión. Podrás ampliar tu diario a tu ritmo.'],
['Une question ?','Have a question?','¿Tienes alguna pregunta?'],
['Contacter Vertical Horizons','Contact Vertical Horizons','Contactar con Vertical Horizons'],
['Connexion','Log in','Iniciar sesión'],
['Retrouvez votre carnet et votre progression.','Pick up where you left off and review your progress.','Vuelve a tu diario y consulta tu evolución.'],
['Mot de passe','Password','Contraseña'],
['Mot de passe oublié ?','Forgot your password?','¿Has olvidado tu contraseña?'],
['Créer un compte','Create an account','Crear una cuenta'],
['Créer mon compte','Create my account','Crear mi cuenta'],
['Quelques informations pour ouvrir votre carnet personnel.','A few details to set up your personal logbook.','Unos datos para crear tu diario personal.'],
['Nom affiché','Display name','Nombre visible'],
['Confirmer le mot de passe','Confirm password','Confirmar contraseña'],
['Au moins 10 caractères.','At least 10 characters.','Al menos 10 caracteres.'],
['J’accepte les','I agree to the','Acepto las'],
['conditions','terms','condiciones'],
['politique de confidentialité','privacy policy','política de privacidad'],
['Retour','Back','Volver'],
['Retour à la connexion','Back to login','Volver al inicio de sesión'],
['Recevoir un lien','Send a link','Enviar un enlace'],
['Saisissez votre adresse e-mail pour recevoir un lien de réinitialisation. Après l’avoir ouvert, vous pourrez choisir votre nouveau mot de passe.','Enter your email address to receive a password reset link. Once you open it, you can choose a new password.','Introduce tu correo electrónico para recibir un enlace de restablecimiento. Al abrirlo, podrás elegir una contraseña nueva.'],
['Nouveau mot de passe','New password','Nueva contraseña'],
['Enregistrer le nouveau mot de passe','Save new password','Guardar la nueva contraseña'],
['Compte créé. Consultez votre boîte mail pour confirmer votre adresse avant de vous connecter.','Account created. Check your inbox to confirm your email address before logging in.','Cuenta creada. Revisa tu correo para confirmar la dirección antes de iniciar sesión.'],
['Les mots de passe ne correspondent pas.','The passwords do not match.','Las contraseñas no coinciden.'],
['Vous devez accepter les conditions et la politique de confidentialité.','You must accept the terms and privacy policy.','Debes aceptar las condiciones y la política de privacidad.'],
['Si cette adresse correspond à un compte, un lien de réinitialisation va être envoyé.','If this email address matches an account, a reset link will be sent.','Si esta dirección corresponde a una cuenta, se enviará un enlace de restablecimiento.'],
['Choisir un nouveau mot de passe','Choose a new password','Elegir una nueva contraseña'],
['Choisissez et confirmez le nouveau mot de passe de votre compte.','Choose and confirm your new account password.','Elige y confirma la nueva contraseña de tu cuenta.'],
['Ce lien a expiré ou a déjà été utilisé. Demandez un nouveau lien de réinitialisation.','This link has expired or has already been used. Request a new password reset link.','Este enlace ha caducado o ya se ha utilizado. Solicita un nuevo enlace para restablecer la contraseña.'],
['Ce lien de réinitialisation ne peut pas être utilisé. Demandez un nouveau lien.','This reset link cannot be used. Request a new link.','No se puede utilizar este enlace de restablecimiento. Solicita uno nuevo.'],
['Mot de passe enregistré.','Password saved.','Contraseña guardada.'],
['Mot de passe modifié','Password changed','Contraseña modificada'],
['Vous pouvez maintenant vous connecter avec votre nouveau mot de passe.','You can now log in with your new password.','Ya puedes iniciar sesión con tu nueva contraseña.'],
['Patientez…','Please wait…','Espera…'],
['Connexion au service impossible. Vérifiez votre réseau ou la configuration Supabase.','Could not connect to the service. Check your network or the Supabase configuration.','No se ha podido conectar con el servicio. Comprueba la red o la configuración de Supabase.'],
['Vue d’ensemble','Overview','Resumen'],
['Activités','Activities','Actividades'],
['Carnet d’escalade','Climbing logbook','Diario de escalada'],
['Objectifs','Goals','Objetivos'],
['Projets','Projects','Proyectos'],
['Calendrier','Calendar','Calendario'],
['Entraînement','Training','Entrenamiento'],
['Profil & données','Profile & data','Perfil y datos'],
['Suivi coaching','Coaching','Seguimiento de coaching'],
['Déconnexion','Log out','Cerrar sesión'],
['Chargement de votre espace…','Loading your space…','Cargando tu espacio…'],
['Bonjour','Hello','Hola'],
['Votre pratique, séance après séance.','Your climbing, one session at a time.','Tu práctica, sesión a sesión.'],
['Ajouter une activité','Add an activity','Añadir una actividad'],
['Noter une voie','Log a route','Registrar una vía'],
['Créer un objectif','Create a goal','Crear un objetivo'],
['Suivre ma progression','Track my progress','Seguir mi evolución'],
['Séances ce mois','Sessions this month','Sesiones este mes'],
['Activités enregistrées','Activities logged','Actividades registradas'],
['Temps de pratique','Time spent practising','Tiempo de práctica'],
['Séances d’escalade','Climbing sessions','Sesiones de escalada'],
['Essais consignés','Attempts logged','Intentos registrados'],
['VOTRE RYTHME','YOUR RHYTHM','TU RITMO'],
['Six dernières semaines','Last six weeks','Últimas seis semanas'],
['Un aperçu du volume d’activités enregistré, sans objectif imposé.','A view of your recorded activity, with no target imposed.','Una visión de la actividad registrada, sin objetivos impuestos.'],
['activités récentes','recent activities','actividades recientes'],
['Heures réalisées :','Hours completed:','Horas realizadas:'],
['Activités récentes','Recent activities','Actividades recientes'],
['Tout l’historique →','Full history →','Ver todo el historial →'],
['À venir','Coming up','Próximamente'],
['Ouvrir le calendrier →','Open calendar →','Abrir calendario →'],
['Vos séances enregistrées apparaîtront ici.','Your logged sessions will appear here.','Tus sesiones registradas aparecerán aquí.'],
['Aucune activité planifiée pour le moment.','No activities planned yet.','Todavía no hay actividades planificadas.'],
['Ajoutez un objectif quand vous le souhaitez.','Add a goal whenever you like.','Añade un objetivo cuando quieras.'],
['Vos projets de voies et blocs apparaîtront ici.','Your route and boulder projects will appear here.','Tus proyectos de vías y bloques aparecerán aquí.'],
['Aucune activité pour le moment.','No activities yet.','Todavía no hay actividades.'],
['Objectifs actifs ·','Active goals ·','Objetivos activos ·'],
['Projets actifs ·','Active projects ·','Proyectos activos ·'],
['Impossible de charger cette page','Could not load this page','No se ha podido cargar esta página'],
['Retour à l’accueil','Back to overview','Volver al resumen'],
['Rechercher','Search','Buscar'],
['Filtrer','Filter','Filtrar'],
['Tous les sports','All activities','Todos los deportes'],
['Consultez, recherchez et gérez vos séances.','Review, search and manage your sessions.','Consulta, busca y gestiona tus sesiones.'],
['Chaque date et chaque essai reste dans votre historique.','Every date and attempt stays in your history.','Cada fecha e intento queda guardado en tu historial.'],
['Ajouter un essai ou un enchaînement','Log an attempt or a send','Registrar un intento o una vía encadenada'],
['Nom de la voie ou du bloc','Route or boulder name','Nombre de la vía o del bloque'],
['Lieu / falaise','Location / crag','Lugar / escuela'],
['Secteur','Sector','Sector'],
['Région','Region','Región'],
['Discipline','Discipline','Disciplina'],
['Sport','Sport','Deporte'],
['Bloc','Bouldering','Bloque'],
['Trad','Trad','Clásica (trad)'],
['Grande voie','Multi-pitch','Vía larga'],
['Salle','Indoor','Rocódromo'],
['Autre','Other','Otro'],
['Degré','Grade','Grado'],
['Nombre d’essais','Number of attempts','Número de intentos'],
['Résultat','Outcome','Resultado'],
['Essai sans enchaînement','Attempt, not sent','Intento sin encadenar'],
['Projet','Project','Proyecto'],
['Enchaînée','Sent','Encadenada'],
['Répétée','Repeated','Repetida'],
['À vue','On-sight','A vista'],
['Flash','Flash','Flash'],
['Après travail','Redpoint','Tras trabajarla'],
['Moulinette','Top-rope','En top-rope'],
['En tête','Lead','De primero'],
['Projet associé','Linked project','Proyecto asociado'],
['Aucun','None','Ninguno'],
['Commentaires','Comments','Comentarios'],
['Enregistrer cet essai','Save this attempt','Guardar este intento'],
['Historique des essais','Attempt history','Historial de intentos'],
['Les essais consignés apparaîtront ici.','Your logged attempts will appear here.','Tus intentos registrados aparecerán aquí.'],
['Définissez un cap et notez votre progression avec vos propres mots.','Set a direction and record your progress in your own words.','Marca un rumbo y registra tu evolución con tus propias palabras.'],
['Aucun objectif défini.','No goals set yet.','Todavía no hay objetivos definidos.'],
['Créer un projet','Create a project','Crear un proyecto'],
['Aucun projet enregistré.','No projects recorded yet.','Todavía no hay proyectos registrados.'],
['Date de début','Start date','Fecha de inicio'],
['Objectif lié','Linked goal','Objetivo vinculado'],
['Enregistrer le projet','Save project','Guardar proyecto'],
['Planifier','Schedule','Planificar'],
['Éléments du mois','This month','Elementos del mes'],
['Aucune activité planifiée ce mois.','No activities planned this month.','No hay actividades planificadas este mes.'],
['Votre agenda personnel · fuseau Europe/Zurich.','Your personal calendar · Europe/Zurich time zone.','Tu agenda personal · zona horaria Europe/Zurich.'],
['Mois précédent','Previous month','Mes anterior'],
['Profil sportif','Climbing profile','Perfil deportivo'],
['Gérez votre profil et vos choix de partage.','Manage your profile and sharing choices.','Gestiona tu perfil y tus opciones para compartir datos.'],
['Prénom préféré','Preferred first name','Nombre preferido'],
['Années de pratique','Years of experience','Años de práctica'],
['Fréquence d’entraînement','Training frequency','Frecuencia de entrenamiento'],
['Niveau max. en voie','Best route grade','Grado máximo en vía'],
['Niveau max. en bloc','Best bouldering grade','Grado máximo en bloque'],
['Expérience d’escalade','Climbing experience','Experiencia en escalada'],
['Styles appréciés (séparés par des virgules)','Preferred styles (comma-separated)','Estilos preferidos (separados por comas)'],
['Objectifs personnels','Personal goals','Objetivos personales'],
['Points forts','Strengths','Puntos fuertes'],
['À travailler','Areas to work on','Aspectos a trabajar'],
['Sports préférés (séparés par des virgules)','Favourite sports (comma-separated)','Deportes preferidos (separados por comas)'],
['Enregistrer le profil','Save profile','Guardar perfil'],
['Accès coaching','Coaching access','Acceso al coaching'],
['Statut :','Status:','Estado:'],
['Votre demande attend la réponse du professeur.','Your request is waiting for the coach’s response.','Tu solicitud está pendiente de respuesta del instructor.'],
['Demander à nouveau le suivi','Request coaching again','Volver a solicitar seguimiento'],
['Révoquer l’accès coaching','Revoke coaching access','Revocar el acceso al coaching'],
['Demander le suivi coaching','Request coaching','Solicitar seguimiento de coaching'],
['Vous pouvez demander à être relié au coach Vertical Horizons. Le partage des données restera désactivé jusqu’à votre autorisation explicite.','You can request to connect with a Vertical Horizons coach. Data sharing stays disabled until you explicitly enable it.','Puedes solicitar vincularte con un coach de Vertical Horizons. El intercambio de datos seguirá desactivado hasta que lo autorices expresamente.'],
['Compte et données','Account and data','Cuenta y datos'],
['Email du compte :','Account email:','Correo de la cuenta:'],
['Changer le mot de passe','Change password','Cambiar contraseña'],
['Pour changer votre mot de passe, demandez un lien sécurisé envoyé à l’adresse de ce compte. Vous pouvez aussi exporter ou supprimer vos données.','To change your password, request a secure link sent to this account’s email address. You can also export or delete your data.','Para cambiar tu contraseña, solicita un enlace seguro enviado al correo de esta cuenta. También puedes exportar o eliminar tus datos.'],
['Exporter mes données JSON','Export my data as JSON','Exportar mis datos en JSON'],
['Demander la suppression du compte','Request account deletion','Solicitar la eliminación de la cuenta'],
['Confirmer la suppression','Confirm deletion','Confirmar la eliminación'],
['Mot de passe actuel','Current password','Contraseña actual'],
['Pour confirmer votre identité, saisissez le mot de passe actuel et le texte demandé. Cette action supprime le compte et les données associées.','To confirm your identity, enter your current password and the requested phrase. This action permanently deletes the account and its associated data.','Para confirmar tu identidad, introduce la contraseña actual y el texto solicitado. Esta acción elimina la cuenta y los datos asociados.'],
['Enregistrer le résultat','Save result','Guardar resultado'],
['Entraînement · autorisations indépendantes','Training · separate permissions','Entrenamiento · permisos independientes'],
['Aucune autorisation de partage pour les données de suivi.','No sharing permission has been granted for training data.','No se ha concedido permiso para compartir los datos de seguimiento.'],
['Résultats de tests','Test results','Resultados de pruebas'],
['Les résultats de tests restent privés. Le client n’a pas activé le partage de cette catégorie.','Test results remain private. The student has not enabled sharing for this category.','Los resultados de las pruebas siguen siendo privados. El alumno no ha activado el uso compartido de esta categoría.'],
['Auto-évaluations partagées','Shared self-assessments','Autoevaluaciones compartidas'],
['Aucune auto-évaluation partagée.','No self-assessments have been shared.','No se han compartido autoevaluaciones.'],
['Les auto-évaluations restent privées. Le client n’a pas activé leur partage.','Self-assessments remain private. The student has not enabled sharing.','Las autoevaluaciones siguen siendo privadas. El alumno no ha activado su uso compartido.'],
['Aucune observation pédagogique consignée.','No coaching observations have been recorded.','No hay observaciones formativas registradas.'],
['Le client n’a pas autorisé les observations du professeur.','The student has not authorised coach observations.','El alumno no ha autorizado las observaciones del instructor.'],
['Éléments insuffisants','Insufficient evidence','Evidencias insuficientes'],
['Compétence autorisée','Authorised skill','Competencia autorizada'],
['Choisir une compétence','Choose a skill','Elegir una competencia'],
['Éléments recueillis','Evidence collected','Evidencias recogidas'],
['Tâche observée','Task observed','Tarea observada'],
['Niveau observé','Observed level','Nivel observado'],
['Une observation est un relevé contextuel, pas une certification. « Éléments insuffisants » n’est pas une note négative.','An observation is a record of performance in context, not a certification. “Insufficient evidence” is not a negative rating.','Una observación es un registro contextual, no una certificación. «Evidencias insuficientes» no es una valoración negativa.'],
['Seules les compétences autorisées, non expirées et couvertes par le consentement général sont proposées. Les règles RLS contrôlent chaque lecture et écriture.','Only authorised, unexpired skills covered by general consent are available. RLS policies control every read and write.','Solo se ofrecen las competencias autorizadas, no caducadas y cubiertas por el consentimiento general. Las políticas RLS controlan cada lectura y escritura.'],
['Planifier une séance','Schedule a session','Planificar una sesión'],
['Choisissez le jour, l’heure de départ et la durée. La fin est calculée automatiquement.','Choose the day, start time and duration. The end time is calculated automatically.','Elige el día, la hora de inicio y la duración. La hora de finalización se calcula automáticamente.'],
['Heure de début','Start time','Hora de inicio'],
['Durée','Duration','Duración'],
['Confirmer la séance','Confirm session','Confirmar sesión'],
['Profil partagé par le client','Profile shared by the student','Perfil compartido por el alumno'],
['Activités partagées','Shared activities','Actividades compartidas'],
['Exercices consignés','Logged exercises','Ejercicios registrados'],
['Séances récentes','Recent sessions','Sesiones recientes'],
['Pas encore de séance partagée.','No sessions have been shared yet.','Todavía no hay sesiones compartidas.'],
['Aucun exercice consigné.','No exercises recorded.','No hay ejercicios registrados.'],
['Essais récents','Recent attempts','Intentos recientes'],
['Aucun essai consigné.','No attempts recorded.','No hay intentos registrados.'],
['Séances de coaching','Coaching sessions','Sesiones de coaching'],
['Aucune séance planifiée.','No sessions scheduled.','No hay sesiones planificadas.'],
['Notes privées du coach','Coach’s private notes','Notas privadas del coach'],
['Aucune note privée.','No private notes.','No hay notas privadas.'],
['Identité non partagée','Identity not shared','Identidad no compartida'],
['Demandes, élèves ayant autorisé le partage et notes privées.','Requests, students who have authorised sharing, and private notes.','Solicitudes, alumnos que han autorizado compartir datos y notas privadas.'],
['Rechercher un élève','Search for a student','Buscar un alumno'],
['Accepter','Approve','Aceptar'],
['Refuser','Decline','Rechazar'],
['Consulter','View','Consultar'],
['Aucune demande de suivi.','No coaching requests.','No hay solicitudes de seguimiento.'],
['Deux évaluations comparables ou plus permettront d’afficher une évolution.','Two or more comparable assessments are needed to show progress.','Se necesitan dos o más evaluaciones comparables para mostrar la evolución.'],
['Votre profil mental apparaîtra après votre première auto-évaluation.','Your mental profile will appear after your first self-assessment.','Tu perfil mental aparecerá después de tu primera autoevaluación.'],
['8 repères pour suivre les capacités physiques','8 indicators to track physical abilities','8 referencias para seguir las capacidades físicas'],
['Des mesures séparées, répétables et interprétées avec prudence. Aucun score global.','Separate, repeatable measurements, interpreted with care. No overall score.','Mediciones independientes, repetibles e interpretadas con prudencia. Sin puntuación global.'],
['tests renseignés','tests recorded','pruebas registradas'],
['ÉVOLUTION PHYSIQUE','PHYSICAL PROGRESS','EVOLUCIÓN FÍSICA'],
['Deux mesures strictement comparables sont nécessaires pour afficher une courbe. Les résultats de tests différents ne sont jamais fusionnés.','Two strictly comparable measurements are required to display a chart. Results from different tests are never combined.','Se necesitan dos mediciones estrictamente comparables para mostrar una gráfica. Nunca se combinan resultados de pruebas distintas.'],
['résultat(s) sauvegardé(s)','result(s) saved','resultado(s) guardado(s)'],
['série(s) comparable(s)','comparable series','serie(s) comparable(s)'],
['Un tableau de bord pour relier tests physiques, ressenti personnel et compétences techniques, sans mélanger leurs échelles.','A dashboard connecting physical tests, personal reflections and technical skills without mixing their scales.','Un panel que conecta las pruebas físicas, las percepciones personales y las competencias técnicas sin mezclar sus escalas.'],
['Voir l’évolution','View progress','Ver evolución'],
['Mode démonstration local','Local demo mode','Modo de demostración local'],
['Compte Supabase connecté','Supabase account connected','Cuenta de Supabase conectada'],
['Vos résultats sont privés dans votre compte. Le partage avec un instructeur dépend de vos autorisations.','Your results are private in your account. Sharing with an instructor depends on your permissions.','Tus resultados son privados en tu cuenta. Compartirlos con un instructor depende de tus permisos.'],
['Confidentialité →','Privacy →','Privacidad →'],
['Trois dimensions complémentaires','Three complementary dimensions','Tres dimensiones complementarias'],
['Aucun score global : chaque domaine possède ses propres méthodes et échelles.','No overall score: each area has its own methods and scales.','No hay una puntuación global: cada ámbito tiene sus propios métodos y escalas.'],
['Votre dernier repère','Your latest indicator','Tu última referencia'],
['Évaluer →','Assess →','Evaluar →'],
['DONNÉES & PARTAGE','DATA & SHARING','DATOS Y USO COMPARTIDO'],
['Votre espace personnel','Your personal space','Tu espacio personal'],
['Tests physiques','Physical tests','Pruebas físicas'],
['Résultats enregistrés','Recorded results','Resultados registrados'],
['Auto-évaluations','Self-assessments','Autoevaluaciones'],
['Repères mentaux','Mental indicators','Referencias mentales'],
['Partage','Sharing','Compartir'],
['Actif','Enabled','Activo'],
['Privé','Private','Privado'],
['Autorisations séparées','Separate permissions','Permisos independientes'],
['Vous gardez le contrôle de vos données. Un instructeur ne voit que les catégories que vous avez explicitement choisi de partager.','You remain in control of your data. An instructor can only see the categories you have explicitly chosen to share.','Tú mantienes el control de tus datos. Un instructor solo ve las categorías que has elegido compartir expresamente.'],
['Relier l’évaluation aux objectifs.','Connect assessments to your goals.','Conecta las evaluaciones con tus objetivos.'],
['Transformez vos observations en priorités de travail et retrouvez vos objectifs existants dans My Progress.','Turn your observations into training priorities and find your existing goals in My Progress.','Convierte tus observaciones en prioridades de trabajo y encuentra tus objetivos en My Progress.'],
['Mes objectifs →','My goals →','Mis objetivos →'],
['DERNIERS REPÈRES','LATEST INDICATORS','ÚLTIMAS REFERENCIAS'],
['Mesures physiques récentes','Recent physical measurements','Mediciones físicas recientes'],
['Force isométrique des doigts','Isometric finger strength','Fuerza isométrica de dedos'],
['Force des doigts','Finger strength','Fuerza de dedos'],
['Force et endurance du haut du corps','Upper-body strength and endurance','Fuerza y resistencia del tren superior'],
['Force et puissance des jambes','Leg strength and power','Fuerza y potencia de piernas'],
['Endurance du tronc','Core endurance','Resistencia del tronco'],
['Mobilité','Mobility','Movilidad'],
['Force de préhension · mesure instrumentée.','Grip strength · instrument-based measurement.','Fuerza de agarre · medición instrumental.'],
['Tirage et poussée, avec critères techniques fixes.','Pulling and pushing, using consistent technical criteria.','Tracción y empuje, con criterios técnicos constantes.'],
['Contrôle unilatéral et impulsion.','Single-leg control and power.','Control unilateral e impulso.'],
['Maintien de positions standardisées.','Holding standardised positions.','Mantenimiento de posiciones estandarizadas.'],
['Amplitude articulaire suivie sans interprétation médicale.','Joint range of motion tracked without medical interpretation.','Seguimiento del rango articular sin interpretación médica.'],
['Test MIFS étudié chez les grimpeurs · protocole de référence à conserver','MIFS test studied in climbers · retain the reference protocol','Prueba MIFS estudiada en escaladores · mantener el protocolo de referencia'],
['Tractions strictes','Strict pull-ups','Dominadas estrictas'],
['Proposition VH · transfert à l’escalade non établi','VH proposal · transfer to climbing performance not established','Propuesta VH · transferencia al rendimiento en escalada no establecida'],
['Standardisation proposée · pas de norme de performance','Proposed standardisation · no performance norms','Estandarización propuesta · sin baremos de rendimiento'],
['Squat unilatéral vers une cible','Single-leg squat to a target','Sentadilla unilateral hacia una referencia'],
['Puissance des membres inférieurs','Lower-limb power','Potencia de las extremidades inferiores'],
['Gainage latéral','Side plank','Plancha lateral'],
['Endurance isométrique latérale du tronc','Lateral isometric trunk endurance','Resistencia isométrica lateral del tronco'],
['Protocole de mobilité général · transfert à l’escalade limité','General mobility protocol · limited transfer to climbing','Protocolo general de movilidad · transferencia limitada a la escalada'],
['Technique','Technique','Técnica'],
['Tactique','Tactics','Táctica'],
['Autonomie','Independence','Autonomía'],
['Confiance','Confidence','Confianza'],
['Concentration','Focus','Concentración'],
['Gestion de l’appréhension','Managing fear','Gestión del miedo'],
['Gestion de la pression','Managing pressure','Gestión de la presión'],
['Motivation','Motivation','Motivación'],
['Régularité','Consistency','Constancia'],
['Plaisir','Enjoyment','Disfrute'],
['Engagement dans la pratique','Commitment to practice','Implicación en la práctica'],
['Précision','Precision','Precisión'],
['Coordination','Coordination','Coordinación'],
['Efficacité du mouvement','Movement efficiency','Eficiencia del movimiento'],
['Utilisation des pieds','Footwork','Uso de los pies'],
['Lecture gestuelle','Movement reading','Lectura gestual'],
['Lecture des voies','Route reading','Lectura de vías'],
['Séquençage','Sequencing','Secuenciación'],
['Gestion des repos','Rest management','Gestión de los reposos'],
['Gestion de l’effort','Pacing','Gestión del esfuerzo'],
['Adaptation','Adaptation','Adaptación'],
['Échauffement','Warm-up','Calentamiento'],
['Sécurité','Safety','Seguridad'],
['Planification','Planning','Planificación'],
['Choix des objectifs','Goal setting','Elección de objetivos'],
['Analyse de ses erreurs','Error analysis','Análisis de errores'],
['Non évalué','Not assessed','Sin evaluar'],
['Connaît les principes','Understands the principles','Conoce los principios'],
['Réalise avec supervision','Performs with supervision','Realiza con supervisión'],
['Autonome en situations habituelles','Independent in familiar situations','Autónomo en situaciones habituales'],
['S’adapte à des situations complexes','Adapts to complex situations','Se adapta a situaciones complejas'],
['Escalader en moulinette / de second','Top-rope climbing / seconding','Escalada en top-rope / de segundo'],
['Assurer un grimpeur en moulinette','Belay a climber on top-rope','Asegurar a un escalador en top-rope'],
['Escalader de premier','Lead climb','Escalar de primero'],
['Assurer un premier de cordée','Belay a lead climber','Asegurar a un primero de cordada'],
['Effectuer le contrôle mutuel et communiquer','Perform partner checks and communicate','Realizar la comprobación mutua y comunicarse'],
['Escalade sportive extérieure','Outdoor sport climbing','Escalada deportiva en roca'],
['Voies équipées sur rocher','Bolted rock routes','Vías equipadas en roca'],
['Voies longues / grandes voies','Multi-pitch routes','Vías largas / grandes vías'],
['Autoprotection / escalade traditionnelle','Trad climbing / placing protection','Escalada clásica / autoprotección'],
['Salle et extérieur','Indoor and outdoor','Interior y exterior'],
['Observer les évolutions,','Track changes,','Observar la evolución,'],
['sans mélanger les mesures.','without mixing measurements.','sin mezclar las mediciones.'],
['Le partage, à votre rythme.','Sharing, at your pace.','Compartir, a tu ritmo.'],
['Autorisation séparée · désactivée par défaut','Separate permission · off by default','Permiso independiente · desactivado por defecto'],
['Effacer les données de démonstration','Clear demo data','Borrar los datos de demostración'],
['Source des données','Data source','Origen de los datos'],
['Mon compte Supabase','My Supabase account','Mi cuenta de Supabase'],
['Démonstration locale','Local demo','Demostración local'],
['Connexion Entraînement indisponible','Training connection unavailable','Conexión de entrenamiento no disponible'],
['Réessayer','Try again','Volver a intentarlo'],
['Modifier','Edit','Editar'],
['Supprimer','Delete','Eliminar'],
['Annuler','Cancel','Cancelar'],
['Enregistrer','Save','Guardar'],
['Retirer','Remove','Quitar'],
['Titre','Title','Título'],
['Type','Type','Tipo'],
['Date et heure','Date and time','Fecha y hora'],
['Lieu','Location','Lugar'],
['Durée (minutes)','Duration (minutes)','Duración (minutos)'],
['Intensité','Intensity','Intensidad'],
['Effort perçu','Perceived effort','Esfuerzo percibido'],
['État','Status','Estado'],
['Réalisée','Completed','Realizada'],
['Planifiée','Planned','Planificada'],
['Objectifs liés (facultatif)','Linked goals (optional)','Objetivos vinculados (opcional)'],
['Ajouter des détails (facultatif)','Add details (optional)','Añadir detalles (opcional)'],
['Description','Description','Descripción'],
['Notes personnelles','Personal notes','Notas personales'],
['Photo facultative (JPEG, PNG ou WebP, max. 5 Mo)','Optional photo (JPEG, PNG or WebP, max. 5 MB)','Foto opcional (JPEG, PNG o WebP, máx. 5 MB)'],
['Exercices de cette séance','Exercises in this session','Ejercicios de esta sesión'],
['Ajouter un exercice','Add an exercise','Añadir un ejercicio'],
['Exercice','Exercise','Ejercicio'],
['Catégorie','Category','Categoría'],
['Séries','Sets','Series'],
['Répétitions','Repetitions','Repeticiones'],
['Charge kg','Load (kg)','Carga (kg)'],
['Durée sec','Duration (sec)','Duración (s)'],
['Repos sec','Rest (sec)','Descanso (s)'],
['Notes','Notes','Notas'],
['Lieu non précisé','Location not specified','Lugar no especificado'],
['Lun','Mon','Lun'],
['Mar','Tue','Mar'],
['Mer','Wed','Mié'],
['Jeu','Thu','Jue'],
['Ven','Fri','Vie'],
['Sam','Sat','Sáb'],
['Dim','Sun','Dom'],
['Escalade sportive','Sport climbing','Escalada deportiva'],
['Escalade en salle','Indoor climbing','Escalada en rocódromo'],
['Escalade en falaise','Outdoor climbing','Escalada en roca'],
['Entraînement escalade','Climbing training','Entrenamiento de escalada'],
['Renforcement','Strength training','Entrenamiento de fuerza'],
['Course','Running','Carrera'],
['Randonnée','Hiking','Senderismo'],
['Ski','Skiing','Esquí'],
['Vélo','Cycling','Ciclismo'],
['Non renseignée','Not provided','No indicado'],
['Bonjour','Hello','Hola'],
['Bonjour,','Hello,','Hola,'],
['MY PROGRESS','MY PROGRESS','MY PROGRESS'],
['Language','Language','Idioma'],
['Français','French','Francés'],
['English','English','Inglés'],
['Español','Spanish','Español'],
['Carnet d’escalade · entraînement','Climbing & training logbook','Diario de escalada y entrenamiento'],
['VERTICAL HORIZONS / CARNET D’ESCALADE','VERTICAL HORIZONS / CLIMBING LOGBOOK','VERTICAL HORIZONS / DIARIO DE ESCALADA'],
['VOTRE CARNET · VOS CHOIX','YOUR LOGBOOK · YOUR CHOICES','TU DIARIO · TUS DECISIONES'],
['UN ESPACE QUI VOUS SUIT','A SPACE THAT GROWS WITH YOU','UN ESPACIO QUE TE ACOMPAÑA'],
['PRENDRE LE FIL','GET STARTED','EMPIEZA PASO A PASO'],
['VOTRE PRATIQUE, VOTRE ESPACE','YOUR CLIMBING, YOUR SPACE','TU PRÁCTICA, TU ESPACIO'],
['PROGRESSER À SON RYTHME','PROGRESS AT YOUR OWN PACE','PROGRESA A TU RITMO'],
['Titre','Title','Título'],
['Non renseignée','Not provided','No indicado'],
['Séance du soir','Evening session','Sesión de tarde'],
['Salle ou falaise','Gym or crag','Rocódromo o escuela'],
['Durée (minutes)','Duration (minutes)','Duración (minutos)'],
['Intensité','Intensity','Intensidad'],
['Effort perçu','Perceived effort','Esfuerzo percibido'],
['État','Status','Estado'],
['Réalisée','Completed','Realizada'],
['Planifiée','Planned','Planificada'],
['Objectifs liés (facultatif)','Linked goals (optional)','Objetivos vinculados (opcional)'],
['Exercices de cette séance','Exercises in this session','Ejercicios de esta sesión'],
['Ajouter un exercice','Add an exercise','Añadir un ejercicio'],
['Séries','Sets','Series'],
['Répétitions','Repetitions','Repeticiones'],
['Durée sec','Duration (sec)','Duración (s)'],
['Charge kg','Load (kg)','Carga (kg)'],
['Repos sec','Rest (sec)','Descanso (s)'],
['Suspensions','Hangboard','Suspensiones'],
['Titre ou lieu','Title or location','Título o lugar'],
['Voie, falaise ou degré','Route, crag or grade','Vía, escuela o grado'],
['Résultat ·','Result ·','Resultado ·'],
['Matériel','Equipment','Material'],
['Matériel utilisé','Equipment used','Material utilizado'],
['Configuration réalisée','Setup used','Configuración utilizada'],
['Côté évalué','Side assessed','Lado evaluado'],
['Choisir un côté','Choose a side','Elegir un lado'],
['Poids corporel (kg)','Body weight (kg)','Peso corporal (kg)'],
['Enregistrer le résultat','Save result','Guardar resultado'],
['Évaluation','Assessment','Evaluación'],
['Toutes les capacités','All abilities','Todas las capacidades'],
['CAPACITÉ','ABILITY','CAPACIDAD'],
['Protocole & résultat →','Protocol & result →','Protocolo y resultado →'],
['Comprendre, sans surinterpréter.','Understand, without over-interpreting.','Comprender sin sobreinterpretar.'],
['Protocoles versionnés','Versioned protocols','Protocolos versionados'],
['Pas de score global','No overall score','Sin puntuación global'],
['Précaution :','Caution:','Precaución:'],
['Protocole ·','Protocol ·','Protocolo ·'],
['Transfert à l’escalade','Transfer to climbing','Transferencia a la escalada'],
['Précautions & limites','Precautions & limitations','Precauciones y límites'],
['À CONSIGNER','TO RECORD','A REGISTRAR'],
['Gardez la même configuration et le même matériel pour suivre une évolution.','Keep the same setup and equipment to track change over time.','Mantén la misma configuración y el mismo material para seguir tu evolución.'],
['Étude / revue de référence ↗','Reference study / review ↗','Estudio / revisión de referencia ↗'],
['Aucune étude spécifique n’est revendiquée pour cette proposition.','No specific study is claimed for this proposal.','No se afirma que exista un estudio específico para esta propuesta.'],
['Enregistrer un résultat','Record a result','Registrar un resultado'],
['NOUVEAU REPÈRE','NEW INDICATOR','NUEVA REFERENCIA'],
['Date','Date','Fecha'],
['Remarque','Note','Comentario'],
['Dernière saisie','Latest entry','Último registro'],
['Repère personnel','Personal indicator','Referencia personal'],
['Votre expérience compte.','Your experience matters.','Tu experiencia cuenta.'],
['Apprenez à l’observer.','Learn to observe it.','Aprende a observarla.'],
['Un point de repère personnel sur la confiance, l’attention et la gestion de la pression en escalade.','A personal reference point for confidence, attention and managing pressure while climbing.','Una referencia personal sobre la confianza, la atención y la gestión de la presión al escalar.'],
['NOUVELLE AUTO-ÉVALUATION','NEW SELF-ASSESSMENT','NUEVA AUTOEVALUACIÓN'],
['Comment vous vous situez aujourd’hui','Where you are today','Cómo te encuentras hoy'],
['Pour chaque phrase, choisissez une valeur de 1 (pas du tout) à 5 (tout à fait). Répondez selon votre expérience récente, sans chercher la « bonne » réponse.','For each statement, choose a value from 1 (not at all) to 5 (completely). Answer based on your recent experience; there is no “right” answer.','Para cada afirmación, elige un valor de 1 (nada) a 5 (totalmente). Responde según tu experiencia reciente; no hay una respuesta «correcta».'],
['Tout à fait','Completely','Totalmente'],
['Pas du tout','Not at all','Nada'],
['Ajouter des précisions personnelles (facultatif)','Add personal details (optional)','Añadir detalles personales (opcional)'],
['Un point d’appui','A strength to build on','Un punto fuerte'],
['Un aspect à travailler','An area to work on','Un aspecto a trabajar'],
['Contexte / note personnelle','Context / personal note','Contexto / nota personal'],
['Enregistrer mon repère mental','Save my mental check-in','Guardar mi referencia mental'],
['Évaluations précédentes','Previous assessments','Evaluaciones anteriores'],
['Autorisations par compétence','Permissions by skill','Permisos por competencia'],
['Cette fonction nécessite un compte My Progress connecté. Le mode démonstration ne crée ni autorisations ni observations fictives.','This feature requires a signed-in My Progress account. Demo mode does not create permissions or simulated observations.','Esta función requiere una cuenta de My Progress conectada. El modo de demostración no crea permisos ni observaciones ficticias.'],
['Vous autorisez chaque compétence séparément. Une absence d’autorisation signifie aucun accès.','You authorise each skill separately. If permission is not granted, there is no access.','Autorizas cada competencia por separado. Si no concedes permiso, no hay acceso.'],
['Consentement général →','General consent →','Consentimiento general →'],
['Consentement général actif · seules les compétences autorisées et non expirées sont accessibles.','General consent is active · only authorised, unexpired skills can be accessed.','Consentimiento general activo · solo se puede acceder a las competencias autorizadas y no caducadas.'],
['Sans date : autorisation sans expiration automatique. La révocation empêche les prochains accès de l’instructeur, mais ne supprime pas votre historique.','No date: permission does not expire automatically. Revoking it blocks future instructor access but does not delete your history.','Sin fecha: el permiso no caduca automáticamente. Revocarlo impide futuros accesos del instructor, pero no elimina tu historial.'],
['Observations par compétence','Observations by skill','Observaciones por competencia'],
['Aucune observation structurée','No structured observations','No hay observaciones estructuradas'],
['Les observations apparaîtront ici lorsqu’un instructeur aura consigné une tâche autorisée. Votre autoévaluation restera indépendante.','Observations will appear here when an instructor records an authorised task. Your self-assessment remains independent.','Las observaciones aparecerán aquí cuando un instructor registre una tarea autorizada. Tu autoevaluación seguirá siendo independiente.'],
['Observation enregistrée par un instructeur autorisé','Observation recorded by an authorised instructor','Observación registrada por un instructor autorizado'],
['Éléments observés en situation · distincts de votre autoévaluation.','Evidence observed in context · separate from your self-assessment.','Evidencias observadas en contexto · independientes de tu autoevaluación.'],
['Compétences renseignées','Skills assessed','Competencias evaluadas'],
['Compétences techniques.','Technical skills.','Competencias técnicas.'],
['Cartographiez votre expérience par discipline et par contexte, sans confondre autoévaluation, compétence observée et qualification professionnelle.','Map your experience by discipline and context without confusing self-assessment, observed ability and professional qualification.','Representa tu experiencia por disciplina y contexto, sin confundir autoevaluación, competencia observada y cualificación profesional.'],
['Mon niveau actuel par compétence','My current level by skill','Mi nivel actual por competencia'],
['Choisissez le niveau qui décrit le mieux votre expérience actuelle. « Non évalué » signifie que vous ne souhaitez pas encore vous positionner.','Choose the level that best describes your current experience. “Not assessed” means you do not wish to rate yourself yet.','Elige el nivel que mejor describa tu experiencia actual. «Sin evaluar» significa que todavía no deseas posicionarte.'],
['Expérience et contexte','Experience and context','Experiencia y contexto'],
['Points maîtrisés','Skills you feel confident about','Puntos que dominas'],
['Compétences à travailler','Skills to work on','Competencias que quieres trabajar'],
['Gérer l’autorisation →','Manage permission →','Gestionar permiso →'],
['Vos mesures apparaîtront ici','Your measurements will appear here','Tus mediciones aparecerán aquí'],
['Enregistrez plusieurs résultats avec un protocole stable pour visualiser une tendance.','Record several results using a consistent protocol to see a trend.','Registra varios resultados con un protocolo estable para visualizar una tendencia.'],
['Repère subjectif personnel · échelle 1–5 · aucune norme ni interprétation clinique.','Personal subjective indicator · 1–5 scale · no norm or clinical interpretation.','Referencia subjetiva personal · escala 1–5 · sin baremos ni interpretación clínica.'],
['Votre profil mental apparaîtra ici','Your mental profile will appear here','Tu perfil mental aparecerá aquí'],
['Enregistrez plusieurs autoévaluations pour observer vos propres tendances.','Record several self-assessments to observe your own patterns.','Registra varias autoevaluaciones para observar tus propias tendencias.'],
['Aucune compétence renseignée','No skills assessed','No hay competencias evaluadas'],
['La matrice technique et sécurité vous permettra de noter votre expérience par discipline.','The Technical & Safety matrix lets you record your experience by discipline.','La matriz Technical & Safety te permite registrar tu experiencia por disciplina.'],
['Anciennes autoévaluations générales','Previous general self-assessments','Autoevaluaciones generales anteriores'],
['PROGRESSION · HISTORIQUE','PROGRESS · HISTORY','EVOLUCIÓN · HISTORIAL'],
['Mesures physiques','Physical measurements','Mediciones físicas'],
['Repères psychologiques personnels','Personal mental indicators','Referencias psicológicas personales'],
['Compétences techniques','Technical skills','Competencias técnicas'],
['Observations partagées','Shared observations','Observaciones compartidas'],
['VOS DONNÉES','YOUR DATA','TUS DATOS'],
['Le partage, à votre rythme.','Sharing, at your pace.','Compartir, a tu ritmo.'],
['Entraînement · exercices','Training · exercises','Entrenamiento · ejercicios'],
['Planifier une séance','Schedule a session','Planificar una sesión'],
['Confirmer la séance','Confirm session','Confirmar sesión'],
['Le client peut autoriser « Partage du carnet » pour partager son nom et son profil.','The student can enable “Logbook sharing” to share their name and profile.','El alumno puede activar «Compartir el diario» para compartir su nombre y perfil.'],
['Données du compte','Account data','Datos de la cuenta'],
['Partager les résultats de tests','Share test results','Compartir resultados de pruebas'],
['Partager les auto-évaluations','Share self-assessments','Compartir autoevaluaciones'],
['Autoriser les observations du coach','Allow coach observations','Permitir observaciones del coach'],
['Mes données restent privées','My data stays private','Mis datos siguen siendo privados'],
['Gestion de l’appréhension','Managing fear','Gestión del miedo'],
['Gestion de l’effort','Pacing','Gestión del esfuerzo'],
['Échauffement','Warm-up','Calentamiento'],
['Sécurité','Safety','Seguridad'],
['Planification','Planning','Planificación'],
['Lecture des voies','Route reading','Lectura de vías'],
['Gestion des repos','Rest management','Gestión de los reposos'],
['Utilisation des pieds','Footwork','Uso de los pies'],
['Lecture gestuelle','Movement reading','Lectura gestual'],
['Escalade sportive extérieure','Outdoor sport climbing','Escalada deportiva en roca'],
['Voies longues / grandes voies','Multi-pitch routes','Vías largas / grandes vías'],
['Autoprotection / escalade traditionnelle','Trad climbing / placing protection','Escalada clásica / autoprotección'],
['Assurer depuis un relais','Belay from a belay station','Asegurar desde una reunión'],
['Préparer et effectuer une descente en rappel','Prepare and carry out a rappel','Preparar y realizar un rápel'],
['Placer et ajuster les tapis / crash pads','Position and adjust mats / crash pads','Colocar y ajustar las colchonetas / crash pads'],
["Les essais peuvent ensuite être rattachés au projet dans le carnet.","You can link attempts to this project in your logbook later.","Después podrás vincular los intentos a este proyecto en tu diario."],
["Aucune observation enregistrée pour les compétences actuellement autorisées.","No observations have been recorded for the skills currently authorised.","No hay observaciones registradas para las competencias autorizadas actualmente."],
["Fin prévue :","End time:","Hora de finalización:"],
["Référence :","Reference:","Referencia:"],
["Le client peut autoriser « Partage du carnet » pour partager son nom et son profil.","The student can enable “Logbook sharing” to share their name and profile.","El alumno puede activar «Compartir el diario» para compartir su nombre y perfil."],
["L’élève n’a pas activé le partage de son carnet. Ses données personnelles restent masquées. Vous pouvez toutefois planifier les rendez-vous liés à la relation de coaching approuvée.","The student has not enabled logbook sharing. Their personal data remains hidden. You can still schedule appointments linked to the approved coaching relationship.","El alumno no ha activado el uso compartido de su diario. Sus datos personales siguen ocultos. Aun así, puedes planificar las sesiones vinculadas a la relación de coaching aprobada."],
["Huit repères pour suivre la force des doigts, le haut du corps, les jambes, le tronc et la mobilité. Les résultats restent individuels et dépendants du protocole.","Eight indicators to track finger strength, upper body, legs, core and mobility. Results remain individual and protocol-dependent.","Ocho indicadores para seguir la fuerza de los dedos, el tren superior, las piernas, el tronco y la movilidad. Los resultados son individuales y dependen del protocolo."],
["PROPOSITION VH","VH PROPOSAL","PROPUESTA VH"],
["ÉTAT DES CONNAISSANCES","STATE OF THE EVIDENCE","ESTADO DE LA EVIDENCIA"],
["Transfert à la performance en escalade non établi.","Transfer to climbing performance has not been established.","No se ha establecido la transferencia al rendimiento en escalada."],
["Les résultats dépendent de la discipline, du niveau et du protocole; aucune conclusion individuelle ne peut être tirée d’une seule mesure.","Results depend on the discipline, ability level and protocol; no individual conclusion can be drawn from a single measurement.","Los resultados dependen de la disciplina, el nivel y el protocolo; no se puede extraer una conclusión individual a partir de una sola medición."],
["Revue systématique MIFS · 2025 ↗","MIFS systematic review · 2025 ↗","Revisión sistemática MIFS · 2025 ↗"],
["NOUVEAU REPÈRE ·","NEW INDICATOR ·","NUEVA REFERENCIA ·"],
["Ajouter un commentaire ou une précision (facultatif)","Add a comment or further detail (optional)","Añadir un comentario o una aclaración (opcional)"],
["Enregistrement privé dans votre compte, protégé par les règles RLS.","Saved privately in your account and protected by RLS policies.","Se guarda de forma privada en tu cuenta y está protegido por las políticas RLS."],
["Pour comparer deux mesures, conservez la même variante, la même configuration et le même matériel.","To compare two measurements, keep the same variation, setup and equipment.","Para comparar dos mediciones, mantén la misma variante, configuración y material."],
["Auto-évaluation personnelle sur 5 · outil de réflexion VH non validé psychométriquement · dernière saisie :","Personal self-assessment on a 1–5 scale · VH reflection tool, not psychometrically validated · last recorded:","Autoevaluación personal de 1 a 5 · herramienta de reflexión VH sin validación psicométrica · último registro:"],
["Le consentement général « Autoriser les observations du professeur » est désactivé. Vos choix individuels sont conservés, mais aucun instructeur ne peut les consulter ni ajouter une observation.","General consent for “Allow coach observations” is disabled. Your individual choices are retained, but no instructor can view them or add an observation.","El consentimiento general «Permitir observaciones del instructor» está desactivado. Tus elecciones individuales se conservan, pero ningún instructor puede consultarlas ni añadir observaciones."],
["AUTOÉVALUATION TECHNIQUE","TECHNICAL SELF-ASSESSMENT","AUTOEVALUACIÓN TÉCNICA"],
["Ajouter mon expérience et des notes (facultatif)","Add my experience and notes (optional)","Añadir mi experiencia y notas (opcional)"],
["Cette série regroupe uniquement les entrées dont le côté, l’unité, le protocole, les conditions et le matériel consignés sont identiques. Vérifiez que la configuration réelle l’est aussi.","This series includes only entries with the same recorded side, unit, protocol, conditions and equipment. Check that the actual setup is also identical.","Esta serie agrupa únicamente registros con el mismo lado, unidad, protocolo, condiciones y material. Comprueba también que la configuración real sea idéntica."],
["DERNIÈRE AUTOÉVALUATION ·","LATEST SELF-ASSESSMENT ·","ÚLTIMA AUTOEVALUACIÓN ·"],
["compétences renseignées · niveaux déclarés, non validés","skills recorded · self-reported levels, not verified","competencias registradas · niveles declarados, no verificados"],
["Anciennes autoévaluations générales (","Previous general self-assessments (","Autoevaluaciones generales anteriores ("],
["Les séries sont séparées par protocole et par type d’évaluation. Une progression personnelle n’est pas une norme de performance.","Series are separated by protocol and assessment type. Personal progress is not a performance standard.","Las series se separan por protocolo y tipo de evaluación. La evolución personal no es un baremo de rendimiento."],
["compétences renseignées dans la dernière autoévaluation","skills recorded in the latest self-assessment","competencias registradas en la última autoevaluación"],
["Repère subjectif personnel · échelle 1–5 · aucune norme ni interprétation clinique.","Personal subjective indicator · 1–5 scale · no norm or clinical interpretation.","Referencia subjetiva personal · escala 1–5 · sin baremos ni interpretación clínica."],
["Votre profil mental apparaîtra ici","Your mental profile will appear here","Tu perfil mental aparecerá aquí"],
["Enregistrez plusieurs autoévaluations pour observer vos propres tendances.","Record several self-assessments to observe your own patterns.","Registra varias autoevaluaciones para observar tus propias tendencias."],
["Aucune compétence renseignée","No skills assessed","No hay competencias evaluadas"],
["La matrice technique et sécurité vous permettra de noter votre expérience par discipline.","The Technical & Safety matrix lets you record your experience by discipline.","La matriz Technical & Safety te permite registrar tu experiencia por disciplina."],
["Anciennes autoévaluations générales","Previous general self-assessments","Autoevaluaciones generales anteriores"],
["Nouveau projet","New project","Nuevo proyecto"],
["Modifier un projet","Edit project","Editar proyecto"],
["Les essais peuvent ensuite être rattachés au projet dans le carnet.","You can link attempts to this project in your logbook later.","Después podrás vincular los intentos a este proyecto en tu diario."],
["Deux résultats avec le même protocole, le même côté et le même matériel seront nécessaires pour afficher une courbe.","Two results using the same protocol, side and equipment are required to display a chart.","Se necesitan dos resultados con el mismo protocolo, lado y material para mostrar una gráfica."],
["Pour afficher la courbe MIFS relative, il faut au moins deux mesures comparables avec le poids corporel renseigné.","To display the relative MIFS chart, at least two comparable measurements with body weight recorded are required.","Para mostrar la gráfica MIFS relativa, se necesitan al menos dos mediciones comparables con el peso corporal registrado."],
["ÉVOLUTION · SÉRIE COMPARABLE","PROGRESS · COMPARABLE SERIES","EVOLUCIÓN · SERIE COMPARABLE"],
["AJOUT RAPIDE · ÉVALUATION PHYSIQUE","QUICK ADD · PHYSICAL ASSESSMENT","REGISTRO RÁPIDO · EVALUACIÓN FÍSICA"],
["Précision ou remarque (facultatif)","Additional detail or note (optional)","Detalle o comentario (opcional)"],
["PHYSICAL · MESURES PARTAGÉES","PHYSICAL · SHARED MEASUREMENTS","PHYSICAL · MEDICIONES COMPARTIDAS"],
["2 · Réalisé avec supervision","2 · Performs with supervision","2 · Realiza con supervisión"],
["4 · Adaptation à des situations complexes","4 · Adapts to complex situations","4 · Se adapta a situaciones complejas"],
["Les données ci-dessous sont affichées selon les consentements dédiés et les policies RLS. Retirer « Partage du carnet » ne remplace pas ces permissions d’entraînement.","The data below is displayed according to the dedicated consents and RLS policies. Revoking “Logbook sharing” does not replace these training permissions.","Los datos siguientes se muestran según los consentimientos específicos y las políticas RLS. Revocar «Compartir el diario» no sustituye estos permisos de entrenamiento."],
["Observations pédagogiques générales","General coaching observations","Observaciones formativas generales"],
["Technical & Safety · compétences autorisées","Technical & Safety · authorised skills","Technical & Safety · competencias autorizadas"],
["Lieu et informations complémentaires (facultatifs)","Location and additional information (optional)","Lugar e información adicional (opcional)"],
["Autorisés ci-dessus","Authorised above","Autorizados arriba"],
["Blocs d’entraînement","Training blocks","Bloques de entrenamiento"],
["Pas encore de séance partagée.","No sessions have been shared yet.","Todavía no hay sesiones compartidas."],
["séries · répétitions","sets · repetitions","series · repeticiones"],
["Séances planifiées","Scheduled sessions","Sesiones planificadas"],
["Documents mis à jour","Updated documents","Documentos actualizados"],
["Veuillez consulter et accepter les documents requis pour continuer à utiliser votre espace.","Please review and accept the required documents to continue using your space.","Consulta y acepta los documentos obligatorios para seguir utilizando tu espacio."],
["J’accepte les versions indiquées ci-dessus.","I accept the versions listed above.","Acepto las versiones indicadas arriba."],
["Vérification requise","Review required","Verificación necesaria"],
["Voir l’évolution →","View progress →","Ver evolución →"],
["DONNÉES DU COMPTE","ACCOUNT DATA","DATOS DE LA CUENTA"],
["Langue","Language","Idioma"],
["Français","French","Francés"],
["English","English","Inglés"],
["Español","Spanish","Español"],
["Se déconnecter","Log out","Cerrar sesión"],
["La révocation bloque les accès suivants via RLS. Elle ne supprime pas les données déjà enregistrées.","Revocation blocks subsequent access through RLS. It does not delete data already recorded.","La revocación bloquea los accesos posteriores mediante RLS. No elimina los datos ya registrados."],
["Lieu à préciser","Location to be specified","Lugar por especificar"],
["Nom non renseigné","Name not provided","Nombre no indicado"],
["FICHE DE SUIVI","COACHING RECORD","FICHA DE SEGUIMIENTO"],
["REGARD DE L’INSTRUCTEUR","COACH’S OBSERVATIONS","OBSERVACIONES DEL INSTRUCTOR"],
['Accueil','Home','Inicio'],
['Sorties','Sessions','Salidas'],
['Carte','Map','Mapa'],
['Cartographie générale','General map','Cartografía general'],
['CARTOGRAPHIE GÉNÉRALE · BASE COMMUNE · VERTICAL HORIZONS','GENERAL MAP · SHARED DATABASE · VERTICAL HORIZONS','CARTOGRAFÍA GENERAL · BASE COMÚN · VERTICAL HORIZONS'],
['Base de données commune','Shared database','Base de datos común'],
['Cette carte est personnelle : elle affiche les points GPS enregistrés dans vos sorties, pas la base communautaire.','This is your personal map: it shows GPS points saved in your outings, not the community database.','Esta es tu cartografía personal: muestra los puntos GPS guardados en tus salidas, no la base comunitaria.'],
['Les ascensions importées dans My Progress restent dans votre Carnet d’escalade. Elles ne sont pas placées sur cette carte, car l’export 8a.nu ne fournit pas de coordonnées GPS pour chaque voie.','Ascents imported into My Progress remain in your climbing logbook. They are not plotted on this map because the 8a.nu export does not provide GPS coordinates for each route.','Las ascensiones importadas en My Progress siguen en tu Carnet de escalada. No aparecen en este mapa porque la exportación de 8a.nu no incluye coordenadas GPS para cada vía.'],
['Ouvrir mon Carnet de escalade','Open my climbing logbook','Abrir mi Carnet de escalada'],
['Votre carte personnelle rassemble les points GPS enregistrés dans chaque sortie.','Your personal map brings together the GPS points saved in each outing.','Tu mapa personal reúne los puntos GPS que guardas en cada salida.'],
['Rencontres','Meetups','Quedadas'],
['Guide','Guide','Guía'],
['Notifications','Notifications','Avisos'],
['Profil','Profile','Perfil'],
['Votre espace','Your space','Tu espacio'],
['Fermer la session','Sign out','Cerrar sesión'],
['Actualiser','Refresh','Actualizar'],
['Guide d’escalade','Climbing guide','Guía de escalada'],
['Catalogue ouvert','Open catalogue','Catálogo abierto'],
['Zone, secteur ou école','Area, sector or crag','Zona, sector o escuela'],
['Rechercher','Search','Buscar'],
['Rechercher une zone dans le catalogue.','Search for an area in the catalogue.','Busca una zona para consultar el catálogo.'],
['Mes zones, mes secteurs, mes voies','My areas, sectors and routes','Mis zonas, mis sectores, mis vías'],
['Carnet personnel & communautaire','Personal and community logbook','Diario personal y comunitario'],
['Créez vos propres fiches, ajoutez les détails utiles et choisissez ce que vous partagez avec les membres de la beta.','Create your own entries, add useful details and choose what you share with beta members.','Crea tus propias fichas, añade detalles útiles y elige qué compartes con los miembros de la beta.'],
['Créer une zone','Create an area','Crear una zona'],
['Mes zones hors connexion','My offline areas','Mis zonas sin conexión'],
['Appareil uniquement','This device only','Solo local'],
['Mon carnet d’ascensions','My climbing logbook','Mi carnet de escalada'],
['Retrouvez vos essais et vos réalisations, et suivez les entrées partagées par vos amis sur les voies de la communauté.','Review your attempts and sends, and follow entries shared by friends on community routes.','Consulta tus intentos y encadenamientos y sigue las entradas compartidas por tus amigos en las vías de la comunidad.'],
['Mes zones apparaîtront ici après leur création.','Your areas will appear here once created.','Tus zonas aparecerán aquí cuando las crees.'],
['Aucune zone renseignée. Créez votre première zone, ajoutez un secteur, puis enregistrez vos voies.','No areas yet. Create your first area, add a sector, then record your routes.','Todavía no hay zonas. Crea tu primera zona, añade un sector y registra tus vías.'],
['Communauté beta','Beta community','Comunidad beta'],
['Privée','Private','Privada'],
['Privé','Private','Privado'],
['Partagée','Shared','Compartida'],
['Ajouter un secteur','Add a sector','Añadir un sector'],
['Ajouter une voie','Add a route','Añadir una vía'],
['Modifier la zone','Edit area','Modificar la zona'],
['Modifier','Edit','Editar'],
['Carnet / ascension','Logbook / ascent','Carnet / ascensión'],
['Ouvrir la carte','Open map','Abrir mapa'],
['En bon état','Good condition','Buen estado'],
['À contrôler','Needs checking','Necesita revisión'],
['Dégradée','Damaged','Deteriorada'],
['Fermée','Closed','Cerrada'],
['Non renseigné','Not provided','Sin indicar'],
['Aucune ascension enregistrée.','No ascents logged yet.','Todavía no hay ascensiones registradas.'],
['Votre carnet personnel apparaîtra ici après votre première saisie.','Your personal logbook will appear here after your first entry.','Tu diario personal aparecerá aquí después de tu primer registro.'],
['Progression partagée et carnet personnel','Shared progress and personal logbook','Progresión compartida y diario personal'],
['Membre beta','Beta member','Miembro de la beta'],
['Enregistrer dans mon carnet','Save to my logbook','Guardar en mi carnet'],
['Modifier ma sortie','Edit my ascent','Modificar mi ascensión'],
['Ajouter à mon carnet','Add to my logbook','Añadir a mi carnet'],
['Essais','Attempts','Intentos'],
['Notes','Notes','Notas'],
['Créer une zone','Create an area','Crear una zona'],
['Nom de la zone / école *','Area / crag name *','Nombre de la zona / escuela *'],
['Région','Region','Región'],
['Pays','Country','País'],
['Description / accès','Description / approach','Descripción / acceso'],
['Latitude (facultatif)','Latitude (optional)','Latitud (opcional)'],
['Longitude (facultatif)','Longitude (optional)','Longitud (opcional)'],
['Visibilité','Visibility','Visibilidad'],
['Privée · seulement moi','Private · only me','Privada · solo yo'],
['Partager avec la communauté beta','Share with the beta community','Compartir con la comunidad beta'],
['Le partage concerne les membres connectés de la beta, pas le site public.','Sharing is limited to signed-in beta members, not the public website.','El contenido compartido solo lo ven miembros conectados de la beta, no es público en la web.'],
['Annuler','Cancel','Cancelar'],
['Enregistrer la zone','Save area','Guardar zona'],
['Le nom de la zone est obligatoire.','An area name is required.','El nombre de la zona es obligatorio.'],
['Secteur *','Sector *','Sector *'],
['Enregistrer le secteur','Save sector','Guardar sector'],
['Le nom du secteur est obligatoire.','A sector name is required.','El nombre del sector es obligatorio.'],
['Nom de la voie *','Route name *','Nombre de la vía *'],
['Cotation','Grade','Grado'],
['Discipline','Discipline','Disciplina'],
['Sportive','Sport','Deportiva'],
['Bloc','Bouldering','Bloque'],
['Grande voie','Multi-pitch','Vía larga'],
['Longueur (m)','Length (m)','Longitud (m)'],
['Nombre de points / ancrages','Number of bolts','Número de seguros / anclajes'],
['Type de relais / réunion','Anchor / belay station type','Tipo de reunión'],
['État actuel','Current condition','Estado actual'],
['Commentaire','Comment','Comentario'],
['Équipement, accès, remarques utiles…','Equipment, approach and useful notes…','Equipamiento, acceso, observaciones útiles…'],
['Enregistrer la voie','Save route','Guardar vía'],
['Le nom de la voie est obligatoire.','A route name is required.','El nombre de la vía es obligatorio.'],
['Voie :','Route:','Vía:'],
['Enregistrement personnel. Les données restent privées par défaut.','Personal record. Entries are private by default.','Registro personal. Los datos son privados por defecto.'],
['Date','Date','Fecha'],
['Résultat','Outcome','Resultado'],
['Tentée','Attempted','Intentada'],
['Projet','Project','Proyecto'],
['Enchaînée','Sent','Encadenada'],
['Répétée','Repeated','Repetida'],
['De premier','Lead','De primero'],
['En moulinette','Top-rope','En top-rope'],
['À vue','On-sight','A vista'],
['Après travail','Redpoint','Tras trabajarla'],
['Autre','Other','Otro'],
['Enregistrer dans mon carnet','Save to my logbook','Guardar en mi carnet'],
['Entrée supprimée.','Entry deleted.','Entrada eliminada.'],
['Impossible d’enregistrer cette fiche.','Could not save this entry.','No se pudo guardar esta ficha.'],
['Impossible de charger le carnet communautaire.','Could not load the community logbook.','No se pudo cargar el carnet comunitario.'],
['Chargement de votre carnet…','Loading your logbook…','Cargando tu carnet…'],
['Chargement de votre entraînement…','Loading your training…','Cargando tu entrenamiento…'],
['Carnet et progression','Logbook and progress','Diario y progresión'],
['La zone','Area','La zona'],
['Votre entraînement ne s’arrête pas à la salle.','Your training does not stop at the gym.','Tu entrenamiento no termina cuando sales de la sala.'],
['Beta privée','Private beta','Beta privada'],
['Enregistrer','Save','Guardar'],
['Zone hors connexion','Offline area','Zona sin conexión'],
['Voies','Routes','Vías'],
['Secteurs','Sectors','Sectores'],
['Rechercher des écoles, secteurs et voies dans le catalogue OpenBeta.','Search for crags, sectors and routes in the OpenBeta catalogue.','Busca escuelas, sectores y vías del catálogo comunitario OpenBeta.'],
['Les voies du catalogue proviennent d’OpenBeta. Leur disponibilité et leur précision dépendent des contributions de la communauté. Les photos ne sont pas importées.','Catalogue routes come from OpenBeta. Availability and accuracy depend on community contributions. Photos are not imported.','Los datos de vías proceden de OpenBeta; la disponibilidad y precisión dependen de las contribuciones de la comunidad. Las fotos no se importan.'],
['Créer une zone','Create an area','Crear una zona'],
['Recherche dans le catalogue ouvert…','Searching the open catalogue…','Consultando el catálogo abierto…'],
['Aucun résultat OpenBeta pour cette recherche. Vous pouvez tout de même créer votre zone et vos secteurs ci-dessous.','No OpenBeta results for this search. You can still create your area and sectors below.','No se han encontrado zonas. Prueba con otro nombre.'],
['Le catalogue OpenBeta est momentanément indisponible. Vos zones et fiches communautaires restent accessibles ci-dessous.','The OpenBeta catalogue is temporarily unavailable. Your areas and community entries remain available below.','El catálogo OpenBeta no está disponible temporalmente. Tus zonas y fichas comunitarias siguen disponibles.'],
['Ajouter une ascension','Add an ascent','Añadir una ascensión'],
['Voie OpenBeta','OpenBeta route','Vía OpenBeta'],
['Aucune ascension enregistrée.','No ascents logged yet.','Todavía no hay ascensiones registradas.'],
['Secteur','Sector','Sector'],
['Voie','Route','Vía'],
['Zone','Area','Zona'],
['Vous','You','Tú'],
['Membre beta','Beta member','Miembro de la beta'],
['CARNET PERSONNEL & COMMUNAUTAIRE','PERSONAL & COMMUNITY LOGBOOK','CARNET PERSONAL Y COMUNITARIO'],
['CATALOGUE OUVERT','OPEN CATALOGUE','CATÁLOGO ABIERTO'],
['Accès sur invitation','Invitation only','Acceso por invitación'],
['La montagne se savoure encore mieux en bonne compagnie.','The mountains are better enjoyed with good company.','La montaña se disfruta mejor en buena compañía.'],
['Se connecter','Log in','Iniciar sesión'],
['Créer un compte','Create an account','Crear una cuenta'],
['Retour à My Progress','Back to My Progress','Volver a My Progress'],
['Le carnet et les coordonnées GPS restent privés par défaut.','The logbook and GPS coordinates are private by default.','El diario y la ubicación GPS son privados por defecto.'],
['Voir une démo avec des données fictives','View a demo with sample data','Ver una demo con datos ficticios'],
['GESTION DE LA BETA','BETA MANAGEMENT','GESTIÓN DE LA BETA'],
['Invitez vos partenaires','Invite your climbing partners','Invita a tus compañeros'],
['Chaque invitation est liée à une adresse e-mail, utilisable une seule fois et valable 14 jours.','Each invitation is linked to an email address, can be used once and expires after 14 days.','Cada invitación está ligada a un email, se puede usar una vez y caduca en 14 días.'],
['E-mail de l’invité','Guest email','Email del invitado'],
['Créer une invitation','Create invitation','Crear invitación'],
['Le rocher vous attend','The rock is waiting','La roca te espera'],
['Plus de rocher.','More rock.','Más roca.'],
['Plus d’histoires.','More stories.','Más historias.'],
['Reliez votre entraînement à chaque sortie : enregistrez vos voies, mémorisez les lieux et trouvez des partenaires pour votre prochaine journée.','Connect your training to every outing: log routes, save places and find partners for your next climbing day.','Conecta tu entrenamiento con cada salida: registra vías, guarda lugares y encuentra compañeros para tu próxima jornada.'],
['Enregistrer une sortie ↗','Log an outing ↗','Registrar una salida ↗'],
['Dernières sorties','Latest outings','Últimas salidas'],
['Votre historique, au plus près du rocher.','Your history, close to the rock.','Tu historial, a pie de roca.'],
['Tout voir','View all','Ver todas'],
['Votre prochaine aventure commence ici.','Your next adventure starts here.','Tu próxima aventura empieza aquí.'],
['Prochaines sorties entre membres','Upcoming meetups','Próximas quedadas'],
['Trouvez des grimpeurs qui partagent vos projets.','Find climbers with plans like yours.','Encuentra gente con tus mismos planes.'],
['Explorer','Explore','Explorar'],
['Aucune sortie collective ouverte pour le moment.','No open meetups yet.','Todavía no hay quedadas abiertas.'],
['VOTRE ESPACE','YOUR SPACE','TU ESPACIO'],
['La carte de vos souvenirs','Your map of memories','El mapa de tus recuerdos'],
['Parkings, accès, secteurs et voies sont associés à chaque journée.','Parking areas, approaches, sectors and routes are linked to each outing.','Parking, accesos, sectores y vías quedan ligados a cada jornada.'],
['Ouvrir ma carte','Open my map','Abrir mi mapa'],
['CARNET OUTDOOR','OUTDOOR LOGBOOK','DIARIO OUTDOOR'],
['Mes sorties','My outings','Mis salidas'],
['Conservez le contexte, les lieux, les voies et les souvenirs de chaque journée.','Keep the context, places, routes and memories from every outing.','Guarda el contexto, los lugares, las vías y los recuerdos de cada jornada.'],
['＋ Nouvelle sortie','＋ New outing','＋ Nueva salida'],
['Vous n’avez pas encore enregistré de sortie.','You have not logged an outing yet.','Aún no has guardado ninguna salida.'],
['UN MÊME LIEU','ONE PLACE','UN MISMO LUGAR'],
['Du parking à la dernière voie.','From the parking area to the last route.','Del parking a la última vía.'],
['Chaque sortie peut contenir plusieurs points GPS. La carte générale rassemble les lieux que vous avez visités.','Each outing can contain several GPS points. The overview map brings together the places you have visited.','Cada salida puede guardar varios puntos GPS. El mapa general reúne los lugares que has visitado.'],
['GÉOGRAPHIE PERSONNELLE','PERSONAL GEOGRAPHY','GEOGRAFÍA PERSONAL'],
['Ma carte','My map','Mi mapa'],
['Vos parkings, accès et secteurs. Les points partagés ne s’affichent qu’avec autorisation.','Your parking areas, approaches and sectors. Shared points appear only with permission.','Tus parkings, accesos y sectores. Los puntos compartidos aparecen solo con permiso.'],
['Chaque repère ouvre la sortie correspondante et la navigation.','Each marker opens the related outing and navigation.','Cada marcador abre su salida y navegación.'],
['GPS privé par défaut','GPS private by default','GPS privado por defecto'],
['Itinéraire','Directions','Cómo llegar'],
['Voir la sortie','View outing','Ver salida'],
['Vos prochains lieux apparaîtront ici.','Your next places will appear here.','Tus próximos lugares aparecerán aquí.'],
['Aucun projet ne correspond aux filtres.','No plans match these filters.','No hay propuestas que coincidan con los filtros.'],
['TROUVEZ VOTRE CORDÉE','FIND YOUR CLIMBING PARTNER','ENCUENTRA TU CORDADA'],
['Sorties entre membres','Community meetups','Quedadas'],
['Des projets concrets, avec une date, un lieu, un niveau et des attentes claires.','Real plans with a date, location, grade and clear expectations.','Planes reales, con fecha, zona, grado y expectativas claras.'],
['＋ Proposer une sortie','＋ Create a meetup','＋ Proponer salida'],
['Lieu','Location','Lugar'],
['Date','Date','Fecha'],
['Type','Type','Tipo'],
['Tous les types','All types','Todos los tipos'],
['Escalade sportive','Sport climbing','Escalada deportiva'],
['Bloc','Bouldering','Bloque'],
['Traditionnelle','Trad climbing','Tradicional'],
['Grande voie','Multi-pitch','Vía larga'],
['Salle','Indoor','Rocódromo'],
['Aucune sortie proposée. Soyez le premier à en créer une.','No meetups yet. Be the first to create one.','Todavía no hay propuestas. Publica la primera.'],
['COMPATIBILITÉ','COMPATIBILITY','COMPATIBILIDAD'],
['Se retrouver, ce n’est pas seulement avoir le même niveau.','Finding a partner is about more than climbing the same grade.','Coincidir no es solo tener el mismo grado.'],
['Tenez compte de la discipline, de l’horaire, des objectifs et de l’expérience réelle de chacun.','Consider discipline, schedule, goals and each person’s real experience.','Ten en cuenta disciplina, horario, objetivos y experiencia real de cada persona.'],
['Lieu et déplacement','Location and travel','Zona y desplazamiento'],
['Date et horaires','Date and schedule','Fecha y horario'],
['Soleil / ombre','Sun / shade','Sol / sombra'],
['Niveaux','Grades','Grados'],
['Premier / second','Lead / follow','Primero / segundo'],
['Assurage','Belaying','Aseguramiento'],
['QUI ÊTES-VOUS SUR LE ROCHER ?','WHO ARE YOU ON THE ROCK?','QUIÉN ERES EN LA ROCA'],
['Mon profil','My profile','Mi perfil'],
['Présentez votre pratique pour aider les autres à trouver le bon partenaire.','Describe your climbing so others can find the right partner.','Describe tu práctica para que otros escaladores sepan qué tipo de cordada buscas.'],
['Nom affiché','Display name','Nombre visible'],
['Secteur habituel','Home area','Zona habitual'],
['Années de pratique','Years of experience','Años de práctica'],
['Niveau maximum en tête','Maximum lead grade','Grado máximo de primero'],
['Niveau maximum en moulinette','Maximum top-rope grade','Grado máximo de segundo / top-rope'],
['Formations et qualifications déclarées','Declared training and qualifications','Formación / titulaciones declaradas'],
['Expérience de l’assurage','Belaying experience','Experiencia de aseguramiento'],
['À propos de moi','About me','Sobre mí'],
['Ma pratique','My climbing','Mi práctica'],
['Je grimpe en salle','I climb indoors','Escalo en sala'],
['Je grimpe en extérieur','I climb outdoors','Escalo en exterior'],
['Je grimpe en tête','I lead climb','Escalo de primero'],
['Je grimpe en second','I follow / second','Escalo de segundo'],
['J’assure en moulinette / en second','I belay top-rope / a second','Aseguro en top-rope / segundo'],
['J’assure un grimpeur en tête','I belay a lead climber','Aseguro a un primero'],
['J’ai reçu une formation à l’assurage dynamique','I have received training in dynamic belaying','He recibido formación sobre aseguramiento dinámico'],
['Afficher mon profil aux autres membres','Show my profile to other members','Mostrar mi perfil a otros miembros'],
['Enregistrer mon profil','Save my profile','Guardar mi perfil'],
['Orientation / ensoleillement','Aspect / sunlight','Orientación / luz'],
['Humide','Damp','Húmeda'],
['◎ Utiliser ma position','◎ Use my location','◎ Usar mi ubicación'],
['＋ Ajouter un point','＋ Add a point','＋ Añadir punto'],
['Voies enregistrées','Logged routes','Vías registradas'],
['Aucune voie enregistrée pour le moment.','No routes logged yet.','Todavía no hay vías registradas.'],
['Nom de la voie','Route name','Nombre de la vía'],
['Enregistrer la voie','Save route','Guardar vía'],
['Associer à une voie','Link to a route','Vincular a una vía'],
['Ne pas associer à une voie précise','Not linked to a specific route','Sin asociar a una vía concreta'],
['Photographie','Photo','Fotografía'],
['Description','Description','Descripción'],
['Partager cette image si la sortie est partagée','Share this image if the outing is shared','Compartir esta imagen si la salida está compartida'],
['Seul le propriétaire peut ajouter des images à cette sortie.','Only the owner can add images to this outing.','Solo el propietario puede añadir imágenes a esta salida.'],
['Titre','Title','Título'],
['Orientation','Aspect','Orientación'],
['Niveau minimum','Minimum grade','Grado mínimo'],
['Niveau maximum','Maximum grade','Grado máximo'],
['Technique','Technique','Técnica'],
['Participants (vous compris)','Participants (including you)','Participantes (incluido tú)'],
['Invitation créée · 14 jours','Invitation created · 14 days','Invitación creada · 14 días'],
['Copier le lien','Copy link','Copiar enlace'],
['Seuls les membres ajoutés à une conversation peuvent y participer.','Only members added to a conversation can participate.','Solo participan los miembros añadidos a cada conversación.'],
['Démarrer une conversation','Start a conversation','Iniciar una conversación'],
['Gardez un échange respectueux. Ne partagez jamais une localisation privée sans autorisation.','Keep conversations respectful. Never share private locations without permission.','Mantén la conversación respetuosa. No compartas ubicaciones privadas sin permiso.'],
['Soyez le premier à envoyer un message.','Be the first to say hello.','Sé el primero en saludar.'],
['Tout marquer comme lu','Mark all as read','Marcar todas como leídas'],
['Lue','Read','Leída'],
['Vous n’avez aucune notification pour le moment.','You have no notifications yet.','Todavía no tienes avisos.'],
['CENTRE D’ACTIVITÉ','ACTIVITY CENTRE','CENTRO DE ACTIVIDAD'],
['Messages, sorties et activité de votre communauté.','Messages, meetups and activity from your community.','Mensajes, quedadas y actividad de tu comunidad.'],
['NOTIFICATIONS PUSH','PUSH NOTIFICATIONS','NOTIFICACIONES PUSH'],
['Recevez des notifications même lorsque l’application est fermée.','Receive notifications even when the app is closed.','Recibe avisos aunque no tengas la app abierta.'],
['Activer les notifications','Enable notifications','Activar notificaciones'],
['Désactiver sur cet appareil','Disable on this device','Desactivar en este dispositivo'],
['VERTICAL HORIZONS · HORS CONNEXION','VERTICAL HORIZONS · OFFLINE','VERTICAL HORIZONS · SIN CONEXIÓN'],
['Mode hors connexion','Offline mode','Modo offline'],
['Vos zones enregistrées','Your saved areas','Tus zonas guardadas'],
['Vous pouvez consulter les zones et les voies téléchargées sur cet appareil. Les données personnelles et le chat nécessitent une connexion.','You can view areas and routes downloaded on this device. Personal data and chat require an internet connection.','Puedes consultar las zonas y vías descargadas en este dispositivo. Los datos personales y el chat necesitan conexión.'],
['Ouvrir la carte','Open map','Abrir mapa'],
['Aucune zone enregistrée. Connectez-vous pour enregistrer une zone depuis le Guide.','No areas saved yet. Connect and save an area from the Guide.','No hay zonas guardadas todavía. Conéctate y guarda una zona desde la Guía.'],
['Aperçu','Preview','Vista de ejemplo'],
['Quitter la démo','Exit demo','Salir de la demo'],
['Entrer dans la beta','Enter the beta','Entrar en la beta'],
['Journal de démonstration','Sample logbook','Diario de ejemplo'],
['Sortie partagée avec les amis','Shared with friends','Compartida con amigos'],
['Sorties de démonstration','Sample meetups','Quedadas de ejemplo'],
['2 places disponibles','2 places available','2 plazas libres'],
['Impossible de démarrer la beta','Could not start the beta','No se pudo iniciar la beta'],
['Ouvrir My Progress','Open My Progress','Abrir My Progress'],
['Parking','Parking','Parking'],
['Accès','Approach','Acceso'],
['Secteur','Sector','Sector'],
['Autre','Other','Otro'],
['Nom du point','Point name','Nombre del punto'],
['Latitude','Latitude','Latitud'],
['Longitude','Longitude','Longitud'],
['Utiliser ma position','Use my location','Usar mi ubicación'],
['Partager ce point avec la beta','Share this point with the beta','Compartir este punto con la beta'],
['Ajouter un point','Add point','Añadir punto'],
['Retirer','Remove','Quitar'],
['Annuler','Cancel','Cancelar'],
['Enregistrer la sortie','Save outing','Guardar salida'],
['Résultat','Outcome','Resultado'],
['Tentée','Attempted','Intentada'],
['Enchaînée','Sent','Encadenada'],
['Projet','Project','Proyecto'],
['Répétée','Repeated','Repetida'],
['Style','Style','Estilo'],
['De premier','Lead','De primero'],
['En second / moulinette','Follow / top-rope','De segundo / top-rope'],
['À vue','On-sight','A vista'],
['Flash','Flash','Flash'],
['Après travail','Redpoint','Tras trabajarla'],
['Essais','Attempts','Intentos'],
['Cette sortie appartient à un autre membre. Le journal partagé est en lecture seule.','This outing belongs to another member. The shared logbook is read-only.','Esta salida pertenece a otro miembro. El diario compartido es de solo lectura.'],
['Carte de la journée','Day map','Mapa de la jornada'],
['Aucun point GPS enregistré.','No GPS points saved.','No hay puntos GPS guardados.'],
['Photos et croquis','Photos and topos','Fotos y croquis'],
['Photo ou croquis','Photo or topo','Foto o croquis'],
['Type d’image','Image type','Tipo de imagen'],
['Topo personnel / croquis','Personal topo / sketch','Croquis / topo propio'],
['Téléverser une image','Upload image','Subir imagen'],
["Le guide et le carnet utilisent le même compte My Progress. Si vous n’avez pas encore de compte, créez-le et confirmez votre adresse e-mail ; ouvrez ensuite à nouveau votre invitation personnelle.","The guide and logbook use the same My Progress account. If you do not have an account yet, create one and confirm your email, then reopen your personal invitation.","La guía y el carnet utilizan la misma cuenta de My Progress. Si aún no tienes cuenta, créala y confirma tu correo; después vuelve a abrir la invitación personal."],
["Entraînement et tests","Training and tests","Entrenamiento y tests"],
["Entraînements enregistrés","Logged training sessions","Entrenamientos registrados"],
["Années d’expérience","Years of experience","Años de experiencia"],
["Vous n’avez pas encore de conversations. Vous pouvez démarrer une conversation avec un membre qui a rendu son profil visible ou rejoindre une sortie.","You do not have any conversations yet. You can start one with a member whose profile is visible or join a meetup.","Aún no tienes conversaciones. Puedes iniciar una conversación con un miembro que haya hecho visible su perfil o apuntarte a una quedada."],
["Recherchez des écoles, secteurs et voies dans le catalogue OpenBeta.","Search for crags, sectors and routes in the OpenBeta catalogue.","Busca escuelas, sectores y vías en el catálogo OpenBeta."],
["Données CC0 · OpenBeta","CC0 data · OpenBeta","Datos CC0 · OpenBeta"],
["Paquets enregistrés sur cet appareil. Ils comprennent le guide et une cartographie vectorielle simplifiée OpenStreetMap.","Packages saved on this device. They include the guide and a simplified OpenStreetMap vector map.","Paquetes guardados en este dispositivo. Incluyen la guía y una cartografía vectorial simplificada de OpenStreetMap."],
["OpenBeta publie les données d’escalade (hors photographies) sous CC0. OpenStreetMap © contributeurs, données sous ODbL.","OpenBeta publishes climbing data (excluding photos) under CC0. OpenStreetMap © contributors, data under ODbL.","OpenBeta publica los datos de escalada (excepto fotografías) bajo CC0. OpenStreetMap © colaboradores, datos bajo ODbL."],
["Aucune voie n’est renseignée directement dans ce secteur.","No routes are listed directly in this sector.","No hay vías listadas directamente en este sector."],
["Vous n’avez pas encore enregistré de zone sur cet appareil.","You have not saved any areas on this device yet.","Todavía no has guardado zonas en este dispositivo."],
["Le stockage hors connexion n’est pas disponible dans ce navigateur.","Offline storage is not available in this browser.","El almacenamiento sin conexión no está disponible en este navegador."],
["Inclut les sentiers, l’eau, les usages du sol, les sommets et les secteurs cartographiés ; n’inclut ni imagerie aérienne ni tuiles raster.","Includes paths, water, land use, peaks and mapped sectors; excludes aerial imagery and raster tiles.","Incluye caminos, agua, usos del suelo, cimas y sectores mapeados; no incluye imágenes aéreas ni teselas raster."],
["Aperçu de démonstration avec sorties, voies, cartes et rencontres. Ces données sont fictives et ne sont pas enregistrées.","Sample view with outings, routes, maps and meetups. This data is fictional and is not saved.","Vista de muestra con salidas, vías, mapas y quedadas. Estos datos son ficticios y no se guardan."],
["Version beta · Les compétences du profil sont déclarées par l’utilisateur et ne constituent pas des certifications de sécurité. © Vertical Horizons","Beta version · Profile competencies are self-declared and are not safety certifications. © Vertical Horizons","Versión beta · Las competencias del perfil son autodeclaradas y no constituyen certificaciones de seguridad. © Vertical Horizons"],
["Un jour sur le rocher","A day on the rock","Un día en la roca"],
["Partenaires, conditions, sensations…","Partners, conditions, feelings…","Compañeros, condiciones, sensaciones…"],
["Horaires flexibles, approche, matériel et objectifs…","Flexible timing, approach, gear and goals…","Horario flexible, aproximación, material y objetivos…"],
["Organisme et année, si applicable","Organization and year, if applicable","Entidad y año, si procede"],
["Assurage dynamique, extérieur, relais, grandes voies…","Dynamic belaying, outdoors, belays, multi-pitch…","Aseguramiento dinámico, exterior, reuniones, vías largas…"],
["Ajoutez votre secteur habituel","Add your usual climbing area","Añade tu zona habitual"],
['Climbing · Sorties & guide','Climbing · Outings & guide','Climbing · Salidas y guía'],
["· Le carnet et les coordonnées GPS restent privés par défaut.","· Your logbook and GPS coordinates are private by default.","· El diario y las coordenadas GPS son privadas por defecto."],
["Ouvrir le carnet","Open logbook","Abrir diario"],
["Votre proposition","Your meetup","Tu propuesta"],
["Quitter la sortie","Leave the meetup","Retirarme"],
["Les compétences d’assurage sont déclarées par les membres eux-mêmes. Avant de grimper, vérifiez ensemble que votre expérience et vos pratiques de sécurité sont compatibles.","Belaying experience is self-reported. Before climbing, check together that your experience and safety practices are compatible.","Las competencias de aseguramiento son autodeclaradas. Antes de escalar, comprobad que vuestra experiencia y prácticas de seguridad son compatibles."],
["En salle","Indoor climbing","En sala"],
["Obtenir l’itinéraire dans Google Maps","Get directions in Google Maps","Cómo llegar con Google Maps"],
["Zone approximative","Approximate area","Zona aproximada"],
["Heure de fin","End time","Hora de finalización"],
["Sans préférence","No preference","Sin preferencia"],
["Volume de grimpe","Climbing volume","Volumen de escalada"],
["Endurance","Endurance","Resistencia"],
["Force","Strength","Fuerza"],
["Apprentissage","Learning","Aprendizaje"],
["Attentes en matière d’assurage","Belaying expectations","Expectativas de aseguramiento"],
["À définir avec le groupe","To be agreed with the group","Acordar con el grupo"],
["Grimper en second / en moulinette","Climb as a second / top-rope","Escalar de segundo / en top-rope"],
["Grimper en tête et assurer","Lead climb and belay","Escalar de primero y asegurar"],
["Expérience en falaise requise","Outdoor climbing experience required","Experiencia en escalada exterior requerida"],
["Détails","Details","Detalles"],
["Indiquez une zone approximative, jamais les coordonnées d’un domicile ou d’un parking privé. Vérifiez ensemble les compétences et les pratiques d’assurage avant de grimper.","Share an approximate area, never a home address or private parking coordinates. Check belaying skills and practices together before climbing.","Indica una zona aproximada, nunca las coordenadas de una vivienda o de un aparcamiento privado. Comprobad juntos las competencias y prácticas de aseguramiento antes de escalar."],
["Publier une sortie en groupe","Post a climbing meetup","Publicar quedada"],
["CORDÉE CONNECTÉE","CONNECTED CLIMBING COMMUNITY","COMUNIDAD DE CORDADAS"],
["Échanges privés et conversations liées à vos sorties.","Private messages and conversations linked to your meetups.","Mensajes privados y conversaciones vinculadas a tus salidas."],
["Vos conversations","Your conversations","Tus conversaciones"],
["Ouvrir la conversation","Open conversation","Abrir conversación"],
["Membre","Member","Miembro"],
["Choisissez un membre","Select a member","Selecciona un miembro"],
["Écrire un message…","Write a message…","Escribe un mensaje…"],
["Seuls les profils rendus visibles par leurs membres apparaissent ici.","Only members who have chosen to make their profiles visible appear here.","Aquí solo aparecen los perfiles que sus miembros han decidido hacer visibles."],
["Chargement des messages…","Loading messages…","Cargando mensajes…"],
["Envoyer","Send","Enviar"],
["Ouvrir","Open","Abrir"],
["Recevez des alertes même lorsque l’application est fermée.","Get notifications even when the app is closed.","Recibe avisos aunque la aplicación esté cerrada."],
["Pour recevoir des notifications, autorisez-les dans votre navigateur et vérifiez que la clé push est configurée sur le serveur. Vous pouvez retirer cette autorisation à tout moment.","To receive notifications, allow them in your browser and make sure the server has a push key configured. You can revoke permission at any time.","Para recibir notificaciones, permítelas en el navegador y comprueba que el servidor tenga configurada la clave push. Puedes retirar el permiso cuando quieras."],
["Escalade en extérieur","Outdoor climbing","Escalada en exterior"],
["Filtrer par zone","Filter by area","Filtrar por zona"],
["Redpoint","Redpoint","Redpoint"],
["Nom de la journée","Session title","Nombre de la jornada"],
["Zone / site d’escalade","Crag / climbing area","Zona / escuela"],
["Soleil","Sunny","Sol"],
["À l’ombre","In the shade","Sombra"],
["Soleil et ombre","Sun and shade","Sol y sombra"],
["Nuageux","Cloudy","Nublado"],
["État du rocher","Rock condition","Estado de la roca"],
["Sèche","Dry","Seca"],
["Mouillée","Wet","Mojada"],
["Température approximative (°C)","Approximate temperature (°C)","Temperatura aproximada (°C)"],
["Visibilité de la sortie","Outing visibility","Visibilidad de la salida"],
["Moi uniquement (privé)","Only me (private)","Solo yo (privada)"],
["Points GPS de cette sortie","GPS points for this outing","Puntos GPS de esta salida"],
["Ajoutez le parking, l’accès et le secteur séparément. Vous pouvez utiliser votre position actuelle ou toucher la carte pour placer chaque repère.","Add the parking area, approach and sector separately. Use your current location or tap the map to place each marker.","Añade por separado el aparcamiento, el acceso y el sector. Puedes usar tu ubicación actual o tocar el mapa para colocar cada marcador."],
["Type de point","Point type","Tipo de punto"],
["Ex. Parking principal","e.g. Main parking area","Ej. Aparcamiento principal"],
["Utiliser ma position actuelle","Use my current location","Usar mi ubicación actual"],
["Partager ce point avec la communauté beta","Share this point with the beta community","Compartir este punto con la comunidad beta"],
["Touchez la carte pour choisir une position. La position ne sera enregistrée qu’après avoir appuyé sur « Ajouter ce point ».","Tap the map to choose a location. Nothing is saved until you select “Add this point”.","Toca el mapa para elegir una ubicación. No se guardará hasta que pulses «Añadir este punto»."],
["Introduire les coordonnées manuellement","Enter coordinates manually","Introducir las coordenadas manualmente"],
["Vous n’avez pas encore ajouté de point","No points added yet","Todavía no has añadido ningún punto"],
["Vous pouvez en ajouter plusieurs","You can add several","Puedes añadir varios"],
["Ajouter ce point","Add this point","Añadir este punto"],
["Voir","View","Ver"],
["Position choisie sur la carte. Ajoutez-la à la sortie lorsqu’elle est correctement placée.","Location selected on the map. Add it to the outing when the marker is in the right place.","Posición seleccionada en el mapa. Añádela a la salida cuando el marcador esté bien colocado."],
["Coordonnées prêtes. Vérifiez le marqueur puis ajoutez le point.","Coordinates ready. Check the marker, then add the point.","Coordenadas listas. Comprueba el marcador y añade el punto."],
["Le plan n’a pas pu être chargé. Vous pouvez saisir les coordonnées manuellement.","The map could not be loaded. You can enter the coordinates manually.","No se ha podido cargar el mapa. Puedes introducir las coordenadas manualmente."],
["Ce navigateur ne permet pas d’accéder au GPS. Vous pouvez choisir le point sur la carte.","This browser cannot access GPS. You can choose the point on the map.","Este navegador no permite acceder al GPS. Puedes elegir el punto en el mapa."],
["Recherche de votre position GPS…","Finding your GPS location…","Buscando tu ubicación GPS…"],
["Position GPS obtenue (précision estimée : ± ","GPS location received (estimated accuracy: ± ","Ubicación GPS obtenida (precisión estimada: ± "],
[" m). Vérifiez le marqueur avant de l’ajouter."," m). Check the marker before adding it."," m). Comprueba el marcador antes de añadirlo."],
["Autorisez l’accès à la position dans les réglages du navigateur.","Allow location access in your browser settings.","Permite el acceso a la ubicación en los ajustes del navegador."],
["Position GPS indisponible. Vérifiez le signal ou placez le marqueur sur la carte.","GPS position unavailable. Check the signal or place the marker on the map.","Ubicación GPS no disponible. Comprueba la señal o coloca el marcador en el mapa."],
["La recherche GPS a expiré. Réessayez ou choisissez un point sur la carte.","The GPS request timed out. Try again or choose a point on the map.","La búsqueda GPS ha agotado el tiempo de espera. Inténtalo de nuevo o elige un punto en el mapa."],
["Choisissez une position sur la carte, utilisez le GPS ou saisissez deux coordonnées valides.","Choose a location on the map, use GPS, or enter two valid coordinates.","Elige una posición en el mapa, usa el GPS o introduce dos coordenadas válidas."],
["Point ajouté. Vous pouvez placer un autre repère ou enregistrer la sortie.","Point added. You can place another marker or save the outing.","Punto añadido. Puedes colocar otro marcador o guardar la salida."],
[" point(s) prêt(s)"," point(s) ready"," punto(s) preparado(s)"],
[" point(s) GPS"," GPS point(s)"," punto(s) GPS"],
["Emplacement GPS","GPS location","Ubicación GPS"],
["Placez le marqueur en touchant la carte ou utilisez votre position actuelle. Les coordonnées restent privées sauf si vous choisissez de partager la fiche.","Place the marker by tapping the map or use your current location. Coordinates stay private unless you choose to share the entry.","Coloca el marcador tocando el mapa o usa tu ubicación actual. Las coordenadas serán privadas salvo que decidas compartir la ficha."],
["Retirer le point GPS","Remove GPS point","Quitar punto GPS"],
["Touchez la carte pour choisir précisément un emplacement.","Tap the map to choose an exact location.","Toca el mapa para elegir una ubicación precisa."],
["Carte de sélection GPS","GPS location picker map","Mapa para seleccionar ubicación GPS"],
["La carte n’est pas disponible. Vous pouvez saisir les coordonnées manuellement ou utiliser le GPS.","The map is unavailable. You can enter coordinates manually or use GPS.","El mapa no está disponible. Puedes introducir las coordenadas manualmente o usar el GPS."],
["Localisation en cours…","Locating…","Localizando…"],
["Vérifiez le marqueur avant d’enregistrer.","Check the marker before saving.","Comprueba el marcador antes de guardar."],
["Coordonnées GPS supprimées. La fiche sera enregistrée sans emplacement.","GPS coordinates cleared. The entry will be saved without a location.","Se han eliminado las coordenadas GPS. La ficha se guardará sin ubicación."],
["GUIDE & CARNET PERSONNEL","GUIDEBOOK & PERSONAL LOGBOOK","GUÍA Y DIARIO PERSONAL"],
["Consultez le catalogue OpenBeta ou créez vos propres zones, secteurs et voies.","Browse the OpenBeta catalogue or create your own areas, sectors and routes.","Consulta el catálogo OpenBeta o crea tus propias zonas, sectores y vías."],
["Ajouter manuellement","Add manually","Añadir manualmente"],
["Le catalogue est fourni par OpenBeta et peut être temporairement indisponible. Vous pouvez toujours créer vos propres fiches ci-dessous.","The catalogue is provided by OpenBeta and may occasionally be unavailable. You can always create your own entries below.","El catálogo lo proporciona OpenBeta y puede no estar disponible temporalmente. Siempre puedes crear tus propias fichas más abajo."],
["Recherchez une zone dans le catalogue ou ajoutez-la manuellement.","Search the catalogue for an area or add one manually.","Busca una zona en el catálogo o añádela manualmente."],
["Pour commencer :","Getting started:","Para empezar:"],
["Créer une zone → Ajouter un secteur → Ajouter une voie → Enregistrer une ascension.","Create an area → Add a sector → Add a route → Log an ascent.","Crear una zona → Añadir un sector → Añadir una vía → Registrar una ascensión."],
["Les coordonnées GPS sont facultatives et restent privées sauf partage explicite.","GPS coordinates are optional and remain private unless you explicitly share the entry.","Las coordenadas GPS son opcionales y permanecen privadas salvo que compartas la ficha expresamente."],
["Retrouvez vos essais et vos réalisations, et consultez les entrées partagées par vos amis sur les voies de la communauté.","Review your attempts and sends, and view entries your friends share for community routes.","Consulta tus intentos y encadenamientos, y las entradas que tus amigos compartan sobre vías de la comunidad."],
["Paquets enregistrés sur cet appareil. Ils comprennent le guide et une carte vectorielle simplifiée d’OpenStreetMap.","Packs saved on this device. They include the guidebook and a simplified OpenStreetMap vector map.","Paquetes guardados en este dispositivo. Incluyen la guía y un mapa vectorial simplificado de OpenStreetMap."],
["Sur cet appareil uniquement","On this device only","Solo en este dispositivo"],
["OpenBeta publie les données d’escalade (hors photographies) sous licence CC0. Les données cartographiques OpenStreetMap sont sous licence ODbL.","OpenBeta publishes climbing data (excluding photographs) under CC0. OpenStreetMap data is licensed under ODbL.","OpenBeta publica los datos de escalada (excepto fotografías) bajo la licencia CC0. Los datos cartográficos de OpenStreetMap se distribuyen bajo la licencia ODbL."],
["Aucune fiche trouvée pour","No entries found for","No se han encontrado fichas para"],
["Créer cette zone manuellement","Create this area manually","Crear esta zona manualmente"],
["Protection :","Protection:","Protección:"],
["Carnet","Logbook","Diario"],
["Enregistrer la zone hors connexion","Save area offline","Guardar zona sin conexión"],
["Ouvrir OpenBeta ↗","Open OpenBeta ↗","Abrir OpenBeta ↗"],
["Carte hors connexion simplifiée. Données ©","Simplified offline map. Data ©","Mapa sin conexión simplificado. Datos ©"],
["Aperçu de démonstration","Demo preview","Vista de demostración"],
["Gastlosen · Journée en dalle","Gastlosen · Slab day","Gastlosen · Jornada de placa"],
["Jaun · 14 décembre 2026","Jaun · 14 December 2026","Jaun · 14 de diciembre de 2026"],
["7a+ · Enchaînée","7a+ · Sent","7a+ · Encadenada"],
["7b · Projet","7b · Project","7b · Proyecto"],
["6c · À vue","6c · On-sight","6c · A vista"],
["Saint-Loup · Endurance","Saint-Loup · Endurance","Saint-Loup · Resistencia"],
["Vaud · 9 décembre 2026","Vaud · 9 December 2026","Vaud · 9 de diciembre de 2026"],
["Sortie en grande voie en Valais","Multi-pitch day in Valais","Jornada de vía larga en el Valais"],
["Samedi · 08:30 · 6a–7b · En tête et assurage","Saturday · 08:30 · 6a–7b · Leading and belaying","Sábado · 08:30 · 6a–7b · Escalar de primero y asegurar"],
["VERTICAL HORIZONS · CARNET COMMUNAUTAIRE","VERTICAL HORIZONS · COMMUNITY LOGBOOK","VERTICAL HORIZONS · DIARIO COMUNITARIO"],
["Le partage est réservé aux membres connectés à la beta ; les fiches ne sont pas publiées sur le site public.","Sharing is limited to signed-in beta members; entries are not published on the public website.","El contenido compartido solo lo ven los miembros conectados a la beta; no se publica en la web pública."],
["· Enregistrement personnel. Les données restent privées par défaut.","· Personal log entry. Your data remains private by default.","· Registro personal. Tus datos son privados por defecto."],
["＋ Ajouter un secteur","＋ Add a sector","＋ Añadir sector"],
["＋ Ajouter une voie","＋ Add a route","＋ Añadir vía"],
["GPS","GPS","GPS"],
["Pas encore de voies. Ajoutez la première fiche.","No routes yet. Add the first route.","Todavía no hay vías. Añade la primera ficha."],
["Pas encore de secteurs dans cette zone.","No sectors in this area yet.","Todavía no hay sectores en esta zona."],
["Le carnet n’a pas pu charger ses données.","Your logbook could not load its data.","No se han podido cargar los datos de tu diario."],
["Ouvrir la fiche","Open entry","Abrir ficha"],
["Enregistrer dans votre carnet","Save to your logbook","Guardar en tu diario"],
[" points"," points"," puntos"],
[" secteur(s)"," sector(s)"," sector(es)"],
[" voie(s)"," route(s)"," vía(s)"],
[" essai(s)"," attempt(s)"," intento(s)"],
["Catalogue OpenBeta","OpenBeta catalogue","Catálogo OpenBeta"],
["Coordonnées GPS ajoutées au formulaire.","GPS coordinates added to the form.","Coordenadas GPS añadidas al formulario."],
["La géolocalisation n’est pas disponible sur cet appareil.","Geolocation is not available on this device.","La geolocalización no está disponible en este dispositivo."],
["Impossible de récupérer votre position GPS.","Unable to retrieve your GPS location.","No se ha podido obtener tu ubicación GPS."],
["Autorisez la position pour utiliser cette fonction.","Allow location access to use this feature.","Permite el acceso a la ubicación para usar esta función."],
["Saisissez une latitude et une longitude valides, ou laissez les deux champs vides.","Enter a valid latitude and longitude, or leave both fields empty.","Introduce una latitud y longitud válidas, o deja ambos campos vacíos."],
["Enregistré dans votre carnet.","Saved to your logbook.","Guardado en tu diario."],
["La liste ne s’est pas actualisée. Utilisez « Actualiser ».","The list did not refresh. Select “Refresh”.","La lista no se ha actualizado. Pulsa «Actualizar»."],
["Point GPS","GPS point","Punto GPS"],
["Le point GPS est privé par défaut.","GPS point is private by default.","El punto GPS es privado por defecto."],
["Chaque marqueur peut être ouvert pour afficher le détail et lancer la navigation.","Select a marker to view its details and start navigation.","Selecciona un marcador para ver sus detalles e iniciar la navegación."],
["Afficher sur la carte","Show on map","Mostrar en el mapa"],
["Coordonnées fictives de démonstration — ne pas utiliser pour naviguer.","Synthetic demo coordinates — do not use for navigation.","Coordenadas ficticias de demostración: no utilizarlas para navegar."],
["Position de test uniquement, sans rapport avec un accès réel.","Test position only; it does not represent a real climbing access point.","Ubicación de prueba, sin relación con un acceso real."],
["Charge totale maximale soutenue en prise pendant 5 secondes","Maximum total load held on a climbing hold for 5 seconds","Carga total máxima mantenida en un agarre durante 5 segundos"],
["Fiabilité test-retest élevée et association modérée au niveau dans l’étude","High test–retest reliability and a moderate association with climbing level in the study","Alta fiabilidad test-retest y asociación moderada con el nivel de escalada en el estudio"],
["Réglette de 20 mm, système de poulie/contrepoids étalonné et chronomètre.","20 mm edge, calibrated pulley/counterweight system and stopwatch.","Regleta de 20 mm, sistema de polea y contrapeso calibrado y cronómetro."],
["Réservé aux grimpeurs expérimentés, sans douleur ni blessure récente aux doigts, poignets ou coudes. Faire un échauffement progressif.","For experienced climbers only. Do not test with pain or a recent finger, wrist or elbow injury. Warm up progressively.","Solo para escaladores experimentados, sin dolor ni lesiones recientes en dedos, muñecas o codos. Calienta de forma progresiva."],
["Fixer une réglette de 20 mm, une préhension demi-arquée et une prise unilatérale. Utiliser une poulie pour ajouter ou retirer de la charge afin de permettre un maintien contrôlé de 5 secondes.","Use a 20 mm edge, half-crimp grip and one-arm hold. Use a pulley to add or remove load so you can maintain a controlled 5-second hold.","Utiliza una regleta de 20 mm, agarre semiarqueado y una mano. Usa una polea para añadir o retirar carga y mantener la posición de forma controlada durante 5 segundos."],
["Consigner le poids corporel et la charge totale effectivement soutenue selon la méthode du dispositif. Réaliser jusqu'à 3 essais avec une récupération complète; retenir la meilleure tentative valide.","Record body weight and the total load actually supported using the device’s calculation method. Complete up to three attempts with full recovery; keep the best valid attempt.","Registra el peso corporal y la carga total realmente soportada según el método del dispositivo. Haz hasta tres intentos con recuperación completa y conserva el mejor intento válido."],
["Conserver le même montage, la même profondeur, la même main et la même méthode de calcul lors des évaluations suivantes. Arrêter immédiatement en cas de douleur.","Keep the same setup, edge depth, hand and calculation method for future assessments. Stop immediately if you feel pain.","Mantén el mismo montaje, profundidad del agarre, mano y método de cálculo en futuras evaluaciones. Detén la prueba inmediatamente si aparece dolor."],
["Batterie VH 1.0","VH battery 1.0","Batería VH 1.0"],
["Endurance de force de tirage du haut du corps","Upper-body pulling strength endurance","Resistencia de fuerza de tracción del tren superior"],
["Tractions citées dans une revue systématique escalade 2025 · niveau dépendant","Pull-ups included in a 2025 systematic review of climbing · interpretation depends on level","Dominadas incluidas en una revisión sistemática de escalada de 2025 · interpretación según el nivel"],
["Fiabilité rapportée et discrimination de certains niveaux · pas de seuil universel","Reliability reported and some ability to distinguish levels · no universal threshold","Fiabilidad documentada y capacidad para diferenciar algunos niveles · sin umbral universal"],
["Barre fixe stable.","Stable pull-up bar.","Barra fija estable."],
["Définir et conserver la prise et l’amplitude.","Choose a grip and range of motion, then keep them consistent.","Define y mantén constantes el agarre y el recorrido."],
["Départ bras tendus; menton au-dessus de la barre sans élan ni balancement.","Start with straight arms; bring your chin above the bar without kipping or swinging.","Comienza con los brazos extendidos y lleva la barbilla por encima de la barra sin impulso ni balanceo."],
["Compter les répétitions propres, arrêter dès que l’amplitude ou le contrôle n’est plus respecté.","Count only controlled repetitions. Stop when you can no longer maintain the required range or control.","Cuenta solo las repeticiones técnicamente correctas. Detente cuando no puedas mantener el recorrido o el control."],
["Noter le poids corporel et l’assistance éventuelle.","Record body weight and any assistance used.","Anota el peso corporal y la posible asistencia."],
["La prise, l’amplitude, le tempo et les critères changent le résultat. Garder la même technique. Arrêter en cas de douleur.","Grip, range of motion, tempo and scoring criteria affect the result. Keep the technique consistent and stop if you feel pain.","El agarre, el recorrido, el ritmo y los criterios modifican el resultado. Mantén la misma técnica y detente si aparece dolor."],
["Pompes strictes","Strict push-ups","Flexiones estrictas"],
["Endurance de poussée du haut du corps","Upper-body pushing endurance","Resistencia de empuje del tren superior"],
["Sol stable et repère de profondeur fixe.","Stable floor and a fixed depth marker.","Suelo estable y una referencia fija de profundidad."],
["Définir largeur des mains, position des pieds et profondeur.","Set hand width, foot position and depth before testing.","Define la separación de las manos, la posición de los pies y la profundidad."],
["Garder tête-tronc-bassin alignés et toucher le repère sans douleur.","Keep your head, trunk and pelvis aligned and reach the marker without pain.","Mantén alineados cabeza, tronco y pelvis y alcanza la referencia sin dolor."],
["Revenir bras tendus; compter seulement les répétitions répondant aux critères.","Return to straight arms and count only repetitions that meet the criteria.","Vuelve a extender los brazos y cuenta solo las repeticiones que cumplan los criterios."],
["Arrêter dès que la position ou l’amplitude n’est plus maintenue.","Stop as soon as you can no longer maintain the position or range of motion.","Detente en cuanto no puedas mantener la posición o el recorrido."],
["Proposition descriptive de poussée et de suivi individuel. Aucune validité prédictive pour l’escalade n’est revendiquée.","A descriptive measure of pushing endurance for individual tracking. It is not claimed to predict climbing performance.","Medida descriptiva de la resistencia de empuje para seguimiento individual. No se le atribuye capacidad para predecir el rendimiento en escalada."],
["Proposition VH non validée pour l’escalade. La profondeur, l’inclinaison, la largeur des mains et le tempo changent le résultat; garder la même variante.","VH proposal, not validated for climbing. Depth, incline, hand width and tempo affect the result; use the same variation each time.","Propuesta VH no validada para escalada. La profundidad, la inclinación, la separación de las manos y el ritmo cambian el resultado; utiliza siempre la misma variante."],
["Contrôle et endurance de force unilatérale des jambes","Single-leg strength control and endurance","Control y resistencia de fuerza unilateral de piernas"],
["Répétitions valides / 5","Valid repetitions / 5","Repeticiones válidas / 5"],
["Standardisation proposée · pas de score clinique","Proposed standardisation · not a clinical score","Estandarización propuesta · no es una puntuación clínica"],
["Banc ou cible de hauteur constante.","Bench or target set at a fixed height.","Banco o referencia de altura constante."],
["Choisir et mesurer une hauteur de cible sans douleur.","Choose and measure a target height that allows pain-free movement.","Elige y mide una altura de referencia que permita realizar el movimiento sin dolor."],
["Faire jusqu’à 5 répétitions par jambe, sans aide des mains.","Perform up to five repetitions on each leg without using your hands for support.","Realiza hasta cinco repeticiones con cada pierna, sin ayudarte con las manos."],
["Valider si la cible est touchée de façon contrôlée, pied stable et équilibre conservé.","Count a repetition only when you touch the target with control, keeping the foot stable and your balance.","Cuenta la repetición solo si tocas la referencia de forma controlada, con el pie estable y manteniendo el equilibrio."],
["Arrêter en cas de douleur ou de perte d’équilibre; consigner gauche et droite séparément.","Stop if you feel pain or lose balance. Record left and right sides separately.","Detente si aparece dolor o pierdes el equilibrio. Registra por separado el lado izquierdo y el derecho."],
["Les tests de membres inférieurs apparaissent dans la littérature d’escalade, mais les données de fiabilité et de validité restent insuffisantes. Ceci est une proposition de suivi, pas un indicateur de niveau.","Lower-limb tests appear in climbing research, but evidence for reliability and validity remains insufficient. This is a tracking proposal, not a grade or ability indicator.","Los tests de tren inferior aparecen en la literatura sobre escalada, pero las pruebas de fiabilidad y validez siguen siendo insuficientes. Es una propuesta de seguimiento, no un indicador de nivel."],
["Proposition VH descriptive. Hauteur, équilibre, chaussures et amplitude constants. Aucun diagnostic. Arrêter en cas de douleur.","Descriptive VH proposal. Keep target height, balance, footwear and range of motion consistent. It is not diagnostic. Stop if you feel pain.","Propuesta descriptiva de VH. Mantén constantes la altura, el equilibrio, el calzado y el recorrido. No es diagnóstica. Detente si aparece dolor."],
["Saut vertical avec contre-mouvement","Countermovement jump (CMJ)","Salto vertical con contramovimiento"],
["CMJ inclus dans une batterie FSC 2025 pour l’escalade de vitesse · interprétation spécifique","CMJ included in a 2025 speed-climbing test battery · specific to that discipline","CMJ incluido en una batería de pruebas de escalada de velocidad de 2025 · interpretación específica"],
["Étudié pour la puissance en vitesse · ne pas généraliser au bloc ou à la difficulté","Studied for power in speed climbing · do not generalise to bouldering or lead climbing","Estudiado para la potencia en escalada de velocidad · no extrapolar al búlder ni a la dificultad"],
["Tapis de saut, plateforme ou méthode de mesure documentée.","Jump mat, force platform or a documented measurement method.","Plataforma de salto, plataforma de fuerza o método de medición documentado."],
["Conserver surface, dispositif et méthode de calcul.","Keep the same surface, equipment and calculation method.","Mantén la misma superficie, dispositivo y método de cálculo."],
["Standardiser les bras (mains sur les hanches recommandées), réaliser un saut maximal après contre-mouvement.","Standardise arm position (hands on hips recommended) and perform a maximal jump after a countermovement.","Estandariza la posición de los brazos (se recomienda colocar las manos en las caderas) y realiza un salto máximo tras un contramovimiento."],
["Faire jusqu’à 3 essais avec récupération; retenir le meilleur valide.","Perform up to three attempts with recovery between them; keep the best valid result.","Realiza hasta tres intentos con recuperación entre ellos y conserva el mejor resultado válido."],
["Noter la méthode de mesure; arrêter en cas de douleur ou d’instabilité à la réception.","Record the measurement method. Stop if you feel pain or cannot land stably.","Anota el método de medición. Detente si aparece dolor o no puedes aterrizar con estabilidad."],
["Matériel, technique et bras influencent la mesure. Aucun seuil ni barème VH. Comparer uniquement une méthode identique.","Equipment, technique and arm position affect the result. VH provides no benchmark or score. Compare results only when measured in the same way.","El material, la técnica y la posición de los brazos influyen en la medición. VH no establece umbrales ni baremos. Compara solo resultados obtenidos con el mismo método."],
["Gainage ventral","Front plank","Plancha frontal"],
["Endurance isométrique du tronc en position ventrale","Isometric trunk endurance in a front plank","Resistencia isométrica del tronco en plancha frontal"],
["Test de planche observé dans la littérature escalade · adaptation VH à valider","Plank test reported in climbing research · VH adaptation still to be validated","Test de plancha descrito en la literatura sobre escalada · adaptación VH pendiente de validación"],
["Signal limité selon le niveau · protocole VH non validé","Limited evidence for distinguishing levels · VH protocol not validated","Evidencia limitada para diferenciar niveles · protocolo VH no validado"],
["Tapis de sol et chronomètre.","Exercise mat and stopwatch.","Esterilla y cronómetro."],
["Avant-bras et pieds au sol, coudes sous épaules, corps aligné.","Place forearms and feet on the floor, elbows under shoulders and body aligned.","Apoya los antebrazos y los pies en el suelo, con los codos bajo los hombros y el cuerpo alineado."],
["Démarrer lorsque la position est stabilisée.","Start timing once the position is stable.","Empieza a contar cuando la posición esté estabilizada."],
["Arrêter lorsque le bassin ou l’alignement ne sont plus maintenus ou si douleur.","Stop when you can no longer maintain pelvic position or body alignment, or if you feel pain.","Detente cuando no puedas mantener la posición de la pelvis o la alineación corporal, o si aparece dolor."],
["Garder la même variante et appliquer une limite de 120 secondes.","Use the same variation each time and apply a 120-second cap.","Mantén la misma variante y aplica un límite de 120 segundos."],
["Proposition VH · mesure de suivi bilatérale","VH proposal · bilateral tracking measure","Propuesta VH · medición bilateral de seguimiento"],
["Données générales limitées · transfert escalade non établi","Limited general evidence · transfer to climbing not established","Evidencia general limitada · transferencia a la escalada no establecida"],
["Avant-bras au sol, coude sous épaule; jambes tendues ou variante choisie.","Place your forearm on the floor with your elbow under your shoulder; keep your legs straight or use the chosen variation.","Apoya el antebrazo en el suelo, con el codo bajo el hombro; mantén las piernas extendidas o utiliza la variante elegida."],
["Aligner tête, tronc et bassin; démarrer une fois stable.","Align your head, trunk and pelvis; start timing once stable.","Alinea cabeza, tronco y pelvis; empieza a contar cuando estés estable."],
["Arrêter dès que l’alignement est perdu ou en cas de douleur; limite de 90 secondes.","Stop when alignment is lost or if you feel pain; maximum 90 seconds.","Detente cuando pierdas la alineación o aparezca dolor; máximo 90 segundos."],
["Mesurer séparément les deux côtés, dans les mêmes conditions.","Measure both sides separately under the same conditions.","Mide ambos lados por separado y en las mismas condiciones."],
["Certaines variantes de side bridge ont des données de fiabilité modérées en population générale. Le lien avec la performance en escalade n’est pas établi.","Some side-bridge variations show moderate reliability in general populations. Their link with climbing performance has not been established.","Algunas variantes de plancha lateral muestran una fiabilidad moderada en población general. No se ha establecido su relación con el rendimiento en escalada."],
["Proposition VH. Comparer le même côté et la même variante. Les différences gauche/droite ne sont pas un diagnostic. Arrêter en cas de douleur.","VH proposal. Compare the same side and variation each time. Left–right differences are not a diagnosis. Stop if you feel pain.","Propuesta VH. Compara siempre el mismo lado y la misma variante. Las diferencias entre izquierda y derecha no son un diagnóstico. Detente si aparece dolor."],
["Fente genou-au-mur","Knee-to-wall lunge test","Test de dorsiflexión de tobillo rodilla-pared"],
["Dorsiflexion de cheville en charge","Weight-bearing ankle dorsiflexion","Dorsiflexión de tobillo en carga"],
["Fiabilité étudiée en mobilité générale","Reliability studied in general mobility testing","Fiabilidad estudiada en pruebas generales de movilidad"],
["Mur et règle ou repère au sol.","Wall and ruler or floor marker.","Pared y regla o marca en el suelo."],
["Choisir pied nu ou chaussé et conserver la condition.","Choose barefoot or shod testing and keep the same condition each time.","Elige si harás la prueba descalzo o calzado y mantén la misma condición en las siguientes mediciones."],
["Garder le talon au sol et avancer le genou dans l’axe sans douleur.","Keep your heel on the floor and move your knee forward in line with your foot, without pain.","Mantén el talón apoyado y lleva la rodilla hacia delante, alineada con el pie y sin dolor."],
["Mesurer gros orteil–mur séparément gauche/droite.","Measure big-toe-to-wall distance separately for the left and right sides.","Mide por separado la distancia entre el dedo gordo y la pared en cada lado."],
["Utiliser le même repère et la même méthode à chaque répétition.","Use the same marker and method for every assessment.","Utiliza la misma referencia y el mismo método en cada medición."],
["Renseigne la mobilité de cheville en charge. Transfert à la performance en escalade non établi.","Measures weight-bearing ankle mobility. Transfer to climbing performance has not been established.","Mide la movilidad del tobillo en carga. No se ha establecido su transferencia al rendimiento en escalada."],
["Ne pose pas de diagnostic et ne prédit pas la performance. Chaussage, placement du pied et méthode changent le résultat.","It is not diagnostic and does not predict performance. Footwear, foot placement and method affect the result.","No es una prueba diagnóstica ni predice el rendimiento. El calzado, la colocación del pie y el método modifican el resultado."],
["Partagée dans la beta","Shared with the beta","Compartida con la beta"],
["☀ Soleil","☀ Sunny","☀ Sol"],
["◐ À l’ombre","◐ In the shade","◐ Sombra"],
["◌ Sans préférence","◌ No preference","◌ Indiferente"],
["En tête et assurage","Lead climbing and belaying","Primero y asegurar"],
["En second / en moulinette","Seconding / top-rope","Segundo / top-rope"],
["À convenir avec le groupe","To be agreed with the group","Acordar en grupo"],
["Je participe","I’m in","Me apunto"],
["Sans pratique en extérieur","No outdoor climbing","Sin exterior"],
["Sans pratique en salle","No indoor climbing","Sin sala"],
["Position sélectionnée sur la carte. Ajoutez-la à la sortie lorsqu’elle est bien placée.","Location selected on the map. Add it to the outing once the marker is in the right place.","Posición seleccionada en el mapa. Añádela a la salida cuando esté bien colocada."],
["Obtention de votre position…","Getting your location…","Obteniendo ubicación…"],
["Position détectée (précision estimée : ± ","Location detected (estimated accuracy: ± ","Ubicación detectada (precisión estimada: ± "],
["Impossible de déterminer la position GPS. Vérifiez le signal ou placez le marqueur sur la carte.","Unable to determine your GPS location. Check the signal or place the marker on the map.","No se ha podido determinar la ubicación GPS. Comprueba la señal o coloca el marcador en el mapa."],
["La recherche de la position a expiré. Réessayez ou sélectionnez un point sur la carte.","The location request timed out. Try again or select a point on the map.","La búsqueda de ubicación ha agotado el tiempo de espera. Inténtalo de nuevo o elige un punto en el mapa."],
["Aucune note pour cette séance.","No notes for this session.","Sin notas para esta jornada."],
["Punto privado","Private point","Punto privado"],
["Configura este dispositivo para recibir notificaciones.","Set up this device to receive notifications.","Configura este dispositivo para recibir notificaciones."],
["Pendiente de configurar VAPID en el servidor y en el build público.","VAPID still needs to be configured on the server and in the public build.","Falta configurar VAPID en el servidor y en la compilación pública."],
["Sin coordenadas en la ficha","No coordinates in this entry","La ficha no tiene coordenadas"],
["Grado no indicado","Grade not specified","Grado no indicado"],
["Vía guardada en tus favoritos.","Route saved to your favourites.","Vía guardada en tus favoritos."],
["Impossible d’enregistrer la voie.","Could not save the route.","No se pudo guardar la vía."],
["No se encuentra esa zona en los resultados.","That area was not found in the results.","No se encuentra esa zona en los resultados."],
["OpenBeta no proporciona coordenadas para esta zona; no se puede crear el mapa offline.","OpenBeta does not provide coordinates for this area, so an offline map cannot be created.","OpenBeta no proporciona coordenadas para esta zona; no se puede crear el mapa sin conexión."],
["OpenStreetMap no ha podido preparar el mapa (","OpenStreetMap could not prepare the map (","OpenStreetMap no ha podido preparar el mapa ("],
["Salidas registradas","Logged outings","Salidas registradas"],
["Vías en el diario","Routes in logbook","Vías en el diario"],
["Lugares guardados","Saved places","Lugares guardados"],
["Le carnet ne peut pas être actualisé.","Your logbook could not be refreshed.","No se ha podido actualizar el diario."],
["Fiche enregistrée, mais la liste ne s’est pas actualisée. Utilisez « Actualiser ».","Entry saved, but the list did not refresh. Select “Refresh”.","Ficha guardada, pero la lista no se ha actualizado. Pulsa «Actualizar»."],
["Vérifiez le nombre d’essais.","Check the number of attempts.","Comprueba el número de intentos."],
["Test exigeant pour les doigts, réservé aux grimpeurs expérimentés et sans douleur. Le résultat est une charge selon le montage, pas une force directement comparable entre appareils. Respecter l’échauffement, le maintien de 5 s, la prise et la récupération. Arrêter si douleur.","This is a demanding finger test for experienced climbers only and should be performed pain-free. The result is a load value specific to the setup, not a force measure that can be compared across devices. Warm up, hold for 5 seconds, use the prescribed grip and allow full recovery. Stop if you feel pain.","Es una prueba exigente para los dedos, reservada a escaladores experimentados y sin dolor. El resultado es una carga específica del montaje, no una fuerza directamente comparable entre dispositivos. Respeta el calentamiento, la presa, el mantenimiento de 5 segundos y la recuperación. Detente si aparece dolor."],
["répétitions valides / 5","valid repetitions / 5","repeticiones válidas / 5"],
["Gérer l’assurage et les situations de chute dans un cadre adapté","Manage belaying and fall situations in an appropriate setting","Gestionar el aseguramiento y las situaciones de caída en un entorno adecuado"],
["Escalader de second en falaise","Climb as a second outdoors","Escalar de segundo en roca"],
["Escalader de premier en falaise","Lead climb outdoors","Escalar de primero en roca"],
["Assurer un premier en falaise","Belay a lead climber outdoors","Asegurar a un primero en roca"],
["Gérer le clippage et la corde selon la voie","Manage clipping and rope handling for the route","Gestionar el chapaje y la cuerda según la vía"],
["Effectuer les manœuvres de haut de voie adaptées au site","Carry out the appropriate top-of-route procedures for the crag","Realizar las maniobras de final de vía adecuadas al sector"],
["Évaluer l’équipement, l’environnement et les conditions","Assess the equipment, environment and conditions","Evaluar el equipamiento, el entorno y las condiciones"],
["Progression en plusieurs longueurs et gestion des relais","Multi-pitch progression and belay-station management","Progresión en vías de varios largos y gestión de reuniones"],
["Organiser et gérer les cordes","Organise and manage ropes","Organizar y gestionar las cuerdas"],
["Construire et contrôler un relais adapté","Build and check an appropriate belay station","Montar y revisar una reunión adecuada"],
["Gérer les transitions entre longueurs","Manage transitions between pitches","Gestionar las transiciones entre largos"],
["Évaluer une retraite et gérer les imprévus","Assess retreat options and manage unexpected situations","Valorar una retirada y gestionar imprevistos"],
["Protections amovibles et choix des placements","Removable protection and placement choices","Protecciones móviles y elección de emplazamientos"],
["Identifier et choisir les protections adaptées","Identify and select suitable protection","Identificar y elegir las protecciones adecuadas"],
["Placer et évaluer des protections amovibles","Place and assess removable protection","Colocar y evaluar protecciones móviles"],
["Construire et contrôler un relais sur protections","Build and check a belay station using removable protection","Montar y revisar una reunión con protecciones móviles"],
["Évaluer la qualité du rocher et les conséquences d’une protection","Assess rock quality and the implications for protection","Evaluar la calidad de la roca y las implicaciones para la protección"],
["Identifier les zones de réception et les risques","Identify landing zones and hazards","Identificar las zonas de recepción y los riesgos"],
["Assurer une parade adaptée lorsque nécessaire","Provide appropriate spotting when needed","Realizar una ayuda de protección adecuada cuando sea necesario"],
["Adopter une réception et une conduite de chute adaptées au contexte","Use landing and falling techniques appropriate to the situation","Adoptar una recepción y una gestión de la caída adecuadas al contexto"],
["1 · Connaît les principes","1 · Understands the principles","1 · Conoce los principios"],
["2 · Réalise avec supervision","2 · Performs with supervision","2 · Realiza la tarea con supervisión"],
["3 · Autonome en situations habituelles","3 · Independent in familiar situations","3 · Autónomo en situaciones habituales"],
["Tests physiques renseignés","Physical tests completed","Tests físicos registrados"],
["Mesure physique","Physical measurement","Medición física"],
["Les données restent dans ce navigateur.","Your data stays in this browser.","Los datos permanecen en este navegador."],
["Force, puissance, endurance et mobilité.","Strength, power, endurance and mobility.","Fuerza, potencia, resistencia y movilidad."],
[" résultat(s) enregistré(s)"," result(s) recorded"," resultado(s) guardado(s)"],
["8 tests & mesures","8 tests & measurements","8 tests y mediciones"],
["Confiance perçue, concentration et gestion de la pression.","Self-confidence, focus and pressure management.","Confianza percibida, concentración y gestión de la presión."],
["Dernière auto-évaluation ·","Latest self-assessment ·","Última autoevaluación ·"],
["Aucune auto-évaluation","No self-assessment yet","Todavía no hay autoevaluaciones"],
["Technical & Safety","Technical & Safety","Técnica y seguridad"],
["Compétences par contexte : salle, falaise, grandes voies, trad et bloc.","Skills by context: indoor climbing, outdoor sport climbing, multi-pitch, trad and bouldering.","Competencias por contexto: escalada en sala, deportiva en roca, vías largas, tradicional y búlder."],
["Carte des compétences","Skills overview","Mapa de competencias"],
["· facultatif","· optional","· opcional"],
["Enregistrer dans ce navigateur","Save in this browser","Guardar en este navegador"],
["Enregistrer dans mon compte","Save to my account","Guardar en mi cuenta"],
["Aucune observation de démonstration","No demo observations","No hay observaciones de demostración"],
["Aucune observation partagée pour le moment","No shared observations yet","Todavía no hay observaciones compartidas"],
["Le mode démo ne crée pas de faux commentaires de professeur.","Demo mode does not create fake instructor comments.","El modo de demostración no crea comentarios ficticios del entrenador."],
["Les observations apparaîtront après saisie du professeur, si vous avez autorisé ce partage.","Instructor observations will appear after the coach records them, if you have allowed this sharing.","Las observaciones aparecerán cuando el entrenador las registre, siempre que hayas autorizado este tipo de acceso."],
["En démonstration, ces réglages ne donnent aucun accès réel au professeur.","In demo mode, these settings do not grant an instructor any real access.","En el modo de demostración, estos ajustes no dan acceso real al entrenador."],
["Ces autorisations sont enregistrées séparément dans votre compte My Progress et appliquées par les règles RLS.","These permissions are stored separately in your My Progress account and enforced by Row Level Security (RLS).","Estos permisos se guardan por separado en tu cuenta de My Progress y se aplican mediante las reglas de seguridad a nivel de fila (RLS)."],
["DÉMO LOCALE · Les commutateurs sont enregistrés uniquement dans ce navigateur.","LOCAL DEMO · Toggles are stored only in this browser.","DEMOSTRACIÓN LOCAL · Los interruptores se guardan solo en este navegador."],
["Chaque autorisation est distincte. Les données restent privées par défaut; une relation de coaching active et les règles RLS sont également requises.","Each permission is separate. Data remains private by default; an active coaching relationship and RLS policies are also required.","Cada permiso es independiente. Los datos son privados por defecto; también se requiere una relación de coaching activa y que las reglas RLS lo permitan."],
["Partager mes résultats de tests","Share my test results","Compartir los resultados de mis tests"],
["Partager mes auto-évaluations","Share my self-assessments","Compartir mis autoevaluaciones"],
["Autoriser les observations du professeur","Allow instructor observations","Permitir las observaciones del entrenador"],
["01 · Physical","01 · Physical","01 · Físico"],
["02 · Mental","02 · Mental","02 · Mental"],
["03 · Technical & Safety","03 · Technical & Safety","03 · Técnica y seguridad"],
["Partage & confidentialité","Sharing & privacy","Compartir y privacidad"],
["Choisir le mode de données","Choose data mode","Elegir el modo de datos"],
["Saisissez une valeur positive.","Enter a positive value.","Introduce un valor positivo."],
["Ce test n’est plus dans le catalogue. Rechargez la page.","This test is no longer in the catalogue. Reload the page.","Este test ya no está en el catálogo. Recarga la página."],
["Test exigeant pour les doigts, réservé aux grimpeurs expérimentés et sans douleur. Le résultat dépend du montage : il ne s’agit pas d’une mesure de force directement comparable entre appareils. Respecter l’échauffement, le maintien de 5 secondes, la prise et la récupération. Arrêter en cas de douleur.","This is a demanding finger test for experienced climbers only and should be performed pain-free. The result depends on the setup; it is not a force measurement that can be compared directly across devices. Warm up, hold for 5 seconds, use the prescribed grip and allow full recovery. Stop if you feel pain.","Es una prueba exigente para los dedos, reservada a escaladores experimentados y sin dolor. El resultado depende del montaje; no es una medida de fuerza directamente comparable entre dispositivos. Respeta el calentamiento, la presa, el mantenimiento de 5 segundos y la recuperación. Detente si aparece dolor."],
["La revue Faggian et al. (2025) rapporte que le nombre de tractions peut distinguer certains niveaux de grimpeurs et présente une bonne fiabilité dans plusieurs groupes. Cette variante mesure surtout l’endurance de force de tirage ; elle ne constitue pas une mesure isolée de force maximale.","Faggian et al. (2025) report that pull-up counts can distinguish some climbing levels and show good reliability in several groups. This version mainly measures pulling-strength endurance; it is not a standalone measure of maximal strength.","La revisión de Faggian et al. (2025) señala que el número de dominadas puede diferenciar algunos niveles de escalada y presenta buena fiabilidad en varios grupos. Esta variante mide sobre todo la resistencia de fuerza de tracción; no es una medida aislada de fuerza máxima."],
["La revue Faggian et al. (2025) inclut le CMJ dans sa proposition de batterie FSC pour mesurer la puissance spécifique à l’escalade de vitesse. Cela ne valide pas le CMJ comme prédicteur de performance en bloc ou en difficulté. Les conditions et le dispositif doivent rester standardisés.","Faggian et al. (2025) include the CMJ in a proposed speed-climbing test battery to assess power. This does not validate the CMJ as a predictor of bouldering or lead-climbing performance. Testing conditions and equipment must remain standardised.","La revisión de Faggian et al. (2025) incluye el CMJ en una propuesta de batería de pruebas para evaluar la potencia en escalada de velocidad. Esto no valida el CMJ como predictor del rendimiento en búlder o dificultad. Las condiciones y el material deben mantenerse estandarizados."],
["Une revue de 2025 rapporte que le temps de maintien en planche distinguait certains groupes de grimpeurs de niveau débutant et intermédiaire, sans démontrer de relation universelle avec la performance. La variante VH limitée à 120 secondes reste une proposition de suivi à valider.","A 2025 review reports that plank hold time distinguished some beginner and intermediate climber groups, but did not establish a universal link with performance. The VH version, capped at 120 seconds, remains a tracking proposal that requires validation.","Una revisión de 2025 señala que el tiempo de mantenimiento de la plancha permitió diferenciar algunos grupos de escaladores principiantes e intermedios, pero no demuestra una relación universal con el rendimiento. La variante VH, limitada a 120 segundos, sigue siendo una propuesta de seguimiento pendiente de validación."],
["La littérature rapporte un pouvoir discriminant limité entre les niveaux débutant et intermédiaire, et non une mesure générale du niveau. La variante VH et sa limite de 120 secondes restent à valider. Le critère d’arrêt et la technique influencent fortement le résultat. Arrêter en cas de douleur.","Research reports only limited ability to distinguish beginner and intermediate levels; this is not a general measure of climbing ability. The VH version and its 120-second cap still require validation. The stopping criteria and technique strongly affect the result. Stop if you feel pain.","La literatura describe una capacidad limitada para diferenciar niveles principiantes e intermedios; no es una medida general del nivel de escalada. La variante VH y su límite de 120 segundos aún deben validarse. El criterio de finalización y la técnica influyen mucho en el resultado. Detente si aparece dolor."],
["La configuration de VAPID sur le serveur et dans la version publique reste à effectuer.","VAPID still needs to be configured on the server and in the public build.","Pendiente de configurar VAPID en el servidor y en el build público."],
["Cartographie","Mapping","Cartografía"],
["CARTE COMMUNAUTAIRE · VERTICAL HORIZONS","COMMUNITY MAP · VERTICAL HORIZONS","MAPA COMUNITARIO · VERTICAL HORIZONS"],
["Cartographie des sites","Climbing site map","Mapa de zonas de escalada"],
["Des fiches partagées, sourcées et vérifiables par la communauté. Les commentaires personnels restent privés par défaut.","Shared records with sources that the community can verify. Personal comments remain private by default.","Fichas compartidas, documentadas y verificables por la comunidad. Los comentarios personales son privados por defecto."],
["＋ Ajouter un site","＋ Add a site","＋ Añadir una zona"],
["Base de données collaborative","Collaborative database","Base de datos colaborativa"],
["Un site contient ses secteurs; chaque secteur regroupe ses voies. Les informations sans source ou sans confirmation restent signalées comme telles.","Each site contains its sectors, and each sector groups its routes. Information without a source or community confirmation is clearly marked.","Cada zona contiene sus sectores y cada sector agrupa sus vías. Los datos sin fuente o sin confirmación comunitaria se muestran como pendientes."],
["Réservé aux membres beta","For beta members only","Solo para miembros de la beta"],
["Rechercher un site, un secteur ou une voie","Search for a site, sector or route","Buscar una zona, sector o vía"],
["Ex. Dorénaz, Miéville, une cotation…","e.g. Dorénaz, Miéville or a grade…","Ej. Dorénaz, Miéville o una cotación…"],
["Carte des sites et secteurs","Map of sites and sectors","Mapa de zonas y sectores"],
["Sélectionnez un repère pour ouvrir sa fiche.","Select a marker to open its details.","Selecciona un marcador para abrir su ficha."],
["Chargement…","Loading…","Cargando…"],
["Sites référencés","Listed sites","Zonas registradas"],
["Choisissez un site sur la carte ou dans la liste pour afficher sa fiche, ses secteurs et ses voies.","Choose a site on the map or in the list to view its details, sectors and routes.","Selecciona una zona en el mapa o en la lista para ver su ficha, sectores y vías."],
["Les cotations, équipements, accès et horaires de soleil peuvent évoluer. Vérifiez toujours les restrictions locales, l’état du matériel et les informations récentes avant de grimper.","Grades, equipment, access conditions and sun exposure can change. Always check local restrictions, equipment condition and recent information before climbing.","Las cotaciones, el equipamiento, los accesos y los horarios de sol pueden cambiar. Comprueba siempre las restricciones locales, el estado del material y la información reciente antes de escalar."],
["Restrictions","Restrictions","Restricciones"],
["Conseils","Recommendations","Recomendaciones"],
["Heures de soleil en été","Sun exposure in summer","Horario de sol en verano"],
["Heures de soleil en hiver","Sun exposure in winter","Horario de sol en invierno"],
["Nombre de points","Number of bolts","Número de seguros"],
["Équipeur","Equipper","Equipador"],
["Année de première ascension","First ascent year","Año de primera ascensión"],
["Année du rééquipement","Re-equipping year","Año del reequipamiento"],
["Rééquipement par","Re-equipped by","Reequipado por"],
["Temps d’approche","Approach time","Tiempo de aproximación"],
["Altitude","Altitude","Altitud"],
["Type de rocher","Rock type","Tipo de roca"],
["Accès et approche","Access and approach","Acceso y aproximación"],
["À documenter","To be documented","Pendiente de documentar"],
["Source documentée · confirmation locale attendue","Source documented · awaiting local confirmation","Fuente documentada · pendiente de confirmación local"],
["Information contestée","Disputed information","Información cuestionada"],
["Confirmée par la communauté","Confirmed by the community","Confirmada por la comunidad"],
["Confirmer","Confirm","Confirmar"],
["Contester / révoquer","Dispute / revoke","Cuestionar / revocar"],
["confirmation(s)","confirmation(s)","confirmación(es)"],
["contestation(s)","dispute(s)","objeción(es)"],
["Votre avis a été retiré.","Your vote has been withdrawn.","Has retirado tu valoración."],
["Votre avis a été enregistré.","Your vote has been recorded.","Tu valoración se ha registrado."],
["Impossible d’enregistrer votre avis.","Could not save your vote.","No se ha podido guardar tu valoración."],
["Source ajoutée par un membre","Source added by a member","Fuente añadida por un miembro"],
["Source proposée par un membre de la communauté.","Source submitted by a community member.","Fuente aportada por un miembro de la comunidad."],
["Aucune source ajoutée pour le moment.","No sources have been added yet.","Todavía no se han añadido fuentes."],
["Source ajoutée par la communauté","Source added by the community","Fuente añadida por la comunidad"],
["Privé · vous seul","Private · only you","Privado · solo tú"],
["Aucun commentaire. Ajoutez une observation personnelle ou partagez-la avec la communauté.","No comments yet. Add a personal note or share it with the community.","Todavía no hay comentarios. Añade una observación personal o compártela con la comunidad."],
["＋ Ajouter un commentaire","＋ Add a comment","＋ Añadir un comentario"],
["FICHE DU SITE","SITE DETAILS","FICHA DE LA ZONA"],
["Modifier la fiche","Edit details","Editar ficha"],
["Itinéraire parking ↗","Directions to parking ↗","Cómo llegar al aparcamiento ↗"],
["Itinéraire ↗","Directions ↗","Cómo llegar ↗"],
["Aucun secteur documenté. Ajoutez le premier secteur.","No sectors documented yet. Add the first sector.","Todavía no hay sectores documentados. Añade el primero."],
["SECTEUR","SECTOR","SECTOR"],
["Aucune voie répertoriée dans ce secteur pour le moment.","No routes listed for this sector yet.","Todavía no hay vías registradas en este sector."],
["Information enregistrée","Information recorded","Información registrada"],
["Ajouter un site","Add a site","Añadir una zona"],
["Modifier le site","Edit site","Editar zona"],
["Nom du site *","Site name *","Nombre de la zona *"],
["Commune","Municipality","Municipio"],
["Canton","Canton","Cantón"],
["Position du site","Site location","Ubicación de la zona"],
["Touchez la carte ou utilisez le GPS. Les coordonnées du parking se saisissent séparément ci-dessous.","Tap the map or use GPS. Enter parking coordinates separately below.","Toca el mapa o usa el GPS. Las coordenadas del aparcamiento se introducen por separado más abajo."],
["Latitude du site","Site latitude","Latitud de la zona"],
["Longitude du site","Site longitude","Longitud de la zona"],
["Parking et accès","Parking and access","Aparcamiento y acceso"],
["Latitude du parking","Parking latitude","Latitud del aparcamiento"],
["Longitude du parking","Parking longitude","Longitud del aparcamiento"],
["Informations parking","Parking information","Información del aparcamiento"],
["Restrictions et règles","Restrictions and rules","Restricciones y normas"],
["Approche à pied (min)","Walking approach (min)","Aproximación a pie (min)"],
["Lien vers le topo ou la source","Topo or source link","Enlace al topo o la fuente"],
["https://…","https://…","https://…"],
["Une fiche est partagée avec les membres de la beta. Les coordonnées GPS restent dans cet espace privé, non indexé publiquement.","Site records are shared with beta members. GPS coordinates stay inside this private space and are not publicly indexed.","Las fichas se comparten con los miembros de la beta. Las coordenadas GPS permanecen en este espacio privado y no se indexan públicamente."],
["Modifier le secteur","Edit sector","Editar sector"],
["Nom du secteur *","Sector name *","Nombre del sector *"],
["Position du secteur (facultatif)","Sector location (optional)","Ubicación del sector (opcional)"],
["N, NE, E, SE, S, SW, W, NW","N, NE, E, SE, S, SW, W, NW","N, NE, E, SE, S, SO, O, NO"],
["Ex. soleil dès 10 h · estimation","e.g. sun from 10 am · estimate","Ej. sol desde las 10 h · estimación"],
["Ex. ombre jusqu’à 12 h · estimation","e.g. shade until noon · estimate","Ej. sombra hasta las 12 h · estimación"],
["Approche, accès et remarques","Approach, access and notes","Aproximación, acceso y observaciones"],
["Lien vers la source","Source link","Enlace a la fuente"],
["Ne renseignez un horaire de soleil que s’il est sourcé ou clairement présenté comme une estimation.","Only enter sun times when they are sourced or clearly labelled as estimates.","Introduce horarios de sol solo si tienen una fuente o se indican claramente como estimaciones."],
["Modifier la voie","Edit route","Editar vía"],
["Couenne / sportive","Single-pitch sport","Deportiva / un largo"],
["Autre / non précisé","Other / not specified","Otra / sin especificar"],
["Longueur totale (m)","Total length (m)","Longitud total (m)"],
["Nombre de longueurs","Number of pitches","Número de largos"],
["Équipeur(s)","Equipper(s)","Equipador(es)"],
["Année d’ouverture","First ascent / opening year","Año de apertura / primera ascensión"],
["Détails du rééquipement","Re-equipping details","Detalles del reequipamiento"],
["Description et remarques","Description and notes","Descripción y observaciones"],
["Laissez vides les points, le type de relais, l’équipeur ou les dates lorsqu’ils ne sont pas confirmés par une source fiable.","Leave bolt counts, anchor type, equipper and dates blank when no reliable source confirms them.","Deja vacíos el número de seguros, tipo de reunión, equipador y fechas cuando no haya una fuente fiable que los confirme."],
["Ajouter un commentaire","Add a comment","Añadir un comentario"],
["Votre observation peut rester privée ou être partagée avec les membres de la beta.","Your note can remain private or be shared with beta members.","Tu comentario puede permanecer privado o compartirse con los miembros de la beta."],
["Conditions récentes, précision sur le parking, remarque sur l’équipement…","Recent conditions, parking clarification, equipment note…","Condiciones recientes, aclaración del aparcamiento, observación sobre el equipamiento…"],
["Privé · moi seul","Private · only me","Privado · solo yo"],
["Enregistrer le commentaire","Save comment","Guardar comentario"],
["Commentaire enregistré.","Comment saved.","Comentario guardado."],
["Fiche mise à jour.","Record updated.","Ficha actualizada."],
["Fiche ajoutée à la cartographie.","Record added to the map.","Ficha añadida al mapa."],
["Aucun site ne correspond à cette recherche.","No sites match this search.","Ninguna zona coincide con esta búsqueda."],
["Choisissez un site sur la carte ou dans la liste pour afficher sa fiche.","Choose a site on the map or from the list to view its details.","Selecciona una zona en el mapa o en la lista para ver su ficha."],
["Aucun secteur documenté","No sectors documented","No hay sectores documentados"],
["À confirmer","To be confirmed","Pendiente de confirmar"],
["Consulté le","Checked on","Consultado el"],
["Position du parking sur la carte","Parking location on the map","Ubicación del aparcamiento en el mapa"],
["Nom de la source","Source name","Nombre de la fuente"],
["Ex. topo officiel, CAS, association…","e.g. official topo, CAS, climbing association…","Ej. topo oficial, CAS, asociación…"],
["↻ Actualiser","↻ Refresh","↻ Actualizar"],
["Chargement de la base communautaire…","Loading the community database…","Cargando la base de datos comunitaria…"],
["CARTOGRAPHIE COMMUNAUTAIRE","COMMUNITY MAPPING","CARTOGRAFÍA COMUNITARIA"],
["À vérifier","Needs checking","Pendiente de comprobar"],
["Recommandations","Recommendations","Recomendaciones"],
["Altitude (m)","Altitude (m)","Altitud (m)"],
["Enregistrer le site","Save site","Guardar zona"],
["Temps d’approche (min)","Approach time (min)","Tiempo de aproximación (min)"],
["Ensoleillement été","Sun exposure in summer","Sol en verano"],
["Ensoleillement hiver","Sun exposure in winter","Sol en invierno"],
["Site :","Site:","Zona:"],
["Secteur :","Sector:","Sector:"],
["Communauté","Community","Comunidad"],
["Cotation à confirmer","Grade to be confirmed","Cotación pendiente de confirmar"],
["position à renseigner","location to be added","ubicación pendiente de añadir"],
['Cartographie commune','Community map','Cartografía común'],
['Chaque repère ouvre le parking, les secteurs et les voies associés. Les membres beta peuvent compléter les coordonnées, les accès, l’orientation et les détails des voies.','Each map pin opens its parking point, linked sectors and routes. Beta members can add coordinates, access details, orientation and route information.','Cada pin abre el parking, los sectores y las vías asociados. Los miembros beta pueden completar coordenadas, accesos, orientación y detalles de las vías.'],
['Les fiches de départ sont compilées à partir des sources indiquées ; elles ne prétendent pas être des comptes rendus de visites personnelles.','Starter records are compiled from the sources shown; they are not presented as personal trip reports.','Las fichas iniciales se han recopilado a partir de las fuentes indicadas; no se presentan como relatos de visitas personales.'],
['Parkings et zones d’escalade','Parking points and climbing areas','Parkings y zonas de escalada'],
['Les épingles indiquent le parking lorsqu’il est connu. Le clic affiche les secteurs et les voies déjà documentés.','Pins show the parking location when known. Click to see the sectors and routes already documented.','Los marcadores indican el parking cuando se conoce. Al pulsarlos aparecen los sectores y las vías documentados.'],
['Point de parking renseigné','Parking point recorded','Punto de parking registrado'],
['Point du site · parking non confirmé','Crag location · parking not confirmed','Punto de la escuela · parking no confirmado'],
['Position GPS à compléter','GPS location to be added','Falta completar la posición GPS'],
['Secteurs et voies liés à ce repère','Sectors and routes linked to this pin','Sectores y vías vinculados a este marcador'],
['Voir le secteur','View sector','Ver sector'],
['Ouvrir la fiche complète','Open full record','Abrir ficha completa'],
['cotation à confirmer','grade to be confirmed','grado por confirmar'],
['parking GPS','parking GPS','GPS del parking'],
['zone GPS (parking non confirmé)','crag GPS (parking not confirmed)','GPS de la zona (parking no confirmado)'],
['GPS à ajouter','GPS to add','Falta añadir GPS'],
["＋ Ajouter une étiquette GPS","＋ Add a GPS map label","＋ Añadir una etiqueta GPS"],
["Étiquettes et contributions","Map labels and contributions","Etiquetas y aportaciones"],
["＋ Ajouter ici","＋ Add here","＋ Añadir aquí"],
["Aucune étiquette complémentaire pour ce site.","No additional map labels for this site yet.","Todavía no hay etiquetas adicionales para esta zona."],
["Parking GPS","Parking GPS point","Punto GPS del parking"],
["Falaise / zone GPS · parking indiqué séparément","Crag / area GPS point · parking shown separately","Punto GPS de la zona · parking indicado por separado"],
["Falaise / zone GPS · parking non confirmé","Crag / area GPS point · parking not confirmed","Punto GPS de la zona · parking no confirmado"],
["Donnée issue d’une source","Source-based information","Dato procedente de una fuente"],
["Information rapportée par un membre","Information reported by a member","Información aportada por un miembro"],
["Falaise / zone","Crag / area","Pared / zona"],
["Observation / conseil","Observation / recommendation","Observación / recomendación"],
["Ajouter une étiquette GPS","Add a GPS map label","Añadir una etiqueta GPS"],
["Titre de l’étiquette *","Map label title *","Título de la etiqueta *"],
["Type de repère","Marker type","Tipo de marcador"],
["Origine de l’information","Information source","Origen de la información"],
["Topo / source consultée","Guidebook / consulted source","Guía / fuente consultada"],
["Observation personnelle sur place","Personal observation on site","Observación personal en el lugar"],
["Site associé (facultatif)","Related crag (optional)","Zona asociada (opcional)"],
["Aucun site lié","No linked crag","Ninguna zona asociada"],
["Secteur associé (facultatif)","Related sector (optional)","Sector asociado (opcional)"],
["Aucun secteur lié","No linked sector","Ningún sector asociado"],
["Voie associée (facultatif)","Related route (optional)","Vía asociada (opcional)"],
["Aucune voie liée","No linked route","Ninguna vía asociada"],
["Position GPS de l’étiquette","GPS position of the map label","Posición GPS de la etiqueta"],
["Cliquez sur la carte à l’emplacement exact ou utilisez votre GPS si vous êtes sur place.","Click the exact point on the map or use GPS when you are on site.","Pulsa en el punto exacto del mapa o usa el GPS cuando estés allí."],
["Utiliser ma position","Use my location","Usar mi ubicación"],
["Latitude *","Latitude *","Latitud *"],
["Longitude *","Longitude *","Longitud *"],
["Information à partager *","Information to share *","Información que compartir *"],
["Parking autorisé, approche, orientation, conditions du rocher, relais, point à vérifier…","Parking rules, approach, aspect, rock conditions, anchors or something to verify…","Normas de parking, aproximación, orientación, estado de la roca, reuniones o algo que verificar…"],
["Nom de la source (facultatif)","Source name (optional)","Nombre de la fuente (opcional)"],
["Ex. topo CAS, association, guide…","e.g. CAS guidebook, climbing association…","Ej. topo del CAS, asociación, guía…"],
["Lien vers la source (facultatif)","Source link (optional)","Enlace a la fuente (opcional)"],
["Visibilité","Visibility","Visibilidad"],
["Partager avec la communauté beta","Share with the beta community","Compartir con la comunidad beta"],
["Garder privé","Keep private","Mantener privado"],
["Choisissez « Observation personnelle » uniquement pour une information constatée sur place. Les étiquettes initiales sont identifiées comme des données compilées depuis des sources.","Choose “Personal observation” only for information you actually observed on site. Starter labels are identified as information compiled from sources.","Elige «Observación personal» solo para información que hayas comprobado allí. Las etiquetas iniciales se identifican como datos recopilados de fuentes."],
["Ajouter l’étiquette à la carte","Add label to map","Añadir etiqueta al mapa"],
["Ouvrir la fiche associée","Open linked details","Abrir ficha asociada"],
["Étiquettes et apports de la communauté","Community map labels and contributions","Etiquetas y aportaciones de la comunidad"],
["Mon escalade","My climbing","Mi escalada"],
["Autres","More","Más"],
["Votre activité récente","Your recent activity","Tu actividad reciente"],
["Les 7 derniers jours","The last 7 days","Los últimos 7 días"],
["Tu actividad reciente","Your recent activity","Tu actividad reciente"],
["Ouvrir l’entraînement →","Open training →","Abrir entrenamiento →"],
["Une référence d’activité, pas une note.","An activity reference, not a score.","Una referencia de actividad, no una puntuación."],
["Voies notées","Routes logged","Vías registradas"],
["Projets actifs","Active projects","Proyectos activos"],
["Notes de vos voies","Your route notes","Notas de tus vías"],
["Rappelez-vous les détails à ne pas oublier.","Keep the details you do not want to forget.","Recuerda los detalles que no quieres olvidar."],
["Lorsque vous ajouterez des commentaires à vos voies, ils apparaîtront ici.","When you add comments to your routes, they will appear here.","Cuando añadas comentarios a tus vías, aparecerán aquí."],
["Guide communautaire","Community guidebook","Guía comunitaria"],
["Consultez et enrichissez les zones, secteurs et voies.","Explore and improve crags, sectors and routes.","Consulta y enriquece zonas, sectores y vías."],
["Cartographie partagée","Shared map","Cartografía compartida"],
["Ajoutez des accès, parkings et points GPS en précisant leur origine.","Add approaches, parking and GPS points with their source clearly stated.","Aporta accesos, parkings y puntos GPS indicando su procedencia."],
["Votre entraînement","Your training","Tu entrenamiento"],
["Enregistrez vos séances, tests et votre évolution personnelle.","Record your sessions, tests and personal progress.","Registra sesiones, pruebas y tu evolución personal."],
["Poursuivre mon entraînement","Continue training","Seguir entrenando"],
["Aucune sortie au cours des 7 derniers jours.","No climbing days in the last 7 days.","Ninguna salida en los últimos 7 días."],
["Tout est réuni au même endroit.","Everything is in one place.","Todo está en un mismo lugar."],
["Comprendre sa progression","Understand your progress","Comprende tu evolución"],
["dans toutes ses dimensions.","in all its dimensions.","en todas sus dimensiones."],
["Résumé","Summary","Resumen"],
["Physique","Physical","Físico"],
["Technique et sécurité","Technical & Safety","Técnica y seguridad"],
["Profil d’escalade","Climbing profile","Perfil de escalada"],
["VERTICAL HORIZONS · PROFIL D’ESCALADE","VERTICAL HORIZONS · CLIMBING PROFILE","VERTICAL HORIZONS · PERFIL DE ESCALADA"],
["PROFIL D’ESCALADE","CLIMBING PROFILE","PERFIL DE ESCALADA"],
["01 · Physique","01 · Physical","01 · Físico"],
["03 · Technique et sécurité","03 · Technical & Safety","03 · Técnica y seguridad"],
["Progression","Progress","Progreso"],
["tests & mesures","tests & measurements","pruebas y mediciones"],
["Dernière auto-évaluation","Latest self-assessment","Última autoevaluación"],
["compétences renseignées","skills recorded","competencias registradas"],
["Radar de perception personnelle","Personal perception radar","Radar de percepción personal"],
["Données & partage","Data & sharing","Datos y uso compartido"],
["Vous gardez le contrôle de vos données.","You stay in control of your data.","Tú mantienes el control de tus datos."],
["Un instructeur ne voit que les catégories que vous avez explicitement choisi de partager.","An instructor can only see the categories you have explicitly chosen to share.","Un instructor solo puede ver las categorías que has elegido compartir expresamente."],
["Derniers repères","Latest indicators","Últimas referencias"],
["MENTAL · PROFIL PERSONNEL","MENTAL · PERSONAL PROFILE","MENTAL · PERFIL PERSONAL"],
["GARDER LE CAP","STAY ON TRACK","MANTENER EL RUMBO"],
["BATTERIE PHYSIQUE · 01 / 03","PHYSICAL TEST BATTERY · 01 / 03","BATERÍA FÍSICA · 01 / 03"],
["répétitions","repetitions","repeticiones"],
["Réglette 20 mm · demi-arquée · unilatéral · maintien 5 s","20 mm edge · half-crimp grip · one-arm hold · 5-second hold","Regleta de 20 mm · agarre semiarqueado · una mano · mantener 5 s"],
["Autre profondeur ou position (hors protocole de référence, à préciser en remarque)","Different edge depth or grip position (outside the reference protocol; specify in the notes)","Otra profundidad de regleta o posición (fuera del protocolo de referencia; indícala en las observaciones)"],
["Système de poulie et contrepoids étalonnés","Calibrated pulley and counterweight system","Sistema de polea y contrapesos calibrados"],
["Système de charge / décharge calibré","Calibrated loading and unloading system","Sistema calibrado de carga y descarga"],
["Autre dispositif (à préciser en remarque)","Other device (specify in the notes)","Otro dispositivo (especificar en las observaciones)"],
["Pronation · largeur épaules · amplitude complète","Pronated grip · shoulder-width · full range of motion","Agarre pronado · anchura de hombros · recorrido completo"],
["Supination · largeur épaules · amplitude complète","Supinated grip · shoulder-width · full range of motion","Agarre supinado · anchura de hombros · recorrido completo"],
["Autre prise ou amplitude (préciser)","Other grip or range of motion (specify)","Otro agarre o recorrido (especificar)"],
["Barre fixe standard","Standard pull-up bar","Barra fija estándar"],
["Barre avec poignées spécifiques","Pull-up bar with specialist grips","Barra con agarres específicos"],
["Autre installation","Other setup","Otra instalación"],
["Mains largeur épaules · poitrine au repère fixe","Hands shoulder-width apart · chest to a fixed marker","Manos a la anchura de los hombros · pecho hasta una referencia fija"],
["Mains plus larges · poitrine au repère fixe","Wider hand position · chest to a fixed marker","Manos más separadas · pecho hasta una referencia fija"],
["Pompes inclinées · hauteur d’appui à consigner","Incline push-ups · record the support height","Flexiones inclinadas · anota la altura del apoyo"],
["Sol et repère de profondeur","Floor and depth marker","Suelo y referencia de profundidad"],
["Banc / support incliné","Bench / incline support","Banco / apoyo inclinado"],
["Cible fixe · bras devant · 5 répétitions","Fixed target · arms extended forward · 5 repetitions","Referencia fija · brazos extendidos al frente · 5 repeticiones"],
["Cible fixe · mains sur les hanches","Fixed target · hands on hips","Referencia fija · manos en las caderas"],
["Variante adaptée (préciser)","Adapted variation (specify)","Variante adaptada (especificar)"],
["Banc / box stable","Stable bench / box","Banco / cajón estable"],
["Chaise stable avec hauteur mesurée","Stable chair with measured height","Silla estable con altura medida"],
["Autre cible stable","Other stable target","Otra referencia estable"],
["Mains sur les hanches · contre-mouvement","Hands on hips · countermovement","Manos en las caderas · contramovimiento"],
["Mains libres · contre-mouvement","Arms free · countermovement","Brazos libres · contramovimiento"],
["Autre protocole (préciser)","Other protocol (specify)","Otro protocolo (especificar)"],
["Tapis de saut","Jump mat","Plataforma de salto"],
["Plateforme de force","Force platform","Plataforma de fuerza"],
["Méthode vidéo documentée","Documented video method","Método de vídeo documentado"],
["Avant-bras · appui pieds · ligne neutre","Forearms · feet supported · neutral body line","Antebrazos · apoyo en los pies · alineación neutra"],
["Variante genoux au sol","Knees-down variation","Variante con las rodillas apoyadas"],
["Autre variante (préciser)","Other variation (specify)","Otra variante (especificar)"],
["Tapis de sol","Exercise mat","Esterilla"],
["Sol stable sans tapis","Stable floor without a mat","Suelo estable sin esterilla"],
["Jambes tendues · pieds empilés","Straight legs · feet stacked","Piernas extendidas · pies uno sobre otro"],
["Jambes tendues · pieds décalés","Straight legs · staggered feet","Piernas extendidas · pies escalonados"],
["Genoux fléchis · variante adaptée","Bent knees · adapted variation","Rodillas flexionadas · variante adaptada"],
["Pied nu · genou dans l’axe · talon au sol","Barefoot · knee aligned · heel on the floor","Descalzo · rodilla alineada · talón apoyado en el suelo"],
["Chaussures · genou dans l’axe · talon au sol","Shoes on · knee aligned · heel on the floor","Con calzado · rodilla alineada · talón apoyado en el suelo"],
["Mur et règle graduée","Wall and measuring ruler","Pared y regla graduada"],
["Repère au sol / mètre ruban","Floor marker / tape measure","Referencia en el suelo / cinta métrica"],
["Batterie physique · Vertical Horizons","Physical test battery · Vertical Horizons","Batería de pruebas físicas · Vertical Horizons"],
["BATTERIE PHYSIQUE · 01 / 04","PHYSICAL BATTERY · 01 / 04","BATERÍA FÍSICA · 01 / 04"],
["Évolution physique","Physical progress","Evolución física"],
["Historique","History","Historial"],
["Votre profil","Your profile","Tu perfil"],
["Partage des observations","Observation sharing","Compartir observaciones"],
["Couverture du profil","Profile coverage","Cobertura del perfil"],
["Regard du professeur","Instructor’s notes","Observaciones del instructor"],
["Nouveau repère","New indicator","Nueva referencia"],
["VERTICAL HORIZONS · MON PROGRÈS","VERTICAL HORIZONS · MY PROGRESS","VERTICAL HORIZONS · MI PROGRESO"],
["Guide d'escalade, sorties et communauté pour préparer la prochaine journée.","A climbing guide, outings and a community to plan your next day out.","Tu guía de escalada, tus salidas y una comunidad para organizar la próxima jornada."],
["Guide d'escalade, sorties et communauté.","Climbing guide, outings and community.","Guía de escalada, salidas y comunidad."],
['Beta Climbing','Beta Climbing','Beta Climbing'],
["Objectifs et projets","Objectives & projects","Objetivos y proyectos"],
["Objectifs et projets actifs","Active objectives & projects","Objetivos y proyectos activos"],
["Créer un objectif / projet","Create an objective / project","Crear un objetivo / proyecto"],
["Un seul espace pour vos objectifs généraux et vos projets de voies, blocs et grandes voies.","One place for general objectives and route, boulder and multi-pitch projects.","Un mismo espacio para tus objetivos generales y tus proyectos de vías, bloques y vías largas."],
["Aucun objectif ou projet en cours.","No objectives or projects in progress.","No hay objetivos ni proyectos en curso."],
["Votre liste est vide. Ajoutez un objectif ou un projet de voie.","Your list is empty. Add an objective or route project.","Tu lista está vacía. Añade un objetivo o un proyecto de vía."],
["Cotation visée","Target grade","Grado objetivo"],
["Discipline","Discipline","Disciplina"],
["Site / lieu","Area / location","Sitio / lugar"],
["Secteur","Sector","Sector"],
["Date de début","Start date","Fecha de inicio"],
["Date cible","Target date","Fecha objetivo"],
["Objectif parent","Parent objective","Objetivo principal"],
["Catégorie","Category","Categoría"],
["Nom","Name","Nombre"],
["Description","Description","Descripción"],
["Note de progression","Progress note","Nota de progreso"],
["Notes personnelles","Personal notes","Notas personales"],
["Pas commencé","Not started","No iniciado"],
["En cours","In progress","En curso"],
["Atteint","Achieved","Alcanzado"],
["En pause","Paused","En pausa"],
["Abandonné","Abandoned","Abandonado"],
["Escalade","Climbing","Escalada"],
["Technique","Technique","Técnica"],
["Endurance","Endurance","Resistencia"],
["Force","Strength","Fuerza"],
["Régularité","Consistency","Constancia"],
["Grande voie","Multi-pitch","Vía larga"],
["Course","Running","Carrera"],
["Autre","Other","Otro"],
["Voie sportive","Sport climbing","Escalada deportiva"],
["Salle","Indoor","Rocódromo"],
["Cotation","Grade","Grado"],
["Cotation visée","Target grade","Grado objetivo"],
["Objectif / projet associé","Linked objective / project","Objetivo / proyecto asociado"],
["Aucun objectif / projet associé","No linked objective / project","Ningún objetivo / proyecto asociado"],
["Modifier un objectif / projet","Edit objective / project","Modificar objetivo / proyecto"],
["Nouvel objectif / projet","New objective / project","Nuevo objetivo / proyecto"],
["Ajoutez une cotation, un lieu et un secteur pour suivre un projet concret, ou laissez ces champs vides pour un objectif général.","Add a grade, location and sector for a specific climbing project, or leave these fields empty for a general objective.","Añade grado, lugar y sector para un proyecto de escalada concreto, o deja esos campos vacíos para un objetivo general."],
["Enregistrer l’objectif / projet","Save objective / project","Guardar objetivo / proyecto"],
["Objectifs et projets — historique","Objectives & projects — history","Objetivos y proyectos — historial"],
["Idées & séances","Ideas & sessions","Ideas y sesiones"],
["Apprendre à s’entraîner", "Learn how to train", "Aprender a entrenar"],
["Des idées pour progresser, ", "Ideas to improve, ", "Ideas para progresar, "],
["en comprenant pourquoi.", "by understanding why.", "entendiendo por qué."],
["Des propositions pour explorer différentes capacités, apprendre à doser son effort et construire progressivement son autonomie. Ce ne sont pas des programmes personnalisés.", "Ideas to explore different abilities, learn to pace effort and gradually build independence. These are not personalised programmes.", "Propuestas para explorar distintas capacidades, aprender a dosificar el esfuerzo y desarrollar autonomía. No son programas personalizados."],
["Bibliothèque de départ · édition bêta", "Starter library · beta edition", "Biblioteca inicial · edición beta"],
["COMMENT UTILISER CET ESPACE", "HOW TO USE THIS SPACE", "CÓMO UTILIZAR ESTE ESPACIO"],
["Comprendre · essayer · observer · ajuster", "Understand · try · observe · adjust", "Comprender · probar · observar · ajustar"],
["Choisissez une idée adaptée à votre expérience. Lisez les précautions, préparez une séance réaliste, puis notez ce que vous avez réellement fait et comment vous avez récupéré.", "Choose an idea that matches your experience. Read the safety notes, prepare a realistic session, then record what you actually did and how you recovered.", "Elige una idea adecuada a tu experiencia. Lee las precauciones, prepara una sesión realista y después registra qué has hecho y cómo te has recuperado."],
["Comprendre", "Understand", "Comprender"],
["Quelle capacité est travaillée ?", "Which ability are you training?", "¿Qué capacidad trabajas?"],
["Adapter", "Adapt", "Adaptar"],
["À mon niveau, mon matériel et ma semaine.", "To my level, equipment and weekly schedule.", "A mi nivel, material y semana."],
["Observer", "Observe", "Observar"],
["Effort, qualité du mouvement et récupération.", "Effort, movement quality and recovery.", "Esfuerzo, calidad del movimiento y recuperación."],
["BIBLIOTHÈQUE DE PROPOSITIONS", "PROPOSAL LIBRARY", "BIBLIOTECA DE PROPUESTAS"],
["Explorer les capacités", "Explore training abilities", "Explorar capacidades"],
["6 thèmes · contenu original VH", "6 topics · original VH content", "6 temas · contenido original VH"],
["Endurance aérobie", "Aerobic endurance", "Resistencia aeróbica"],
["Tous niveaux · variante adaptée", "All levels · adapt the variation", "Todos los niveles · adaptar la variante"],
["Mur d’escalade, traversée ou circuit facile", "Climbing wall, traverse or easy circuit", "Rocódromo, travesía o circuito fácil"],
["Rester en mouvement à faible intensité, développer la capacité à soutenir un effort facile et apprendre à gérer son rythme.", "Keep moving at low intensity, develop the ability to sustain an easy effort and learn to pace yourself.", "Mantenerse en movimiento a baja intensidad, desarrollar la capacidad de sostener un esfuerzo fácil y aprender a regular el ritmo."],
["Préparer le corps par une montée progressive en difficulté.", "Prepare the body by gradually increasing the difficulty.", "Preparar el cuerpo aumentando la dificultad progresivamente."],
["Réaliser 3 passages de 4 minutes sur un terrain facile, à une intensité où la respiration reste contrôlée.", "Complete 3 four-minute bouts on easy terrain at an intensity where breathing stays controlled.", "Realiza 3 bloques de 4 minutos en terreno fácil, con una intensidad que permita controlar la respiración."],
["Récupérer environ 3 minutes entre les passages. Adapter la durée si la qualité du mouvement baisse.", "Recover for about 3 minutes between bouts. Adjust the duration if movement quality drops.", "Recupera unos 3 minutos entre bloques. Ajusta la duración si empeora la calidad del movimiento."],
["Terminer par quelques minutes faciles et noter les sensations.", "Finish with a few easy minutes and record how it felt.", "Termina con unos minutos fáciles y anota las sensaciones."],
["Rester loin de l’échec, respirer régulièrement, relâcher les prises quand c’est possible et privilégier la fluidité.", "Stay well short of failure, breathe steadily, relax your grip when possible and prioritise smooth movement.", "Evita llegar al fallo, respira con regularidad, relaja las presas cuando sea posible y prioriza la fluidez."],
["Garder une journée facile ou de repos après une séance inhabituelle ou fatigante. Ne pas augmenter en même temps la durée, l’intensité et le nombre de passages.", "Keep the following day easy or take a rest day after an unusual or tiring session. Do not increase duration, intensity and number of bouts at the same time.", "Deja un día suave o de descanso después de una sesión inusual o fatigante. No aumentes a la vez duración, intensidad y número de bloques."],
["Le format 3 × 4 minutes est une proposition pédagogique de départ, pas une dose universellement validée. Le niveau du mur, la continuité des prises et les temps de repos changent fortement la difficulté.", "The 3 × 4-minute format is an introductory teaching example, not a universally validated dose. Wall grade, hold continuity and rest periods substantially change the difficulty.", "El formato 3 × 4 minutos es una propuesta didáctica inicial, no una dosis validada universalmente. El grado, la continuidad de las presas y los descansos cambian mucho la dificultad."],
["Une revue systématique de 74 études identifie l’endurance cardiorespiratoire spécifique comme un déterminant pertinent de la performance. Cela ne valide pas automatiquement ce format précis.", "A systematic review of 74 studies identifies climbing-specific cardiorespiratory endurance as a relevant performance determinant. This does not automatically validate this specific format.", "Una revisión sistemática de 74 estudios identifica la resistencia cardiorrespiratoria específica como un factor relevante para el rendimiento. Esto no valida automáticamente este formato concreto."],
["Revue systématique · 2025", "Systematic review · 2025", "Revisión sistemática · 2025"],
["Efforts intermittents", "Interval efforts", "Esfuerzos intermitentes"],
["Puissance-endurance", "Power endurance", "Resistencia a la potencia"],
["Intermédiaire · expérience régulière du mur", "Intermediate · regular wall experience", "Intermedio · experiencia regular en rocódromo"],
["Bloc facile à modéré, circuit ou voies courtes", "Easy to moderate boulders, circuit or short routes", "Bloque fácil o moderado, circuito o vías cortas"],
["Apprendre à répéter des efforts soutenus tout en conservant une exécution propre et une récupération suffisante.", "Learn to repeat demanding efforts while maintaining good movement and enough recovery.", "Aprender a repetir esfuerzos exigentes manteniendo una ejecución limpia y una recuperación suficiente."],
["Faire un échauffement complet et plusieurs passages faciles.", "Complete a full warm-up and several easy climbs.", "Realiza un calentamiento completo y varias escaladas fáciles."],
["Choisir un circuit connu, sans mouvement limite ni prise douloureuse.", "Choose a familiar circuit with no limit moves or painful holds.", "Elige un circuito conocido, sin movimientos límite ni presas dolorosas."],
["Réaliser jusqu’à 4 passages de 60 secondes à intensité contrôlée, puis récupérer environ 3 minutes.", "Complete up to 4 bouts of 60 seconds at a controlled intensity, then recover for about 3 minutes.", "Realiza hasta 4 bloques de 60 segundos a intensidad controlada y recupera unos 3 minutos."],
["Réduire le nombre de passages si la précision, la coordination ou la sécurité se dégradent.", "Reduce the number of bouts if precision, coordination or safety deteriorate.", "Reduce el número de bloques si empeoran la precisión, la coordinación o la seguridad."],
["Le but est de répéter un effort soutenu, pas d’accumuler des essais ratés. Garder des mouvements propres et une marge de sécurité.", "The aim is to repeat a demanding effort, not to accumulate failed attempts. Keep movements clean and leave a safety margin.", "El objetivo es repetir un esfuerzo exigente, no acumular intentos fallidos. Mantén movimientos limpios y un margen de seguridad."],
["Cette séance est exigeante. L’espacer des autres séances intenses et éviter d’ajouter une deuxième séance dure simplement parce que la première semblait courte.", "This is a demanding session. Separate it from other hard sessions and do not add another hard session just because the first one felt short.", "Esta sesión es exigente. Sepárala de otras sesiones intensas y evita añadir otra sesión dura solo porque la primera pareciera corta."],
["Le nombre de passages et leur durée sont un exemple VH modifiable, pas une prescription issue d’un essai clinique. Éviter les circuits maximaux et les répétitions jusqu’à l’échec.", "The number and duration of bouts are an adaptable VH example, not a prescription established by a clinical trial. Avoid maximal circuits and repetitions to failure.", "El número y duración de los bloques son un ejemplo VH adaptable, no una prescripción validada por un ensayo clínico. Evita circuitos máximos y repeticiones hasta el fallo."],
["Les capacités de force et d’endurance musculaire sont pertinentes pour l’escalade selon les revues de performance. Les dosages précis de puissance-endurance restent très dépendants du niveau et du type de voie.", "Performance reviews identify strength and muscular endurance as relevant to climbing. Specific power-endurance dosing remains highly dependent on ability and route type.", "Las revisiones de rendimiento consideran relevantes la fuerza y la resistencia muscular. Las dosis concretas de resistencia a la potencia dependen mucho del nivel y del tipo de vía."],
["Force générale & épaules", "General strength & shoulders", "Fuerza general y hombros"],
["Renforcement général", "General strength", "Fortalecimiento general"],
["Élastique, barre basse ou poids du corps", "Resistance band, low bar or bodyweight", "Banda elástica, barra baja o peso corporal"],
["Développer la force générale du haut du corps et travailler les mouvements de poussée, de tirage et le contrôle des épaules.", "Develop general upper-body strength and work on pushing, pulling and shoulder control.", "Desarrollar la fuerza general del tren superior y trabajar empujes, tracciones y control de los hombros."],
["Choisir deux ou trois exercices que l’on sait réaliser sans douleur.", "Choose two or three exercises you can perform without pain.", "Elige dos o tres ejercicios que puedas realizar sin dolor."],
["Commencer par 2 séries de 8 répétitions contrôlées, sans aller à l’échec.", "Start with 2 sets of 8 controlled repetitions, without going to failure.", "Empieza con 2 series de 8 repeticiones controladas, sin llegar al fallo."],
["Récupérer suffisamment pour garder la même qualité sur la série suivante.", "Rest enough to maintain the same quality in the next set.", "Descansa lo suficiente para mantener la misma calidad en la siguiente serie."],
["Augmenter d’abord la maîtrise du mouvement, puis seulement la difficulté.", "Improve movement control first; only then increase difficulty.", "Mejora primero el control del movimiento y después aumenta la dificultad."],
["Mouvement contrôlé, amplitude confortable, respiration continue et arrêt de la série avant compensation ou perte de contrôle.", "Controlled movement, comfortable range, continuous breathing and stop the set before compensations or loss of control.", "Movimiento controlado, amplitud cómoda, respiración continua y terminar la serie antes de compensar o perder el control."],
["Laisser le temps de récupérer entre deux séances de renforcement sollicitant les mêmes groupes musculaires.", "Allow recovery time between strength sessions that work the same muscle groups.", "Deja tiempo de recuperación entre sesiones de fuerza que trabajen los mismos grupos musculares."],
["Cette proposition développe des capacités générales; elle ne garantit pas la prévention d’une blessure. Adapter les variantes à l’expérience et à l’équipement.", "This proposal develops general abilities; it does not guarantee injury prevention. Adapt variations to experience and equipment.", "Esta propuesta desarrolla capacidades generales; no garantiza prevenir lesiones. Adapta las variantes a la experiencia y al material."],
["Une revue sur le renforcement chez les grimpeurs rapporte des résultats encourageants pour certaines interventions de force, notamment pour les épaules et les coudes. Les données ne démontrent pas que n’importe quel circuit dit « antagoniste » protège tout le monde.", "A review of strength training in climbers reports encouraging results for some strength interventions, particularly for shoulders and elbows. The evidence does not show that any so-called antagonist circuit protects everyone.", "Una revisión sobre fuerza en escaladores informa de resultados alentadores para algunas intervenciones, especialmente en hombros y codos. Los datos no demuestran que cualquier circuito de «antagonistas» proteja a todo el mundo."],
["Revue systématique · 2023", "Systematic review · 2023", "Revisión sistemática · 2023"],
["Gainage & tension corporelle", "Core control & body tension", "Core y tensión corporal"],
["Tronc et coordination", "Core and coordination", "Tronco y coordinación"],
["Tapis ou sol stable", "Mat or stable floor", "Esterilla o suelo estable"],
["Améliorer le contrôle du tronc et la capacité à transmettre les forces entre les membres, sans rechercher des durées maximales.", "Improve trunk control and the ability to transfer force between limbs, without chasing maximum hold times.", "Mejorar el control del tronco y la capacidad de transmitir fuerzas entre las extremidades, sin buscar tiempos máximos."],
["Choisir deux exercices simples : planche, gainage latéral ou dead bug.", "Choose two simple exercises: plank, side plank or dead bug.", "Elige dos ejercicios sencillos: plancha, plancha lateral o dead bug."],
["Faire 2 séries courtes de 15 à 25 secondes, ou 6 à 8 répétitions lentes.", "Do 2 short sets of 15–25 seconds, or 6–8 slow repetitions.", "Haz 2 series cortas de 15 a 25 segundos o de 6 a 8 repeticiones lentas."],
["Récupérer 45 à 60 secondes et garder une respiration normale.", "Rest for 45–60 seconds and keep breathing normally.", "Descansa de 45 a 60 segundos y mantén una respiración normal."],
["Arrêter dès que le bassin, le dos ou les épaules ne restent plus contrôlés.", "Stop as soon as the pelvis, back or shoulders are no longer controlled.", "Detente cuando la pelvis, la espalda o los hombros dejen de estar controlados."],
["La qualité prime sur la durée. Une variante plus facile réalisée correctement est préférable à une posture tenue en compensation.", "Quality comes before duration. An easier variation performed correctly is better than holding a position with compensations.", "La calidad prima sobre la duración. Es mejor una variante fácil bien hecha que mantener una postura con compensaciones."],
["Peut se placer après une séance facile ou dans une séance générale de renforcement. Ne pas transformer le gainage en test de résistance quotidien.", "Can be added after an easy session or as part of general strength training. Do not turn core work into a daily endurance test.", "Puede hacerse después de una sesión fácil o como parte de un entrenamiento general de fuerza. No conviertas el core en un test diario de resistencia."],
["Le transfert direct vers un meilleur niveau d’escalade n’est pas garanti. Il s’agit d’un travail général de contrôle corporel.", "Direct transfer to a higher climbing grade is not guaranteed. This is general body-control training.", "La transferencia directa a un mayor nivel de escalada no está garantizada. Es un trabajo general de control corporal."],
["La force et l’endurance musculaires sont des capacités pertinentes pour l’escalade, mais cela ne valide pas une durée de planche précise ni un effet direct de ce circuit sur la performance.", "Strength and muscular endurance are relevant abilities in climbing, but this does not validate a specific plank duration or a direct performance effect from this circuit.", "La fuerza y la resistencia muscular son capacidades relevantes para la escalada, pero esto no valida una duración concreta de plancha ni un efecto directo de este circuito sobre el rendimiento."],
["Force spécifique", "Specific strength", "Fuerza específica"],
["Force des doigts", "Finger strength", "Fuerza de dedos"],
["Grimpeurs expérimentés uniquement", "Experienced climbers only", "Solo escaladores experimentados"],
["Poutre adaptée et dispositif de délestage fiable", "Suitable fingerboard and reliable assistance system", "Tabla multipresa adecuada y sistema de descarga fiable"],
["Comprendre les principes de charge spécifique des doigts et les raisons pour lesquelles ce travail doit être individualisé.", "Understand the principles of specific finger loading and why this type of training must be individualised.", "Comprender los principios de carga específica de los dedos y por qué este trabajo debe individualizarse."],
["Avant toute séance, vérifier l’expérience réelle avec la poutre, la tolérance aux charges et l’absence de douleur.", "Before any session, check actual fingerboard experience, load tolerance and absence of pain.", "Antes de cualquier sesión, comprueba la experiencia real con la multipresa, la tolerancia a la carga y la ausencia de dolor."],
["Ne pas commencer par des suspensions maximales, des petites prises ou du campus sur la seule base d’une fiche d’application.", "Do not start with maximal hangs, small holds or campus-board work based only on an app card.", "No empieces con suspensiones máximas, presas pequeñas o campus basándote únicamente en una ficha de aplicación."],
["Faire évaluer la technique, le choix de prise, la charge et la progression par un professionnel compétent si l’on débute ce type de travail.", "If you are new to this type of training, have technique, hold selection, load and progression assessed by a qualified professional.", "Si empiezas este tipo de trabajo, pide a un profesional competente que valore la técnica, el tipo de presa, la carga y la progresión."],
["En cas de douleur, arrêter le travail spécifique et ne pas tenter de la « tester » avec une charge supplémentaire.", "If pain occurs, stop specific finger training and do not try to 'test' it with additional load.", "Si aparece dolor, detén el trabajo específico de dedos y no intentes «probarlo» con más carga."],
["Le travail des doigts est fortement spécifique et exigeant. L’expérience de grimpe ne signifie pas automatiquement que les doigts tolèrent une nouvelle charge.", "Finger training is highly specific and demanding. Climbing experience does not automatically mean your fingers can tolerate a new load.", "El trabajo de dedos es muy específico y exigente. Tener experiencia escalando no significa automáticamente que los dedos toleren una nueva carga."],
["Les séances de force des doigts sont des séances intenses à planifier en tenant compte de l’escalade, des autres charges et de la récupération.", "Finger-strength sessions are intense sessions that must be planned around climbing, other training loads and recovery.", "Las sesiones de fuerza de dedos son sesiones intensas que deben planificarse teniendo en cuenta la escalada, otras cargas y la recuperación."],
["Cette fiche n’est pas un protocole à reproduire. Le campus et les suspensions maximales ne sont pas des exercices d’initiation. Aucune charge personnalisée n’est proposée ici.", "This card is not a protocol to copy. Campus-board work and maximal hangs are not beginner exercises. No personalised load is prescribed here.", "Esta ficha no es un protocolo para reproducir. El campus y las suspensiones máximas no son ejercicios de iniciación. Aquí no se prescribe ninguna carga personalizada."],
["Une étude rétrospective publiée en 2024, fondée sur des séances et tests consignés par des utilisateurs de Crimpd, a observé des améliorations avec plusieurs formats de charge. Elle n’était pas un essai randomisé : les résultats sont prometteurs mais ne définissent pas une recette universelle.", "A 2024 retrospective study based on sessions and tests logged by Crimpd users observed improvements with several loading formats. It was not a randomised trial: the results are promising but do not establish a universal recipe.", "Un estudio retrospectivo de 2024, basado en sesiones y pruebas registradas por usuarios de Crimpd, observó mejoras con varios formatos de carga. No fue un ensayo aleatorizado: los resultados son prometedores, pero no establecen una receta universal."],
["Étude rétrospective · 2024", "Retrospective study · 2024", "Estudio retrospectivo · 2024"],
["Mobilité & récupération active", "Mobility & active recovery", "Movilidad y recuperación activa"],
["Aucun ou élastique léger", "None or a light resistance band", "Ninguno o banda elástica ligera"],
["Prendre le temps de bouger doucement, retrouver une amplitude confortable et identifier les signes de fatigue avant la prochaine séance.", "Take time to move gently, find a comfortable range of motion and identify signs of fatigue before the next session.", "Dedicar tiempo a moverse suavemente, recuperar una amplitud cómoda e identificar signos de fatiga antes de la siguiente sesión."],
["Choisir quelques mouvements doux pour les poignets, les épaules, les hanches et les chevilles.", "Choose a few gentle movements for wrists, shoulders, hips and ankles.", "Elige algunos movimientos suaves para muñecas, hombros, caderas y tobillos."],
["Rester dans une amplitude confortable, sans rebond et sans forcer la fin de course.", "Stay within a comfortable range, without bouncing or forcing the end range.", "Mantente en una amplitud cómoda, sin rebotes ni forzar el final del recorrido."],
["Alterner mouvements, respiration calme et pauses.", "Alternate movement, calm breathing and pauses.", "Alterna movimientos, respiración tranquila y pausas."],
["Terminer en évaluant son envie de grimper, sa fatigue et les éventuelles douleurs.", "Finish by checking your desire to climb, fatigue and any pain.", "Termina valorando tus ganas de escalar, la fatiga y cualquier dolor."],
["La mobilité ne doit pas devenir un étirement forcé. Une récupération active doit rester facile et laisser une sensation de fraîcheur.", "Mobility should not become forced stretching. Active recovery should stay easy and leave you feeling refreshed.", "La movilidad no debe convertirse en un estiramiento forzado. La recuperación activa debe ser suave y dejar sensación de frescura."],
["Cette séance ne remplace ni le sommeil, ni les jours de repos, ni une adaptation du volume si la fatigue s’accumule.", "This session does not replace sleep, rest days or adjusting training volume when fatigue accumulates.", "Esta sesión no sustituye el sueño, los días de descanso ni el ajuste del volumen cuando se acumula la fatiga."],
["Les revues disponibles ne montrent pas que les étirements ou l’échauffement garantissent une réduction des blessures de surutilisation. Utiliser cette proposition pour la préparation et le confort, pas comme assurance anti-blessure.", "Available reviews do not show that stretching or warm-ups guarantee a reduction in overuse injuries. Use this proposal for preparation and comfort, not as injury insurance.", "Las revisiones disponibles no muestran que los estiramientos o el calentamiento garanticen una reducción de lesiones por sobreuso. Utiliza esta propuesta para prepararte y sentirte cómodo, no como seguro contra lesiones."],
["Une revue systématique sur les blessures de surutilisation chez les adultes grimpeurs n’a pas trouvé d’association protectrice claire pour les étirements, l’échauffement ou le retour au calme. Les preuves restent limitées et hétérogènes.", "A systematic review of overuse injuries in adult climbers found no clear protective association for stretching, warm-ups or cool-downs. The evidence remains limited and heterogeneous.", "Una revisión sistemática sobre lesiones por sobreuso en escaladores adultos no encontró una asociación protectora clara para estiramientos, calentamientos o vuelta a la calma. Las pruebas siguen siendo limitadas y heterogéneas."],
["Voir la proposition et les précautions", "View the proposal and safety notes", "Ver la propuesta y las precauciones"],
["Matériel :", "Equipment:", "Material:"],
["Comment l’aborder", "How to approach it", "Cómo abordarla"],
["Repères de qualité", "Quality cues", "Referencias de calidad"],
["Limites et sécurité", "Limits and safety", "Límites y seguridad"],
["Ce que montrent les recherches", "What the research shows", "Qué muestran las investigaciones"],
["consulter la source", "view source", "consultar la fuente"],
["Préparer cette séance dans mon agenda ↗", "Prepare this session in my calendar ↗", "Preparar esta sesión en mi agenda ↗"],
["Lecture pédagogique · pas de charge automatique proposée.", "Educational information · no automatic training load suggested.", "Lectura educativa · no se propone una carga automática."],
["AVANT DE COMMENCER", "BEFORE YOU START", "ANTES DE EMPEZAR"],
["Préparer la séance sans confondre échauffement et prévention garantie", "Prepare for the session without confusing warm-up with guaranteed injury prevention", "Preparar la sesión sin confundir calentamiento con prevención garantizada"],
["Commencer progressivement, par des mouvements faciles et des prises confortables, puis augmenter graduellement la difficulté. Réduire ou arrêter si une douleur apparaît ou si la technique se dégrade.", "Start gradually with easy movements and comfortable holds, then increase difficulty step by step. Reduce or stop if pain appears or technique deteriorates.", "Empieza progresivamente, con movimientos fáciles y presas cómodas, y aumenta la dificultad poco a poco. Reduce o detente si aparece dolor o empeora la técnica."],
["Conseils médicaux de préparation à l’escalade ↗", "Medical guidance on preparing for climbing ↗", "Consejos médicos para prepararse para escalar ↗"],
["LA PROGRESSION SE PARTAGE AUSSI", "PROGRESS IS ALSO SHARED", "EL PROGRESO TAMBIÉN SE COMPARTE"],
["Retrouver la communauté d’escalade", "Connect with the climbing community", "Volver a la comunidad de escalada"],
["Pour proposer une sortie, participer à une rencontre ou échanger avec d’autres grimpeurs, ouvrez Beta Climbing. Les espaces communautaires sont distincts du carnet personnel et accessibles uniquement sur invitation.", "To suggest an outing, join a meetup or chat with other climbers, open Beta Climbing. Community spaces are separate from your personal logbook and are accessible by invitation only.", "Para proponer una salida, participar en un encuentro o hablar con otros escaladores, abre Beta Climbing. Los espacios comunitarios son independientes del diario personal y solo se puede acceder por invitación."],
["Ouvrir Beta Climbing ↗", "Open Beta Climbing ↗", "Abrir Beta Climbing ↗"],
["Contenu pédagogique général, rédigé pour Vertical Horizons. Les formats chiffrés sont des exemples de départ, pas des seuils scientifiques ni des prescriptions individuelles. Ils ne remplacent pas une évaluation, un encadrement adapté ou un avis médical lorsque celui-ci est nécessaire. Une séance planifiée n’est enregistrée qu’après votre confirmation dans le formulaire My Progress.", "General educational content written for Vertical Horizons. Numerical formats are starting examples, not scientific thresholds or individual prescriptions. They do not replace assessment, appropriate supervision or medical advice when needed. A planned session is saved only after you confirm it in the My Progress form.", "Contenido educativo general, redactado para Vertical Horizons. Los formatos numéricos son ejemplos iniciales, no umbrales científicos ni prescripciones individuales. No sustituyen una evaluación, una supervisión adecuada o consejo médico cuando sea necesario. Una sesión planificada solo se guarda después de confirmarla en el formulario de My Progress."],
["Préparer la séance dans l’agenda", "Prepare the session in the calendar", "Preparar la sesión en la agenda"],
["VH · Endurance facile · 3 × 4 min", "VH · Easy endurance · 3 × 4 min", "VH · Resistencia fácil · 3 × 4 min"],
["Proposition pédagogique VH : 3 passages faciles de 4 min, avec environ 3 min de récupération. Rester en contrôle et adapter au niveau du mur. Format indicatif, non individualisé.", "VH teaching proposal: 3 easy bouts of 4 minutes, with about 3 minutes of recovery. Stay in control and adapt to the wall grade. Indicative format, not individualised.", "Propuesta didáctica VH: 3 bloques fáciles de 4 minutos, con unos 3 minutos de recuperación. Mantén el control y adapta al nivel del rocódromo. Formato orientativo, no individualizado."],
["Échauffement progressif", "Progressive warm-up", "Calentamiento progresivo"],
["Escalade facile, mouvements progressifs et sans précipitation.", "Easy climbing, gradually increasing movement without rushing.", "Escalada fácil, movimientos progresivos y sin precipitación."],
["Endurance facile · passage 1", "Easy endurance · bout 1", "Resistencia fácil · bloque 1"],
["Endurance facile · passage 2", "Easy endurance · bout 2", "Resistencia fácil · bloque 2"],
["Endurance facile · passage 3", "Easy endurance · bout 3", "Resistencia fácil · bloque 3"],
["Rythme confortable. Arrêter avant la dégradation de la technique.", "Comfortable pace. Stop before technique deteriorates.", "Ritmo cómodo. Detente antes de que se deteriore la técnica."],
["Même intensité que le premier passage.", "Same intensity as the first bout.", "Misma intensidad que el primer bloque."],
["Ne pas forcer si la qualité du mouvement diminue.", "Do not push if movement quality decreases.", "No fuerces si disminuye la calidad del movimiento."],
["Noter le ressenti et la récupération.", "Record perceived effort and recovery.", "Anota el esfuerzo percibido y la recuperación."],
["VH · Intervalles contrôlés · 4 × 60 s", "VH · Controlled intervals · 4 × 60 s", "VH · Intervalos controlados · 4 × 60 s"],
["Proposition pédagogique VH : jusqu’à 4 passages de 60 s sur un circuit adapté, avec environ 3 min de repos. Arrêter avant la perte de qualité. À adapter au niveau et à la récupération.", "VH teaching proposal: up to 4 bouts of 60 seconds on a suitable circuit, with about 3 minutes of rest. Stop before quality is lost. Adapt to ability and recovery.", "Propuesta didáctica VH: hasta 4 bloques de 60 segundos en un circuito adecuado, con unos 3 minutos de descanso. Detente antes de perder calidad. Adapta al nivel y la recuperación."],
["Circuit soutenu · passage 1", "Sustained circuit · bout 1", "Circuito exigente · bloque 1"],
["Circuit soutenu · passage 2", "Sustained circuit · bout 2", "Circuito exigente · bloque 2"],
["Circuit soutenu · passage 3", "Sustained circuit · bout 3", "Circuito exigente · bloque 3"],
["Circuit soutenu · passage 4", "Sustained circuit · bout 4", "Circuito exigente · bloque 4"],
["Effort soutenu mais contrôlé, aucune tentative limite.", "Demanding but controlled effort, no limit attempts.", "Esfuerzo exigente pero controlado, sin intentos al límite."],
["Garder la même qualité gestuelle.", "Maintain the same movement quality.", "Mantener la misma calidad gestual."],
["Réduire le nombre de passages si nécessaire.", "Reduce the number of bouts if needed.", "Reduce el número de bloques si es necesario."],
["Optionnel : uniquement si la technique reste propre.", "Optional: only if technique remains clean.", "Opcional: solo si mantienes una técnica limpia."],
["VH · Renforcement général · poussée et tirage", "VH · General strength · push and pull", "VH · Fuerza general · empuje y tracción"],
["Proposition pédagogique VH : deux séries faciles et propres par exercice, sans aller à l’échec. Choisir des variantes adaptées à son expérience.", "VH teaching proposal: two easy, controlled sets per exercise, without going to failure. Choose variations suited to your experience.", "Propuesta didáctica VH: dos series fáciles y controladas por ejercicio, sin llegar al fallo. Elige variantes adecuadas a tu experiencia."],
["Échauffement des épaules", "Shoulder warm-up", "Calentamiento de hombros"],
["Mouvements contrôlés, sans douleur.", "Controlled movements, without pain.", "Movimientos controlados y sin dolor."],
["Tirage horizontal adapté", "Adapted horizontal row", "Remo horizontal adaptado"],
["Choisir une variante maîtrisée, garder le tronc stable.", "Choose a variation you can control and keep the trunk stable.", "Elige una variante que controles y mantén estable el tronco."],
["Pompes adaptées", "Adapted push-ups", "Flexiones adaptadas"],
["Incliner les mains ou réduire l’amplitude si nécessaire.", "Raise your hands or reduce the range if needed.", "Eleva las manos o reduce el recorrido si es necesario."],
["Rotation externe avec élastique", "Band external rotation", "Rotación externa con banda elástica"],
["Faible résistance, geste lent et sans douleur.", "Light resistance, slow movement and no pain.", "Poca resistencia, movimiento lento y sin dolor."],
["Noter la variante et l’effort perçu.", "Record the variation and perceived effort.", "Anota la variante y el esfuerzo percibido."],
["VH · Contrôle du tronc · séance courte", "VH · Trunk control · short session", "VH · Control del tronco · sesión corta"],
["Proposition pédagogique VH : travail de contrôle du tronc à faible volume, sans séries à l’échec. Adapter les variantes et interrompre si la posture se dégrade.", "VH teaching proposal: low-volume trunk-control work, without sets to failure. Adapt variations and stop if posture deteriorates.", "Propuesta didáctica VH: trabajo de control del tronco con poco volumen, sin series al fallo. Adapta las variantes y detente si se deteriora la postura."],
["Échauffement et mobilité facile", "Warm-up and easy mobility", "Calentamiento y movilidad suave"],
["Mouvements doux et contrôlés.", "Gentle, controlled movements.", "Movimientos suaves y controlados."],
["Planche adaptée", "Adapted plank", "Plancha adaptada"],
["Garder la respiration et un alignement confortable.", "Keep breathing and maintain a comfortable alignment.", "Mantén la respiración y una alineación cómoda."],
["Gainage latéral adapté", "Adapted side plank", "Plancha lateral adaptada"],
["Variante genoux au sol si nécessaire.", "Use the knees-down variation if needed.", "Usa la variante con rodillas apoyadas si es necesario."],
["Dead bug contrôlé", "Controlled dead bug", "Dead bug controlado"],
["Alterner les côtés sans creuser le dos.", "Alternate sides without arching the lower back.", "Alterna los lados sin arquear la zona lumbar."],
["Quatre domaines complémentaires","Four complementary domains","Cuatro ámbitos complementarios"],
["Technique du mouvement","Movement technique","Técnica del movimiento"],
["Sécurité & autonomie","Safety & autonomy","Seguridad y autonomía"],
["02 · Technique","02 · Technique","02 · Técnica"],
["03 · Mental","03 · Mental","03 · Mental"],
["04 · Sécurité","04 · Safety","04 · Seguridad"],
["5 dimensions · autoévaluation VH","5 dimensions · VH self-assessment","5 dimensiones · autoevaluación VH"],
["Matrice contextualisée","Contextualised matrix","Matriz contextualizada"],
["La carte de mes capacités","My climber capability map","Mi mapa de capacidades"],
["MY PROGRESS · PROFIL DU GRIMPEUR","MY PROGRESS · CLIMBER PROFILE","MY PROGRESS · PERFIL DEL ESCALADOR"],
["Physique · technique · mental, réunis sur une même toile.","Physical · technical · mental, brought together in one radar.","Físico · técnico · mental, reunidos en un mismo radar."],
["Pas encore évalué","Not assessed yet","Aún sin evaluar"],
["Aucun objectif associé","No linked goal","Sin objetivo asociado"],
["Ajoutez un objectif chiffré pour positionner cette mesure sur le radar.","Add a quantified goal to position this measurement on the radar.","Añade un objetivo cuantificado para situar esta medición en el radar."],
["Ce radar n’est pas une note globale ni un classement. Les axes physiques sont rapportés à votre propre cible chiffrée (5 = cible atteinte), sans percentile. Les axes techniques et mentaux viennent d’auto-évaluations sur 5, non validées comme tests objectifs. Les objectifs sont des cibles personnelles, pas des seuils scientifiques.","This radar is not an overall score or a ranking. Physical axes are scaled to your own numeric target (5 = target reached), not to a percentile. Technical and mental axes come from 1–5 self-assessments that are not validated objective tests. Goals are personal targets, not scientific thresholds.","Este radar no es una puntuación global ni una clasificación. Los ejes físicos se escalan según tu propio objetivo numérico (5 = objetivo alcanzado), no según percentiles. Los ejes técnicos y mentales proceden de autoevaluaciones de 1 a 5 que no son pruebas objetivas validadas. Los objetivos son personales, no umbrales científicos."],
["Commencez par renseigner un test physique ou une auto-évaluation technique/mentale. Les axes physiques ne sont affichés qu’une fois un objectif chiffré défini.","Start by recording a physical test or a technical/mental self-assessment. Physical axes are plotted only once a numeric personal target has been set.","Empieza registrando un test físico o una autoevaluación técnica/mental. Los ejes físicos solo se representan cuando se ha definido un objetivo personal cuantificado."],
["axes avec une donnée actuelle","axes with a current measurement","ejes con un dato actual"],
["objectifs de capacité définis.","capacity goals defined.","objetivos de capacidad definidos."],
["compétences auto-positionnées dans la dernière matrice.","skills self-assessed in the latest matrix.","competencias autoevaluadas en la última matriz."],
["Ouvrir la matrice →","Open the matrix →","Abrir la matriz →"],
["Auto-évaluation technique","Technical self-assessment","Autoevaluación técnica"],
["Auto-évaluation mentale","Mental self-assessment","Autoevaluación mental"],
["Définir un objectif de capacité","Set a capacity goal","Definir un objetivo de capacidad"],
["Capacité à suivre (facultatif)","Capacity to track (optional)","Capacidad que seguir (opcional)"],
["Aucune capacité associée","No linked capacity","Ninguna capacidad asociada"],
["Lie cet objectif à un axe du radar du grimpeur.","Link this goal to an axis on the climber radar.","Vincula este objetivo a un eje del radar del escalador."],
["Cible physique","Physical target","Objetivo físico"],
["Niveau cible (1 à 5)","Target level (1 to 5)","Nivel objetivo (1 a 5)"],
["Saisissez une cible physique supérieure à zéro.","Enter a physical target greater than zero.","Introduce un objetivo físico superior a cero."],
["Choisissez un niveau cible entre 1 et 5.","Choose a target level between 1 and 5.","Elige un nivel objetivo entre 1 y 5."],
["Mental","Mental","Mental"],
["Force maximale des doigts","Maximum finger strength","Fuerza máxima de dedos"],
["Force doigts","Finger strength","Fuerza de dedos"],
["Endurance intermittente des doigts","Intermittent finger endurance","Resistencia intermitente de dedos"],
["Endurance doigts","Finger endurance","Resistencia de dedos"],
["Endurance de traction","Pulling endurance","Resistencia de tracción"],
["Tractions","Pull-ups","Dominadas"],
["Puissance de traction spécifique","Specific pulling power","Potencia específica de tracción"],
["Puissance","Power","Potencia"],
["Endurance spécifique en escalade","Climbing-specific endurance","Resistencia específica de escalada"],
["Endurance escalade","Climbing endurance","Resistencia en escalada"],
["Mobilité spécifique · rock-over","Climbing-specific mobility · rock-over","Movilidad específica · rock-over"],
["Rock-over","Rock-over","Rock-over"],
["Base de soutien et précision des appuis","Support base and foothold precision","Base de apoyo y precisión de pies"],
["Appuis","Foot placements","Apoyos"],
["Transitions et fluidité","Transitions and fluidity","Transiciones y fluidez"],
["Fluidité","Fluidity","Fluidez"],
["Coordination globale","Overall coordination","Coordinación global"],
["Répertoire de solutions gestuelles","Movement solution repertoire","Repertorio de soluciones gestuales"],
["Répertoire","Repertoire","Repertorio"],
["Lecture, tactique et gestion des repos","Route reading, tactics and rest management","Lectura, táctica y gestión de reposos"],
["Confiance perçue","Perceived confidence","Confianza percibida"],
["Appréhension","Apprehension","Aprensión"],
["Pression","Pressure","Presión"],
["Récupération mentale après un essai","Mental recovery after an attempt","Recuperación mental tras un intento"],
["Récupération","Recovery","Recuperación"],
["Puissance de traction · Power slap","Pulling power · power slap","Potencia de tracción · power slap"],
["Endurance spécifique · circuit à cadence constante","Specific endurance · constant-pace circuit","Resistencia específica · circuito a ritmo constante"],
["Rock-over climbing test · ROCT","Rock-over climbing test · ROCT","Prueba de rock-over · ROCT"],
["Test spécifique étudié · variantes intermittentes fiables; protocole à conserver strictement","Studied specific test · reliable intermittent variants; keep the protocol consistent","Test específico estudiado · variantes intermitentes fiables; conservar el protocolo"],
["Test spécifique étudié · fiabilité test-retest élevée; relation au niveau variable selon les études","Studied specific test · high test-retest reliability; relationship with grade varies across studies","Test específico estudiado · fiabilidad test-retest alta; relación con el nivel variable entre estudios"],
["Protocole spécifique prometteur · standardisation et fiabilité terrain encore limitées","Promising specific protocol · field standardisation and reliability remain limited","Protocolo específico prometedor · la estandarización y fiabilidad en campo aún son limitadas"],
["Test spécifique étudié · fiabilité élevée; validité modérée et mesure influencée par la force","Studied specific test · high reliability; moderate validity and score also influenced by strength","Test específico estudiado · fiabilidad alta; validez moderada y resultado también influido por la fuerza"],
["Aucune norme de performance","No performance norm","Sin norma de rendimiento"],
["Échauffement progressif complet","Complete progressive warm-up","Calentamiento progresivo completo"],
["Réglette 30 mm · préhension ouverte · 8 s suspension / 4 s repos","30 mm edge · open grip · 8 s hang / 4 s rest","Regleta de 30 mm · agarre abierto · 8 s suspensión / 4 s descanso"],
["Autre profondeur ou préhension (protocole à préciser)","Different edge depth or grip (specify protocol)","Otra profundidad o agarre (especificar protocolo)"],
["Poutre avec délestage calibré","Fingerboard with calibrated assistance","Multipresa con descarga calibrada"],
["Système de poulie et contrepoids mesuré","Pulley and measured counterweight system","Sistema de polea y contrapeso medido"],
["Traction explosive · bras dominant · départ bras tendus","Explosive pull-up · dominant arm · straight-arm start","Tracción explosiva · brazo dominante · salida con brazos extendidos"],
["Variante à deux mains (à consigner séparément)","Two-hand variation (record separately)","Variante con dos manos (registrar por separado)"],
["Barre/réglette graduée et tapis","Graded bar/edge and mat","Barra/regleta graduada y colchoneta"],
["Structure de mesure de hauteur validée","Validated height-measurement structure","Estructura validada de medición de altura"],
["Circuit fixe · léger dévers · cadence sonore constante","Fixed circuit · slight overhang · constant audible pace","Circuito fijo · ligero desplome · ritmo sonoro constante"],
["Treadwall · vitesse et inclinaison fixes","Treadwall · fixed speed and angle","Treadwall · velocidad e inclinación fijas"],
["Mur/circuit identifié et métronome","Identified wall/circuit and metronome","Muro/circuito identificado y metrónomo"],
["Structure ROCT standardisée","Standardised ROCT structure","Estructura ROCT estandarizada"],
["Installation équivalente avec distances mesurées","Equivalent setup with measured distances","Instalación equivalente con distancias medidas"],
["Réservé aux grimpeurs expérimentés, sans douleur récente aux doigts, poignets ou coudes. Ne pas réaliser en cas de douleur.","For experienced climbers only, with no recent finger, wrist or elbow pain. Do not perform if there is pain.","Solo para escaladores experimentados, sin dolor reciente en dedos, muñecas o codos. No realizar si hay dolor."],
["Version de terrain inspirée des protocoles intermittents publiés : réglette de 30 mm, préhension ouverte, bras tendu, 8 secondes de suspension puis 4 secondes de repos.","Field version inspired by published intermittent protocols: 30 mm edge, open grip, straight arm, 8 seconds hanging followed by 4 seconds rest.","Versión de campo inspirada en protocolos intermitentes publicados: regleta de 30 mm, agarre abierto, brazo extendido, 8 segundos suspendido y 4 segundos de descanso."],
["Conserver la même assistance ou surcharge, la même prise et la même position. Compter uniquement les cycles complets de 8 secondes, sans glissement ni changement de prise.","Keep assistance or added load, hold and position unchanged. Count only complete 8-second cycles, without slipping or changing grip.","Mantén la misma asistencia o carga adicional, presa y posición. Cuenta solo ciclos completos de 8 segundos, sin deslizar ni cambiar el agarre."],
["Arrêter dès qu’un cycle complet ne peut plus être tenu ou si la technique se dégrade. Noter le poids corporel et la charge d’assistance/surcharge dans les remarques.","Stop when a full cycle can no longer be held or technique deteriorates. Record bodyweight and assistance/added load in the notes.","Detente cuando no puedas mantener un ciclo completo o se deteriore la técnica. Anota el peso corporal y la carga de asistencia/adicional en los comentarios."],
["Ne pas comparer cette variante de terrain aux protocoles instrumentés force-temps ou 7 s:3 s. Les unités et les conditions ne sont pas interchangeables.","Do not compare this field variation with instrumented force-time or 7 s:3 s protocols. Units and conditions are not interchangeable.","No compares esta variante de campo con protocolos instrumentados de fuerza-tiempo o 7 s:3 s. Las unidades y condiciones no son intercambiables."],
["La revue Langer et al. (2023) rapporte une fiabilité élevée pour certaines variantes intermittentes, notamment 8:4 s sur 30 mm en préhension ouverte. Les protocoles publiés varient fortement; la relation au niveau dépend du dispositif et du critère d’arrêt.","Langer et al. (2023) report high reliability for some intermittent variants, including 8:4 s on a 30 mm edge with an open grip. Published protocols vary substantially; the relationship with grade depends on equipment and stopping criteria.","La revisión de Langer et al. (2023) informa de alta fiabilidad para algunas variantes intermitentes, incluida la de 8:4 s en regleta de 30 mm con agarre abierto. Los protocolos publicados varían mucho; la relación con el nivel depende del dispositivo y del criterio de parada."],
["Mesurer. Comparer.","Measure. Compare.","Medir. Comparar."],
["Appuis, transitions, coordination, solutions gestuelles et tactique.","Foot placements, transitions, coordination, movement solutions and tactics.","Apoyos, transiciones, coordinación, soluciones gestuales y táctica."],
["Une adaptation VH originale inspirée des catégories du CM-PAT. Elle n’est pas le CM-PAT et n’est pas validée comme test objectif.","An original VH adaptation inspired by CM-PAT categories. It is not the CM-PAT and is not validated as an objective test.","Adaptación original VH inspirada en las categorías del CM-PAT. No es el CM-PAT ni está validada como prueba objetiva."],
["Évaluez votre capacité habituelle dans des passages adaptés à votre niveau : 1 (rarement maîtrisé) à 5 (maîtrisé de façon régulière). Notez le contexte et la discipline.","Rate your usual ability on climbs suited to your level: 1 (rarely controlled) to 5 (consistently controlled). Record context and discipline.","Valora tu capacidad habitual en vías adecuadas a tu nivel: 1 (raramente controlado) a 5 (controlado de forma habitual). Anota el contexto y la disciplina."],
["Rarement","Rarely","Raramente"],
["Régulièrement","Consistently","Habitualmente"],
["Dans votre escalade récente","In your recent climbing","En tu escalada reciente"],
["Ajouter le contexte et les points à travailler","Add context and areas to work on","Añadir contexto y aspectos a trabajar"],
["Quel geste ou quelle situation voulez-vous améliorer ?","Which movement or situation would you like to improve?","¿Qué gesto o situación quieres mejorar?"],
["Enregistrer mon profil technique","Save my technical profile","Guardar mi perfil técnico"],
["Votre profil technique apparaîtra ici","Your technical profile will appear here","Tu perfil técnico aparecerá aquí"],
["Renseignez l’auto-évaluation du mouvement pour observer vos tendances.","Complete the movement self-assessment to track your trends.","Completa la autoevaluación del movimiento para observar tus tendencias."],
["Auto-évaluation VH inspirée de dimensions du CM-PAT · non validée comme mesure objective.","VH self-assessment inspired by CM-PAT dimensions · not validated as an objective measure.","Autoevaluación VH inspirada en dimensiones del CM-PAT · no validada como medida objetiva."],
["Les axes physiques sont rapportés à votre propre cible chiffrée","Physical axes are scaled to your own numeric target","Los ejes físicos se escalan según tu propio objetivo numérico"],
["Autoriser le partage de mes données","Allow sharing my data","Permitir compartir mis datos"],
["Demander une invitation","Request an invitation","Solicitar una invitación"],
["Demande d’invitation","Invitation request","Solicitud de invitación"],
["Demandes d’invitation","Invitation requests","Solicitudes de invitación"],
["Votre invitation est nécessaire","You need an invitation","Necesitas una invitación"],
["My Progress et Beta Climbing utilisent le même accès.","My Progress and Beta Climbing use the same access.","My Progress y Beta Climbing utilizan el mismo acceso."],
["Les nouvelles ascensions restent privées par défaut.","New ascents are private by default.","Las nuevas ascensiones son privadas por defecto."],
["Vous choisissez explicitement si vous souhaitez partager une voie avec la communauté.","You explicitly choose whether to share a route with the community.","Tú decides expresamente si quieres compartir una vía con la comunidad."],
["Vos notes personnelles restent toujours privées.","Your personal notes always remain private.","Tus notas personales siempre permanecen privadas."],
["Quelle est la finalité principale de votre demande ?","What is the main purpose of your request?","¿Cuál es la finalidad principal de tu solicitud?"],
["Suivre ma pratique, mes voies et ma progression personnelle","Track my climbing, routes and personal progress","Seguir mi práctica, mis vías y mi evolución personal"],
["Préparer et suivre mon entraînement","Plan and track my training","Preparar y seguir mi entrenamiento"],
["Bénéficier d’un suivi avec un coach Vertical Horizons","Receive coaching support from Vertical Horizons","Recibir seguimiento de un entrenador de Vertical Horizons"],
["Participer aux sorties et à la communauté Beta Climbing","Join outings and the Beta Climbing community","Participar en las salidas y en la comunidad Beta Climbing"],
["Consulter et contribuer au guide, aux secteurs et aux voies","Browse and contribute to the guide, crags and routes","Consultar y contribuir a la guía, sectores y vías"],
["Autre utilisation","Other use","Otro uso"],
["Précisions (facultatif)","Additional details (optional)","Detalles (opcional)"],
["Envoyer ma demande","Send my request","Enviar mi solicitud"],
["Votre demande a bien été envoyée à Vertical Horizons. Nous reviendrons vers vous après examen.","Your request has been sent to Vertical Horizons. We will get back to you after reviewing it.","Tu solicitud se ha enviado a Vertical Horizons. Nos pondremos en contacto contigo después de revisarla."],
["Votre demande est enregistrée. La notification automatique par e-mail n’est pas encore configurée ; vous pouvez aussi écrire à contact@verticalhorizons.ch.","Your request has been recorded. Automatic email notifications are not configured yet; you can also email contact@verticalhorizons.ch.","Tu solicitud está registrada. Las notificaciones automáticas por correo aún no están configuradas; también puedes escribir a contact@verticalhorizons.ch."],
["Créer le lien d’invitation","Create invitation link","Crear enlace de invitación"],
["Préparer une invitation","Prepare an invitation","Preparar una invitación"],
["Nombre d’essais sur le projet","Project attempts","Intentos sobre el proyecto"],
["Un objectif de capacité nécessite une cible chiffrée personnelle pour apparaître sur le radar.","A capacity goal needs a personal numeric target to appear on the radar.","Un objetivo de capacidad necesita una meta numérica personal para aparecer en el radar."],
["Créer une invitation","Create invitation","Crear invitación"],
["Demandes reçues","Requests received","Solicitudes recibidas"],
["en attente","pending","pendientes"],
["Aucune demande reçue.","No requests received.","No hay solicitudes."],
["Accès administrateur requis.","Administrator access required.","Se requiere acceso de administrador."],
["Invitation créée · valable 14 jours","Invitation created · valid for 14 days","Invitación creada · válida durante 14 días"],
["Une invitation est personnelle, liée à une adresse e-mail, utilisable une fois et valable 14 jours.","An invitation is personal, tied to an email address, single-use and valid for 14 days.","La invitación es personal, está vinculada a un correo electrónico, se utiliza una sola vez y caduca en 14 días."],
["My Progress et Beta Climbing partagent le même accès sur invitation.","My Progress and Beta Climbing share the same invite-only access.","My Progress y Beta Climbing comparten el mismo acceso mediante invitación."],
["Copier le lien","Copy link","Copiar enlace"],
["Lien copié.","Link copied.","Enlace copiado."],
["Copiez le lien manuellement.","Copy the link manually.","Copia el enlace manualmente."],
["Invitation créée. Partagez-la uniquement avec cette personne.","Invitation created. Share it only with this person.","Invitación creada. Compártela solo con esa persona."],
["Impossible de créer l’invitation.","Could not create the invitation.","No se pudo crear la invitación."],
["Invitation créée","Invitation created","Invitación creada"],
["Approuvée","Approved","Aprobada"],
["Refusée","Rejected","Rechazada"],
["VERTICAL HORIZONS · ACCÈS SUR INVITATION","VERTICAL HORIZONS · INVITATION-ONLY ACCESS","VERTICAL HORIZONS · ACCESO POR INVITACIÓN"],
["Indiquez comment vous souhaitez utiliser My Progress. La demande ne crée pas de compte et ne donne pas automatiquement accès à l’application.","Tell us how you intend to use My Progress. This request does not create an account or automatically grant access to the app.","Indica cómo quieres utilizar My Progress. La solicitud no crea una cuenta ni concede acceso automáticamente a la aplicación."],
["Quels usages envisagez-vous ? (Plusieurs réponses possibles)","Which uses are you interested in? (Select all that apply)","¿Qué usos te interesan? (Puedes elegir varias opciones)"],
["Sélectionnez au moins un usage.","Select at least one use.","Selecciona al menos un uso."],
["Votre demande est enregistrée, mais la notification e-mail n’a pas été envoyée. Vous pouvez aussi écrire à contact@verticalhorizons.ch.","Your request is recorded, but the email notification was not sent. You can also email contact@verticalhorizons.ch.","Tu solicitud está registrada, pero no se ha enviado la notificación por correo. También puedes escribir a contact@verticalhorizons.ch."],
["Votre demande est enregistrée, mais le service e-mail a refusé l’envoi. Nous devons vérifier la configuration d’expédition.","Your request is recorded, but the email service rejected the message. We need to check the sending configuration.","Tu solicitud está registrada, pero el servicio de correo ha rechazado el mensaje. Tenemos que revisar la configuración de envío."],
["Adresse e-mail","Email address","Dirección de correo electrónico"],
["Votre expérience, vos attentes ou le projet qui vous amène ici…","Your experience, expectations or the project that brings you here…","Tu experiencia, tus expectativas o el proyecto que te trae aquí…"],
["Fermer","Close","Cerrar"],
["Votre demande a bien été envoyée à Vertical Horizons. Nous reviendrons vers vous après examen.","Your request has been sent to Vertical Horizons. We will get back to you after reviewing it.","Tu solicitud se ha enviado a Vertical Horizons. Nos pondremos en contacto contigo después de revisarla."],
["Votre demande est enregistrée. La notification automatique par e-mail n'est pas encore configurée ; vous pouvez aussi écrire à contact@verticalhorizons.ch.","Your request has been recorded. Automatic email notifications are not configured yet; you can also email contact@verticalhorizons.ch.","Tu solicitud está registrada. Las notificaciones automáticas por correo aún no están configuradas; también puedes escribir a contact@verticalhorizons.ch."],
["APRÈS L'EFFORT", "AFTER EXERCISE", "DESPUÉS DEL ESFUERZO"],
["Repos et récupération", "Rest and recovery", "Descanso y recuperación"],
["Accorder au corps un temps de récupération adapté après chaque séance. Prévoir généralement 48 heures ou davantage entre deux séances intenses de force des doigts, en adaptant ce délai à la récupération individuelle. Accorder une récupération complète entre les tentatives maximales.", "Allow the body enough time to recover after each session. As a general guide, leave 48 hours or more between intense finger-strength sessions, adjusting this interval to individual recovery. Allow full recovery between maximal attempts.", "Dar al cuerpo tiempo suficiente para recuperarse después de cada sesión. Como orientación general, dejar 48 horas o más entre sesiones intensas de fuerza de dedos y adaptar el intervalo a la recuperación individual. Recuperarse por completo entre intentos máximos."],
["SÉCURITÉ & LIMITES", "SAFETY & LIMITATIONS", "SEGURIDAD Y LÍMITES"],
["Arrêter immédiatement en cas de douleur aiguë ou d'irritation articulaire. Ne jamais tester une zone douloureuse ou récemment blessée. Respecter les précautions de chaque protocole : échauffement obligatoire avant toute charge, maintien contrôlé sans à-coup, récupération complète entre essais. Les résultats de la batterie ne constituent pas un diagnostic médical ni une classification du niveau d'escalade. Chaque progression est individuelle et dépend du protocole, du matériel et du contexte.", "Stop immediately if you feel sharp pain or joint irritation. Never test an area that is painful or recently injured. Follow each protocol's precautions: warm up before applying any load, hold in a controlled manner without jerking, and recover fully between attempts. The battery results are not a medical diagnosis or a classification of climbing ability. Progress is individual and depends on the protocol, equipment and context.", "Detente inmediatamente si aparece dolor agudo o irritación articular. No pruebes una zona dolorida o lesionada recientemente. Respeta las precauciones de cada protocolo: calienta antes de aplicar carga, mantén la posición de forma controlada y sin tirones, y recupera por completo entre intentos. Los resultados de la batería no son un diagnóstico médico ni una clasificación del nivel de escalada. La progresión es individual y depende del protocolo, el material y el contexto."],
["ÉTAT DES CONNAISSANCES", "STATE OF THE EVIDENCE", "ESTADO DE LA EVIDENCIA"],
["Les protocoles de cette bibliothèque s'appuient sur la littérature scientifique disponible (revues systématiques 2023-2025) et sur l'expérience pratique Vertical Horizons. Chaque fiche indique le niveau de preuve (usage documenté, exploratoire, proposition VH) et les limitations connues (dépendance au dispositif, variabilité inter-individuelle, absence de validation clinique). Les formats chiffrés sont des exemples de départ, pas des seuils scientifiques ni des prescriptions individuelles. Ces propositions ne remplacent pas une évaluation personnalisée.", "The protocols in this library draw on the available scientific literature (systematic reviews from 2023–2025) and Vertical Horizons' practical experience. Each card indicates its evidence level (documented use, exploratory, or VH proposal) and known limitations (equipment dependence, individual variability, or lack of clinical validation). Numerical formats are starting examples, not scientific thresholds or individual prescriptions. These proposals do not replace an individual assessment.", "Los protocolos de esta biblioteca se basan en la literatura científica disponible (revisiones sistemáticas de 2023–2025) y en la experiencia práctica de Vertical Horizons. Cada ficha indica el nivel de evidencia (uso documentado, exploratorio o propuesta VH) y las limitaciones conocidas (dependencia del material, variabilidad individual o falta de validación clínica). Los formatos numéricos son ejemplos iniciales, no umbrales científicos ni prescripciones individuales. Estas propuestas no sustituyen una evaluación individual."],
["Comment l'aborder", "How to approach it", "Cómo abordarlo"],
["Noter la difficulté et la récupération.", "Note the difficulty and recovery.", "Anota la dificultad y la recuperación."],
["PROFIL DE RÉFÉRENCE · AVANT LES TESTS","REFERENCE PROFILE · BEFORE TESTS","PERFIL DE REFERENCIA · ANTES DE LOS TESTS"],
["Profil standard :","Standard profile:","Perfil estándar:"],
["grimpeur régulier (environ 2 séances d’escalade par semaine), sans entraînement structuré préalable et sans douleur actuelle. Ces séances sont des exemples de départ, pas un programme personnalisé.","a regular climber (around 2 climbing sessions per week), with no previous structured training and no current pain. These sessions are starting examples, not an individual programme.","un escalador habitual (unas 2 sesiones de escalada por semana), sin experiencia previa de entrenamiento estructurado y sin dolor actual. Estas sesiones son ejemplos iniciales, no un programa personalizado."],
["Après les tests physiques de My Progress, les exercices, les charges, le volume, l’intensité, les temps de repos et les priorités devront être adaptés à vos résultats.","After the My Progress physical tests, exercises, loads, volume, intensity, rest periods and priorities must be adapted to your results.","Después de los tests físicos de My Progress, habrá que adaptar los ejercicios, las cargas, el volumen, la intensidad, los descansos y las prioridades a tus resultados."],
["Choisissez une seule proposition à la fois. Notez l’effort réel, la qualité des mouvements et la récupération. Après les tests, les séances seront ajustées à vos capacités mesurées plutôt qu’à ce profil standard.","Choose one proposal at a time. Record actual effort, movement quality and recovery. After testing, sessions will be adjusted to your measured abilities rather than this standard profile.","Elige una sola propuesta cada vez. Anota el esfuerzo real, la calidad de los movimientos y la recuperación. Después de los tests, las sesiones se ajustarán a tus capacidades medidas y no a este perfil estándar."],
["Exemples pour un profil standard","Examples for a standard profile","Ejemplos para un perfil estándar"],
["Durée indicative :","Indicative duration:","Duración orientativa:"],
["Profil standard · escalade régulière, sans plan structuré","Standard profile · regular climbing, no structured plan","Perfil estándar · escalada habitual, sin plan estructurado"],
["Après une base aérobie · effort contrôlé","After building an aerobic base · controlled effort","Después de una base aeróbica · esfuerzo controlado"],
["Profil standard · renforcement complémentaire","Standard profile · supplementary strength work","Perfil estándar · fuerza complementaria"],
["Profil standard · séance courte de complément","Standard profile · short supplementary session","Perfil estándar · sesión complementaria corta"],
["Pas de séance automatique · individualisation après les tests","No automatic session · individualise after testing","Sin sesión automática · individualizar después de los tests"],
["Tous niveaux · récupération légère","All levels · light recovery","Todos los niveles · recuperación suave"],
["35–40 min","35–40 min","35–40 min"],
["40–45 min","40–45 min","40–45 min"],
["30–35 min","30–35 min","30–35 min"],
["15–20 min","15–20 min","15–20 min"],
["12–15 min","12–15 min","12–15 min"],
["À déterminer après les tests","To be determined after testing","A determinar después de los tests"],
["RPE 3–4/10 · respiration contrôlée et conversation possible","RPE 3–4/10 · controlled breathing and able to talk","RPE 3–4/10 · respiración controlada y posibilidad de hablar"],
["RPE 5–6/10 · 3 répétitions propres, sans échec","RPE 5–6/10 · 3 clean repetitions, no failure","RPE 5–6/10 · 3 repeticiones limpias, sin llegar al fallo"],
["RPE 5–6/10 · garder 2–3 répétitions en réserve","RPE 5–6/10 · keep 2–3 reps in reserve","RPE 5–6/10 · deja 2–3 repeticiones en reserva"],
["RPE 4/10 · posture stable et respiration libre","RPE 4/10 · stable posture and free breathing","RPE 4/10 · postura estable y respiración libre"],
["Aucune charge ni suspension standard proposée","No standard load or hang is prescribed","No se propone ninguna carga ni suspensión estándar"],
["RPE 1–2/10 · aucun mouvement douloureux","RPE 1–2/10 · no painful movement","RPE 1–2/10 · ningún movimiento debe doler"],
["Mur avec traversée ou circuit continu facile, chronomètre","Wall with an easy continuous traverse or circuit, and a timer","Muro con travesía o circuito continuo fácil y cronómetro"],
["Circuit connu sur mur ou bloc facile, chronomètre","Familiar wall or easy bouldering circuit, and a timer","Circuito conocido de muro o bloque fácil y cronómetro"],
["Élastique, barre basse ou support stable, tapis","Resistance band, low bar or stable support, mat","Banda elástica, barra baja o apoyo estable, esterilla"],
["Tapis ou sol stable, chronomètre","Mat or stable floor, timer","Esterilla o suelo estable, cronómetro"],
["Aucun matériel à charger avant l’évaluation de départ","No equipment to load before the initial assessment","No cargar ningún material antes de la evaluación inicial"],
["Sol stable, mur ou tapis","Stable floor, wall or mat","Suelo estable, pared o esterilla"],
["Construire une base aérobie spécifique en maintenant une escalade facile et fluide, sans accumuler de forte fatigue dans les avant-bras.","Build a climbing-specific aerobic base with easy, fluid climbing, without accumulating heavy forearm fatigue.","Construir una base aeróbica específica escalando de forma fácil y fluida, sin acumular mucha fatiga en los antebrazos."],
["Apprendre à répéter de courts efforts modérés à soutenus avec une récupération complète, sans travailler à l’échec.","Learn to repeat short moderate-to-hard efforts with full recovery, without going to failure.","Aprender a repetir esfuerzos cortos de intensidad moderada a alta con recuperación completa, sin llegar al fallo."],
["Ajouter une courte séance de poussée, de tirage et de contrôle des épaules à la pratique régulière de l’escalade.","Add a short session of pushing, pulling and shoulder control to regular climbing.","Añadir una sesión corta de empuje, tracción y control de hombros a la práctica habitual de escalada."],
["Améliorer le contrôle du bassin et du tronc pour mieux coordonner les appuis, sans transformer le gainage en test maximal.","Improve pelvic and trunk control to coordinate footholds, without turning core work into a maximal test.","Mejorar el control de la pelvis y el tronco para coordinar mejor los apoyos, sin convertir el trabajo de core en un test máximo."],
["Déterminer d’abord si un travail spécifique des doigts est pertinent et quelle modalité serait tolérable; aucune charge standard ne peut être déduite du seul niveau de grimpe.","First determine whether specific finger training is appropriate and what type would be tolerable; no standard load can be inferred from climbing grade alone.","Primero hay que determinar si conviene entrenar los dedos y qué modalidad sería tolerable; el grado de escalada por sí solo no permite deducir una carga estándar."],
["Réaliser une courte routine de mobilité douce après une journée chargée ou lors d’une journée facile, sans chercher à gagner de l’amplitude à tout prix.","Do a short, gentle mobility routine after a demanding day or on an easy day, without forcing extra range of motion.","Realizar una rutina breve y suave de movilidad después de un día exigente o en un día fácil, sin forzar la amplitud."],
["Échauffement : 10 min d’escalade très facile, puis 2 passages de 1 min en augmentant progressivement l’amplitude.","Warm-up: 10 min of very easy climbing, then 2 one-minute bouts, gradually increasing the range of movement.","Calentamiento: 10 min de escalada muy fácil y después 2 bloques de 1 min aumentando progresivamente la amplitud."],
["Choisir une traversée ou un circuit connu nettement sous son niveau habituel : effort perçu 3–4/10, respiration contrôlée et possibilité de parler.","Choose a familiar traverse or circuit well below your usual level: perceived effort 3–4/10, controlled breathing and able to talk.","Elige una travesía o circuito conocido claramente por debajo de tu nivel habitual: esfuerzo percibido 3–4/10, respiración controlada y posibilidad de hablar."],
["Réaliser 3 passages de 4 min de mouvement continu. Récupérer 3 min entre les passages, sans grimper pendant le repos.","Complete 3 bouts of 4 min of continuous movement. Rest for 3 min between bouts without climbing.","Realiza 3 bloques de 4 min de movimiento continuo. Descansa 3 min entre bloques, sin escalar durante la pausa."],
["Arrêter ou réduire à 2–3 min si les avant-bras se chargent nettement ou si les pieds deviennent imprécis; terminer par 5 min faciles.","Stop or reduce to 2–3 min if the forearms become heavily pumped or foot placements lose precision; finish with 5 easy minutes.","Detente o reduce a 2–3 min si los antebrazos se cargan mucho o los pies pierden precisión; termina con 5 min fáciles."],
["Réserver cette séance à un grimpeur déjà habitué à grimper régulièrement et qui tolère bien les séances faciles; commencer par 12–15 min d’échauffement progressif.","Use this session only if you already climb regularly and tolerate easy sessions well; start with 12–15 min of progressive warm-up.","Reserva esta sesión para alguien que ya escala habitualmente y tolera bien las sesiones fáciles; empieza con 12–15 min de calentamiento progresivo."],
["Choisir un circuit déjà maîtrisé, sans mouvement maximal, sans prise douloureuse et sans passage qui oblige à sauter.","Choose a familiar circuit, with no maximal move, painful hold or section that requires jumping.","Elige un circuito conocido, sin movimientos máximos, presas dolorosas ni pasos que obliguen a saltar."],
["Réaliser 3 passages de 45 s à RPE 5–6/10, puis récupérer 4 min complètes entre les passages.","Complete 3 bouts of 45 s at RPE 5–6/10, then take 4 full minutes of rest between bouts.","Realiza 3 bloques de 45 s a RPE 5–6/10 y descansa 4 min completos entre bloques."],
["Arrêter après 2 passages si la précision des pieds, la coordination ou la maîtrise de l’effort diminuent. Ne pas ajouter de répétition pour compenser.","Stop after 2 bouts if foot precision, coordination or effort control deteriorates. Do not add a repetition to make up for it.","Detente después de 2 bloques si disminuyen la precisión de los pies, la coordinación o el control del esfuerzo. No añadas otra repetición para compensar."],
["Faire 5 min de mobilisation des épaules et des poignets, puis une série facile de chaque mouvement.","Do 5 min of shoulder and wrist mobility, then one easy set of each movement.","Haz 5 min de movilidad de hombros y muñecas y después una serie fácil de cada movimiento."],
["Tirage horizontal avec élastique ou barre basse : 2 × 8–10 répétitions, repos 90 s.","Horizontal row with a band or low bar: 2 × 8–10 reps, rest 90 s.","Remo horizontal con banda o barra baja: 2 × 8–10 repeticiones, descanso de 90 s."],
["Pompes inclinées sur un support stable (ou au sol si la variante est maîtrisée) : 2 × 8 répétitions, repos 90 s.","Incline push-ups on a stable support (or on the floor if mastered): 2 × 8 reps, rest 90 s.","Flexiones inclinadas sobre un apoyo estable (o en el suelo si dominas la variante): 2 × 8 repeticiones, descanso de 90 s."],
["Rotation externe avec élastique : 2 × 12 répétitions par côté, repos 60 s. Terminer sans aller à l’échec.","Band external rotation: 2 × 12 reps per side, rest 60 s. Finish well before failure.","Rotación externa con banda: 2 × 12 repeticiones por lado, descanso de 60 s. Termina sin llegar al fallo."],
["Préparer le corps pendant 3 min avec des mouvements faciles du tronc et des hanches.","Warm up for 3 min with easy trunk and hip movements.","Prepara el cuerpo durante 3 min con movimientos fáciles de tronco y cadera."],
["Planche ventrale sur les avant-bras : 2 × 20 s, repos 45 s.","Front plank on forearms: 2 × 20 s, rest 45 s.","Plancha frontal sobre antebrazos: 2 × 20 s, descanso de 45 s."],
["Gainage latéral : 2 × 15 s de chaque côté, repos 45 s entre les séries.","Side plank: 2 × 15 s per side, rest 45 s between sets.","Plancha lateral: 2 × 15 s por lado, descanso de 45 s entre series."],
["Dead bug : 2 × 8 répétitions par côté, repos 45 s. Arrêter chaque série avant de perdre le contrôle du bassin.","Dead bug: 2 × 8 reps per side, rest 45 s. End each set before losing pelvic control.","Dead bug: 2 × 8 repeticiones por lado, descanso de 45 s. Termina cada serie antes de perder el control de la pelvis."],
["Ne pas commencer les suspensions lestées, les suspensions maximales ou le campus simplement parce que l’on grimpe régulièrement.","Do not start weighted hangs, maximal hangs or campus-board training just because you climb regularly.","No empieces con suspensiones lastradas, máximas o campus solo porque escales habitualmente."],
["Réaliser d’abord les tests de My Progress dans les conditions prévues, sans les transformer en séance d’entraînement.","First complete the My Progress tests under their prescribed conditions; do not turn them into a training session.","Primero realiza los tests de My Progress en las condiciones previstas; no los conviertas en una sesión de entrenamiento."],
["Examiner les résultats avec l’historique de grimpe, l’expérience de poutre, la récupération et les éventuelles douleurs récentes.","Review the results alongside climbing history, hangboard experience, recovery and any recent pain.","Revisa los resultados junto con el historial de escalada, la experiencia en multipresa, la recuperación y posibles dolores recientes."],
["Décider ensuite si un entraînement des doigts est nécessaire et définir une prise, une préhension, une charge et une progression adaptées. En cas de douleur, ne pas charger.","Then decide whether finger training is needed and define a suitable hold, grip, load and progression. Do not load the fingers if there is pain.","Después decide si hace falta entrenar los dedos y define una presa, una prensión, una carga y una progresión adecuadas. No cargues los dedos si hay dolor."],
["Mobiliser poignets et épaules pendant 3 min avec des cercles et des mouvements contrôlés, sans forcer.","Mobilise wrists and shoulders for 3 min with circles and controlled movements, without forcing the range.","Moviliza muñecas y hombros durante 3 min con círculos y movimientos controlados, sin forzar."],
["Faire 2 × 8 rotations thoraciques lentes de chaque côté, avec 30 s de repos.","Do 2 × 8 slow thoracic rotations per side, with 30 s rest.","Haz 2 × 8 rotaciones torácicas lentas por lado, con 30 s de descanso."],
["Faire 2 × 8 mobilisations de hanches et de chevilles de chaque côté, dans une amplitude confortable.","Do 2 × 8 hip and ankle mobility movements per side, within a comfortable range.","Haz 2 × 8 movilizaciones de cadera y tobillo por lado, dentro de un rango cómodo."],
["Terminer par 2–3 min de respiration calme et noter la fatigue ou les douleurs éventuelles.","Finish with 2–3 min of calm breathing and note any fatigue or pain.","Termina con 2–3 min de respiración tranquila y anota la fatiga o posibles molestias."],
["La séance doit rester facile : garder une marge nette, respirer régulièrement, relâcher les mains et conserver une pose de pieds précise du début à la fin.","Keep the session easy: maintain a clear reserve, breathe steadily, relax the hands and place the feet precisely throughout.","La sesión debe seguir siendo fácil: deja margen, respira con regularidad, relaja las manos y coloca los pies con precisión de principio a fin."],
["La dernière répétition doit ressembler à la première. Garder une réserve, des mouvements contrôlés et une respiration qui redevient normale pendant le repos.","The last repetition should look like the first. Keep some reserve, move with control and let breathing return to normal during rest.","La última repetición debe parecerse a la primera. Mantén margen, movimientos controlados y recupera una respiración normal durante el descanso."],
["Garder le tronc stable, les épaules contrôlées et une amplitude confortable. Choisir une variante qui laisse 2–3 répétitions possibles à la fin de chaque série.","Keep the trunk stable, control the shoulders and use a comfortable range. Choose a variation that leaves 2–3 reps in reserve at the end of each set.","Mantén el tronco estable, controla los hombros y usa un rango cómodo. Elige una variante que permita hacer 2–3 repeticiones más al terminar cada serie."],
["Respirer pendant chaque répétition, garder le bassin stable et réduire la durée ou l’amplitude dès que le dos se creuse ou que le corps tourne.","Breathe throughout each repetition, keep the pelvis stable and reduce duration or range as soon as the back arches or the body rotates.","Respira durante cada repetición, mantén la pelvis estable y reduce la duración o el rango si arqueas la espalda o giras el cuerpo."],
["Les doigts et les tissus qui les entourent doivent s’adapter progressivement. Le grade habituel ne suffit pas à définir une charge sûre ni utile.","The fingers and surrounding tissues need gradual adaptation. Your usual climbing grade is not enough to determine a safe or useful load.","Los dedos y los tejidos que los rodean necesitan adaptarse progresivamente. Tu grado habitual no basta para definir una carga segura o útil."],
["Rester loin de la douleur, ne pas rebondir et ne pas chercher à gagner l’amplitude en forçant. La routine doit laisser une sensation de facilité.","Stay well clear of pain, do not bounce or force extra range. The routine should feel easy.","Mantente lejos del dolor, no rebotes ni fuerces la amplitud. La rutina debe resultar fácil."],
["Laisser idéalement une journée facile avant une nouvelle séance exigeante. Au début, ne modifier qu’un paramètre à la fois : durée, intensité ou nombre de passages.","Ideally leave an easy day before another demanding session. At first, change only one variable at a time: duration, intensity or number of bouts.","Deja idealmente un día suave antes de otra sesión exigente. Al principio, cambia solo una variable cada vez: duración, intensidad o número de bloques."],
["Laisser au moins 48 h avant une autre séance intense d’escalade ou de renforcement. Si la fatigue persiste le lendemain, remplacer la prochaine séance dure par une séance facile ou du repos.","Leave at least 48 h before another intense climbing or strength session. If fatigue remains the next day, replace the next hard session with easy climbing or rest.","Deja al menos 48 h antes de otra sesión intensa de escalada o fuerza. Si la fatiga persiste al día siguiente, cambia la siguiente sesión dura por escalada fácil o descanso."],
["Commencer par une séance de renforcement par semaine. Laisser environ 48 h avant de solliciter fortement les mêmes groupes musculaires; ajuster si les séances d’escalade sont déjà exigeantes.","Start with one strength session per week. Leave about 48 h before heavily loading the same muscle groups; adjust if climbing sessions are already demanding.","Empieza con una sesión de fuerza por semana. Deja unas 48 h antes de volver a cargar intensamente los mismos grupos musculares; ajusta si las sesiones de escalada ya son exigentes."],
["Une ou deux séances courtes par semaine suffisent comme point de départ. Éviter de placer ce travail juste avant une séance d’escalade exigeante si le tronc est encore fatigué.","One or two short sessions per week are enough to start. Avoid doing this just before a demanding climbing session if the trunk is still tired.","Una o dos sesiones cortas por semana son suficientes al principio. Evita hacer este trabajo justo antes de una sesión exigente de escalada si el tronco sigue fatigado."],
["La fréquence et les repos ne seront définis qu’après les tests et l’analyse de la charge totale d’escalade. Ne pas ajouter ce travail à une semaine déjà exigeante.","Frequency and rest will only be defined after testing and reviewing total climbing load. Do not add this work to an already demanding week.","La frecuencia y los descansos se definirán después de los tests y de analizar la carga total de escalada. No añadas este trabajo a una semana ya exigente."],
["Cette routine peut être réalisée les jours faciles, mais ne remplace ni le sommeil ni une journée de repos lorsque la fatigue s’accumule.","This routine can be done on easy days, but it does not replace sleep or a rest day when fatigue builds up.","Esta rutina puede hacerse en días suaves, pero no sustituye al sueño ni a un día de descanso cuando se acumula la fatiga."],
["Le format 3 × 4 min est un exemple de départ, pas une dose validée pour tous. Le choix du circuit et la continuité des prises modifient fortement la difficulté; réduire la durée si la qualité baisse.","The 3 × 4 min format is a starting example, not a dose validated for everyone. Circuit choice and hold continuity strongly affect difficulty; reduce duration if quality drops.","El formato 3 × 4 min es un ejemplo inicial, no una dosis validada para todos. El circuito y la continuidad de las presas cambian mucho la dificultad; reduce la duración si baja la calidad."],
["Cette séance n’est pas le premier entraînement à introduire. C’est un exemple standard à utiliser seulement si la base facile est bien tolérée; le volume devra être ajusté après les tests et selon la récupération.","This should not be the first training session introduced. It is a standard example to use only after easy training is well tolerated; volume must be adjusted after testing and according to recovery.","Esta no debería ser la primera sesión que se introduce. Es un ejemplo estándar que solo se debe usar cuando se tolera bien el trabajo fácil; el volumen deberá ajustarse después de los tests y según la recuperación."],
["Le renforcement général complète l’escalade, mais ne garantit pas la prévention des blessures. Les variantes et le volume doivent être ajustés à la technique, au matériel et aux résultats des tests.","General strength work complements climbing but does not guarantee injury prevention. Variations and volume must be adjusted to technique, equipment and test results.","El trabajo de fuerza general complementa la escalada, pero no garantiza prevenir lesiones. Las variantes y el volumen deben ajustarse a la técnica, el material y los resultados de los tests."],
["Ce travail est général : il ne prédit pas le niveau en escalade et ne remplace pas l’observation des mouvements sur le mur. Le volume sera revu après les tests.","This is general training: it does not predict climbing level and cannot replace observing movement on the wall. Volume will be reviewed after testing.","Este trabajo es general: no predice el nivel de escalada ni sustituye la observación de los movimientos en el muro. El volumen se revisará después de los tests."],
["Cette fiche est informative et ne propose volontairement aucune séance automatique. Les tests ne suffisent pas, à eux seuls, à autoriser une charge maximale; la douleur ou une blessure récente nécessitent de suspendre le travail spécifique.","This card is informational and deliberately offers no automatic session. Tests alone do not justify maximal loading; pain or a recent injury means specific training should be suspended.","Esta ficha es informativa y no propone deliberadamente ninguna sesión automática. Los tests por sí solos no justifican cargas máximas; el dolor o una lesión reciente requieren suspender el trabajo específico."],
["La routine peut améliorer le confort et la familiarité avec les mouvements, mais ne garantit pas de prévenir les blessures ni d’augmenter les performances. Adapter après les tests si une limitation est observée.","This routine may improve comfort and familiarity with movement, but does not guarantee injury prevention or better performance. Adapt after testing if a limitation is found.","La rutina puede mejorar la comodidad y la familiaridad con los movimientos, pero no garantiza prevenir lesiones ni mejorar el rendimiento. Adáptala después de los tests si se observa alguna limitación."],
["VH · Intervalles contrôlés · 3 × 45 s","VH · Controlled intervals · 3 × 45 s","VH · Intervalos controlados · 3 × 45 s"],
["VH · Mobilité facile · 12 min","VH · Easy mobility · 12 min","VH · Movilidad suave · 12 min"],
["Séance exemple pour un grimpeur régulier qui commence l’entraînement structuré : 10 min d’échauffement, 3 × 4 min faciles avec 3 min de repos, puis 5 min de retour au calme. À réviser après les tests My Progress.","Example session for a regular climber starting structured training: 10 min warm-up, 3 × 4 min easy climbing with 3 min rest, then 5 min cool-down. Review after the My Progress tests.","Sesión de ejemplo para un escalador habitual que empieza a entrenar de forma estructurada: 10 min de calentamiento, 3 × 4 min de escalada fácil con 3 min de descanso y 5 min de vuelta a la calma. Revisar después de los tests de My Progress."],
["Exemple de progression après une base facile : 12–15 min d’échauffement, 3 × 45 s sur un circuit connu à RPE 5–6/10, avec 4 min de repos, puis retour au calme. À adapter après les tests My Progress.","Example progression after an easy base: 12–15 min warm-up, 3 × 45 s on a familiar circuit at RPE 5–6/10, with 4 min rest, then cool-down. Adapt after the My Progress tests.","Ejemplo de progresión tras una base fácil: 12–15 min de calentamiento, 3 × 45 s en un circuito conocido a RPE 5–6/10, con 4 min de descanso y vuelta a la calma. Adaptar después de los tests de My Progress."],
["Séance exemple de 30–35 min : mobilisation, tirage horizontal 2 × 8–10, pompes 2 × 8 et rotation externe 2 × 12 par côté. Garder 2–3 répétitions en réserve; adapter après les tests.","Example 30–35 min session: mobility, horizontal row 2 × 8–10, push-ups 2 × 8 and external rotation 2 × 12 per side. Keep 2–3 reps in reserve; adapt after testing.","Sesión de ejemplo de 30–35 min: movilidad, remo horizontal 2 × 8–10, flexiones 2 × 8 y rotación externa 2 × 12 por lado. Deja 2–3 repeticiones en reserva; adaptar después de los tests."],
["Séance exemple de 15–20 min : planche 2 × 20 s, gainage latéral 2 × 15 s de chaque côté et dead bug 2 × 8 par côté. Repos 45 s; arrêter avant toute compensation.","Example 15–20 min session: plank 2 × 20 s, side plank 2 × 15 s per side and dead bug 2 × 8 per side. Rest 45 s; stop before compensating.","Sesión de ejemplo de 15–20 min: plancha 2 × 20 s, plancha lateral 2 × 15 s por lado y dead bug 2 × 8 por lado. Descanso de 45 s; parar antes de compensar."],
["Séance exemple de récupération légère : mobilité des poignets et épaules, rotations thoraciques, hanches et chevilles, puis respiration calme. Aucun étirement forcé; adapter après les tests.","Example light recovery session: wrist and shoulder mobility, thoracic rotations, hips and ankles, then calm breathing. No forced stretching; adapt after testing.","Sesión de recuperación suave de ejemplo: movilidad de muñecas y hombros, rotaciones torácicas, caderas y tobillos y respiración tranquila. Sin estiramientos forzados; adaptar después de los tests."],
["Circuit contrôlé · passage 1","Controlled circuit · bout 1","Circuito controlado · bloque 1"],
["Circuit contrôlé · passage 2","Controlled circuit · bout 2","Circuito controlado · bloque 2"],
["Circuit contrôlé · passage 3","Controlled circuit · bout 3","Circuito controlado · bloque 3"],
["Mobilité des poignets et épaules","Wrist and shoulder mobility","Movilidad de muñecas y hombros"],
["Rotations thoraciques","Thoracic rotations","Rotaciones torácicas"],
["Mobilité des hanches et chevilles","Hip and ankle mobility","Movilidad de caderas y tobillos"],
["Respiration et retour au calme","Breathing and cool-down","Respiración y vuelta a la calma"],
["10 min d’escalade très facile et 2 progressions d’une minute.","10 min of very easy climbing and two one-minute progressions.","10 min de escalada muy fácil y dos progresiones de un minuto."],
["RPE 3–4/10; garder une respiration contrôlée et des pieds précis.","RPE 3–4/10; keep breathing controlled and foot placements precise.","RPE 3–4/10; mantén la respiración controlada y los apoyos precisos."],
["Répéter à la même intensité; récupérer 3 min avant ce passage.","Repeat at the same intensity; rest 3 min before this bout.","Repite a la misma intensidad; descansa 3 min antes de este bloque."],
["Ne faire ce troisième passage que si la technique et la respiration restent stables.","Do this third bout only if technique and breathing remain stable.","Haz este tercer bloque solo si la técnica y la respiración siguen estables."],
["5 min faciles puis noter le RPE, la durée réellement tenue et les sensations.","5 easy minutes, then record RPE, actual time completed and how it felt.","5 min fáciles y después anota el RPE, el tiempo realmente completado y las sensaciones."],
["12 min d’escalade facile, puis quelques mouvements progressivement plus engagés.","12 min of easy climbing, then a few progressively more demanding moves.","12 min de escalada fácil y después algunos movimientos progresivamente más exigentes."],
["RPE 5–6/10, circuit connu et mouvements propres.","RPE 5–6/10, familiar circuit and clean movement.","RPE 5–6/10, circuito conocido y movimientos limpios."],
["Récupérer 4 min complètes et conserver la qualité du premier passage.","Take 4 full minutes of rest and maintain the quality of the first bout.","Descansa 4 min completas y conserva la calidad del primer bloque."],
["Optionnel : arrêter après deux passages si la technique se dégrade.","Optional: stop after two bouts if technique deteriorates.","Opcional: termina después de dos bloques si la técnica empeora."],
["5 min de mobilisation progressive, sans douleur.","5 min of progressive mobility, without pain.","5 min de movilidad progresiva, sin dolor."],
["2 × 8–10 répétitions; garder le tronc stable et 2–3 répétitions en réserve.","2 × 8–10 reps; keep the trunk stable and 2–3 reps in reserve.","2 × 8–10 repeticiones; mantén el tronco estable y 2–3 repeticiones en reserva."],
["2 × 8 répétitions; incliner les mains pour conserver une exécution propre.","2 × 8 reps; incline the hands to keep good form.","2 × 8 repeticiones; inclina las manos para mantener una ejecución correcta."],
["2 × 12 par côté avec élastique léger, sans rotation du tronc.","2 × 12 per side with a light band, without trunk rotation.","2 × 12 por lado con banda ligera, sin rotar el tronco."],
["3 min de mouvements faciles pour préparer le tronc et les hanches.","3 min of easy movements to prepare the trunk and hips.","3 min de movimientos fáciles para preparar el tronco y las caderas."],
["2 × 20 s; respirer librement et garder le bassin aligné.","2 × 20 s; breathe freely and keep the pelvis aligned.","2 × 20 s; respira libremente y mantén la pelvis alineada."],
["2 × 15 s de chaque côté; genoux au sol si nécessaire.","2 × 15 s per side; knees on the floor if needed.","2 × 15 s por lado; rodillas en el suelo si hace falta."],
["2 × 8 par côté; alterner sans creuser le bas du dos.","2 × 8 per side; alternate without arching the lower back.","2 × 8 por lado; alterna sin arquear la zona lumbar."],
["3 min de cercles et de mouvements contrôlés, sans douleur.","3 min of circles and controlled movements, without pain.","3 min de círculos y movimientos controlados, sin dolor."],
["2 × 8 de chaque côté, amplitude confortable.","2 × 8 per side, comfortable range of motion.","2 × 8 por lado, con amplitud cómoda."],
["2 × 8 de chaque côté, sans rebond ni compensation.","2 × 8 per side, without bouncing or compensating.","2 × 8 por lado, sin rebotes ni compensaciones."],
["3 min de respiration calme; noter les sensations.","3 min of calm breathing; record how it feels.","3 min de respiración tranquila; anota las sensaciones."],
["Voies et blocs réalisés","Routes and boulders climbed","Vías y bloques realizados"],
["Ajoutez les voies ou blocs de cette séance. Chaque ligne sera enregistrée automatiquement dans votre carnet d’escalade et restera privée par défaut.","Add the routes or boulder problems from this session. Each entry will be saved automatically to your climbing logbook and will remain private by default.","Añade las vías o bloques de esta sesión. Cada entrada se guardará automáticamente en tu carnet de escalada y será privada por defecto."],
["Retirer une voie de l’activité ne la supprime pas du carnet : elle y reste enregistrée.","Removing a route from the activity does not delete it from your logbook; it remains saved there.","Quitar una vía de la actividad no la elimina del carnet: seguirá guardada allí."],
["Ajouter une voie ou un bloc","Add a route or boulder problem","Añadir una vía o un bloque"],
["Voie ou bloc","Route or boulder problem","Vía o bloque"],
["Ajoutez le nom de la voie ou du bloc à la ligne","Enter the route or boulder name on row","Introduce el nombre de la vía o bloque en la fila"],
["Vérifiez la date de l’activité avant d’enregistrer les voies.","Check the activity date before saving routes.","Comprueba la fecha de la actividad antes de guardar las vías."],
["Le lieu de l’activité dépasse 200 caractères et ne peut pas être copié dans le carnet.","The activity location exceeds 200 characters and cannot be copied to the logbook.","El lugar de la actividad supera los 200 caracteres y no se puede copiar al carnet."],
["Le nom d’une voie ne peut pas dépasser 200 caractères.","A route name cannot exceed 200 characters.","El nombre de una vía no puede superar los 200 caracteres."],
["Le degré ne peut pas dépasser 40 caractères.","A grade cannot exceed 40 characters.","El grado no puede superar los 40 caracteres."],
["Le secteur ne peut pas dépasser 160 caractères.","A sector cannot exceed 160 characters.","El sector no puede superar los 160 caracteres."],
["Choisissez une discipline valide pour chaque voie.","Choose a valid discipline for each route.","Elige una disciplina válida para cada vía."],
["Choisissez un résultat valide pour chaque voie.","Choose a valid result for each route.","Elige un resultado válido para cada vía."],
["Choisissez un style d’ascension valide.","Choose a valid climbing style.","Elige un estilo de ascensión válido."],
["Le nombre d’essais doit être compris entre 1 et 999.","The number of attempts must be between 1 and 999.","El número de intentos debe estar entre 1 y 999."],
["Une même voie apparaît plusieurs fois dans cette activité.","The same route appears more than once in this activity.","La misma vía aparece más de una vez en esta actividad."],
["Une voie absente de la liste ?","A route missing from the list?","¿Falta una vía en la lista?"],
["Une activité planifiée ne peut pas contenir de voies déjà réalisées. Enregistrez-la comme réalisée ou retirez les voies.","A planned activity cannot contain routes that have already been climbed. Mark the activity as completed or remove the routes.","Una actividad planificada no puede contener vías ya realizadas. Márcala como realizada o retira las vías."],

['Importer un carnet','Import a logbook','Importar un diario'],
['Ajoutez un export Vertical Life ou un autre carnet : PDF texte, CSV, TSV, Excel ou texte copié depuis un site / Bloc-notes.','Add a Vertical Life export or another logbook: text PDF, CSV, TSV, Excel, or text copied from a website or Notepad.','Añade una exportación de Vertical Life u otro diario: PDF de texto, CSV, TSV, Excel o texto copiado de una web o Bloc de notas.'],
['Choisir un fichier (15 Mo maximum)','Choose a file (15 MB maximum)','Seleccionar un archivo (máximo 15 MB)'],
['Ou coller le texte du carnet','Or paste the logbook text','O pega el texto del diario'],
['Collez ici votre historique de voies et de blocs…','Paste your route and boulder history here…','Pega aquí tu historial de vías y bloques…'],
['Le document est lu dans votre navigateur et n’est pas envoyé au serveur. Les PDF scannés / photographiés ne sont pas encore lus par OCR.','The document is read in your browser and is not uploaded to the server. Scanned or photographed PDFs are not yet processed with OCR.','El documento se lee en tu navegador y no se envía al servidor. Los PDF escaneados o fotografiados todavía no se procesan mediante OCR.'],
['Analyser le carnet','Analyse logbook','Analizar el diario'],
['Vérifiez les lignes détectées et confirmez uniquement les ascensions à importer.','Review the detected rows and confirm only the ascents you want to import.','Revisa las filas detectadas y confirma solo las ascensiones que quieras importar.'],
['Ligne(s) reconnue(s)','Recognised row(s)','Fila(s) identificada(s)'],
['ligne(s) ignorée(s)','row(s) skipped','fila(s) omitida(s)'],
['doublon(s) déjà présents, décochés par défaut','existing duplicate(s), unchecked by default','duplicado(s) ya existente(s), desmarcado(s) por defecto'],
['Vérifiez les champs avant de confirmer. Les dates manquantes doivent être complétées. Les cotations et lieux non détectés restent vides. Les nouvelles fiches cartographiques seront signalées comme « à vérifier ».','Review the fields before confirming. Missing dates must be filled in. Grades and locations that were not detected remain blank. New map entries will be marked for review.','Revisa los campos antes de confirmar. Debes completar las fechas que falten. Los grados y lugares que no se hayan detectado quedarán vacíos. Las nuevas fichas cartográficas se marcarán para revisión.'],
['Importer','Import','Importar'],
['Voie / bloc','Route / boulder','Vía / bloque'],
['Degré','Grade','Grado'],
['Date','Date','Fecha'],
['Falaise','Crag','Escuela'],
['Secteur','Sector','Sector'],
['Région','Region','Región'],
['Essais','Attempts','Intentos'],
['Discipline','Discipline','Disciplina'],
['Résultat','Outcome','Resultado'],
['Style','Style','Estilo'],
['Contrôle','Review','Revisión'],
['Doublon déjà présent','Duplicate already exists','Duplicado ya existente'],
["À vérifier","Needs checking","Pendiente de comprobar"],
['Importer les ascensions sélectionnées','Import selected ascents','Importar las ascensiones seleccionadas'],
['prête(s)','ready','preparada(s)'],
['à corriger','to correct','por corregir'],
['Sélectionnez au moins une ascension.','Select at least one ascent.','Selecciona al menos una ascensión.'],
['ligne(s) sélectionnée(s) ont un nom ou une date invalide. Corrigez-les ou décochez-les.','selected row(s) have an invalid name or date. Correct them or uncheck them.','fila(s) seleccionada(s) tienen un nombre o una fecha no válidos. Corrígelas o desmárcalas.'],
['Le carnet contient plus de 1 000 lignes. Séparez-le en plusieurs fichiers ou importations.','The logbook contains more than 1,000 rows. Split it into several files or imports.','El diario contiene más de 1.000 filas. Divídelo en varios archivos o importaciones.'],
['Ce PDF ne contient pas de texte sélectionnable. Les PDF scannés ou les photos nécessitent une reconnaissance OCR, qui n’est pas encore disponible. Copiez le texte depuis la source ou utilisez un export CSV.','This PDF contains no selectable text. Scanned PDFs and photos require OCR, which is not available yet. Copy the text from the source or use a CSV export.','Este PDF no contiene texto seleccionable. Los PDF escaneados y las fotos necesitan OCR, que todavía no está disponible. Copia el texto desde el origen o utiliza una exportación CSV.'],
['Format non pris en charge. Utilisez un PDF texte, CSV, TSV, TXT ou Excel (.xlsx/.xls).','Unsupported format. Use a text PDF, CSV, TSV, TXT or Excel (.xlsx/.xls).','Formato no compatible. Utiliza un PDF de texto, CSV, TSV, TXT o Excel (.xlsx/.xls).'],
['Import terminé','Import complete','Importación terminada'],
['Les entrées cartographiques sans GPS restent à localiser.','Map entries without GPS coordinates still need to be located.','Las entradas cartográficas sin GPS todavía deben localizarse.'],
['Résultat par défaut : enchaînée.','Default result: completed.','Resultado predeterminado: encadenada.'],
['Discipline par défaut : voie sportive.','Default discipline: sport climbing.','Disciplina predeterminada: vía deportiva.'],
['Date absente : à compléter.','Missing date: fill it in.','Falta la fecha: complétala.'],
['Date non reconnue : à corriger.','Unrecognised date: correct it.','Fecha no reconocida: corrígela.'],
['Cotation absente.','Missing grade.','Falta el grado.'],
['Format non tabulaire : vérifier les champs détectés.','Non-tabular format: check the detected fields.','Formato no tabular: revisa los campos detectados.'],
['Secteur identifié dans un carnet importé. Coordonnées, accès et informations à vérifier.','Sector identified in an imported logbook. Coordinates, access and details need review.','Sector identificado en un diario importado. Hay que revisar coordenadas, acceso e información.'],
['Entrée proposée depuis un carnet importé','Entry proposed from an imported logbook','Entrada propuesta desde un diario importado'],
['Pays','Country','País'],
["Objectif principal de la séance","Main focus of the session","Objetivo principal de la sesión"],
["Choisissez la qualité physique dominante de cette séance. Vous pouvez laisser la séance sans classification.","Choose the main physical quality trained in this session. You can leave the session unclassified.","Elige la cualidad física principal que se trabaja en esta sesión. Puedes dejar la sesión sin clasificar."],
["Force maximale","Max strength","Fuerza máxima"],
["Force-endurance","Strength endurance","Fuerza-resistencia"],
["Continuité (aérobie)","Continuity (aerobic base)","Continuidad (base aeróbica)"],
["Efforts très courts et très intenses, avec récupération complète.","Very short, very intense efforts with full recovery.","Esfuerzos muy cortos y muy intensos, con recuperación completa."],
["Séquences difficiles répétées, avec récupération incomplète.","Repeated hard sequences with incomplete recovery.","Secuencias exigentes repetidas, con recuperación incompleta."],
["Escalade soutenue pendant plusieurs minutes, à intensité contrôlée.","Sustained climbing for several minutes at controlled intensity.","Escalada sostenida durante varios minutos, a intensidad controlada."],
["Volume prolongé à faible intensité, avec peu de pompe.","Longer low-intensity volume with little pump.","Volumen prolongado a baja intensidad, con poca congestión."],
["Comment distinguer les quatre types ?","How do I distinguish the four types?","¿Cómo distingo los cuatro tipos?"],
["Quelques mouvements ou quelques secondes à intensité maximale. Peu d’essais, repos long (souvent 2 à 5 minutes) et recherche de qualité à chaque tentative. Exemples : bloc limite, mouvement maximal, suspensions lourdes.","A few moves or a few seconds at maximum intensity. Use few attempts, long rests (often 2–5 minutes) and focus on quality. Examples: limit bouldering, maximal moves and heavy hangs.","Unos pocos movimientos o segundos a intensidad máxima. Pocos intentos, descansos largos (a menudo de 2 a 5 minutos) y máxima calidad en cada intento. Ejemplos: bloque límite, movimientos máximos y suspensiones lastradas."],
["Efforts soutenus d’environ 30 secondes à 3 minutes, à intensité élevée. La pompe apparaît nettement et les repos restent partiels. Exemples : circuits de blocs, intervalles difficiles ou voies courtes répétées.","Hard efforts of roughly 30 seconds to 3 minutes at high intensity. Pump builds up and rests remain partial. Examples: bouldering circuits, hard intervals or repeated short routes.","Esfuerzos exigentes de unos 30 segundos a 3 minutos, a intensidad alta. Aparece una congestión clara y los descansos son parciales. Ejemplos: circuitos de bloque, intervalos duros o vías cortas repetidas."],
["Voies ou longues séquences généralement de plusieurs minutes, à intensité sous-maximale. La fatigue augmente progressivement ; l’objectif est de maintenir l’effort et de gérer les points de repos.","Routes or long sequences lasting several minutes, usually at submaximal intensity. Fatigue builds progressively; the aim is to sustain the effort and manage rests.","Vías o secuencias largas de varios minutos, normalmente a intensidad submáxima. La fatiga aumenta progresivamente; el objetivo es mantener el esfuerzo y gestionar los reposos."],
["Escalade facile à modérée, en continu ou en longues séries, avec respiration maîtrisée et peu de congestion. Exemples : traversées faciles, voies faciles en volume ou travail ARC.","Easy to moderate climbing, continuously or in long sets, with controlled breathing and little pump. Examples: easy traverses, high-volume easy routes or ARC training.","Escalada fácil o moderada, continua o en series largas, con respiración controlada y poca congestión. Ejemplos: travesías fáciles, volumen de vías fáciles o trabajo ARC."],
["Ces repères sont indicatifs, pas des seuils fixes. Une séance peut solliciter plusieurs qualités : choisissez l’objectif dominant. Pour une planification adaptée à votre niveau et à vos objectifs, contactez","These are guidelines, not fixed thresholds. A session may train several qualities: choose the main focus. For a plan adapted to your level and goals, contact","Estas referencias son orientativas, no umbrales fijos. Una sesión puede trabajar varias cualidades: elige el objetivo principal. Para una planificación adaptada a tu nivel y objetivos, contacta con"],
["Répartition des séances · 90 derniers jours","Training distribution · last 90 days","Distribución de sesiones · últimos 90 días"],
["Les jours sont comptés une seule fois par type ; seules les séances réalisées sont prises en compte.","Each day is counted once per focus; only completed sessions are included.","Cada día se cuenta una sola vez por tipo; solo se incluyen las sesiones realizadas."],
["Jours actifs","Active days","Días activos"],
["Séances","Sessions","Sesiones"],
["Heures","Hours","Horas"],
["Comprendre le résultat","Understanding the result","Cómo interpretar el resultado"],
["Essai de travail","Working attempt","Pegue de trabajo"],
["À vue : réussite au premier essai, sans information préalable sur les mouvements.","On-sight: success on the first attempt, without prior information about the moves.","A vista: encadenar al primer intento, sin información previa sobre los movimientos."],
["Flash : réussite au premier essai, avec des informations ou de l’observation préalable.","Flash: success on the first attempt, with prior information or observation.","Flash: encadenar al primer intento, con información u observación previa."],
["Enchaînée : réussite après un ou plusieurs essais de travail.","Sent: success after one or more working attempts.","Encadenada: éxito después de uno o varios pegues de trabajo."],
["Essai de travail : tentative non réussie ; la voie ou le bloc reste à travailler.","Working attempt: an unsuccessful try; the route or problem remains to be worked on.","Pegue de trabajo: intento sin éxito; la vía o bloque sigue en proceso."],
["Les jours sont comptés une seule fois par type ; seules les séances réalisées sont prises en compte. Les séances anciennes ou non classées n’entrent pas dans ces statistiques.","Each day is counted once per focus; only completed sessions are included. Older or unclassified sessions are excluded from these statistics.","Cada día se cuenta una sola vez por tipo; solo se incluyen las sesiones realizadas. Las sesiones antiguas o sin clasificar no se incluyen en estas estadísticas."],
["Retirer la classification","Clear classification","Quitar la clasificación"],
["Classer par","Group by","Agrupar por"],
["Date","Date","Fecha"],
["Historique des voies","Route history","Historial de vías"],
["Classez vos voies par date, cotation ou secteur. Chaque voie ouvre sa fiche dans la cartographie communautaire.","Group your routes by date, grade or sector. Each route opens its entry in the shared map.","Agrupa tus vías por fecha, grado o sector. Cada vía abre su ficha en la cartografía compartida."],
["Les 20 premières entrées sont affichées. Chaque voie ouvre sa fiche dans la cartographie commune.","The first 20 entries are shown. Each route opens its entry in the shared map.","Se muestran las 20 primeras entradas. Cada vía abre su ficha en la cartografía compartida."],
["Voir toutes les voies","Show all routes","Ver todas las vías"],
["Afficher moins","Show fewer","Mostrar menos"],
["Voir la fiche cartographique et les autres voies du secteur ↗","View the map entry and other routes in this sector ↗","Ver la ficha cartográfica y las demás vías del sector ↗"],
["Proposer une modification","Suggest an edit","Proponer un cambio"],
["Motif ou précision (facultatif)","Reason or note (optional)","Motivo o aclaración (opcional)"],
["Expliquez ce qui doit être corrigé ou complété…","Explain what should be corrected or completed…","Explica qué habría que corregir o completar…"],
["Envoyer la proposition","Submit suggestion","Enviar propuesta"],
["Proposition envoyée. La fiche reste inchangée jusqu’à validation.","Suggestion sent. The record stays unchanged until it is approved.","Propuesta enviada. La ficha no cambia hasta que se apruebe."],
["Propositions de la communauté","Community suggestions","Propuestas de la comunidad"],
["Les fiches publiques ne changent qu’après votre validation.","Shared records only change after your approval.","Las fichas compartidas solo cambian cuando las apruebes."],
["Aucune proposition en attente.","No suggestions awaiting review.","No hay propuestas pendientes de revisión."],
["Revoir la fiche","Review record","Revisar ficha"],
["Refuser","Decline","Rechazar"],
["Approuver","Approve","Aprobar"],
["Cotation non renseignée","Grade not provided","Grado sin indicar"],
["Secteur non renseigné","Sector not provided","Sector sin indicar"],
['Pays','Country','País'],
['Zone','Area','Zona'],
['Secteur','Sector','Sector'],
['Voie','Route','Vía'],
['Choisir un pays','Choose a country','Elegir un país'],
['Choisir une zone','Choose an area','Elegir una zona'],
['Choisir un secteur','Choose a sector','Elegir un sector'],
['Aucune voie liée','No linked route','Ninguna vía asociada'],
['Chargement…','Loading…','Cargando…'],
['Impossible de charger les voies','Unable to load routes','No se pueden cargar las vías'],
['Organiser par','Organise by','Organizar por'],
['Degré','Grade','Grado'],
['Nombre de répétitions','Number of repeats','Número de repeticiones'],
['Cotation non renseignée','Grade not provided','Grado sin indicar'],
['répétition(s) enregistrée(s)','recorded repeat(s)','repetición(es) registrada(s)'],
['croquis','sketches','croquis'],
['La dernière','Latest','La última'],
['Précédente','Previous','Anterior'],
['Chaque contour correspond à une date d’évaluation. Les couleurs les plus soutenues représentent les évaluations les plus récentes.','Each contour represents an assessment date. Darker colours indicate more recent assessments.','Cada contorno corresponde a una fecha de evaluación. Los colores más intensos representan las evaluaciones más recientes.'],
['ajoutez-la à la cartographie commune','add it to the shared map','añádela a la cartografía compartida'],
['Plus d’informations sur la cartographie','More information about the map','Más información sobre la cartografía'],
['Chaque site rassemble son parking, ses secteurs et ses voies. Les membres de la bêta peuvent compléter les coordonnées, les accès, l’orientation et les informations sur les voies.','Each site brings together its parking, sectors and routes. Beta members can add coordinates, access details, orientation and route information.','Cada zona reúne su aparcamiento, sectores y vías. Los miembros de la beta pueden completar las coordenadas, los accesos, la orientación y la información de las vías.'],
['Légende de la carte','Map legend','Leyenda del mapa'],
['Couenne équipée','Bolted single-pitch climbing','Escalada deportiva equipada'],
['Trad / autoprotection','Trad / self-protection','Trad / autoprotección'],
['Mixte','Mixed','Mixto'],
['Type de secteur','Sector type','Tipo de sector'],
['Type de secteur sur la carte','Map sector type','Tipo de sector en el mapa'],
['👍 Vérifier','👍 Verify','👍 Verificar'],
['Confirmer les informations de cette voie','Confirm this route’s information','Confirmar la información de esta vía'],
['ascension partagée','shared ascent','ascensión compartida'],
['ascensions partagées','shared ascents','ascensiones compartidas'],
['confirmation','confirmation','confirmación'],

['GPS approximatif hérité du centre du secteur ; il ne correspond pas à la position exacte de la voie. À vérifier et corriger.','Approximate GPS inherited from the sector centre; this is not the route’s exact location. Check and correct.','GPS aproximado heredado del centro del sector; no es la posición exacta de la vía. Revisar y corregir.'],
['Aucune ascension partagée','No shared ascents yet','Todavía no hay ascensiones compartidas'],
['Enregistrer une ascension','Record an ascent','Registrar una ascensión'],
['＋ Enregistrer une nouvelle ascension','＋ Record a new ascent','＋ Registrar una nueva ascensión'],
['Fermer le formulaire','Close the form','Cerrar el formulario'],
['Nouvelle ascension','New ascent','Nueva ascensión'],
['confirmations','confirmations','confirmaciones'],
['contestation','dispute','objeción'],
['contestations','disputes','objeciones']
];;
const translations={en:{},es:{}}, climbingTranslations={en:{},es:{}}, climbingSpanishToFrench={};rows.forEach(r=>{translations.en[r[0]]=r[1];translations.es[r[0]]=r[2];if(r[2]&&r[0])climbingSpanishToFrench[r[2]]=r[0];});
const climbingUiRows = [
  [
    "Sorties",
    "Outings",
    "Salidas"
  ],
  [
    "Carte",
    "Map",
    "Mapa"
  ],
  [
    "Sorties entre membres",
    "Member outings",
    "Quedadas"
  ],
  [
    "Guide",
    "Guidebook",
    "Guía"
  ],
  [
    "Notifications",
    "Notifications",
    "Avisos"
  ],
  [
    "Profil",
    "Profile",
    "Perfil"
  ],
  [
    "La falaise vous attend",
    "The crag is waiting",
    "La roca te espera"
  ],
  [
    "Plus de grimpe. Plus d’histoires.",
    "More climbing. More stories.",
    "Más roca. Más historias."
  ],
  [
    "Votre activité récente",
    "Your recent activity",
    "Tu actividad reciente"
  ],
  [
    "Les 7 derniers jours",
    "The last 7 days",
    "Los últimos 7 días"
  ],
  [
    "Un indicateur d’activité, pas une note.",
    "An activity indicator, not a score.",
    "Una referencia de actividad, no una puntuación."
  ],
  [
    "Dernières sorties",
    "Latest outings",
    "Últimas salidas"
  ],
  [
    "Votre carnet, au pied des voies.",
    "Your climbing log, from the crag.",
    "Tu historial, a pie de roca."
  ],
  [
    "Voir le carnet",
    "View logbook",
    "Ver diario"
  ],
  [
    "Votre prochaine sortie commence ici.",
    "Your next outing starts here.",
    "Tu próxima aventura empieza aquí."
  ],
  [
    "Notes sur vos voies",
    "Route notes",
    "Notas de tus vías"
  ],
  [
    "Gardez en mémoire les détails qui comptent.",
    "Keep the details that matter.",
    "Recuerda los detalles que no quieres olvidar."
  ],
  [
    "Ouvrir le carnet",
    "Open logbook",
    "Abrir diario"
  ],
  [
    "Les commentaires ajoutés à vos voies apparaîtront ici.",
    "Comments added to your routes will appear here.",
    "Cuando añadas comentarios a tus vías, aparecerán aquí."
  ],
  [
    "Prochaines sorties entre membres",
    "Upcoming member outings",
    "Próximas quedadas"
  ],
  [
    "Trouvez des partenaires qui partagent vos projets de grimpe.",
    "Find partners who share your climbing plans.",
    "Encuentra gente con tus mismos planes."
  ],
  [
    "Aucune sortie entre membres n’est encore proposée.",
    "No member outings have been proposed yet.",
    "Todavía no hay quedadas abiertas."
  ],
  [
    "Consultez et enrichissez les fiches des sites, secteurs et voies.",
    "Explore and improve crag, sector and route records.",
    "Consulta y enriquece zonas, sectores y vías."
  ],
  [
    "Carte collaborative",
    "Community map",
    "Cartografía compartida"
  ],
  [
    "Ajoutez des accès, des parkings et des repères GPS en indiquant leur provenance.",
    "Add approaches, parking areas and GPS markers with their sources.",
    "Aporta accesos, parkings y puntos GPS con su procedencia."
  ],
  [
    "CARNET DE SORTIES",
    "OUTDOOR LOGBOOK",
    "DIARIO OUTDOOR"
  ],
  [
    "Mes sorties",
    "My outings",
    "Mis salidas"
  ],
  [
    "Retrouvez le contexte, les lieux, les voies et les souvenirs de chaque journée.",
    "Keep the context, places, routes and memories of each climbing day.",
    "Guarda el contexto, los lugares, las vías y los recuerdos de cada jornada."
  ],
  [
    "Nouvelle sortie",
    "New outing",
    "Nueva salida"
  ],
  [
    "Vous n’avez pas encore enregistré de sortie.",
    "You have not logged an outing yet.",
    "Aún no has guardado ninguna salida."
  ],
  [
    "TOUT AU MÊME ENDROIT",
    "ALL IN ONE PLACE",
    "UN MISMO LUGAR"
  ],
  [
    "Du parking aux dernières voies de la journée.",
    "From the parking area to the last route of the day.",
    "Del parking a la última vía."
  ],
  [
    "Chaque sortie peut comporter plusieurs repères GPS. La carte générale rassemble les lieux que vous avez visités.",
    "Each outing can include several GPS markers. The main map brings together the places you have visited.",
    "Cada salida puede guardar varios puntos GPS. El mapa general reúne los lugares que has visitado."
  ],
  [
    "CARTOGRAPHIE PERSONNELLE",
    "PERSONAL MAP",
    "GEOGRAFÍA PERSONAL"
  ],
  [
    "Ma carte",
    "My map",
    "Mi mapa"
  ],
  [
    "Vos parkings, accès et secteurs. Les repères partagés n’apparaissent qu’avec votre autorisation.",
    "Your parking areas, approaches and sectors. Shared markers appear only with your permission.",
    "Tus parkings, accesos y sectores. Los puntos compartidos aparecen solo con permiso."
  ],
  [
    "repères enregistrés",
    "markers saved",
    "puntos guardados"
  ],
  [
    "Chaque repère ouvre la sortie correspondante et permet de lancer l’itinéraire.",
    "Each marker opens the related outing and provides directions.",
    "Cada marcador abre su salida y navegación."
  ],
  [
    "Coordonnées GPS privées par défaut",
    "GPS private by default",
    "GPS privado por defecto"
  ],
  [
    "Aucun lieu enregistré pour le moment.",
    "No places saved yet.",
    "Todavía no hay lugares guardados."
  ],
  [
    "TROUVEZ VOTRE CORDÉE",
    "FIND YOUR CLIMBING PARTNERS",
    "ENCUENTRA TU CORDADA"
  ],
  [
    "Des projets concrets, avec une date, une zone, une cotation et des attentes claires.",
    "Real plans, with a date, an area, a grade and clear expectations.",
    "Planes reales, con fecha, zona, grado y expectativas claras."
  ],
  [
    "Proposer une sortie",
    "Propose an outing",
    "Proponer salida"
  ],
  [
    "Les compétences en matière d’assurage sont déclarées par les membres. Avant de grimper ensemble, échangez et vérifiez vous-mêmes que vos pratiques et vos systèmes d’assurage sont compatibles.",
    "Belaying skills are self-declared. Before climbing together, discuss and personally check that your practices and belay systems are compatible.",
    "Las competencias de aseguramiento son autodeclaradas. Acordad y comprobad personalmente la compatibilidad y los sistemas de seguridad antes de escalar."
  ],
  [
    "Filtrer par zone",
    "Filter by area",
    "Filtrar por zona"
  ],
  [
    "Toutes les disciplines",
    "All disciplines",
    "Todos los tipos"
  ],
  [
    "Aucune proposition ne correspond à ces filtres.",
    "No outings match these filters.",
    "No hay propuestas que coincidan con los filtros."
  ],
  [
    "Aucune sortie entre membres n’est encore proposée. Soyez le premier à en publier une.",
    "No member outings have been proposed yet. Be the first to post one.",
    "Todavía no hay propuestas. Publica la primera."
  ],
  [
    "COMPATIBILITÉ",
    "COMPATIBILITY",
    "COMPATIBILIDAD"
  ],
  [
    "Former une cordée ne se résume pas à avoir la même cotation.",
    "A good climbing partnership is about more than matching grades.",
    "Coincidir no es solo tener el mismo grado."
  ],
  [
    "Tenez compte de la discipline, des horaires, des objectifs et de l’expérience réelle de chaque personne.",
    "Consider each person’s discipline, schedule, goals and actual experience.",
    "Ten en cuenta disciplina, horario, objetivos y experiencia real de cada persona."
  ],
  [
    "Zone et déplacement",
    "Area and travel",
    "Zona y desplazamiento"
  ],
  [
    "Date et horaires",
    "Date and times",
    "Fecha y horario"
  ],
  [
    "Soleil / ombre",
    "Sun / shade",
    "Sol / sombra"
  ],
  [
    "Cotations",
    "Grades",
    "Grados"
  ],
  [
    "En tête / en second",
    "Leading / following",
    "Primero / segundo"
  ],
  [
    "Assurage",
    "Belaying",
    "Aseguramiento"
  ],
  [
    "Organisé par :",
    "Organised by:",
    "Organiza:"
  ],
  [
    "place(s)",
    "place(s)",
    "plaza(s)"
  ],
  [
    "Votre proposition",
    "Your proposal",
    "Tu propuesta"
  ],
  [
    "Zone approximative",
    "Approximate area",
    "Zona aproximada"
  ],
  [
    "Fin",
    "End",
    "Fin"
  ],
  [
    "Discipline",
    "Discipline",
    "Tipo"
  ],
  [
    "Sans préférence",
    "No preference",
    "Indiferente"
  ],
  [
    "Cotation minimale",
    "Minimum grade",
    "Grado mínimo"
  ],
  [
    "Cotation maximale",
    "Maximum grade",
    "Grado máximo"
  ],
  [
    "Objectif",
    "Goal",
    "Objetivo"
  ],
  [
    "Plaisir",
    "Enjoyment",
    "Disfrutar"
  ],
  [
    "Volume",
    "Volume",
    "Volumen"
  ],
  [
    "Projet",
    "Project",
    "Proyecto"
  ],
  [
    "Technique",
    "Technique",
    "Técnica"
  ],
  [
    "Endurance",
    "Endurance",
    "Resistencia"
  ],
  [
    "Force",
    "Strength",
    "Fuerza"
  ],
  [
    "Apprentissage",
    "Learning",
    "Aprender"
  ],
  [
    "Attentes en matière d’assurage",
    "Belaying expectations",
    "Expectativas de aseguramiento"
  ],
  [
    "À convenir avec les participants",
    "To be agreed with the group",
    "Acordar con el grupo"
  ],
  [
    "Escalade en second / en moulinette",
    "Climb following / on top rope",
    "Escalar de segundo / top-rope"
  ],
  [
    "Escalade en tête",
    "Lead climbing",
    "Escalar de primero"
  ],
  [
    "Escalade en tête et assurage d’un premier de cordée",
    "Lead climbing and belaying a lead climber",
    "Escalar y asegurar a primero"
  ],
  [
    "Expérience en falaise requise",
    "Outdoor climbing experience required",
    "Experiencia exterior requerida"
  ],
  [
    "Participants (vous compris)",
    "Participants (including you)",
    "Participantes (incluido tú)"
  ],
  [
    "Précisions",
    "Details",
    "Detalles"
  ],
  [
    "Publier la sortie",
    "Publish outing",
    "Publicar quedada"
  ],
  [
    "L’heure de fin doit être postérieure à l’heure de début.",
    "The end time must be after the start time.",
    "La hora de fin debe ser posterior al inicio."
  ],
  [
    "Sortie publiée.",
    "Outing published.",
    "Quedada publicada."
  ],
  [
    "Vous avez rejoint cette sortie. Convenez des détails et vérifiez les compétences de chacun avant de partir.",
    "You have joined this outing. Agree on the details and check everyone's skills before setting off.",
    "Te has apuntado. Acordad los detalles y verificad las competencias antes de salir."
  ],
  [
    "Vous avez quitté cette sortie.",
    "You have left this outing.",
    "Has cancelado tu participación."
  ],
  [
    "CORDÉE CONNECTÉE",
    "CONNECTED CLIMBING PARTNERS",
    "CORDADA CONECTADA"
  ],
  [
    "Messages privés et conversations liées à vos sorties.",
    "Private messages and conversations linked to your outings.",
    "Mensajes privados y conversaciones de tus quedadas."
  ],
  [
    "non lus",
    "unread",
    "sin leer"
  ],
  [
    "Vos conversations",
    "Your conversations",
    "Tus conversaciones"
  ],
  [
    "Seuls les membres ajoutés à une conversation peuvent y participer.",
    "Only members added to a conversation can take part.",
    "Solo participan los miembros añadidos a cada conversación."
  ],
  [
    "Discussion de sortie",
    "Outing chat",
    "Chat de quedada"
  ],
  [
    "Message privé",
    "Private message",
    "Mensaje privado"
  ],
  [
    "Ouvrir la discussion",
    "Open chat",
    "Abrir chat"
  ],
  [
    "Vous n’avez pas encore de conversation. Vous pouvez écrire à un membre dont le profil est visible ou rejoindre une sortie.",
    "You do not have any conversations yet. You can message a member whose profile is visible or join an outing.",
    "Aún no tienes conversaciones. Puedes iniciar una conversación con un miembro que haya hecho visible su perfil o apuntarte a una quedada."
  ],
  [
    "Démarrer une conversation",
    "Start a conversation",
    "Iniciar una conversación"
  ],
  [
    "Membre",
    "Member",
    "Miembro"
  ],
  [
    "Sélectionnez un membre",
    "Select a member",
    "Selecciona un miembro"
  ],
  [
    "Écrire",
    "Write",
    "Escribir"
  ],
  [
    "Seuls les profils des membres ayant choisi d’être visibles apparaissent ici.",
    "Only profiles of members who have chosen to be visible appear here.",
    "Solo aparecen los perfiles que han decidido ser visibles."
  ],
  [
    "Chargement des messages…",
    "Loading messages…",
    "Cargando mensajes…"
  ],
  [
    "Écrivez un message…",
    "Write a message…",
    "Escribe un mensaje…"
  ],
  [
    "Envoyer",
    "Send",
    "Enviar"
  ],
  [
    "Veillez à garder des échanges respectueux. Ne partagez pas de localisation privée sans autorisation.",
    "Please keep conversations respectful. Do not share private locations without permission.",
    "Mantén la conversación respetuosa. No compartas ubicaciones privadas sin permiso."
  ],
  [
    "Soyez le premier à écrire.",
    "Be the first to say hello.",
    "Sé el primero en saludar."
  ],
  [
    "Vous",
    "You",
    "Tú"
  ],
  [
    "Conversation privée",
    "Private conversation",
    "Conversación privada"
  ],
  [
    "CENTRE D’ACTIVITÉ",
    "ACTIVITY CENTRE",
    "CENTRO DE ACTIVIDAD"
  ],
  [
    "Messages, sorties et activité de votre communauté.",
    "Messages, outings and activity in your community.",
    "Mensajes, quedadas y actividad de tu comunidad."
  ],
  [
    "Notifications",
    "Notifications",
    "Notificaciones"
  ],
  [
    "Marquer toutes comme lues",
    "Mark all as read",
    "Marcar todas como leídas"
  ],
  [
    "Lue",
    "Read",
    "Leída"
  ],
  [
    "Ouvrir",
    "Open",
    "Abrir"
  ],
  [
    "Vous n’avez encore aucune notification.",
    "You do not have any notifications yet.",
    "Todavía no tienes avisos."
  ],
  [
    "NOTIFICATIONS PUSH",
    "PUSH NOTIFICATIONS",
    "NOTIFICACIONES PUSH"
  ],
  [
    "Recevez des notifications même lorsque l’application est fermée.",
    "Receive notifications even when the app is closed.",
    "Recibe avisos aunque no tengas la app abierta"
  ],
  [
    "Autorisez les notifications dans votre navigateur et activez la clé push côté serveur. Vous pouvez retirer cette autorisation à tout moment.",
    "Allow notifications in your browser and enable the server-side push key. You can withdraw permission at any time.",
    "Necesitas permitir las notificaciones en el navegador y tener activada la clave push del servidor. Puedes retirar el permiso cuando quieras."
  ],
  [
    "Activer les notifications",
    "Enable notifications",
    "Activar notificaciones"
  ],
  [
    "Désactiver sur cet appareil",
    "Disable on this device",
    "Desactivar en este dispositivo"
  ],
  [
    "Configurez cet appareil pour recevoir des notifications.",
    "Set up this device to receive notifications.",
    "Configura este dispositivo para recibir notificaciones."
  ],
  [
    "En attente de la configuration VAPID côté serveur et dans la version publique.",
    "Waiting for VAPID configuration on the server and in the public build.",
    "Pendiente de configurar VAPID en el servidor y en el build público."
  ],
  [
    "VOTRE PROFIL DE GRIMPE",
    "YOUR CLIMBING PROFILE",
    "QUIÉN ERES EN LA ROCA"
  ],
  [
    "Présentez votre pratique pour aider les autres membres à trouver une cordée qui leur correspond.",
    "Describe your climbing so other members can find a suitable partner.",
    "Describe tu práctica para que otros escaladores sepan qué tipo de cordada buscas."
  ],
  [
    "Ajoutez votre zone habituelle",
    "Add your usual area",
    "Añade tu zona habitual"
  ],
  [
    "an(s) de pratique",
    "year(s) of experience",
    "años de experiencia"
  ],
  [
    "En extérieur",
    "Outdoor",
    "Exterior"
  ],
  [
    "Pas de pratique en extérieur",
    "No outdoor climbing",
    "Sin exterior"
  ],
  [
    "Je grimpe en salle",
    "I climb indoors",
    "Escalo en sala"
  ],
  [
    "Je grimpe en extérieur",
    "I climb outdoors",
    "Escalo en exterior"
  ],
  [
    "Je grimpe en tête",
    "I lead climb",
    "Escalo de primero"
  ],
  [
    "Je grimpe en second",
    "I climb as a follower",
    "Escalo de segundo"
  ],
  [
    "J’assure en moulinette / un grimpeur en second",
    "I belay on top rope / belay a follower",
    "Aseguro en top-rope / segundo"
  ],
  [
    "J’assure un grimpeur en tête",
    "I belay a lead climber",
    "Aseguro a un primero"
  ],
  [
    "J’ai suivi une formation à l’assurage dynamique",
    "I have completed dynamic belaying training",
    "He recibido formación sobre aseguramiento dinámico"
  ],
  [
    "Rendre mon profil visible aux autres membres",
    "Make my profile visible to other members",
    "Mostrar mi perfil a otros miembros"
  ],
  [
    "Les formations et compétences sont déclarées par les membres. L’application ne les vérifie pas et ne délivre aucune certification. Votre profil reste masqué tant que vous n’avez pas choisi de le rendre visible.",
    "Training and skills are self-declared. The app does not validate them or issue certifications. Your profile stays hidden until you choose to make it visible.",
    "La formación y las competencias son autodeclaradas. La aplicación no las valida ni emite acreditaciones. El perfil permanece oculto a otros miembros hasta que actives su visibilidad."
  ],
  [
    "Enregistrer mon profil",
    "Save my profile",
    "Guardar mi perfil"
  ],
  [
    "ADMINISTRATION DE LA BÊTA",
    "BETA ADMINISTRATION",
    "GESTIÓN DE LA BETA"
  ],
  [
    "Invitez vos partenaires",
    "Invite your climbing partners",
    "Invita a tus compañeros"
  ],
  [
    "Chaque invitation est liée à une adresse e-mail, utilisable une seule fois et valable 14 jours.",
    "Each invitation is linked to an email address, can be used once and is valid for 14 days.",
    "Cada invitación está ligada a un email, se puede usar una vez y caduca en 14 días."
  ],
  [
    "Adresse e-mail du membre invité",
    "Invitee email address",
    "Email del invitado"
  ],
  [
    "Créer une invitation",
    "Create invitation",
    "Crear invitación"
  ],
  [
    "Invitation créée · 14 jours",
    "Invitation created · 14 days",
    "Invitación creada · 14 días"
  ],
  [
    "Copier le lien",
    "Copy link",
    "Copiar enlace"
  ],
  [
    "Lien copié.",
    "Link copied.",
    "Enlace copiado."
  ],
  [
    "Copiez le lien manuellement.",
    "Copy the link manually.",
    "Copia el enlace manualmente."
  ],
  [
    "Invitation créée. Partagez-la uniquement avec la personne concernée.",
    "Invitation created. Share it only with the intended person.",
    "Invitación creada. Compártela solo con esa persona."
  ],
  [
    "Enregistrer une sortie",
    "Log an outing",
    "Registrar una salida"
  ],
  [
    "Nom de la sortie",
    "Outing title",
    "Nombre de la jornada"
  ],
  [
    "Une journée en falaise",
    "A day at the crag",
    "Un día en la roca"
  ],
  [
    "Site d’escalade",
    "Climbing area / crag",
    "Zona / escuela"
  ],
  [
    "Orientation / ensoleillement",
    "Aspect / sunlight",
    "Orientación / luz"
  ],
  [
    "État du rocher",
    "Rock condition",
    "Estado de la roca"
  ],
  [
    "Sèche",
    "Dry",
    "Seca"
  ],
  [
    "Humide",
    "Damp",
    "Húmeda"
  ],
  [
    "Mouillée",
    "Wet",
    "Mojada"
  ],
  [
    "Température approximative (°C)",
    "Approximate temperature (°C)",
    "Temperatura aproximada (°C)"
  ],
  [
    "Visibilité de la sortie",
    "Outing visibility",
    "Visibilidad de la salida"
  ],
  [
    "Privée · visible uniquement par vous",
    "Private · visible only to you",
    "Solo yo (privada)"
  ],
  [
    "Partager avec les membres de la bêta",
    "Share with the beta community",
    "Compartir con la beta"
  ],
  [
    "Partenaires, conditions, sensations…",
    "Partners, conditions, impressions…",
    "Compañeros, condiciones, sensaciones…"
  ],
  [
    "Repères GPS de cette sortie",
    "GPS markers for this outing",
    "Puntos GPS de esta salida"
  ],
  [
    "Ajoutez séparément le parking, l’accès et le secteur. Vous pouvez utiliser votre position actuelle ou toucher la carte pour placer chaque repère.",
    "Add the parking area, approach and sector separately. Use your current location or tap the map to place each marker.",
    "Añade el parking, el acceso y el sector por separado. Puedes usar tu ubicación actual o tocar el mapa para colocar cada marcador."
  ],
  [
    "Privés par défaut",
    "Private by default",
    "Privados por defecto"
  ],
  [
    "Type de repère",
    "Marker type",
    "Tipo de punto"
  ],
  [
    "Nom du repère",
    "Marker name",
    "Nombre del punto"
  ],
  [
    "Ex. Parking principal",
    "e.g. Main parking area",
    "Ej. Parking principal"
  ],
  [
    "Partager ce repère avec les membres de la bêta",
    "Share this marker with the beta community",
    "Compartir este punto con la beta"
  ],
  [
    "Touchez la carte pour choisir un emplacement. Il ne sera enregistré qu’après avoir appuyé sur « Ajouter ce repère ».",
    "Tap the map to choose a location. It will only be saved after selecting “Add this marker”.",
    "Toca el mapa para elegir una posición. La ubicación no se guarda hasta que pulses «Añadir este punto»."
  ],
  [
    "Saisir les coordonnées manuellement",
    "Enter coordinates manually",
    "Introducir coordenadas manualmente"
  ],
  [
    "Vous pouvez ajouter plusieurs repères",
    "You can add several markers",
    "Puedes añadir varios"
  ],
  [
    "Ajouter ce point",
    "Add this marker",
    "Añadir este punto"
  ],
  [
    "Retirer",
    "Remove",
    "Quitar"
  ],
  [
    "Voir",
    "View",
    "Ver"
  ],
  [
    "Position sélectionnée sur la carte. Ajoutez le repère à la sortie une fois son emplacement vérifié.",
    "Location selected on the map. Add the marker to the outing once its position has been checked.",
    "Posición seleccionada en el mapa. Añádela a la salida cuando esté bien colocada."
  ],
  [
    "Les coordonnées sont prêtes. Vérifiez le repère avant de l’ajouter.",
    "Coordinates are ready. Check the marker before adding it.",
    "Coordenadas listas. Comprueba el marcador y añade el punto."
  ],
  [
    "Recherche de votre position GPS…",
    "Finding your GPS position…",
    "Buscando tu posición GPS…"
  ],
  [
    "Position détectée (précision estimée : ±",
    "Location found (estimated accuracy: ±",
    "Ubicación detectada (precisión aproximada: ±"
  ],
  [
    "Choisissez un point sur la carte, utilisez le GPS ou saisissez deux coordonnées valides.",
    "Choose a point on the map, use GPS or enter two valid coordinates.",
    "Elige una posición en el mapa, usa el GPS o introduce dos coordenadas válidas."
  ],
  [
    "Repère ajouté. Vous pouvez en placer un autre ou enregistrer la sortie.",
    "Marker added. You can add another or save the outing.",
    "Punto añadido. Puedes colocar otro marcador o guardar la salida."
  ],
  [
    "Enregistrer la sortie",
    "Save outing",
    "Guardar salida"
  ],
  [
    "Partagée avec la communauté bêta",
    "Shared with the beta community",
    "Compartida con la beta"
  ],
  [
    "Aucune note pour cette sortie.",
    "No notes for this outing.",
    "Sin notas para esta jornada."
  ],
  [
    "Voies enregistrées",
    "Routes logged",
    "Vías registradas"
  ],
  [
    "voie(s)",
    "route(s)",
    "vías"
  ],
  [
    "Aucune voie n’a encore été enregistrée.",
    "No routes have been logged yet.",
    "Todavía no hay vías registradas."
  ],
  [
    "Voie",
    "Route",
    "Vía"
  ],
  [
    "Résultat",
    "Outcome",
    "Resultado"
  ],
  [
    "Style d’ascension",
    "Climbing style",
    "Estilo"
  ],
  [
    "En tête",
    "Leading",
    "De primero"
  ],
  [
    "En second / en moulinette",
    "Following / top-rope",
    "De segundo / top-rope"
  ],
  [
    "Nombre d’essais",
    "Number of attempts",
    "Intentos"
  ],
  [
    "Enregistrer la voie",
    "Save route",
    "Guardar vía"
  ],
  [
    "Cette sortie appartient à un autre membre. Le carnet partagé est accessible en lecture seule.",
    "This outing belongs to another member. The shared logbook is read-only.",
    "Esta salida pertenece a otro miembro. El diario compartido es de solo lectura."
  ],
  [
    "Repère partagé",
    "Shared marker",
    "Punto compartido"
  ],
  [
    "Repère privé",
    "Private marker",
    "Punto privado"
  ],
  [
    "Naviguer",
    "Get directions",
    "Navegar"
  ],
  [
    "Carte de la sortie",
    "Outing map",
    "Mapa de la jornada"
  ],
  [
    "Photos et croquis",
    "Photos and sketches",
    "Fotos y croquis"
  ],
  [
    "Photo ou croquis",
    "Photo or sketch",
    "Foto o croquis"
  ],
  [
    "Lier à une voie",
    "Link to a route",
    "Vincular a una vía"
  ],
  [
    "Ne pas associer à une voie précise",
    "Do not link to a specific route",
    "Sin asociar a una vía concreta"
  ],
  [
    "Type d’image",
    "Image type",
    "Tipo de imagen"
  ],
  [
    "Photographie",
    "Photograph",
    "Fotografía"
  ],
  [
    "Croquis / topo personnel",
    "Personal sketch / topo",
    "Croquis / topo propio"
  ],
  [
    "Légende",
    "Caption",
    "Descripción"
  ],
  [
    "Partager cette image si la sortie est partagée",
    "Share this image if the outing is shared",
    "Compartir esta imagen si la salida está compartida"
  ],
  [
    "Téléverser l’image",
    "Upload image",
    "Subir imagen"
  ],
  [
    "Seul le propriétaire peut ajouter des images à cette sortie.",
    "Only the owner can add images to this outing.",
    "Solo el propietario puede añadir imágenes a esta salida."
  ],
  [
    "Veuillez sélectionner une image.",
    "Please select an image.",
    "Selecciona una imagen."
  ],
  [
    "L’image ne peut pas dépasser 8 Mo.",
    "The image cannot exceed 8 MB.",
    "La imagen no puede superar 8 MB."
  ],
  [
    "Image ajoutée au carnet.",
    "Image added to the logbook.",
    "Imagen añadida al diario."
  ],
  [
    "Sortie enregistrée.",
    "Outing saved.",
    "Salida guardada."
  ],
  [
    "Sortie supprimée.",
    "Outing deleted.",
    "Salida eliminada."
  ],
  [
    "Vous ne pouvez supprimer que vos propres sorties.",
    "You can only delete your own outings.",
    "Solo puedes eliminar tus salidas."
  ],
  [
    "Supprimer cette sortie, ses voies, ses coordonnées et ses photos ?",
    "Delete this outing, its routes, coordinates and photos?",
    "¿Eliminar esta salida, sus vías, coordenadas y fotos?"
  ],
  [
    "La carte n’a pas pu être chargée. Vérifiez votre connexion.",
    "The map could not be loaded. Check your connection.",
    "El mapa no se ha cargado. Comprueba la conexión."
  ],
  [
    "Guide d’escalade",
    "Climbing guidebook",
    "Guide d’escalade"
  ],
  [
    "Recherchez une zone dans le catalogue ou ajoutez-la manuellement.",
    "Search the catalogue for an area or add it manually.",
    "Busca una zona en el catálogo o añádela manualmente."
  ],
  [
    "Mes zones hors connexion",
    "My offline areas",
    "Mis zonas sin conexión"
  ],
  [
    "Packs enregistrés sur cet appareil. Ils comprennent le guide et une cartographie vectorielle simplifiée d’OpenStreetMap.",
    "Packs saved on this device. They include the guidebook and a simplified OpenStreetMap vector map.",
    "Paquetes guardados en este dispositivo. Incluyen la guía y una cartografía vectorial simplificada de OpenStreetMap."
  ],
  [
    "Vos zones enregistrées",
    "Your saved areas",
    "Tus zonas guardadas"
  ],
  [
    "Vous pouvez consulter les zones et voies téléchargées sur cet appareil. Les données personnelles et le chat nécessitent une connexion.",
    "You can view areas and routes downloaded to this device. Personal data and chat require an internet connection.",
    "Puedes consultar las zonas y vías descargadas en este dispositivo. Los datos personales y el chat necesitan conexión."
  ],
  [
    "Aucune zone enregistrée pour le moment. Connectez-vous et enregistrez une zone depuis le Guide.",
    "No areas saved yet. Connect and save an area from the guidebook.",
    "No hay zonas guardadas todavía. Conéctate y guarda una zona desde la Guía."
  ],
  [
    "Aperçu de démonstration",
    "Demo preview",
    "Vista de ejemplo"
  ],
  [
    "Exemple avec des sorties, des voies, des cartes et des rencontres. Ces données sont fictives et ne sont pas enregistrées.",
    "Sample outings, routes, maps and meetups. This data is fictional and is not saved.",
    "Vista de muestra con salidas, vías, mapas y quedadas. Estos datos son ficticios y no se guardan."
  ],
  [
    "Entrer dans la bêta",
    "Enter the beta",
    "Entrar en la beta"
  ],
  [
    "Quitter la démonstration",
    "Exit demo",
    "Salir de la demo"
  ],
  [
    "Impossible de démarrer la bêta",
    "Could not start the beta",
    "No se pudo iniciar la beta"
  ],
  [
    "Votre compte est connecté, mais vous ne faites pas encore partie de la bêta. Utilisez le lien d’invitation personnel de l’administrateur.",
    "Your account is connected, but you are not yet a member of the beta. Use the administrator’s personal invitation link.",
    "Tu cuenta está conectada, pero todavía no forma parte de la beta. Usa el enlace personal del administrador."
  ],
  [
    "Proposer une sortie",
    "Propose an outing",
    "Proponer una quedada"
  ],
  [
    "À convenir avec les participants",
    "To be agreed with participants",
    "Acordar en grupo"
  ],
  [
    "Escalade en second / en moulinette",
    "Following / top-rope climbing",
    "Segundo / top-rope"
  ],
  [
    "Membre de la bêta",
    "Beta member",
    "Miembro de la beta"
  ],
  [
    "Je participe",
    "Join outing",
    "Me apunto"
  ],
  [
    "Me désinscrire",
    "Leave outing",
    "Retirarme"
  ],
  [
    "Complet",
    "Full",
    "Completa"
  ],
  [
    "place(s)",
    "place(s)",
    "plazas"
  ],
  [
    "Orientation",
    "Aspect",
    "Orientación"
  ],
  [
    "Escalade sportive",
    "Sport climbing",
    "Deportiva"
  ],
  [
    "Bloc",
    "Bouldering",
    "Bloque"
  ],
  [
    "Trad",
    "Trad",
    "Tradicional"
  ],
  [
    "Grande voie",
    "Multi-pitch",
    "Vía larga"
  ],
  [
    "Salle",
    "Indoor",
    "Sala"
  ],
  [
    "Autre",
    "Other",
    "Otra"
  ],
  [
    "Non renseigné",
    "Not specified",
    "Sin dato"
  ],
  [
    "Soleil",
    "Sun",
    "Sol"
  ],
  [
    "Ombre",
    "Shade",
    "Sombra"
  ],
  [
    "Alternance soleil / ombre",
    "Sun and shade",
    "Sol y sombra"
  ],
  [
    "Ciel couvert",
    "Cloudy",
    "Nublado"
  ],
  [
    "Vous n’avez pas encore ajouté de point",
    "You have not added a marker yet",
    "Aún no has añadido puntos"
  ],
  [
    "Ajouter le repère à la sortie",
    "Add the marker to the outing",
    "Añadir este punto a la salida"
  ],
  [
    "Obteniendo ubicación…",
    "Getting your location…",
    "Obteniendo ubicación…"
  ],
  [
    "Position sélectionnée sur la carte. Vérifiez son emplacement avant de l’ajouter à la sortie.",
    "Location selected on the map. Check its position before adding it to the outing.",
    "Posición seleccionada en el mapa. Revisa su ubicación antes de añadirla a la salida."
  ],
  [
    "Les coordonnées sont prêtes. Vérifiez le marqueur avant d’ajouter le repère.",
    "Coordinates are ready. Check the marker before adding it.",
    "Coordenadas listas. Comprueba el marcador antes de añadir el punto."
  ],
  [
    "Ce navigateur ne permet pas d’accéder au GPS. Vous pouvez choisir un point sur la carte.",
    "This browser cannot access GPS. You can choose a point on the map.",
    "Este navegador no permite acceder al GPS. Puedes elegir el punto en el mapa."
  ],
  [
    "Aucune fiche n’a été trouvée pour «",
    "No record was found for “",
    "No se han encontrado resultados para «"
  ],
  [
    "Vous pouvez créer cette zone et ses fiches manuellement ; cette fonction ne dépend pas du catalogue externe.",
    "You can create this area and its records manually; this feature does not depend on the external catalogue.",
    "Puedes crear la zona y sus fichas manualmente; esta función no depende del catálogo externo."
  ],
  [
    "Coordonnées disponibles",
    "Coordinates available",
    "Coordenadas disponibles"
  ],
  [
    "Coordonnées absentes de la fiche",
    "No coordinates in this record",
    "Sin coordenadas en la ficha"
  ],
  [
    "Aucune voie n’est répertoriée directement dans ce secteur.",
    "No routes are listed directly in this area.",
    "No hay vías listadas directamente en este sector."
  ],
  [
    "Aucune voie trouvée",
    "No routes found",
    "No se han encontrado vías"
  ],
  [
    "Enregistrer dans le carnet",
    "Save to logbook",
    "Guardar en el diario"
  ],
  [
    "Enregistrer hors connexion",
    "Save offline",
    "Guardar zona offline"
  ],
  [
    "Le stockage hors connexion n’est pas disponible dans ce navigateur.",
    "Offline storage is not available in this browser.",
    "El almacenamiento offline no está disponible en este navegador."
  ],
  [
    "Cette zone n’apparaît pas dans les résultats.",
    "This area does not appear in the results.",
    "No se encuentra esa zona en los resultados."
  ],
  [
    "OpenBeta ne fournit pas de coordonnées pour cette zone ; la carte hors connexion ne peut pas être créée.",
    "OpenBeta does not provide coordinates for this area; an offline map cannot be created.",
    "OpenBeta no proporciona coordenadas para esta zona; no se puede crear el mapa offline."
  ],
  [
    "Mode hors connexion",
    "Offline mode",
    "Modo offline"
  ],
  [
    "Vue de démonstration",
    "Demo view",
    "Vista de muestra"
  ],
  [
    "Photo de grimpe",
    "Climbing photo",
    "Foto de escalada"
  ],
  [
    "Fermer la session",
    "Log out",
    "Cerrar sesión"
  ],
  [
    "Votre profil",
    "Your profile",
    "Tu perfil"
  ],
  [
    "an(s)",
    "year(s)",
    "años"
  ],
  [
    "Les compétences et formations sont déclarées par les membres. L’application ne les contrôle pas et ne délivre aucune certification.",
    "Skills and training are self-declared. The app does not validate them or issue certifications.",
    "La formación y las competencias son autodeclaradas. La aplicación no las valida ni emite acreditaciones."
  ],
  [
    "Organisme et année, le cas échéant",
    "Organisation and year, if applicable",
    "Entidad y año, si procede"
  ],
  [
    "Assurage dynamique, falaise, relais, grandes voies…",
    "Dynamic belaying, crag climbing, anchors, multi-pitch routes…",
    "Aseguramiento dinámico, exterior, reuniones, vías largas."
  ],
  [
    "Voies d’escalade",
    "Climbing routes",
    "Vías de escalada"
  ],
  [
    "FERMER LA SESSION",
    "LOG OUT",
    "CERRAR SESIÓN"
  ],
  [
    "Mon escalade",
    "My climbing",
    "Mi escalada"
  ],
  [
    "Communauté",
    "Community",
    "Comunidad"
  ],
  [
    "Bêta privée",
    "Private beta",
    "Beta privada"
  ],
  [
    "CLIMBING BETA",
    "CLIMBING BETA",
    "CLIMBING BETA"
  ],
  [
    "Annuler",
    "Cancel",
    "Cancelar"
  ],
  [
    "Modifier",
    "Edit",
    "Modificar"
  ],
  [
    "Enregistrer",
    "Save",
    "Guardar"
  ],
  [
    "Supprimer",
    "Delete",
    "Eliminar"
  ],
  [
    "Actualiser",
    "Refresh",
    "Actualizar"
  ],
  [
    "Ajouter",
    "Add",
    "Añadir"
  ],
  [
    "Rechercher",
    "Search",
    "Buscar"
  ],
  [
    "Filtres",
    "Filters",
    "Filtros"
  ],
  [
    "Date",
    "Date",
    "Fecha"
  ],
  [
    "Titre",
    "Title",
    "Título"
  ],
  [
    "Zone",
    "Area",
    "Zona"
  ],
  [
    "Escalade en tête et assurage d’un partenaire en tête",
    "Lead climbing and belaying a lead climber",
    "Primero y asegurar"
  ],
  [
    "Votre inscription est confirmée.",
    "Your place is confirmed.",
    "Te has apuntado."
  ],
  [
    "Les profils visibles",
    "Visible profiles",
    "Perfiles visibles"
  ],
  [
    "Plus aucun message pour le moment.",
    "No messages yet.",
    "Todavía no hay mensajes."
  ],
  [
    "Nom affiché",
    "Display name",
    "Nombre visible"
  ],
  [
    "Zone habituelle",
    "Usual area",
    "Zona habitual"
  ],
  [
    "Années de pratique",
    "Years of experience",
    "Años de experiencia"
  ],
  [
    "Cotation maximale en tête",
    "Maximum lead grade",
    "Grado máximo de primero"
  ],
  [
    "Cotation maximale en second / en moulinette",
    "Maximum following / top-rope grade",
    "Grado máximo de segundo / top-rope"
  ],
  [
    "Formations et qualifications déclarées",
    "Declared training and qualifications",
    "Formación / titulaciones declaradas"
  ],
  [
    "Expérience en matière d’assurage",
    "Belaying experience",
    "Experiencia de aseguramiento"
  ],
  [
    "À propos",
    "About me",
    "Sobre mí"
  ],
  [
    "Ma pratique",
    "My climbing practice",
    "Mi práctica"
  ],
  [
    "Version bêta · Les compétences indiquées dans le profil sont autodéclarées et ne constituent pas des certifications de sécurité. © Vertical Horizons",
    "Beta version · Skills listed in profiles are self-declared and do not constitute safety certifications. © Vertical Horizons",
    "Versión beta · Las competencias del perfil son autodeclaradas y no constituyen certificaciones de seguridad. © Vertical Horizons"
  ],
  [
    "Préparation de votre prochaine sortie…",
    "Preparing your next outing…",
    "Preparación de tu próxima salida…"
  ],
  [
    "Cette application nécessite JavaScript.",
    "This application requires JavaScript.",
    "Esta aplicación necesita JavaScript activado."
  ],
  [
    "Aucune zone ne correspond à cette recherche. Essayez un autre nom.",
    "No areas match this search. Try another name.",
    "No se han encontrado zonas. Prueba con otro nombre."
  ],
  [
    "Zone enregistrée sur cet appareil pour une consultation hors connexion.",
    "Area saved on this device for offline use.",
    "Zona guardada en este dispositivo para usar sin cobertura."
  ],
  [
    "Carte hors connexion simplifiée. Les données OpenStreetMap sont sous licence ODbL ; les fiches de voies proviennent du catalogue OpenBeta.",
    "Simplified offline map. OpenStreetMap data is licensed under ODbL; route records come from the OpenBeta catalogue.",
    "Mapa offline simplificado. Datos © OpenStreetMap contributors (ODbL). Las vías proceden del catálogo OpenBeta."
  ],
  [
    "Privée",
    "Private",
    "Privada"
  ],
  [
    "Aucun secteur lié",
    "No linked sector",
    "Ningún sector asociado"
  ],
  [
    "Voie non renseignée",
    "Route not specified",
    "Vía no indicada"
  ],
  [
    "Cotations à confirmer",
    "Grades to be confirmed",
    "Grado por confirmar"
  ],
  [
    "La fiche a été mise à jour.",
    "Record updated.",
    "Ficha actualizada."
  ],
  [
    "Fiche enregistrée dans votre carnet.",
    "Record saved to your logbook.",
    "Ficha guardada en tu diario."
  ],
  [
    "Aucune voie n’a encore été enregistrée.",
    "No routes have been logged yet.",
    "Aún no hay vías registradas."
  ],
  [
    "Aucun point GPS n’est enregistré.",
    "No GPS markers have been saved.",
    "No hay puntos GPS guardados."
  ],
  [
    "Le paquet hors connexion n’est plus disponible.",
    "The offline pack is no longer available.",
    "El paquete offline ya no está disponible."
  ],
  [
    "OpenStreetMap n’a pas pu préparer la carte (",
    "OpenStreetMap could not prepare the map (",
    "OpenStreetMap no ha podido preparar el mapa ("
  ],
  [
    "La zone est trop étendue pour être enregistrée hors connexion.",
    "The area is too large to save offline.",
    "La zona es demasiado extensa para guardar offline."
  ],
  [
    "Vos prochains lieux apparaîtront ici.",
    "Your next places will appear here.",
    "Tus próximos lugares aparecerán aquí."
  ],
  [
    "Zone habituelle non renseignée",
    "Usual area not specified",
    "Zona habitual no indicada"
  ],
  [
    "Protection :",
    "Protection:",
    "Protección:"
  ],
  [
    "Cotation non renseignée",
    "Grade not specified",
    "Grado no indicado"
  ],
  [
    "La discussion n’a pas pu être ouverte.",
    "The conversation could not be opened.",
    "No se pudo abrir la conversación."
  ],
  [
    "Impossible d’envoyer le message.",
    "Could not send the message.",
    "No se pudo enviar el mensaje."
  ],
  [
    "Impossible de démarrer la conversation.",
    "Could not start the conversation.",
    "No se pudo iniciar la conversación."
  ],
  [
    "Les notifications sont activées sur cet appareil.",
    "Notifications are enabled on this device.",
    "Notificaciones activadas en este dispositivo."
  ],
  [
    "Les notifications sont désactivées sur cet appareil.",
    "Notifications are disabled on this device.",
    "Notificaciones desactivadas en este dispositivo."
  ],
  [
    "À venir",
    "Upcoming",
    "Próximas"
  ],
  [
    "Explorer",
    "Explore",
    "Explorar"
  ],
  [
    "Itinéraire",
    "Directions",
    "Cómo llegar"
  ],
  [
    "Voir la sortie",
    "View outing",
    "Ver salida"
  ],
  [
    "Aucune zone enregistrée pour le moment.",
    "No areas saved yet.",
    "No hay zonas guardadas todavía."
  ],
  [
    "Toutes les zones",
    "All areas",
    "Todas las zonas"
  ],
  [
    "Description de la journée",
    "Outing description",
    "Descripción de la jornada"
  ],
  [
    "Veuillez vérifier le nom et la date de la sortie.",
    "Please check the outing name and date.",
    "Comprueba el nombre y la fecha de la salida."
  ],
  [
    "Impossible d’enregistrer la sortie.",
    "Could not save the outing.",
    "No se pudo guardar la salida."
  ],
  [
    "Le profil a été enregistré.",
    "The profile has been saved.",
    "Perfil guardado."
  ],
  [
    "Invitation copiée.",
    "Invitation copied.",
    "Invitación copiada."
  ],
  [
    "Annulation de votre participation",
    "Cancel your participation",
    "Cancelar participación"
  ],
  [
    "Cette sortie est complète.",
    "This outing is full.",
    "La quedada está completa."
  ],
  [
    "Escalade en tête",
    "Lead climbing",
    "Escalada de primero"
  ],
  [
    "Escalade en moulinette",
    "Top-rope climbing",
    "Escalada en top-rope"
  ],
  [
    "Assurage dynamique",
    "Dynamic belaying",
    "Aseguramiento dinámico"
  ],
  [
    "Escalade en salle",
    "Indoor climbing",
    "Escalada en sala"
  ],
  [
    "Escalade en falaise",
    "Outdoor climbing",
    "Escalada en exterior"
  ],
  [
    "Mon profil",
    "My profile",
    "Mi perfil"
  ],
  [
    "Horaires souples, approche, matériel et objectifs…",
    "Flexible timing, approach, equipment and goals…",
    "Horario flexible, aproximación, material y objetivos…"
  ],
  [
    "Indiquez une zone approximative, pas les coordonnées d’un parking ou d’un domicile. Échangez et vérifiez personnellement la compatibilité de vos pratiques d’assurage.",
    "Share an approximate area, not exact coordinates for parking or a home. Discuss and personally check belaying compatibility.",
    "Publica una zona aproximada, no coordenadas de parking o domicilio. Acordad y comprobad personalmente la compatibilidad de aseguramiento."
  ],
  [
    "Une sortie est un projet commun : mettez-vous d’accord sur l’horaire, l’approche, le matériel et les pratiques d’assurage avant de partir.",
    "An outing is a shared plan: agree on timing, approach, equipment and belaying practices before setting off.",
    "Una salida es un plan compartido: acordad horarios, aproximación, material y prácticas de aseguramiento antes de salir."
  ],
  [
    "Trouver votre cordée",
    "Find your climbing partners",
    "Encuentra tu cordada"
  ],
  [
    "Accès sur invitation",
    "Invite-only access",
    "Acceso por invitación"
  ],
  [
    "Navigation principale",
    "Main navigation",
    "Navegación principal"
  ],
  [
    "Autres sections",
    "More sections",
    "Más secciones"
  ],
  [
    "☀ Soleil",
    "☀ Sun",
    "☀ Sol"
  ],
  [
    "◐ À l’ombre",
    "◐ Shade",
    "◐ Sombra"
  ],
  [
    "◌ Sans préférence",
    "◌ No preference",
    "◌ Indiferente"
  ],
  [
    "Administrateur de la bêta",
    "Beta administrator",
    "Administrador beta"
  ],
  [
    "Le carnet et les coordonnées GPS restent privés par défaut.",
    "The logbook and GPS coordinates are private by default.",
    "El diario y las coordenadas GPS son privados por defecto."
  ],
  [
    "La carte n’a pas pu être chargée. Vous pouvez saisir les coordonnées manuellement.",
    "The map could not be loaded. You can enter the coordinates manually.",
    "El mapa no se ha podido cargar. Puedes introducir las coordenadas manualmente."
  ],
  [
    "Utiliser ma position actuelle",
    "Use my current location",
    "Usar mi ubicación actual"
  ],
  [
    "Autorisez l’accès à la localisation dans les paramètres du navigateur.",
    "Allow location access in your browser settings.",
    "Permite el acceso a la ubicación en los ajustes del navegador."
  ],
  [
    "Impossible de déterminer votre position GPS. Vérifiez le signal ou placez le repère sur la carte.",
    "Unable to determine your GPS position. Check the signal or place the marker on the map.",
    "No se ha podido determinar la posición GPS. Comprueba la señal o coloca el marcador en el mapa."
  ],
  [
    "La recherche GPS a pris trop de temps. Réessayez ou choisissez un point sur la carte.",
    "GPS lookup took too long. Try again or choose a point on the map.",
    "La búsqueda GPS ha tardado demasiado. Inténtalo de nuevo o selecciona el punto en el mapa."
  ],
  [
    "Repère(s) prêt(s)",
    "Marker(s) ready",
    "Punto(s) preparado(s)"
  ],
  [
    "Repère(s) GPS",
    "GPS marker(s)",
    "Punto(s) GPS"
  ],
  [
    "L’image n’a pas pu être traitée.",
    "The image could not be processed.",
    "No se pudo procesar la imagen."
  ],
  [
    "La sortie a été enregistrée avec",
    "The outing was saved with",
    "Salida guardada con"
  ],
  [
    "repère(s) GPS.",
    "GPS marker(s).",
    "punto(s) GPS."
  ],
  [
    "Impossible de s’inscrire à cette sortie.",
    "Could not join this outing.",
    "No se pudo apuntar."
  ],
  [
    "Impossible de quitter cette sortie.",
    "Could not leave this outing.",
    "No se pudo cancelar."
  ],
  [
    "Impossible de créer l’invitation.",
    "Could not create the invitation.",
    "No se pudo crear la invitación."
  ],
  [
    "Nouvelle activité dans Climbing.",
    "New activity in Climbing.",
    "Nueva actividad en Climbing."
  ],
  [
    "Impossible de charger les messages.",
    "Could not load messages.",
    "No se pudieron cargar los mensajes."
  ],
  [
    "La clé publique VAPID n’est pas encore configurée sur le serveur.",
    "The VAPID public key is not configured on the server yet.",
    "El servidor todavía no tiene configurada la clave pública VAPID."
  ],
  [
    "Ce navigateur ne prend pas en charge Web Push.",
    "This browser does not support Web Push.",
    "Este navegador no admite Web Push."
  ],
  [
    "L’autorisation d’envoyer des notifications n’a pas été accordée.",
    "Notification permission was not granted.",
    "Permiso de notificaciones no concedido."
  ],
  [
    "Cet appareil est enregistré pour recevoir les notifications.",
    "This device is registered to receive notifications.",
    "Este dispositivo está registrado para recibir avisos."
  ],
  [
    "Impossible d’activer les notifications.",
    "Could not enable notifications.",
    "No se pudieron activar las notificaciones."
  ],
  [
    "Cet appareil n’est plus abonné aux notifications.",
    "This device is no longer subscribed to notifications.",
    "Este dispositivo ya no está suscrito."
  ],
  [
    "Impossible de désactiver les notifications.",
    "Could not disable notifications.",
    "No se pudo desactivar."
  ],
  [
    "Enregistrer dans mes favoris",
    "Save to favourites",
    "Guardar en favoritos"
  ],
  [
    "Impossible d’enregistrer cette voie dans vos favoris.",
    "Could not save this route to your favourites.",
    "No se pudo guardar la vía."
  ],
  [
    "Partagée avec des amis",
    "Shared with friends",
    "Compartida con amigos"
  ],
  [
    "Carnet de démonstration",
    "Sample logbook",
    "Diario de ejemplo"
  ],
  [
    "Sorties entre membres · Exemple",
    "Sample member outings",
    "Quedadas de ejemplo"
  ],
  [
    "Sorties enregistrées",
    "Outings logged",
    "Salidas registradas"
  ],
  [
    "Voies au carnet",
    "Routes in the logbook",
    "Vías en el diario"
  ],
  [
    "Voies enchaînées",
    "Routes sent",
    "Encadenamientos"
  ],
  [
    "Sites enregistrés",
    "Places saved",
    "Lugares guardados"
  ],
  [
    "2 places disponibles",
    "2 places available",
    "2 plazas libres"
  ],
  [
    "Plus de grimpe.",
    "More climbing.",
    "Más roca."
  ],
  [
    "Plus d’histoires.",
    "More stories.",
    "Más historias."
  ],
  [
    "Vérifiez que la migration de la bêta est installée et que vous êtes connecté à My Progress.",
    "Check that the beta migration is installed and that you are signed in to My Progress.",
    "Comprueba que la migración de beta está instalada y que has iniciado sesión en My Progress."
  ],
  [
    "Ouvrir My Progress",
    "Open My Progress",
    "Abrir My Progress"
  ],
  [
    "Le catalogue ouvert est en cours de consultation…",
    "Searching the open catalogue…",
    "Consultation du catalogue ouvert…"
  ],
  [
    "Ajouter le point",
    "Add marker",
    "Añadir punto"
  ],
  [
    "Nom de la voie",
    "Route name",
    "Nombre de la vía"
  ],
  [
    "Cotation",
    "Grade",
    "Grado"
  ],
  [
    "Tentée",
    "Attempted",
    "Intentada"
  ],
  [
    "Enchaînée",
    "Sent",
    "Encadenada"
  ],
  [
    "Répétée",
    "Repeated",
    "Repetida"
  ],
  [
    "À vue",
    "On-sight",
    "A vista"
  ],
  [
    "Flash",
    "Flash",
    "Flash"
  ],
  [
    "Autre",
    "Other",
    "Otro"
  ],
  [
    "Notes",
    "Notes",
    "Notas"
  ],
  [
    "Voie enregistrée.",
    "Route saved.",
    "Vía registrada."
  ],
  [
    "Recevez des notifications même lorsque l’application est fermée.",
    "Receive notifications even when the app is closed.",
    "Recibe avisos aunque no tengas la app abierta."
  ],
  [
    "Autorisez les notifications dans votre navigateur et activez la clé push côté serveur. Vous pouvez retirer cette autorisation à tout moment.",
    "Allow notifications in your browser and enable the server-side push key. You can withdraw permission at any time.",
    "Permite las notificaciones en el navegador y activa la clave push del servidor. Puedes retirar el permiso cuando quieras."
  ],
  [
    "Mes zones, mes secteurs, mes voies",
    "My areas, sectors and routes",
    "Mis zonas, sectores y vías"
  ],
  [
    "Catalogue et carnet personnel",
    "Catalogue and personal logbook",
    "Catálogo y diario personal"
  ],
  [
    "Ajouter manuellement",
    "Add manually",
    "Añadir manualmente"
  ],
  [
    "Créer une zone",
    "Create an area",
    "Crear una zona"
  ],
  [
    "Mes ascensions",
    "My ascents",
    "Mi diario de ascensiones"
  ],
  [
    "Créer une zone → Ajouter un secteur → Ajouter une voie → Carnet / ascension.",
    "Create an area → Add a sector → Add a route → Logbook / ascent.",
    "Crear una zona → Añadir un sector → Añadir una vía → Diario / ascensión."
  ],
  [
    "Le catalogue est fourni par OpenBeta et dépend de sa disponibilité. La création manuelle reste toujours accessible, même en cas d’indisponibilité du catalogue.",
    "The catalogue is provided by OpenBeta and depends on its availability. Manual creation remains available if the catalogue is down.",
    "El catálogo lo proporciona OpenBeta y depende de su disponibilidad. La creación manual sigue disponible si falla el catálogo."
  ],
  [
    "Ouvrir OpenBeta",
    "Open OpenBeta",
    "Abrir OpenBeta"
  ],
  [
    "Les données personnelles et le chat nécessitent une connexion.",
    "Personal data and chat require a connection.",
    "Los datos personales y el chat necesitan conexión."
  ],
  [
    "Message",
    "Message",
    "Mensaje"
  ],
  [
    "Inscription à une sortie",
    "Joined an outing",
    "Nueva persona en tu quedada"
  ],
  [
    "Mise à jour de sortie",
    "Outing update",
    "Actualización de quedada"
  ],
  [
    "Invitation",
    "Invitation",
    "Invitación"
  ],
  [
    "Système",
    "System",
    "Sistema"
  ],
  [
    "Notification",
    "Notification",
    "Notificación"
  ],
  [
    "Nouveau message",
    "New message",
    "Nuevo mensaje"
  ],
  [
    "Cartographie",
    "Mapping",
    "Cartografía"
  ],
  [
    "Votre guide d’escalade, vos sorties et une communauté pour préparer votre prochaine journée de grimpe.",
    "Your climbing guide, your outings and a community to plan your next day out.",
    "Tu guía de escalada, tus salidas y una comunidad para organizar la próxima jornada."
  ],
  [
    "＋ Enregistrer une sortie",
    "＋ Log an outing",
    "＋ Registrar una salida"
  ],
  [
    "Projets en cours",
    "Active projects",
    "Proyectos activos"
  ],
  [
    "Guide communautaire",
    "Community guidebook",
    "Guía comunitaria"
  ],
  [
    "＋ Nouvelle sortie",
    "＋ New outing",
    "＋ Nueva salida"
  ],
  [
    "＋ Proposer une sortie",
    "＋ Propose an outing",
    "＋ Proponer salida"
  ],
  [
    "En salle",
    "Indoor",
    "En sala"
  ],
  [
    "Sans pratique en salle",
    "No indoor climbing",
    "Sin práctica en sala"
  ],
  [
    "Assurage dynamique, grimpe en falaise, relais, grandes voies…",
    "Dynamic belaying, crag climbing, anchors and multi-pitch routes…",
    "Aseguramiento dinámico, exterior, reuniones, vías largas…"
  ],
  [
    "Profil mis à jour.",
    "Profile updated.",
    "Perfil actualizado."
  ],
  [
    "Impossible d’enregistrer le profil.",
    "Could not save the profile.",
    "No se pudo guardar el perfil."
  ],
  [
    "Parking",
    "Parking area",
    "Parking"
  ],
  [
    "Accès",
    "Approach",
    "Acceso"
  ],
  [
    "Secteur",
    "Sector",
    "Sector"
  ],
  [
    "Latitude",
    "Latitude",
    "Latitud"
  ],
  [
    "Longitude",
    "Longitude",
    "Longitud"
  ],
  [
    "Vous n’avez pas encore ajouté de repère",
    "You have not added a marker yet",
    "Todavía no has añadido puntos"
  ],
  [
    "＋ Ajouter ce repère",
    "＋ Add this marker",
    "＋ Añadir este punto"
  ],
  [
    "Position GPS détectée (précision estimée : ± ",
    "GPS position found (estimated accuracy: ± ",
    "Ubicación detectada (precisión aproximada: ± "
  ],
  [
    "Vérifiez le repère avant de l’ajouter.",
    "Check the marker before adding it.",
    "Revisa el marcador antes de añadirlo."
  ],
  [
    "Repère GPS",
    "GPS marker",
    "Punto GPS"
  ],
  [
    "Partagé",
    "Shared",
    "Compartido"
  ],
  [
    "Privé",
    "Private",
    "Privado"
  ],
  [
    "Voies",
    "Routes",
    "Vías"
  ],
  [
    "Sportive ",
    "Sport climbing ",
    "Deportiva "
  ],
  [
    "Trad ",
    "Trad ",
    "Trad "
  ],
  [
    "Ajouter au carnet",
    "＋ Logbook",
    "＋ Carnet"
  ],
  [
    "Carnet et ascensions",
    "Logbook and ascents",
    "Carnet / ascension"
  ],
  [
    "Sortie enregistrée avec ",
    "Outing saved with ",
    "Salida guardada con "
  ],
  [
    "Escalade sportive au soleil",
    "Sport climbing in the sun",
    "Deportiva al sol"
  ],
  [
    "Expérience en falaise requise",
    "Outdoor experience required",
    "Experiencia de exterior requerida"
  ],
  [
    "Chat",
    "Chat",
    "Chat"
  ],
  [
    "CATALOGUE ET CARNET PERSONNEL",
    "CATALOGUE AND PERSONAL LOGBOOK",
    "CATALOGUE ET CARNET PERSONNEL"
  ],
  [
    "Zone, secteur ou site d’escalade",
    "Area, sector or crag",
    "Zona, sector o escuela"
  ],
  [
    "Ex. Saint-Loup, Gastlosen, Magic Wood…",
    "e.g. Saint-Loup, Gastlosen, Magic Wood…",
    "Ej. Saint-Loup, Gastlosen, Magic Wood…"
  ],
  [
    "CARNET PERSONNEL ET COMMUNAUTAIRE",
    "PERSONAL AND COMMUNITY LOGBOOK",
    "DIARIO PERSONAL Y COMUNITARIO"
  ],
  [
    "Créez une zone, ajoutez-y des secteurs puis renseignez les voies et vos ascensions. Chaque fiche est privée par défaut ; le partage est facultatif.",
    "Create an area, add sectors, then record routes and ascents. Each record is private by default; sharing is optional.",
    "Crea una zona, añade sectores y registra vías y ascensiones. Cada ficha es privada por defecto; compartir es opcional."
  ],
  [
    "Les coordonnées GPS sont facultatives et restent privées, sauf partage explicite.",
    "GPS coordinates are optional and remain private unless explicitly shared.",
    "Las coordenadas GPS son opcionales y permanecen privadas salvo que las compartas expresamente."
  ],
  [
    "Sur cet appareil uniquement",
    "This device only",
    "Solo en este dispositivo"
  ],
  [
    "Chargement de votre carnet…",
    "Loading your logbook…",
    "Cargando tu diario…"
  ],
  [
    "Le catalogue est fourni par OpenBeta et dépend de sa disponibilité. La création manuelle reste accessible ci-dessous, même si le catalogue est indisponible.",
    "The catalogue is provided by OpenBeta and depends on its availability. Manual creation remains available below, even if the catalogue is unavailable.",
    "El catálogo lo proporciona OpenBeta y depende de su disponibilidad. La creación manual sigue disponible aunque falle el catálogo."
  ],
  [
    "Aucune fiche trouvée pour «",
    "No record found for “",
    "No se ha encontrado ninguna ficha para «"
  ],
  [
    "Enregistrer cette zone hors connexion",
    "Save this area offline",
    "Guardar esta zona offline"
  ],
  [
    "OpenBeta :",
    "OpenBeta:",
    "OpenBeta:"
  ],
  [
    "Catalogue local :",
    "Local catalogue:",
    "Catálogo local:"
  ],
  [
    "Ouvrir OpenBeta ↗",
    "Open OpenBeta ↗",
    "Abrir OpenBeta ↗"
  ],
  [
    "Vous n’avez pas encore enregistré de zone sur cet appareil.",
    "You have not saved any areas on this device yet.",
    "Todavía no has guardado zonas en este dispositivo."
  ],
  [
    "Carte hors connexion simplifiée.",
    "Simplified offline map.",
    "Mapa offline simplificado."
  ],
  [
    "Elle comprend les chemins, l’eau, l’occupation du sol, les sommets et les secteurs cartographiés ; elle ne comprend ni images aériennes ni tuiles raster.",
    "Includes paths, water, land use, peaks and mapped crags; it does not include aerial images or raster tiles.",
    "Incluye caminos, agua, usos del suelo, cimas y sectores mapeados; no incluye imágenes aéreas ni teselas raster."
  ],
  [
    "VERTICAL HORIZONS · HORS CONNEXION",
    "VERTICAL HORIZONS · OFFLINE",
    "VERTICAL HORIZONS · SIN CONEXIÓN"
  ],
  [
    "VERTICAL HORIZONS · APERÇU",
    "VERTICAL HORIZONS · PREVIEW",
    "VERTICAL HORIZONS · PREVIEW"
  ],
  [
    "Grandes voies en Valais",
    "Multi-pitch routes in Valais",
    "Vías largas en el Valais"
  ],
  [
    "Samedi",
    "Saturday",
    "Sábado"
  ],
  [
    "Unknown",
    "Unknown",
    "Desconocido"
  ],
  [
    "Début",
    "Start",
    "Inicio"
  ],
  [
    "Emplacement GPS",
    "GPS location",
    "Ubicación GPS"
  ],
  [
    "Coordonnées GPS",
    "GPS coordinates",
    "Coordenadas GPS"
  ],
  [
    "Facultatif",
    "Optional",
    "Opcional"
  ],
  [
    "Nom du site d’escalade",
    "Climbing area name",
    "Nombre del sitio de escalada"
  ],
  [
    "Site d’escalade",
    "Climbing area",
    "Sitio de escalada"
  ],
  [
    "Site",
    "Area",
    "Sitio"
  ],
  [
    "Région",
    "Region",
    "Región"
  ],
  [
    "Pays",
    "Country",
    "País"
  ],
  [
    "Commune",
    "Municipality",
    "Municipio"
  ],
  [
    "Canton",
    "Canton",
    "Cantón"
  ],
  [
    "Description / accès",
    "Description / approach",
    "Descripción / acceso"
  ],
  [
    "Créer un site",
    "Create an area",
    "Crear un sitio"
  ],
  [
    "Modifier le site",
    "Edit area",
    "Modificar el sitio"
  ],
  [
    "Enregistrer le site",
    "Save area",
    "Guardar el sitio"
  ],
  [
    "Le nom du site est obligatoire.",
    "The area name is required.",
    "El nombre del sitio es obligatorio."
  ],
  [
    "Nom du secteur",
    "Sector name",
    "Nombre del sector"
  ],
  [
    "Enregistrer le secteur",
    "Save sector",
    "Guardar el sector"
  ],
  [
    "Aucun secteur n’est encore enregistré dans ce site.",
    "No sectors have been recorded for this area yet.",
    "Todavía no hay sectores registrados en este sitio."
  ],
  [
    "Discipline",
    "Discipline",
    "Disciplina"
  ],
  [
    "Escalade sportive",
    "Sport climbing",
    "Escalada deportiva"
  ],
  [
    "Longueur (m)",
    "Length (m)",
    "Longitud (m)"
  ],
  [
    "Nombre de longueurs",
    "Number of pitches",
    "Número de largos"
  ],
  [
    "Nombre de points d’équipement",
    "Number of protection bolts",
    "Número de puntos de equipamiento"
  ],
  [
    "Type de relais",
    "Anchor type",
    "Tipo de reunión"
  ],
  [
    "Chaîne, relais à deux points, anneau…",
    "Chain, two-point anchor, ring…",
    "Cadena, reunión de dos puntos, anilla…"
  ],
  [
    "État de la voie",
    "Route condition",
    "Estado de la vía"
  ],
  [
    "Non renseigné",
    "Not specified",
    "Sin indicar"
  ],
  [
    "En bon état",
    "Good condition",
    "En buen estado"
  ],
  [
    "À contrôler",
    "Needs checking",
    "Pendiente de revisión"
  ],
  [
    "Dégradée",
    "Damaged",
    "Deteriorada"
  ],
  [
    "Fermée",
    "Closed",
    "Cerrada"
  ],
  [
    "Équipement, accès, remarques utiles…",
    "Equipment, approach and useful notes…",
    "Equipamiento, acceso y observaciones útiles…"
  ],
  [
    "Enregistrer la voie",
    "Save route",
    "Guardar la vía"
  ],
  [
    "En moulinette",
    "Top-rope",
    "En top-rope"
  ],
  [
    "Après travail",
    "Redpoint",
    "Después de trabajarla"
  ],
  [
    "Enregistrer dans mon carnet d’escalade",
    "Save to my climbing logbook",
    "Guardar en mi diario de escalada"
  ],
  [
    "Vérifiez le nombre d’essais.",
    "Check the number of attempts.",
    "Comprueba el número de intentos."
  ],
  [
    "Aucune ascension enregistrée.",
    "No ascents recorded.",
    "Todavía no hay ascensiones registradas."
  ],
  [
    "Aucune voie n’est encore enregistrée. Ajoutez la première fiche.",
    "No routes have been recorded yet. Add the first route.",
    "Todavía no hay vías registradas. Añade la primera ficha."
  ],
  [
    "Voie OpenBeta",
    "OpenBeta route",
    "Vía de OpenBeta"
  ],
  [
    "Carte communautaire",
    "Community map",
    "Mapa comunitario"
  ],
  [
    "Chaque site rassemble son parking, ses secteurs et ses voies. Les membres de la bêta peuvent compléter les coordonnées, les accès, l’orientation et les informations sur les voies.",
    "Each area brings together its parking, sectors and routes. Beta members can add coordinates, access details, aspect and route information.",
    "Cada sitio reúne su parking, sus sectores y sus vías. Los miembros de la beta pueden completar coordenadas, accesos, orientación e información de las vías."
  ],
  [
    "Les fiches de départ sont compilées à partir des sources indiquées ; elles ne prétendent pas être des comptes rendus de visites personnelles.",
    "Initial records are compiled from the cited sources; they are not presented as reports of personal visits.",
    "Las fichas iniciales se recopilan a partir de las fuentes indicadas; no se presentan como reseñas de visitas personales."
  ],
  [
    "Ajouter un repère GPS",
    "Add a GPS marker",
    "Añadir un punto GPS"
  ],
  [
    "Ajouter un site",
    "Add an area",
    "Añadir un sitio"
  ],
  [
    "Base de données collaborative",
    "Collaborative database",
    "Base de datos colaborativa"
  ],
  [
    "Un site comprend plusieurs secteurs ; chaque secteur regroupe les voies qui s’y trouvent. Les informations non sourcées ou non confirmées restent signalées comme telles.",
    "An area contains several sectors, each with its routes. Information without a source or confirmation is labelled accordingly.",
    "Un sitio comprende varios sectores y cada sector agrupa sus vías. La información sin fuente o sin confirmar se identifica como tal."
  ],
  [
    "Réservé aux membres de la bêta",
    "For beta members only",
    "Solo para miembros de la beta"
  ],
  [
    "Rechercher un site, un secteur ou une voie",
    "Search for an area, sector or route",
    "Buscar un sitio, un sector o una vía"
  ],
  [
    "Ex. Dorénaz, Miéville, une cotation…",
    "e.g. Dorénaz, Miéville or a grade…",
    "Ej. Dorénaz, Miéville o una dificultad…"
  ],
  [
    "Parkings et sites d’escalade",
    "Parking areas and climbing sites",
    "Parkings y sitios de escalada"
  ],
  [
    "Lorsqu’il est connu, le parking est indiqué par un repère distinct. Sélectionnez un site pour afficher ses secteurs et les voies documentées.",
    "When known, the parking area is marked separately. Select a site to view its sectors and documented routes.",
    "Cuando se conoce, el parking aparece marcado por separado. Selecciona un sitio para ver sus sectores y las vías documentadas."
  ],
  [
    "Sites répertoriés",
    "Listed areas",
    "Sitios registrados"
  ],
  [
    "Choisissez un site sur la carte ou dans la liste pour afficher sa fiche, ses secteurs et ses voies.",
    "Select an area on the map or in the list to view its record, sectors and routes.",
    "Selecciona un sitio en el mapa o en la lista para ver su ficha, sectores y vías."
  ],
  [
    "Les cotations, l’équipement, les conditions d’accès et les périodes d’ensoleillement peuvent évoluer. Vérifiez les restrictions locales, l’état des équipements et les informations récentes avant de grimper.",
    "Grades, equipment, access conditions and sunlight periods can change. Always check local restrictions, equipment condition and recent information before climbing.",
    "Las dificultades, el equipamiento, las condiciones de acceso y las horas de sol pueden cambiar. Comprueba las restricciones locales, el estado del material y la información reciente antes de escalar."
  ],
  [
    "Aucune source ajoutée pour le moment.",
    "No sources have been added yet.",
    "Todavía no se han añadido fuentes."
  ],
  [
    "Consulté le",
    "Accessed on",
    "Consultado el"
  ],
  [
    "Aucun commentaire. Ajoutez une observation personnelle ou partagez-la avec la communauté.",
    "No comments yet. Add a personal observation or share it with the community.",
    "Todavía no hay comentarios. Añade una observación personal o compártela con la comunidad."
  ],
  [
    "Ajouter un commentaire",
    "Add a comment",
    "Añadir un comentario"
  ],
  [
    "confirmation(s)",
    "confirmation(s)",
    "confirmación(es)"
  ],
  [
    "contestation(s)",
    "challenge(s)",
    "objeción(es)"
  ],
  [
    "Confirmer",
    "Confirm",
    "Confirmar"
  ],
  [
    "Contester / révoquer",
    "Challenge / revoke",
    "Impugnar / revocar"
  ],
  [
    "À documenter",
    "To be documented",
    "Pendiente de documentar"
  ],
  [
    "Information contestée",
    "Disputed information",
    "Información cuestionada"
  ],
  [
    "Confirmée par la communauté · ",
    "Confirmed by the community · ",
    "Confirmada por la comunidad · "
  ],
  [
    "Source documentée · confirmation locale attendue",
    "Source documented · local confirmation pending",
    "Fuente documentada · pendiente de confirmación local"
  ],
  [
    "À vérifier",
    "To be checked",
    "Pendiente de comprobar"
  ],
  [
    "Observation personnelle",
    "Personal observation",
    "Observación personal"
  ],
  [
    "Information rapportée par un membre",
    "Information reported by a member",
    "Información comunicada por un miembro"
  ],
  [
    "Donnée issue d’une source",
    "Information from a source",
    "Dato procedente de una fuente"
  ],
  [
    "Site associé (facultatif)",
    "Linked area (optional)",
    "Sitio asociado (opcional)"
  ],
  [
    "Secteur associé (facultatif)",
    "Linked sector (optional)",
    "Sector asociado (opcional)"
  ],
  [
    "Voie associée (facultatif)",
    "Linked route (optional)",
    "Vía asociada (opcional)"
  ],
  [
    "Aucun site lié",
    "No linked area",
    "Ningún sitio asociado"
  ],
  [
    "Aucune voie liée",
    "No linked route",
    "Ninguna vía asociada"
  ],
  [
    "Site d’escalade · parking indiqué séparément",
    "Climbing area · parking shown separately",
    "Sitio de escalada · parking indicado por separado"
  ],
  [
    "Position GPS à compléter",
    "GPS position to be added",
    "Posición GPS pendiente de completar"
  ],
  [
    "Cotation à confirmer",
    "Grade to be confirmed",
    "Dificultad por confirmar"
  ],
  [
    "Ouvrir la fiche complète",
    "Open full record",
    "Abrir ficha completa"
  ],
  [
    "Secteurs et voies liés à ce repère",
    "Sectors and routes linked to this marker",
    "Sectores y vías vinculados a este punto"
  ],
  [
    "Aucun secteur enregistré.",
    "No sectors recorded.",
    "No hay sectores registrados."
  ],
  [
    "Ouvrir la fiche associée",
    "Open linked record",
    "Abrir ficha asociada"
  ],
  [
    "Titre du repère",
    "Marker title",
    "Título del punto"
  ],
  [
    "Origine de l’information",
    "Information source",
    "Origen de la información"
  ],
  [
    "Topo / source consultée",
    "Guidebook / source consulted",
    "Guía / fuente consultada"
  ],
  [
    "Observation personnelle sur place",
    "Personal observation on site",
    "Observación personal en el lugar"
  ],
  [
    "Cliquez sur la carte à l’emplacement exact ou utilisez votre GPS si vous êtes sur place.",
    "Click the map at the exact location or use GPS if you are on site.",
    "Haz clic en el lugar exacto del mapa o utiliza el GPS si estás allí."
  ],
  [
    "Utiliser ma position",
    "Use my location",
    "Usar mi ubicación"
  ],
  [
    "Information à partager",
    "Information to share",
    "Información que compartir"
  ],
  [
    "Parking autorisé, approche, orientation, conditions du rocher, relais, point à vérifier…",
    "Parking permission, approach, aspect, rock conditions, anchors, details to check…",
    "Parking autorizado, aproximación, orientación, condiciones de la roca, reuniones, datos por comprobar…"
  ],
  [
    "Nom de la source (facultatif)",
    "Source name (optional)",
    "Nombre de la fuente (opcional)"
  ],
  [
    "Lien vers la source (facultatif)",
    "Source link (optional)",
    "Enlace a la fuente (opcional)"
  ],
  [
    "Garder privé",
    "Keep private",
    "Mantener privado"
  ],
  [
    "Choisissez « Observation personnelle » uniquement pour une information constatée sur place. Les repères initiaux sont identifiés comme des données compilées depuis des sources.",
    "Choose “Personal observation” only for information you have verified on site. Initial markers are identified as information compiled from sources.",
    "Selecciona «Observación personal» solo para información comprobada allí. Los puntos iniciales se identifican como datos recopilados de fuentes."
  ],
  [
    "Ajouter le repère à la carte",
    "Add marker to map",
    "Añadir el punto al mapa"
  ],
  [
    "Nom du site",
    "Area name",
    "Nombre del sitio"
  ],
  [
    "Position du site",
    "Area location",
    "Ubicación del sitio"
  ],
  [
    "Touchez la carte ou utilisez le GPS. Les coordonnées de parking se saisissent séparément ci-dessous.",
    "Tap the map or use GPS. Parking coordinates are entered separately below.",
    "Toca el mapa o utiliza el GPS. Las coordenadas del parking se introducen por separado más abajo."
  ],
  [
    "Latitude du site",
    "Area latitude",
    "Latitud del sitio"
  ],
  [
    "Longitude du site",
    "Area longitude",
    "Longitud del sitio"
  ],
  [
    "Parking et accès",
    "Parking and approach",
    "Parking y acceso"
  ],
  [
    "Latitude du parking",
    "Parking latitude",
    "Latitud del parking"
  ],
  [
    "Longitude du parking",
    "Parking longitude",
    "Longitud del parking"
  ],
  [
    "Position du parking sur la carte",
    "Parking location on the map",
    "Ubicación del parking en el mapa"
  ],
  [
    "Informations sur le parking",
    "Parking information",
    "Información sobre el parking"
  ],
  [
    "Accès et approche",
    "Access and approach",
    "Acceso y aproximación"
  ],
  [
    "Restrictions et règles",
    "Restrictions and rules",
    "Restricciones y normas"
  ],
  [
    "Recommandations",
    "Recommendations",
    "Recomendaciones"
  ],
  [
    "Temps d’approche à pied (min)",
    "Walking approach time (min)",
    "Tiempo de aproximación a pie (min)"
  ],
  [
    "Altitude (m)",
    "Altitude (m)",
    "Altitud (m)"
  ],
  [
    "Nature du rocher",
    "Rock type",
    "Tipo de roca"
  ],
  [
    "Lien vers le topo ou la source",
    "Link to guidebook or source",
    "Enlace a la guía o fuente"
  ],
  [
    "Cette fiche est partagée uniquement avec les membres de la bêta. Ses coordonnées GPS ne sont pas indexées publiquement.",
    "This record is shared only with beta members. Its GPS coordinates are not publicly indexed.",
    "Esta ficha solo se comparte con los miembros de la beta. Sus coordenadas GPS no se indexan públicamente."
  ],
  [
    "Ensoleillement en été",
    "Sun exposure in summer",
    "Sol en verano"
  ],
  [
    "Ensoleillement en hiver",
    "Sun exposure in winter",
    "Sol en invierno"
  ],
  [
    "Approche, accès et remarques",
    "Approach, access and notes",
    "Aproximación, acceso y observaciones"
  ],
  [
    "Laissez vides les points, le type de relais, l’équipeur ou les dates lorsqu’ils ne sont pas confirmés par une source fiable.",
    "Leave protection points, anchor type, equipper or dates blank unless confirmed by a reliable source.",
    "Deja sin rellenar los puntos, el tipo de reunión, equipador o fechas cuando no estén confirmados por una fuente fiable."
  ],
  [
    "Longueur totale (m)",
    "Total length (m)",
    "Longitud total (m)"
  ],
  [
    "Année d’ouverture",
    "Year opened",
    "Año de apertura"
  ],
  [
    "Année du rééquipement",
    "Year rebolted",
    "Año del reequipamiento"
  ],
  [
    "Équipé par",
    "Equipped by",
    "Equipado por"
  ],
  [
    "Rééquipement par",
    "Rebolted by",
    "Reequipado por"
  ],
  [
    "Détails du rééquipement",
    "Rebolting details",
    "Detalles del reequipamiento"
  ],
  [
    "Description et remarques",
    "Description and notes",
    "Descripción y observaciones"
  ],
  [
    "Votre observation peut rester privée ou être partagée avec les membres de la bêta.",
    "Your observation can remain private or be shared with beta members.",
    "Tu observación puede ser privada o compartirse con los miembros de la beta."
  ],
  [
    "Conditions récentes, précision sur le parking, remarque sur l’équipement…",
    "Recent conditions, parking details, equipment notes…",
    "Condiciones recientes, detalles del parking, observaciones sobre el equipamiento…"
  ],
  [
    "Privé · vous seul",
    "Private · you only",
    "Privado · solo tú"
  ],
  [
    "Enregistrer le commentaire",
    "Save comment",
    "Guardar comentario"
  ],
  [
    "Aucun site ne correspond à cette recherche.",
    "No areas match this search.",
    "Ningún sitio coincide con esta búsqueda."
  ],
  [
    "Aucune voie enregistrée pour ce secteur.",
    "No routes recorded for this sector.",
    "No hay vías registradas en este sector."
  ],
  [
    "Position GPS du repère",
    "Marker GPS location",
    "Ubicación GPS del punto"
  ],
  [
    "Partagée dans la bêta",
    "Shared in the beta",
    "Compartida en la beta"
  ],
  [
    "Nouvelle inscription à votre sortie",
    "New outing participant",
    "Nueva inscripción en tu salida"
  ],
  ["Proposer une modification","Suggest an edit","Proponer un cambio"],
  ["Motif ou précision (facultatif)","Reason or note (optional)","Motivo o aclaración (opcional)"],
  ["Expliquez ce qui doit être corrigé ou complété…","Explain what should be corrected or completed…","Explica qué habría que corregir o completar…"],
  ["Envoyer la proposition","Submit suggestion","Enviar propuesta"],
  ["Proposition envoyée. La fiche reste inchangée jusqu’à validation.","Suggestion sent. The record stays unchanged until it is approved.","Propuesta enviada. La ficha no cambia hasta que se apruebe."],
  ["Propositions de la communauté","Community suggestions","Propuestas de la comunidad"],
  ["Les fiches publiques ne changent qu’après votre validation.","Shared records only change after your approval.","Las fichas compartidas solo cambian cuando las apruebes."],
  ["Aucune proposition en attente.","No suggestions awaiting review.","No hay propuestas pendientes de revisión."],
  ["Revoir la fiche","Review record","Revisar ficha"],
  ["Refuser","Reject","Rechazar"],
  ["Approuver","Approve","Aprobar"],
  ["Effacer","Clear","Borrar"],
  ["Voir le secteur","View sector","Ver sector"],
  ["Voir toutes les voies","Show all routes","Ver todas las vías"],
  ["Afficher moins","Show fewer","Mostrar menos"],
  ["Classer par","Group by","Agrupar por"],
  ["Historique des voies","Route history","Historial de vías"],
  ["Les 20 premières entrées sont affichées. Chaque voie ouvre sa fiche dans la cartographie commune.","The first 20 entries are shown. Each route opens its entry in the shared map.","Se muestran las 20 primeras entradas. Cada vía abre su ficha en la cartografía compartida."],
];
const climbingUiDictionaryRows=[...new Map(climbingUiRows.map(r=>[r[2],r])).values()];
climbingUiDictionaryRows.forEach(r=>{climbingTranslations.en[r[0]]=r[1];climbingTranslations.es[r[0]]=r[2];if(r[2]&&r[0])climbingSpanishToFrench[r[2]]=r[0];});
const climbingTranslationMaps={en:{...translations.en,...climbingTranslations.en},es:{...translations.es,...climbingTranslations.es}};
function escapeClimbingKey(value){let out='';for(const character of value){if('\\^$.*+?()[]{}|'.includes(character))out+='\\';out+=character;}return out;}
function compileClimbingPattern(mapping){
  const alternatives=Object.keys(mapping).filter(key=>key.length>=4).sort((a,b)=>b.length-a.length)
    .map(escapeClimbingKey).join('|');
  return new RegExp('(^|[^\\p{L}\\p{N}_])('+alternatives+')(?=$|[^\\p{L}\\p{N}_])','giu');
}
const climbingLocalizedPatterns={en:compileClimbingPattern(climbingTranslationMaps.en),es:compileClimbingPattern(climbingTranslationMaps.es)};
const climbingSpanishPattern=compileClimbingPattern(climbingSpanishToFrench);
const climbingSpanishToFrenchLookup=Object.fromEntries(Object.entries(climbingSpanishToFrench).map(([key,value])=>[key.toLocaleLowerCase('fr-CH'),value]));
const climbingTranslationLookups=Object.fromEntries(['en','es'].map(language=>[language,Object.fromEntries(Object.entries(climbingTranslationMaps[language]).map(([key,value])=>[key.toLocaleLowerCase('fr-CH'),value]))]));
let lang='fr';
const isClimbing=()=>!!document.querySelector('#vh-climb-app');
function climbingFrench(value){const trim=value.trim();if(Object.prototype.hasOwnProperty.call(climbingSpanishToFrench,trim))return value.replace(trim,climbingSpanishToFrench[trim]);climbingSpanishPattern.lastIndex=0;return value.replace(climbingSpanishPattern,(match,prefix,key)=>prefix+(climbingSpanishToFrenchLookup[key.toLocaleLowerCase('fr-CH')]||key));}
const originals=new WeakMap(),lastRendered=new WeakMap(),attrOriginals=new WeakMap(),attrRendered=new WeakMap();
function preferred(){const q=new URLSearchParams(location.search).get('lang');if(isClimbing()){if(['fr','en','es'].includes(q))return q;try{const s=localStorage.getItem(CLIMB_KEY);if(['fr','en','es'].includes(s))return s;}catch{}return 'fr';}if(languages.includes(q))return q;try{const s=localStorage.getItem(KEY);if(languages.includes(s))return s;}catch{}return 'fr';}
function t(value){if(!value)return value;if(isClimbing()){let out=climbingFrench(value);if(lang==='fr')return out;const map=climbingTranslationMaps[lang],trim=out.trim();if(Object.prototype.hasOwnProperty.call(map,trim))return out.replace(trim,map[trim]);const pattern=climbingLocalizedPatterns[lang],lookup=climbingTranslationLookups[lang];pattern.lastIndex=0;return out.replace(pattern,(match,prefix,key)=>prefix+(lookup[key.toLocaleLowerCase('fr-CH')]||key));}if(lang==='fr')return value;const map=translations[lang],trim=value.trim();if(Object.prototype.hasOwnProperty.call(map,trim))return value.replace(trim,map[trim]);let out=value;for(const key of Object.keys(map).filter(k=>k.length>=11).sort((a,b)=>b.length-a.length)){if(out.includes(key))out=out.split(key).join(map[key]);}for(const key of Object.keys(map).filter(k=>k.length>=5).sort((a,b)=>b.length-a.length)){if(out.startsWith(key)&&/^[,!:;·( ]/.test(out.slice(key.length,key.length+1))){out=map[key]+out.slice(key.length);break;}}return out;}
function skip(node){const p=node.parentElement;return !p||!!p.closest('script,style,noscript,textarea,code,pre,[contenteditable="true"],[data-no-translate]');}
function textNode(node){if(!node||skip(node)||!node.nodeValue||!node.nodeValue.trim())return;const now=node.nodeValue,last=lastRendered.get(node);if(!originals.has(node)||(last!==undefined&&last!==now))originals.set(node,now);const next=t(originals.get(node));if(next!==now)node.nodeValue=next;lastRendered.set(node,next);}
function attrs(root){if(!root||root.nodeType!==1)return;for(const el of [root,...root.querySelectorAll('*')]){if(el.closest('[data-no-translate]'))continue;for(const name of ['placeholder','title','aria-label','aria-description','alt','content']){if(!el.hasAttribute(name))continue;const now=el.getAttribute(name);let base=attrOriginals.get(el)||{};let last=attrRendered.get(el)||{};if(!(name in base)||(name in last&&now!==last[name]))base[name]=now;const next=t(base[name]);if(next!==now)el.setAttribute(name,next);last[name]=next;attrOriginals.set(el,base);attrRendered.set(el,last);}}}
function tree(root){if(!root)return;const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;while((n=w.nextNode()))textNode(n);attrs(root.nodeType===1?root:root.parentElement);if(root===document.body){if(!window.__vhOriginalTitle)window.__vhOriginalTitle=document.title;document.title=t(window.__vhOriginalTitle);}}
function addSwitcher(){let target=null,box=null;if(isClimbing()){target=document.querySelector('#climb-language-switch');if(!target)return;box=target.querySelector('.language-switch');if(!box){box=document.createElement('div');box.className='language-switch';box.setAttribute('role','group');box.setAttribute('aria-label','Langue');box.innerHTML='<button type="button" data-lang="fr" aria-label="Français">FR</button><button type="button" data-lang="en" aria-label="English">EN</button><button type="button" data-lang="es" aria-label="Español">ES</button>';target.append(box);box.addEventListener('click',e=>{const b=e.target.closest('[data-lang]');if(b)setLanguage(b.dataset.lang);});}}else{let nav=document.querySelector('.site-header nav');if(!nav){const header=document.createElement('header');header.className='site-header';header.innerHTML='<a class="brand" href="../index.html"><span>Vertical Horizons</span></a><nav><a href="index.html">My Progress</a></nav>';document.body.prepend(header);nav=header.querySelector('nav');}box=nav.querySelector('.language-switch');if(!box){box=document.createElement('div');box.className='language-switch';box.setAttribute('role','group');box.setAttribute('aria-label','Langue');box.innerHTML='<button type="button" data-lang="fr" aria-label="Français">FR</button><button type="button" data-lang="en" aria-label="English">EN</button><button type="button" data-lang="es" aria-label="Español">ES</button>';nav.append(box);box.addEventListener('click',e=>{const b=e.target.closest('[data-lang]');if(b)setLanguage(b.dataset.lang);});}}box.querySelectorAll('[data-lang]').forEach(b=>{b.classList.toggle('is-active',b.dataset.lang===lang);b.setAttribute('aria-pressed',String(b.dataset.lang===lang));});}
function setLanguage(next){if(!languages.includes(next))return;lang=next;try{localStorage.setItem(isClimbing()?CLIMB_KEY:KEY,next);}catch{}document.documentElement.lang=next;document.documentElement.dataset.language=next;tree(document.body);addSwitcher();window.dispatchEvent(new CustomEvent('vh-language-change',{detail:{language:next,locale:({fr:'fr-CH',en:'en-GB',es:'es-ES'})[next]}}));}
function init(){lang=preferred();document.documentElement.lang=lang;document.documentElement.dataset.language=lang;addSwitcher();tree(document.body);const observer=new MutationObserver(records=>records.forEach(r=>{if(r.type==='characterData')textNode(r.target);else r.addedNodes.forEach(n=>{if(n.nodeType===3)textNode(n);else if(n.nodeType===1)tree(n);});if(isClimbing())addSwitcher();}));observer.observe(document.body,{subtree:true,childList:true,characterData:true});window.VH_I18N={get language(){return lang;},get locale(){return ({fr:'fr-CH',en:'en-GB',es:'es-ES'})[lang]||'fr-CH';},setLanguage,translate:t};}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();