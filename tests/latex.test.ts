import { describe, expect, it } from 'vitest'
import {
  appendFormula,
  DELIMITERS,
  formulasOf,
  hasBalancedBraces,
  isDelimiterId,
  parseCell,
  removeFormula,
  replaceFormula,
  toCellValue,
  wrap
} from '../src/latex'

describe('parseCell', () => {
  it('returns a single text segment when there is no formula', () => {
    expect(parseCell('Plain answer')).toEqual({
      segments: [{ kind: 'text', value: 'Plain answer', start: 0, end: 12 }],
      unclosedAt: null
    })
  })

  it('splits text and formulas in order', () => {
    const { segments } = parseCell('Speed $\\frac{1}{2}mv^2$ in J')
    expect(segments.map(segment => [segment.kind, segment.value])).toEqual([
      ['text', 'Speed '],
      ['math', '\\frac{1}{2}mv^2'],
      ['text', ' in J']
    ])
  })

  it('numbers every formula of the cell', () => {
    const formulas = formulasOf('$a$ and $b$ and $c$')
    expect(formulas.map(formula => [formula.index, formula.value])).toEqual([
      [0, 'a'],
      [1, 'b'],
      [2, 'c']
    ])
  })

  it('ignores escaped dollar signs', () => {
    const { segments, unclosedAt } = parseCell('Costs \\$5 and $x^2$')
    expect(unclosedAt).toBeNull()
    expect(segments.filter(segment => segment.kind === 'math').map(segment => segment.value)).toEqual(['x^2'])
  })

  it('reports the position of an unclosed formula', () => {
    const { segments, unclosedAt } = parseCell('Answer $x^2')
    expect(unclosedAt).toBe(7)
    expect(segments).toEqual([{ kind: 'text', value: 'Answer $x^2', start: 0, end: 11 }])
  })

  it('does not read $$ as an empty formula with the $ delimiter', () => {
    expect(formulasOf('Display $$x^2$$ here')).toEqual([])
  })
})

describe('configurable delimiters', () => {
  it('parses \\( \\) formulas', () => {
    const formulas = formulasOf('Area \\(\\pi r^2\\) and \\(2\\pi r\\)', DELIMITERS.paren)
    expect(formulas.map(formula => formula.value)).toEqual(['\\pi r^2', '2\\pi r'])
  })

  it('parses $$ $$ formulas and leaves single dollars as text', () => {
    const formulas = formulasOf('Costs $5 and $$x^2$$', DELIMITERS['double-dollar'])
    expect(formulas.map(formula => formula.value)).toEqual(['x^2'])
  })

  it('writes and replaces with the chosen delimiter', () => {
    const text = appendFormula('Area', '\\pi r^2', DELIMITERS.paren)
    expect(text).toBe('Area \\(\\pi r^2\\)')
    expect(replaceFormula(text, 0, '2\\pi r', DELIMITERS.paren)).toBe('Area \\(2\\pi r\\)')
  })

  it('reports an unclosed \\( formula', () => {
    expect(parseCell('Area \\(\\pi r^2', DELIMITERS.paren).unclosedAt).toBe(5)
  })

  it('reads the whole cell as one formula without delimiter', () => {
    expect(formulasOf('\\frac{a}{b} $5', DELIMITERS.none).map(formula => formula.value)).toEqual(['\\frac{a}{b} $5'])
  })

  it('has no formula in an empty cell without delimiter', () => {
    expect(formulasOf('   ', DELIMITERS.none)).toEqual([])
  })

  it('replaces the cell content when inserting without delimiter', () => {
    expect(appendFormula('old', ' x^2 ', DELIMITERS.none)).toBe('x^2')
    expect(replaceFormula('old', 0, 'y', DELIMITERS.none)).toBe('y')
    expect(removeFormula('old', 0, DELIMITERS.none)).toBe('')
  })

  it('recognises only the known delimiter ids', () => {
    expect(isDelimiterId('none')).toBe(true)
    expect(isDelimiterId('paren')).toBe(true)
    expect(isDelimiterId('brackets')).toBe(false)
    expect(isDelimiterId(undefined)).toBe(false)
  })
})

describe('appendFormula', () => {
  it('writes only the formula in an empty cell', () => {
    expect(appendFormula('', 'x^2')).toBe('$x^2$')
  })

  it('appends the formula after the text with one space', () => {
    expect(appendFormula('Speed:   ', '\\frac{1}{2}mv^2')).toBe('Speed: $\\frac{1}{2}mv^2$')
  })

  it('trims spaces around the LaTeX', () => {
    expect(wrap('  x  ')).toBe('$x$')
  })
})

describe('replaceFormula', () => {
  it('replaces only the requested formula', () => {
    expect(replaceFormula('$a$ and $b$ and $c$', 1, 'y')).toBe('$a$ and $y$ and $c$')
  })

  it('throws when the formula does not exist', () => {
    expect(() => replaceFormula('$a$', 3, 'y')).toThrow(RangeError)
  })
})

describe('removeFormula', () => {
  it('removes the formula and collapses the spaces', () => {
    expect(removeFormula('Result $a$ is $b$', 0)).toBe('Result is $b$')
  })

  it('throws when the formula does not exist', () => {
    expect(() => removeFormula('$a$', 1)).toThrow(RangeError)
  })
})

describe('hasBalancedBraces', () => {
  it.each(['\\frac{1}{2}', 'x^{2}', 'a \\{ b', 'plain'])('accepts %s', latex => {
    expect(hasBalancedBraces(latex)).toBe(true)
  })

  it.each(['\\sqrt{2', 'x^{2}}', '}{', '\\frac{1}{2'])('rejects %s', latex => {
    expect(hasBalancedBraces(latex)).toBe(false)
  })
})

describe('toCellValue', () => {
  it('keeps normal text unchanged', () => {
    expect(toCellValue('Speed $v$')).toBe('Speed $v$')
  })

  it.each(['=x', '+x', '-x', '@x'])('prefixes %s with an apostrophe so Excel stores it as text', text => {
    expect(toCellValue(text)).toBe(`'${text}`)
  })
})
