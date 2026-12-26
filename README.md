# analyse-de-style-video-journalistique2027

- `video_style_kit/` : les quatre documents (analyse, guide de style, modèle, exemple) et deux planches d'images.
- `vps_remote_control/claude-rc.sh` : installe `claude remote-control` dans tmux avec un service systemd. Testé avec un faux `claude`, jamais sur un vrai VPS.
- `sources/` : scripts d'analyse, de rendu des scènes (`scenes.js`) et de création des documents (`docs.py`, `c1.py`, `c2.py`).

Les scripts de `sources/` lisent des fichiers non enregistrés ici : la vidéo d'origine et ses extraits (`v/`), les modèles vocaux (`m/`), les images (`r/`) et la police (`fonts/`).

Le document d'analyse ne contient pas les images de la vidéo d'origine, qui appartiennent à leurs auteurs.
