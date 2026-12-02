<script setup>
import { useCategoryQuery, useCreateCategoryMutation, useDeleteCategoryMutation, useUpdateCategoryMutation } from '@/composables/useCategory';
import { useCreateSupplierMutation, useDeleteSupplierMutation, useSuppliersQuery, useUpdateSupplierMutation } from '@/composables/useSuplier';
import { useModal } from '@/composables/useModal';
import { computed, reactive, ref, watch } from 'vue';
import BaseModal from '@/components/BaseModal.vue';
import { toast } from 'vue-sonner';
import { generalSettingsStore } from '@/stores/store';
import { storeToRefs } from 'pinia'
import { useExportBackup, useExportCsv, useImportCsvData, useRestoreBackupData } from '@/composables/useData';

const { data: categories } = useCategoryQuery()
const { mutate: addCategoryMutation } = useCreateCategoryMutation()
const { mutate: saveCategory } = useUpdateCategoryMutation()
const { mutate: deleteCategoryMutation } = useDeleteCategoryMutation()

const { data: suppliers } = useSuppliersQuery()
const { mutate: addSupplierMutation } = useCreateSupplierMutation()
const { mutate: saveSupplier } = useUpdateSupplierMutation()
const { mutate: deleteSupplierMutation } = useDeleteSupplierMutation()

// التصدير بيتنفذ وقت الضغط بس (مش مع فتح الصفحة)
const { mutate: fetchBackup, isPending: backupLoading } = useExportBackup()
const { mutate: fetchCsv, isPending: csvLoading } = useExportCsv()
const { mutate: restoreBackup, isPending: restoring } = useRestoreBackupData()
const { mutate: importCsv, isPending: importing } = useImportCsvData()

const settingStore = generalSettingsStore()
const { isOpen, openModal, closeModal } = useModal()

const selectedCategory = ref(null)
const categoryName = ref('')
const supplierName = ref('')
const selectedSupplier = ref(null)

// لما المودال يتقفل بأي طريقة (X, إلغاء, ESC) نصفّر الاختيارات
watch(isOpen, (open) => {
    if (!open) {
        selectedCategory.value = null
        selectedSupplier.value = null
    }
})

// =============== General settings ===============
const { warehouseName, currency, defaultMinStock } = storeToRefs(settingStore)

const gs = reactive({
    warehouseName: '',
    currency: '',
    defaultMinStock: 0
})

// بنحدّث الحقل فقط لو المستخدم ما عدّلهوش، عشان ما نمسحش اللي بيكتبه
watch(
    [warehouseName, currency, defaultMinStock],
    (next, prev) => {
        const keys = ['warehouseName', 'currency', 'defaultMinStock']
        keys.forEach((k, i) => {
            if (!prev || gs[k] === prev[i]) gs[k] = next[i]
        })
    },
    { immediate: true }
)

const saveGeneral = async () => {
    const name = String(gs.warehouseName ?? '').trim()
    const curr = String(gs.currency ?? '').trim()
    const min = gs.defaultMinStock === '' || gs.defaultMinStock === null ? NaN : Number(gs.defaultMinStock)

    if (!name) return toast.error('اسم المخزن مطلوب')
    if (!curr) return toast.error('رمز العملة مطلوب')
    if (!Number.isFinite(min) || min < 0) return toast.error('الحد الأدنى لازم يكون رقم صفر أو أكبر')

    try {
        await settingStore.updateSettings({ warehouseName: name, currency: curr, defaultMinStock: min })
        toast.success('تم حفظ الإعدادات')
    } catch (error) {
        toast.error(error?.message || 'فشل حفظ الإعدادات')
    }
}

// =============== Category ===============
const editCategory = reactive({ key: '', old: '', val: '' })

const addCategory = () => {
    const name = categoryName.value.trim()
    if (name.length < 2 || name.length > 50) {
        toast.error('اسم الفئة لازم يكون من 2 إلى 50 حرف')
        return
    }
    addCategoryMutation({ name }, {
        onSuccess: () => {
            toast.success('تم إضافة الفئة بنجاح')
            categoryName.value = ''
        },
        onError: (error) => toast.error(error.message || 'فشل إضافة الفئة')
    })
}

const updateCategory = (category) => {
    const name = editCategory.val.trim()
    if (!name || name === editCategory.old) {
        editCategory.key = ''
        return
    }
    if (name.length < 2 || name.length > 50) {
        toast.error('اسم الفئة لازم يكون من 2 إلى 50 حرف')
        return
    }
    saveCategory({ id: category._id, payload: { name } }, {
        onSuccess: () => {
            toast.success('تم تعديل الفئة بنجاح')
            editCategory.key = ''
        },
        onError: (error) => toast.error(error.message || 'فشل تعديل الفئة')
    })
}

