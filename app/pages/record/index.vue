<template>
  <v-container fluid class="pa-6">
    <!-- HEADER -->
    <v-row class="align-center mb-6">
      <v-col cols="6">
        <h2 class="text-h5 font-weight-medium">
          <b>Employee Records</b>
        </h2>
      </v-col>
      <v-col cols="6" class="text-right">
        <v-btn color="primary" @click="openCreate">
          + Create Record
        </v-btn>
      </v-col>
    </v-row>

    <!-- TABLE -->
    <v-data-table
      :headers="headers"
      :items="records"
      item-key="id"
      class="elevation-2"
    >
      <template #item.employee="{ item }">
        {{ item.employee.name }}
      </template>

      <template #item.reports="{ item }">
        <v-chip
          v-for="r in item.reports"
          :key="r.id"
          class="ma-1"
          size="small"
          color="primary"
          variant="outlined"
        >
          {{ r.reason }}
        </v-chip>
      </template>

      <template #item.actions="{ item }">
        <v-btn size="small" color="primary" @click="view(item)">
          VIEW
        </v-btn>
      </template>

      <template #no-data>
        <div class="pa-4 text-center text-grey">
          No records yet. Click <b>+ Create Record</b>.
        </div>
      </template>
    </v-data-table>

    <!-- CREATE RECORD -->
    <v-dialog v-model="showDialog" max-width="420px">
      <v-card>
        <v-card-title class="text-h6">
          Create Employee Record
        </v-card-title>

        <v-card-text>
          <v-select
            v-model="selectedEmployeeId"
            :items="employees"
            item-title="name"
            item-value="id"
            label="Select Employee"
            required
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
        </v-card-text>

        <v-card-actions>
          <v-spacer />
          <v-btn variant="text" @click="closeDialog">
            Cancel
          </v-btn>
          <v-btn color="primary" @click="createRecord">
            Save
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-container>
</template>


<script setup>
import { ref, onMounted, computed } from 'vue'

const { $strapi } = useNuxtApp()

/* =======================
   STATE
======================= */
const employees = ref([])
const reports = ref([])
const records = ref([])

const showDialog = ref(false)
const selectedEmployeeId = ref(null)

/* =======================
   TABLE HEADERS
======================= */
const headers = [
  { title: 'Record ID', value: 'id' },
  { title: 'Employee', value: 'employee' },
  { title: 'Age', value: 'employee.age' },
  { title: 'Position', value: 'employee.position' },
  { title: 'Reports', value: 'reports', sortable: false },
  { title: 'Actions', value: 'actions', sortable: false },
]

/* =======================
   LOAD DATA
======================= */
onMounted(async () => {
  await loadEmployees()
  await loadReports()
  buildRecords()
})

const loadEmployees = async () => {
  const res = await $strapi('/employees')
  employees.value = res.data.map(e => ({
    id: e.documentId,
    name: e.name,
    age: e.age,
    position: e.position,
  }))
}

const loadReports = async () => {
  const res = await $strapi('/reports?populate=employee')
  reports.value = res.data.map(r => ({
    id: r.documentId,
    reason: r.reason,
    employeeId: r.employee?.documentId,
  }))
}

/* =======================
   BUILD RECORDS
======================= */
const buildRecords = () => {
  records.value = employees.value.map(emp => ({
    id: emp.id,
    employee: emp,
    reports: reports.value.filter(r => r.employeeId === emp.id),
  }))
}

/* =======================
   COMPUTED
======================= */
const selectedEmployee = computed(() =>
  employees.value.find(e => e.id === selectedEmployeeId.value)
)

/* =======================
   CREATE RECORD
======================= */
const createRecord = () => {
  if (!selectedEmployeeId.value) {
    alert('Please select an employee')
    return
  }

  // Record is virtual (built from employee + reports)
  closeDialog()
}

/* =======================
   UI
======================= */
const openCreate = () => {
  selectedEmployeeId.value = null
  showDialog.value = true
}

const closeDialog = () => {
  showDialog.value = false
  selectedEmployeeId.value = null
}

const view = (item) => {
  const reportList = item.reports.length
    ? item.reports.map(r => `• ${r.reason}`).join('\n')
    : 'No reports'

  alert(`
Employee: ${item.employee.name}
Age: ${item.employee.age}
Position: ${item.employee.position}

Reports:
${reportList}
`)
}
</script>
