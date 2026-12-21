LABUTIK — sitio web inicial

Qué incluye:
- Portada cinematográfica.
- Sección de trabajos.
- Secciones About, Services y Contact.
- Endpoint de servidor para leer vídeos de Vimeo sin exponer el token al navegador.

IMPORTANTE:
1. No pongas el token en index.html, app.js ni en ningún archivo público.
2. Publica el proyecto en Vercel.
3. En Vercel > Project > Settings > Environment Variables añade:
   Name: VIMEO_ACCESS_TOKEN
   Value: pega tu token de Vimeo (privado).
4. Vuelve a desplegar el proyecto.
5. La API consulta /me/videos; el token debe tener acceso de lectura al usuario autenticado y Vimeo debe permitir la API para tu cuenta.
6. Cambia el email hola@labutik.com por tu dirección real antes de publicar.

Para desplegar:
- Crea una cuenta en https://vercel.com
- Sube esta carpeta a un repositorio privado de GitHub y conéctalo a Vercel, o importa el proyecto desde Vercel.
- No compartas nunca el token por chat ni lo subas a GitHub.
- La imagen de portada es una imagen de demostración de Unsplash; sustitúyela por un fotograma propio cuando lo tengas.
