
import {
  useQuery,
  useQueryClient,
  useMutation
} from '@tanstack/vue-query'

import { categoryApi } from '../api/categoryApi'
import { computed, toValue } from 'vue'

// GET ALL CATEGORIES
const useCategoryQuery = (filtersRef) => {
  const params = computed(() => ({
    ...toValue(filtersRef)
  }))

  return useQuery({
    queryKey: computed(() => [
      'categories',
      params.value
    ]),
    queryFn: () =>
      categoryApi.getAllCategories(params.value)
  })
}

// GET CATEGORY BY ID
const useCategoryByIdQuery = (id) => {
  return useQuery({
    queryKey: computed(() => [
      'categories',
      toValue(id)
    ]),
    queryFn: () =>
      categoryApi.getCategoryById(toValue(id)),
    enabled: computed(() => !!toValue(id))
  })
}

// CREATE CATEGORY
const useCreateCategoryMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload) =>
      categoryApi.createCategory(payload),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['categories']
      })
    }
  })
}

// UPDATE CATEGORY
const useUpdateCategoryMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, payload }) =>
      categoryApi.updateCategory(id, payload),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['categories']
      })
    }
  })
}

// DELETE CATEGORY
const useDeleteCategoryMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id) =>
      categoryApi.deleteCategory(id),

    onSuccess: (_, id) => {
      queryClient.invalidateQueries({
        queryKey: ['categories']
      })

      queryClient.removeQueries({
        queryKey: ['categories', id]
      })
    }
  })
}

export {
  useCategoryQuery,
  useCategoryByIdQuery,
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
  useDeleteCategoryMutation
}
