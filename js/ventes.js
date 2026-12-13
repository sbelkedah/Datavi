/* ==========================================================================
   GRAPHIQUE 1 : D3 BAR CHART RACE
   ========================================================================== */

/* --------------------------------------------------------------------------
   1. DONNÉES DES JEUX ET PARAMÈTRES DE L'ANIMATION
   -------------------------------------------------------------------------- */
const zeldaGames = [
  { name: "The Legend of Zelda", shortName: "The Legend of Zelda", year: 1986, totalSales: 6.51, color: "#B8933E" },
  { name: "The Legend of Zelda II", shortName: "Zelda II", year: 1987, totalSales: 4.38, color: "#9E4442" },
  { name: "A Link to the Past", shortName: "A Link to the Past", year: 1991, totalSales: 4.61, color: "#C78E26" },
  { name: "Link's Awakening", shortName: "Link's Awakening", year: 1993, totalSales: 6.46, color: "#52B2C9" },
  { name: "Ocarina of Time", shortName: "Ocarina of Time", year: 1998, totalSales: 7.60, color: "#3C7D5A" },
  { name: "Majora's Mask", shortName: "Majora's Mask", year: 2000, totalSales: 3.36, color: "#6D3B82" },
  { name: "Oracle of Seasons / Ages", shortName: "Oracle Seasons/Ages", year: 2001, totalSales: 3.96, color: "#CC7339" },
  { name: "Wind Waker", shortName: "Wind Waker", year: 2002, totalSales: 4.43, color: "#156373" },
  { name: "The Minish Cap", shortName: "The Minish Cap", year: 2004, totalSales: 1.76, color: "#4D8B48" },
  { name: "Twilight Princess", shortName: "Twilight Princess", year: 2006, totalSales: 8.85, color: "#5A5E5B" },
  { name: "Phantom Hourglass", shortName: "Phantom Hourglass", year: 2007, totalSales: 4.76, color: "#24487A" },
  { name: "Spirit Tracks", shortName: "Spirit Tracks", year: 2009, totalSales: 2.96, color: "#824032" },
  { name: "Skyward Sword", shortName: "Skyward Sword", year: 2011, totalSales: 3.67, color: "#4A7FA3" },
  { name: "A Link Between Worlds", shortName: "A Link Between Worlds", year: 2013, totalSales: 4.16, color: "#C99D2B" },
  { name: "Breath of the Wild", shortName: "Breath of the Wild", year: 2017, totalSales: 31.15, color: "#53A89B" },
  { name: "Tears of the Kingdom", shortName: "Tears of the Kingdom", year: 2023, totalSales: 20.61, color: "#94A86E" },
  { name: "Echoes of Wisdom", shortName: "Echoes of Wisdom", year: 2024, totalSales: 3.91, color: "#9E5E8A" }
];

const topN = 11;
const startYear = 1986;
const endYear = 2026;
const k = 10;
const frameDuration = 160;

/* --------------------------------------------------------------------------
   2. CALCUL DES COURBES DE VENTES ET INTERPOLATION DES IMAGES CLÉS
   -------------------------------------------------------------------------- */
function getYearlySales(game, year) {
  if (year < game.year) return 0;
  const age = year - game.year;
  const growthCurve = [0.38, 0.64, 0.78, 0.87, 0.93, 0.97, 0.99, 1.0];
  return age < growthCurve.length ? game.totalSales * growthCurve[age] : game.totalSales;
}

const dateValues = [];
for (let y = startYear; y <= endYear; y++) {
  const valuesMap = new Map();
  zeldaGames.forEach((game) => {
    const val = getYearlySales(game, y);
    if (val > 0) valuesMap.set(game.name, val);
  });
  dateValues.push([y, valuesMap]);
}

function rankGames(valueAccessor) {
  const data = zeldaGames
    .map((g) => ({
      name: g.name,
      shortName: g.shortName,
      color: g.color,
      value: valueAccessor(g.name)
    }))
    .filter((d) => d.value > 0)
    .sort((a, b) => d3.descending(a.value, b.value));

  for (let i = 0; i < data.length; i++) {
    data[i].rank = Math.min(topN, i);
  }
  return data;
}

