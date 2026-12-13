/* ==========================================================================
   GRAPHIQUE 4 : CARTOGRAPHIE D'HYRULE (MÉDAILLONS AGRANDIS MOBILE — D3.JS v7)
   ========================================================================== */

/* --------------------------------------------------------------------------
   1. DONNÉES DES LIEUX D'HYRULE ET COORDONNÉES SUR LA CARTE
   -------------------------------------------------------------------------- */
const hyruleLocations = [
  {
    id: "cocorico",
    nom: "Village cocorico",
    peuple: "Sheikahs & Hyliens",
    skulltulas: 8,
    quartsCoeur: 4,
    quetes: 3,
    total: 15,
    couleur: "#8B3DFF",
    icone: "images/medallion/Shadow_Medallion_Model.webp",
    x: 616,
    y: 356
  },
  {
    id: "chateau",
    nom: "Château d'hyrule",
    peuple: "Hyliens",
    skulltulas: 4,
    quartsCoeur: 5,
    quetes: 5,
    total: 14,
    couleur: "#EAB308",
    icone: "images/medallion/Light_Medallion_Model.webp",
    x: 434,
    y: 256
  },
  {
    id: "gerudo",
    nom: "Forteresse gerudo",
    peuple: "Gerudos",
    skulltulas: 6,
    quartsCoeur: 4,
    quetes: 2,
    total: 12,
    couleur: "#EA580C",
    icone: "images/medallion/Spirit_Medallion_Model.webp",
    x: 246,
    y: 364
  },
  {
    id: "hylia",
    nom: "Lac hylia",
    peuple: "Hyliens & Scientifique",
    skulltulas: 5,
    quartsCoeur: 3,
    quetes: 2,
    total: 10,
    couleur: "#38BDF8",
    icone: "images/medallion/Blue_Potion.webp",
    x: 414,
    y: 626
  },
  {
    id: "zora",
    nom: "Domaine zora",
    peuple: "Zoras",
    skulltulas: 4,
    quartsCoeur: 3,
    quetes: 2,
    total: 9,
    couleur: "#2563EB",
    icone: "images/medallion/Water_Medallion_Model.webp",
    x: 842,
    y: 394
  },
  {
    id: "peril",
    nom: "Village goron",
    peuple: "Gorons",
    skulltulas: 4,
    quartsCoeur: 2,
    quetes: 2,
    total: 8,
    couleur: "#DC2626",
    icone: "images/medallion/Fire_Medallion_Model.webp",
    x: 622,
    y: 196
  },
  {
    id: "lonlon",
    nom: "Ranch lon lon",
    peuple: "Hyliens (Talon & Malon)",
    skulltulas: 4,
    quartsCoeur: 1,
    quetes: 2,
    total: 7,
    couleur: "#F8FAFC",
    icone: "images/medallion/Lait_Lon_Lon.webp",
    x: 392,
    y: 432
  },
  {
    id: "kokiri",
    nom: "Forêt kokiri",
    peuple: "Kokiris & Mojos",
    skulltulas: 3,
    quartsCoeur: 1,
    quetes: 1,
    total: 5,
    couleur: "#16A34A",
    icone: "images/medallion/Forest_Medallion_Model.webp",
    x: 688,
    y: 558
  }
];

function formatTitleFirstLetter(str) {
  if (!str) return "";
  const lower = str.toLowerCase();
  return lower.charAt(0).toUpperCase() + lower.slice(1);
}

/* --------------------------------------------------------------------------
   2. CONSTRUCTION DE LA CARTE SVG ET DES MARQUEURS PROPORTIONNELS
   -------------------------------------------------------------------------- */
