// ===== CONFIGURAÇÃO =====
const DIA = 26, MES = 9; // data do contador (26 de setembro). Depois que passa, ele conta para o próximo ano.
const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ===== CONTAGEM REGRESSIVA =====
const p2 = n => String(n).padStart(2, '0');
function contagem() {
  const agora = new Date();
  let ano = agora.getFullYear();
  const ini = a => new Date(a, MES - 1, DIA), fim = a => new Date(a, MES - 1, DIA + 1);
  if (agora >= fim(ano)) ano++;
  const sala = $('#relogio'), alvo = $('#alvo');
  if (agora >= ini(ano) && agora < fim(ano)) {
    sala.innerHTML = '<p class="hoje">🌙 Hoje é o dia, meu amor! 🦇❤</p>';
    sala.style.display = 'block'; alvo.textContent = 'A noite chegou — e ela é toda nossa.'; return;
  }
  const d = ini(ano) - agora, v = [Math.floor(d / 864e5), Math.floor(d / 36e5) % 24, Math.floor(d / 6e4) % 60, Math.floor(d / 1e3) % 60];
  ['dias', 'horas', 'min', 'seg'].forEach((k, i) => { const e = $('#' + k); const t = i ? p2(v[i]) : v[i]; if (e.textContent != t) e.textContent = t; });
  alvo.textContent = `até ${DIA} de ${['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'][MES - 1]} de ${ano}`;
}
contagem(); setInterval(contagem, 1000);

// ===== ESTRELAS =====
const st = $('#stars');
for (let i = 0; i < 130; i++) {
  const e = document.createElement('i'), s = Math.random() * 2 + 1;
  e.style.cssText = `left:${Math.random() * 100}%;top:${Math.random() * 100}%;width:${s}px;height:${s}px;animation-delay:${Math.random() * 4}s;opacity:${.4 + Math.random() * .6}`;
  st.appendChild(e);
}

// ===== CHUVA =====
const cv = $('#chuva'), cx = cv.getContext('2d');
let W, H, gotas = [], chove = !reduz;
function ajusta() {
  const r = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
  cv.width = W * r; cv.height = H * r; cx.setTransform(r, 0, 0, r, 0, 0);
  gotas = Array.from({ length: Math.min(220, Math.max(80, W * H / 9000 | 0)) }, () => ({ x: Math.random() * (W + 100), y: Math.random() * H, l: 10 + Math.random() * 18, v: 12 + Math.random() * 10 }));
}
function quadro() {
  cx.clearRect(0, 0, W, H);
  if (chove) {
    cx.strokeStyle = 'rgba(180,198,255,.28)'; cx.beginPath();
    for (const g of gotas) {
      cx.moveTo(g.x, g.y); cx.lineTo(g.x - g.l * .25, g.y + g.l);
      g.y += g.v; g.x -= g.v * .25;
      if (g.y > H) { g.y = -20; g.x = Math.random() * (W + 100); }
    }
    cx.stroke();
  }
  requestAnimationFrame(quadro);
}
addEventListener('resize', ajusta); ajusta(); quadro();
$('#btn-chuva').onclick = () => { chove = !chove; $('#btn-chuva').style.opacity = chove ? 1 : .5; };

// ===== RELÂMPAGOS E MORCEGOS =====
const BAT = '<svg viewBox="0 0 100 60"><path d="M50 30C45 20 35 15 20 18c5 4 2 10-8 12 8 2 10 8 18 8 6 0 12-2 20 7 8-9 14-7 20-7 8 0 10-6 18-8-10-2-13-8-8-12-15-3-25 2-30 12z"/></svg>';
function morcego() {
  const m = document.createElement('div');
  m.className = 'morcego' + (Math.random() < .5 ? ' r' : '');
  m.style.cssText = `top:${5 + Math.random() * 45}vh;--d:${7 + Math.random() * 6}s;--s:${28 + Math.random() * 30}px`;
  m.innerHTML = BAT; $('#morcegos').appendChild(m);
  m.onanimationend = () => m.remove();
}
function raio() { const r = $('#raio'); r.classList.remove('on'); void r.offsetWidth; r.classList.add('on'); }
if (!reduz) {
  setTimeout(morcego, 3000);
  (function l() { setTimeout(() => { if (!document.hidden) morcego(); l(); }, 9000 + Math.random() * 12000); })();
  (function l() { setTimeout(() => { if (chove && !document.hidden) raio(); l(); }, 15000 + Math.random() * 25000); })();
}

// ===== REVELAR AO ROLAR =====
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('ok'); io.unobserve(e.target); } }), { threshold: .12 });
$$('.rv').forEach(e => io.observe(e));

// ===== VÍDEOS: só um toca por vez =====
$$('video').forEach(v => v.addEventListener('play', () => $$('video').forEach(o => o !== v && o.pause())));

// ===== GALERIA / LIGHTBOX =====
const fotos = $$('.foto'), lb = $('#lb'), li = $('#lb img');
let at = 0;
function abre(i) { at = (i + fotos.length) % fotos.length; li.src = fotos[at].dataset.full; $('#lbn').textContent = `${at + 1} / ${fotos.length}`; lb.hidden = false; }
fotos.forEach((f, i) => f.onclick = () => abre(i));
$('.lc').onclick = () => lb.hidden = true;
$('.lp').onclick = () => abre(at - 1);
$('.ln').onclick = () => abre(at + 1);
lb.onclick = e => { if (e.target === lb) lb.hidden = true; };
addEventListener('keydown', e => { if (lb.hidden) return; if (e.key === 'Escape') lb.hidden = true; if (e.key === 'ArrowLeft') abre(at - 1); if (e.key === 'ArrowRight') abre(at + 1); });
let tx = 0; lb.addEventListener('touchstart', e => tx = e.touches[0].clientX);
lb.addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - tx; if (Math.abs(d) > 50) abre(at + (d < 0 ? 1 : -1)); });
