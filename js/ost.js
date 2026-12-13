/* ==========================================================================
   GRAPHIQUE 3 : LES THÈMES LES PLUS ÉCOUTÉS (COURBE AUX RUBIS — D3.JS v7)
   ========================================================================== */

/* --------------------------------------------------------------------------
   1. DONNÉES DES OST ET LIENS YOUTUBE
   -------------------------------------------------------------------------- */
const ostData = [
  {
    titre: "Overworld theme",
    jeu: "The Legend of Zelda (1986)",
    vuesTexte: "11 millions de vues",
    vuesNum: 11,
    annee: 1986,
    rubis: "images/rubis/Green_Rupee.webp",
    yt: "https://www.youtube.com/watch?v=ukfppyAQ2uA"
  },
  {
    titre: "Gerudo valley",
    jeu: "The Legend of Zelda: Ocarina of Time (1998)",
    vuesTexte: "27 millions de vues",
    vuesNum: 27,
    annee: 1998,
    rubis: "images/rubis/Gold_Rupee.webp",
    yt: "https://youtu.be/0hEYvdMoF2g?si=UcPrLmLbCtMx8QhT"
  },
  {
    titre: "Lost woods (saria's song)",
    jeu: "The Legend of Zelda: Ocarina of Time (1998)",
    vuesTexte: "17,5 millions de vues",
    vuesNum: 17.5,
    annee: 2000,
    rubis: "images/rubis/Red_Rupee.webp",
    yt: "https://www.youtube.com/watch?v=V9so9y-8Dgk"
  },
  {
    titre: "Ballad of the goddess",
    jeu: "The Legend of Zelda: Skyward Sword (2011)",
    vuesTexte: "7,4 millions de vues",
    vuesNum: 7.4,
    annee: 2011,
    rubis: "images/rubis/Purple_Rupee.webp",
    yt: "https://www.youtube.com/watch?v=v4ReyoNpyrM"
  },
  {
    titre: "Kass theme",
    jeu: "The Legend of Zelda: Breath of the Wild (2017)",
    vuesTexte: "9,4 millions de vues",
    vuesNum: 9.4,
    annee: 2017,
    rubis: "images/rubis/Blue_Rupee.webp",
    yt: "https://youtu.be/XxT7M47LxwE?si=3brrgZG9ygJdnFe7"
  },
  {
    titre: "Colgera battle",
    jeu: "The Legend of Zelda: Tears of the Kingdom (2023)",
    vuesTexte: "4 millions de vues",
    vuesNum: 4,
    annee: 2023,
    rubis: "images/rubis/Silver_Rupee.webp",
    yt: "https://www.youtube.com/watch?v=DZb4wMnUyKM"
  }
];

function formatTitleCaseFirstOnly(str) {
  if (!str) return "";
  const lower = str.toLowerCase();
  return lower.charAt(0).toUpperCase() + lower.slice(1);
}

/* --------------------------------------------------------------------------
   2. CONSTRUCTION DES AXES, DE LA COURBE ET DES RUBIS
   -------------------------------------------------------------------------- */
