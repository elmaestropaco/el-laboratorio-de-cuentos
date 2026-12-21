# El Laboratorio de Cuentos

Aplicación web educativa para generar retos de escritura/oralidad con dinámica tipo tragaperras.

## Para empezar

Con **Ideas cortas** cada pista del banco inicial tiene entre una y cuatro palabras. Para un cuento de tres frases, presenta al personaje, cuenta qué ocurre en ese lugar y usa la última pista en el desenlace. Activa el comodín para añadir una condición.

**Retos largos** conserva las propuestas originales y las ediciones anteriores del mismo navegador. Cada dificultad guarda su propio banco. Los comodines se comparten entre los cursos de esa dificultad.

## Retos para toda la clase

Selecciona curso, dificultad y comodín. Si quieres que toda la clase comparta una pista, fíjala con el candado. Abre **Retos para toda la clase**, indica de 1 a 100 alumnos y pulsa **Repartir retos**. Se guarda el último reparto en este navegador, sin nombres.

- **Lista en PDF** reúne los números y las pistas del grupo.
- **Todas las fichas** prepara una ficha por alumno con espacio de escritura y la rúbrica actual.
- **PDF** en una fila prepara solo la ficha de ese número.

Elige «Guardar como PDF» en el diálogo de impresión. Con textos o rúbricas muy largos se pueden necesitar páginas adicionales.

Los bancos de fábrica contienen 100 opciones por categoría y curso en cada dificultad, más 100 comodines por dificultad. Con tres pistas hay un millón de combinaciones por curso. Con comodín hay cien millones. Las listas personalizadas y las pistas fijadas cambian esas cifras.

## Funcionalidades

- Generador aleatorio con 3 columnas (+ comodín opcional)
- Modo loco que mezcla todos los cursos
- Bloqueo de columnas (candados)
- Cronómetro con cuenta atrás (overlay), pausa, continuar, reiniciar y detener
- Botón de “nuevo reto sin reiniciar cronómetro”
- Banco editable local por curso/categoría
- Rúbrica configurable (escala y criterios)
- Historial local (10 registros) con copiar, borrar por fila y vaciado completo
- Exportación en PDF (vía impresión) con ficha y rúbrica
- Selector de tema y selector de fuente escolar
- Banner de cookies simple para aceptar/rechazar analítica

## Estructura

- `index.html`: interfaz principal
- `styles.css`: estilos y responsive
- `ideas.js` contiene los bancos originales y breves.
- `clase.js` gestiona el reparto y las fichas de clase.
- `app.js`: lógica de la aplicación
- `assets/branding`: favicons, manifest e iconos
- `assets/fonts`: tipografía escolar y Nunito con su licencia

## Ejecutar en local

1. Abrir `index.html` directamente en el navegador.
2. Para evitar restricciones del navegador en algunos entornos, se puede servir con un servidor estático.

## Publicar en GitHub Pages

1. Sube este repositorio a GitHub.
2. Ve a `Settings > Pages`.
3. En `Build and deployment`, selecciona:
   - `Source: Deploy from a branch`
   - `Branch: main` (o la rama que uses)
   - Carpeta: `/ (root)`
4. Guarda y espera el enlace público.

## Notas

- La mayoría de configuraciones se guardan en `localStorage` del navegador (historial, banco, rúbrica, sonido, fuente, tema).
- La exportación PDF usa el diálogo de impresión del navegador para “Guardar como PDF”.
