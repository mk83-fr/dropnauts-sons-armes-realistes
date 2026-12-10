# Sons d'armes réalistes

Ce mod remplace les sons de tir des soldats et des véhicules par des échantillons audio, avec variations de volume et de panoramique selon la position à l’écran.

## Sons pris en charge

- Pistolets et armes de poing
- Fusils, fusils de précision et fusils à pompe
- Mitrailleuses, mitrailleuses de véhicules et autocanons
- Canons de char et lance-roquettes

Les tirs non reconnus gardent le son du jeu. Si un fichier audio ne se charge pas ou si le navigateur n’a pas encore autorisé l’audio, le son natif sert de secours.

## Installation

1. Héberge le dossier complet du mod sur un dépôt compatible avec le gestionnaire de mods Dropnauts.
2. Ajoute l’adresse de `mod.json` au jeu.
3. Autorise le code des mods dans Dropnauts et recharge la partie.
4. Le navigateur déverrouille l’audio au premier clic ou à la première touche.

Le mod est autonome et ne modifie pas le mod Zombies. Les sons restent activés avec `replaceNative: true` dans `config.json`. Mets cette valeur à `false` pour entendre les échantillons en plus des sons du jeu.

## Réglages

Dans `config.json` :

- `enabled` active ou coupe le remplacement des sons.
- `replaceNative` remplace le son du jeu quand un échantillon compatible est chargé.
- `masterVolume` règle le volume des nouveaux échantillons, de `0` à `1`.
- `falloffMeters` règle à quelle distance le volume diminue.
- `minimumDistanceGain` fixe le volume minimal des tirs lointains.
- `panRangeMeters` règle la largeur du panoramique gauche/droite.
- `maxVoicesPerGroup` limite le nombre de tirs simultanés par catégorie.

`window.__tirsRealistes` indique les catégories dont les fichiers audio sont chargés.

## Provenance

La liste des échantillons et leurs licences est dans [LICENCES.md](LICENCES.md). Les sons d’armes portatives sont issus d’un pack CC0 accompagné d’un manifeste de provenance; les fichiers utilisés et les informations du manifeste sont fournis dans `sons/` et `SOURCES_CC0-pack.txt`.
