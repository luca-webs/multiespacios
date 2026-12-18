const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const NOMBRE = { cuba: 'Belgrano Park', coghlan: 'Coghlan Park' };
const ESCENA = { cuba: 'cub-salon1', coghlan: 'cog-salon1' };
const form = $('#form');
let eligioInvitados = false;

function venue(v) {
  $$('.venue').forEach((x) => (x.hidden = x.id !== `v-${v}`));
  $$('.tabs button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === v));
  $$('.door').forEach((d) => d.classList.toggle('on', d.dataset.v === v));
  $('#stage-img').src = `assets/${ESCENA[v]}.jpg`;
  $$('.clips [data-s]').forEach((x) => (x.hidden = x.dataset.s !== v));
  $$('.clips .reel').forEach((r) => (r.hidden = !r.querySelector('figure:not([hidden])')));
}
$$('.tabs button').forEach((b) => b.addEventListener('click', () => venue(b.dataset.v)));
venue('coghlan');

// Portada: con mouse se abre al pasar por encima; con el dedo, el primer toque abre y el segundo entra.
$$('.door').forEach((d) => {
  d.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && venue(d.dataset.v));
  d.addEventListener('focus', () => d.matches(':focus-visible') && venue(d.dataset.v));
  d.addEventListener('click', (e) => {
    if (!d.classList.contains('on')) {
      e.preventDefault();
      venue(d.dataset.v);
    }
  });
});

// Invitados de 50 a 180: sugiere la sede (Coghlan, de 100 a 180; Belgrano Park, de 50 a 150).
function sugerir() {
  if (!eligioInvitados) return;
  const n = Number(form.elements.invitados.value);
  $('#hint').textContent = n < 100
    ? `Para ${n} invitados te sugerimos Belgrano Park (de 50 a 150 personas). Coghlan Park es de 100 a 180.`
    : n > 150
      ? `Para ${n} invitados te sugerimos Coghlan Park (de 100 a 180 personas).`
      : `Para ${n} invitados sirve cualquiera de los dos: Coghlan Park (de 100 a 180) o Belgrano Park (de 50 a 150).`;
}

function resumen() {
  const f = new FormData(form);
  const tipo = { 'unos 15': '15 años', 'una boda': 'Boda', 'un cumpleaños': 'Cumpleaños', 'un Bar o Bat Mitzvá': 'Bar o Bat Mitzvá', 'un evento de empresa': 'Evento de empresa' }[f.get('tipo')];
  const sede = f.get('salon');
  const donde = !sede ? '' : sede === 'a definir' ? 'salón a definir' : `en ${sede}`;
  $('#out').textContent = eligioInvitados ? f.get('invitados') : 'elegí cuántos';
  const dias = f.get('fecha') ? Math.ceil((new Date(`${f.get('fecha')}T00:00`) - new Date()) / 864e5) : 0;
  const partes = [[tipo, donde].filter(Boolean).join(' '), eligioInvitados ? `${f.get('invitados')} invitados` : ''].filter(Boolean).join(', ');
  const falta = dias > 1 ? `Faltan ${dias} días` : dias === 1 ? 'Es mañana' : '';
  $('#summary').textContent = [partes, falta].filter(Boolean).join('. ');
}

// Qué le falta a cada campo (cadena vacía = está bien).
const hoy = () => new Date().toLocaleDateString('en-CA');
const REGLAS = {
  nombre: (v) => (v.trim().length >= 2 ? '' : 'Escribí tu nombre.'),
  telefono: (v) => (v.replace(/\D/g, '').length >= 8 ? '' : 'Escribí un teléfono con al menos 8 números.'),
  tipo: (v) => (v ? '' : 'Elegí qué festejás.'),
  salon: (v) => (v ? '' : 'Elegí un salón.'),
  fecha: (v) => (!v ? 'Elegí una fecha.' : v < hoy() ? 'Elegí una fecha de hoy en adelante.' : ''),
  invitados: () => (eligioInvitados ? '' : 'Mové la barra para elegir los invitados.'),
};
function validar(campo) {
  const msg = REGLAS[campo](String(new FormData(form).get(campo) || ''));
  const p = $(`#e-${campo}`);
  p.textContent = msg;
  p.hidden = !msg;
  $$(`#form [name=${campo}]`).forEach((x) => {
    x.setAttribute('aria-invalid', Boolean(msg));
    if (msg) x.setAttribute('aria-describedby', p.id);
    else x.removeAttribute('aria-describedby');
  });
  return !msg;
}

