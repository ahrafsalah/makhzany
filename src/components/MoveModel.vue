<script setup>
import { computed, reactive, watch } from 'vue'
import BaseModal from './BaseModal.vue'
import { useProductsQuery } from '@/composables/useProducts.js'
import { fmt, fmtQty, r3, toLocalInput } from '@/utils/helper'
import { AnOutlinedClose } from '@kalimahapps/vue-icons';

const isOpen = defineModel({ type: Boolean, default: false })
const mode = defineModel('mode', { type: String, default: 'out' })

const props = defineProps({
    initialValues: {
        type: Object,
        default: () => ({})
    }
})

const filters = reactive({
    search: '',
    category: '',
    lowStock: ''
})

const { data: productsData } = useProductsQuery(filters)

const createDefaultValues = () => ({
    reason: '',
    date: toLocalInput(Date.now()),
    invoiceNumber: '',
    party: '',
    lines: [],
    note: ''
})

const getPrice = (line) => (mode.value === 'in' ? line.costPrice : line.sellPrice)

const toLine = (product) => {
    const line = {
        id: product._id,
        name: product.name,
        available: Number(product.quantity),
        quantity: mode.value === 'adjust' ? Number(product.quantity) : 1,
        unit: product.unit,
        costPrice: product.costPrice,
        sellPrice: product.sellPrice,
    }

    line.price = getPrice(line)
    return line
}


const addLine = (product) => {
    const existing = form.lines.find((line) => line.id === product._id)

    if (!existing) {
        form.lines.push(toLine(product))
    } else if (mode.value !== 'adjust') {
        existing.quantity = r3(Number(existing.quantity || 0) + 1)
    }

    filters.search = ''
}

const removeLine = (index) => form.lines.splice(index, 1)




const form = reactive(createDefaultValues())


watch(isOpen, (open) => {
    if (!open) return
    filters.search = ''
    Object.assign(form, createDefaultValues(), {
        ...props.initialValues,

        lines: (props.initialValues.products || []).map(toLine)
    })

}, { immediate: true })

const suggestions = computed(() => {
    if (!filters.search.trim()) return []

    return productsData.value || []
})

const modes = [
    { value: 'in', label: 'دخول' },
    { value: 'out', label: 'خروج' },
    { value: 'adjust', label: 'جرد' }
]

const descriptions = {
    in: 'دخول: شراء أو مرتجع. تُضاف الكميات للمخزون ويتحدث سعر الشراء بآخر سعر تدخله.',
    out: 'خروج: بيع أو استهلاك أو تالف. تُخصم الكميات من المخزون تلقائيًا ولا يُسمح بالخروج بأكثر من المتاح.',
    adjust: 'جرد: اكتب الكمية الفعلية الموجودة على الرف، وسيعدل النظام الرصيد ويسجل الفرق.'
}
const reasons = {
    in: ['شراء من مورد', 'مرتجع من عميل', 'رصيد افتتاحي', 'إنتاج / تصنيع', 'أخرى'],
    out: ['بيع', 'استهلاك', 'تالف', 'أخرى'],
    adjust: ['جرد']
}


const title = computed(() => modes.find((m) => m.value === mode.value)?.label)


const total = computed(() =>
    r3(form.lines.reduce(
        (sum, line) => sum + Number(line.quantity || 0) * Number(line.price || 0),
        0
    ))
)

const exceedsStock = (line) =>
    mode.value === 'out' && Number(line.quantity) > line.available


</script>

