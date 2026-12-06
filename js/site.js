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

  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- Hero: synthetic transaction network ----------
     Nodes are accounts, edges are transfers. A small ring of
     accounts passes money in a loop (round-tripping) and is
     drawn in amber: the pattern an AML model would flag. */
  const canvas = document.getElementById("network");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  const C = {
    node: "rgba(157,188,194,0.55)",
    edge: "rgba(157,188,194,",
    flag: "#F0A202",
    flow: "rgba(212,232,235,0.85)",
  };

  let W = 0, H = 0, dpr = 1;
  let nodes = [], edges = [], ring = [], particles = [];
  const mouse = { x: -9999, y: -9999 };
  let t0 = performance.now();
  let running = true;

  // Deterministic PRNG so the graph looks the same on every visit
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

  function build() {
    seed = 7;
    nodes = []; edges = []; ring = []; particles = [];
    const n = Math.round(Math.min(130, Math.max(55, (W * H) / 11000)));

    for (let i = 0; i < n; i++) {
      // bias towards the right side, where the text isn't
      const x = W * (0.25 + 0.78 * Math.pow(rand(), 0.75));
      const y = H * (0.06 + 0.88 * rand());
      nodes.push({ x, y, ox: x, oy: y, r: 1.6 + rand() * 2.2, ph: rand() * 6.28, deg: 0, flag: false });
    }

    // connect each node to its 2 nearest neighbours
    const key = new Set();
    const link = (a, b) => {
      const k = a < b ? a + "-" + b : b + "-" + a;
      if (a === b || key.has(k)) return;
      key.add(k);
      edges.push({ a, b, flag: false, born: rand() });
      nodes[a].deg++; nodes[b].deg++;
    };
    nodes.forEach((p, i) => {
      nodes
        .map((q, j) => [j, (p.x - q.x) ** 2 + (p.y - q.y) ** 2])
        .sort((u, v) => u[1] - v[1])
        .slice(1, 3)
        .forEach(([j]) => link(i, j));
    });

    // the flagged ring: 6 accounts around a point on the right
    const cx = W * (W < 700 ? 0.66 : 0.72), cy = H * (W < 700 ? 0.25 : 0.42), R = Math.min(W, H) * 0.12;
    const start = nodes.length;
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2 - Math.PI / 2;
      const x = cx + Math.cos(a) * R * (0.85 + rand() * 0.3);
      const y = cy + Math.sin(a) * R * (0.85 + rand() * 0.3);
      nodes.push({ x, y, ox: x, oy: y, r: 4, ph: rand() * 6.28, deg: 2, flag: true });
      ring.push(start + k);
    }
    ring.forEach((a, k) => {
      const b = ring[(k + 1) % ring.length];
      edges.push({ a, b, flag: true, born: 0.9 });
    });
    // tie the ring into the wider network so it hides in plain sight
    ring.forEach((a) => {
      let best = -1, bd = Infinity;
      for (let j = 0; j < start; j++) {
        const d = (nodes[a].x - nodes[j].x) ** 2 + (nodes[a].y - nodes[j].y) ** 2;
        if (d < bd) { bd = d; best = j; }
      }
      link(a, best);
    });

    // money in motion: a few particles on ordinary edges, one per ring edge
    const plain = edges.filter((e) => !e.flag);
    for (let i = 0; i < Math.min(26, plain.length); i++) {
      particles.push({ e: plain[Math.floor(rand() * plain.length)], t: rand(), v: 0.002 + rand() * 0.004 });
    }
    edges.filter((e) => e.flag).forEach((e, i) => particles.push({ e, t: i / 6, v: 0.006, ring: true }));
  }

  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = r.width; H = r.height;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    build();
  }

  function frame(now) {
    const t = (now - t0) / 1000;
    // one orchestrated intro: edges draw in over ~1.6s, then the ring lights up
    const intro = reduceMotion ? 1 : Math.min(1, t / 1.6);
    const ringOn = reduceMotion ? 1 : Math.max(0, Math.min(1, (t - 1.6) / 0.8));

    ctx.clearRect(0, 0, W, H);

    // gentle drift + push away from the cursor
    for (const p of nodes) {
      const dx = p.ox - mouse.x, dy = p.oy - mouse.y, d = Math.hypot(dx, dy);
      const push = d < 120 ? (120 - d) / 120 : 0;
      const drift = reduceMotion ? 0 : 3;
      p.x = p.ox + Math.sin(t * 0.4 + p.ph) * drift + (d ? (dx / d) * push * 18 : 0);
      p.y = p.oy + Math.cos(t * 0.35 + p.ph) * drift + (d ? (dy / d) * push * 18 : 0);
      p.near = d < 170;
    }

    // edges
    for (const e of edges) {
      if (e.born > intro && !e.flag) continue;
      const a = nodes[e.a], b = nodes[e.b];
      if (e.flag) {
        if (!ringOn) continue;
        ctx.strokeStyle = `rgba(240,162,2,${0.85 * ringOn})`;
        ctx.lineWidth = 1.6;
      } else {
        const hot = a.near || b.near;
        ctx.strokeStyle = C.edge + (hot ? 0.55 : 0.16) + ")";
        ctx.lineWidth = hot ? 1.1 : 0.8;
      }
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }

    // particles
    if (!reduceMotion) {
      for (const q of particles) {
        if (q.ring && !ringOn) continue;
        q.t += q.v; if (q.t > 1) q.t -= 1;
        const a = nodes[q.e.a], b = nodes[q.e.b];
        const x = a.x + (b.x - a.x) * q.t, y = a.y + (b.y - a.y) * q.t;
        ctx.fillStyle = q.ring ? C.flag : C.flow;
        ctx.beginPath(); ctx.arc(x, y, q.ring ? 2.2 : 1.4, 0, 6.283); ctx.fill();
      }
    }

    // nodes
    for (const p of nodes) {
      if (p.flag) {
        if (!ringOn) continue;
        const pulse = reduceMotion ? 0 : (Math.sin(t * 2 + p.ph) + 1) / 2;
        ctx.fillStyle = `rgba(240,162,2,${0.18 * ringOn})`;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r + 5 + pulse * 4, 0, 6.283); ctx.fill();
        ctx.fillStyle = C.flag;
      } else {
        ctx.fillStyle = p.near ? "rgba(230,242,244,0.95)" : C.node;
      }
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (p.near && !p.flag ? 1.35 : 1), 0, 6.283); ctx.fill();
    }

    if (running && !reduceMotion) requestAnimationFrame(frame);
  }

  const hostHero = canvas.parentElement;
  hostHero.addEventListener("pointermove", (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
    if (reduceMotion) frame(performance.now());
  });
  hostHero.addEventListener("pointerleave", () => {
    mouse.x = mouse.y = -9999;
    if (reduceMotion) frame(performance.now());
  });

  // pause the animation when the hero is off screen
  if ("IntersectionObserver" in window && !reduceMotion) {
    new IntersectionObserver(([e]) => {
      const was = running;
      running = e.isIntersecting;
      if (running && !was) requestAnimationFrame(frame);
    }).observe(hostHero);
  }

  let rt;
  window.addEventListener("resize", () => {
    clearTimeout(rt);
    rt = setTimeout(() => { resize(); if (reduceMotion) frame(performance.now()); }, 150);
  });

  resize();
  requestAnimationFrame(frame);
})();
