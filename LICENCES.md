# Provenance des sons

Les échantillons d’armes portatives proviennent du pack [Modern Military Weapons Sound Pack · 38 WAV (CC0)](https://hamsunqiu.itch.io/modern-military-weapons-sound-pack-38-wav-cc0). Sa page indique une licence CC0 et fournit un manifeste avec la provenance de chaque échantillon.

Échantillons retenus :

- Fusils : prises de sons AK-47 de serøutōnin--deprivəd, Freesound 855841–855843.
- Pistolets : LeMudCrab, Freesound 163456 ; synth2, Freesound 844540.
- Fusils à pompe : LeMudCrab, Freesound 163455 ; LilMati, Freesound 405504.
- Fusils de précision : qubodup, Freesound 855606–855607.
- Mitrailleuses : ShawnyBoy, Freesound 165394 ; qubodup, Freesound 160355 (tir d’entraînement d’un système Avenger .50 cal).

Les sons de véhicule proviennent de pages SFX Free qui indiquent la licence CC0 :

- Autocanon : [Heavy Autocannon Fire Blast](https://sfxfree.com/sound/fs-581600-heavy-autocannon-fire-blast), SamsterBirdies.
- Canon de char proche : [Heavy Tank Cannon Fire](https://sfxfree.com/sound/fs-168707-heavy-tank-cannon-fire), qubodup. C’est un tir unique d’une seconde, avec un claquement net et un grave qui retombe rapidement.
- Roquette : [Small Rocket Missile Launch](https://sfxfree.com/sound/fs-521377-small-rocket-missile-launch), Jarusca.

Les pages sources indiquent une licence CC0 pour les clips de véhicule. Ils sont intégrés comme ressources du mod Dropnauts, pas proposés comme bibliothèque audio séparée. Les fichiers `SOURCES_CC0-pack.txt` et `MANIFEST_CC0-pack.csv` conservent les informations de provenance du pack d’armes.


## The Free Firearm Sound Library (CC0)

Les fichiers `sons/proche/*.mp3` (coups proches) et `sons/loin/*.mp3` (mêmes armes enregistrées à moyenne distance) sont découpés dans « The Free Firearm Sound Library » — Prepared SFX Library, enregistrée par Ben Jaszczak, Brian Nelson, Kevin Heras et Matthew Nanney.
Licence : CC0 (« No rights reserved »). Source : https://opengameart.org/content/the-free-firearm-sound-library

Armes utilisées : Walther PPQ, Colt 1911, Bersa (pistolets) ; Smith & Wesson 642 (revolver) ; PPSh, Carl Gustav M45 (pistolets-mitrailleurs) ; AR-15, AK-47, SKS (fusils) ; Tikka T3, Mosin Nagant, Springfield 1917, Savage 10 (fusils à verrou / précision) ; Benelli Nova, Charles Daly, Winchester Model 12, Mossberg 190 (fusils à pompe).


## Snake's Authentic Gun Sounds (F8 Studios)

Les fichiers `sons/meca/*.mp3` (culasses, pompe, rechargements) et `sons/proche/*-snake*.mp3` (coups 5.56, 7.62x39, 7.62x54R, .22LR) viennent de « Snake's Authentic Gun Sounds » de F8 Studios — https://f8studios.itch.io/snakes-authentic-gun-sounds
Enregistrements de vraies armes. Utilisation libre, y compris commerciale, sans crédit obligatoire (l'auteur accepte qu'ils soient notés CC0). Merci à F8 Studios.


## Explosions (CC0)

Les fichiers `sons/explosions/*-proche.mp3` viennent de deux enregistrements CC0 de Freesound, repris du « Modern Military Weapons Sound Pack » de hamsunqiu (fichiers fx_exp_single_near_01/02) :

- Obus, roquettes : [florianreichelt, Explosion](https://freesound.org/people/florianreichelt/sounds/563010/) — CC0.
- Grenades : [SamsterBirdies, Explosion / Gun](https://freesound.org/people/SamsterBirdies/sounds/587445/) — CC0.

Les fichiers `*-loin.mp3` sont dérivés des mêmes enregistrements (filtre passe-bas, échos de terrain, fondu).

## Impacts (CC0)

Les fichiers `sons/impacts/*.mp3` viennent de « Impact Sounds » de Kenney (www.kenney.nl), licence CC0. Crédit non obligatoire.

## Sons synthétisés

Sifflements d'obus, douilles, ricochets, lance-grenades, mortier, acouphène, débris, grenades à main, clic à vide, enrayage, silencieux, claquement supersonique, casque et gilet, tourelles (`effets.js`), ainsi que lance-flammes, armes à énergie, roquettes en vol et moteurs de véhicules (`generer.js`), sont synthétisés par le mod : aucun fichier.


## Moteurs de véhicules (sons/moteurs)

Boucles découpées et réencodées ; le mod les rééchantillonne pour chaque famille de véhicule.

- `moteur-lourd.mp3` : « Engine-loop heavy vehicle/tank » par **Nayckron**, d'après « Car Engine Loop » de **qubodup** — CC-BY 3.0 — https://opengameart.org/content/engine-loop-heavy-vehicletank
- `moteur-leger.mp3` : « Car Engine Loop 96kHz, 4s » par **qubodup** — CC-BY 3.0 — https://opengameart.org/content/car-engine-loop-96khz-4s
- `moto.mp3` : extrait de « Engines - Startup, Idle & Rev » par **dklon** — CC-BY-SA 3.0 (ce fichier dérivé est donc lui aussi sous CC-BY-SA 3.0) — https://opengameart.org/content/engines-startup-idle-rev
