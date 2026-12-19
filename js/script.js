// =========================================================
// CONFIGURAÇÃO — troque pelo seu número (DDI + DDD + número)
// =========================================================
const WHATSAPP = "5551983575897";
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

/* ---------- Barra de progresso ---------- */
const progress = document.getElementById("progress");
const onScroll = () => {
  progress.style.transform = `scaleX(${scrollY / (document.documentElement.scrollHeight - innerHeight)})`;
};
addEventListener("scroll", onScroll, { passive: true });
onScroll();

/* ---------- Menu hambúrguer ---------- */
(() => {
  const btn = document.getElementById("menuBtn");
  const menu = document.getElementById("menu");
  if (!btn || !menu) return;
  const links = [...menu.querySelectorAll(".menu__links a")];
  const sections = links.map((a) => document.querySelector(a.getAttribute("href")));

  const setOpen = (open) => {
    btn.classList.toggle("open", open);
    menu.classList.toggle("open", open);
    btn.setAttribute("aria-expanded", open);
    btn.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    menu.setAttribute("aria-hidden", !open);
  };
  btn.addEventListener("click", () => setOpen(!menu.classList.contains("open")));
  menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setOpen(false)));
  addEventListener("keydown", (e) => { if (e.key === "Escape") setOpen(false); });
  // clicou fora do menu, fecha
  document.addEventListener("click", (e) => {
    if (menu.classList.contains("open") && !menu.contains(e.target) && !btn.contains(e.target)) setOpen(false);
  });

  // Marca no menu a seção que está na tela
  const markActive = () => {
    let current = 0;
    sections.forEach((s, i) => { if (s && s.offsetTop - innerHeight / 2 <= scrollY) current = i; });
    links.forEach((a, i) => a.classList.toggle("active", i === current));
  };
  addEventListener("scroll", markActive, { passive: true });
  markActive();
})();

