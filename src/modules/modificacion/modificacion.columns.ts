import { MONEY_COLUMN } from '@/shared/core/consts'
import { ModificacionModel } from '.'
import { toColumnDefsWithShared } from '@/shared/core/column.helper'

export const ModificacionColumns =
  toColumnDefsWithShared<ModificacionModel.Entity>({
    obra: {
      type: 'ref',
      tableRefKey: 'obra',
      inputConfig: {
        isRequired: true,
      },
    },
    numeroExpediente: {
      type: 'text',
      title: 'Número De Expediente',
      inputConfig: {
        isRequired: true,
      },
    },
    numeroResolucion: {
      type: 'text',
      title: 'Número De Resolución',
    },
    monto: {
      ...MONEY_COLUMN,
      title: 'Monto',
      columnConfig: {
        calc: 'sum',
      },
    },
    nuevoMontoObra: {
      ...MONEY_COLUMN,
      title: 'Nuevo Monto',
      columnConfig: {
        calc: 'sum',
      },
    },
    fecha: {
      type: 'datetime',
      title: 'Fecha',
    },
    tipoModificacion: {
      type: 'ref',
      tableRefKey: 'tipoModificacion',
    },
    area: {
      type: 'ref',
      tableRefKey: 'area',
    },
    observaciones: {
      type: 'text',
      title: 'Observaciones',
      domain: 'longText',
    },
  })
