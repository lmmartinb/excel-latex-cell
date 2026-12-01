import type { DelimiterId } from './latex'

export interface Messages {
  title: string
  cell: string
  noCell: string
  multipleCells: string
  emptyCell: string
  preview: string
  formulas: string
  noFormulas: string
  invalid: string
  unclosed: string
  edit: string
  remove: string
  editor: string
  editing: (position: number) => string
  insert: string
  update: string
  cancel: string
  delimiter: string
  delimiterNames: Record<DelimiterId, string>
  noneHint: string
  saved: string
  errorWrite: string
  errorRead: string
  unsupported: string
}

const es: Messages = {
  title: 'Fórmulas LaTeX',
  cell: 'Celda',
  noCell: 'Selecciona una celda.',
  multipleCells: 'Selecciona una sola celda.',
  emptyCell: 'La celda está vacía.',
  preview: 'Vista previa',
  formulas: 'Fórmulas de la celda',
  noFormulas: 'Esta celda no tiene fórmulas.',
  invalid: 'LaTeX no válido',
  unclosed: 'Hay una fórmula sin cerrar.',
  edit: 'Editar',
  remove: 'Quitar',
  editor: 'Editor de fórmulas',
  editing: position => `Editando la fórmula ${position}`,
  insert: 'Insertar en la celda',
  update: 'Actualizar fórmula',
  cancel: 'Cancelar',
  delimiter: 'Delimitador',
  delimiterNames: {
    dollar: '$ … $',
    'double-dollar': '$$ … $$',
    paren: '\\( … \\)',
    none: 'Sin delimitador (toda la celda)'
  },
  noneHint: 'Sin delimitador, la fórmula sustituye todo el contenido de la celda.',
  saved: 'Celda actualizada.',
  errorWrite: 'No se ha podido escribir en la celda.',
  errorRead: 'No se ha podido leer la celda.',
  unsupported: 'Esta versión de Excel no admite el complemento.'
}

const en: Messages = {
  title: 'LaTeX formulas',
  cell: 'Cell',
  noCell: 'Select a cell.',
  multipleCells: 'Select a single cell.',
  emptyCell: 'The cell is empty.',
  preview: 'Preview',
  formulas: 'Formulas in the cell',
  noFormulas: 'This cell has no formulas.',
  invalid: 'Invalid LaTeX',
  unclosed: 'A formula is not closed.',
  edit: 'Edit',
  remove: 'Remove',
  editor: 'Formula editor',
  editing: position => `Editing formula ${position}`,
  insert: 'Insert into cell',
  update: 'Update formula',
  cancel: 'Cancel',
  delimiter: 'Delimiter',
  delimiterNames: {
    dollar: '$ … $',
    'double-dollar': '$$ … $$',
    paren: '\\( … \\)',
    none: 'No delimiter (whole cell)'
  },
  noneHint: 'Without a delimiter, the formula replaces the whole cell content.',
  saved: 'Cell updated.',
  errorWrite: 'The cell could not be written.',
  errorRead: 'The cell could not be read.',
  unsupported: 'This version of Excel does not support the add-in.'
}

export const messagesFor = (language: string | undefined): Messages => (language?.toLowerCase().startsWith('es') ? es : en)
