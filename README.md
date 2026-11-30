# Sebas Dimate Tattoo · v6.0

Web estática con Pages Advanced Mode. El código de backend `_worker.js` solo atiende `/api/solicitud`; las demás rutas sirven los archivos estáticos. No utiliza FormSubmit.

## Activar correo (Cloudflare)

1. En Email Service > Email Sending, incorporar un dominio de envío controlado en Cloudflare DNS. Revisar todos los cambios propuestos antes de confirmarlos: no activar Email Routing ni reemplazar registros MX/SPF/DKIM de iCloud. Si hay dudas, detenerse. Es preferible un subdominio dedicado si la interfaz lo permite. Verificar `info@sebasdimatetattoo.com` en Destination addresses. No contratar Workers Paid si solo se envía al destinatario verificado.
2. Crear un API token restringido a la cuenta y permiso **Email Sending: Edit**. No copiar el token al repositorio, ni al chat.
3. Crear widget Turnstile (Managed), con los hostnames `www.sebasdimatetattoo.com` y `sebasdimatetattoo.com` (opcionalmente `sebasdimatetattoo-web.pages.dev` para pruebas). Guardar las claves en Cloudflare.
4. En Workers & Pages > sebasdimatetattoo-web > Settings > Variables and Secrets (Production), añadir:
   - `CF_ACCOUNT_ID`: ID de la cuenta Cloudflare.
   - `CF_EMAIL_TOKEN`: secreto con el token de Email Sending.
   - `MAIL_FROM`: dirección del dominio de envío verificado (por ejemplo, solicitudes@sebasdimatetattoo.com si se ha habilitado ese dominio).
   - `TURNSTILE_SITE_KEY`: clave pública del widget.
   - `TURNSTILE_SECRET`: secreto del widget.
5. Publicar los archivos mediante GitHub, redeploy si se añadieron las variables después. El GET `/api/solicitud` devuelve si están configuradas las variables, no si el correo está realmente verificado. Probar envío sin fotos y con fotos; verificar recepción en iCloud y adjuntos. Confirmar política de privacidad, tratamiento y permisos de las imágenes antes de captar clientes.

Sin configuración, el botón de envío por correo queda deshabilitado. WhatsApp permite continuar con el texto del formulario; las fotos deben adjuntarse manualmente en el chat. La web no afirma que el mensaje se haya enviado por WhatsApp.

Los secretos nunca deben quedar en GitHub. No modificar DNS ni MX de iCloud para esta actualización visual. No hay autorespuesta al cliente, porque el plan gratuito solo envía a destinos verificados. Las fotos se comprimen en el navegador (máximo 5, 450 KiB por imagen enviada).
