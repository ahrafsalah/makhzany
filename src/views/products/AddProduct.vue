<script setup>
import { ref } from 'vue'
import { toast } from 'vue-sonner'
import ProductForm from '@/components/ProductForm.vue'
import { useCreateProductMutation } from '@/composables/useProducts.js'

const { mutate: createProductMutation, isPending: isCreating } = useCreateProductMutation()
const isSuccessed = ref(false)

const handleCreateProduct = (productData) => {
    // عشان الـ watch يحس بالتغيير في كل مرة نجاح
    isSuccessed.value = false

    createProductMutation(productData, {
        onSuccess: () => {
            isSuccessed.value = true
            toast.success('تم إضافة المنتج بنجاح')
        },
        onError: (error) => {
            toast.error(error.message || 'حدث خطأ أثناء إضافة المنتج')
        }
    })
}
</script>

<template>
    <ProductForm mode="create" :is-successed="isSuccessed" :is-submitting="isCreating"
        @submit="handleCreateProduct" />
</template>