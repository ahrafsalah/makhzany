<script setup>
import { useCategoryQuery, useCreateCategoryMutation, useDeleteCategoryMutation, useUpdateCategoryMutation } from '@/composables/useCategory';
import { useCreateSupplierMutation, useDeleteSupplierMutation, useSuppliersQuery, useUpdateSupplierMutation } from '@/composables/useSuplier';

import { useModal } from '@/composables/useModal';
import { computed, onBeforeUnmount, onMounted, reactive, watch } from 'vue';
import { ref } from 'vue';
import BaseModal from '@/components/BaseModal.vue';
import { toast } from 'vue-sonner';
import { generalSettingsStore } from '@/stores/store';
import { storeToRefs } from 'pinia'


const { data: categories } = useCategoryQuery()
const { mutate: addCategoryMutation } = useCreateCategoryMutation()
const { mutate: saveCategory } = useUpdateCategoryMutation()
const { mutate: deleteCategoryMutation } = useDeleteCategoryMutation()

const { data: suppliers } = useSuppliersQuery()
const { mutate: addSupplierMutation } = useCreateSupplierMutation()
const { mutate: saveSupplier } = useUpdateSupplierMutation()
const { mutate: deleteSupplierMutation } = useDeleteSupplierMutation()
const settingStore = generalSettingsStore()
const { isOpen, openModal, closeModal } = useModal()

const selectedCategory = ref(null)
const categoryName = ref('')

const supplierName = ref('')
const selectedSupplier = ref(null)


  onBeforeUnmount(() => {
    clearTimeout(debounceTimer)
  })


  const {
    warehouseName,
    currency,
    defaultMinStock
} = storeToRefs(settingStore)

const gs = reactive({
    warehouseName: '',
    currency: '',
    defaultMinStock: 0
})

watch(
    [warehouseName, currency, defaultMinStock],
    ([name, curr, minStock]) => {
        gs.warehouseName = name
        gs.currency = curr
        gs.defaultMinStock = minStock
    },
    { immediate: true }
)

const editCategory = reactive({
    key: '',
    old: '',
    val: ''
})

const editSupplier = reactive({
    key: '',
    old: '',
    val: ''
})

const modalTitle = computed(() => {
    if (selectedCategory.value) {
        return `حذف الفئة  `
    } else if (selectedSupplier.value) {
        return `حذف المورد`
    }
    return ''
})
const saveGeneral = () => {
    settingStore.updateSettings(gs)
}

// =============== Category functions ===============
const addCategory = (category) => {
    addCategoryMutation({ name: categoryName.value }, {
        onSuccess: () => {
            toast.success('تم إضافة الفئة بنجاح')
            categoryName.value = ''
        },
        onError: (error) => {
            toast.error(error.message || 'فشل إضافة الفئة')
        }
    })
}
const updateCategory = (category) => {
    if (!editCategory.val || editCategory.val === editCategory.old) {
        editCategory.key = ''
        return
    }
    saveCategory({ id: category._id, payload: { name: editCategory.val } }, {
        onSuccess: () => {
            toast.success('تم تعديل الفئة بنجاح')
            editCategory.key = ''
        },
        onError: (error) => {
            toast.error(error.message || 'فشل تعديل الفئة')
        }
    })
}
const openDeleteCategoryModal = (category) => {
    selectedCategory.value = category
    openModal()
}
const deleteCategory = () => {
    if (selectedCategory.value.numOfProducts > 0) {
        toast.error('لا يمكن حذف الفئة لأنها مستخدمة في أصناف')
        return
    }
    console.log('Deleting category:', selectedCategory.value._id)
    deleteCategoryMutation( selectedCategory.value._id , {
        onSuccess: () => {
            toast.success('تم حذف الفئة بنجاح')
            closeModal()
            selectedCategory.value = null
        },
        onError: (error) => {
            toast.error(error.message || 'فشل حذف الفئة')
        }
    })
}
// =============== Supplier functions ===============
const addSupplier = () => {
    addSupplierMutation({ name: supplierName.value }, {
        onSuccess: () => {
            toast.success('تم إضافة المورد بنجاح')
            supplierName.value = ''
        },
        onError: (error) => {
            toast.error(error.message || 'فشل إضافة المورد')
        }
    })
}

const updateSupplier = (supplier) => {
    if (!editSupplier.val || editSupplier.val === editSupplier.old) {
        editSupplier.key = ''
        return
    }
    saveSupplier({ id: supplier._id, payload: { name: editSupplier.val } }, {
        onSuccess: () => {
            toast.success('تم تعديل المورد بنجاح')
            editSupplier.key = ''
        },
        onError: (error) => {
            toast.error(error.message || 'فشل تعديل المورد')
        }
    })
}

const openDeleteSupplierModal = (supplier) => {
    selectedSupplier.value = supplier
    openModal()
}

const deleteSupplier = () => {
    if (selectedSupplier.value.numOfProducts > 0) {
        toast.error('لا يمكن حذف المورد لأنه مستخدم في أصناف')
        return
    }
    console.log('Deleting supplier:', selectedSupplier.value._id)
    deleteSupplierMutation(selectedSupplier.value._id, {
        onSuccess: () => {
            toast.success('تم حذف المورد بنجاح')
            closeModal()
            selectedSupplier.value = null
        },
        onError: (error) => {
            toast.error(error.message || 'فشل حذف المورد')
        }
    })
}