/* ---------- Topo: bonequinho puxando uma corda de 0 e 1 ---------- */
(() => {
  const cv = document.getElementById("puller");
  if (!cv) return;
  const ctx = cv.getContext("2d");
  const css = getComputedStyle(document.documentElement);
  const C = {
    text: css.getPropertyValue("--text").trim() || "#f2f2f7",
    muted: css.getPropertyValue("--muted").trim() || "#9a9aae",
    a1: css.getPropertyValue("--accent").trim() || "#7c5cff",
    a2: css.getPropertyValue("--accent-2").trim() || "#00e0c6",
    a3: css.getPropertyValue("--accent-3").trim() || "#ff4d9d",
  };
  const H = 160, GROUND = H - 10;
  const HIP_X = 70, HIP_Y = GROUND - 50;
  const LEG = 27, TORSO = 40, HEAD = 11, ARM = 27;
  const ROPE_Y = GROUND - 66;
  const GAP = 19;                    // espaço entre um bit e outro na corda
  const HALF = 0.55;                 // duração de uma puxada (s) — uma mão por vez
  let W = 0, dpr = 1, SC = 1;        // SC: escala do desenho (menor no celular)

  const resize = () => {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    const cw = cv.clientWidth;
    SC = cw < 600 ? 0.66 : 1;
    cv.style.height = `${H * SC}px`;
    W = cw / SC;                     // largura "lógica" do desenho
    cv.width = cw * dpr; cv.height = H * SC * dpr;
  };
  resize();
  addEventListener("resize", resize);

  // Corda de bits
  const newBit = () => {
    const r = Math.random();
    return { ch: Math.random() < 0.5 ? "0" : "1", color: r < 0.12 ? C.a2 : r < 0.22 ? C.a1 : r < 0.27 ? C.a3 : C.muted };
  };
  const rope = Array.from({ length: 120 }, newBit);
  let offset = 0;
  const fallen = [];                 // bits que já foram puxados e caem atrás dele

  const ease = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
  const lerp = (a, b, t) => a + (b - a) * t;
  // "Cotovelo/joelho": acha a junta entre dois pontos com dois segmentos de tamanho L
  const joint = (ax, ay, bx, by, L, dir) => {
    const dx = bx - ax, dy = by - ay;
    const d = Math.min(Math.hypot(dx, dy), 2 * L - 0.01);
    const h = Math.sqrt(L * L - (d / 2) * (d / 2));
    const mx = ax + dx / 2, my = ay + dy / 2;
    const nx = -dy / (Math.hypot(dx, dy) || 1), ny = dx / (Math.hypot(dx, dy) || 1);
    const p1 = [mx + nx * h, my + ny * h], p2 = [mx - nx * h, my - ny * h];
    return dir(p1, p2) ? p1 : p2;
  };
  const line = (pts, color, w) => {
    ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.stroke();
  };

  let prevGrip = null, prevHand = -1, last = performance.now(), running = true;
  let phase = 0, speed = 1, target = 1, power = 0, hint = 1, touched = false;

  // Interação: mouse perto = ele puxa mais rápido; clique/toque = puxão forte
  addEventListener("mousemove", (ev) => {
    const r = cv.getBoundingClientRect();
    const x = (ev.clientX - r.left) / SC, y = (ev.clientY - r.top) / SC;
    const d = Math.hypot(x - HIP_X, y - (HIP_Y - 20));
    target = 1 + 1.6 * Math.max(0, 1 - d / 380);
  }, { passive: true });
  document.addEventListener("mouseleave", () => { target = 1; });

  cv.addEventListener("pointerdown", () => {
    touched = true;
    power = 1;
    speed = 3.2;
    for (let i = 0; i < 16; i++) {   // um monte de bits voando
      const b = rope.shift();
      rope.push(newBit());
      fallen.push({ ...b, x: HIP_X + 40, y: ROPE_Y, vx: -60 - Math.random() * 220, vy: -200 - Math.random() * 260, rot: 0, vr: (Math.random() - 0.5) * 24, age: 0 });
    }
    while (fallen.length > 110) fallen.shift();
  });

  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const t = now / 1000;

    speed += (target - speed) * Math.min(1, dt * 3);
    power = Math.max(0, power - dt * 1.4);
    if (touched) hint = Math.max(0, hint - dt * 2);
    phase += (dt / HALF) * speed;

    // Fase da puxada: a cada meia volta troca a mão que segura a corda
    const k = Math.floor(phase), u = phase % 1, e = ease(u);
    const yank = Math.sin(Math.PI * u);
    const lean = (-14 - (20 + 22 * power) * yank) * Math.PI / 180; // joga o corpo pra trás
    const hipX = HIP_X - 6 * yank, hipY = HIP_Y + 4 * yank;   // agacha um pouco
    const shX = hipX + TORSO * Math.sin(lean), shY = hipY - TORSO * Math.cos(lean);
    const hdX = hipX + (TORSO + HEAD + 4) * Math.sin(lean), hdY = hipY - (TORSO + HEAD + 4) * Math.cos(lean);

    const reach = shX + 2 * ARM - 6, chest = shX + 12;
    const gripX = lerp(reach, chest, e);                      // mão que puxa
    const freeX = lerp(chest, reach, e), freeY = ROPE_Y - 14 * yank; // mão que volta pra frente
    const gripHand = k % 2;

    // A corda anda exatamente o quanto a mão puxou
    if (prevHand === gripHand && prevGrip !== null) offset += Math.max(0, prevGrip - gripX);
    prevGrip = gripX; prevHand = gripHand;
    const anchor = chest;
    while (offset >= GAP) {
      offset -= GAP;
      const b = rope.shift();
      rope.push(newBit());
      fallen.push({ ...b, x: anchor, y: ROPE_Y, vx: -25 - Math.random() * 60, vy: -90 - Math.random() * 110, rot: 0, vr: (Math.random() - 0.5) * 12, age: 0 });
      if (fallen.length > 110) fallen.shift();
    }

    ctx.setTransform(dpr * SC, 0, 0, dpr * SC, 0, 0);
    ctx.clearRect(0, 0, W, H);

    // chão
    const g = ctx.createLinearGradient(0, 0, W, 0);
    g.addColorStop(0, "rgba(255,255,255,0.18)"); g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g; ctx.fillRect(0, GROUND, W, 1);

    // bits caídos (pilha atrás do boneco)
    ctx.font = "600 16px 'JetBrains Mono', monospace";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    for (let i = fallen.length - 1; i >= 0; i--) {
      const p = fallen[i];
      p.age += dt;
      if (p.y < GROUND - 7 || p.vy < 0) {
        p.vy += 900 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
        if (p.y >= GROUND - 7 && p.vy > 0) {
          p.y = GROUND - 7;
          if (p.vy > 140) { p.vy *= -0.35; p.vx *= 0.5; p.vr *= 0.5; } else { p.vy = 0; p.vx = 0; p.vr = 0; }
        }
      }
      if (p.x < 6) { p.x = 6; p.vx = Math.abs(p.vx) * 0.3; }
      const alpha = Math.max(0, Math.min(1, (5 - p.age) / 1.5));
      if (alpha <= 0) { fallen.splice(i, 1); continue; }
      ctx.save(); ctx.globalAlpha = alpha; ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      ctx.fillStyle = p.color; ctx.fillText(p.ch, 0, 0); ctx.restore();
    }

    // corda de bits: ondula e treme a cada puxão
    ctx.font = "700 20px 'JetBrains Mono', monospace";
    const handFront = Math.max(gripX, freeX);
    const ropeY = (x) => ROPE_Y + Math.sin(x * 0.045 - t * 7) * (2 + 3 * yank) * Math.min(1, (x - gripX) / 120);
    for (let i = 0; i < rope.length; i++) {
      const x = anchor + (i + 1) * GAP - offset;
      if (x < handFront + 10) continue;
      if (x > W + 20) break;
      const fade = Math.min(1, (W - x) / (W * 0.35));
      if (fade <= 0) continue;
      ctx.globalAlpha = fade;
      ctx.fillStyle = rope[i].color;
      ctx.fillText(rope[i].ch, x, ropeY(x));
    }
    ctx.globalAlpha = 1;

    // pernas: pé da frente travado, pé de trás dando passinhos
    const step = Math.sin(phase * Math.PI);
    const footF = [hipX + 30, GROUND - 2];
    const footB = [hipX + 4 + 8 * step, GROUND - 2 - Math.max(0, step) * 6];
    const knee = (f) => joint(hipX, hipY, f[0], f[1], LEG, (a, b) => a[0] > b[0]);
    const kF = knee(footF), kB = knee(footB);
    line([[hipX, hipY], kB, footB, [footB[0] + 7, footB[1]]], C.muted, 5);

    // braço de trás (mão livre) — mais apagado, dá profundidade
    const fh = gripHand === 0 ? [freeX, freeY] : [gripX, ROPE_Y];
    const nh = gripHand === 0 ? [gripX, ROPE_Y] : [freeX, freeY];
    const elbow = (h) => joint(shX, shY, h[0], h[1], ARM, (a, b) => a[1] > b[1]);
    line([[shX, shY], elbow(fh), fh], C.muted, 5);

    // corpo, perna da frente, cabeça
    line([[hipX, hipY], kF, footF, [footF[0] + 7, footF[1]]], C.text, 5.5);
    line([[hipX, hipY], [shX, shY]], C.text, 6);
    ctx.fillStyle = C.text;
    ctx.beginPath(); ctx.arc(hdX, hdY, HEAD, 0, Math.PI * 2); ctx.fill();
    // olhinho olhando pra corda + gota de suor no esforço
    ctx.fillStyle = "#07070c";
    ctx.beginPath(); ctx.arc(hdX + 5, hdY - 1, 1.8, 0, Math.PI * 2); ctx.fill();
    if (yank > 0.6 && (speed > 1.3 || power > 0)) {
      ctx.fillStyle = C.a2; ctx.globalAlpha = (yank - 0.6) * 2.5;
      ctx.beginPath(); ctx.arc(hdX - 13, hdY - 6 + (1 - yank) * 20, 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
    }

    // braço da frente
    line([[shX, shY], elbow(nh), nh], C.text, 5.5);
    // mãos
    ctx.fillStyle = C.text;
    [fh, nh].forEach((h) => { ctx.beginPath(); ctx.arc(h[0], h[1], 4, 0, Math.PI * 2); ctx.fill(); });

    // dica até a primeira vez que clicarem
    if (hint > 0) {
      ctx.globalAlpha = hint * (0.55 + 0.25 * Math.sin(t * 3));
      ctx.fillStyle = C.muted;
      ctx.font = "500 12px 'JetBrains Mono', monospace";
      ctx.textAlign = "left";
      ctx.fillText(isTouch ? "← toca nele" : "← clica nele", HIP_X + 34, 18);
      ctx.textAlign = "center";
      ctx.globalAlpha = 1;
    }

    if (running) requestAnimationFrame(frame);
  };

  // pausa quando o topo sai da tela (economiza bateria)
  new IntersectionObserver(([en]) => {
    const was = running;
    running = en.isIntersecting;
    if (running && !was) { last = performance.now(); requestAnimationFrame(frame); }
  }).observe(cv);

  requestAnimationFrame(frame);
})();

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
