import { publicInstance } from '@/services/config'
import { buildPath, sendFields } from '@/helpers'
import { Service } from './service.type'

export const createService = <T>(name: string): Service<T> => {
  const coll = buildPath(name)

  return {
    getAll: async fields => {
      const res = await publicInstance.get(coll() + sendFields(fields))
      return res.data
    },

    getMany: async ids => {
      const res = await publicInstance.post(coll('many'), { ids })
      return res.data
    },

    getRefs: async ids => {
      const res = await publicInstance.post(coll('refs'), { ids })
      return res.data
    },

    create: async (data, fields) => {
      const res = await publicInstance.post(coll() + sendFields(fields), data)
      return res.data
    },

    updateOne: async (id, data, fields) => {
      const res = await publicInstance.put(coll(id) + sendFields(fields), data)
      return res.data
    },

    updateMany: async (ids, data, fields) => {
      const payload = { ids, ...data }
      const res = await publicInstance.put(
        coll('many') + sendFields(fields),
        payload,
      )
      return res.data
    },

    deleteMany: async ids => {
      await publicInstance.post(coll('delete-many'), { ids })
    },

    coll,
  }
}