</script>
<template>
    <div class="flex flex-col gap-4.5">
        <section class="bg-(--surface) border-(--line) rounded-2xl p-4 shadow-(--shadow)">
            <header class="mb-2.5 flex items-center gap-2.5 flex-wrap">
                <h2>بيانات المتجر</h2>
            </header>
            <div class="grid grid-cols-2 gap-3">
                <label class="flex flex-col gap-1 "><span class="text-[.82em] text-(--muted) font-medium">اسم المخزن / المتجر</span><input type="text"
                        v-model="gs.warehouseName"></label>
                <label class="flex flex-col gap-1 "><span class="text-[.82em] text-(--muted) font-medium">رمز العملة</span><input type="text" v-model="gs.currency"></label>
                <label class="flex flex-col gap-1 "><span class="text-[.82em] text-(--muted) font-medium">الحد الأدنى الافتراضي للصنف الجديد</span><input type="number" min="0"
                        step="any" v-model.number="gs.defaultMinStock"></label>
                <div class="flex flex-col gap-1 "><span>&nbsp;</span><button class="btn primary" @click="saveGeneral">حفظ</button>
                </div>
            </div>
        </section>
        <div class="grid grid-cols-2 gap-4">
            <section class="bg-(--surface) border-(--line) rounded-2xl p-4 shadow-(--shadow)">
                <header class="mb-2.5 flex items-center gap-2.5 flex-wrap">
                    <h2>الفئات</h2>
                </header>
                <form class="flex gap-2 items-center flex-wrap" @submit.prevent="addCategory(category)">
                    <input class=" basis-56  grow shrink" type="text" v-model="categoryName" placeholder="اسم فئة جديدة">
                    <button class="btn primary" type="submit">إضافة</button>
                </form>
                <div class="flex flex-col gap-2 mb-2">
                    <div class="flex items-center py-2.5 gap-2.5 border-b border-[--line]" v-for="category in categories" :key="category._id">
                        <template v-if="editCategory.key === category._id && editCategory.old === category.name">
                            <input class=" basis-56  grow shrink" type="text" v-model="editCategory.val"
                                @keydown.enter.prevent="updateCategory(category)">
                            <button class="btn py-1 px-2 primary" @click="updateCategory(category)">حفظ</button>
                            <button class="btn py-1 px-2" @click="editCategory.key = ''">إلغاء</button>
                        </template>
                        <template v-else>
                            <div class="flex-1"><b class="block font-bold ">{{ category.name }}</b><span class="text-(--muted) text-[.85em]">{{ category.numOfProducts }}
                                    صنف</span></div>
                            <button class="btn py-1 px-2"
                                @click="editCategory.key = category._id; editCategory.old = category.name; editCategory.val = category.name">تعديل
                                الاسم</button>
                            <button class="btn py-1 px-2 danger" :disabled="category.numOfProducts > 0"
                                :title="category.numOfProducts > 0 ? 'مستخدمة في أصناف' : ''"
                                @click="openDeleteCategoryModal(category)">حذف</button>
                        </template>
                    </div>
                    <!-- <div v-if="!categories.value.length" class="sub">لا توجد فئات.</div> -->
                </div>
            </section>

            <section class="bg-(--surface) border-(--line) rounded-2xl p-4 shadow-(--shadow)">
                <header class="mb-2.5 flex items-center gap-2.5 flex-wrap">
                    <h2>الموردون</h2>
                </header>
                <form class="flex gap-2 items-center flex-wrap" @submit.prevent="addSupplier(supplierName)">
                    <input class=" basis-56  grow shrink" type="text" v-model="supplierName" placeholder="اسم مورد جديد">
                    <button class="btn primary" type="submit">إضافة</button>
                </form>
                <div class="flex flex-col gap-2 mb-2">
                    <div class="flex items-center py-2.5 gap-2.5 border-b border-[--line]" v-for="supplier in suppliers" :key="supplier._id">
                        <template v-if="editSupplier.key === supplier._id && editSupplier.old === supplier.name">
                            <input class=" basis-56  grow shrink" type="text" v-model="editSupplier.val"
                                @keydown.enter.prevent="updateSupplier(supplier)">
                            <button class="btn py-1 px-2 primary" @click="updateSupplier(supplier)">حفظ</button>
                            <button class="btn py-1 px-2" @click="editSupplier.key = ''">إلغاء</button>
                        </template>
                        <template v-else>
                            <div class="flex-1"><b class="block font-bold ">{{ supplier.name }}</b><span class="text-(--muted) text-[.85em]">{{ supplier.numOfProducts }}
                                    صنف</span></div>
                            <button class="btn py-1 px-2"
                                @click="editSupplier.key = supplier._id; editSupplier.old = supplier.name; editSupplier.val = supplier.name">تعديل
                                الاسم</button>
                            <button class="btn py-1 px-2 danger" :disabled="supplier.numOfProducts > 0"
                                :title="supplier.numOfProducts > 0 ? 'مستخدمة في أصناف' : ''"
                                @click="openDeleteSupplierModal(supplier)">حذف</button>
                        </template>
                    </div>
                    <!-- <div v-if="!suppliers.value.length" class="sub">لا توجد موردون.</div> -->
                </div>
            </section>
        </div>
        

        <BaseModal v-model="isOpen" :title="modalTitle" @close="closeModal">


            <div>
                <h3 class="mb-4 text-sm font-bold">
                    سيتم حذف
                    "{{ selectedCategory?.name || selectedSupplier?.name }}"
                    نهائيًا .
                </h3>

                <p>
                    سجل الحركات القديمة سيظل محفوظًا.
                </p>
                <div class="flex justify-end gap-3 mt-4">

                    <button class="btn text-(--bad) border-(--bad)"
                        @click="selectedCategory ? deleteCategory(selectedCategory) : deleteSupplier(selectedSupplier)">
                        حذف
                    </button>
                    <button class="btn" @click="closeModal">
                        إلغاء
                    </button>

                </div>
            </div>
        </BaseModal>
    </div>
</template>