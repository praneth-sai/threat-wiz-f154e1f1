import { nextDefaultName } from '../../src/utils/namingUtils';

describe('nextDefaultName', () => {
  test('returns first available name when no existing names', () => {
    expect(nextDefaultName([], 'process')).toBe('Process 1');
    expect(nextDefaultName([], 'datastore')).toBe('Datastore 1');
    expect(nextDefaultName([], 'external')).toBe('External 1');
    expect(nextDefaultName([], 'trust-boundary')).toBe('Trust Boundary 1');
  });

  test('reuses smallest free index', () => {
    expect(nextDefaultName(['Process 1', 'Process 3'], 'process')).toBe('Process 2');
    expect(nextDefaultName(['Process 1', 'Process 2'], 'process')).toBe('Process 3');
  });

  test('handles mixed case and spacing', () => {
    expect(nextDefaultName(['process 1', 'PROCESS 3'], 'process')).toBe('Process 2');
  });

  test('ignores non-matching names', () => {
    expect(nextDefaultName(['Other Component', 'Random Name'], 'process')).toBe('Process 1');
  });

  test('handles large gaps efficiently', () => {
    expect(nextDefaultName(['Process 1', 'Process 100'], 'process')).toBe('Process 2');
  });
});