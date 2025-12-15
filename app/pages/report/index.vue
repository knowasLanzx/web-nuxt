<template>
  <v-container fluid class="pa-6">
    <!-- HEADER -->
    <v-row class="align-center mb-6">
      <v-col cols="6">
        <h2 class="text-h5 font-weight-medium">
          <b>Employee Reports</b>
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
      :items="reports"
      item-key="documentId"
      class="elevation-2"
    >
      <template #item.employee="{ item }">
        {{ item.employee?.name }}
      </template>

      <template #item.employeeId="{ item }">
        {{ item.employee?.id }}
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
    </v-data-table>

    <!-- CREATE / EDIT -->
    <v-dialog v-model="showDialog" max-width="420px">
      <v-card>
        <v-card-title class="text-h6">
          {{ isEditMode ? 'Edit Report' : 'Report Employee' }}
        </v-card-title>

        <v-card-text>
          <v-select
            v-model="selectedEmployeeDocumentId"
            :items="employees"
            item-title="name"
            item-value="documentId"
            label="Select Employee"
            required
          />

          <v-text-field
            label="Employee ID"
            :model-value="selectedEmployee?.id"
            readonly
          />

          <v-text-field
            label="Age"
            :model-value="selectedEmployee?.age"
            readonly
          />

          <v-text-field
            label="Position"
            :model-value="selectedEmployee?.position"
            readonly
          />

          <v-textarea
            v-model="reason"
            label="Reason for Reporting"
            rows="3"
            auto-grow
            required
          />
        </v-card-text>

        <v-card-actions>
          <v-spacer />
          <v-btn variant="text" @click="closeDialog">Cancel</v-btn>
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
const reports = ref([])
const employees = ref([])

const showDialog = ref(false)
const isEditMode = ref(false)

const editingReportDocumentId = ref(null)
const selectedEmployeeDocumentId = ref(null)
const reason = ref('')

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
  { title: 'Report ID', value: 'id' },
  { title: 'Employee ID', value: 'employeeId' },
  { title: 'Employee', value: 'employee' },
  { title: 'Reason', value: 'reason' },
  { title: 'Age', value: 'employee.age' },
  { title: 'Position', value: 'employee.position' },
  { title: 'Created At', value: 'createdAt' },
  { title: 'Actions', value: 'actions', sortable: false },
]

/* =======================
   LOAD DATA
======================= */
onMounted(async () => {
  await loadEmployees()
  await loadReports()
})

const loadEmployees = async () => {
  const res = await $strapi('/employees')

  employees.value = res.data.map(e => ({
    id: e.id,
    documentId: e.documentId,
    name: e.name,
    age: e.age,
    position: e.position,
  }))
}

const loadReports = async () => {
  const res = await $strapi('/reports?populate=employee')

  reports.value = res.data.map(r => ({
    id: r.id,
    documentId: r.documentId,
    reason: r.reason,
    createdAt: r.createdAt,
    employee: r.employee
      ? {
          id: r.employee.id,
          documentId: r.employee.documentId,
          name: r.employee.name,
          age: r.employee.age,
          position: r.employee.position,
        }
      : null,
    employeeId: r.employee?.id,
  }))
}

/* =======================
   COMPUTED
======================= */
const selectedEmployee = computed(() =>
  employees.value.find(e => e.documentId === selectedEmployeeDocumentId.value)
)

/* =======================
   ACTIVITY LOG
======================= */
const logActivity = async (action, description) => {
  try {
    await $strapi('/activity-logs', {
      method: 'POST',
      body: {
        data: {
          action,
          entity: 'report',
          description,
          user: 'Admin',
        },
      },
    })
  } catch (err) {
    console.error('Activity log failed', err)
  }
}

/* =======================
   CREATE / UPDATE
======================= */
const save = async () => {
  if (!selectedEmployeeDocumentId.value) {
    showSnackbar('Employee is required', 'error')
    return
  }

  if (!reason.value.trim()) {
    showSnackbar('Reason is required', 'error')
    return
  }

  const payload = {
    data: {
      reason: reason.value,
      employee: { connect: [selectedEmployeeDocumentId.value] },
    },
  }

  try {
    if (isEditMode.value) {
      await $strapi(`/reports/${editingReportDocumentId.value}`, {
        method: 'PUT',
        body: payload,
      })

      await logActivity(
        'update',
        `Updated report for employee ${selectedEmployee.value?.name}`
      )

      showSnackbar('Report updated successfully')
    } else {
      await $strapi('/reports', {
        method: 'POST',
        body: payload,
      })

      await logActivity(
        'create',
        `Created report for employee ${selectedEmployee.value?.name}`
      )

      showSnackbar('Report created successfully')
    }

    closeDialog()
    loadReports()
  } catch (err) {
    console.error(err)
    showSnackbar('Failed to save report', 'error')
  }
}

/* =======================
   EDIT / DELETE
======================= */
const edit = (item) => {
  isEditMode.value = true
  editingReportDocumentId.value = item.documentId
  selectedEmployeeDocumentId.value = item.employee?.documentId
  reason.value = item.reason
  showDialog.value = true
}

const remove = async (item) => {
  if (!confirm('Delete this report?')) return

  try {
    await $strapi(`/reports/${item.documentId}`, { method: 'DELETE' })

    await logActivity(
      'delete',
      `Deleted report for employee ${item.employee?.name}`
    )

    showSnackbar('Report deleted')
    loadReports()
  } catch (err) {
    console.error(err)
    showSnackbar('Delete failed', 'error')
  }
}

/* =======================
   UI HELPERS
======================= */
const openCreate = () => {
  isEditMode.value = false
  editingReportDocumentId.value = null
  selectedEmployeeDocumentId.value = null
  reason.value = ''
  showDialog.value = true
}

const closeDialog = () => {
  showDialog.value = false
  isEditMode.value = false
  editingReportDocumentId.value = null
  selectedEmployeeDocumentId.value = null
  reason.value = ''
}

const view = (item) => {
  alert(`
Report ID: ${item.id}
Employee ID: ${item.employee?.id}
Employee: ${item.employee?.name}
Age: ${item.employee?.age}
Position: ${item.employee?.position}
Reason: ${item.reason}
`)
}
</script>
