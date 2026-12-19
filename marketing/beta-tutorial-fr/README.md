# Tutoriel vidéo — Vertical Horizons · Climbing Beta (FR)

Version courte destinée aux membres invités de la bêta, avec narration française masculine de synthèse vocale neuronale et sous-titres.

## Livrables

- `video/vertical-horizons-climbing-beta-fr.mp4` — export Full HD (1920 × 1080), H.264 + AAC.
- `video/poster.jpg` — image d’aperçu.
- `video/storyboard.jpg` — planche de contrôle des 10 scènes.
- `captions-fr.srt` — sous-titres français séparés.
- `script-fr.md` — texte complet de la narration.
- `source/scenes.json` — textes, voix, séquence et paramètres de durée.
- `source/build_video.py` — générateur modifiable des visuels et de la vidéo.
- `index.html` — page locale de prévisualisation.

## Voix et durée

La narration utilise **Microsoft Edge Neural TTS**, voix `fr-FR-HenriNeural` (masculine, français de France). Le service est appelé depuis le workflow GitHub Actions avec le paquet Python `edge-tts`. Aucun fichier de clé API n’est stocké dans le dépôt. La durée maximale configurée est de 119 secondes ; le script interrompt la génération si elle est dépassée.

Pour obtenir une autre interprétation, modifiez `voice` et les textes dans `source/scenes.json`. Une voix humaine enregistrée peut également remplacer la piste générée sans refaire les visuels.

## Modifier et reconstruire

1. Modifier le texte et les scènes dans `source/scenes.json`.
2. Ajuster les maquettes dans `source/build_video.py` si l’interface évolue.
3. Pour une reconstruction locale, installer Python 3, Pillow, NumPy, Edge TTS et FFmpeg, puis lancer :

```bash
python -m pip install Pillow numpy edge-tts
python marketing/beta-tutorial-fr/source/build_video.py
```

Le workflow GitHub Actions reconstruit les livrables à chaque modification de `source/` sur cette branche et ajoute les résultats au commit. Cette branche reste séparée de `main` : rien n’est publié sur le site public.

## Fidélité à la bêta

- Les écrans du tutoriel sont des **maquettes illustratives** basées sur le dépôt, pas des captures de l’application en direct. Les noms et données affichés sont fictifs.
- La bêta documente le journal de sorties et de voies, les points GPS séparés, le guide OpenBeta avec création manuelle, les profils, les cordées, les messages et notifications dans l’application, l’entraînement et les packs hors connexion.
- Les notifications push nécessitent une configuration VAPID et l’autorisation du navigateur ; elles ne sont donc pas présentées comme activées par défaut.
- Les packs hors connexion contiennent les données du guide et une cartographie vectorielle simplifiée, pas un fond topographique complet. Ils restent sur l’appareil.
- Les attentes d’assurage dans les profils sont déclaratives ; l’application ne délivre pas de certification.
- Le coaching My Progress est facultatif et soumis aux autorisations explicites de la personne.

## Format

Full HD, 25 images/s, MP4 H.264 + AAC. Le script applique une limite stricte de 119 secondes à la durée du rendu.
