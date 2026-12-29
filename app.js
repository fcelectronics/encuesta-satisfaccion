'use strict';
const cfg = window.ENCUESTA;
const $ = s => document.querySelector(s);
const form = $('#encuesta');
const enPrueba = !/^https:\/\//.test(cfg.PA_URL);
let reinicio, urlPdf, folio;
const representantes = cfg.REPRESENTANTES || [];
const pads = {};

function el(tag, props = {}, ...hijos) { const e = Object.assign(document.createElement(tag), props); e.append(...hijos); return e; }
function mostrar(id) { for (const s of ['#encuesta', '#gracias']) $(s).hidden = s !== id; window.scrollTo(0, 0); }
const dos = n => String(n).padStart(2, '0');
function nuevoFolio() { // ej. FCE-261209-1545-K7Q2: fecha, hora y 4 caracteres al azar
  const d = new Date(), az = Array.from(crypto.getRandomValues(new Uint8Array(4)), b => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[b % 32]).join('');
  return `FCE-${String(d.getFullYear()).slice(2)}${dos(d.getMonth() + 1)}${dos(d.getDate())}-${dos(d.getHours())}${dos(d.getMinutes())}-${az}`;
}

// Firmas en pantalla
for (const id of ['firma_cliente']) {
  const c = document.getElementById(id), x = c.getContext('2d');
  const p = pads[id] = { c, trazos: 0, limpiar() { x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); this.trazos = 0; } };
  let activo = false;
  const punto = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) * c.width / r.width, (e.clientY - r.top) * c.height / r.height]; };
  c.onpointerdown = e => { $('#error-cliente').textContent = ''; activo = true; c.setPointerCapture(e.pointerId); x.lineWidth = 3; x.lineCap = 'round'; x.strokeStyle = '#111'; x.beginPath(); x.moveTo(...punto(e)); };
  c.onpointermove = e => { if (!activo) return; x.lineTo(...punto(e)); x.stroke(); p.trazos++; };
  c.onpointerup = c.onpointercancel = () => { activo = false; };
  p.limpiar();
}
document.querySelectorAll('[data-borrar]').forEach(b => b.onclick = () => pads[b.dataset.borrar].limpiar());

// Funcionarios de la sede elegida (la lista cambia cuando cambia la sede)
const mismaSede = (a, b) => String(a || '').localeCompare(String(b || ''), 'es', { sensitivity: 'base' }) === 0;
function llenarFuncionarios() {
  const lista = representantes.filter(r => mismaSede(r.sede, form.sede.value)).sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
  form.funcionario.replaceChildren(new Option(lista.length ? 'Seleccione…' : 'No hay funcionarios para esta sede', ''), ...lista.map(r => new Option(r.nombre, r.codigo)));
}
// Dos páginas: información interna (funcionario) y encuesta (cliente)
function paso(cual) {
  $('#paso-interno').hidden = cual !== 'interno';
  $('#paso-cliente').hidden = cual !== 'cliente';
  window.scrollTo(0, 0);
}
function validar(contenedor) {
  for (const campo of contenedor.querySelectorAll('input, select, textarea'))
    if (!campo.checkValidity()) { campo.reportValidity(); return false; }
  return true;
}
$('#continuar').onclick = () => {
  $('#error-interno').textContent = '';
  if (!validar($('#paso-interno'))) return;
  const fecha = form.fecha.value.split('-').reverse().join('/');
  $('#resumen').textContent = `${form.empresa.value.trim()} · Lote / OV ${form.lote.value.trim()} · ${form.operacion.value} · ${fecha}`;
  paso('cliente');
};
$('#volver').onclick = () => paso('interno');

function limpiar() {
  clearTimeout(reinicio);
  const sede = form.sede.value;
  form.reset(); Object.values(pads).forEach(p => p.limpiar());
  form.fecha.value = new Date().toLocaleDateString('en-CA');
  try { if (sede) localStorage.setItem('sede', sede); } catch {}
  // ?sede=cota en el enlace o el QR deja la sede preseleccionada
  const deEnlace = new URLSearchParams(location.search).get('sede') || '';
  const elegida = cfg.SEDES.find(s => s.localeCompare(deEnlace, 'es', { sensitivity: 'base' }) === 0);
  let guardada = null; try { guardada = localStorage.getItem('sede'); } catch {}
  form.sede.value = elegida || (cfg.SEDES.includes(guardada) ? guardada : cfg.SEDES[0]);
  llenarFuncionarios();
  for (const e of form.querySelectorAll('.error')) e.textContent = '';
  folio = nuevoFolio();
  paso('interno');
}

