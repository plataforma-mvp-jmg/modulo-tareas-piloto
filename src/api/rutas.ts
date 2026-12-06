// Rutas de ejemplo: reemplazalas por las del módulo. Reglas: esquema Zod de entrada y rol requerido
// en cada endpoint (E3); la lógica de negocio va en src/dominio/.
import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import type { Exigir } from '../app.js';
import type { RepoNotas } from '../datos/notas.js';
import { validarNota } from '../dominio/notas.js';
import type { Manifiesto } from '../manifiesto.js';
import { CSP_PAGINA, escapar, pagina, temaDeQuery } from '../ui/pagina.js';

const cuerpoNota = z.object({ texto: z.string().trim().min(1).max(500) }).strict();
const paramsId = z.object({ id: z.coerce.number().int().positive() });

// Límite por ruta: usa los valores del plugin (app.ts). Declararlo en cada ruta deja explícito que el
// endpoint está limitado y es la forma que reconoce CodeQL (js/missing-rate-limiting).
const LIMITE = {};

export async function registrarRutas(api: FastifyInstance, exigir: Exigir, notas: RepoNotas, manifiesto: Manifiesto): Promise<void> {
  // Página inicial: lo que muestra el Shell al abrir el módulo. Sin scripts; usá `pagina()` y las clases
  // del estilo de la plataforma (tarjeta, superficie, etiqueta, boton, tabla). Reemplazala por la UI del módulo.
  api.get('/', { preHandler: exigir('lector'), config: { rateLimit: LIMITE } }, async (req, reply) => {
    const nombre = escapar(req.claims?.nombre ?? '');
    const lista = await notas.listar();
    const filas = lista
      .map((n) => `<tr><td>${escapar(n.texto)}</td><td class="suave">${escapar(n.creada.slice(0, 10))}</td></tr>`)
      .join('');
    const contenido =
      `<header><span class="etiqueta">Versión ${escapar(manifiesto.version)}</span>` +
      `<h1 style="margin-top:10px">${escapar(manifiesto.id)}</h1><p class="suave">Hola, ${nombre}.</p></header>` +
      `<section class="grilla">` +
      `<div class="superficie"><div style="font-size:28px;font-weight:800">${lista.length}</div><div class="suave">notas cargadas</div></div>` +
      `<div class="superficie"><div class="suave">API</div><code>api/v1/notas</code></div>` +
      `</section>` +
      `<section class="tarjeta"><h2>Notas</h2>` +
      (lista.length
        ? `<div class="tabla"><table><thead><tr><th>Texto</th><th>Creada</th></tr></thead><tbody>${filas}</tbody></table></div>`
        : `<p class="suave">Todavía no hay notas.</p>`) +
      `</section>`;
    return reply
      .type('text/html; charset=utf-8')
      .header('content-security-policy', CSP_PAGINA)
      .send(pagina({ titulo: manifiesto.id, contenido, tema: temaDeQuery(req.query) }));
  });

  api.get('/api/v1/yo', { preHandler: exigir('lector'), config: { rateLimit: LIMITE } }, async (req) => ({
    sub: req.claims?.sub,
    nombre: req.claims?.nombre,
    roles: req.claims?.roles,
  }));

  api.get('/api/v1/notas', { preHandler: exigir('lector'), config: { rateLimit: LIMITE } }, async () => notas.listar());

  api.post('/api/v1/notas', { preHandler: exigir('operador'), config: { rateLimit: LIMITE } }, async (req, reply) => {
    const cuerpo = cuerpoNota.safeParse(req.body);
    if (!cuerpo.success) return reply.code(400).type('application/problem+json').send({ type: 'about:blank', title: 'Solicitud inválida', status: 400, correlationId: req.id });
    const { texto, autor } = validarNota(cuerpo.data.texto, req.claims?.sub ?? '');
    return reply.code(201).send(await notas.crear(texto, autor));
  });

  api.delete('/api/v1/notas/:id', { preHandler: exigir('administrador'), config: { rateLimit: LIMITE } }, async (req, reply) => {
    const p = paramsId.safeParse(req.params);
    if (!p.success || !(await notas.borrar(p.data.id))) return reply.code(404).type('application/problem+json').send({ type: 'about:blank', title: 'No encontrado', status: 404, correlationId: req.id });
    return reply.code(204).send();
  });
}