const keyframes = [];
for (let i = 0; i < dateValues.length - 1; i++) {
  const [ka, a] = dateValues[i];
  const [kb, b] = dateValues[i + 1];
  for (let step = 0; step < k; step++) {
    const t = step / k;
    const interpolatedYear = Math.round(ka * (1 - t) + kb * t);
    keyframes.push([
      interpolatedYear,
      rankGames((name) => (a.get(name) || 0) * (1 - t) + (b.get(name) || 0) * t)
    ]);
  }
}
const [lastYear, lastMap] = dateValues[dateValues.length - 1];
keyframes.push([lastYear, rankGames((name) => lastMap.get(name) || 0)]);

const nameframes = d3.groups(keyframes.flatMap(([, data]) => data), (d) => d.name);
const prevFrame = new Map(nameframes.flatMap(([, data]) => d3.pairs(data, (a, b) => [b, a])));
const nextFrame = new Map(nameframes.flatMap(([, data]) => d3.pairs(data)));

function formatFrenchMillions(val) {
  return val.toFixed(2).replace(".", ",") + " M";
}

/* --------------------------------------------------------------------------
   3. CONSTRUCTION DU SVG D3.JS ET RENDU DYNAMIQUE
   -------------------------------------------------------------------------- */
const chartContainer = document.getElementById("sales-chart");
const playBtn = document.getElementById("playBtn");
const pauseBtn = document.getElementById("pauseBtn");
const replayBtn = document.getElementById("replayBtn");

