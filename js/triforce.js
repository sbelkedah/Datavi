/* ==========================================================================
   GRAPHIQUE 2 : PYRAMIDE TRIFORCE (RESPONSIVE MOBILE TACTILE — D3.JS v7)
   ========================================================================== */

const baseLogo = "https://commons.wikimedia.org/wiki/Special:FilePath/";

const jeuxTriforce = [
  { titre: "The Legend of Zelda (1986)", duree: "8", img: "Zelda.png" },
  { titre: "Zelda II: The Adventure of Link", duree: "10", img: "Zelda_II_-_The_Adventure_of_Link.svg" },
  { titre: "Link's Awakening", duree: "14,5", img: "The_Legend_of_Zelda_Link%27s_Awakening.png" },
  { titre: "A Link to the Past", duree: "15,5", img: "The_Legend_of_Zelda_A_Link_to_the_Past.png" },
  { titre: "The Minish Cap", duree: "15,5", img: "The_Legend_of_Zelda_The_Minish_Cap.png" },
  { titre: "A Link Between Worlds", duree: "16", img: "The_Legend_of_Zelda_A_Link_Between_Worlds.png" },
  { titre: "Majora's Mask", duree: "21,5", img: "The_Legend_of_Zelda_Majora%27s_Mask.svg" },
  { titre: "Ocarina of Time", duree: "26,5", img: "The_Legend_of_Zelda_Ocarina_of_Time.svg" },
  { titre: "The Wind Waker", duree: "29", img: "The_Legend_of_Zelda_The_Wind_Waker.svg" },
  { titre: "Skyward Sword", duree: "31", img: "The_Legend_of_Zelda_Skyward_Sword.png" },
  { titre: "Twilight Princess", duree: "37", img: "The_Legend_of_Zelda_Twilight_Princess.png" },
  { titre: "Breath of the Wild", duree: "50,5", img: "The_Legend_of_Zelda_Breath_of_the_Wild.svg" },
  { titre: "Tears of the Kingdom", duree: "59", img: "The_Legend_of_Zelda_Tears_of_the_Kingdom.svg" }
];

// Ratio équilatéral exact (1 / sqrt(3) ≈ 0.57735)
const RATIO = 0.57735;

function createTrapezePath(sx, sy, y1, y2, extraPad = 0) {
  const w1 = (y1 - sy) * RATIO + extraPad;
  const w2 = (y2 - sy) * RATIO + extraPad;
  return `M ${sx - w1} ${y1} L ${sx + w1} ${y1} L ${sx + w2} ${y2} L ${sx - w2} ${y2} Z`;
}

