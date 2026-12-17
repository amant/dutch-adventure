import { describe, expect, it } from 'vitest';
import { coursePractice } from '~/data/course/practice';
import { matchesPracticeAnswer } from '~/data/course/practice/author';
import { practiceCoverage } from '../../../scripts/course/practice-coverage';
import report from '../../../docs/curriculum/release-coverage.json';

describe('authored practice coverage', () => {
  it('reconciles all published volume counts with the learner data', () => {
    const coverage = practiceCoverage();
    expect(coursePractice).toHaveLength(150);
    expect(report.totals).toEqual(coverage.totals);
    expect(coverage.totals.map(({ actual }) => actual.extraPractice.activities)).toEqual([
      390, 560, 720, 900,
    ]);
    expect(report.modules.map(({ volume }) => volume)).toEqual([...coverage.byModule.values()]);
  });

  it('keeps time separators, decimals, and negation when matching bounded answers', () => {
    expect(matchesPracticeAnswer(' Nee. ', ['nee'])).toBe(true);
    expect(matchesPracticeAnswer('120', ['1,20'])).toBe(false);
    expect(matchesPracticeAnswer('10.30', ['10.03'])).toBe(false);
    expect(matchesPracticeAnswer('de trein rijdt', ['de trein rijdt niet'])).toBe(false);
  });
});
