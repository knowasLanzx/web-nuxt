<template>
  <v-container fluid class="pa-6">
    <!-- HEADER -->
    <v-row class="align-center mb-6">
      <v-col cols="6">
        <h2 class="text-h5 font-weight-medium">
          <b>Sales</b>
        </h2>
      </v-col>

      <v-col cols="6" class="text-right">
        <v-btn color="primary" @click="openCreate">
          + Create
        </v-btn>
      </v-col>
    </v-row>

    <!-- TABLE -->
    <v-data-table
      :headers="headers"
      :items="sales"
      item-key="documentId"
      class="elevation-2"
    >
      <template #item.product="{ item }">
        {{ item.product?.name }}
      </template>

      <template #item.actions="{ item }">
        <v-btn size="small" color="info" class="mr-1" @click="edit(item)">
          EDIT
        </v-btn>
        <v-btn size="small" color="primary" class="mr-1" @click="view(item)">
          VIEW
        </v-btn>
        <v-btn size="small" color="error" @click="remove(item)">
          DELETE
        </v-btn>
      </template>

      <template #no-data>
        <div class="pa-4 text-center text-grey">
          No sales yet. Click <b>+ Create</b> to add one.
        </div>
      </template>
    </v-data-table>

    <!-- CREATE / EDIT DIALOG -->
    <v-dialog v-model="showDialog" max-width="420px">
      <v-card>
        <v-card-title class="text-h6">
          {{ isEditMode ? 'Edit Sale' : 'Create Sale' }}
        </v-card-title>

        <v-card-text>
          <v-select
            v-model="selectedProductDocumentId"
            :items="products"
            item-title="name"
            item-value="documentId"
            label="Product"
            required
          />

          <v-text-field
            label="Price"
            :model-value="selectedProduct?.price"
            readonly
          />

          <v-text-field
            label="Available Stock"
            :model-value="selectedProduct?.stock"
            readonly
          />

          <v-text-field
            v-model="quantity"
            label="Quantity"
            type="number"
            min="1"
            required
          />

          <v-text-field
            label="Total Price"
            :model-value="totalPrice"
            readonly
          />
        </v-card-text>

        <v-card-actions>
          <v-spacer />
          <v-btn variant="text" @click="closeDialog">
            Cancel
          </v-btn>
          <v-btn color="primary" @click="save">
            {{ isEditMode ? 'Update' : 'Save' }}
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- SNACKBAR -->
    <v-snackbar v-model="snackbar.show" :color="snackbar.color">
      {{ snackbar.text }}
    </v-snackbar>
  </v-container>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
const { $strapi } = useNuxtApp()

/* =======================
   STATE
======================= */
const sales = ref([])
const products = ref([])

const showDialog = ref(false)
const isEditMode = ref(false)

const editingSaleDocumentId = ref(null)
const selectedProductDocumentId = ref(null)

const quantity = ref(null)
const oldQuantity = ref(0)

/* =======================
   SNACKBAR
======================= */
const snackbar = ref({ show: false, text: '', color: 'success' })
const showSnackbar = (text, color = 'success') => {
  snackbar.value = { show: true, text, color }
}

/* =======================
   TABLE HEADERS
======================= */
const headers = [
  { title: 'Sale ID', value: 'id' },
  { title: 'Product', value: 'product' },
  { title: 'Quantity', value: 'quantity' },
  { title: 'Total Price', value: 'totalPrice' },
  { title: 'Date', value: 'createdAt' },
  { title: 'Actions', value: 'actions', sortable: false },
]

/* =======================
   LOAD DATA
======================= */
onMounted(async () => {
  await loadProducts()
  await loadSales()
})

const loadProducts = async () => {
  const res = await $strapi('/products')
  products.value = res.data.map(p => ({
    id: p.id,
    documentId: p.documentId,
    name: p.name,
    price: p.price,
    stock: p.stock,
  }))
}

const loadSales = async () => {
  const res = await $strapi('/sales?populate=product')
  sales.value = res.data.map(s => ({
    id: s.id,
    documentId: s.documentId,
    quantity: s.quantity,
    totalPrice: s.totalPrice,
    createdAt: s.createdAt,
    product: s.product
      ? {
          name: s.product.name,
          documentId: s.product.documentId,
        }
      : null,
  }))
}

