// =========================================================
// CONFIGURAÇÃO — troque pelo seu número (DDI + DDD + número)
// =========================================================
const WHATSAPP = "5500000000000";
const TYPED_WORDS = ["vendem.", "encantam.", "convertem.", "voam."];

const isTouch = window.matchMedia("(hover: none)").matches;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

document.body.classList.add("loading");
document.getElementById("year").textContent = new Date().getFullYear();

/* ---------- Loader com contador ---------- */
(() => {
  const count = document.getElementById("loaderCount");
  const bar = document.getElementById("loaderBar");
  let n = 0;
  const tick = () => {
    n += Math.max(1, Math.round((100 - n) * 0.08));
    if (n > 100) n = 100;
    count.textContent = n;
    bar.style.width = n + "%";
    if (n < 100) setTimeout(tick, 28);
    else setTimeout(finish, 250);
  };
  const finish = () => {
    document.getElementById("loader").classList.add("done");
    document.body.classList.remove("loading");
    document.body.classList.add("ready");
    startTyping();
  };
  reduceMotion ? finish() : tick();
})();

/* ---------- Texto digitando ---------- */
function startTyping() {
  const el = document.getElementById("typed");
  let w = 0, i = 0, deleting = false;
  const loop = () => {
    const word = TYPED_WORDS[w];
    el.textContent = word.slice(0, i);
    if (!deleting && i < word.length) { i++; setTimeout(loop, 90); }
    else if (!deleting) { deleting = true; setTimeout(loop, 1600); }
    else if (i > 0) { i--; setTimeout(loop, 45); }
    else { deleting = false; w = (w + 1) % TYPED_WORDS.length; setTimeout(loop, 300); }
  };
  setTimeout(loop, 700);
}

/* ---------- Cursor personalizado ---------- */
if (!isTouch) {
  const cursor = document.getElementById("cursor");
  const dot = document.getElementById("cursorDot");
  let mx = innerWidth / 2, my = innerHeight / 2, cx = mx, cy = my;
  addEventListener("mousemove", (e) => {
    mx = e.clientX; my = e.clientY;
    dot.style.transform = `translate(${mx}px, ${my}px) translate(-50%, -50%)`;
  });
  const follow = () => {
    cx += (mx - cx) * 0.15; cy += (my - cy) * 0.15;
    cursor.style.transform = `translate(${cx}px, ${cy}px) translate(-50%, -50%)`;
    requestAnimationFrame(follow);
  };
  follow();
  document.querySelectorAll("a, button, [data-tilt], input, textarea, select").forEach((el) => {
    el.addEventListener("mouseenter", () => cursor.classList.add("hover"));
    el.addEventListener("mouseleave", () => cursor.classList.remove("hover"));
  });
}

/* ---------- Fundo: partículas conectadas que reagem ao mouse ---------- */
(() => {
  const canvas = document.getElementById("bg");
  const ctx = canvas.getContext("2d");
  let w, h, particles = [];
  const mouse = { x: -9999, y: -9999 };
  const DPR = Math.min(devicePixelRatio || 1, 2);

  const resize = () => {
    w = canvas.width = innerWidth * DPR;
    h = canvas.height = innerHeight * DPR;
    canvas.style.width = innerWidth + "px";
    canvas.style.height = innerHeight + "px";
    const amount = Math.min(90, Math.floor((innerWidth * innerHeight) / 16000));
    particles = Array.from({ length: amount }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.35 * DPR, vy: (Math.random() - 0.5) * 0.35 * DPR,
      r: (Math.random() * 1.6 + 0.4) * DPR,
    }));
  };
  addEventListener("resize", resize);
  addEventListener("mousemove", (e) => { mouse.x = e.clientX * DPR; mouse.y = e.clientY * DPR; });
  resize();

  const LINK = 130 * DPR;
  const draw = () => {
    ctx.clearRect(0, 0, w, h);
    for (const p of particles) {
      const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy);
      if (d < 150 * DPR) { p.x += (dx / d) * 1.2; p.y += (dy / d) * 1.2; } // foge do mouse
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > w) p.vx *= -1;
      if (p.y < 0 || p.y > h) p.vy *= -1;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255,255,255,.55)"; ctx.fill();
    }
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const a = particles[i], b = particles[j];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < LINK) {
          ctx.strokeStyle = `rgba(124,92,255,${(1 - d / LINK) * 0.35})`;
          ctx.lineWidth = DPR * 0.6;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
    }
    if (!reduceMotion) requestAnimationFrame(draw);
  };
  draw();
})();

