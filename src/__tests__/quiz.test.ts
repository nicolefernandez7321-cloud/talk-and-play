import { pickRound } from '@/learn/quiz';

const pool = [{ id: 'a' }, { id: 'b' }, { id: 'c' }, { id: 'd' }];

it('offers the target among distinct options and never repeats the last target', () => {
  for (let i = 0; i < 50; i++) {
    const round = pickRound(pool, 3, 'a')!;
    expect(round.target.id).not.toBe('a');
    expect(round.options).toContain(round.target);
    expect(new Set(round.options).size).toBe(3);
  }
});

it('returns null when there are too few items for a choice', () => {
  expect(pickRound([{ id: 'a' }], 3)).toBeNull();
});
