const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduzir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function avisar(texto) {
    const aviso = $(".aviso");
    if (!aviso) return;
    aviso.textContent = texto;
    aviso.classList.add("mostrar");
    clearTimeout(avisar.t);
    avisar.t = setTimeout(() => aviso.classList.remove("mostrar"), 2200);
}

document.addEventListener("click", (e) => {
    const botao = e.target.closest(".botao");
    if (!botao || reduzir) return;
    const r = botao.getBoundingClientRect();
    const tam = Math.max(r.width, r.height);
    const onda = document.createElement("span");
    onda.className = "onda";
    onda.style.cssText = `width:${tam}px;height:${tam}px;left:${e.clientX - r.left - tam / 2}px;top:${e.clientY - r.top - tam / 2}px`;
    botao.appendChild(onda);
    onda.addEventListener("animationend", () => onda.remove());
});

function confete(x, y) {
    if (reduzir) return;
    const cores = ["#c1121f", "#14213d", "#ff8a5c", "#ffc94d", "#4cc9f0"];
    for (let i = 0; i < 40; i++) {
        const c = document.createElement("span");
        c.className = "confete";
        const ang = Math.random() * Math.PI * 2, dist = 80 + Math.random() * 180;
        c.style.left = x + "px"; c.style.top = y + "px";
        c.style.background = cores[i % cores.length];
        c.style.setProperty("--dx", Math.cos(ang) * dist + "px");
        c.style.setProperty("--dy", Math.sin(ang) * dist + 120 + "px");
        c.style.setProperty("--giro", Math.random() * 720 + "deg");
        document.body.appendChild(c);
        setTimeout(() => c.remove(), 1500);
    }
}
const btnConfete = $("#confete");
if (btnConfete) btnConfete.addEventListener("click", (e) => { confete(e.clientX, e.clientY); avisar("Parabéns, você clicou! 🎉"); });

const foto = $(".foto");
if (foto) foto.addEventListener("click", (e) => {
    foto.classList.remove("pulo"); void foto.offsetWidth; foto.classList.add("pulo");
    confete(e.clientX, e.clientY);
});

const digit = $(".digitando");
if (digit) {
    const textos = JSON.parse(digit.dataset.textos);
    if (reduzir) { digit.textContent = textos[0]; digit.style.animation = "none"; }
    else {
        let i = 0, j = 0, apagando = false;
        (function passo() {
            const t = textos[i];
            digit.textContent = t.slice(0, j);
            if (!apagando && j === t.length) { apagando = true; return setTimeout(passo, 1400); }
            if (apagando && j === 0) { apagando = false; i = (i + 1) % textos.length; }
            j += apagando ? -1 : 1;
            setTimeout(passo, apagando ? 50 : 110);
        })();
    }
}

$$("[data-rolar]").forEach((b) => b.addEventListener("click", () => {
    const alvo = $(b.dataset.rolar);
    if (alvo) alvo.scrollIntoView({ behavior: reduzir ? "auto" : "smooth" });
}));

/* 5) Cartões de projeto que abrem */
$$("[data-detalhes]").forEach((b) => b.addEventListener("click", () => {
    const cartao = b.closest(".projeto");
    const aberto = cartao.classList.toggle("aberto");
    b.setAttribute("aria-expanded", aberto);
    b.firstChild.textContent = aberto ? "Esconder detalhes" : "Ver detalhes";
}));

$$(".chip").forEach((c) => c.addEventListener("click", () => {
    c.classList.remove("marcado"); 
    const on = c.dataset.on !== "1";
    c.dataset.on = on ? "1" : "0";
    if (on) { void c.offsetWidth; c.classList.add("marcado"); }
}));

function preencher(barra) {
    barra.style.width = barra.dataset.nivel + "%";
    barra.closest(".habilidade").querySelector("span").dataset.pct = barra.dataset.nivel + "%";
}
const niveis = $$(".nivel");
if ("IntersectionObserver" in window) {
    const obs = new IntersectionObserver((es) => es.forEach((en) => {
        if (en.isIntersecting) { preencher(en.target); obs.unobserve(en.target); }
    }), { threshold: 0.4 });
    niveis.forEach((n) => obs.observe(n));
} else niveis.forEach(preencher);

const reanimar = $("#reanimar");
if (reanimar) reanimar.addEventListener("click", () => {
    niveis.forEach((n) => { n.style.transition = "none"; n.style.width = "0"; });
    void document.body.offsetWidth;
    niveis.forEach((n, i) => { n.style.transition = ""; setTimeout(() => preencher(n), i * 120); });
});

const raiz = document.documentElement;
try { if (localStorage.getItem("tema") === "escuro") raiz.dataset.tema = "escuro"; } catch (e) {}
const btnTema = $(".tema");
if (btnTema) btnTema.addEventListener("click", () => {
    const escuro = raiz.dataset.tema !== "escuro";
    raiz.dataset.tema = escuro ? "escuro" : "claro";
    try { localStorage.setItem("tema", raiz.dataset.tema); } catch (e) {}
    btnTema.classList.remove("girando"); void btnTema.offsetWidth; btnTema.classList.add("girando");
    avisar(escuro ? "Modo escuro ligado 🌙" : "Modo claro ligado ☀️");
});

/* 9) Copiar e-mail (página extra) */
const copiar = $("#copiar");
if (copiar) copiar.addEventListener("click", async () => {
    const email = $("#email").textContent;
    try { await navigator.clipboard.writeText(email); avisar("E-mail copiado! ✉️"); }
    catch (e) { avisar("Não foi possível copiar. Selecione e copie manualmente."); }
});

const barraProg = $(".progresso"), voltar = $(".topo-voltar");
function aoRolar() {
    const max = document.documentElement.scrollHeight - innerHeight;
    if (barraProg) barraProg.style.width = (max > 0 ? (scrollY / max) * 100 : 0) + "%";
    if (voltar) voltar.classList.toggle("visivel", scrollY > 500);
}
addEventListener("scroll", aoRolar, { passive: true }); aoRolar();
if (voltar) voltar.addEventListener("click", () => scrollTo({ top: 0, behavior: reduzir ? "auto" : "smooth" }));

const secoes = $$("main section[id]"), links = $$('.menu a[href^="#"]');
if (secoes.length && "IntersectionObserver" in window) {
    const marc = new IntersectionObserver((es) => es.forEach((en) => {
        if (en.isIntersecting) links.forEach((l) => l.classList.toggle("ativo", l.getAttribute("href") === "#" + en.target.id));
    }), { rootMargin: "-40% 0px -55% 0px" });
    secoes.forEach((s) => marc.observe(s));
}

const caixa = $(".lightbox");
if (caixa) {
    const img = $("img", caixa), legenda = $("figcaption", caixa);
    const fechar = () => { caixa.hidden = true; document.body.style.overflow = ""; };
    $$(".miniatura").forEach((m) => m.addEventListener("click", () => {
        img.src = m.dataset.grande;
        img.alt = $("img", m).alt;
        legenda.textContent = m.dataset.legenda;
        caixa.hidden = false;
        document.body.style.overflow = "hidden";
        $(".lightbox-fechar", caixa).focus();
    }));
    caixa.addEventListener("click", (e) => { if (e.target !== img) fechar(); });
    addEventListener("keydown", (e) => { if (e.key === "Escape" && !caixa.hidden) fechar(); });
}