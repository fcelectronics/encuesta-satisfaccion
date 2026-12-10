// Configuración de la encuesta. Es el único archivo que hay que editar al publicar.
window.ENCUESTA = {
  // URL del disparador "Cuando se recibe una solicitud HTTP" del flujo de Power Automate.
  // Mientras diga PEGA_AQUI..., la página funciona en modo prueba: genera el PDF pero no envía nada.
  PA_URL: 'https://default27814919cfb84fca96ceeabd202319.2e.environment.api.powerplatform.com:443/powerautomate/automations/direct/cu/03/workflows/a2c802462a0e4c5abb0fa80010d108ab/triggers/manual/paths/invoke?api-version=1&sp=%2Ftriggers%2Fmanual%2Frun&sv=1.0&sig=g1KAq00MX3WaQf5I2eDSaM9lIVhdztbIznRUSR4P17M',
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
  // Funcionarios de FCE que atienden el servicio, por sede. Para agregar o quitar a alguien,
  // editar esta lista (no lleva correos: las copias llegan a INVCOL / INVMEX).
  REPRESENTANTES: [
    { codigo: 'COT-01', nombre: 'German Guillermo Ramos Vizcaino', cargo: 'Coordinador de inventarios', sede: 'COTA' },
    { codigo: 'COT-02', nombre: 'Edwin Enrique Mejia Miranda', cargo: 'Líder de inventarios', sede: 'COTA' },
    { codigo: 'COT-03', nombre: 'Freddy Fernanda Aldana Castro', cargo: 'Analista de inventarios y montacarguista', sede: 'COTA' },
    { codigo: 'COT-04', nombre: 'Jhon Fredy Barrios Morato', cargo: 'Analista de inventarios y montacarguista', sede: 'COTA' },
    { codigo: 'COT-05', nombre: 'Gustavo Rodrigo Andrades Gutierrez', cargo: 'Inventory Assistant', sede: 'COTA' },
    { codigo: 'COT-06', nombre: 'Yeison Sebastian Ahumada Rodriguez', cargo: 'Inventory Assistant', sede: 'COTA' },
    { codigo: 'MED-01', nombre: 'Diego Alejandro Borja Durango', cargo: 'Coordinador de inventarios', sede: 'MEDELLÍN' },
    { codigo: 'MED-02', nombre: 'Yair Alonso Escobar Tobon', cargo: 'Logistics Assistant', sede: 'MEDELLÍN' },
    { codigo: 'MED-03', nombre: 'Johan Hernandez Parra', cargo: 'Logistics Assistant', sede: 'MEDELLÍN' },
    { codigo: 'MED-04', nombre: 'Javier Alejandro Barrero Santa Maria', cargo: 'Inventory Assistant', sede: 'MEDELLÍN' },
    { codigo: 'MEX-01', nombre: 'Beltran Sanchez Oscar', cargo: 'Analista de inventarios', sede: 'MÉXICO' },
    { codigo: 'MEX-02', nombre: 'Contreras Garcia Alejandro', cargo: 'Líder de inventarios', sede: 'MÉXICO' },
    { codigo: 'MEX-03', nombre: 'Rodriguez Garcia David', cargo: 'Analista de inventarios', sede: 'MÉXICO' },
    { codigo: 'MEX-04', nombre: 'Salazar Landeros Hector', cargo: 'Auxiliar de inventarios', sede: 'MÉXICO' },
    { codigo: 'MEX-05', nombre: 'Arroyo Lopez Ulises', cargo: 'Analista de inventarios', sede: 'MÉXICO' },
    { codigo: 'MEX-06', nombre: 'Florencio Rosas Oscar Andres', cargo: 'Auxiliar de inventarios', sede: 'MÉXICO' },
    { codigo: 'MEX-07', nombre: 'Galan Ulloa Isaac Eli', cargo: 'Auxiliar de inventarios', sede: 'MÉXICO' },
  ],
  MARCA_AGUA: false, // true cuando exista el archivo marca-agua.png (logo de AGA)
  ZONA_HORARIA: 'America/Bogota',
};
