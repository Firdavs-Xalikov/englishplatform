import { gradeExercise } from './progress.controller';

describe('gradeExercise', () => {
  it('MULTIPLE_CHOICE: exact match, case-insensitive', () => {
    const ex = { type: 'MULTIPLE_CHOICE', payload: { solution: 'is' } };
    expect(gradeExercise(ex, 'is').correct).toBe(true);
    expect(gradeExercise(ex, ' IS ').correct).toBe(true);
    expect(gradeExercise(ex, 'are').correct).toBe(false);
  });

  it('MULTIPLE_CHOICE: solutionByLang alternatives accepted', () => {
    const ex = {
      type: 'MULTIPLE_CHOICE',
      payload: { solution: 'cat', solutionByLang: { ru: 'кот', uz: 'mushuk' } },
    };
    expect(gradeExercise(ex, 'кот').correct).toBe(true);
    expect(gradeExercise(ex, 'mushuk').correct).toBe(true);
  });

  it('FILL_BLANK: accepts array of solutions', () => {
    const ex = { type: 'FILL_BLANK', payload: { solution: ['am', '’m'] } };
    expect(gradeExercise(ex, 'AM').correct).toBe(true);
    expect(gradeExercise(ex, 'is').correct).toBe(false);
  });

  it('ORDER_WORDS: word order must match exactly', () => {
    const ex = {
      type: 'ORDER_WORDS',
      payload: { solution: ['I', 'am', 'happy'] },
    };
    expect(gradeExercise(ex, ['I', 'am', 'happy']).correct).toBe(true);
    expect(gradeExercise(ex, 'i am happy').correct).toBe(true);
    expect(gradeExercise(ex, ['am', 'I', 'happy']).correct).toBe(false);
  });

  it('MATCH_PAIRS: all pairs must match', () => {
    const ex = {
      type: 'MATCH_PAIRS',
      payload: {
        solution: [
          ['a', '1'],
          ['b', '2'],
        ],
      },
    };
    expect(gradeExercise(ex, { a: '1', b: '2' }).correct).toBe(true);
    expect(
      gradeExercise(ex, [
        ['a', '1'],
        ['b', '2'],
      ]).correct,
    ).toBe(true);
    expect(gradeExercise(ex, { a: '2', b: '1' }).correct).toBe(false);
    expect(gradeExercise(ex, { a: '1' }).correct).toBe(false);
  });

  it('FREE_TEXT: punctuation and whitespace normalized', () => {
    const ex = { type: 'FREE_TEXT', payload: { solution: 'Hello, world!' } };
    expect(gradeExercise(ex, 'hello world').correct).toBe(true);
    expect(gradeExercise(ex, 'goodbye').correct).toBe(false);
  });

  it('LISTEN_TYPE: lenient normalized match', () => {
    const ex = {
      type: 'LISTEN_TYPE',
      payload: { solution: ['apple', 'Apple'] },
    };
    expect(gradeExercise(ex, ' APPLE ').correct).toBe(true);
    expect(gradeExercise(ex, 'banana').correct).toBe(false);
  });

  it('unknown type is never correct', () => {
    expect(gradeExercise({ type: 'NOPE', payload: {} }, 'x').correct).toBe(
      false,
    );
  });
});
