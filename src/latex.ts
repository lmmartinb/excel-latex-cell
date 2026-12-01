export type Segment =
  | { kind: 'text'; value: string; start: number; end: number }
  | { kind: 'math'; value: string; start: number; end: number; index: number }

export type MathSegment = Extract<Segment, { kind: 'math' }>

export interface ParsedCell {
  segments: Segment[]
  unclosedAt: number | null
}

export interface Delimiter {
  id: DelimiterId
  open: string
  close: string
}

export type DelimiterId = 'dollar' | 'double-dollar' | 'paren' | 'none'

export const DELIMITERS: Record<DelimiterId, Delimiter> = {
  dollar: { id: 'dollar', open: '$', close: '$' },
  paren: { id: 'paren', open: '\\(', close: '\\)' },
  'double-dollar': { id: 'double-dollar', open: '$$', close: '$$' },
  none: { id: 'none', open: '', close: '' }
}

export const DEFAULT_DELIMITER: Delimiter = DELIMITERS.dollar

export const isDelimiterId = (value: unknown): value is DelimiterId =>
  typeof value === 'string' && Object.prototype.hasOwnProperty.call(DELIMITERS, value)

const isEscaped = (text: string, position: number): boolean => {
  let backslashes = 0
  for (let i = position - 1; i >= 0 && text[i] === '\\'; i--) {
    backslashes++
  }
  return backslashes % 2 === 1
}

const findToken = (text: string, token: string, from: number, delimiter: Delimiter): number => {
  const escapable = !token.startsWith('\\')
  let position = text.indexOf(token, from)
  while (position !== -1) {
    const collidesWithLongerDollar = delimiter.id === 'dollar' && (text[position + 1] === '$' || text[position - 1] === '$')
    if ((!escapable || !isEscaped(text, position)) && !collidesWithLongerDollar) {
      return position
    }
    position = text.indexOf(token, position + 1)
  }
  return -1
}

const parseWholeCell = (text: string): ParsedCell => ({
  segments: text.trim() === '' ? [] : [{ kind: 'math', value: text, start: 0, end: text.length, index: 0 }],
  unclosedAt: null
})

export const parseCell = (text: string, delimiter: Delimiter = DEFAULT_DELIMITER): ParsedCell => {
  if (delimiter.id === 'none') {
    return parseWholeCell(text)
  }
  const segments: Segment[] = []
  let cursor = 0
  let mathIndex = 0

  while (cursor < text.length) {
    const open = findToken(text, delimiter.open, cursor, delimiter)
    if (open === -1) {
      segments.push({ kind: 'text', value: text.slice(cursor), start: cursor, end: text.length })
      return { segments, unclosedAt: null }
    }
    const contentStart = open + delimiter.open.length
    const close = findToken(text, delimiter.close, contentStart, delimiter)
    if (close === -1) {
      segments.push({ kind: 'text', value: text.slice(cursor), start: cursor, end: text.length })
      return { segments, unclosedAt: open }
    }
    if (open > cursor) {
      segments.push({ kind: 'text', value: text.slice(cursor, open), start: cursor, end: open })
    }
    const end = close + delimiter.close.length
    segments.push({ kind: 'math', value: text.slice(contentStart, close), start: open, end, index: mathIndex++ })
    cursor = end
  }

  return { segments, unclosedAt: null }
}

export const formulasOf = (text: string, delimiter: Delimiter = DEFAULT_DELIMITER): MathSegment[] =>
  parseCell(text, delimiter).segments.filter((segment): segment is MathSegment => segment.kind === 'math')

export const wrap = (latex: string, delimiter: Delimiter = DEFAULT_DELIMITER): string =>
  `${delimiter.open}${latex.trim()}${delimiter.close}`

export const appendFormula = (text: string, latex: string, delimiter: Delimiter = DEFAULT_DELIMITER): string => {
  if (delimiter.id === 'none') {
    return latex.trim()
  }
  const base = text.replace(/\s+$/, '')
  return base === '' ? wrap(latex, delimiter) : `${base} ${wrap(latex, delimiter)}`
}

const findFormula = (text: string, index: number, delimiter: Delimiter): MathSegment => {
  const target = formulasOf(text, delimiter).find(formula => formula.index === index)
  if (!target) {
    throw new RangeError(`Formula ${index} not found`)
  }
  return target
}

export const replaceFormula = (text: string, index: number, latex: string, delimiter: Delimiter = DEFAULT_DELIMITER): string => {
  const target = findFormula(text, index, delimiter)
  return `${text.slice(0, target.start)}${wrap(latex, delimiter)}${text.slice(target.end)}`
}

export const removeFormula = (text: string, index: number, delimiter: Delimiter = DEFAULT_DELIMITER): string => {
  const target = findFormula(text, index, delimiter)
  return `${text.slice(0, target.start)}${text.slice(target.end)}`.replace(/ {2,}/g, ' ').trim()
}

export const hasBalancedBraces = (latex: string): boolean => {
  let depth = 0
  for (let i = 0; i < latex.length; i++) {
    const char = latex[i]
    if ((char !== '{' && char !== '}') || isEscaped(latex, i)) continue
    depth += char === '{' ? 1 : -1
    if (depth < 0) return false
  }
  return depth === 0
}

export const toCellValue =(text: string): string => (/^[=+\-@]/.test(text) ? `'${text}` : text)
