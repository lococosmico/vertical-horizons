# Tutoriel vidéo — Vertical Horizons · Climbing Beta (FR)

Cette livraison contient un tutoriel de bienvenue en français destiné aux membres invités de la bêta.

## Contenu

- `video/vertical-horizons-climbing-beta-fr.mp4` — export vidéo Full HD, narration, musique originale discrète et sous-titres incrustés.
- `video/poster.jpg` — image d’aperçu.
- `video/storyboard.jpg` — planche de contrôle des 15 scènes.
- `captions-fr.srt` — sous-titres français séparés.
- `script-fr.md` — texte complet de la narration.
- `source/scenes.json` — textes, narration, ordre et durée des scènes.
- `source/build_video.py` — générateur modifiable des visuels et de la vidéo.
- `index.html` — page de prévisualisation locale.

## Modifier le tutoriel

1. Modifier les titres, les textes ou la narration dans `source/scenes.json`.
2. Modifier les maquettes dans `source/build_video.py` si l’interface évolue.
3. Régénérer les exports avec Python 3, Pillow, NumPy, FFmpeg et eSpeak :

```bash
python -m pip install Pillow numpy
python marketing/beta-tutorial-fr/source/build_video.py
```

Le script génère les visuels, la planche, l’affiche, le fichier SRT et le MP4 dans ce dossier.

Un workflow GitHub Actions reconstruit automatiquement les exports lorsqu’un fichier de `source/` est modifié sur cette branche. Le workflow ajoute les nouveaux livrables au commit de la branche de travail. Il ne publie rien sur le site public.

## Précisions importantes sur le contenu

- Les écrans sont des **maquettes illustratives**, reconstruites à partir des fonctionnalités et des styles présents dans le dépôt. Ce ne sont pas des captures d’écran de l’application en direct.
- Les noms, itinéraires, messages, statistiques et résultats visibles dans les maquettes sont fictifs.
- Les fonctions sont présentées selon le périmètre documenté dans `my-progress/climbing/README.md` et le code de `src/climbing/`. Les notifications push sont signalées comme optionnelles et dépendantes de leur configuration.
- Les packs hors connexion sont décrits avec leurs limites réelles : données du guide et cartographie vectorielle simplifiée, sans fond topographique complet, stockés sur l’appareil.
- Les compétences d’assurage du profil sont déclaratives et ne sont pas certifiées par l’application.
- Le coaching My Progress reste facultatif et soumis à une relation active ainsi qu’aux autorisations explicites de la personne.
- La voix de cette première maquette est une synthèse vocale française provisoire. Elle pourra être remplacée par une voix enregistrée sans refaire les visuels.

## Durée et format

Export initial : environ 4 min 07 s, 1920 × 1080, 25 images/s, MP4 H.264 + AAC.
