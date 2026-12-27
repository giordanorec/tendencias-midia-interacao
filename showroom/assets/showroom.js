/* ~grec/tmi/26-2 é o endereço público da disciplina (GREC-0015). Emoldurada, a página avisa a rota a quem a
   emoldura (desde dezembro de 2026, giordanocabral.com, que por sua vez está dentro do CIn); aberta direto no
   domínio da Vercel, devolve para o CIn. */
(function () {
  var CIN = "https://www.cin.ufpe.br", BASE = "/~grec/tmi/26-2";
  var MOLDURAS = ["https://giordanocabral.com", "https://www.giordanocabral.com", CIN];
  var direto = /(^|[?&])direto=1/.test(location.search);
  try { if (direto) sessionStorage.setItem("tmi-direto", "1"); } catch (e) {}
  var ficar = direto; try { ficar = ficar || sessionStorage.getItem("tmi-direto") === "1"; } catch (e) {}
  if (window.top !== window.self) {
    var avisar = function () {
      var m = { tipo: "tmi-rota", caminho: location.pathname + location.search + location.hash, titulo: document.title };
      MOLDURAS.forEach(function (o) { try { parent.postMessage(m, o); } catch (e) {} });
    };
    avisar(); addEventListener("hashchange", avisar); addEventListener("load", avisar);
  } else if (location.hostname === "tendencias-midia-interacao.vercel.app" && !ficar) {
    location.replace(CIN + BASE + location.pathname + location.search + location.hash);
  }
})();
/* Showroom: botão de tema e ampliação das imagens. Sem dependência.
   Tema: o mesmo botão e a mesma chave ("tema") do site da disciplina.
   Ampliação: em tela larga, o clique abre a imagem num <dialog>, com a legenda, a posição
   (n de N) e os botões Anterior, Próxima e Fechar; as setas do teclado também trocam, Esc fecha.
   Quando a imagem cabe na janela só a menos de 80% do tamanho (tela de celular alta, captura
   larga em janela pequena), o rodapé ganha o link «Abrir no tamanho real», que abre o próprio
   arquivo em outra aba.
   Em tela estreita não faz nada: o link abre o próprio arquivo, e o aparelho amplia com os dedos.
   Nenhum caminho é montado aqui: o endereço vem do href que o navegador já resolveu. */
