import http from "./http"

export const productsApi = {
    async getAll(params = {}) {
        const  {data}  = await http.get('/products', { params })
        return data.data
    },

    async getById(id) {
        const { data } = await http.get(`/products/${id}`)
        return data.data
    },
    async createProduct(payload) {
        const { data } = await http.post("/products", payload);
        return data.data;
    },
    async updateProduct(id, payload) {
        const { data } = await http.put(`/products/${id}`, payload);
        return data.data;
    },
    async deleteProduct(id) {
        const { data } = await http.delete(`/products/${id}`);
        return data.data;
    }
}