function iniciar() {
  form.sede.onchange = llenarFuncionarios;
  document.body.classList.toggle('con-marca', !!cfg.MARCA_AGUA);
  for (const [campo, lista] of [['sede', cfg.SEDES], ['operacion', cfg.OPERACIONES], ['lugar', cfg.LUGARES]])
    form[campo].replaceChildren(...(campo === 'sede' ? [] : [new Option('Seleccione…', '')]), ...lista.map(v => new Option(v, v)));
  $('#criterios').replaceChildren(...cfg.CRITERIOS.map((nombre, i) =>
    el('fieldset', {}, el('legend', { textContent: `${i + 1}. ${nombre}` }),
      ...[4, 3, 2, 1].map(n => el('label', { className: 'nivel' }, el('input', { type: 'radio', name: `c${i}`, value: n, required: true }), el('span', { textContent: cfg.NIVELES[n - 1] }))))));
  limpiar(); mostrar('#encuesta');
}

let logo;
async function cargarLogo() {
  if (logo) return logo;
  const img = new Image(); img.src = 'logo-color.png'; await img.decode();
  return logo = await ReportePDF.jpeg(img, img.naturalWidth, img.naturalHeight);
}
const aBase64 = blob => new Promise((ok, mal) => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1]); r.onerror = mal; r.readAsDataURL(blob); });

form.onsubmit = async e => {
  e.preventDefault();
  const error = $('#error-cliente');
  error.textContent = '';
  if (!validar($('#paso-interno'))) { paso('interno'); validar($('#paso-interno')); return; }
  if (!validar($('#paso-cliente'))) return;
  if (pads.firma_cliente.trazos < 8) { error.textContent = 'Falta la firma del cliente.'; return; }
  const d = Object.fromEntries(new FormData(form));
  const limpio = k => String(d[k] || '').trim();
  const calificaciones = cfg.CRITERIOS.map((_, i) => Number(d[`c${i}`]));
  const x = {
    id: folio, creado: new Date().toISOString(), fecha: limpio('fecha'), empresa: limpio('empresa'), representante: limpio('representante'),
    correo: limpio('correo'), lote: limpio('lote'), sede: limpio('sede'), operacion: limpio('operacion'), lugar: limpio('lugar'),
    funcionario: form.funcionario.selectedOptions[0]?.text || '', observaciones: limpio('observaciones'), calificaciones,
  };
  const boton = e.submitter || form.querySelector('button[type=submit]');
  boton.disabled = true; $('#enviando').hidden = false;
  try {
    const [lg, fc] = await Promise.all([cargarLogo(), ReportePDF.jpeg(pads.firma_cliente.c, 600, 220)]);
    const pdf = ReportePDF.generar(x, cfg.CRITERIOS, cfg.NIVELES, { Logo: lg, FirmaCliente: fc }, { zona: cfg.ZONA_HORARIA });
    // Nombre del PDF: "Encuesta Recepción - Lote OV-123.pdf" o "Encuesta Entrega - Lote OV-123.pdf"
    const lotePdf = x.lote.replace(/[\\/:*?"<>|#%]+/g, '-').replace(/^[\s.]+|[\s.]+$/g, '') || folio;
    const nombrePdf = `Encuesta ${x.operacion} - Lote ${lotePdf}.pdf`;
    const datos = {
      folio, fecha: x.fecha, empresa: x.empresa, representante: x.representante, correo: x.correo, lote: x.lote,
      sede: x.sede, operacion: x.operacion, lugar: x.lugar, observaciones: x.observaciones,
      funcionario: x.funcionario, funcionario_codigo: limpio('funcionario'),
      funcionario_cargo: representantes.find(r => r.codigo === limpio('funcionario'))?.cargo || '',
      ...Object.fromEntries(calificaciones.map((n, i) => [`c${i + 1}`, n])),
      ...Object.fromEntries(calificaciones.map((n, i) => [`c${i + 1}_texto`, cfg.NIVELES[n - 1]])),
      promedio: Math.round(calificaciones.reduce((a, b) => a + b, 0) / calificaciones.length * 100) / 100,
      minima: Math.min(...calificaciones),
      consentimiento: true,
      enviado: new Date().toLocaleString('es-CO', { timeZone: cfg.ZONA_HORARIA }),
      pdf_nombre: nombrePdf, pdf_base64: await aBase64(pdf),
    };
    if (!enPrueba) {
      const r = await fetch(cfg.PA_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(datos) });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
    }
    if (urlPdf) URL.revokeObjectURL(urlPdf);
    urlPdf = URL.createObjectURL(pdf);
    Object.assign($('#descargar'), { href: urlPdf, download: nombrePdf });
    form.reset(); Object.values(pads).forEach(p => p.limpiar()); // no dejar datos del cliente en pantalla
    $('#folio').textContent = `Quedó registrada con el número ${folio}.`;
    $('#aviso-prueba').hidden = !enPrueba;
    mostrar('#gracias');
    reinicio = setTimeout(() => $('#nueva').click(), 90000);
  } catch (err) {
    console.error(err);
    error.textContent = 'No se pudo enviar. Sus respuestas siguen aquí; revise la conexión e intente de nuevo.';
  } finally { boton.disabled = false; $('#enviando').hidden = true; }
};
$('#nueva').onclick = () => { if (urlPdf) { URL.revokeObjectURL(urlPdf); urlPdf = null; } limpiar(); mostrar('#encuesta'); };
iniciar();
