<template>
  <v-container fluid class="pa-6">
    <!-- HEADER -->
    <v-row class="align-center mb-6">
      <v-col cols="6">
        <h2 class="text-h5 font-weight-medium">
          <b>Create Product</b>
        </h2>
      </v-col>

      <v-col cols="6" class="text-right">
        <v-btn variant="text" @click="goBack">
          ← Back
        </v-btn>
      </v-col>
    </v-row>

    <!-- FORM -->
    <v-card max-width="600" class="mx-auto elevation-2">
      <v-card-text>
        <v-text-field
          v-model="form.name"
          label="Product Name"
          required
        />

        <v-text-field
          v-model="form.category"
          label="Category"
          required
        />

        <v-text-field
          v-model="form.price"
          label="Price"
          type="number"
          min="0"
          required
        />

        <v-text-field
          v-model="form.stock"
          label="Stock"
          type="number"
          min="0"
          required
        />

        <v-textarea
          v-model="form.description"
          label="Description"
          rows="3"
          auto-grow
        />
      </v-card-text>

      <v-card-actions>
        <v-spacer />
        <v-btn variant="text" @click="goBack">
          Cancel
        </v-btn>
        <v-btn color="primary" @click="save">
          Save Product
        </v-btn>
      </v-card-actions>
    </v-card>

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
import { ref } from 'vue'

const { $strapi } = useNuxtApp()

/* =======================
   STATE
======================= */
const form = ref({
  name: '',
  category: '',
  price: null,
  stock: null,
  description: '',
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
   VALIDATION + SAVE
======================= */
const save = async () => {
  // VALIDATION
  if (!form.value.name.trim()) {
    showSnackbar('Product name is required', 'error')
    return
  }

  if (!form.value.category.trim()) {
    showSnackbar('Category is required', 'error')
    return
  }

  if (form.value.price === null || Number(form.value.price) < 0) {
    showSnackbar('Price must be 0 or greater', 'error')
    return
  }

  if (form.value.stock === null || Number(form.value.stock) < 0) {
    showSnackbar('Stock must be 0 or greater', 'error')
    return
  }

  try {
    await $strapi('/products', {
      method: 'POST',
      body: {
        data: {
          name: form.value.name,
          category: form.value.category,
          price: Number(form.value.price),
          stock: Number(form.value.stock),
          description: form.value.description,
        },
      },
    })

    showSnackbar('Product created successfully')

    // Redirect back to product list
    setTimeout(() => {
      navigateTo('/product')
    }, 800)
  } catch (err) {
    console.error(err)
    showSnackbar('Failed to create product', 'error')
  }
}

/* =======================
   NAVIGATION
======================= */
const goBack = () => {
  navigateTo('/product')
}
</script>
