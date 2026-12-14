# The Legend of Data - Datavi (1986–2026)

> **Projet universitaire — SAÉ 3.03 : Concevoir des visualisations de données**  
> **BUT Métiers du Multimédia et de l'Internet (MMI)** — IUT de Marne-la-Vallée (Université Gustave Eiffel)

**Site en ligne (GitHub Pages) :** [https://sbelkedah.github.io/Datavi/](https://sbelkedah.github.io/Datavi/)

---

## Présentation & Thème du projet

À l'occasion des **40 ans de la saga *The Legend of Zelda* (1986–2026)**, **The Legend of Data** propose une exploration interactive de l'évolution commerciale, ludique, musicale et géographique de la franchise culte de Nintendo.

Depuis le premier épisode sur NES en 1986 jusqu'aux mondes ouverts contemporains sur Nintendo Switch, la saga s'est continuellement réinventée. Ce site web de datavisualisation retrace cette évolution à travers une narration visuelle immersive ponctuée de quatre graphiques interactifs réalisés en **D3.js (SVG)** et entièrement adaptés aux écrans desktop et mobiles.

---

## Les 4 visualisations interactives

### 1. Évolution des ventes cumulées (1986–2026) — *Bar Chart Race*
* **Fichiers :** `js/ventes.js` · `css/ventes.css`
* **Type de visualisation :** Course de barres horizontales animée (top 11 des opus majeurs, en millions d'unités vendues).
* **Interactivité & Fonctionnalités :**
  * Animation fluide chronologique de 1986 à 2026 avec compteur d'année dynamique en arrière-plan.
  * Contrôles interactifs (**Lecture**, **Pause**, **Rejouer**) et recalcul automatique à la volée lors du redimensionnement de la fenêtre (`ResizeObserver`).
  * Adaptation mobile avec noms raccourcis et repositionnement intelligent des étiquettes chiffrées.

### 2. Durée de vie des jeux Zelda — *Pyramide Triforce*
* **Fichiers :** `js/triforce.js` · `css/triforce.css`
* **Type de visualisation :** Pyramide géométrique vectorielle inspirée de la Triforce classant 13 épisodes majeurs selon la durée de leur histoire principale (de 8 h pour le premier opus à 59 h pour *Tears of the Kingdom*).
* **Interactivité & Fonctionnalités :**
  * Survol (desktop) ou toucher (mobile) d'un palier mettant en surbrillance le fragment correspondant et affichant le logo officiel du jeu ainsi que sa durée exacte.
  * Recadrage dynamique du `viewBox` SVG sur smartphone pour maximiser la lisibilité et élargissement des zones tactiles sur les paliers supérieurs.

### 3. Les thèmes les plus écoutés (Bande-son) — *Courbe chronologique aux Rubis*
* **Fichiers :** `js/ost.js` · `css/ost.css`
* **Type de visualisation :** Courbe d'évolution chronologique des morceaux emblématiques de la saga selon leur popularité (en millions d'écoutes), ponctuée de Rubis colorés.
* **Interactivité & Fonctionnalités :**
  * Chaque Rubis représente un thème culte (*Overworld Theme*, *Gerudo Valley*, *Lost Woods*, *Ballad of the Goddess*, *Kass Theme*, *Colgera Battle*).
  * Affichage d'une fiche détaillée avec lien direct vers l'écoute sur **YouTube** (et ouverture directe au clic sur ordinateur).

### 4. Cartographie d'Hyrule — *Symboles proportionnels*
* **Fichiers :** `js/carte.js` · `css/carte.css`
* **Type de visualisation :** Carte interactive d'Hyrule (*Ocarina of Time*) associant 8 lieux emblématiques aux Médaillons des Sages et objets iconiques.
* **Interactivité & Fonctionnalités :**
  * Taille des médaillons proportionnelle à la densité totale de secrets et d'activités grâce à une échelle racine carrée (`d3.scaleSqrt()`), accompagnée d'une pastille chiffrée.
  * Panneau statistique dynamique détaillant le peuple résident, le nombre de Skulltulas d'or, de Quarts de Cœur, de mini-jeux/quêtes et une barre de progression.

---

## Design & Maquettage (Figma)

L'identité visuelle (« *The Legend of Datavi* ») et l'architecture de l'interface ont été intégralement conçues sur **Figma** avant l'intégration front-end :
* **Maquettes Desktop & Mobile (390 px) :** conception d'une expérience réellement responsive où les interactions au survol (infobulles flottantes avec connecteurs SVG) se transforment sur tactile en fiches empilées sélectionnées par défaut.
* **Charte graphique & Typographie :**
  * Palette inspirée de l'univers d'Hyrule : vert forêt profond (`#0E3D29`), vert nocturne (`#06170B`), or royal (`#E6C280`) et crème parchemin (`#DDD3B4`).
  * Alliance de typographies thématiques (*Triforce*, *The Wild Breath of Zelda*, *Cinzel*) et d'une police moderne lisible pour les données et textes courants (*Inter*).
* **Habillage narratif :** création d'un logo dédié, d'une mosaïque célébrant les 40 ans de la saga et de 4 bannières de transition adaptatives (`<picture>` desktop/mobile).

---

## Technologies & Librairies utilisées

* **HTML5 sémantique & CSS3 :** Flexbox, CSS Grid, variables CSS (`:root`), animations fluides et media queries responsive.
* **JavaScript (ES6 Modules) :** architecture modulaire séparant chaque visualisation.
* **[D3.js v7](https://d3js.org/) :** génération et manipulation des graphiques vectoriels SVG, échelles (`scaleLinear`, `scaleBand`, `scaleSqrt`), courbes (`d3.line`), transitions et gestion des événements souris/tactile.
* **Git & GitHub Pages :** gestion de versions et déploiement continu.

---

## Structure du projet

```text
Datavi/
├── index.html               # Structure principale, navigation, sections et mentions légales (LCEN/RGPD)
├── css/
│   ├── style.css            # Charte graphique globale, polices, navbar, hero, prologue et footer
│   ├── ventes.css           # Styles du graphique 1 (Bar Chart Race)
│   ├── triforce.css         # Styles du graphique 2 (Pyramide Triforce)
│   ├── ost.css              # Styles du graphique 3 (Courbe aux Rubis)
│   └── carte.css            # Styles du graphique 4 (Cartographie d'Hyrule)
├── js/
│   ├── ventes.js            # Logique D3.js et animation de la course des ventes
│   ├── triforce.js          # Génération géométrique SVG des paliers de la Triforce
│   ├── ost.js               # Courbe des OST, infobulle et intégration YouTube
│   └── carte.js             # Carte proportionnelle d'Hyrule et panneau de statistiques
├── fonts/                   # Polices locales (Triforce, The Wild Breath of Zelda, Cinzel)
├── images/                  # Bannières desktop/mobile, carte d'Hyrule, rubis et médaillons
└── logo/                    # Logo principal et favicon
