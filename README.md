# Sebas Dimate Tattoo — web personal

Sitio estático para Cloudflare Pages. Dominio principal previsto: https://www.sebasdimatetattoo.com/.

## Cloudflare Pages

- Conectar este repositorio en **Workers & Pages → Create → Pages → Import a Git repository**.
- Rama: `main`. Framework preset: **None**. No usar comando de compilación. Directorio de salida: `/` (raíz del repositorio).
- Tras el despliegue, en **Custom domains** añadir `www.sebasdimatetattoo.com` y seguir las indicaciones DNS de Cloudflare.
- **No modificar registros MX, SPF, DKIM ni los demás registros de iCloud Mail.** No es necesario mover toda la zona DNS para empezar con `www`, si el proveedor DNS admite el CNAME solicitado.
- Redirigir el dominio sin `www` a `www` solo tras verificar ambos registros y la compatibilidad con el proveedor de DNS.

## Antes de aceptar solicitudes reales

- El formulario de la web apunta a FormSubmit y el alias público `info@sebasdimatetattoo.com`. **Su envío NO ha sido probado ni la recepción verificada.** FormSubmit puede solicitar confirmación del destinatario.
- Revisar y completar el texto informativo de privacidad, incluidas las garantías del proveedor de formularios, antes de usarlo con datos de clientes.
- Hacer una prueba real de recepción sin incluir datos personales de clientes.
- No subir contraseñas, tokens, archivos `.env`, copias de seguridad privadas ni datos de clientes a este repositorio público.

Sitio independiente de marca personal de Sebas Dimate Tattoo.