const startEditCategory = (category) => {
    editCategory.key = category._id
    editCategory.old = category.name
    editCategory.val = category.name
}

const openDeleteCategoryModal = (category) => {
    selectedSupplier.value = null
    selectedCategory.value = category
    openModal()
}

const deleteCategory = () => {
    const category = selectedCategory.value
    if (!category) return
    if (category.numOfProducts > 0) {
        toast.error('لا يمكن حذف الفئة لأنها مستخدمة في أصناف')
        return
    }
    deleteCategoryMutation(category._id, {
        onSuccess: () => {
            toast.success('تم حذف الفئة بنجاح')
            closeModal()
        },
        onError: (error) => toast.error(error.message || 'فشل حذف الفئة')
    })
}

// =============== Supplier ===============
const editSupplier = reactive({ key: '', old: '', val: '' })

const addSupplier = () => {
    const name = supplierName.value.trim()
    if (!name) {
        toast.error('اسم المورد مطلوب')
        return
    }
    addSupplierMutation({ name }, {
        onSuccess: () => {
            toast.success('تم إضافة المورد بنجاح')
            supplierName.value = ''
        },
        onError: (error) => toast.error(error.message || 'فشل إضافة المورد')
    })
}

const updateSupplier = (supplier) => {
    const name = editSupplier.val.trim()
    if (!name || name === editSupplier.old) {
        editSupplier.key = ''
        return
    }
    saveSupplier({ id: supplier._id, payload: { name } }, {
        onSuccess: () => {
            toast.success('تم تعديل المورد بنجاح')
            editSupplier.key = ''
        },
        onError: (error) => toast.error(error.message || 'فشل تعديل المورد')
    })
}

const startEditSupplier = (supplier) => {
    editSupplier.key = supplier._id
    editSupplier.old = supplier.name
    editSupplier.val = supplier.name
}

const openDeleteSupplierModal = (supplier) => {
    selectedCategory.value = null
    selectedSupplier.value = supplier
    openModal()
}

const deleteSupplier = () => {
    const supplier = selectedSupplier.value
    if (!supplier) return
    if (supplier.numOfProducts > 0) {
        toast.error('لا يمكن حذف المورد لأنه مستخدم في أصناف')
        return
    }
    deleteSupplierMutation(supplier._id, {
        onSuccess: () => {
            toast.success('تم حذف المورد بنجاح')
            closeModal()
        },
        onError: (error) => toast.error(error.message || 'فشل حذف المورد')
    })
}

const confirmDelete = () => (selectedCategory.value ? deleteCategory() : deleteSupplier())

// =============== Backup / CSV ===============
const downloadFile = (content, filename, type) => {
    const blob = new Blob([content], { type })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.click()
    URL.revokeObjectURL(url)
}

const today = () => new Date().toISOString().slice(0, 10)

const exportBackup = () => {
    fetchBackup(undefined, {
        onSuccess: (data) => {
            if (!data) return toast.error('لا توجد بيانات للنسخ الاحتياطي')
            downloadFile(JSON.stringify(data, null, 2), `backup-${today()}.json`, 'application/json')
        },
        onError: (error) => toast.error(error.message || 'فشل تنزيل النسخة الاحتياطية')
    })
}

const exportItems = () => {
    fetchCsv(undefined, {
        onSuccess: (csv) => {
            if (!csv) return toast.error('لا توجد بيانات لتصدير الأصناف')
            // BOM عشان Excel يفتح العربي صح
            const text = csv.startsWith('\uFEFF') ? csv : '\uFEFF' + csv
            downloadFile(text, `items-${today()}.csv`, 'text/csv;charset=utf-8')
        },
        onError: (error) => toast.error(error.message || 'فشل تصدير الأصناف')
    })
}

