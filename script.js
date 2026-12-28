const root = document.documentElement,
  $ = (s) => document.querySelector(s),
  $$ = (s) => document.querySelectorAll(s);

/* Tema claro/escuro */
let saved = null;
try {
  saved = localStorage.getItem("theme");
} catch (e) {}
const dark = () =>
  saved ? saved === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
function apply() {
  root.dataset.theme = dark() ? "dark" : "light";
  $("#theme").textContent = dark() ? "☀️" : "🌙";
}
apply();
$("#theme").onclick = () => {
  saved = dark() ? "light" : "dark";
  try {
    localStorage.setItem("theme", saved);
  } catch (e) {}
  apply();
};

/* Menu mobile: abre/fecha e fecha após selecionar um link */
$("#menu").onclick = () => $("#links").classList.toggle("open");
$$(".links a").forEach(
  (a) => (a.onclick = () => $("#links").classList.remove("open")),
);

/* Animação de escrita que alterna as frases do cabeçalho */
const words = [
  "Estudante de Análise e Desenvolvimento de Sistemas",
  "Apaixonada por tecnologia",
  "Futura desenvolvedora",
];
let wi = 0,
  ci = 0,
  del = false;
(function type() {
  const w = words[wi];
  $("#type").textContent = w.slice(0, ci);
  if (!del && ci < w.length) {
    ci++;
    setTimeout(type, 60);
  } else if (!del) {
    del = true;
    setTimeout(type, 1600);
  } else if (ci > 0) {
    ci--;
    setTimeout(type, 28);
  } else {
    del = false;
    wi = (wi + 1) % words.length;
    setTimeout(type, 300);
  }
})();

/* Revela os elementos ao entrar na tela e anima os contadores */
const io = new IntersectionObserver(
  (es) =>
    es.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("in");
        io.unobserve(e.target);
        const b = e.target.querySelector("[data-n]");
        if (b) {
          const t = +b.dataset.n,
            s = b.dataset.s || "";
          let i = 0;
          const k = setInterval(() => {
            i += Math.max(1, t / 40);
            if (i >= t) {
              i = t;
              clearInterval(k);
            }
            b.textContent = Math.round(i) + s;
          }, 35);
        }
      }
    }),
  { threshold: 0.15 },
);
$$(".rv").forEach((el, i) => {
  el.style.transitionDelay = (i % 3) * 90 + "ms";
  io.observe(el);
});

/* Atualiza barra de progresso, menu ativo e altura da linha do tempo */
const secs = [...$$("section")],
  lk = [...$$(".links a")];
addEventListener(
  "scroll",
  () => {
    const h = document.documentElement,
      p = scrollY / (h.scrollHeight - innerHeight);
    $("#bar").style.width = p * 100 + "%";
    let cur = "";
    secs.forEach((s) => {
      if (scrollY >= s.offsetTop - 160) cur = s.id;
    });
    lk.forEach((a) =>
      a.classList.toggle("on", a.getAttribute("href") === "#" + cur),
    );
    const t = $("#tl").getBoundingClientRect();
    $("#tl").style.setProperty(
      "--h",
      Math.min(
        100,
        Math.max(0, ((innerHeight * 0.7 - t.top) / t.height) * 100),
      ) + "%",
    );
  },
  { passive: true },
);

/* Brilho global e efeito de inclinação dos cards com o mouse */
if (matchMedia("(hover:hover)").matches) {
  addEventListener("mousemove", (e) => {
    const g = $("#glow");
    g.style.left = e.clientX + "px";
    g.style.top = e.clientY + "px";
  });
  $$(".tilt").forEach((c) => {
    c.addEventListener("mousemove", (e) => {
      const r = c.getBoundingClientRect(),
        x = (e.clientX - r.left) / r.width - 0.5,
        y = (e.clientY - r.top) / r.height - 0.5;
      c.style.transform = `perspective(800px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg) translateY(-4px)`;
    });
    c.addEventListener("mouseleave", () => (c.style.transform = ""));
  });
}

/* Trata o envio do formulário */

(() => {
  const form = document.querySelector("#form");
  if (!form) return;

  const TO = "giovanna.baroni.g@gmail.com";
  const ACCESS_KEY = "6b2030b4-c3b6-400c-b322-dff0e2fdbeee"; // chave do Web3Forms 
  const btn = form.querySelector(".send");
  const btnText = btn.textContent;

  // campo escondido anti-spam (robôs preenchem, pessoas não)
  const honey = document.createElement("input");
  honey.type = "text";
  honey.name = "_honey";
  honey.tabIndex = -1;
  honey.autocomplete = "off";
  honey.setAttribute("aria-hidden", "true");
  honey.style.cssText = "position:absolute;left:-9999px;opacity:0;height:0;width:0";
  form.appendChild(honey);

  // área de mensagens (erro) e cartão de sucesso
  const err = document.createElement("p");
  err.className = "form-msg";
  err.setAttribute("role", "alert");
  err.hidden = true;
  form.querySelector(".send").parentElement.appendChild(err);

  const ok = document.createElement("div");
  ok.className = "form-ok card";
  ok.hidden = true;
  ok.setAttribute("role", "status");
  ok.innerHTML =
    '<div class="ok-star">★</div><h3>Mensagem enviada!</h3>' +
    "<p>Obrigada pelo contato! Vou responder o mais rápido possível, no e-mail que você informou.</p>" +
    '<button type="button" class="send again">Enviar outra mensagem</button>';
  form.after(ok);

  ok.querySelector(".again").onclick = () => {
    ok.hidden = true;
    form.hidden = false;
  };

  form.onsubmit = async (e) => {
    e.preventDefault();
    if (honey.value) return; // robô
    err.hidden = true;
    btn.disabled = true;
    btn.textContent = "Enviando…";

    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 15000); // desiste após 15 s
    try {
      const r = await fetch("https://api.web3forms.com/submit", {
        signal: ctl.signal,
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: ACCESS_KEY,
          subject: "Nova mensagem pelo portfólio",
          from_name: "Portfólio Giovanna Baroni",
          name: form.querySelector("#n").value,
          email: form.querySelector("#e").value,
          message: form.querySelector("#m").value
        })
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok || data.success !== true) throw new Error(data.message || "erro " + r.status);

      form.reset();
      form.hidden = true;
      ok.hidden = false;
      ok.scrollIntoView({ behavior: "smooth", block: "center" });
    } catch (e) {
      console.error("Erro no formulário:", e);
      err.innerHTML =
        "Não foi possível enviar agora. Tente de novo ou escreva direto para " +
        '<a href="mailto:' + TO + '">' + TO + "</a>.";
      err.hidden = false;
    } finally {
      clearTimeout(timer);
      btn.disabled = false;
      btn.textContent = btnText;
    }
  };
})();
