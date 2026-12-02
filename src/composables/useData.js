import { dataAPI } from "@/api/dataApi"
import { useMutation, useQueryClient } from "@tanstack/vue-query"

// تصدير على الطلب (مش query تلقائي) عشان ما نحمّلش كل الداتا مع فتح الصفحة
// وعشان النسخة تكون دايمًا حديثة وقت الضغط
export const useExportBackup = () => {
    return useMutation({
        mutationFn: () => dataAPI.getBackupData()
    })
}

export const useExportCsv = () => {
    return useMutation({
        mutationFn: () => dataAPI.getCsvData()
    })
}

// الاستعادة بتستبدل كل البيانات، فنعمل invalidate لكل الـ queries
export const useRestoreBackupData = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (payload) => dataAPI.restoreBackupData(payload),
        onSuccess: () => {
            queryClient.invalidateQueries()
        }
    })
}

// الاستيراد بيضيف أصناف وفئات، فنحدّث كل حاجة
export const useImportCsvData = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (csv) => dataAPI.importCsvData(csv),
        onSuccess: () => {
            queryClient.invalidateQueries()
        }
    })
}
