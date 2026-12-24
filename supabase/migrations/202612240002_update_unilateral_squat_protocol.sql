-- Update the unilateral squat proposal without rewriting historical result snapshots.
-- The live catalogue is updated; existing recorded results retain their original unit/protocol.
update public.training_test_catalog
set
  name = 'Squat unilatéral avec repère de profondeur',
  unit = 'répétitions valides / 10',
  equipment = 'Banc, chaise ou sol; conserver le même repère et la même configuration.',
  protocol_steps = '["Choisir un repère de profondeur sans douleur (banc, chaise ou sol) et consigner la configuration utilisée.","Réaliser jusqu’à 10 répétitions par jambe sans aide des mains.","Valider chaque répétition si le repère choisi est atteint de façon contrôlée, le pied reste stable et l’équilibre est conservé.","Consigner le nombre de répétitions valides par jambe (gauche/droite).","Enregistrer le cas échéant le niveau d’assistance/support utilisé (corde, partenaire, élastique).","Arrêter en cas de douleur ou de perte d’équilibre; consigner gauche et droite séparément."]'::jsonb,
  precautions = 'Proposition VH descriptive. Repère de profondeur, équilibre, chaussures et amplitude constants. Aucun diagnostic. Arrêter en cas de douleur. Consigner toujours le niveau d’assistance/support utilisé.',
  updated_at = now()
where id = 'squat-une-jambe';