function cambio(e) {
  const campo = e.target.name;
  if (!REGLAS[campo]) return;
  if (campo === 'invitados') eligioInvitados = true;
  sugerir();
  resumen();
  if (!$(`#e-${campo}`).hidden) validar(campo);
}
form.addEventListener('input', cambio);
form.addEventListener('change', cambio);
// Tocar la barra sin moverla también cuenta como elegir.
form.elements.invitados.addEventListener('click', cambio);

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const mal = Object.keys(REGLAS).filter((c) => !validar(c));
  if (mal.length) {
    const primero = $(`#form [data-f=${mal[0]}] input`);
    primero.focus({ preventScroll: true });
    primero.closest('[data-f]').scrollIntoView({ block: 'center' });
    return;
  }
  const f = new FormData(form);
  const fecha = f.get('fecha').split('-').reverse().join('/');
  const msg = `Hola, soy ${f.get('nombre').trim()}. Quiero consultar por ${f.get('tipo')}.\nSalón: ${f.get('salon')}\nInvitados: ${f.get('invitados')}\nFecha: ${fecha}\nTeléfono: ${f.get('telefono').trim()}${noche()}`;
  location.href = `https://wa.me/5491153249828?text=${encodeURIComponent(msg)}`;
});
resumen();

// Entradas al bajar.
const piezas = $$('h2, .park .lead, .mosaic figure, .includes .lead, .build .lead, .tabs, .about>*, .planner>*, .planner-body>*, .grid img, .gal figure, .reel figure, .services li, .maps article, .events, .summary, form, .end>*');
const io = new IntersectionObserver((entries) => entries.forEach((e) => {
  if (!e.isIntersecting) return;
  e.target.classList.add('in');
  io.unobserve(e.target);
}), { threshold: 0.08 });
piezas.forEach((n, i) => {
  n.classList.add('reveal');
  n.style.transitionDelay = `${(i % 3) * 90}ms`;
  io.observe(n);
});

// Videos: se reproducen solo mientras se ven (sin sonido).
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const reproducir = (v) => {
  const p = v.play();
  if (p && p.catch) p.catch(() => {
    v.load();
    v.addEventListener('canplay', () => v.play().catch(() => {}), { once: true });
  });
};
$$('.reel video').forEach((v) => v.addEventListener('click', () => (v.paused ? reproducir(v) : v.pause())));
if (!quieto) {
  const vio = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) reproducir(e.target);
    else e.target.pause();
  }), { threshold: 0.25 });
  $$('.reel video').forEach((v) => vio.observe(v));
} else {
  $$('.reel video').forEach((v) => { v.controls = true; });
}

// Probá tu noche: nombre en pantalla, color y reflectores.
const stage = $('#stage');
const canvas = $('#lights');
const ctx = canvas.getContext('2d');
let color = '#ff2e88';
let luces = true;
let visible = false;
let dedo = null;
let cuadro = 0;

function noche() {
  const nombre = $('#who').value.trim();
  const elegido = $('input[name=color]:checked').dataset.name;
  return nombre || elegido !== 'fucsia' ? `\nPantalla: ${nombre || 'a definir'}\nColor: ${elegido}` : '';
}

