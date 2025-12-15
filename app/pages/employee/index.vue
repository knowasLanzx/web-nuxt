<template>
  <v-container fluid class="pa-6">
    <!-- Header -->
    <v-row class="align-center mb-6">
      <v-col cols="6">
        <h2 class="text-h5 font-weight-medium">
          <b>Employees</b>
        </h2>
      </v-col>

      <v-col cols="6" class="text-right">
        <v-btn color="primary" @click="openCreate">
          + Create
        </v-btn>
      </v-col>
    </v-row>

    <!-- Table -->
    <v-data-table
      :headers="headers"
      :items="employee"
      item-key="documentId"
      class="elevation-2"
      density="comfortable"
    >
      <template #item.actions="{ item }">
        <v-btn size="small" color="primary" class="mr-2" @click="viewItem(item)">
          VIEW
        </v-btn>

        <v-btn size="small" color="info" class="mr-2" @click="editItem(item)">
          EDIT
        </v-btn>

        <v-btn size="small" color="error" @click="deleteItem(item)">
          DELETE
        </v-btn>
      </template>

      <template #no-data>
        <div class="pa-4 text-center text-grey">
          No employee items yet.
        </div>
      </template>
    </v-data-table>

    <!-- Dialog -->
    <v-dialog v-model="showDialog" max-width="450px">
      <v-card>
        <v-card-title class="text-h6">
          {{ isEdit ? 'Edit Employee' : 'Add New Employee' }}
        </v-card-title>

        <v-card-text>
          <v-text-field v-model="form.name" label="Name" />
          <v-text-field v-model="form.age" label="Age" type="number" min="1" />
          <v-text-field v-model="form.address" label="Address" />
          <v-text-field v-model="form.position" label="Position" />
        </v-card-text>

        <v-card-actions>
          <v-spacer />
          <v-btn variant="text" @click="closeDialog">Cancel</v-btn>
          <v-btn color="primary" @click="saveItem">
            {{ isEdit ? 'Update' : 'Save' }}
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Snackbar -->
    <v-snackbar v-model="snackbar.show" :color="snackbar.color">
      {{ snackbar.text }}
    </v-snackbar>
  </v-container>
</template>

<script setup>
import { ref, onMounted } from 'vue'
const { $strapi } = useNuxtApp()

/* =======================
   TABLE HEADERS
======================= */
const headers = [
  { title: 'ID', value: 'id' },
  { title: 'Name', value: 'name' },
  { title: 'Age', value: 'age' },
  { title: 'Address', value: 'address' },
  { title: 'Position', value: 'position' },
  { title: 'Actions', value: 'actions', sortable: false },
]

/* =======================
   STATE
======================= */
const employee = ref([])
const showDialog = ref(false)
const isEdit = ref(false)
const editDocumentId = ref(null)

const form = ref({
  name: '',
  age: null,
  address: '',
  position: '',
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
   LOAD EMPLOYEES
======================= */
const loadEmployees = async () => {
  const res = await $strapi(
    '/employees?fields[0]=id&fields[1]=name&fields[2]=age&fields[3]=address&fields[4]=position'
  )

  employee.value = res.data.map(e => ({
    id: e.id,                 // numeric display ID
    documentId: e.documentId, // Strapi document ID
    name: e.name,
    age: e.age,
    address: e.address,
    position: e.position,
  }))
}

onMounted(loadEmployees)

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
          entity: 'employee',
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
   SAVE / UPDATE
======================= */
const saveItem = async () => {
  if (!form.value.name || !form.value.age || !form.value.address || !form.value.position) {
    showSnackbar('All fields are required', 'error')
    return
  }

  const payload = {
    data: {
      name: form.value.name,
      age: Number(form.value.age),
      address: form.value.address,
      position: form.value.position,
    },
  }

  try {
    if (isEdit.value) {
      await $strapi(`/employees/${editDocumentId.value}`, {
        method: 'PUT',
        body: payload,
      })

      await logActivity(
        'update',
        `Updated employee ${form.value.name}`
      )

      showSnackbar('Employee updated')
    } else {
      await $strapi('/employees', {
        method: 'POST',
        body: payload,
      })

      await logActivity(
        'create',
        `Created employee ${form.value.name}`
      )

      showSnackbar('Employee created')
    }

    closeDialog()
    loadEmployees()
  } catch (err) {
    console.error(err)
    showSnackbar('Save failed', 'error')
  }
}

/* =======================
   EDIT
======================= */
const editItem = (item) => {
  isEdit.value = true
  editDocumentId.value = item.documentId

  form.value = {
    name: item.name,
    age: item.age,
    address: item.address,
    position: item.position,
  }

  showDialog.value = true
}

/* =======================
   DELETE
======================= */
const deleteItem = async (item) => {
  if (!confirm('Delete this employee?')) return

  try {
    await $strapi(`/employees/${item.documentId}`, { method: 'DELETE' })

    await logActivity(
      'delete',
      `Deleted employee ${item.name}`
    )

    showSnackbar('Employee deleted')
    loadEmployees()
  } catch (err) {
    console.error(err)
    showSnackbar('Delete failed', 'error')
  }
}

/* =======================
   VIEW
======================= */
const viewItem = (item) => {
  alert(`
Employee ID: ${item.id}
Name: ${item.name}
Age: ${item.age}
Address: ${item.address}
Position: ${item.position}
`)
}

/* =======================
   UI HELPERS
======================= */
const openCreate = () => {
  isEdit.value = false
  editDocumentId.value = null
  form.value = { name: '', age: null, address: '', position: '' }
  showDialog.value = true
}

const closeDialog = () => {
  showDialog.value = false
  isEdit.value = false
  editDocumentId.value = null
}
</script>
