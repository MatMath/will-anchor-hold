import { describe, expect, it } from 'vitest';
import { WORKED_EXAMPLE, runScenario } from '../physics';
import { DEFAULT_STATE, resolve, toScenario, workedExampleState } from './state';

describe('starting inputs', () => {
  it('open green: every load in mean wind and gusts, with chain left on the seabed', () => {
    const r = runScenario(toScenario(resolve(DEFAULT_STATE)));
    for (const { peak, eq } of [r.sustained, r.gust]) {
      expect([peak.chain, ...peak.lines, peak.anchor].map((x) => x.status)).toEqual(['green', 'green', 'green', 'green']);
      expect(eq.rode.grounded).toBeGreaterThan(0);
    }
  });

  it('do not change the worked example: same mooring as docs/worked-example.md', () => {
    const got = toScenario(workedExampleState(DEFAULT_STATE));
    expect(got.lines).toMatchObject({ length: WORKED_EXAMPLE.lines.length, shoreSpread: WORKED_EXAMPLE.lines.shoreSpread, count: 2 });
    expect(got.anchor).toEqual(WORKED_EXAMPLE.anchor);
    const [a, b] = [got, WORKED_EXAMPLE].map((i) => runScenario(i).sustained);
    expect(a.chain.tension / b.chain.tension).toBeCloseTo(1, 2);
    expect(a.eq.wind.force / b.eq.wind.force).toBeCloseTo(1, 3);
  });
});