/* =======================
   ACTIVITY LOG HELPER
======================= */
const logActivity = async (action, description) => {
  try {
    await $strapi('/activity-logs', {
      method: 'POST',
      body: {
        data: {
          action,
          entity: 'sale',
          description,
          user: 'Admin', // replace later with auth user
        },
      },
    })
  } catch (err) {
    console.error('Activity log failed', err)
  }
}

/* =======================
   COMPUTED
======================= */
const selectedProduct = computed(() =>
  products.value.find(p => p.documentId === selectedProductDocumentId.value)
)

const totalPrice = computed(() => {
  if (!selectedProduct.value || !quantity.value) return 0
  return selectedProduct.value.price * quantity.value
})

/* =======================
   CREATE / UPDATE
======================= */
const save = async () => {
  if (!selectedProduct.value) {
    showSnackbar('Product is required', 'error')
    return
  }

  if (!quantity.value || quantity.value <= 0) {
    showSnackbar('Invalid quantity', 'error')
    return
  }

  try {
    if (isEditMode.value) {
      /* ===== EDIT SALE ===== */
      const difference = quantity.value - oldQuantity.value

      if (difference > 0 && difference > selectedProduct.value.stock) {
        showSnackbar('Not enough stock', 'error')
        return
      }

      await $strapi(`/sales/${editingSaleDocumentId.value}`, {
        method: 'PUT',
        body: {
          data: {
            quantity: quantity.value,
            totalPrice: totalPrice.value,
          },
        },
      })

      await $strapi(`/products/${selectedProduct.value.documentId}`, {
        method: 'PUT',
        body: {
          data: {
            stock: selectedProduct.value.stock - difference,
          },
        },
      })

      await logActivity(
        'update',
        `Updated sale for ${selectedProduct.value.name} (Qty: ${quantity.value})`
      )

      showSnackbar('Sale updated successfully')
    } else {
      /* ===== CREATE SALE ===== */
      if (quantity.value > selectedProduct.value.stock) {
        showSnackbar('Not enough stock', 'error')
        return
      }

      await $strapi('/sales', {
        method: 'POST',
        body: {
          data: {
            quantity: quantity.value,
            totalPrice: totalPrice.value,
            product: { connect: [selectedProduct.value.documentId] },
          },
        },
      })

      await $strapi(`/products/${selectedProduct.value.documentId}`, {
        method: 'PUT',
        body: {
          data: {
            stock: selectedProduct.value.stock - quantity.value,
          },
        },
      })

      await logActivity(
        'create',
        `Created sale for ${selectedProduct.value.name} (Qty: ${quantity.value})`
      )

      showSnackbar('Sale created successfully')
    }

    closeDialog()
    loadProducts()
    loadSales()
  } catch (err) {
    console.error(err)
    showSnackbar('Failed to save sale', 'error')
  }
}

/* =======================
   ACTIONS
======================= */
const openCreate = () => {
  isEditMode.value = false
  editingSaleDocumentId.value = null
  selectedProductDocumentId.value = null
  quantity.value = null
  oldQuantity.value = 0
  showDialog.value = true
}

const edit = (item) => {
  isEditMode.value = true
  editingSaleDocumentId.value = item.documentId
  selectedProductDocumentId.value = item.product?.documentId
  quantity.value = item.quantity
  oldQuantity.value = item.quantity
  showDialog.value = true
}

const remove = async (item) => {
  if (!confirm('Delete this sale?')) return

  const sale = sales.value.find(s => s.documentId === item.documentId)
  const product = products.value.find(
    p => p.documentId === sale.product.documentId
  )

  await $strapi(`/sales/${item.documentId}`, { method: 'DELETE' })

  await $strapi(`/products/${product.documentId}`, {
    method: 'PUT',
    body: {
      data: {
        stock: product.stock + sale.quantity,
      },
    },
  })

  await logActivity(
    'delete',
    `Deleted sale for ${product.name} (Qty: ${sale.quantity})`
  )

  showSnackbar('Sale deleted')
  loadProducts()
  loadSales()
}

const closeDialog = () => {
  showDialog.value = false
  isEditMode.value = false
  editingSaleDocumentId.value = null
  selectedProductDocumentId.value = null
  quantity.value = null
  oldQuantity.value = 0
}

const view = (item) => {
  alert(`
Sale ID: ${item.id}
Product: ${item.product?.name}
Quantity: ${item.quantity}
Total: ₱${item.totalPrice}
Date: ${item.createdAt}
`)
}
</script>
