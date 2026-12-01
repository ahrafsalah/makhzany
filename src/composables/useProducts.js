import { productsApi } from "../api/productsApi";
import { useMutation, useQuery, useQueryClient } from "@tanstack/vue-query";
import { computed, toValue } from "vue";


export const useProductsQuery = (filtersRef = null) => {
    const params = computed(() => ({
        ...toValue(filtersRef)
    }))

    return useQuery({
        queryKey: computed(() => ["products", params.value]),
        queryFn: () => productsApi.getAll(params.value)
    })
}

export const useProductQuery = (id) => {
    const productId = computed(() => toValue(id))

    return useQuery({
        queryKey: computed(() => ["product", productId.value]),
        queryFn: () => productsApi.getById(productId.value),
        enabled: computed(() => !!productId.value)
    })
}
export const useCreateProductMutation = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (payload) => productsApi.createProduct(payload),

        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ["products"]
            })
        }
    })
}


export const useUpdateProductMutation = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: ({ id, payload }) =>
            productsApi.updateProduct(id, payload),

        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({
                queryKey: ["products"]
            })

            queryClient.invalidateQueries({
                queryKey: ["product", variables.id]
            })
        }
    })
}


export const useDeleteProductMutation = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (id) => productsApi.deleteProduct(id),

        onSuccess: (_, id) => {
            queryClient.invalidateQueries({
                queryKey: ["products"]
            })

            queryClient.removeQueries({
                queryKey: ["product", id]
            })
        }
    })
}