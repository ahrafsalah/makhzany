<script setup>
import { useRoute } from 'vue-router'
import { toast } from 'vue-sonner'
import ProductForm from '@/components/ProductForm.vue'
import {
    useProductQuery,
    useUpdateProductMutation
} from '@/composables/useProducts.js'

import { computed } from 'vue'

const route = useRoute()
const productId = computed(() => route.params.id)
const { data: product, isLoading, isError } = useProductQuery(productId)
const { mutate: updateProductMutation, isPending: isUpdating } = useUpdateProductMutation()

const handleUpdateProduct = (productData) => {
    updateProductMutation(
        {
            id: product.value._id,
            payload: productData
        },
        {
            onSuccess: () => {
                toast.success('تم تعديل المنتج بنجاح')
            },
            onError: (error) => {
                toast.error(error.message || 'حدث خطأ أثناء تعديل المنتج')
            }
        }
    )
}
</script>

<template>
    <div v-if="isLoading">
        جاري تحميل بيانات المنتج...
    </div>

    <div v-else-if="isError">
        حدث خطأ أثناء تحميل المنتج
    </div>

    <ProductForm v-else-if="product" mode="edit" :initial-values="product" :is-submitting="isUpdating"
        @submit="handleUpdateProduct" />
</template>