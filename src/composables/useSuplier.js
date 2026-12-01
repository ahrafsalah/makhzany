import { SupplierApi } from "@/api/supplier"
import { useMutation, useQuery, useQueryClient } from "@tanstack/vue-query"

const useSuppliersQuery = () => {
    return useQuery({
        queryKey: ['suppliers'],
        queryFn: () => SupplierApi.getSuppliers()
    })
}

const useCreateSupplierMutation = () => {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: (payload) => SupplierApi.addSupplier(payload),
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ['suppliers']
            })
        }
    })
}

const useUpdateSupplierMutation = () => {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: ({ id, payload }) => SupplierApi.updateSupplier(id, payload),
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({
                queryKey: ['suppliers']
            })
            queryClient.invalidateQueries({
                queryKey: ['supplier', variables.id]
            })
        }

    })
}

const useDeleteSupplierMutation = () => {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: (id) => SupplierApi.deleteSupplier(id),
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ['suppliers']
            })
        }
    })
}

export {
    useSuppliersQuery,
    useCreateSupplierMutation,
    useUpdateSupplierMutation,
    useDeleteSupplierMutation
}