function initTriforceChart() {
  const container = d3.select("#triforce-chart");
  if (container.empty() || typeof d3 === "undefined") return;

  container.html("");

  const isMobileInit = window.innerWidth <= 768;
  const centerX = 550;
  const topY = 84;
  const topStep = 32;                   // 6 paliers × 32 = 192 px
  const midY = topY + 6 * topStep;      // 276
  const botStep = 192 / 7;              // 7 paliers × 27.43 = 192 px (bas à y = 468)
  const halfBase = 6 * topStep * RATIO; // ≈ 110.85 px

  const data = jeuxTriforce.map((jeu, i) => {
    const isTop = i < 6;
    const baseColor = `rgb(255, ${Math.floor(195 - i * 4.5)}, 15)`;

    if (isTop) {
      const y1 = topY + i * topStep;
      const y2 = y1 + topStep;
      // Élargit la zone cliquable des pointes du haut pour un toucher facile sur mobile
      const touchPad = i === 0 ? 48 : i === 1 ? 34 : i === 2 ? 22 : 12;
      return {
        ...jeu,
        index: i,
        baseColor,
        cx: centerX,
        cy: y1 + topStep / 2,
        pieces: [createTrapezePath(centerX, topY, y1, y2)],
        hitPath: createTrapezePath(centerX, topY, y1, y2, touchPad)
      };
    } else {
      const y1 = midY + (i - 6) * botStep;
      const y2 = y1 + botStep;
      const leftCenterX = centerX - halfBase;
      const rightCenterX = centerX + halfBase;
      return {
        ...jeu,
        index: i,
        baseColor,
        cx: leftCenterX,
        cy: y1 + botStep / 2,
        pieces: [
          createTrapezePath(leftCenterX, midY, y1, y2),
          createTrapezePath(rightCenterX, midY, y1, y2)
        ],
        hitPath: createTrapezePath(centerX, topY, y1, y2, 10)
      };
    }
  });

  // Sur mobile, recadre le viewBox autour de la Triforce pour qu'elle prenne toute la largeur
  const svg = container.append("svg")
    .attr("class", "triforce-svg")
    .attr("viewBox", isMobileInit ? "240 -25 620 535" : "0 0 1100 535")
    .attr("role", "img")
    .attr("aria-label", "Pyramide Triforce de la durée de vie des jeux Zelda");

  // 1. Grande image triforce.png alignée
  svg.append("image")
    .attr("class", "triforce-bg-img")
    .attr("href", "images/triforce.png")
    .attr("x", centerX - 355)
    .attr("y", -48)
    .attr("width", 710)
    .attr("height", 580)
    .attr("preserveAspectRatio", "xMidYMid meet");

  // 2. Groupe des paliers avec séparateurs fins blancs
  const tiersGroup = svg.append("g").attr("class", "triforce-tiers");

  const tierGroups = tiersGroup.selectAll("g.triforce-tier")
    .data(data)
    .join("g")
    .attr("class", "triforce-tier");

  tierGroups.selectAll("path.triforce-piece")
    .data(d => d.pieces.map(path => ({ path, baseColor: d.baseColor })))
    .join("path")
    .attr("class", "triforce-piece")
    .attr("d", d => d.path)
    .attr("fill", d => d.baseColor)
    .attr("stroke", "#FFFFFF")
    .attr("stroke-width", 1.2);

  // 3. Contours extérieurs nets des 3 triangles de la Triforce
  const botY = midY + 7 * botStep;
  const fullHalfBase = halfBase * 2;
  const trianglesOutlines = [
    `M ${centerX} ${topY} L ${centerX + halfBase} ${midY} L ${centerX - halfBase} ${midY} Z`,
    `M ${centerX - halfBase} ${midY} L ${centerX} ${botY} L ${centerX - fullHalfBase} ${botY} Z`,
    `M ${centerX + halfBase} ${midY} L ${centerX + fullHalfBase} ${botY} L ${centerX} ${botY} Z`
  ];

  svg.selectAll("path.triforce-outline")
    .data(trianglesOutlines)
    .join("path")
    .attr("class", "triforce-outline")
    .attr("d", d => d);

  // 4. Zones de survol / toucher élargies et transparentes
  tierGroups.append("path")
    .attr("class", "triforce-hit")
    .attr("d", d => d.hitPath)
    .attr("fill", "transparent");

  // 5. Ligne et point de liaison vers l'infobulle (desktop uniquement)
  const connectorLine = svg.append("line")
    .attr("x1", 265)
    .attr("y1", 160)
    .attr("x2", centerX)
    .attr("y2", topY + topStep / 2)
    .attr("stroke", "#E6C280")
    .attr("stroke-width", 2.2)
    .attr("stroke-dasharray", "5 4")
    .style("pointer-events", "none")
    .style("opacity", 0);

  const connectorPoint = svg.append("circle")
    .attr("r", 6.5)
    .attr("fill", "#E6C280")
    .attr("stroke", "#06170B")
    .attr("stroke-width", 2)
    .style("pointer-events", "none")
    .style("opacity", 0);

  // 6. Infobulle HTML pilotée par D3
  const tooltip = container.append("div")
    .attr("class", "triforce-tooltip is-hidden");

  const logoFrame = tooltip.append("div")
    .attr("class", "triforce-logo-frame");

  const logoImg = logoFrame.append("img")
    .attr("class", "triforce-logo")
    .attr("alt", "Logo du jeu Zelda");

  const durationEl = tooltip.append("div")
    .attr("class", "triforce-game-duration");

  function selectTier(d) {
    tierGroups.selectAll("path.triforce-piece")
      .attr("fill", p => p.baseColor)
      .style("filter", "none");

    tierGroups.filter(item => item.index === d.index)
      .selectAll("path.triforce-piece")
      .attr("fill", "#D9531E")
      .style("filter", "drop-shadow(0 0 8px rgba(230, 194, 128, 0.65))");

    logoImg.attr("src", baseLogo + d.img).attr("alt", `Logo ${d.titre}`);
    durationEl.html(`Histoire principale : <strong>${d.duree} h</strong>`);
    tooltip.classed("is-hidden", false);

    const isMobile = window.innerWidth <= 768;
    if (!isMobile) {
      connectorPoint
        .attr("cx", d.cx)
        .attr("cy", d.cy)
        .style("opacity", 1);

      connectorLine
        .attr("x1", 265)
        .attr("y1", 160)
        .attr("x2", d.cx)
        .attr("y2", d.cy)
        .style("opacity", 1);
    } else {
      connectorPoint.style("opacity", 0);
      connectorLine.style("opacity", 0);
    }
  }

  function resetTier() {
    if (window.innerWidth <= 768) return;
    tierGroups.selectAll("path.triforce-piece")
      .attr("fill", p => p.baseColor)
      .style("filter", "none");

    tooltip.classed("is-hidden", true);
    connectorLine.style("opacity", 0);
    connectorPoint.style("opacity", 0);
  }

  tierGroups.select("path.triforce-hit")
    .on("mouseenter", function (event, d) {
      if (window.innerWidth > 768) selectTier(d);
    })
    .on("touchstart", function (event, d) {
      selectTier(d);
    }, { passive: true })
    .on("click", function (event, d) {
      selectTier(d);
    });

  svg.on("mouseleave", resetTier);

  // Met à jour le cadrage automatiquement si on redimensionne la fenêtre
  window.addEventListener("resize", () => {
    const mobile = window.innerWidth <= 768;
    svg.attr("viewBox", mobile ? "240 -25 620 535" : "0 0 1100 535");
  });

  if (isMobileInit) {
    selectTier(data[7]);
  }
}

document.addEventListener("DOMContentLoaded", initTriforceChart);