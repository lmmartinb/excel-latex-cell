import { convertLatexToMarkup, MathfieldElement, validateLatex } from 'mathlive'
import 'mathlive/fonts.css'
import 'mathlive/static.css'
import './styles.css'
import { messagesFor, type Messages } from './i18n'
import {
  appendFormula,
  DEFAULT_DELIMITER,
  DELIMITERS,
  hasBalancedBraces,
  isDelimiterId,
  parseCell,
  removeFormula,
  replaceFormula,
  toCellValue,
  type Delimiter,
  type DelimiterId
} from './latex'

MathfieldElement.fontsDirectory = null
MathfieldElement.soundsDirectory = null

const SETTINGS_KEY = 'excel-latex-cell.delimiter'

interface CellState {
  sheet: string
  address: string
  text: string
}

interface State {
  messages: Messages
  delimiter: Delimiter
  cell: CellState | null
  editingIndex: number | null
}

const state: State = {
  messages: messagesFor(undefined),
  delimiter: DEFAULT_DELIMITER,
  cell: null,
  editingIndex: null
}

const byId = <T extends HTMLElement>(id: string): T => {
  const element = document.getElementById(id)
  if (!element) {
    throw new Error(`Missing element #${id}`)
  }
  return element as T
}

const ui = {
  title: () => byId<HTMLHeadingElement>('title'),
  cellLabel: () => byId<HTMLSpanElement>('cell-label'),
  cellAddress: () => byId<HTMLSpanElement>('cell-address'),
  previewLabel: () => byId<HTMLHeadingElement>('preview-label'),
  preview: () => byId<HTMLDivElement>('preview'),
  formulasLabel: () => byId<HTMLHeadingElement>('formulas-label'),
  formulas: () => byId<HTMLUListElement>('formulas'),
  editorLabel: () => byId<HTMLHeadingElement>('editor-label'),
  editingLabel: () => byId<HTMLParagraphElement>('editing-label'),
  mathfield: () => byId<MathfieldElement>('mathfield'),
  editorError: () => byId<HTMLParagraphElement>('editor-error'),
  submit: () => byId<HTMLButtonElement>('submit'),
  cancel: () => byId<HTMLButtonElement>('cancel'),
  delimiterLabel: () => byId<HTMLLabelElement>('delimiter-label'),
  delimiter: () => byId<HTMLSelectElement>('delimiter'),
  delimiterHint: () => byId<HTMLParagraphElement>('delimiter-hint'),
  status: () => byId<HTMLParagraphElement>('status')
}

const isValidLatex = (latex: string): boolean =>
  latex.trim() !== '' && hasBalancedBraces(latex) && validateLatex(latex).length === 0

const splitAddress = (address: string): { sheet: string; local: string } => {
  const separator = address.lastIndexOf('!')
  const rawSheet = address.slice(0, separator)
  const sheet = rawSheet.startsWith("'") ? rawSheet.slice(1, -1).replace(/''/g, "'") : rawSheet
  return { sheet, local: address.slice(separator + 1) }
}

const setStatus = (message: string, tone: 'info' | 'error' = 'info'): void => {
  const status = ui.status()
  status.textContent = message
  status.dataset.tone = tone
}

const renderMath = (latex: string): HTMLElement => {
  const element = document.createElement('span')
  element.className = 'math'
  if (isValidLatex(latex)) {
    element.innerHTML = convertLatexToMarkup(latex)
  } else {
    element.classList.add('math--invalid')
    element.textContent = latex
    element.title = state.messages.invalid
  }
  return element
}

