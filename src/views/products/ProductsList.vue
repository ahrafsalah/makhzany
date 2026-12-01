<script setup>
import { onBeforeUnmount, reactive, ref, watch } from 'vue'
import { useProductsQuery, useDeleteProductMutation } from '@/composables/useProducts.js'
import { AkArrowDown, AkArrowUp, AnOutlinedDelete, ByEdit } from '@kalimahapps/vue-icons'
import BaseModal from '../../components/BaseModal.vue'
import { useModal } from '@/composables/useModal.js'
import { toast } from 'vue-sonner'
import { useCategoryQuery } from '@/composables/useCategory.js'
import { useProductsTable } from '@/components/useProductsTable.js'
import { useRouter } from 'vue-router'
import MoveModel from '@/components/MoveModel.vue'
import { storeToRefs } from 'pinia'
import { generalSettingsStore } from '@/stores/store.js'


const filters = reactive({
  search: '',
  category: '',
  lowStock: ''
})
const searchInput = ref('')
let debounceTimer


const router = useRouter()
const sortBy = ref('name')
const page = ref(1)
const itemsPerPage = ref(10)
const isMoveOpen = ref(false)
const moveMode = ref('out')
const moveValues = ref({})

const { data: products, isPending, isError, error } = useProductsQuery(filters)
const { mutate: deleteProductMutation, isPending: isDeleting } =
  useDeleteProductMutation()
const { isOpen, openModal, closeModal } = useModal()
const { sortedProducts } = useProductsTable(products, sortBy)
const { data: categories, isPending: isCategoriesPending } = useCategoryQuery()
const settingStore = generalSettingsStore()
  const {
    currency,
  
} = storeToRefs(settingStore)




const selectedProduct = ref(null)

const openDeletModal = (product) => {
  selectedProduct.value = product
  openModal()
}

const deleteProduct = () => {
  if (!selectedProduct.value || isDeleting.value) return

  deleteProductMutation(selectedProduct.value._id, {
    onSuccess: () => {
      toast.success('تم حذف الصنف بنجاح')
      closeModal()
      selectedProduct.value = null
    },
    onError: (error) => {
      toast.error(error.message || 'فشل حذف الصنف')
    }
  })
}

const openMoveModal = (mode, product) => {
  moveMode.value = mode
  moveValues.value = { products: [product] }
  isMoveOpen.value = true
}
// ==================== Search Debounce ====================

watch(searchInput, (value) => {
  clearTimeout(debounceTimer)

  debounceTimer = setTimeout(() => {
    filters.search = value.trim()
  }, 300)
})

onBeforeUnmount(() => {
  clearTimeout(debounceTimer)
})

// Reset pagination when filters or sorting change
watch(
  [
    () => filters.search,
    () => filters.category,
    () => filters.lowStock,
    sortBy
  ],
  () => {
    page.value = 1
  }
)
const handleCloseModal = () => {
  closeModal()
  selectedProduct.value = null
}

const headers = [
  { title: 'الصنف', key: 'name', align: 'start' },
  { title: 'الفئة', key: 'categoryName', align: 'start' },
  { title: 'الكمية', key: 'quantity', align: 'start' },
  { title: 'سعر الشراء', key: 'costPrice', align: 'center' },
  { title: 'سعر البيع', key: 'sellPrice', align: 'center' },
  { title: 'القيمة', key: 'stockValue', align: 'center' },
  { title: '', key: 'actions', align: 'end', sortable: false },
]
const itemsPerPageOptions = [
  { value: 5, title: '5 صفوف' },
  { value: 10, title: '10 صفوف' },
  { value: 25, title: '25 صف' },
  { value: 50, title: '50 صف' },
  { value: -1, title: 'الكل' }
]
</script>

