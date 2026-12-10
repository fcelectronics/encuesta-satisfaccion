# Encuesta de satisfacción del cliente (OP-F-24)

Formulario web para que los clientes de **Full Circle Electronics** califiquen el servicio de recepción o entrega.

## Acceso
- Encuesta: la URL de GitHub Pages de este repositorio.
- Por sede (para los QR): agregar `?sede=cota`, `?sede=medellin` o `?sede=mexico` al final de la URL.

## Cómo funciona
1. El cliente llena la encuesta y firma junto con el funcionario.
2. La página genera el reporte PDF y el cliente puede descargarlo.
3. La página envía las respuestas y el PDF al flujo de Power Automate "Encuesta de satisfacción - Procesar respuesta".
4. El flujo guarda el PDF en OPERATIONSLTA > INVCOTA1 > Encuestas de satisfaccion > COTA, MEDELLIN o MEXICO.
5. El flujo agrega la respuesta al Excel de estadísticas: Colombia (Cota y Medellín) o México.
6. El flujo envía el PDF al cliente desde INVCOL@fcelect.com (COTA y MEDELLÍN) o INVMEX@fcelect.com (MÉXICO), con copia al buzón de la sede.

La lista de funcionarios por sede está en `config.js` y no lleva correos.

## Arquitectura
- Frontend: HTML, CSS y JavaScript sin librerías externas, en GitHub Pages.
- Backend: Power Automate (disparador "Cuando se recibe una solicitud HTTP").
- Datos: SharePoint Online.

## Archivos
- `config.js`: URL del flujo, sedes, criterios, funcionarios por sede y marca de agua. Es el único archivo que se edita.
  No contiene contraseñas ni tokens: las credenciales viven en las conexiones de Power Automate.
- `esquema-flujo.json`: esquema JSON para pegar en el disparador del flujo.
- `index.html`, `app.js`, `pdf.js`, `estilos.css`, logos: la página.

Mientras `config.js` tenga `PEGA_AQUI_TU_URL_DE_POWER_AUTOMATE`, la página trabaja en modo prueba: genera el PDF pero no envía nada.

## Marca de agua
Subir el logo de AGA como `marca-agua.png` y cambiar `MARCA_AGUA: true` en `config.js`.
