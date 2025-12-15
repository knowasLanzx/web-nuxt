<template>
  <v-container fluid class="pa-6">
    <!-- HEADER -->
    <v-row class="align-center mb-6">
      <v-col cols="6">
        <h2 class="text-h5 font-weight-medium">
          <b>Products</b>
        </h2>
      </v-col>

      <v-col cols="6" class="text-right">
        <v-btn color="primary" @click="goToCreate">
          + Create
        </v-btn>
      </v-col>
    </v-row>

    <!-- TABLE -->
    <v-data-table
      :headers="headers"
      :items="products"
      item-key="documentId"
      class="elevation-2"
      density="comfortable"
    >
      <template #item.actions="{ item }">
        <v-btn size="small" color="primary" class="mr-1" @click="view(item)">
          VIEW
        </v-btn>

        <v-btn size="small" color="info" class="mr-1" @click="editItem(item)">
          EDIT
        </v-btn>

        <v-btn size="small" color="error" @click="remove(item)">
          DELETE
        </v-btn>
      </template>

      <template #no-data>
        <div class="pa-4 text-center text-grey">
          No products yet. Click <b>+ Create</b> to add one.
        </div>
      </template>
    </v-data-table>

    <!-- EDIT DIALOG -->
    <v-dialog v-model="showDialog" max-width="450px">
      <v-card>
        <v-card-title class="text-h6">
          Edit Product
        </v-card-title>

        <v-card-text>
          <v-text-field v-model="form.name" label="Product Name" />
          <v-text-field v-model="form.category" label="Category" />
          <v-text-field v-model="form.price" label="Price" type="number" />
          <v-text-field v-model="form.stock" label="Stock" type="number" />
        </v-card-text>

        <v-card-actions>
          <v-spacer />
          <v-btn variant="text" @click="closeDialog">Cancel</v-btn>
          <v-btn color="primary" @click="saveItem">
            Update
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- SNACKBAR -->
    <v-snackbar
      v-model="snackbar.show"
      :color="snackbar.color"
      timeout="3000"
      location="bottom right"
    >
      {{ snackbar.text }}
    </v-snackbar>
  </v-container>
</template>

<script setup>
import { ref, onMounted } from 'vue'
const { $strapi } = useNuxtApp()

/* =======================
   STATE
======================= */
const products = ref([])

const showDialog = ref(false)
const editDocumentId = ref(null)

const form = ref({
  name: '',
  category: '',
  price: null,
  stock: null,
})

const snackbar = ref({
  show: false,
  text: '',
  color: 'success',
})

const showSnackbar = (text, color = 'success') => {
  snackbar.value = { show: true, text, color }
}

/* =======================
   TABLE HEADERS
======================= */
const headers = [
  { title: 'Product ID', value: 'id' },
  { title: 'Product Name', value: 'name' },
  { title: 'Category', value: 'category' },
  { title: 'Price', value: 'price' },
  { title: 'Stock', value: 'stock' },
  { title: 'Created At', value: 'createdAt' },
  { title: 'Actions', value: 'actions', sortable: false },
]

/* =======================
   LOAD PRODUCTS
======================= */
onMounted(loadProducts)

async function loadProducts() {
  try {
    const res = await $strapi('/products')

    products.value = res.data.map(p => ({
      id: p.id,
      documentId: p.documentId,
      name: p.name,
      category: p.category,
      price: p.price,
      stock: p.stock,
      createdAt: p.createdAt,
    }))
  } catch (err) {
    console.error(err)
    showSnackbar('Failed to load products', 'error')
  }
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
          entity: 'product',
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
   NAVIGATION (UNCHANGED)
======================= */
const goToCreate = () => {
  navigateTo('/product/create')
}

/* =======================
   ACTIONS
======================= */
const view = (item) => {
  alert(`
Product ID: ${item.id}
Name: ${item.name}
Category: ${item.category}
Price: ₱${item.price}
Stock: ${item.stock}
`)
}

/* ===== EDIT (COPIED FROM employee.vue FORMAT) ===== */
const editItem = (item) => {
  editDocumentId.value = item.documentId

  form.value = {
    name: item.name,
    category: item.category,
    price: item.price,
    stock: item.stock,
  }

  showDialog.value = true
}

/* ===== SAVE / UPDATE (WITH ACTIVITY LOG) ===== */
const saveItem = async () => {
  if (!form.value.name || !form.value.category || !form.value.price || !form.value.stock) {
    showSnackbar('All fields are required', 'error')
    return
  }

  try {
    await $strapi(`/products/${editDocumentId.value}`, {
      method: 'PUT',
      body: {
        data: {
          name: form.value.name,
          category: form.value.category,
          price: Number(form.value.price),
          stock: Number(form.value.stock),
        },
      },
    })

    await logActivity(
      'update',
      `Updated product ${form.value.name}`
    )

    showSnackbar('Product updated successfully')
    closeDialog()
    loadProducts()
  } catch (err) {
    console.error(err)
    showSnackbar('Failed to update product', 'error')
  }
}

const closeDialog = () => {
  showDialog.value = false
  editDocumentId.value = null
}

/* ===== DELETE (WITH ACTIVITY LOG) ===== */
const remove = async (item) => {
  if (!confirm('Delete this product?')) return

  try {
    await $strapi(`/products/${item.documentId}`, {
      method: 'DELETE',
    })

    await logActivity(
      'delete',
      `Deleted product ${item.name}`
    )

    showSnackbar('Product deleted successfully')
    loadProducts()
  } catch (err) {
    console.error(err)
    showSnackbar('Failed to delete product', 'error')
  }
}
</script>
