
import http from "./http"

export const movesAPI = {
    async getAllMoves (params = {}) {
        const { data } = await http.get('/moves', params)
        return data.data
    },

    async createMove(payload){
        const {data} = await http.post('/moves',payload)
        return data.data
    },

    async deleteMove (id){
        const {data} = await http.delete(`/moves/${id}`)
    }
}