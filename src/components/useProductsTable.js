
import { computed } from 'vue'

const DAY = 1000 * 60 * 60 * 24

const getStockStatus = (product) => {
  const quantity = Number(product.quantity) || 0
  const minStock = Number(product.minStock) || 0

  if (quantity <= 0) {
    return { text: 'نفذ', type: 'bad' }
  }

  if (quantity <= minStock) {
    return { text: 'منخفض', type: 'warn' }
  }

  return { text: 'متوفر', type: 'ok' }
}

const getExpiryStatus = (expiry) => {
  if (!expiry) return null

  const expiryDate = new Date(expiry)

  if (Number.isNaN(expiryDate.getTime())) return null

  expiryDate.setHours(23, 59, 59, 999)

  const days = Math.ceil(
    (expiryDate.getTime() - Date.now()) / DAY
  )

  if (days < 0) {
    return {
      text: 'منتهي الصلاحية',
      type: 'bad'
    }
  }

  return {
    text: `ينتهي خلال ${days} يوم`,
    type: days <= 30 ? 'warn' : 'ok'
  }
}

const getCategoryName = (category) => {
  if (!category) return 'بدون فئة'

  return typeof category === 'object'
    ? category.name || 'بدون فئة'
    : category
}

export const useProductsTable = (products, sortBy) => {

  const formattedProducts = computed(() => {
    return (products.value || []).map((product) => ({
      ...product,

      categoryName: getCategoryName(product.category),

      costPriceNumber: Number(product.costPrice) || 0,

      sellPriceNumber: Number(product.sellPrice) || 0,

      stockValue:
        (Number(product.costPrice) || 0) *
        (Number(product.quantity) || 0),

      stockStatus: getStockStatus(product),

      expiryStatus: getExpiryStatus(product.expiry)
    }))
  })

  const sortedProducts = computed(() => {
    const items = [...formattedProducts.value]

    switch (sortBy.value) {
      case 'qty':
        return items.sort(
          (a, b) => Number(a.quantity) - Number(b.quantity)
        )

      case 'value':
        return items.sort(
          (a, b) => b.stockValue - a.stockValue
        )

      case 'newest':
        return items.sort(
          (a, b) =>
            new Date(b.createdAt).getTime() -
            new Date(a.createdAt).getTime()
        )

      case 'name':
      default:
        return items.sort(
          (a, b) => a.name.localeCompare(b.name, 'ar')
        )
    }
  })

  return {
    formattedProducts,
    sortedProducts
  }
}
