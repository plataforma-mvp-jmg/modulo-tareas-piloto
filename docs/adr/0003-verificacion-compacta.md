# ADR 0003 — Verificación compacta para la IA

- Estado: aceptado (2026-12-07)

## Contexto

Mientras desarrolla, el agente de IA corre `pnpm verify` muchas veces. La salida completa (lint, tests
con cobertura, build) suma cientos de líneas por vuelta aunque todo pase, y cada línea leída consume
tokens del plan de la persona.

## Decisión

- `pnpm check` (`scripts/verificar.mjs`) corre los mismos pasos que `pnpm verify`, en el mismo orden.
  Muestra una línea por paso que pasa; del primero que falla, solo las últimas 40 líneas, sin colores
  (`VERIFICAR_LINEAS` cambia el número).
- `AGENTS.md` le indica a la IA usar `pnpm check` y pedir la salida completa solo si hace falta.
- La CI no cambia: sigue con `pnpm verify` y los controles obligatorios.

## Consecuencias

En un módulo chico la salida baja de unos 3.000 caracteres a unos 150 cuando todo pasa; en módulos
con más tests la diferencia crece. No cambia qué se controla, solo cuánto texto lee la IA.
