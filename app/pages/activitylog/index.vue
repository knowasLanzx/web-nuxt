<template>
  <v-container fluid class="pa-6">

    <!-- HEADER -->
    <v-row align="center" class="mb-4">
      <v-col cols="auto">
        <v-btn icon variant="text" @click="$router.back()">
          <v-icon>mdi-arrow-left</v-icon>
        </v-btn>
      </v-col>

      <v-col>
        <h2 class="text-h5 font-weight-bold">Activity Log</h2>
      </v-col>
    </v-row>

    <!-- ACTIVITY LIST -->
    <v-card class="rounded-xl" elevation="3">
      <v-card-title>
        Recent Activities
        <v-progress-circular
          v-if="loading"
          indeterminate
          size="20"
          class="ml-3"
        />
      </v-card-title>

      <v-divider />

      <v-list>
        <v-list-item
          v-for="log in activityLogs"
          :key="log.id"
        >
          <v-list-item-title class="font-weight-medium">
  {{ log.action.toUpperCase() }} – {{ log.description }}
</v-list-item-title>


          <v-list-item-subtitle>
            {{ log.user }} • {{ formatDate(log.createdAt) }}
          </v-list-item-subtitle>
        </v-list-item>

        <v-list-item v-if="!loading && activityLogs.length === 0">
          <v-list-item-title>
            No activity found
          </v-list-item-title>
        </v-list-item>
      </v-list>
    </v-card>

  </v-container>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const { $strapi } = useNuxtApp()

const activityLogs = ref([])
const loading = ref(true)
const error = ref(null)

/* =======================
   LOAD ACTIVITY LOGS
   (Strapi v5)
======================= */
const fetchActivityLogs = async () => {
  try {
    const res = await $strapi('/activity-logs')

    console.log('Strapi response:', res)

activityLogs.value = res.data.map(log => ({
  id: log.documentId,
  action: log.action,
  description: log.description,
  user: log.user || 'System',
  createdAt: log.createdAt,
}))

  } catch (err) {
    error.value = err.message
    console.error('Failed to load activity logs', err)
  } finally {
    loading.value = false
  }
}

const formatDate = (date) => {
  return new Date(date).toLocaleString()
}

onMounted(fetchActivityLogs)
</script>
