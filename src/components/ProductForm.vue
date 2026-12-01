<script setup>
import { reactive, watch } from 'vue'
import { validateForm } from '@/utils/validateProdctForm.js'
import { useCategoryQuery } from '@/composables/useCategory.js'
import { useRouter } from 'vue-router';
import {  toLocalInput } from '@/utils/helper';
import { generalSettingsStore } from '@/stores/store';
import { storeToRefs } from 'pinia';
import { useSuppliersQuery } from '@/composables/useSuplier';


const props = defineProps({
    initialValues: {
        type: Object,
        default: () => ({})
    },

    mode: {
        type: String,
        default: 'create',
        validator: (value) => ['create', 'edit'].includes(value)
    },

    isSuccessed: {
        type: Boolean,
        default: false
    },
    isSubmitting: {
        type: Boolean,
        default: false
    }
})
const {data: suppliers} =  useSuppliersQuery()

const emit = defineEmits(['submit'])

const router = useRouter()

const settingStore = generalSettingsStore()
  const {

    defaultMinStock
} = storeToRefs(settingStore)

const defaultValues = {
    name: '',
    sku: '',
    barcode: '',
    category: '',
    unit: '',
    costPrice: 0,
    sellPrice: 0,
    quantity: 0,
    minStock: defaultMinStock.value,
    supplier: '',
    location: '',
    expiry: '',
    notes: '',
    numOfShelf: 0,
}

let formValues = reactive({ ...defaultValues })


const errors = reactive({
    default: '',
    name: '',
    sku: '',
    barcode: '',
    category: '',
    unit: '',
    costPrice: '',
    sellPrice: '',
    quantity: '',
    numOfShelf: 0,
    minStock: '',
    supplier: '',
    location: '',
    expiry: '',
    notes: ''
})


const resetForm = () => {
    Object.assign(formValues, defaultValues)
    clearErrors()
}

const { data: categories } = useCategoryQuery()
// Clear all validation errors
const clearErrors = () => {
    Object.keys(errors).forEach((key) => {
        errors[key] = ''
    })
}


watch(
    () => [props.initialValues, props.mode, props.initialValues._id],
    ([newValues]) => {
        Object.assign(formValues, defaultValues, {
            ...newValues,
            expiry: newValues?.expiry ? toLocalInput(newValues.expiry) : ''
        })
        clearErrors()
    },
    { immediate: true }
)
watch(
    () => props.isSuccessed,
    (success) => {
        if (success) {
            resetForm()
        }
    }
)

// Submit
const handleSubmit = () => {
    if (props.isSubmitting) return

    const isValid = validateForm({ formValues, errors, clearErrors })
    if (!isValid) {
        console.log('أخطاء الـ validation:', JSON.stringify(errors))
        return
    }

    const payload = {
        ...formValues,
        numOfShelf:
            formValues.location === 'رف' &&
                formValues.numOfShelf !== '' &&
                formValues.numOfShelf != null
                ? Number(formValues.numOfShelf)
                : null,
        expiry: formValues.expiry
            ? new Date(formValues.expiry).toISOString()
            : null
    }

    if (props.mode === 'edit') delete payload.quantity
    delete payload._id
    delete payload.createdAt
    delete payload.updatedAt
    delete payload.__v
    console.log('المرسل:', JSON.stringify(payload))
    emit('submit', payload)
}
// Format numbers
const fmt = (value) => {
    return new Intl.NumberFormat('ar-EG').format(value)
}

// Autofocus directive
const vFocus = {
    mounted(el) {
        el.focus()
    }
}
</script>

