import http from './http'
export const SupplierApi = {
    getSuppliers: async () => {
        const { data } = await http.get('/suppliers')
        return data.data
    },

    addSupplier: async (payload) => {
        const { data } = await http.post('/suppliers', payload)
        return data.data
    },

    updateSupplier: async (id, payload) => {
        const { data } = await http.put(`/suppliers/${id}`, payload)
        return data.data
    },

    deleteSupplier: async (id) => {
        const { data } = await http.delete(`/suppliers/${id}`)
        return data.data
    }
}