(function () {
  "use strict";

  /* ---- tema ---- */
  var raiz = document.documentElement;
  var btn = document.getElementById("tema");
  if (btn) btn.addEventListener("click", function () {
    var escuroAgora = raiz.getAttribute("data-tema") === "escuro" ||
      (!raiz.getAttribute("data-tema") && window.matchMedia("(prefers-color-scheme: dark)").matches);
    var novo = escuroAgora ? "claro" : "escuro";
    raiz.setAttribute("data-tema", novo);
    try { localStorage.setItem("tema", novo); } catch (e) {}
  });

  /* ---- ampliação ---- */
  var links = Array.prototype.slice.call(document.querySelectorAll("a[data-ampliar]"));
  if (!links.length || !("HTMLDialogElement" in window)) return;
  var largo = window.matchMedia("(min-width: 901px)");

  function el(tag, cls, texto) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (texto) e.textContent = texto;
    return e;
  }
  function botao(texto) {
    var b = el("button", "sr-luz__bt", texto);
    b.type = "button";
    return b;
  }

  var dlg = el("dialog", "sr-luz");
  dlg.setAttribute("aria-label", "Imagem ampliada");
  var palco = el("div", "sr-luz__img");
  var img = el("img"); img.alt = "";
  var pe = el("div", "sr-luz__pe");
  var leg = el("p");
  var real = el("a", "sr-luz__real", "Abrir no tamanho real");
  real.target = "_blank";
  real.rel = "noopener";
  real.hidden = true;
  var pos = el("span", "sr-luz__pos");
  pos.setAttribute("aria-live", "polite");
  var nav = el("div", "sr-luz__nav");
  var antes = botao("Anterior"), depois = botao("Próxima"), perto = botao("Aproximar"), fechar = botao("Fechar");
  perto.className += " sr-luz__perto";
  perto.hidden = true;
  palco.appendChild(img);
  nav.appendChild(antes); nav.appendChild(depois); nav.appendChild(perto); nav.appendChild(fechar);
  pe.appendChild(leg); pe.appendChild(real); pe.appendChild(pos); pe.appendChild(nav);
  dlg.appendChild(palco); dlg.appendChild(pe);
  document.body.appendChild(dlg);
  if (links.length < 2) { antes.hidden = true; depois.hidden = true; pos.hidden = true; }

  /* A imagem é limitada pela altura da janela menos o rodapé: a altura do rodapé vai para o CSS. */
  function medirPe() { dlg.style.setProperty("--sr-luz-pe", pe.offsetHeight + "px"); }
  /* O link só existe enquanto a imagem está na tela a menos de 80% do tamanho do arquivo:
     acima disso o que ele mostraria a mais não compensa mais um controle no rodapé. */
  function medirReal() {
    var reduzida = img.naturalWidth > 0 && img.clientWidth > 0 && img.clientWidth < img.naturalWidth * 0.8;
    if (real.hidden === !reduzida) return;
    real.hidden = !reduzida;
    medirPe();
  }
  if ("ResizeObserver" in window) new ResizeObserver(medirPe).observe(pe);

  /* Tela estreita: a imagem inteira cabe na largura, e «Aproximar» (ou um toque nela) mostra
     o detalhe, arrastando com o dedo. No computador esse papel é do link de tamanho real. */
  function larguraPerto() { return Math.min(img.naturalWidth, Math.round(window.innerWidth * 2.6)); }
  function medirPerto() {
    perto.hidden = largo.matches || !dlg.classList.contains("sr-luz--perto") && larguraPerto() < img.clientWidth * 1.25;
  }
  function aproximar(sim, x, y) {
    dlg.classList.toggle("sr-luz--perto", sim);
    img.style.width = sim ? larguraPerto() + "px" : "";
    perto.textContent = sim ? "Reduzir" : "Aproximar";
    if (sim) {
      palco.scrollLeft = img.offsetWidth * x - palco.clientWidth / 2;
      palco.scrollTop = img.offsetHeight * y - palco.clientHeight / 2;
    }
  }
  window.addEventListener("resize", function () { aproximar(false); medirPe(); medirReal(); medirPerto(); });
  img.addEventListener("load", function () { medirReal(); medirPerto(); });

  var atual = -1;
  function mostrar(i) {
    atual = (i + links.length) % links.length;
    aproximar(false);
    var a = links[atual];
    var fig = a.closest("figure");
    var cap = fig ? fig.querySelector("figcaption") : null;
    real.hidden = true;
    real.href = a.href;
    img.src = a.href;
    while (leg.firstChild) leg.removeChild(leg.firstChild);
    if (cap) Array.prototype.forEach.call(cap.childNodes, function (n) { leg.appendChild(n.cloneNode(true)); });
    pos.textContent = (atual + 1) + " de " + links.length;
    medirPe();
  }
  links.forEach(function (a, i) {
    a.addEventListener("click", function (ev) {
      if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.button !== 0) return;
      ev.preventDefault();
      mostrar(i);
      dlg.showModal();
      medirPe();
      fechar.focus();
    });
  });
  palco.addEventListener("click", function (ev) {
    if (largo.matches || ev.target !== img) { dlg.close(); return; }
    if (perto.hidden) return;
    var r = img.getBoundingClientRect();
    aproximar(!dlg.classList.contains("sr-luz--perto"), (ev.clientX - r.left) / r.width, (ev.clientY - r.top) / r.height);
  });
  perto.addEventListener("click", function () { aproximar(!dlg.classList.contains("sr-luz--perto"), 0.5, 0.5); });
  fechar.addEventListener("click", function () { dlg.close(); });
  antes.addEventListener("click", function () { mostrar(atual - 1); });
  depois.addEventListener("click", function () { mostrar(atual + 1); });
  dlg.addEventListener("keydown", function (ev) {
    if (ev.key === "ArrowRight") { mostrar(atual + 1); ev.preventDefault(); }
    if (ev.key === "ArrowLeft") { mostrar(atual - 1); ev.preventDefault(); }
  });
  dlg.addEventListener("close", function () {
    aproximar(false);
    img.removeAttribute("src");
    real.hidden = true;
    if (atual >= 0) links[atual].focus();
  });
})();
