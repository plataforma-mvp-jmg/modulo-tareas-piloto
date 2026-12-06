# ADR 0002 — Estilo de la plataforma en las páginas del módulo

- Estado: aceptado (2026-12-06)
- Relacionado: ADR 0026 de `plataforma` (Soft Glass Bento)

## Contexto

El Shell de la plataforma usa el estilo Soft Glass Bento (paleta pizarra, vidrio en la estructura,
modo claro y oscuro). Los módulos se ven dentro del Shell, pero su página era HTML sin estilo.

## Decisión

- `src/ui/pagina.ts` arma las páginas con el mismo estilo: variables de color para claro y oscuro,
  y clases `tarjeta`, `superficie`, `etiqueta`, `grilla`, `tabla`, `boton` y `boton-secundario`.
- **Sin scripts ni recursos externos**: la CSP de las páginas (`CSP_PAGINA`) solo permite estilos en
  línea. Las fuentes son Inter y Manrope si están instaladas; si no, las del sistema.
- **Tema**: el Shell abre el módulo con `?tema=claro|oscuro` según lo que eligió la persona. Sin ese
  parámetro, la página sigue al sistema operativo (`prefers-color-scheme`).
- Todo texto variable pasa por `escapar()` antes de entrar al HTML.