if (chartContainer) {
  let currentFrameIdx = 0;
  let raceTimer = null;
  let isPlaying = false;

  let svgSales, xSales, ySales, updateAxis, updateBars, updateLabels, updateTickerYear;

  function getLabelPositions(val, isMobile, titleWidth) {
    const barEnd = Math.max(4, xSales(val));
    const padInside = isMobile ? 8 : 12;
    const gap = isMobile ? 8 : 12;
    const fitsInside = barEnd >= titleWidth + padInside * 2;

    if (fitsInside) {
      return {
        titleX: padInside,
        valueX: barEnd + gap
      };
    }

    const outsideTitleX = barEnd + (isMobile ? 8 : 10);
    return {
      titleX: outsideTitleX,
      valueX: outsideTitleX + titleWidth + gap
    };
  }

  function buildChart() {
    chartContainer.innerHTML = "";
    const containerWidth = chartContainer.clientWidth || 880;
    const isMobile = containerWidth < 640;

    const margin = isMobile
      ? { top: 34, right: 56, bottom: 8, left: 12 }
      : { top: 40, right: 80, bottom: 10, left: 16 };

    const barSize = isMobile ? 30 : 36;
    const innerWidth = Math.max(200, containerWidth - margin.left - margin.right);
    const innerHeight = barSize * topN;
    const totalWidth = innerWidth + margin.left + margin.right;
    const totalHeight = innerHeight + margin.top + margin.bottom;

    svgSales = d3
      .select("#sales-chart")
      .append("svg")
      .attr("viewBox", [0, 0, totalWidth, totalHeight])
      .attr("width", totalWidth)
      .attr("height", totalHeight);

    const gMain = svgSales
      .append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    xSales = d3.scaleLinear([0, 1], [0, innerWidth]);
    ySales = d3
      .scaleBand()
      .domain(d3.range(topN + 1))
      .rangeRound([0, barSize * (topN + 1)])
      .padding(0.28);

    const axisGroup = gMain.append("g").attr("class", "sales-axis");

    updateAxis = ([, data], transition) => {
      const maxVal = Math.max(7, d3.max(data, (d) => d.value) || 7);
      xSales.domain([0, maxVal]);

      const tickStep = isMobile ? (maxVal > 20 ? 10 : 5) : 5;
      const tickValues = d3.range(0, Math.floor(maxVal) + 1, tickStep);

      const axis = d3
        .axisTop(xSales)
        .tickValues(tickValues)
        .tickSizeOuter(0)
        .tickSizeInner(-innerHeight)
        .tickFormat((d) => `${d} M`);

      const tAxis = axisGroup.transition(transition).call(axis);
      tAxis
        .selectAll(".tick text")
        .attr("dy", isMobile ? "-8px" : "-11px")
        .style("font-size", isMobile ? "10.5px" : "12.5px");

      axisGroup.selectAll(".tick").each(function () {
        const tick = d3.select(this);
        if (tick.select("circle.axis-dot").empty()) {
          tick
            .append("circle")
            .attr("class", "axis-dot")
            .attr("cy", 0)
            .attr("r", isMobile ? 3.8 : 5)
            .attr("fill", "#E6C280");
        }
      });
    };

    const bigYearText = gMain
      .append("text")
      .attr("class", "sales-big-year")
      .attr("x", innerWidth)
      .attr("y", innerHeight - (isMobile ? 4 : 6))
      .style("font-size", isMobile ? "52px" : "92px")
      .text(startYear);

    updateTickerYear = ([year]) => {
      bigYearText.text(year);
    };

    const barsGroup = gMain.append("g");

    updateBars = ([, data], transition) => {
      const visibleData = data.slice(0, topN);

      barsGroup
        .selectAll("g.race-row")
        .data(visibleData, (d) => d.name)
        .join(
          (enter) => {
            const row = enter
              .append("g")
              .attr("class", "race-row")
              .attr("transform", (d) => `translate(0,${ySales((prevFrame.get(d) || d).rank)})`);

            row
              .append("rect")
              .attr("class", "race-rect")
              .attr("x", 0)
              .attr("y", 0)
              .attr("rx", 3)
              .attr("height", ySales.bandwidth())
              .attr("fill", (d) => d.color)
              .attr("width", (d) => Math.max(4, xSales((prevFrame.get(d) || d).value)));

            return row;
          },
          (update) => update,
          (exit) =>
            exit
              .transition(transition)
              .remove()
              .attr("transform", (d) => `translate(0,${ySales((nextFrame.get(d) || d).rank)})`)
              .style("opacity", 0)
              .call((g) =>
                g
                  .select("rect.race-rect")
                  .attr("width", (d) => Math.max(4, xSales((nextFrame.get(d) || d).value)))
              )
        )
        .call((row) =>
          row
            .transition(transition)
            .attr("transform", (d) => `translate(0,${ySales(d.rank)})`)
            .style("opacity", 1)
            .select("rect.race-rect")
            .attr("width", (d) => Math.max(4, xSales(d.value)))
        );
    };

    const labelsGroup = gMain.append("g");

    updateLabels = ([, data], transition) => {
      const visibleData = data.slice(0, topN);

      labelsGroup
        .selectAll("g.race-labels")
        .data(visibleData, (d) => d.name)
        .join(
          (enter) => {
            const g = enter
              .append("g")
              .attr("class", "race-labels")
              .attr("transform", (d) => `translate(0,${ySales((prevFrame.get(d) || d).rank)})`);

            g.append("text")
              .attr("class", "sales-bar-title")
              .attr("y", ySales.bandwidth() / 2)
              .attr("dy", "0.35em")
              .style("font-size", isMobile ? "10.5px" : "13px")
              .text((d) => (isMobile ? d.shortName : d.name));

            g.append("text")
              .attr("class", "sales-value-label")
              .attr("y", ySales.bandwidth() / 2)
              .attr("dy", "0.35em")
              .style("font-size", isMobile ? "9.5px" : "12px")
              .text((d) => formatFrenchMillions((prevFrame.get(d) || d).value));

            g.each(function (d) {
              const row = d3.select(this);
              const titleNode = row.select("text.sales-bar-title").node();
              const label = isMobile ? d.shortName : d.name;
              const fallbackW = label.length * (isMobile ? 5.8 : 7.5);
              const titleW = titleNode && titleNode.getBBox().width > 0 ? titleNode.getBBox().width : fallbackW;
              const initPos = getLabelPositions((prevFrame.get(d) || d).value, isMobile, titleW);

              row.select("text.sales-bar-title").attr("x", initPos.titleX);
              row.select("text.sales-value-label").attr("x", initPos.valueX);
            });

            return g;
          },
          (update) => update,
          (exit) =>
            exit
              .transition(transition)
              .remove()
              .attr("transform", (d) => `translate(0,${ySales((nextFrame.get(d) || d).rank)})`)
              .style("opacity", 0)
        )
        .each(function (d) {
          const rowGroup = d3.select(this);
          const titleNode = rowGroup.select("text.sales-bar-title").node();
          const label = isMobile ? d.shortName : d.name;
          const fallbackW = label.length * (isMobile ? 5.8 : 7.5);
          const titleW = titleNode && titleNode.getBBox().width > 0 ? titleNode.getBBox().width : fallbackW;
          const pos = getLabelPositions(d.value, isMobile, titleW);

          const tRow = rowGroup
            .transition(transition)
            .attr("transform", `translate(0,${ySales(d.rank)})`)
            .style("opacity", 1);

          tRow.select("text.sales-bar-title").attr("x", pos.titleX);

          tRow
            .select("text.sales-value-label")
            .attr("x", pos.valueX)
            .tween("text", function () {
              const startVal = (prevFrame.get(d) || d).value;
              const interp = d3.interpolateNumber(startVal, d.value);
              return function (t) {
                this.textContent = formatFrenchMillions(interp(t));
              };
            });
        });
    };
  }

  /* ------------------------------------------------------------------------
     4. CONTRÔLES DE LECTURE, PAUSE ET REDIMENSIONNEMENT
     ------------------------------------------------------------------------ */
  function renderKeyframe(idx, animDuration = frameDuration) {
    const frame = keyframes[idx];
    if (!frame) return;

    const transition = svgSales.transition().duration(animDuration).ease(d3.easeLinear);

    updateAxis(frame, transition);
    updateTickerYear(frame);
    updateBars(frame, transition);
    updateLabels(frame, transition);
  }

  function playRace() {
    if (isPlaying) return;
    if (currentFrameIdx >= keyframes.length - 1) {
      currentFrameIdx = 0;
    }
    isPlaying = true;
    playBtn.classList.add("is-active");
    pauseBtn.classList.remove("is-active");

    raceTimer = d3.interval(() => {
      if (currentFrameIdx >= keyframes.length - 1) {
        pauseRace(false);
      } else {
        currentFrameIdx++;
        renderKeyframe(currentFrameIdx, frameDuration);
      }
    }, frameDuration);
  }

  function pauseRace(highlightPause = true) {
    isPlaying = false;
    if (raceTimer) {
      raceTimer.stop();
      raceTimer = null;
    }
    playBtn.classList.remove("is-active");
    if (highlightPause) {
      pauseBtn.classList.add("is-active");
    }
  }

  playBtn.addEventListener("click", playRace);
  pauseBtn.addEventListener("click", () => pauseRace(true));
  replayBtn.addEventListener("click", () => {
    pauseRace(false);
    currentFrameIdx = 0;
    renderKeyframe(0, 80);
    setTimeout(playRace, 120);
  });

  buildChart();
  renderKeyframe(0, 0);

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      renderKeyframe(currentFrameIdx, 0);
    });
  }

  setTimeout(playRace, 500);

  let lastWidth = chartContainer.clientWidth;
  const resizeObserver = new ResizeObserver(() => {
    const newWidth = chartContainer.clientWidth;
    if (newWidth && Math.abs(newWidth - lastWidth) > 20) {
      lastWidth = newWidth;
      buildChart();
      renderKeyframe(currentFrameIdx, 0);
    }
  });
  resizeObserver.observe(chartContainer);
}