/* ---------- Revelar elementos ao rolar + contadores ---------- */
const io = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    // pequeno atraso em cascata para irmãos
    const siblings = [...el.parentElement.children].filter((c) => c.classList.contains("reveal"));
    el.style.transitionDelay = `${Math.max(0, siblings.indexOf(el)) * 0.1}s`;
    el.classList.add("visible");
    el.querySelectorAll("[data-count]").forEach(countUp);
    if (el.matches("[data-count]")) countUp(el);
    io.unobserve(el);
  });
}, { threshold: 0.15 });
document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

function countUp(el) {
  const target = +el.dataset.count, start = performance.now(), dur = 1800;
  const step = (t) => {
    const p = Math.min((t - start) / dur, 1);
    el.textContent = Math.round(target * (1 - Math.pow(1 - p, 4)));
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/* ---------- Cards com inclinação 3D + brilho ---------- */
if (!isTouch && !reduceMotion) {
  document.querySelectorAll("[data-tilt]").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      card.style.transition = "transform .1s";
      card.style.transform = `perspective(900px) rotateX(${(0.5 - y) * 10}deg) rotateY(${(x - 0.5) * 10}deg) translateY(-6px)`;
      card.style.setProperty("--mx", `${x * 100}%`);
      card.style.setProperty("--my", `${y * 100}%`);
    });
    card.addEventListener("mouseleave", () => {
      card.style.transition = "transform .8s cubic-bezier(.22,1,.36,1)";
      card.style.transform = "";
    });
  });

  /* Botões magnéticos */
  document.querySelectorAll("[data-magnetic]").forEach((el) => {
    el.addEventListener("mousemove", (e) => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
      el.style.transform = `translate(${x * 0.25}px, ${y * 0.35}px)`;
    });
    el.addEventListener("mouseleave", () => { el.style.transform = ""; });
  });
}

/* ---------- Nav: fundo ao rolar, link ativo, barra de progresso ---------- */
const nav = document.getElementById("nav");
const progress = document.getElementById("progress");
const links = [...document.querySelectorAll(".nav__links a")];
const sections = links.map((a) => document.querySelector(a.getAttribute("href")));
const onScroll = () => {
  const y = scrollY;
  nav.classList.toggle("scrolled", y > 40);
  progress.style.transform = `scaleX(${y / (document.documentElement.scrollHeight - innerHeight)})`;
  let current = -1;
  sections.forEach((s, i) => { if (s.offsetTop - innerHeight / 2 <= y) current = i; });
  links.forEach((a, i) => a.classList.toggle("active", i === current));
};
addEventListener("scroll", onScroll, { passive: true });
onScroll();

/* ---------- Menu mobile ---------- */
const burger = document.getElementById("burger");
const navLinks = document.getElementById("navLinks");
burger.addEventListener("click", () => {
  burger.classList.toggle("open");
  navLinks.classList.toggle("open");
});
links.forEach((a) => a.addEventListener("click", () => {
  burger.classList.remove("open");
  navLinks.classList.remove("open");
}));

/* ---------- Botões dos planos já escolhem o tipo no formulário ---------- */
document.querySelectorAll("[data-plan]").forEach((btn) => {
  btn.addEventListener("click", () => { document.getElementById("tipo").value = btn.dataset.plan; });
});

/* ---------- Formulário envia pelo WhatsApp ---------- */
document.getElementById("contactForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const v = (id) => document.getElementById(id).value.trim();
  const msg = `Olá! Me chamo ${v("nome")} (${v("email")}).\nTenho interesse em: *${v("tipo")}*\n\n${v("mensagem")}`;
  window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`, "_blank");
});

/* ---------- Preview automático dos sites nos projetos ----------
   Tira um print do link "Ver site" de cada card e coloca por cima do fundo colorido.
   Se o card já tiver um <img> próprio dentro de .project__media, ele é mantido.
   Para forçar outra imagem/URL: <article class="project" data-preview="https://...">  */
document.querySelectorAll(".project").forEach((card) => {
  const media = card.querySelector(".project__media");
  if (!media || media.querySelector("img")) return;
  const link = card.dataset.preview || card.querySelector(".project__links a[href^='http']")?.href;
  if (!link) return;

  const W = 1280;
  const shotUrl = (n) => `https://s.wordpress.com/mshots/v1/${encodeURIComponent(link)}?w=${W}&h=800&r=${n}`;
  const img = new Image();
  img.className = "project__shot";
  img.alt = `Preview do site ${new URL(link).hostname}`;
  img.loading = "lazy";
  img.decoding = "async";

  let tries = 0;
  img.addEventListener("load", () => {
    // Na primeira visita o serviço devolve uma imagem "gerando preview": tenta de novo depois.
    if (img.naturalWidth !== W) {
      if (++tries <= 4) setTimeout(() => { img.src = shotUrl(tries); }, 3000);
      return;
    }
    img.classList.add("is-loaded");
  });
  img.addEventListener("error", () => img.remove());

  media.appendChild(img);
  img.src = shotUrl(0);
});
