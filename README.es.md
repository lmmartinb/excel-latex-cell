# Celda LaTeX

Complemento de Excel para escribir fórmulas LaTeX **dentro de las celdas**, con un editor visual y vista previa.

Muchas herramientas importan preguntas, ejercicios o datos desde una hoja de cálculo y esperan las fórmulas como texto LaTeX en la celda, por ejemplo `Velocidad: $\frac{1}{2}mv^2$`. El editor de ecuaciones de Excel y los complementos de AppSource insertan imágenes u objetos flotantes. Celda LaTeX deja la fórmula como texto en la celda, para que cualquier importador pueda leerla.

[Read in English](README.md)

## Qué hace

- Editor visual de fórmulas ([MathLive](https://mathlive.io)) con teclado matemático en pantalla.
- **Insertar en la celda** añade la fórmula al final de la celda seleccionada.
- Vista previa de la celda seleccionada con todas sus fórmulas dibujadas.
- Lista de las fórmulas de la celda: puedes editar o quitar cada una.
- Marca el LaTeX no válido y las fórmulas sin cerrar antes de importar el fichero.
- Delimitador configurable, guardado en el libro: `$ … $` (por defecto), `$$ … $$`, `\( … \)` o sin delimitador (toda la celda es una fórmula).
- En español e inglés, según el idioma de Office.

## Instalación

Necesitas Excel con suscripción a Microsoft 365 (Windows, Mac o Excel en la web).

### Un usuario (carga manual)

1. Descarga [`manifest.xml`](https://lmmartinb.github.io/excel-latex-cell/manifest.xml).
2. Excel en la web: **Inicio › Complementos › Más complementos › Mis complementos › Cargar mi complemento**, y elige el fichero.
   Excel para Windows o Mac: sigue [Transferir localmente complementos de Office](https://learn.microsoft.com/office/dev/add-ins/testing/test-debug-office-add-ins#sideload-an-office-add-in-for-testing).
3. Ábrelo desde **Inicio › Fórmulas LaTeX**.

### Toda una organización

Un administrador de Microsoft 365 sube `manifest.xml` en el [Centro de administración de Microsoft 365 › Aplicaciones integradas](https://learn.microsoft.com/microsoft-365/admin/manage/manage-deployment-of-add-ins) y lo asigna a usuarios o grupos.

## Privacidad

El complemento solo lee y escribe la celda seleccionada y dibuja las fórmulas en tu navegador. No envía datos a ningún sitio y solo guarda en el libro el delimitador elegido. Ver [PRIVACY.md](PRIVACY.md).

## Licencia

[MIT](LICENSE) © Luis Miguel Martín Bardanca