function initCarteChart() {
  const container = d3.select("#carte-chart");
  if (container.empty() || typeof d3 === "undefined") return;

  container.html("");

  const width = 1000;
  const height = 740;
  const maxScore = 15;

  function getSizeScale(mobile) {
    return d3.scaleSqrt()
      .domain([5, maxScore])
      .range(mobile ? [62, 96] : [42, 68]);
  }

  let isMobile = window.innerWidth <= 768;
  let sizeScale = getSizeScale(isMobile);

  const mapWrapper = container.append("div")
    .attr("class", "carte-map-wrapper");

  const svg = mapWrapper.append("svg")
    .attr("class", "carte-svg")
    .attr("viewBox", `0 0 ${width} ${height}`)
    .attr("role", "img")
    .attr("aria-label", "Carte interactive d'Hyrule dans Ocarina of Time");

  svg.append("image")
    .attr("href", "images/carte-hyrule.webp")
    .attr("x", 0)
    .attr("y", 0)
    .attr("width", width)
    .attr("height", height)
    .attr("preserveAspectRatio", "xMidYMid slice");

  const markers = svg.selectAll("g.carte-marker")
    .data(hyruleLocations)
    .join("g")
    .attr("class", "carte-marker")
    .attr("transform", d => `translate(${d.x}, ${d.y})`);

  const markerIcons = markers.append("image")
    .attr("class", "carte-marker-icon")
    .attr("href", d => d.icone)
    .attr("x", d => -sizeScale(d.total) / 2)
    .attr("y", d => -sizeScale(d.total) / 2)
    .attr("width", d => sizeScale(d.total))
    .attr("height", d => sizeScale(d.total));

  const badgeGroup = markers.append("g")
    .attr("transform", d => {
      const offset = sizeScale(d.total) * 0.42;
      return `translate(${offset + 8}, ${offset * 0.45})`;
    });

  const badgeCircles = badgeGroup.append("circle")
    .attr("class", "carte-badge-circle")
    .attr("r", isMobile ? 15 : 12);

  badgeGroup.append("text")
    .attr("class", "carte-badge-text")
    .text(d => d.total);

  markers.append("circle")
    .attr("r", 46)
    .attr("fill", "transparent");

  /* ------------------------------------------------------------------------
     3. MINI-FENÊTRE DES STATISTIQUES ET ADAPTATION RESPONSIVE
     ------------------------------------------------------------------------ */
  const panel = container.append("div")
    .attr("class", "carte-panel");

  const panelTop = panel.append("div")
    .attr("class", "carte-panel-top");

  const panelHeader = panelTop.append("div");
  panelHeader.append("span")
    .attr("class", "carte-panel-kicker")
    .text("Cartographie d'Hyrule");

  const panelTitle = panelHeader.append("h3")
    .attr("class", "carte-panel-title");

  const panelEmblem = panelTop.append("div")
    .attr("class", "carte-panel-emblem");

  const panelEmblemImg = panelEmblem.append("img")
    .attr("alt", "Médaillon du lieu");

  const statsList = panel.append("ul")
    .attr("class", "carte-panel-stats");

  const statPeuple = statsList.append("li");
  const statSkulltulas = statsList.append("li");
  const statCoeurs = statsList.append("li");
  const statQuetes = statsList.append("li");
  const statTotal = statsList.append("li").attr("class", "carte-panel-total");

  const progressTrack = panel.append("div")
    .attr("class", "carte-progress-track");

  const progressFill = progressTrack.append("div")
    .attr("class", "carte-progress-fill");

  function selectLocation(d) {
    markers.classed("is-active", item => item.id === d.id);

    panelTitle.text(formatTitleFirstLetter(d.nom));
    panelEmblemImg.attr("src", d.icone).attr("alt", d.nom);
    panelEmblem.style("border-color", d.couleur);
    panel.style("border-color", d.couleur);

    statPeuple.html(`Peuple : <strong>${d.peuple}</strong>`);
    statSkulltulas.html(`Skulltulas d'or : <strong>${d.skulltulas}</strong>`);
    statCoeurs.html(`Quarts de Cœur : <strong>${d.quartsCoeur}</strong>`);
    statQuetes.html(`Mini-jeux et quêtes : <strong>${d.quetes}</strong>`);
    statTotal.html(`Total secrets et activités : <strong>${d.total}</strong>`);

    const pct = Math.round((d.total / maxScore) * 100);
    progressFill
      .style("width", `${pct}%`)
      .style("background-color", d.couleur);
  }

  markers
    .on("mouseenter", function (event, d) {
      if (window.innerWidth > 768) selectLocation(d);
    })
    .on("touchstart", function (event, d) {
      selectLocation(d);
    }, { passive: true })
    .on("click", function (event, d) {
      selectLocation(d);
    });

  window.addEventListener("resize", () => {
    const mobileNow = window.innerWidth <= 768;
    if (mobileNow !== isMobile) {
      isMobile = mobileNow;
      sizeScale = getSizeScale(isMobile);

      markerIcons
        .attr("x", d => -sizeScale(d.total) / 2)
        .attr("y", d => -sizeScale(d.total) / 2)
        .attr("width", d => sizeScale(d.total))
        .attr("height", d => sizeScale(d.total));

      badgeGroup.attr("transform", d => {
        const offset = sizeScale(d.total) * 0.42;
        return `translate(${offset + 8}, ${offset * 0.45})`;
      });

      badgeCircles.attr("r", isMobile ? 15 : 12);
    }
  });

  // Affiche Village Cocorico par défaut
  selectLocation(hyruleLocations[0]);
}

document.addEventListener("DOMContentLoaded", initCarteChart);