import { useMutation, useQuery, useQueryClient } from "@tanstack/vue-query"
import { computed, toValue } from "vue"
import { movesAPI } from '@/api/moveAPI'

export const useMovesQuery = (params) => {
    const filters = computed(() => ({ ...toValue(params) }))
    return useQuery(
        {
            queryKey: ['moves', filters.value],
            queryFn: () => movesAPI.getAllMoves(filters.value)
        }
    )
}

const useCreateMoveMutation = () => {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: (payload) => { movesAPI.createMove(payload) },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['moves'] })
        }
    })
}

const useDeleteMoveMutation = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (id) => {
            movesAPI.deleteMove(id)
        },
        onSuccess: (_, id) => {
            queryClient.invalidateQueries({ queryKey: ['moves'] })
            queryClient.removeQueries({
                queryKey: ["moves", id]
            })
        }
    })
}

export { useCreateMoveMutation, useDeleteMoveMutation, useMovesQuery }