const renderPreview = (): void => {
  const preview = ui.preview()
  const formulas = ui.formulas()
  preview.replaceChildren()
  formulas.replaceChildren()

  const { messages, cell, delimiter } = state
  ui.cellAddress().textContent = cell ? cell.address : '—'

  if (!cell) {
    preview.textContent = messages.noCell
    return
  }
  if (cell.text === '') {
    preview.textContent = messages.emptyCell
    formulas.append(emptyItem(messages.noFormulas))
    return
  }

  const parsed = parseCell(cell.text, delimiter)
  for (const segment of parsed.segments) {
    preview.append(segment.kind === 'math' ? renderMath(segment.value) : document.createTextNode(segment.value))
  }
  if (parsed.unclosedAt !== null) {
    const warning = document.createElement('p')
    warning.className = 'warning'
    warning.textContent = messages.unclosed
    preview.append(warning)
  }

  const math = parsed.segments.filter(segment => segment.kind === 'math')
  if (math.length === 0) {
    formulas.append(emptyItem(messages.noFormulas))
    return
  }
  for (const segment of math) {
    if (segment.kind !== 'math') continue
    formulas.append(formulaItem(segment.index, segment.value))
  }
}

const emptyItem = (text: string): HTMLLIElement => {
  const item = document.createElement('li')
  item.className = 'formulas__empty'
  item.textContent = text
  return item
}

const formulaItem = (index: number, latex: string): HTMLLIElement => {
  const item = document.createElement('li')
  item.className = 'formulas__item'
  if (index === state.editingIndex) {
    item.classList.add('formulas__item--editing')
  }

  const number = document.createElement('span')
  number.className = 'formulas__number'
  number.textContent = String(index + 1)

  const body = document.createElement('div')
  body.className = 'formulas__body'
  body.append(renderMath(latex))
  if (!isValidLatex(latex)) {
    const badge = document.createElement('span')
    badge.className = 'badge badge--error'
    badge.textContent = state.messages.invalid
    body.append(badge)
  }

  const actions = document.createElement('div')
  actions.className = 'formulas__actions'
  actions.append(
    button(state.messages.edit, 'button button--small', () => startEditing(index, latex)),
    button(state.messages.remove, 'button button--small button--ghost', () => void writeCell(removeFormula(state.cell?.text ?? '', index, state.delimiter)))
  )

  item.append(number, body, actions)
  return item
}

const button = (label: string, className: string, onClick: () => void): HTMLButtonElement => {
  const element = document.createElement('button')
  element.type = 'button'
  element.className = className
  element.textContent = label
  element.addEventListener('click', onClick)
  return element
}

const renderEditor = (): void => {
  const { messages, editingIndex } = state
  const latex = ui.mathfield().value
  const valid = isValidLatex(latex)
  ui.editingLabel().textContent = editingIndex === null ? '' : messages.editing(editingIndex + 1)
  ui.editingLabel().hidden = editingIndex === null
  ui.submit().textContent = editingIndex === null ? messages.insert : messages.update
  ui.submit().disabled = !state.cell || !valid
  ui.cancel().hidden = editingIndex === null
  ui.editorError().textContent = latex.trim() !== '' && !valid ? messages.invalid : ''
}

const renderStaticTexts = (): void => {
  const { messages } = state
  document.documentElement.lang = messages === messagesFor('es') ? 'es' : 'en'
  ui.title().textContent = messages.title
  ui.cellLabel().textContent = messages.cell
  ui.previewLabel().textContent = messages.preview
  ui.formulasLabel().textContent = messages.formulas
  ui.editorLabel().textContent = messages.editor
  ui.cancel().textContent = messages.cancel
  ui.delimiterLabel().textContent = messages.delimiter

  const select = ui.delimiter()
  select.replaceChildren(
    ...(Object.keys(DELIMITERS) as DelimiterId[]).map(id => {
      const option = document.createElement('option')
      option.value = id
      option.textContent = messages.delimiterNames[id]
      return option
    })
  )
  select.value = state.delimiter.id
  renderDelimiterHint()
}

const renderDelimiterHint = (): void => {
  const hint = ui.delimiterHint()
  hint.hidden = state.delimiter.id !== 'none'
  hint.textContent = state.messages.noneHint
}

const render = (): void => {
  renderPreview()
  renderEditor()
}