<template>
    <BaseModal v-model="isOpen" :title="title" @close="isOpen = false" class="max-w-3xl!">
        <header>
            <div class=" inline-flex border border-(--line) rounded-[10px] overflow-hidden ">
                <button v-for="m in modes" :key="m.value" type="button" class=" py-2 px-3.5 border-l border-(--line)  font-medium"
                    :class="{ 'bg-(--accent) text-(--accent-ink)': mode === m.value }" @click="mode = m.value">
                    {{ m.label }}
                </button>
            </div>

            <p class="my-3 text-xs">{{ descriptions[mode] }}</p>
        </header>

        <form @submit.prevent>
            <div class="grid grid-cols-2 gap-4 m-4">
                <label class="flex flex-col gap-1">
                    <span>السبب</span>
                    <select v-model.trim="form.reason" list="dl-cats" required>
                        <option v-for="reason in reasons[mode]" key="reason" value="reason">{{ reason }}</option>

                    </select>
                </label>
                <label class="flex flex-col gap-1">
                    <span>التاريخ والوقت</span>
                    <input v-model="form.date" type="datetime-local" dir="ltr" lang="en-US" class="mono" required />
                </label>
                <label class="flex flex-col gap-1">
                    <span>رقم الفاتورة / المرجع (اختياري)
                    </span>
                    <input type="text" v-model.trim="form.invoiceNumber" class="mono" />
                </label>
                <label class="flex flex-col gap-1">
                    <span>المورد (اختياري)</span>

                    <input type="text" v-model.trim="form.party" class="mono" />
                </label>
            </div>
        </form>

        <div>
            <label class="flex flex-col gap-1">
                <span>أضف صنفًا: اكتب الاسم أو الكود أو امسح الباركود ثم Enter</span>

                <input type="text" v-model.trim="filters.search" class="mono" />
            </label>
            <div v-if="filters.search && productsData?.length"
                class="flex flex-col  justify-start items-start mt-4 border rounded-lg ">
                <button v-for="product in productsData" :key="product._id" type="button"
                    class="flex items-center justify-between w-full border-b py-2 px-3 align-start cursor-pointer hover:bg-(--surface2)  "
                    @click="addLine(product)">
                    <span class="flex items-center gap-1">
                        <b>{{ product.name }}</b>
                        <span class="mono sub">{{ product.sku }}</span>
                    </span>
                    <small>المتاح {{ fmtQty(product.quantity) }} {{ product.unit }}</small>
                </button>
            </div>
        </div>

        <div v-if="!form.lines.length" class="sub">لم تضف أصناف بعد. </div>
        <div v-else class="mt-4 flex flex-col gap-2">
            <div v-for="(line, index) in form.lines" :key="line.id">
                <div
                    class="grid grid-cols-[minmax(0,1.6fr)_96px_110px_110px_36px] gap-2 items-end py-2.5  border-b border-(--line)">

                    <div class=" font-bold">{{ line.name }} <div class="text-(--muted) text-[.85em]">المتاح{{ " " }}{{
                            line.available }} {{ line.unit }}</div>
                    </div>

                    <label class="flex flex-col gap-1 ">
                        <span> {{ mode === 'adjust' ? 'الفعلى' : "الكميه" }}</span>

                        <input type="number" v-model.trim="line.quantity" class="mono " min="0" max="line.quantity"
                            :class="{ 'border-red-500 text-red-600 focus:outline-red-500': exceedsStock(line) }" />
                    </label>
                    <label v-if="mode != 'adjust'" class="flex flex-col gap-1">
                        <span>{{ mode === 'in' ? 'سعر الشراء' : 'سعر البيع' }}</span>

                        <input type="text" v-model.trim="line.price" class="mono" />
                    </label>

                    <div v-else class="flex flex-col gap-1 mr-2">
                        <span>الفرق</span>
                        <p class="mono pb-1.5 ">{{ line.quantity - line.available }}</p>
                    </div>

                    <div class="flex flex-col gap-1 ">
                        <span>الإجمالى </span>
                        <p v-if="mode != 'adjust'">{{ total }} ج.م</p>
                        <p v-else>{{ (line.quantity - line.available) * line.costPrice }}</p>
                    </div>


                    <button class="btn p-2 w-8.5 h-8.5">
                        <AnOutlinedClose />
                    </button>
                </div>
            </div>
        </div>
           <label class="flex flex-col gap-1 mt-2">
                    <span>ملاحظات</span>

                    <input type="text" v-model.trim="form.note" class="mono" />
                </label>

                <div v-if="mode !='adjust'" class="flex items-center justify-between my-3 font-bold">
                    <p >الإجمالى:{{" "}}{{ total }} ج.م</p>
                    <p class="text-(--muted)">الكميات {{ mode === 'in' ? 'ستُضاف للمخزون ' : 'ستُخصم من المخزون' }}</p>
                </div>

                <div class="flex items-center gap-3 mt-4">

                    <button class="btn primary" type="submit">{{ mode==='out' ? 'تسجيل الخروج وخصم الكمية' : (mode==='in' ? 'تسجيل الدخول وإضافة الكمية' : 'اعتماد الجرد') }}</button>
                    <button class="btn">إلغاء</button>
                </div>
    </BaseModal>
</template>