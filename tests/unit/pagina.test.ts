import { describe, expect, it } from 'vitest';
import { CSP_PAGINA, escapar, pagina, temaDeQuery } from '../../src/ui/pagina.js';

describe('página con el estilo de la plataforma', () => {
  it('lee el tema que manda el Shell y si no, sigue al sistema', () => {
    expect(temaDeQuery({ tema: 'oscuro' })).toBe('oscuro');
    expect(temaDeQuery({ tema: 'claro' })).toBe('claro');
    expect(temaDeQuery({ tema: 'otro' })).toBe('sistema');
    expect(temaDeQuery({})).toBe('sistema');
    expect(temaDeQuery(null)).toBe('sistema');
  });

  it('arma el documento con el tema pedido y sin scripts', () => {
    const oscuro = pagina({ titulo: 'notas <x>', contenido: '<p>hola</p>', tema: 'oscuro' });
    expect(oscuro).toContain('<meta name="color-scheme" content="dark">');
    expect(oscuro).toContain('--fondo:#0b1220');
    expect(oscuro).not.toContain('prefers-color-scheme:dark');
    expect(oscuro).toContain('<title>notas &#60;x&#62;</title>');
    expect(oscuro).not.toMatch(/<script/i);

    const claro = pagina({ titulo: 't', contenido: '', tema: 'claro' });
    expect(claro).toContain('content="light"');
    expect(claro).not.toContain('--fondo:#0b1220');

    const sistema = pagina({ titulo: 't', contenido: '' });
    expect(sistema).toContain('content="light dark"');
    expect(sistema).toContain('@media (prefers-color-scheme:dark)');
  });

  it('escapa y la CSP no permite scripts ni recursos externos', () => {
    expect(escapar(`<a href="x">'&'</a>`)).toBe('&#60;a href=&#34;x&#34;&#62;&#39;&#38;&#39;&#60;/a&#62;');
    expect(CSP_PAGINA).toContain("default-src 'none'");
    expect(CSP_PAGINA).not.toContain('script-src');
  });
});