const startEditing = (index: number, latex: string): void => {
  state.editingIndex = index
  ui.mathfield().value = latex
  ui.mathfield().focus()
  render()
}

const stopEditing = (): void => {
  state.editingIndex = null
  ui.mathfield().value = ''
  render()
}

const readSelection = async (): Promise<void> => {
  try {
    await Excel.run(async context => {
      const range = context.workbook.getSelectedRange()
      range.load(['address', 'cellCount', 'values'])
      await context.sync()
      if (range.cellCount !== 1) {
        state.cell = null
        state.editingIndex = null
        render()
        ui.preview().textContent = state.messages.multipleCells
        return
      }
      const { sheet } = splitAddress(range.address)
      const value = range.values[0][0]
      const changedCell = state.cell?.address !== range.address
      state.cell = { sheet, address: range.address, text: value === null || value === undefined ? '' : String(value) }
      if (changedCell) {
        state.editingIndex = null
        setStatus('')
      }
      render()
    })
  } catch {
    return
  }
}

const writeCell = async (text: string): Promise<void> => {
  const cell = state.cell
  if (!cell) return
  try {
    await Excel.run(async context => {
      const { sheet, local } = splitAddress(cell.address)
      const range = context.workbook.worksheets.getItem(sheet).getRange(local)
      range.values = [[toCellValue(text)]]
      await context.sync()
    })
    state.cell = { ...cell, text }
    state.editingIndex = null
    ui.mathfield().value = ''
    render()
    setStatus(state.messages.saved)
  } catch {
    setStatus(state.messages.errorWrite, 'error')
  }
}

const submit = (): void => {
  const cell = state.cell
  const latex = ui.mathfield().value
  if (!cell || !isValidLatex(latex)) return
  const text =
    state.editingIndex === null
      ? appendFormula(cell.text, latex, state.delimiter)
      : replaceFormula(cell.text, state.editingIndex, latex, state.delimiter)
  void writeCell(text)
}

const loadDelimiter = (): Delimiter => {
  const stored = Office.context.document.settings.get(SETTINGS_KEY)
  return isDelimiterId(stored) ? DELIMITERS[stored] : DEFAULT_DELIMITER
}

const saveDelimiter = (id: DelimiterId): void => {
  Office.context.document.settings.set(SETTINGS_KEY, id)
  Office.context.document.settings.saveAsync()
}

const bindEvents = (): void => {
  ui.mathfield().addEventListener('input', renderEditor)
  ui.submit().addEventListener('click', submit)
  ui.cancel().addEventListener('click', stopEditing)
  ui.delimiter().addEventListener('change', event => {
    const value = (event.target as HTMLSelectElement).value
    if (!isDelimiterId(value)) return
    state.delimiter = DELIMITERS[value]
    state.editingIndex = null
    saveDelimiter(value)
    renderDelimiterHint()
    render()
  })
}

let selectionTimer: number | undefined

const onSelectionChanged = async (): Promise<void> => {
  window.clearTimeout(selectionTimer)
  selectionTimer = window.setTimeout(() => void readSelection(), 150)
}

const applyOfficeTheme = (): void => {
  const theme = Office.context.officeTheme as (Office.OfficeTheme & { isDarkTheme?: boolean }) | undefined
  document.documentElement.dataset.theme = theme?.isDarkTheme ? 'dark' : 'light'
}

Office.onReady(async info => {
  state.messages = messagesFor(Office.context.displayLanguage)
  applyOfficeTheme()
  if (info.host !== Office.HostType.Excel || !Office.context.requirements.isSetSupported('ExcelApi', '1.2')) {
    document.body.textContent = state.messages.unsupported
    return
  }
  state.delimiter = loadDelimiter()
  renderStaticTexts()
  bindEvents()
  await Excel.run(async context => {
    context.workbook.onSelectionChanged.add(onSelectionChanged)
    await context.sync()
  })
  await readSelection()
})