$('#who').addEventListener('input', (e) => {
  const texto = e.target.value.trim() || 'Tu nombre';
  $('#neon').textContent = texto;
  $('#neon').style.setProperty('--chars', Math.max(texto.length, 6));
});
$$('input[name=color]').forEach((r) => r.addEventListener('change', () => {
  color = r.value;
  document.documentElement.style.setProperty('--hot', color);
  pintar(performance.now());
}));
$('#power').addEventListener('click', (e) => {
  luces = !luces;
  stage.classList.toggle('off', !luces);
  e.target.textContent = luces ? 'Apagar las luces' : 'Prender las luces';
  e.target.setAttribute('aria-pressed', luces);
  pintar(performance.now());
});
stage.addEventListener('pointermove', (e) => {
  const r = stage.getBoundingClientRect();
  dedo = { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
  if (quieto) pintar(0);
});
stage.addEventListener('pointerleave', () => (dedo = null));

function haz(x, destinoX, destinoY, ancho, tono, alfa) {
  ctx.globalAlpha = alfa;
  ctx.fillStyle = tono;
  ctx.beginPath();
  ctx.moveTo(x, -10);
  ctx.lineTo(destinoX - ancho, destinoY);
  ctx.lineTo(destinoX + ancho, destinoY);
  ctx.fill();
}

function pintar(t) {
  const { width: w, height: h } = canvas;
  ctx.clearRect(0, 0, w, h);
  if (!luces) return;
  const s = quieto ? 1 : t / 1000;
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 5; i++) {
    const x = (w * (i + 0.5)) / 5;
    haz(x, x + Math.sin(s * (0.6 + i * 0.13) + i * 2) * w * 0.28, h, w * 0.05, i % 2 ? '#ffffff' : color, i % 2 ? 0.12 : 0.34);
  }
  if (dedo) haz(w / 2, dedo.x * w, dedo.y * h, w * 0.07, '#ffffff', 0.4);
  // Reflejos de la bola de espejos.
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 90; i++) {
    const x = ((i * 137.5 + s * (12 + (i % 7) * 3)) % 1000) / 1000;
    const y = ((i * 71.3) % 1000) / 1000;
    ctx.globalAlpha = 0.25 + 0.75 * Math.abs(Math.sin(s * 1.7 + i));
    ctx.beginPath();
    ctx.arc(x * w, y * h + Math.sin(s + i) * 6, 1 + (i % 3), 0, 7);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
}

function girar(t) {
  pintar(t);
  cuadro = visible && !quieto ? requestAnimationFrame(girar) : 0;
}
new ResizeObserver(() => {
  canvas.width = stage.clientWidth;
  canvas.height = stage.clientHeight;
  pintar(performance.now());
}).observe(stage);
new IntersectionObserver(([e]) => {
  visible = e.isIntersecting;
  if (visible && !cuadro && !quieto) cuadro = requestAnimationFrame(girar);
}).observe(stage);

// Las fotos se inclinan siguiendo el mouse.
if (!quieto && matchMedia('(hover: hover)').matches) {
  $$('.grid img, .mosaic img').forEach((n) => {
    n.addEventListener('pointermove', (e) => {
      const r = n.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      n.style.transform = `perspective(700px) rotateY(${x * 12}deg) rotateX(${-y * 12}deg) scale(1.03)`;
    });
    n.addEventListener('pointerleave', () => (n.style.transform = ''));
  });
}
form.elements.fecha.min = new Date().toLocaleDateString('en-CA');

// Fotos que se amplían al tocar.
const zoom = $('#zoom');
const grande = zoom.querySelector('img');
const etiqueta = document.createElement('p');
etiqueta.className = 'z-c';
zoom.append(etiqueta);
let grupo = [];
let actual = 0;
function ver(i) {
  actual = (i + grupo.length) % grupo.length;
  grande.src = grupo[actual].src;
  grande.alt = grupo[actual].alt;
  etiqueta.textContent = grupo[actual].dataset.l || '';
  etiqueta.hidden = !etiqueta.textContent;
}
$$('.gal img, .grid img, .mosaic img').forEach((img) => {
  img.tabIndex = 0;
  img.setAttribute('role', 'button');
  const abrir = () => {
    grupo = [...img.closest('.gal, .grid, .mosaic').querySelectorAll('img')].filter((x) => !x.closest('[hidden]'));
    ver(grupo.indexOf(img));
    zoom.showModal();
  };
  img.addEventListener('click', abrir);
  img.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    abrir();
  });
});
zoom.querySelector('.z-x').addEventListener('click', () => zoom.close());
zoom.querySelector('.z-p').addEventListener('click', () => ver(actual - 1));
zoom.querySelector('.z-n').addEventListener('click', () => ver(actual + 1));
zoom.addEventListener('click', (e) => e.target === zoom && zoom.close());
zoom.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') ver(actual - 1);
  if (e.key === 'ArrowRight') ver(actual + 1);
});

