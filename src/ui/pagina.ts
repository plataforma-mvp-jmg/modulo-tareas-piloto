// Estilo "Soft Glass Bento" de la plataforma para las páginas del módulo (ADR 0002 de la plantilla).
// Páginas armadas en el servidor, sin scripts: la CSP no permite ninguno. Todo texto que venga de
// usuarios o de la base pasa por `escapar` antes de entrar al HTML.

/** CSP de las páginas: solo estilos en línea; nada de scripts, fuentes ni recursos externos. */
export const CSP_PAGINA = "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'self'; form-action 'self'; base-uri 'none'";

export type Tema = 'claro' | 'oscuro' | 'sistema';

export const escapar = (t: string) => t.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** El Shell abre el módulo con ?tema=claro|oscuro según la elección de la persona; si no viene, sigue al sistema. */
export function temaDeQuery(query: unknown): Tema {
  const t = (query as { tema?: unknown } | null)?.tema;
  return t === 'claro' || t === 'oscuro' ? t : 'sistema';
}

const CLARO =
  '--fondo:#f4f6f9;--fondo-2:#dfe5ec;--vidrio:rgba(255,255,255,.62);--superficie:#fff;--borde:#dfe5ec;--texto:#111827;--suave:#475569;--acento:#111827;--acento-texto:#f4f6f9';
const OSCURO =
  '--fondo:#0b1220;--fondo-2:#1e293b;--vidrio:rgba(17,24,39,.62);--superficie:#1e293b;--borde:#334155;--texto:#e9edf2;--suave:#a3b1c4;--acento:#dfe5ec;--acento-texto:#111827';

function variables(tema: Tema): string {
  if (tema === 'claro') return `:root{${CLARO}}`;
  if (tema === 'oscuro') return `:root{${OSCURO}}`;
  return `:root{${CLARO}}@media (prefers-color-scheme:dark){:root{${OSCURO}}}`;
}

const TITULOS = 'Manrope,Inter,"Segoe UI",system-ui,sans-serif';
const ESTILOS = [
  '*{box-sizing:border-box}',
  'body{margin:0;min-height:100vh;font-family:Inter,"Segoe UI",system-ui,-apple-system,sans-serif;color:var(--texto);line-height:1.5;',
  'background:radial-gradient(900px 500px at 90% -10%,var(--fondo-2) 0%,transparent 60%),var(--fondo)}',
  '.contenedor{max-width:1100px;margin:0 auto;padding:28px 24px;display:flex;flex-direction:column;gap:20px}',
  `h1{margin:0;font-family:${TITULOS};font-weight:800;font-size:30px;letter-spacing:-.02em}`,
  `h2{margin:0 0 12px;font-family:${TITULOS};font-weight:700;font-size:17px}`,
  'p{margin:0}.suave{color:var(--suave)}',
  '.grilla{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px}',
  '.tarjeta{background:var(--vidrio);-webkit-backdrop-filter:blur(18px) saturate(140%);backdrop-filter:blur(18px) saturate(140%);',
  'border:1px solid var(--borde);border-radius:24px;padding:22px}',
  '.superficie{background:var(--superficie);border:1px solid var(--borde);border-radius:16px;padding:14px}',
  '.etiqueta{display:inline-block;font-size:12px;font-weight:600;padding:4px 10px;border-radius:999px;background:var(--superficie);',
  'border:1px solid var(--borde);color:var(--suave)}',
  'code{font-family:ui-monospace,Consolas,monospace;font-size:.9em;background:var(--superficie);border:1px solid var(--borde);border-radius:6px;padding:1px 5px}',
  '.tabla{overflow-x:auto}table{width:100%;border-collapse:collapse;font-size:14px}',
  'th{text-align:left;color:var(--suave);font-size:12px;letter-spacing:.04em;text-transform:uppercase;font-weight:600}',
  'th,td{padding:12px;border-top:1px solid var(--borde)}thead th{border-top:0}',
  '.boton{display:inline-block;background:var(--acento);color:var(--acento-texto);border:0;border-radius:12px;padding:10px 16px;',
  'font:inherit;font-weight:600;text-decoration:none;cursor:pointer}',
  '.boton-secundario{background:var(--superficie);color:var(--texto);border:1px solid var(--borde)}',
  'input,textarea,select{font:inherit;color:var(--texto);background:var(--superficie);border:1px solid var(--borde);border-radius:12px;padding:10px 12px;width:100%}',
  'label{display:flex;flex-direction:column;gap:6px;font-size:14px;font-weight:500}',
  ':focus-visible{outline:2px solid var(--acento);outline-offset:2px}',
  '@supports not ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px))){.tarjeta{background:var(--superficie)}}',
  '@media (prefers-reduced-transparency:reduce){.tarjeta{background:var(--superficie);backdrop-filter:none;-webkit-backdrop-filter:none}}',
].join('');

export interface OpcionesPagina {
  titulo: string;
  /** HTML del cuerpo. Todo texto variable tiene que venir ya escapado con `escapar`. */
  contenido: string;
  tema?: Tema;
}

/** Documento HTML completo con el estilo de la plataforma. */
export function pagina(o: OpcionesPagina): string {
  const tema = o.tema ?? 'sistema';
  const esquema = tema === 'claro' ? 'light' : tema === 'oscuro' ? 'dark' : 'light dark';
  return (
    '<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
    `<meta name="color-scheme" content="${esquema}"><title>${escapar(o.titulo)}</title>` +
    `<style>${variables(tema)}${ESTILOS}</style></head><body><main class="contenedor">${o.contenido}</main></body></html>`
  );
}
