// Count-up stats, trend line and typed SQL
(() => {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const once = (node, run) => new IntersectionObserver((es, o) => {
    if (es[0].isIntersecting) { o.disconnect(); run(); }
  }, { threshold: 0.3 }).observe(node);

  const stats = {
    "Projects": DATA.projects.length,
    "Skill areas": Object.keys(DATA.skills).length,
    "Qualifications": DATA.qualifications.length
  };
  Object.entries(stats).forEach(([name, total]) => {
    const box = document.createElement("div");
    box.innerHTML = "<strong>0</strong><span></span>";
    box.lastChild.textContent = name;
    document.querySelector("#stats").append(box);
    once(box, () => {
      const start = performance.now();
      const tick = now => {
        const t = still ? 1 : Math.min(Math.max((now - start) / 1200, 0), 1);
        box.firstChild.textContent = Math.round(total * t);
        if (t < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  });

  const rows = Object.values(CHART.metrics)[0];
  const totals = CHART.quarters.map((_, q) => rows.reduce((sum, row) => sum + row[q], 0));
  const max = Math.max(...totals);
  const pts = totals.map((v, i) => [30 + i * (260 / (totals.length - 1)), 130 - (v / max) * 105]);
  document.querySelector("#trend").innerHTML =
    `<path d="M10 130H310" stroke="#282b32"/><polyline pathLength="1" points="${pts.join(" ")}"/>` +
    pts.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="4" fill="#3b82f6"/><text x="${x}" y="${y - 10}" text-anchor="middle">${totals[i]}</text><text x="${x}" y="150" text-anchor="middle">${CHART.quarters[i]}</text>`).join("");

  const sql = "SELECT quarter,\n       SUM(revenue) AS total_revenue\nFROM   sales\nGROUP  BY quarter\nORDER  BY quarter;";
  const code = document.querySelector("#sql");
  once(code.parentNode, () => {
    let n = still ? sql.length : 0;
    const type = () => {
      code.textContent = sql.slice(0, n);
      if (n++ < sql.length) setTimeout(type, 25);
    };
    type();
  });
})();
