import http from './http'

export const dataAPI = {
    async getBackupData() {
        const { data } = await http.get('/data/backup')
        return data ?? null
    },
    async restoreBackupData(payload) {
        const { data } = await http.post('/data/restore', payload)
        return data ?? null
    },
    async getCsvData() {
        const { data } = await http.get('/data/items.csv', { responseType: 'text' })
        return data
    },
    async importCsvData(csv) {
        // المسار الصح + Content-Type مطلوب عشان express.text
        const { data } = await http.post('/data/items/import', csv, {
            headers: { 'Content-Type': 'text/csv' },
            transformRequest: [(body) => body] // يمنع axios من تحويل الـ string
        })
        return data ?? null
    }
}