function initOstChart() {
  const container = d3.select("#ost-chart");
  if (container.empty() || typeof d3 === "undefined") return;

  container.html("");

  const width = 860;
  const height = 450;
  const margin = { top: 55, right: 55, bottom: 55, left: 80 };

  const xScale = d3.scaleLinear()
    .domain([1984, 2027])
    .range([margin.left, width - margin.right]);

  const yScale = d3.scaleLinear()
    .domain([0, 31])
    .range([height - margin.bottom, margin.top]);

  const svg = container.append("svg")
    .attr("class", "ost-svg")
    .attr("viewBox", `0 0 ${width} ${height}`)
    .attr("role", "img")
    .attr("aria-label", "Courbe des thèmes Zelda les plus écoutés sur YouTube");

  const yTicks = [5, 10, 20, 30];
  yTicks.forEach(val => {
    const y = yScale(val);
    svg.append("line")
      .attr("class", "ost-grid-line")
      .attr("x1", margin.left)
      .attr("x2", width - margin.right)
      .attr("y1", y)
      .attr("y2", y);

    svg.append("line")
      .attr("class", "ost-axis-line")
      .attr("x1", margin.left - 7)
      .attr("x2", margin.left)
      .attr("y1", y)
      .attr("y2", y);

    svg.append("text")
      .attr("class", "ost-axis-label")
      .attr("x", margin.left - 14)
      .attr("y", y + 4)
      .attr("text-anchor", "end")
      .text(`${val}M`);
  });

  const xTicks = [1990, 2000, 2010, 2020, 2026];
  const axisBottomY = height - margin.bottom;
  xTicks.forEach(year => {
    const x = xScale(year);
    svg.append("line")
      .attr("class", "ost-axis-line")
      .attr("x1", x)
      .attr("x2", x)
      .attr("y1", axisBottomY)
      .attr("y2", axisBottomY + 7);

    svg.append("text")
      .attr("class", "ost-axis-label")
      .attr("x", x)
      .attr("y", axisBottomY + 25)
      .attr("text-anchor", "middle")
      .text(year);
  });

  const axisTopY = margin.top - 10;
  const axisRightX = width - margin.right + 15;
  svg.append("path")
    .attr("class", "ost-axis-line")
    .attr("d", `M ${margin.left} ${axisTopY} L ${margin.left} ${axisBottomY} L ${axisRightX} ${axisBottomY}`);

  svg.append("path")
    .attr("class", "ost-axis-line")
    .attr("d", `M ${margin.left - 6} ${axisTopY + 10} L ${margin.left} ${axisTopY} L ${margin.left + 6} ${axisTopY + 10}`);

  svg.append("path")
    .attr("class", "ost-axis-line")
    .attr("d", `M ${axisRightX - 10} ${axisBottomY - 6} L ${axisRightX} ${axisBottomY} L ${axisRightX - 10} ${axisBottomY + 6}`);

  const points = ostData.map((d, i) => ({
    ...d,
    titreFormate: formatTitleCaseFirstOnly(d.titre),
    index: i,
    cx: xScale(d.annee),
    cy: yScale(d.vuesNum)
  }));

  const lineGenerator = d3.line()
    .x(d => d.cx)
    .y(d => d.cy);

  svg.append("path")
    .datum(points)
    .attr("class", "ost-curve")
    .attr("d", lineGenerator);

  const connector = svg.append("path")
    .attr("class", "ost-connector")
    .attr("d", "");

  const isMobileInit = window.innerWidth <= 768;
  const rubisW = isMobileInit ? 48 : 34;
  const rubisH = isMobileInit ? 70 : 50;

  const rubisGroups = svg.selectAll("g.ost-rubis-group")
    .data(points)
    .join("g")
    .attr("class", "ost-rubis-group");

  const rubisImages = rubisGroups.append("image")
    .attr("class", "ost-rubis")
    .attr("href", d => d.rubis)
    .attr("x", d => d.cx - rubisW / 2)
    .attr("y", d => d.cy - rubisH / 2)
    .attr("width", rubisW)
    .attr("height", rubisH);

  const rubisHitCircles = rubisGroups.append("circle")
    .attr("cx", d => d.cx)
    .attr("cy", d => d.cy)
    .attr("r", isMobileInit ? 38 : 28)
    .attr("fill", "transparent");

  /* ------------------------------------------------------------------------
     3. INFOBULLE INTERACTIVE ET ÉCOUTE YOUTUBE
     ------------------------------------------------------------------------ */
  const tooltip = container.append("div")
    .attr("class", "ost-tooltip is-hidden");

  const tooltipIcon = tooltip.append("img")
    .attr("class", "ost-tooltip-icon")
    .attr("alt", "Rubis Zelda");

  const tooltipBody = tooltip.append("div").attr("class", "ost-tooltip-body");
  const tooltipTitle = tooltipBody.append("p").attr("class", "ost-tooltip-title");
  const tooltipGame = tooltipBody.append("p").attr("class", "ost-tooltip-game");

  const tooltipFooter = tooltipBody.append("div").attr("class", "ost-tooltip-footer");
  const tooltipViews = tooltipFooter.append("p").attr("class", "ost-tooltip-views");
  const tooltipYtLink = tooltipFooter.append("a")
    .attr("class", "ost-yt-btn")
    .attr("target", "_blank")
    .attr("rel", "noopener noreferrer")
    .html("▶ Écouter sur YouTube");

  let activeItem = null;

  function selectRubis(d) {
    activeItem = d;
    rubisGroups.classed("is-active", item => item.index === d.index);

    tooltipTitle.text(d.titreFormate);
    tooltipGame.text(d.jeu);
    tooltipViews.text(d.vuesTexte);
    tooltipIcon.attr("src", d.rubis).attr("alt", d.titreFormate);
    tooltipYtLink.attr("href", d.yt || "#");
    tooltip.classed("is-hidden", false);

    if (window.innerWidth > 768) {
      if (d.cx < 415) {
        connector.attr("d", `M ${d.cx} ${d.cy - 26} L ${d.cx} 65 L 415 65`);
      } else {
        connector.attr("d", `M ${d.cx} ${d.cy - 26} L ${d.cx} 124`);
      }
    } else {
      connector.attr("d", "");
    }
  }

  function resetRubis() {
    if (window.innerWidth <= 768) return;
    activeItem = null;
    rubisGroups.classed("is-active", false);
    tooltip.classed("is-hidden", true);
    connector.attr("d", "");
  }

  container.on("mouseleave", resetRubis);

  rubisGroups
    .on("mouseenter", function (event, d) {
      if (window.innerWidth > 768) selectRubis(d);
    })
    .on("touchstart", function (event, d) {
      selectRubis(d);
    }, { passive: true })
    .on("click", function (event, d) {
      selectRubis(d);
      if (window.innerWidth > 768 && d.yt && !d.yt.includes("LIEN_")) {
        window.open(d.yt, "_blank", "noopener,noreferrer");
      }
    });

  window.addEventListener("resize", () => {
    const mobileNow = window.innerWidth <= 768;
    const w = mobileNow ? 48 : 34;
    const h = mobileNow ? 70 : 50;

    rubisImages
      .attr("x", d => d.cx - w / 2)
      .attr("y", d => d.cy - h / 2)
      .attr("width", w)
      .attr("height", h);

    rubisHitCircles.attr("r", mobileNow ? 38 : 28);
  });

  if (window.innerWidth <= 768) {
    selectRubis(points[1]);
  }
}

document.addEventListener("DOMContentLoaded", initOstChart);