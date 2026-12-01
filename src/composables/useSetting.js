import { settingApi } from "@/api/settingApi"
import { useMutation, useQuery, useQueryClient } from "@tanstack/vue-query"

const useSettingQuery = () => {
    return useQuery({
        queryKey: ['setting'],
        queryFn: () => settingApi.getSettings()
    })
}


const useUpdateSettingMutation = () => {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: (payload) => settingApi.updateSettings(payload),
        onSuccess: () => {
            queryClient.invalidateQueries(['setting'])
        }
    })
}

export {
    useSettingQuery,
    useUpdateSettingMutation
}