<template>
    <div class="flex flex-col gap-4.5">

        <h1 v-if="mode === 'create'">إضافة صنف جديد</h1>
        <h1 v-else>تعديل الصنف</h1>

        <form class="modal" role="dialog" aria-modal="true" aria-label="بيانات الصنف" @submit.prevent="handleSubmit">
            <div class="grid grid-cols-2 gap-3">

                <!-- Name -->
                <label class="col-span-2 flex flex-col gap-1">
                    <span>اسم الصنف *</span>
                    <input v-focus type="text" v-model.trim="formValues.name" required />
                    <span v-if="errors.name" class="text-red-500 text-sm">
                        {{ errors.name }}
                    </span>
                </label>

                <!-- SKU -->
                <label class="flex flex-col gap-1">
                    <span>الكود (SKU) يولد تلقائيًا لو تُرك فارغاً</span>
                    <input type="text" v-model.trim="formValues.sku" class="mono" />
                    <span v-if="errors.sku" class="text-red-500 text-sm">
                        {{ errors.sku }}
                    </span>
                </label>

                <!-- Barcode -->
                <!-- Barcode -->
                <label class="flex flex-col gap-1">
                    <span>الباركود</span>

                    <input type="text" v-model.trim="formValues.barcode" class="mono" inputmode="numeric"
                        autocomplete="off" @keydown.enter.prevent />

                    <small class="text-gray-500">
                        اتركه فارغًا ليتم توليده تلقائيًا عند الحفظ،
                        أو امسحه باستخدام Barcode Scanner.
                    </small>

                    <span v-if="errors.barcode" class="text-red-500 text-sm">
                        {{ errors.barcode }}
                    </span>
                </label>

                <!-- Category -->
                <label class="flex flex-col gap-1">
                    <span>الفئة *</span>
                    <select v-model.trim="formValues.category" list="dl-cats" required>
                        <option value="" disabled>اختر الفئة</option>
                        <option v-for="cat in categories" :key="cat._id" :value="cat.name">
                            {{ cat.name }}
                        </option>
                    </select>
                    <span v-if="errors.category" class="text-red-500 text-sm">
                        {{ errors.category }}
                    </span>
                </label>

                <!-- Unit -->
                <label class="flex flex-col gap-1">
                    <span>وحدة القياس *</span>
                    <select v-model.trim="formValues.unit" list="dl-units" required>
                        <option value="" disabled>اختر وحدة القياس</option>
                        <option value="قطعة">قطعة</option>
                        <option value="كجم">كجم</option>
                        <option value="لتر">لتر</option>
                    </select>
                    <span v-if="errors.unit" class="text-red-500 text-sm">
                        {{ errors.unit }}
                    </span>
                </label>

                <!-- Cost -->
                <label class="flex flex-col gap-1">
                    <span>سعر الشراء</span>
                    <input type="number" min="0" step="any" v-model.number="formValues.costPrice" />
                    <span v-if="errors.costPrice" class="text-red-500 text-sm">
                        {{ errors.costPrice }}
                    </span>
                </label>

                <!-- Price -->
                <label class="flex flex-col gap-1">
                    <span>سعر البيع</span>
                    <input type="number" min="0" step="any" v-model.number="formValues.sellPrice" />
                    <span v-if="errors.sellPrice" class="text-red-500 text-sm">
                        {{ errors.sellPrice }}
                    </span>
                </label>

                <!-- Quantity -->
                <label v-if="mode === 'create'" class="flex flex-col gap-1">
                    <span>الكمية الحالية (رصيد افتتاحي)</span>
                    <input type="number" min="0" step="any" v-model.number="formValues.quantity" />
                    <span v-if="errors.quantity" class="text-red-500 text-sm">
                        {{ errors.quantity }}
                    </span>
                </label>

                <div v-else class="flex flex-col gap-1">
                    <span>الكمية الحالية</span>
                    <div class=" flex items-center gap-2">
                        <b class="num">{{ fmt(formValues.quantity) }}</b>
                        <small>تتغير بالدخول والخروج والجرد فقط</small>
                    </div>
                </div>

                <!-- Minimum -->
                <label class="flex flex-col gap-1">
                    <span>الحد الأدنى للتنبيه</span>
                    <input type="number" min="0" step="any" v-model.number="formValues.minStock" />
                    <span v-if="errors.minStock" class="text-red-500 text-sm">
                        {{ errors.minStock }}
                    </span>
                </label>

                <!-- Supplier -->
                <label class="flex flex-col gap-1">
                    <span>المورد</span>
                    <select v-model.trim="formValues.supplier" list="dl-sup">
                        <option value="" disabled>اختر المورد</option>
                        <option v-for="supplier in suppliers || []" :key="supplier._id" :value="supplier.name">
                            {{ supplier.name }}
                        </option>
                    </select>
                    <span v-if="errors.supplier" class="text-red-500 text-sm">
                        {{ errors.supplier }}
                    </span>
                </label>

                <!-- Location -->
                <label class="flex flex-col gap-1">
                    <span>مكان التخزين (رف / مخزن)</span>
                    <select v-model.trim="formValues.location" list="dl-loc">
                        <option value="" disabled>اختر مكان التخزين</option>
                        <option value="رف"> رف</option>

                        <option value="المخزن">المخزن</option>
                    </select>
                    <label class="flex flex-col gap-1" v-if="formValues.location === 'رف'"> <span> رقم الرف</span>
                        <input v-model.number="formValues.numOfShelf" type="number" min="1" step="1" />
                    </label>

                    <span v-if="errors.location" class="text-red-500 text-sm">
                        {{ errors.location }}
                    </span>
                </label>

                <!-- Expiry -->
                <label class="flex flex-col gap-1">
                    <span>تاريخ الانتهاء (اختياري)</span>
                    <input v-model="formValues.expiry" type="datetime-local" dir="ltr" lang="en-US" class="mono" />
                    <span v-if="errors.expiry" class="text-red-500 text-sm">
                        {{ errors.expiry }}
                    </span>
                </label>

                <!-- Notes -->
                <label class="col-span-2 flex flex-col gap-1">
                    <span>ملاحظات</span>
                    <textarea v-model.trim="formValues.notes" maxlength="500"></textarea>
                    <span v-if="errors.notes" class="text-red-500 text-sm">
                        {{ errors.notes }}
                    </span>
                </label>

            </div>

            <div class="err" v-if="errors.default">
                {{ errors.default }}
            </div>

            <footer class="mt-4 flex items-center gap-4">
                <button type="submit" :disabled="isSubmitting"
                    class="btn bg-(--accent) text-(--accent-ink) border-transparent">
                    {{ isSubmitting ? 'جاري الحفظ...' : 'حفظ' }}
                </button>
                <button type="button" class="btn border-(--bad) text-(--bad)"
                    @click="router.push('/products')">إلغاء</button>
            </footer>
        </form>
    </div>
</template>
