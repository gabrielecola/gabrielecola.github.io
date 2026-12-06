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
