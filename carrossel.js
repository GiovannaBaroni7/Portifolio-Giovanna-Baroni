(() => {
  // Elementos principais usados para mover e controlar o carrossel
  const car = document.querySelector("#car");
  if (!car) return;
  const vp = car.querySelector(".viewport");
  const track = car.querySelector(".grid");
  const prev = car.querySelector(".prev");
  const next = car.querySelector(".next");
  let i = 0;

  // Mede a distância entre cards diretamente no HTML, fazendo funcionar com qualquer quantidade de cards e tamanhos diferentes
  const step = () => {
    const c = track.children;
    if (!c.length) return 0;
    return c.length > 1 ? c[1].offsetLeft - c[0].offsetLeft : c[0].offsetWidth;
  };

  // Limita o deslocamento ao conteúdo restante visível
  const maxX = () => Math.max(0, track.scrollWidth - vp.clientWidth);
  const maxI = () => (step() ? Math.ceil(maxX() / step() - 0.01) : 0);

  // Move o carrossel e atualiza o estado das setas
  function go(n) {
    i = Math.min(Math.max(n, 0), maxI());
    track.style.transform = `translateX(${-Math.min(i * step(), maxX())}px)`;
    prev.disabled = i === 0;
    next.disabled = i >= maxI();
  }

  // Navegação pelos botões
  prev.onclick = () => go(i - 1);
  next.onclick = () => go(i + 1);

  // Recalcula a posição após mudanças de tamanho ou carregamento
  addEventListener("resize", () => go(i));
  addEventListener("load", () => go(i));

  // Permite navegar arrastando com o dedo em telas touch
  let x0 = null;
  vp.addEventListener("touchstart", (e) => (x0 = e.touches[0].clientX), { passive: true });
  vp.addEventListener("touchend", (e) => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 40) go(i + (dx < 0 ? 1 : -1));
    x0 = null;
  });

  go(0);
})();
