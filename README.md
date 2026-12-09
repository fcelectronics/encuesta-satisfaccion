# Encuesta de satisfacción del cliente (OP-F-24)

Formulario web para que los clientes de **Full Circle Electronics** califiquen el servicio de recepción o entrega.

## Acceso
- Encuesta: la URL de GitHub Pages de este repositorio.
- Por sede (para los QR): agregar `?sede=cota`, `?sede=medellin` o `?sede=mexico` al final de la URL.

## Cómo funciona
1. El cliente llena la encuesta y firma junto con el funcionario.
2. La página genera el reporte PDF y el cliente puede descargarlo.
3. La página envía las respuestas y el PDF al flujo de Power Automate "Encuesta de satisfacción - Procesar respuesta".
4. El flujo guarda la respuesta en la lista de SharePoint `Encuestas_satisfaccion` y el PDF en la biblioteca `Encuestas PDF`.
5. El flujo envía el PDF al correo del cliente, con copia oculta a INVMEX@fcelect.com (sede MÉXICO) o INVCOL@fcelect.com (COTA y MEDELLÍN).

## Arquitectura
- Frontend: HTML, CSS y JavaScript sin librerías externas, en GitHub Pages.
- Backend: Power Automate (disparador "Cuando se recibe una solicitud HTTP").
- Datos: SharePoint Online.

## Archivos
- `config.js`: URL del flujo, sedes, criterios y marca de agua. Es el único archivo que se edita.
- `esquema-flujo.json`: esquema JSON para pegar en el disparador del flujo.
- `index.html`, `app.js`, `pdf.js`, `estilos.css`, logos: la página.

Mientras `config.js` tenga `PEGA_AQUI_TU_URL_DE_POWER_AUTOMATE`, la página trabaja en modo prueba: genera el PDF pero no envía nada.

## Marca de agua
Subir el logo de AGA como `marca-agua.png` y cambiar `MARCA_AGUA: true` en `config.js`.
