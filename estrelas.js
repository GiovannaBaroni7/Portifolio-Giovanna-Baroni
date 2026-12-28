(() => {
  /* Geometria: cria pontos para desenhar estrelas suaves em SVG */
  const pts = (ro, ri, rot = 0, w = () => 1) => {
    const a = [];
    for (let i = 0; i < 10; i++) {
      const r = (i % 2 ? ri : ro) * w(i);
      const t = rot - Math.PI / 2 + (i * Math.PI) / 5;
      a.push([50 + r * Math.cos(t), 52 + r * Math.sin(t)]);
    }
    return a;
  };
  const f1 = (n) => n.toFixed(1);
  const smooth = (p, k) => {
    const n = p.length;
    let d = `M${f1(p[0][0])} ${f1(p[0][1])}`;
    for (let i = 0; i < n; i++) {
      const p0 = p[(i - 1 + n) % n], p1 = p[i], p2 = p[(i + 1) % n], p3 = p[(i + 2) % n];
      d += `C${f1(p1[0] + (p2[0] - p0[0]) * k)} ${f1(p1[1] + (p2[1] - p0[1]) * k)} ${f1(p2[0] - (p3[0] - p1[0]) * k)} ${f1(p2[1] - (p3[1] - p1[1]) * k)} ${f1(p2[0])} ${f1(p2[1])}`;
    }
    return d + "Z";
  };

  /* Cria estrelas Y2K: contorno ou preenchida */
  const y2k = (fill) =>
    `<svg viewBox="0 0 100 100" fill="${fill ? "currentColor" : "none"}" stroke="currentColor" stroke-width="${fill ? 0 : 4.5}" stroke-linejoin="round"><path d="${smooth(pts(46, 20), 0.07)}"/></svg>`;

  /* Cria estrela 3D usando a máscara definida no CSS */
  const contour = () => `<i class="s3d"></i>`;

  /* Insere as estrelas decorativas em cada seção configurada */
  const decos = [];
  function add(host, o) {
    const d = document.createElement("div");
    d.className = "deco" + (o.hm ? " hm" : "");
    d.style.left = o.x;
    d.style.top = o.y;
    const s = document.createElement("div");
    s.className = "ystar" + (o.ht ? " ht" : "") + (o.glow ? " glow" : "") + (o.t === "c" ? " spin3d" : "");
    s.style.setProperty("--s", o.s);
    s.style.setProperty("--d", (4 + Math.random() * 5).toFixed(1) + "s");
    s.style.color = o.c;
    if (o.op) s.style.opacity = o.op;
    s.innerHTML = o.t === "c" ? contour() : y2k(o.t === "f");
    d.appendChild(s);
    host.appendChild(d);
    decos.push({ d, host, sp: o.sp || 0 });
  }

  /* 
     t: "y" contorno | "f" preenchida | "c" 3D  
     ht: brilho pontilhado 
  */
  const map = {
    "#hero": [
      { t: "y", x: "74%", y: "9%",  s: 120, c: "#fff",    ht: 1, glow: 1, sp: -0.05 },
      { t: "y", x: "88%", y: "54%", s: 40,  c: "#fd17ad", ht: 1, glow: 1, sp: 0.08, hm: 1 },
      { t: "y", x: "13%", y: "60%", s: 90,  c: "#ff1db096",    ht: 1, glow: 1, sp: 0.06, hm: 1 },
      { t: "y", x: "29%", y: "80%", s: 44,  c: "#fff", glow: 1, sp: -0.07, hm: 1 },
      { t: "f", x: "3%", y: "12%", s: 230, c: "rgba(255, 75, 195, 0.12)", sp: 0.04, hm: 1 },
      { t: "c", x: "56%", y: "74%", s: 100, c: "#ffb3e6", sp: 0.1, hm: 1 }
    ],
    "#sobre": [
      { t: "c", x: "86%", y: "2%",  s: 150, c: "var(--a2)", sp: -0.06 },
      { t: "y", x: "2%",  y: "64%", s: 46,  c: "var(--a1)", ht: 1, sp: 0.08, hm: 1 },
      { t: "f", x: "72%", y: "90%", s: 30,  c: "var(--a2)", op: 0.6, sp: 0.1, hm: 1 }
    ],
    "#iniciativas": [
      { t: "y", x: "88%", y: "36%", s: 70,  c: "var(--a1)", ht: 1, sp: -0.07 },
      { t: "c", x: "-2%", y: "58%", s: 130, c: "var(--a2)", sp: 0.05, hm: 1 }
    ],
    "#projetos": [
      { t: "c", x: "12%", y: "20%", s: 170, c: "var(--a2)", sp: -0.06, hm: 1 },
      { t: "y", x: "92%", y: "6%",  s: 56,  c: "var(--a1)", ht: 1, sp: 0.08 },
      { t: "f", x: "84%", y: "90%", s: 34,  c: "var(--a2)", op: 0.6, sp: -0.1 }
    ],
    "#contato": [
      { t: "c", x: "80%", y: "14%", s: 170, c: "var(--a2)", sp: -0.05 },
      { t: "y", x: "3%",  y: "58%", s: 60,  c: "var(--a1)", ht: 1, sp: 0.08, hm: 1 }
    ],
    footer: [
      { t: "y", x: "10%", y: "18%", s: 44, c: "#ff8bd5", ht: 1, glow: 1, sp: 0 },
      { t: "y", x: "86%", y: "52%", s: 58, c: "#fff",    ht: 1, glow: 1, sp: 0 }
    ]
  };
  Object.entries(map).forEach(([sel, list]) => {
    const host = document.querySelector(sel);
    if (host) list.forEach((o) => add(host, o));
  });

  /* Paralaxe: move as estrelas conforme a rolagem da página */
  let tick = false;
  const par = () => {
    decos.forEach((o) => {
      o.d.style.setProperty("--py", (scrollY - o.host.offsetTop) * o.sp + "px");
    });
    tick = false;
  };
  addEventListener("scroll", () => { if (!tick) { tick = true; requestAnimationFrame(par); } }, { passive: true });
  par();

  /* ---------- rastro de estrelinhas do mouse ---------- */
  if (matchMedia("(hover:hover)").matches && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const cores = ["#ff5cc0", "#e24aa9", "#ffffff", "#b5107e"], chars = ["★", "✦", "✧"];
    let last = 0;
    addEventListener("mousemove", (e) => {
      const now = performance.now();
      if (now - last < 70) return;
      last = now;
      const s = document.createElement("span");
      s.className = "spark";
      s.textContent = chars[Math.floor(Math.random() * chars.length)];
      s.style.left = e.clientX + "px";
      s.style.top = e.clientY + "px";
      s.style.color = cores[Math.floor(Math.random() * cores.length)];
      s.style.setProperty("--dx", (Math.random() * 50 - 25).toFixed(0) + "px");
      s.style.setProperty("--dy", (Math.random() * 40 + 10).toFixed(0) + "px");
      document.body.appendChild(s);
      setTimeout(() => s.remove(), 900);
    });
  }
})();
