// @vitest-environment jsdom
/// <reference types="node" />
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { bindTabs } from './app/tabs';
import { renderLayout } from './app/layout';
import { ROPES, chainMbl, chainWeightPerMetre, estimateWindageItems, knotsToMs, sumWindage, upliftFactor, windLoad } from './physics';
import { TOPICS, researchHtml } from './ui/research';

const urls = TOPICS.flatMap((t) => t.sources.map((s) => s.url));

describe('Research tab', () => {
  it('lists the same sources as docs/validation.md', () => {
    const doc = readFileSync('docs/validation.md', 'utf8').split('## Sources')[1];
    const inDoc = [...doc.matchAll(/https?:\/\/\S+/g)].map((m) => m[0].replace(/,$/, ''));
    expect([...inDoc].sort()).toEqual([...urls].sort());
  });

  it('links only to engine files that exist', () => {
    const paths = [...researchHtml().matchAll(/\/(?:blob|tree)\/main\/([^"]+)"/g)].map((m) => m[1]);
    expect(paths.length).toBeGreaterThan(9);
    expect(paths.filter((p) => !existsSync(p))).toEqual([]);
  });

  it('quotes the values the engine really uses', () => {
    expect(chainMbl('G30', 8) / 1000).toBeCloseTo(31.4, 1);
    expect(chainMbl('G30', 12) / 1000).toBeCloseTo(68.6, 1);
    expect([chainWeightPerMetre(8), chainWeightPerMetre(12)]).toEqual([1.35, 3.1]);
    expect(ROPES.nylon3.curve.slice(1, 5).map(([, e]) => e)).toEqual([0.05, 0.09, 0.13, 0.19]);
    expect([upliftFactor(10), upliftFactor(20)].map((v) => Math.round(v * 100))).toEqual([78, 46]);
    const w = sumWindage(estimateWindageItems({ type: 'monohull', loa: 12.8, beam: 4.2, freeboard: 1.4, mastHeight: 18 }));
    const force = (angle: number): number => windLoad({ sideArea: w.side, frontArea: w.front, cdSide: 1, cdFront: 0.8 }, knotsToMs(30), angle).force / 1000;
    expect(force(0)).toBeCloseTo(2.0, 1);
    expect(force(90)).toBeCloseTo(4.8, 1);
  });

  it('switches with the URL hash', () => {
    document.body.innerHTML = '<div id="app"></div>';
    renderLayout(document.getElementById('app')!);
    const hidden = (id: string): boolean => document.getElementById(id)!.hidden;
    vi.stubGlobal('scrollTo', () => {});
    bindTabs();
    expect([hidden('view-calculator'), hidden('view-research')]).toEqual([false, true]);
    location.hash = '#research';
    window.dispatchEvent(new Event('hashchange'));
    expect([hidden('view-calculator'), hidden('view-research')]).toEqual([true, false]);
    expect(document.querySelector('.tabs [aria-current]')!.textContent).toBe('Research');
  });
});
