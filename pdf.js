'use strict';
// Reporte PDF de una encuesta (OP-F-24), generado en el navegador sin librerías externas.
(() => {

// ---------- texto (Helvetica, codificación WinAnsi) ----------
const ANCHOS = {
  F1: [278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,
    1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,
    333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584],
  F2: [278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,
    975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,
    333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584],
};
const ESPECIALES = { '€': 0x80, '…': 0x85, '‘': 0x91, '’': 0x92, '“': 0x93, '”': 0x94, '•': 0x95, '–': 0x96, '—': 0x97 };
function ancho(s, fuente, tam) {
  let w = 0;
  for (const ch of s) {
    const base = ch.normalize('NFD')[0];
    const c = base.charCodeAt(0);
    w += c >= 32 && c <= 126 ? ANCHOS[fuente][c - 32] : ch === '°' ? 400 : ch === '¿' ? 611 : ch === '¡' ? 333 : 556;
  }
  return (w * tam) / 1000;
}
function cadena(s) {
  const bytes = [];
  for (const ch of String(s).replace(/[\r\n\t]+/g, ' ')) {
    const c = ch.codePointAt(0);
    const b = ESPECIALES[ch] ?? ((c >= 32 && c <= 126) || (c >= 0xa0 && c <= 0xff) ? c : 0x3f);
    if (b === 0x28 || b === 0x29 || b === 0x5c) bytes.push(0x5c);
    bytes.push(b);
  }
  return '(' + String.fromCharCode(...bytes) + ')';
}
function partir(texto, fuente, tam, max) {
  const lineas = [];
  for (const parrafo of String(texto).split(/\r?\n/)) {
    let linea = '';
    for (const palabra of parrafo.split(/\s+/).filter(Boolean)) {
      let p = palabra;
      while (ancho(p, fuente, tam) > max) { // palabra más larga que la línea
        let i = p.length - 1; while (i > 1 && ancho(p.slice(0, i), fuente, tam) > max) i--;
        if (linea) { lineas.push(linea); linea = ''; }
        lineas.push(p.slice(0, i)); p = p.slice(i);
      }
      const prueba = linea ? linea + ' ' + p : p;
      if (ancho(prueba, fuente, tam) <= max) linea = prueba; else { lineas.push(linea); linea = p; }
    }
    lineas.push(linea);
  }
  return lineas;
}

// ---------- armado del documento ----------
const AZUL = '0.071 0.204 0.302', VERDE = '0.122 0.71 0.231', GRIS = '0.42 0.486 0.549', LINEA = '0.851 0.878 0.902';
const fechaLegible = f => f.split('-').reverse().join('/');

function generar(x, criterios, niveles, imgs, { zona = 'America/Bogota' } = {}) {
  const W = 595.28, H = 841.89, M = 40, AN = W - 2 * M;
  const c = [];
  const texto = (s, xx, yy, tam = 10, f = 'F1', color = '0 0 0') => c.push(`BT ${color} rg /${f} ${tam} Tf ${xx.toFixed(2)} ${yy.toFixed(2)} Td ${cadena(s)} Tj ET`);
  const derecha = (s, xx, yy, tam, f, color) => texto(s, xx - ancho(s, f, tam), yy, tam, f, color);
  const centro = (s, xx, yy, tam, f, color) => texto(s, xx - ancho(s, f, tam) / 2, yy, tam, f, color);
  const rect = (xx, yy, w, h, relleno, borde) => c.push(`${relleno ? relleno + ' rg ' : ''}${borde ? borde + ' RG 0.8 w ' : ''}${xx} ${yy} ${w} ${h} re ${relleno && borde ? 'B' : relleno ? 'f' : 'S'}`);
  const linea = (x1, y1, x2, y2, color = LINEA, grosor = 0.8) => c.push(`${color} RG ${grosor} w ${x1} ${y1} m ${x2} ${y2} l S`);
  const titulo = (s, yy) => { texto(s, M, yy, 11, 'F2', AZUL); linea(M, yy - 5, W - M, yy - 5, VERDE, 1.2); };

  // Encabezado
  const lg = imgs.Logo, lgAlto = 58, lgAncho = lgAlto * lg.ancho / lg.alto;
  c.push(`q ${lgAncho.toFixed(2)} 0 0 ${lgAlto} ${M} ${H - M - lgAlto} cm /Logo Do Q`);
  derecha('Encuesta de satisfacción', W - M, H - M - 18, 17, 'F2', AZUL);
  derecha(`Formato OP-F-24  ·  Encuesta N° ${x.id}`, W - M, H - M - 36, 10, 'F1', GRIS);
  derecha(`Fecha del servicio: ${fechaLegible(x.fecha)}`, W - M, H - M - 51, 10, 'F1', GRIS);
  let y = H - M - lgAlto - 30;

  // Datos del servicio
  titulo('Datos del servicio', y); y -= 22;
  const datos = [['Empresa', x.empresa], ['Representante', x.representante], ['Correo electrónico', x.correo], ['Número de lote / OV', x.lote],
    ['Sede', x.sede], ['Operación', x.operacion], ['Lugar del servicio', x.lugar], ['Funcionario que atendió', x.funcionario]];
  const colW = AN / 2;
  datos.forEach(([k, v], i) => {
    const xx = M + (i % 2) * colW, yy = y - Math.floor(i / 2) * 30;
    texto(k, xx, yy, 8, 'F1', GRIS);
    let val = String(v ?? '');
    while (val.length > 1 && ancho(val, 'F2', 10) > colW - 12) val = val.slice(0, -2) + '…';
    texto(val, xx, yy - 12, 10, 'F2', '0.09 0.129 0.169');
  });
  y -= 4 * 30 + 12;

  // Calificación
  titulo('Calificación del servicio', y); y -= 12;
  const orden = [4, 3, 2, 1], colN = 62, xCrit = M + AN - colN * 4, fila = 22;
  rect(M, y - fila, AN, fila, '0.953 0.961 0.969');
  texto('Criterio', M + 8, y - 14.5, 9, 'F2', AZUL);
  orden.forEach((n, j) => centro(niveles[n - 1], xCrit + colN * j + colN / 2, y - 14.5, 9, 'F2', AZUL));
  y -= fila;
  criterios.forEach((nombre, i) => {
    const lineas = partir(`${i + 1}. ${nombre}`, 'F1', 9.5, xCrit - M - 14);
    const h = Math.max(fila, 8 + lineas.length * 11.5);
    lineas.forEach((l, k) => texto(l, M + 8, y - 14.5 - k * 11.5, 9.5));
    orden.forEach((n, j) => {
      const cx = xCrit + colN * j + colN / 2, cy = y - h / 2;
      if (x.calificaciones[i] === n) { rect(cx - 7, cy - 7, 14, 14, AZUL); centro('X', cx, cy - 3.5, 10, 'F2', '1 1 1'); }
      else rect(cx - 7, cy - 7, 14, 14, null, '0.667 0.718 0.761');
    });
    linea(M, y - h, W - M, y - h);
    y -= h;
  });
  y -= 26;

  // Observaciones
  titulo('Observaciones y recomendaciones', y); y -= 20;
  let obs = partir(x.observaciones || 'Sin observaciones.', 'F1', 9.5, AN - 8);
  if (obs.length > 16) obs = [...obs.slice(0, 15), obs[15] + ' …'];
  obs.forEach((l, k) => texto(l, M + 4, y - k * 12, 9.5, 'F1', x.observaciones ? '0 0 0' : GRIS));
  y -= obs.length * 12 + 22;

  // Firmas
  titulo('Firmas', y); y -= 14;
  const fW = (AN - 30) / 2, fH = fW * 220 / 600;
  [['FirmaCliente', 'Firma del cliente', x.representante], ['FirmaFuncionario', 'Firma del funcionario', x.funcionario]].forEach(([img, rotulo, nombre], j) => {
    const xx = M + j * (fW + 30);
    c.push(`q ${fW.toFixed(2)} 0 0 ${fH.toFixed(2)} ${xx.toFixed(2)} ${(y - fH).toFixed(2)} cm /${img} Do Q`);
    linea(xx, y - fH - 2, xx + fW, y - fH - 2, GRIS);
    texto(rotulo, xx, y - fH - 14, 8, 'F1', GRIS);
    texto(String(nombre || '').slice(0, 60), xx, y - fH - 26, 9.5, 'F2');
  });
  y -= fH + 46;

  // Autorización y pie
  const registrado = new Date(x.creado || Date.now()).toLocaleString('es-CO', { timeZone: zona, dateStyle: 'long', timeStyle: 'short' });
  partir(`El cliente autorizó el tratamiento de sus datos personales para gestionar esta encuesta y recibir una copia en el correo indicado. Encuesta registrada el ${registrado.replace(/\.$/, '')}.`, 'F1', 8.5, AN)
    .forEach((l, k) => texto(l, M, y - k * 11, 8.5, 'F1', GRIS));
  linea(M, M + 12, W - M, M + 12);
  texto('Full Circle Electronics  ·  Encuesta de satisfacción del cliente', M, M, 8, 'F1', GRIS);
  derecha('Documento generado automáticamente', W - M, M, 8, 'F1', GRIS);

  // Objetos PDF
  const latin1 = t => Uint8Array.from(t, ch => ch.charCodeAt(0) & 255);
  const contenido = latin1(c.join('\n'));
  const objs = [];
  const add = o => objs.push(o);
  add('<< /Type /Catalog /Pages 2 0 R >>');
  add('<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
  const nombres = Object.keys(imgs);
  add(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> /XObject << ${nombres.map((n, i) => `/${n} ${7 + i} 0 R`).join(' ')} >> >> >>`);
  add([`<< /Length ${contenido.length} >>\nstream\n`, contenido, '\nendstream']);
  add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
  add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
  for (const n of nombres) {
    const im = imgs[n];
    add([`<< /Type /XObject /Subtype /Image /Width ${im.ancho} /Height ${im.alto} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${im.bytes.length} >>\nstream\n`, im.bytes, '\nendstream']);
  }
  const titulo_ = cadena(`Encuesta de satisfacción N° ${x.id}`);
  add(`<< /Title ${titulo_} /Author (Full Circle Electronics) /Producer (Encuesta FCE) >>`);

  const partes = [latin1('%PDF-1.4\n%\xe2\xe3\xcf\xd3\n')];
  let largo = partes[0].length;
  const offsets = [];
  objs.forEach((o, i) => {
    offsets.push(largo);
    for (const p of [`${i + 1} 0 obj\n`, ...(Array.isArray(o) ? o : [o]), '\nendobj\n']) {
      const b = typeof p === 'string' ? latin1(p) : p;
      partes.push(b); largo += b.length;
    }
  });
  const xref = `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n${offsets.map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('')}`;
  partes.push(latin1(`${xref}trailer\n<< /Size ${objs.length + 1} /Root 1 0 R /Info ${objs.length} 0 R >>\nstartxref\n${largo}\n%%EOF\n`));
  return new Blob(partes, { type: 'application/pdf' });
}

// Convierte una imagen o un canvas en JPEG (fondo blanco) listo para el PDF
async function jpeg(fuente, ancho, alto) {
  const c = document.createElement('canvas'); c.width = ancho; c.height = alto;
  const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, ancho, alto); x.drawImage(fuente, 0, 0, ancho, alto);
  const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.92));
  return { ancho, alto, bytes: new Uint8Array(await blob.arrayBuffer()) };
}

window.ReportePDF = { generar, jpeg };
})();
