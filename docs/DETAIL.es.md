# Melon

Consulta listas de Melon, canciones, álbumes, artistas y playlists directamente desde DeepSeek Harness. Se conecta al servidor MCP de Melon de Kakao Entertainment (beta) sin claves ni inicio de sesión.

No es un complemento oficial de Melon ni DeepSeek.

## Cómo se usa

1. Activa **Melon** en la pantalla de complementos de DSH.
2. Pregunta con normalidad en el chat («en qué puesto está», «estrenos», «playlist») para que la IA invoque la herramienta adecuada.
3. Escribe `/melon` y pulsa Espacio o Tabulador para abrir `/melon:` con los subcomandos (`chart`, `search`, `info`, `artist`, `new`, `genre`, `playlist`, `plays`, `play`, `ask`). Enviar `/melon` solo muestra el TOP 10 en tiempo real.
4. Cada consulta con resultados guarda archivos `.md`, `.csv` y `.txt` en la carpeta `멜론/` de tu espacio de trabajo.

## Limitaciones

- **Cantidad y tamaño**: Las listas devuelven hasta 30 canciones por llamada; las búsquedas admiten hasta 100 por página y los detalles/enlaces hasta 200 ID ([referencia](endpoints.md)).
- **Límites de llamadas**: Sin límite oficial publicado, pero unas 100 llamadas en pocos segundos se bloquean por un momento. El script hace como máximo 4 a la vez y, si se bloquea, espera y vuelve a intentarlo.
- **Inicio de sesión y permisos**: Las consultas son de solo lectura y no requieren acceso; las funciones de cuenta personal no están disponibles.
- **Vigencia de datos**: El TOP 100 en tiempo real cambia cada hora y las listas diarias/semanales según Melon.
- **Funciones no disponibles**: Listas de álbumes, fechas pasadas, letras, reproducción directa dentro de DSH o datos de cuenta.
- **Estado del servicio**: Servidor MCP de Melon en versión beta; puede cambiar sin previo aviso.
- **Coste**: Gratuito; reproducir canciones completas en Melon puede requerir suscripción.
- **Privacidad y almacenamiento**: Solo se envían términos de búsqueda e ID a Melon; las exportaciones quedan en `멜론/` dentro de tu proyecto.
- **Región e idioma**: Servicio coreano centrado en su catálogo; los artistas internacionales suelen encontrarse mejor en inglés. El complemento soporta 9 idiomas de interfaz.
- **Red**: Requiere conexión a internet para acceder a `https://mcp.melon.com/mcp`.