const pickBackup = (event) => {
    const input = event.target
    const file = input.files[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (e) => {
        let data
        try {
            data = JSON.parse(e.target.result)
        } catch {
            toast.error('ملف النسخة الاحتياطية غير صالح')
            return
        }
        if (data?.version !== 1) {
            toast.error('ملف النسخة الاحتياطية غير صالح')
            return
        }
        // عملية مدمرة: لازم تأكيد
        if (!window.confirm('الاستعادة هتستبدل كل البيانات الحالية (الأصناف والحركات والإعدادات). متأكد؟')) return

        restoreBackup(data, {
            onSuccess: () => {
                toast.success('تم استعادة النسخة الاحتياطية بنجاح')
                // الإعدادات في Pinia محتاجة تتحمل من جديد
                setTimeout(() => window.location.reload(), 1000)
            },
            onError: (error) => toast.error(error.message || 'فشل استعادة النسخة الاحتياطية')
        })
    }
    reader.onerror = () => toast.error('تعذر قراءة الملف')
    reader.readAsText(file, 'UTF-8')
    input.value = '' // يسمح باختيار نفس الملف تاني
}

const pickCsv = (event) => {
    const input = event.target
    const file = input.files[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (e) => {
        importCsv(e.target.result, {
            onSuccess: (res) => {
                const errs = res?.errors ?? []
                if (res?.added > 0) toast.success(`تم استيراد ${res.added} صنف`)
                if (errs.length) {
                    toast.error(`فشل ${errs.length} سطر. أول خطأ (سطر ${errs[0].line}): ${errs[0].message}`)
                } else if (!res?.added) {
                    toast.error('لم يتم استيراد أي صنف')
                }
            },
            onError: (error) => toast.error(error.message || 'فشل استيراد الأصناف')
        })
    }
    reader.onerror = () => toast.error('تعذر قراءة الملف')
    reader.readAsText(file, 'UTF-8')
    input.value = ''
}

const modalTitle = computed(() => {
    if (selectedCategory.value) return 'حذف الفئة'
    if (selectedSupplier.value) return 'حذف المورد'
    return ''
})
</script>

<template>
    <div class="flex flex-col gap-4.5">
        <section class="bg-(--surface) border border-(--line) rounded-2xl p-4 shadow-(--shadow)">
            <header class="mb-2.5 flex items-center gap-2.5 flex-wrap">
                <h2>بيانات المتجر</h2>
            </header>
            <div class="grid grid-cols-2 gap-3">
                <label class="flex flex-col gap-1"><span class="text-[.82em] text-(--muted) font-medium">اسم المخزن /
                        المتجر</span><input type="text" v-model="gs.warehouseName"></label>
                <label class="flex flex-col gap-1"><span class="text-[.82em] text-(--muted) font-medium">رمز
                        العملة</span><input type="text" v-model="gs.currency"></label>
                <label class="flex flex-col gap-1"><span class="text-[.82em] text-(--muted) font-medium">الحد الأدنى
                        الافتراضي للصنف الجديد</span><input type="number" min="0" step="any"
                        v-model.number="gs.defaultMinStock"></label>
                <div class="flex flex-col gap-1"><span>&nbsp;</span><button class="btn primary"
                        @click="saveGeneral">حفظ</button>
                </div>
            </div>
        </section>

        <div class="grid grid-cols-2 gap-4">
            <section class="bg-(--surface) border border-(--line) rounded-2xl p-4 shadow-(--shadow)">
                <header class="mb-2.5 flex items-center gap-2.5 flex-wrap">
                    <h2>الفئات</h2>
                </header>
                <form class="flex gap-2 items-center flex-wrap" @submit.prevent="addCategory()">
                    <input class="basis-56 grow shrink" type="text" v-model="categoryName"
                        placeholder="اسم فئة جديدة">
                    <button class="btn primary" type="submit">إضافة</button>
                </form>
                <div class="flex flex-col gap-2 mb-2">
                    <div class="flex items-center py-2.5 gap-2.5 border-b border-(--line)"
                        v-for="category in categories" :key="category._id">
                        <template v-if="editCategory.key === category._id && editCategory.old === category.name">
                            <input class="basis-56 grow shrink" type="text" v-model="editCategory.val"
                                @keydown.enter.prevent="updateCategory(category)">
                            <button class="btn py-1 px-2 primary" @click="updateCategory(category)">حفظ</button>
                            <button class="btn py-1 px-2" @click="editCategory.key = ''">إلغاء</button>
                        </template>
                        <template v-else>
                            <div class="flex-1"><b class="block font-bold">{{ category.name }}</b><span
                                    class="text-(--muted) text-[.85em]">{{ category.numOfProducts }}
                                    صنف</span></div>
                            <button class="btn py-1 px-2" @click="startEditCategory(category)">تعديل الاسم</button>
                            <button class="btn py-1 px-2 danger" :disabled="category.numOfProducts > 0"
                                :title="category.numOfProducts > 0 ? 'مستخدمة في أصناف' : ''"
                                @click="openDeleteCategoryModal(category)">حذف</button>
                        </template>
                    </div>
                    <div v-if="!categories?.length" class="text-(--muted) text-[.85em] mt-4">لا توجد فئات.</div>
                </div>
            </section>

            <section class="bg-(--surface) border border-(--line) rounded-2xl p-4 shadow-(--shadow)">
                <header class="mb-2.5 flex items-center gap-2.5 flex-wrap">
                    <h2>الموردون</h2>
                </header>
                <form class="flex gap-2 items-center flex-wrap" @submit.prevent="addSupplier()">
                    <input class="basis-56 grow shrink" type="text" v-model="supplierName"
                        placeholder="اسم مورد جديد">
                    <button class="btn primary" type="submit">إضافة</button>
                </form>
                <div class="flex flex-col gap-2 mb-2">
                    <div class="flex items-center py-2.5 gap-2.5 border-b border-(--line)"
                        v-for="supplier in suppliers" :key="supplier._id">
                        <template v-if="editSupplier.key === supplier._id && editSupplier.old === supplier.name">
                            <input class="basis-56 grow shrink" type="text" v-model="editSupplier.val"
                                @keydown.enter.prevent="updateSupplier(supplier)">
                            <button class="btn py-1 px-2 primary" @click="updateSupplier(supplier)">حفظ</button>
                            <button class="btn py-1 px-2" @click="editSupplier.key = ''">إلغاء</button>
                        </template>
                        <template v-else>
                            <div class="flex-1"><b class="block font-bold">{{ supplier.name }}</b><span
                                    class="text-(--muted) text-[.85em]">{{ supplier.numOfProducts }}
                                    صنف</span></div>
                            <button class="btn py-1 px-2" @click="startEditSupplier(supplier)">تعديل الاسم</button>
                            <button class="btn py-1 px-2 danger" :disabled="supplier.numOfProducts > 0"
                                :title="supplier.numOfProducts > 0 ? 'مستخدم في أصناف' : ''"
                                @click="openDeleteSupplierModal(supplier)">حذف</button>
                        </template>
                    </div>
                    <div v-if="!suppliers?.length" class="text-(--muted) text-[.85em] mt-4">لا يوجد موردون.</div>
                </div>
            </section>
        </div>

        <section class="bg-(--surface) border border-(--line) rounded-2xl p-4 shadow-(--shadow)">
                  <header class="mb-2.5 flex items-center gap-2.5 flex-wrap">

                <h2>النسخ الاحتياطي والاستيراد</h2>
            </header>
            <p class="text-(--muted) text-[.85em]" style="margin-top:0">النسخة الاحتياطية تحفظ الأصناف وكل الحركات والإعدادات في ملف واحد.</p>
            <div class="flex gap-2 items-center flex-wrap" >
                <button class="btn primary" :disabled="backupLoading" @click="exportBackup">تنزيل نسخة احتياطية
                    (JSON)</button>
                <button class="btn" :disabled="csvLoading" @click="exportItems">تصدير الأصناف CSV</button>
            </div>
            <div class="grid grid-cols-2 gap-4" style="margin-top:14px">
                <label class="flex flex-col gap-2">
                    <span>استعادة نسخة احتياطية (يستبدل كل البيانات الحالية)</span>
                    <input type="file" accept=".json,application/json" :disabled="restoring" @change="pickBackup">
                </label>
                <label class="flex flex-col gap-2">
                    <span>استيراد أصناف جديدة من CSV (الأعمدة: الاسم، الكود، الفئة، الوحدة، سعر الشراء，
                        سعر البيع، الكمية، الحد الأدنى)</span>
                    <input type="file" accept=".csv,text/csv" :disabled="importing" @change="pickCsv">
                </label>
            </div>
        </section>

        <BaseModal v-model="isOpen" :title="modalTitle" @close="closeModal">
            <div>
                <h3 class="mb-4 text-sm font-bold">
                    سيتم حذف "{{ selectedCategory?.name || selectedSupplier?.name }}" نهائيًا.
                </h3>
                <p>سجل الحركات القديمة سيظل محفوظًا.</p>
                <div class="flex justify-end gap-3 mt-4">
                    <button class="btn text-(--bad) border-(--bad)" @click="confirmDelete">حذف</button>
                    <button class="btn" @click="closeModal">إلغاء</button>
                </div>
            </div>
        </BaseModal>
    </div>
</template>