<template>
  <div class="flex flex-col gap-4.5">
    <section class="bg-(--surface) border-(--line) rounded-2xl p-4 shadow-(--shadow)">
      <div class="flex items-center gap-3">
        <input v-model="searchInput" class="flex-1" type="search" placeholder="ابحث بالاسم أو الكود أو الباركود"
          aria-label="بحث">
        <div class="flex items-center flex-1 gap-3">
          <select v-model="filters.category" aria-label="الفئة">
            <option value="">كل الفئات</option>

            <option v-for="category in categories || []" :key="category._id" :value="category.name">
              {{ category.name }}
            </option>
          </select>
          <select v-model="filters.lowStock" aria-label="الحالة">
            <option value="">كل الحالات</option>
            <option value="true">منخفض</option>
            <option value="false">متوفر</option>
            <option value="out">نفذ</option>
          </select>
          <select v-model="sortBy" aria-label="الترتيب">
            <option value="name">ترتيب بالاسم</option>
            <option value="qty">الأقل كمية</option>
            <option value="value">الأعلى قيمة</option>
            <option value="newest">الأحدث</option>
          </select>
        </div>
      </div>

      <div class="sub" style="margin: 10px 0">
        {{ (sortedProducts || []).length }} صنف
      </div>

      <p v-if="isError" style="color: red">
        {{ error?.message || 'حدث خطأ أثناء تحميل الأصناف' }}
      </p>


      <v-data-table v-model:page="page" v-model:items-per-page="itemsPerPage" :headers="headers" :items="sortedProducts"
        :items-per-page-options="itemsPerPageOptions" items-per-page-text="عدد الصفوف:" page-text="{0}-{1} من {2}"
        density="comfortable" item-value="_id">
        <template #no-data>
          <div class="flex items-center flex-col py-9 px-4  gap-2.5">
            <p>لا توجد أصناف مطابقة.</p>

            <button class="btn primary" @click="router.push('/add-product')">
              إضافة صنف
            </button>
          </div>
        </template>
        <template #item.name="{ item }">
          <div class="flex flex-col items-start  justify-start">
            <span class=" font-bold text-[15px]">{{ item.name }}</span>
            <span v-if="item.barcode" class="text-xs text-muted">{{ item.barcode.slice(0, 5) }} {{ item.location
            }}</span>

          </div>
        </template>
        <!-- Quantity Column -->

        <template #item.quantity="{ item }">
          <div class="flex items-center gap-1 justify-start ">

            <span>
              {{ item.quantity }} {{ item.unit }}
            </span>

            <span v-if="item.stockStatus" :class="[
              item.stockStatus.type === 'bad'
                ? 'text-(--bad) bg-(--bad-soft)'
                : item.stockStatus.type === 'warn'
                  ? 'text-(--warn) bg-(--warn-soft)'
                  : 'text-(--ok) bg-(--ok-soft)',
              'rounded-full px-2 py-0.5 text-xs'
            ]">
              {{ item.stockStatus.text }}
            </span>

            <span v-if="item.expiryStatus" :class="[
              item.expiryStatus.type === 'bad'
                ? 'text-(--bad) bg-(--bad-soft)'
                : item.expiryStatus.type === 'warn'
                  ? 'text-(--warn) bg-(--warn-soft)'
                  : 'text-(--ok) bg-(--ok-soft)',
              'rounded-full py-0.5 px-1 text-xs'
            ]">
              {{ item.expiryStatus.text }}
            </span>

          </div>
        </template>

        <template #item.costPrice="{ item }">
          <div>{{ item.costPrice }} {{currency}}</div>
        </template>
        <template #item.sellPrice="{ item }">
          <div>{{ item.sellPrice }} {{currency}}</div>
        </template>
        <template #item.stockValue="{ item }">
          <div>{{ item.stockValue }} {{currency}}</div>
        </template>

        <!-- Actions Column -->
        <template #item.actions="{ item }">
          <div class="flex items-center gap-1 justify-center">

            <button class="btn sm p-1.5 w-8.5 h-8.5 bg-(--ok-soft) text-(--ok) border-transparent" title="دخول"
              aria-label="دخول" @click="openMoveModal('in', item)">
              <AkArrowUp />
            </button>

            <button class="btn sm p-1.5 w-8.5 h-8.5 bg-(--warn-soft) text-(--warn) border-transparent" title="خروج"
              aria-label="خروج" @click="openMoveModal('out', item)">
              <AkArrowDown />
            </button>

            <button class="btn sm p-1.5 w-8.5 h-8.5" title="تعديل" aria-label="تعديل"
              @click="router.push(`/product/${item._id}`)">
              <ByEdit />
            </button>

            <button class="btn sm p-1.5 w-8.5 h-8.5 text-(--bad) border-(--bad)" title="حذف" aria-label="حذف"
              @click="openDeletModal(item)">
              <AnOutlinedDelete />
            </button>

          </div>
        </template>

      </v-data-table>

    </section>
    <BaseModal v-model="isOpen" title="حذف الصنف" @close="closeModal">
      <h3 class="mb-4 text-sm font-bold">
        سيتم حذف "{{ selectedProduct?.name }}" نهائيًا من المخزون.
      </h3>

      <p>سجل حركاته القديمة يبقى محفوظًا.</p>

      <div class="flex justify-end gap-3 mt-4">
        <button class="btn text-(--bad) border-(--bad)" :disabled="isDeleting" @click="deleteProduct">
          {{ isDeleting ? 'جاري الحذف...' : 'حذف' }}
        </button>
        <button class="btn" @click="handleCloseModal">
          إلغاء
        </button>


      </div>
    </BaseModal>

    <MoveModel v-model="isMoveOpen" v-model:mode="moveMode" :initial-values="moveValues" @close="handleCloseModal" />
  </div>

</template>