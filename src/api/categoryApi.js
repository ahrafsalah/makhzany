
import http from "./http"

export const  categoryApi = {
    async getAllCategories(params = {}) {
    const { data } = await http.get('/categories', {
        params
    })

    return data.data
},
    async getCategoryById(id) {
        const { data } = await http.get(`/categories/${id}`)
        return data.data
    },
    async createCategory(payload) {
        const { data } = await http.post("/categories", payload);
        return data.data;
    },
    async updateCategory(id, payload) {
        const { data } = await http.put(`/categories/${id}`, payload);
        return data.data;
    },
    async deleteCategory(id) {
        const { data } = await http.delete(`/categories/${id}`);
        return data.data;
    }
}