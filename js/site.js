/* Gabriele Cola — site scripts (no dependencies) */
(() => {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Nav: solid background once the hero is scrolled past ---------- */
  const nav = document.getElementById("nav");
  const hero = document.querySelector(".hero");
  if (nav && hero && "IntersectionObserver" in window) {
    new IntersectionObserver(([e]) => nav.classList.toggle("is-solid", !e.isIntersecting), {
      rootMargin: "-64px 0px 0px 0px",
    }).observe(hero);
  }

  /* ---------- Projects: single config, rendered as cards ----------
     Each card: generated cover, title, tool chips, description, link.
     tags drive the filter buttons; cover picks the illustration. */
  const PROJECTS = [
    { title: "NYC taxi fare prediction", url: "https://github.com/gabrielecola/NYC_Taxi", tags: "ml", cover: "taxi",
      tools: ["Python", "BigQuery", "XGBoost", "MLflow", "scikit-learn"],
      desc: "End-to-end pipeline on the BigQuery public taxi data: seven regressors and a voting ensemble, every run tracked in MLflow." },
    { title: "The imbalance problem in classification", url: "https://github.com/gabrielecola/Imbalance_classification_problem", tags: "ml stats", cover: "imbalance",
      tools: ["R", "R Markdown", "LaTeX"],
      desc: "Bachelor's thesis comparing oversampling, undersampling and cost-sensitive learning when one class is rare." },
    { title: "Named entity recognition", url: "https://github.com/gabrielecola/Named-Entity-Recognition", tags: "dl", cover: "ner",
      tools: ["Keras", "PyTorch", "spaCy", "NLTK", "scikit-learn", "pandas"],
      desc: "A BiLSTM tagger on the Georgetown University Multilayer corpus (GUM), plus topic modelling with LDA." },
    { title: "Blood cell cancer classification", url: "https://github.com/gabrielecola/Blood-Cells-Cancer", tags: "dl", cover: "cells",
      tools: ["PyTorch", "scikit-learn", "pandas"],
      desc: "AlexNet and VGG-16 trained to tell four cell types apart: one benign, three malignant." },
    { title: "A Bayesian approach to CO₂ emissions", url: "https://github.com/gabrielecola/BayesianApproach_CO2", tags: "stats", cover: "bayes",
      tools: ["Stan", "JAGS", "Linear regression", "Poisson regression", "Hierarchical model", "R Markdown"],
      desc: "How cylinders, engine size and transmission drive emissions, with linear, Poisson and hierarchical Bayesian models." },
    { title: "Communities in the Bitcoin network", url: "https://github.com/gabrielecola/Bitcoin_Network", tags: "graphs", cover: "network",
      tools: ["igraph", "ggplot2", "R Markdown", "Git"],
      desc: "Walktrap community detection on the directed graph of Bitcoin transactions." },
    { title: "Bike sharing demand with GLMs", url: "https://github.com/gabrielecola/GLM_BikeSharing", tags: "stats", cover: "bikes",
      tools: ["Poisson regression", "Negative binomial", "tidyverse", "R Markdown"],
      desc: "How temperature and weather change daily rentals, modelled with count-data GLMs." },
  ];

  /* Covers are small SVG illustrations drawn from the project's own idea,
     in the site palette. A seeded PRNG keeps each cover identical on every visit. */
  const COVER = (() => {
    const W = 400, H = 160, INK = "#0E2830", TEAL = "#2C9AB7", MIST = "#9DBCC2", AMB = "#F0A202";
    const rng = (seed) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    const wrap = (body, bg = INK) =>
      `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="${W}" height="${H}" fill="${bg}"/>${body}</svg>`;
    const gauss = (r) => { let u = 0; for (let i = 0; i < 6; i++) u += r(); return u / 6 - 0.5; };
    return {
      // street grid with fares as dots; amber = the expensive trips
      taxi() {
        const r = rng(3); let g = "";
        for (let x = 20; x < W; x += 34) g += `<line x1="${x}" y1="0" x2="${x - 40}" y2="${H}" stroke="${MIST}" stroke-opacity=".18"/>`;
        for (let y = 14; y < H; y += 22) g += `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="${MIST}" stroke-opacity=".18"/>`;
        for (let i = 0; i < 70; i++) { const hot = r() < .15; g += `<circle cx="${(r() * W).toFixed(1)}" cy="${(r() * H).toFixed(1)}" r="${hot ? 3.4 : 2.2}" fill="${hot ? AMB : TEAL}" fill-opacity="${hot ? 1 : .8}"/>`; }
        return wrap(g);
      },
      // a large majority class and a handful of minority points
      imbalance() {
        const r = rng(5); let g = "";
        for (let i = 0; i < 260; i++) g += `<circle cx="${(W * .42 + gauss(r) * 420).toFixed(1)}" cy="${(H * .5 + gauss(r) * 190).toFixed(1)}" r="2.3" fill="${TEAL}" fill-opacity=".75"/>`;
        for (let i = 0; i < 12; i++) g += `<circle cx="${(W * .78 + gauss(r) * 120).toFixed(1)}" cy="${(H * .62 + gauss(r) * 90).toFixed(1)}" r="3.6" fill="${AMB}"/>`;
        return wrap(g);
      },
      // lines of text with highlighted entities, like a NER output
      ner() {
        const r = rng(9); let g = ""; const tones = [AMB, TEAL, "#E4EEEF"];
        for (let y = 22; y < H; y += 24) {
          let x = 18;
          while (x < W - 30) {
            const w = 14 + r() * 46, ent = r() < .18;
            g += ent
              ? `<rect x="${x}" y="${y - 9}" width="${w + 10}" height="16" rx="4" fill="${tones[Math.floor(r() * 3)]}" fill-opacity=".9"/>`
              : `<rect x="${x}" y="${y - 3}" width="${w}" height="5" rx="2.5" fill="${MIST}" fill-opacity=".35"/>`;
            x += w + (ent ? 18 : 8);
          }
        }
        return wrap(g);
      },
      // cells under a microscope; a few malignant ones in amber
      cells() {
        const r = rng(13); let g = "";
        for (let i = 0; i < 34; i++) {
          const x = r() * W, y = r() * H, rad = 12 + r() * 16, bad = r() < .2;
          g += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${rad.toFixed(1)}" fill="${bad ? AMB : TEAL}" fill-opacity="${bad ? .85 : .35}" stroke="${bad ? AMB : MIST}" stroke-opacity=".6"/>`;
          if (bad) g += `<circle cx="${(x + 3).toFixed(1)}" cy="${(y - 2).toFixed(1)}" r="${(rad * .45).toFixed(1)}" fill="${INK}" fill-opacity=".45"/>`;
        }
        return wrap(g, "#123640");
      },
      // prior (wide) updated into a posterior (narrow)
      bayes() {
        const curve = (mu, sd, amp) => {
          let d = `M0 ${H}`;
          for (let x = 0; x <= W; x += 4) d += ` L${x} ${(H - 8 - amp * Math.exp(-(((x - mu) / sd) ** 2) / 2)).toFixed(1)}`;
          return d + ` L${W} ${H} Z`;
        };
        return wrap(`<path d="${curve(170, 85, 60)}" fill="${MIST}" fill-opacity=".22" stroke="${MIST}" stroke-opacity=".7"/>` +
          `<path d="${curve(245, 26, 120)}" fill="${AMB}" fill-opacity=".85"/>` +
          `<line x1="245" y1="20" x2="245" y2="${H}" stroke="${INK}" stroke-dasharray="3 4" stroke-opacity=".6"/>`);
      },
      // communities in a transaction graph
      network() {
        const r = rng(21); const hubs = [[90, 70, TEAL], [220, 95, AMB], [330, 60, MIST]]; const pts = [];
        hubs.forEach(([hx, hy, c]) => { for (let i = 0; i < 16; i++) pts.push([hx + gauss(r) * 360, hy + gauss(r) * 300, c]); });
        let g = "";
        pts.forEach((p, i) => pts.forEach((q, k) => {
          if (k <= i) return;
          const d = Math.hypot(p[0] - q[0], p[1] - q[1]);
          if (d < (p[2] === q[2] ? 46 : 34)) g += `<line x1="${p[0].toFixed(1)}" y1="${p[1].toFixed(1)}" x2="${q[0].toFixed(1)}" y2="${q[1].toFixed(1)}" stroke="${p[2] === q[2] ? p[2] : MIST}" stroke-opacity=".45"/>`;
        }));
        pts.forEach((p) => (g += `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="3.2" fill="${p[2]}"/>`));
        return wrap(g);
      },
      // daily rental counts as bars with a fitted curve over them
      bikes() {
        const r = rng(31); let g = ""; const n = 36, bw = W / n; let d = "";
        for (let i = 0; i < n; i++) {
          const fit = 30 + 90 * Math.sin((i / (n - 1)) * Math.PI) ** 1.4, h = Math.max(6, fit + gauss(r) * 70);
          g += `<rect x="${(i * bw + 2).toFixed(1)}" y="${(H - h).toFixed(1)}" width="${(bw - 4).toFixed(1)}" height="${h.toFixed(1)}" rx="2" fill="${TEAL}" fill-opacity=".55"/>`;
          d += `${i ? "L" : "M"}${(i * bw + bw / 2).toFixed(1)} ${(H - fit).toFixed(1)} `;
        }
        return wrap(g + `<path d="${d}" fill="none" stroke="${AMB}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`);
      },
    };
  })();

  const projectList = document.getElementById("project-list");
  if (projectList) {
    const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    projectList.innerHTML = PROJECTS.map((p) => `
      <li class="project tilt" data-tags="${esc(p.tags)}">
        <div class="project-cover">${(COVER[p.cover] || COVER.network)()}</div>
        <div class="project-body">
          <h3><a href="${esc(p.url)}" target="_blank" rel="noopener">${esc(p.title)}</a></h3>
          <ul class="tags" aria-label="Tools">${p.tools.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
          <p class="project-desc">${esc(p.desc)}</p>
          <span class="project-more" aria-hidden="true">View on GitHub</span>
        </div>
      </li>`).join("");
  }

  /* ---------- Project filters ---------- */
  const chips = document.querySelectorAll(".chip");
  const projects = document.querySelectorAll(".project");
  chips.forEach((chip) =>
    chip.addEventListener("click", () => {
      const f = chip.dataset.filter;
      chips.forEach((c) => c.setAttribute("aria-pressed", String(c === chip)));
      projects.forEach((p) => {
        p.hidden = f !== "all" && !p.dataset.tags.split(" ").includes(f);
      });
    })
  );

  /* ---------- Skills: single config, rendered as bars ----------
     level = self-assessed proficiency (0-100). tools = what it covers,
     shown under the bar so the percentage is backed by concrete stack. */
  const SKILLS = [
    { name: "Python",                 level: 90, tools: "pandas, NumPy, scikit-learn" },
    { name: "Statistics & modelling", level: 90, tools: "inference, GLMs, Bayesian methods" },
    { name: "Machine learning",       level: 85, tools: "scikit-learn, MLflow" },
    { name: "SQL",                    level: 80, tools: "BigQuery" },
    { name: "GenAI & RAG",            level: 75, tools: "LangChain, Hugging Face" },
    { name: "Deep learning",          level: 70, tools: "PyTorch, Keras" },
    { name: "R",                      level: 75, tools: "tidyverse, Stan" },
    { name: "Graph databases",        level: 70, tools: "Neo4j, Cypher" },
    { name: "Apps & deployment",      level: 70, tools: "Streamlit, Docker" },
    { name: "Version control",        level: 80, tools: "Git, GitHub" },
  ];
  const skillList = document.getElementById("skill-list");
  if (skillList) {
    // text is set via textContent, never as markup
    SKILLS.forEach((sk, i) => {
      const li = document.createElement("li");
      li.className = "skill";
      li.style.setProperty("--level", sk.level + "%");
      li.dataset.tone = String(i % 4);
      li.innerHTML = '<div class="skill-head"><span class="skill-name"></span><span class="skill-pct"></span></div>' +
        '<div class="skill-track" role="progressbar" aria-valuemin="0" aria-valuemax="100"><span class="skill-fill"></span></div>' +
        '<p class="skill-tools"></p>';
      li.querySelector(".skill-name").textContent = sk.name;
      li.querySelector(".skill-pct").textContent = sk.level + "%";
      li.querySelector(".skill-tools").textContent = sk.tools;
      const track = li.querySelector(".skill-track");
      track.setAttribute("aria-valuenow", sk.level);
      track.setAttribute("aria-label", sk.name);
      skillList.appendChild(li);
    });
    // bars fill from 0 to their level the first time the list is seen
    if (!reduceMotion && "IntersectionObserver" in window) {
      skillList.classList.add("is-waiting");
      const skillIO = new IntersectionObserver(([e]) => {
        if (!e.isIntersecting) return;
        skillList.classList.remove("is-waiting");
        skillIO.disconnect();
      }, { threshold: 0.25 });
      skillIO.observe(skillList);
    }
  }

  /* ---------- Google Scholar citation banner ----------
     Reads the JSON a GitHub Action refreshes every day. raw.githubusercontent.com
     first, so a new count shows without waiting for a Pages rebuild; the copy
     served with the site is the fallback. The HTML already holds the last known
     values, so nothing breaks if both requests fail. */
  (async () => {
    const box = document.getElementById("cite-banner");
    if (!box) return;
    const sources = [
      "https://raw.githubusercontent.com/gabrielecola/gabrielecola.github.io/main/assets/data/scholar.json",
      "assets/data/scholar.json",
    ];
    for (const url of sources) {
      try {
        const r = await fetch(url, { cache: "no-cache" });
        if (!r.ok) continue;
        const d = await r.json();
        if (!Number.isFinite(d.citations)) continue;
        document.getElementById("cite-count").textContent = d.citations;
        document.getElementById("cite-h").textContent = d.h_index;
        const t = document.getElementById("cite-date");
        t.dateTime = d.updated;
        t.textContent = new Date(d.updated + "T12:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
        return;
      } catch (_) { /* try the next source */ }
    }
  })();

  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------- 3D tilt: profile card and content cards ----------
     The pointer position over an element becomes rotateX/rotateY
     (written to CSS variables so the stylesheet owns the transform). */
  function tilt(el, maxDeg) {
    if (reduceMotion || !fine) return;
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      el.classList.add("is-live");
      el.style.setProperty("--ry", ((px - 0.5) * maxDeg * 2).toFixed(2) + "deg");
      el.style.setProperty("--rx", ((0.5 - py) * maxDeg * 2).toFixed(2) + "deg");
    });
    el.addEventListener("pointerleave", () => {
      el.classList.remove("is-live");
      el.style.setProperty("--rx", "0deg");
      el.style.setProperty("--ry", "0deg");
    });
  }
  document.querySelectorAll(".tilt").forEach((el) => tilt(el, 8));

  /* Buttons drift a little towards the pointer */
  if (!reduceMotion && fine) {
    document.querySelectorAll(".magnetic").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.3}px, ${(e.clientY - r.top - r.height / 2) * 0.3}px)`;
      });
      el.addEventListener("pointerleave", () => (el.style.transform = ""));
    });
  }

  /* Cards rise into place in 3D the first time they scroll into view */
  if (!reduceMotion && "IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const el = en.target;
        el.style.transitionDelay = (el.dataset.i % 2) * 80 + "ms";
        el.classList.add("is-in");
        io.unobserve(el);
        // hand the transform back to the tilt rules once the entrance is done
        setTimeout(() => { el.classList.remove("reveal", "is-in"); el.style.transitionDelay = ""; }, 900);
      });
    }, { threshold: 0.15 });
    document.querySelectorAll(".project, .paper").forEach((el, i) => {
      el.dataset.i = i; el.classList.add("reveal"); io.observe(el);
    });
  }

  /* ---------- Hero card: tilts with the pointer anywhere in the hero ---------- */
  const heroEl = document.querySelector(".hero");
  const card = document.getElementById("id-card");
  const pointer = { x: 0, y: 0, inside: false }; // -1..1 over the hero
  if (heroEl && card) {
    const glow = document.createElement("div");
    glow.className = "glow"; glow.setAttribute("aria-hidden", "true");
    heroEl.prepend(glow);
    heroEl.addEventListener("pointermove", (e) => {
      const r = heroEl.getBoundingClientRect();
      pointer.x = ((e.clientX - r.left) / r.width) * 2 - 1;
      pointer.y = ((e.clientY - r.top) / r.height) * 2 - 1;
      pointer.inside = true;
      glow.style.transform = `translate3d(${e.clientX - r.left}px, ${e.clientY - r.top}px, 0) translate(-50%, -50%)`;
      if (reduceMotion || !fine) return;
      card.classList.add("is-live");
      card.style.setProperty("--ry", (pointer.x * 12).toFixed(2) + "deg");
      card.style.setProperty("--rx", (-pointer.y * 10).toFixed(2) + "deg");
    });
    heroEl.addEventListener("pointerleave", () => {
      pointer.inside = false;
      card.classList.remove("is-live");
      card.style.setProperty("--rx", "0deg");
      card.style.setProperty("--ry", "0deg");
    });
  }

  /* ---------- 3D transaction network (inside the card) ----------
     Accounts are points in a sphere, transfers are edges to the nearest
     neighbours in 3D. A ring of six accounts passes money in a loop
     (round-tripping) and is drawn in amber: what an AML model would flag.
     Plain canvas + a hand-rolled perspective projection: no WebGL library
     needed for ~80 points, and the page stays light. */
  const canvas = document.getElementById("network");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  let W = 0, H = 0;
  const P = [], E = [], ring = [], flows = [];
  let seed = 11;
  const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

  // ordinary accounts, spread through a sphere of radius 1
  const N = 80;
  for (let i = 0; i < N; i++) {
    const u = rand() * 2 - 1, th = rand() * Math.PI * 2, rr = 0.55 + 0.45 * Math.cbrt(rand());
    const s2 = Math.sqrt(1 - u * u);
    P.push({ x: rr * s2 * Math.cos(th), y: rr * u, z: rr * s2 * Math.sin(th), flag: false });
  }
  const seen = new Set();
  const link = (a, b, flag = false) => {
    const k = a < b ? a + "-" + b : b + "-" + a;
    if (a === b || seen.has(k)) return;
    seen.add(k); E.push({ a, b, flag });
  };
  const d2 = (p, q) => (p.x - q.x) ** 2 + (p.y - q.y) ** 2 + (p.z - q.z) ** 2;
  P.forEach((p, i) => P.map((q, j) => [j, d2(p, q)]).sort((m, n) => m[1] - n[1]).slice(1, 3).forEach(([j]) => link(i, j)));

  // the flagged ring: a tilted loop through the middle of the cloud
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2;
    P.push({ x: Math.cos(a) * 0.42, y: Math.sin(a) * 0.42 * 0.5, z: Math.sin(a) * 0.42 * 0.85, flag: true });
    ring.push(P.length - 1);
  }
  ring.forEach((a, k) => link(a, ring[(k + 1) % 6], true));
  ring.forEach((a) => { // hide it in plain sight: tie each to its nearest ordinary account
    let best = 0, bd = Infinity;
    for (let j = 0; j < N; j++) { const d = d2(P[a], P[j]); if (d < bd) { bd = d; best = j; } }
    link(a, best);
  });
  E.filter((e) => !e.flag).slice(0, 22).forEach((e, i) => flows.push({ e: E[(i * 7) % E.length], t: rand(), v: 0.004 + rand() * 0.004 }));
  E.filter((e) => e.flag).forEach((e, i) => flows.push({ e, t: i / 6, v: 0.008, ring: true }));

  // rotation state: slow auto-spin, eased towards the pointer, plus drag
  let yaw = 0.6, pitch = -0.25, spin = 0, dragging = false, lastX = 0, lastY = 0, dragYaw = 0, dragPitch = 0;
  canvas.addEventListener("pointerdown", (e) => { dragging = true; lastX = e.clientX; lastY = e.clientY; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    dragYaw += (e.clientX - lastX) * 0.01; dragPitch += (e.clientY - lastY) * 0.01;
    dragPitch = Math.max(-1.2, Math.min(1.2, dragPitch));
    lastX = e.clientX; lastY = e.clientY;
  });
  canvas.addEventListener("pointerup", () => (dragging = false));

  function resize() {
    const r = canvas.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = r.width; H = r.height;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  const proj = { x: 0, y: 0, z: 0, s: 1 };
  function project(p, cy, sy, cp, sp) {
    // rotate around Y (yaw) then X (pitch), then perspective-divide
    const x1 = p.x * cy - p.z * sy, z1 = p.x * sy + p.z * cy;
    const y2 = p.y * cp - z1 * sp, z2 = p.y * sp + z1 * cp;
    const f = 2.6, s = f / (f + z2);
    const R = Math.min(W, H) * 0.42;
    proj.x = W * 0.6 + x1 * s * R; proj.y = H * 0.46 + y2 * s * R; proj.z = z2; proj.s = s;
    return proj;
  }

  let running = true, t0 = performance.now();
  function frame(now) {
    const t = (now - t0) / 1000;
    if (!reduceMotion) spin += 0.0025;
    const ty = spin + dragYaw + (pointer.inside ? pointer.x * 0.5 : 0);
    const tp = -0.25 + dragPitch + (pointer.inside ? pointer.y * 0.35 : 0);
    yaw += (ty + 0.6 - yaw) * 0.08; pitch += (tp - pitch) * 0.08;
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);

    const S = P.map((p) => { const q = project(p, cy, sy, cp, sp); return { x: q.x, y: q.y, z: q.z, s: q.s, flag: p.flag }; });
    const depth = (z) => Math.max(0.12, Math.min(1, 0.75 - z * 0.45)); // nearer = brighter

    ctx.clearRect(0, 0, W, H);
    for (const e of E) {
      const a = S[e.a], b = S[e.b], al = depth((a.z + b.z) / 2);
      ctx.strokeStyle = e.flag ? `rgba(240,162,2,${0.55 + 0.45 * al})` : `rgba(157,188,194,${0.35 * al})`;
      ctx.lineWidth = e.flag ? 1.8 : 0.9;
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }
    if (!reduceMotion) for (const f of flows) {
      f.t = (f.t + f.v) % 1;
      const a = S[f.e.a], b = S[f.e.b];
      ctx.fillStyle = f.ring ? "#F0A202" : `rgba(226,240,242,${0.9 * depth((a.z + b.z) / 2)})`;
      ctx.beginPath(); ctx.arc(a.x + (b.x - a.x) * f.t, a.y + (b.y - a.y) * f.t, f.ring ? 2.3 : 1.4, 0, 6.283); ctx.fill();
    }
    // nodes back to front so near ones overlap far ones
    S.map((q, i) => i).sort((i, j) => S[j].z - S[i].z).forEach((i) => {
      const q = S[i], al = depth(q.z);
      if (q.flag) {
        const pulse = reduceMotion ? 0.5 : (Math.sin(t * 2.2 + i) + 1) / 2;
        ctx.fillStyle = `rgba(240,162,2,${0.2})`;
        ctx.beginPath(); ctx.arc(q.x, q.y, (6 + pulse * 4) * q.s, 0, 6.283); ctx.fill();
        ctx.fillStyle = "#F0A202";
        ctx.beginPath(); ctx.arc(q.x, q.y, 3.6 * q.s, 0, 6.283); ctx.fill();
      } else {
        ctx.fillStyle = `rgba(214,232,235,${al})`;
        ctx.beginPath(); ctx.arc(q.x, q.y, 2.3 * q.s, 0, 6.283); ctx.fill();
      }
    });
    if (running && !reduceMotion) requestAnimationFrame(frame);
  }

  if ("IntersectionObserver" in window && !reduceMotion) {
    new IntersectionObserver(([e]) => {
      const was = running; running = e.isIntersecting;
      if (running && !was) requestAnimationFrame(frame);
    }).observe(canvas);
  }
  let rt;
  window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { resize(); frame(performance.now()); }, 150); });
  resize();
  requestAnimationFrame(frame);
  if (reduceMotion) canvas.addEventListener("pointermove", () => frame(performance.now()));
})();
