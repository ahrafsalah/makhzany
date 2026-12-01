import http from "./http"

export const settingApi = {
    async getSettings() {
        const { data } = await http.get('/settings')

        return data.data
    },

    async updateSettings(payload) {
        const { data } = await http.put('/settings', payload)
        return data.data
    }
}