const $ = s => document.querySelector(s);
const el = (tag, props = {}, ...kids) => {
  const n = Object.assign(document.createElement(tag), props);
  n.append(...kids);
  return n;
};

// Text content
document.querySelectorAll("[data-bind]").forEach(n => n.textContent = DATA[n.dataset.bind]);
document.title = `${DATA.name} | Data Analyst`;
$("#year").textContent = new Date().getFullYear();

// Projects and filters
const cards = DATA.projects.map(p => {
  const card = el("a", { className: "card", href: p.link, target: "_blank", rel: "noopener" },
    p.image ? el("img", { src: `assets/projects/${p.image}`, alt: `${p.title} preview`, loading: "lazy" }) : el("div", { className: "banner", textContent: p.tag }),
    el("span", { textContent: p.tag }), el("h3", { textContent: p.title }), el("p", { textContent: p.text }), el("b", { textContent: "View on GitHub →" }));
  card.dataset.tag = p.tag;
  return card;
});
$("#project-list").append(...cards);
["All", ...new Set(DATA.projects.map(p => p.tag))].forEach((tag, i) => {
  const b = el("button", { textContent: tag, className: i ? "" : "on" });
  b.onclick = () => {
    [...b.parentNode.children].forEach(x => x.classList.toggle("on", x === b));
    cards.forEach(c => {
      c.hidden = tag !== "All" && c.dataset.tag !== tag;
      if (!c.hidden && !matchMedia("(prefers-reduced-motion: reduce)").matches)
        c.animate([{ opacity: 0, transform: "scale(.96)" }, { opacity: 1, transform: "none" }], 300);
    });
  };
  $("#filters").append(b);
});

// Skills, experience, links
Object.entries(DATA.skills).forEach(([k, v]) => $("#skill-list").append(el("div", {}, el("dt", { textContent: k }), el("dd", { textContent: v }))));
DATA.qualifications.forEach(j => $("#job-list").append(el("li", {}, el("small", { textContent: j.when }), el("h3", { textContent: j.role }), el("p", { textContent: j.text }))));
Object.entries(DATA.links).forEach(([k, v]) => $("#links").append(el("a", { className: "btn", href: v, textContent: k, target: "_blank", rel: "noopener" })));

// Reveal sections on scroll
const observer = new IntersectionObserver(entries => entries.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add("seen"); observer.unobserve(e.target); }
}), { threshold: 0.08 });
document.querySelectorAll(".reveal").forEach(s => { s.classList.add("wait"); observer.observe(s); });
