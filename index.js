document.querySelector("#ano").textContent = new Date().getFullYear();

const calmo = matchMedia("(prefers-reduced-motion: reduce)");
const cor = (nome) => getComputedStyle(document.documentElement).getPropertyValue(nome).trim();

// Pikles: o pedido de exemplo anda de etapa em etapa.
{
  const pedido = document.querySelector("#pedido");
  const etapas = [...pedido.querySelectorAll(".etapas li")];
  const duvida = pedido.querySelector(".duvida");
  const acao = pedido.querySelector(".acao");
  const perguntaInicial = duvida.innerHTML;
  const opcoesIniciais = acao.innerHTML;
  const botoes = ["Enviar para a logística", "Validar o pedido", "Lançar no ERP", "Mandar outro pedido"];
  let etapa = 0;

  const mostrar = () => {
    etapas.forEach((li, i) => {
      li.classList.toggle("feita", i < etapa || i === 3 && etapa === 3);
      i === etapa ? li.setAttribute("aria-current", "step") : li.removeAttribute("aria-current");
    });
  };
  const botao = () => {
    acao.innerHTML = "<button type=\"button\"></button>";
    acao.firstChild.textContent = botoes[etapa];
    acao.firstChild.focus({ preventScroll: true });
  };

  acao.addEventListener("click", ({ target }) => {
    if (target.tagName !== "BUTTON") return;
    if (target.dataset.picles) {
      duvida.classList.remove("duvida");
      duvida.querySelector("span").textContent = target.dataset.picles;
      botao();
    } else if (etapa < 3) {
      etapa++;
      mostrar();
      botao();
    } else {
      etapa = 0;
      mostrar();
      duvida.classList.add("duvida");
      duvida.innerHTML = perguntaInicial;
      acao.innerHTML = opcoesIniciais;
      acao.firstElementChild.focus({ preventScroll: true });
    }
  });
}

// PI: pontos sorteados num quadrado. A parte que cai no círculo, vezes 4, tende a π.
{
  const tela = document.querySelector("#pi");
  const ctx = tela.getContext("2d");
  const saida = document.querySelector("#valor-pi");
  const L = tela.width;
  let dentro = 0, total = 0, quadro = 0, visivel = false;

  const sortear = (n) => {
    const azul = cor("--caneta-azul"), vermelha = cor("--caneta-vermelha");
    for (let i = 0; i < n; i++) {
      const x = Math.random(), y = Math.random();
      const no = (x - 0.5) ** 2 + (y - 0.5) ** 2 <= 0.25;
      total++;
      if (no) dentro++;
      ctx.fillStyle = no ? azul : vermelha;
      ctx.beginPath();
      ctx.arc(x * L, y * L, 2.2, 0, 7);
      ctx.fill();
    }
    saida.textContent = ((4 * dentro) / total).toFixed(4).replace(".", ",");
  };
  const passo = () => {
    sortear(6);
    if (total > 9000) { dentro = total = 0; ctx.clearRect(0, 0, L, L); sortear(400); }
    if (visivel) quadro = requestAnimationFrame(passo);
  };
  sortear(2500);
  new IntersectionObserver(([e]) => {
    visivel = e.isIntersecting && !calmo.matches;
    cancelAnimationFrame(quadro);
    if (visivel) quadro = requestAnimationFrame(passo);
  }).observe(tela);
}

// Campo minado: um tabuleiro 5 x 5 novo a cada visita, com os números certos.
{
  const N = 5, C = 36;
  const minas = new Set();
  while (minas.size < 4) minas.add(Math.floor(Math.random() * N * N));
  const vizinhas = (i) => [...minas].filter((m) =>
    Math.abs((m % N) - (i % N)) < 2 && Math.abs(Math.floor(m / N) - Math.floor(i / N)) < 2).length;
  const bandeiras = [...minas].slice(0, 3);
  const tintas = ["", "--caneta-azul", "--caneta-verde", "--caneta-vermelha", "--caneta-preta"];
  document.querySelector("#campo").innerHTML = Array.from({ length: N * N }, (_, i) => {
    const x = (i % N) * C, y = Math.floor(i / N) * C, n = vizinhas(i);
    if (bandeiras.includes(i))
      return `<path class="cheio" d="M${x + 12} ${y + 7}l14 7-14 7z"/><path class="traco" d="M${x + 12} ${y + 7}v22"/>`;
    if (minas.has(i))
      return `<path class="traco" d="M${x + 18} ${y + 6}v24M${x + 6} ${y + 18}h24M${x + 10} ${y + 10}l16 16M${x + 26} ${y + 10}l-16 16"/><circle cx="${x + 18}" cy="${y + 18}" r="8" style="fill:var(--tinta)"/>`;
    return n ? `<text x="${x + 18}" y="${y + 27}" style="font-size:25px;fill:var(${tintas[n]})">${n}</text>` : "";
  }).join("") + `<path class="traco" d="M0 0H180V180H0z${[1, 2, 3, 4].map((k) => `M${k * C} 0V180M0 ${k * C}H180`).join("")}"/>`;
}
