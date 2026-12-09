// Configuración de la encuesta. Es el único archivo que hay que editar al publicar.
window.ENCUESTA = {
  // URL del disparador "Cuando se recibe una solicitud HTTP" del flujo de Power Automate.
  // Mientras diga PEGA_AQUI..., la página funciona en modo prueba: genera el PDF pero no envía nada.
  PA_URL: 'PEGA_AQUI_TU_URL_DE_POWER_AUTOMATE',
  SEDES: ['COTA', 'MEDELLÍN', 'MÉXICO'],
  OPERACIONES: ['Recepción', 'Entrega'],
  LUGARES: ['En bodega', 'En sitio del cliente'],
  CRITERIOS: [
    'Presentación personal',
    'Puntualidad en la atención (según la asignación de la cita)',
    'Acompañamiento en la operación',
    'Trato recibido',
    'Tiempo de atención',
    'Uso de elementos de protección personal durante la actividad',
  ],
  NIVELES: ['Malo', 'Regular', 'Bueno', 'Excelente'], // puntaje 1 a 4
  MARCA_AGUA: false, // true cuando exista el archivo marca-agua.png (logo de AGA)
  ZONA_HORARIA: 'America/Bogota',
};
