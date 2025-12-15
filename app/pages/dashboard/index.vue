<template>
  <v-container fluid class="pa-6">

    <!-- HEADER + ACTIVITY LOG BUTTON -->
    <v-row class="mb-6" align="center">
      <v-col>
        <h2 class="text-h5 font-weight-bold">Dashboard</h2>
      </v-col>

      <v-col cols="auto">
        <v-btn
          color="primary"
          prepend-icon="mdi-history"
          @click="goToActivityLog"
        >
          Activity Log
        </v-btn>
      </v-col>
    </v-row>

    <!-- TOP STATS -->
    <v-row dense>
      <v-col
        cols="12"
        md="3"
        v-for="stat in stats"
        :key="stat.title"
      >
        <v-card class="pa-4 rounded-xl" elevation="3">
          <div class="text-subtitle-2 text-grey">
            {{ stat.title }}
          </div>
          <div class="text-h5 font-weight-bold">
            {{ stat.value }}
          </div>
          <div class="text-caption text-success">
            ▲ {{ stat.growth }}
          </div>
        </v-card>
      </v-col>
    </v-row>

    <!-- CHARTS ROW -->
    <v-row class="mt-6" dense>

      <!-- PIE CHART -->
      <v-col cols="12" md="6">
        <v-card class="pa-6 rounded-xl" elevation="3">
          <v-card-title class="font-weight-bold">
            Employee, Reports & Records
          </v-card-title>

          <div class="d-flex justify-center">
            <canvas ref="pieCanvas" class="chart-canvas"></canvas>
          </div>
        </v-card>
      </v-col>

      <!-- LINE CHART -->
      <v-col cols="12" md="6">
        <v-card class="pa-6 rounded-xl" elevation="3">
          <v-card-title class="font-weight-bold">
            Record Trend Over Time
          </v-card-title>

          <canvas ref="lineCanvas" class="chart-canvas"></canvas>
        </v-card>
      </v-col>

    </v-row>
  </v-container>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

import {
  Chart,
  PieController,
  ArcElement,
  LineController,
  LineElement,
  PointElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend
} from 'chart.js'

/* ---------------- ROUTER ---------------- */
const router = useRouter()

const goToActivityLog = () => {
  router.push('/activitylog')
}

/* ---------------- CHART SETUP ---------------- */
Chart.register(
  PieController,
  ArcElement,
  LineController,
  LineElement,
  PointElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend
)

const pieCanvas = ref(null)
const lineCanvas = ref(null)

/* ---------------- STATS DATA ---------------- */
const stats = [
  { title: 'Avg. Impressions', value: '3,846', growth: '28.36%' },
  { title: 'Engagement Rate', value: '86.5%', growth: '13.30%' },
  { title: 'Avg. Reach', value: '12,874', growth: '10.38%' },
  { title: 'Page Views', value: '24,354', growth: '2.38%' }
]

/* ---------------- INIT CHARTS ---------------- */
onMounted(() => {
  new Chart(pieCanvas.value, {
    type: 'pie',
    data: {
      labels: ['Employees', 'Reports', 'Records'],
      datasets: [
        {
          data: [20, 45, 60],
          backgroundColor: ['#4CAF50', '#FFC107', '#2196F3']
        }
      ]
    },
    options: {
      plugins: {
        legend: { position: 'bottom' }
      }
    }
  })

  new Chart(lineCanvas.value, {
    type: 'line',
    data: {
      labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
      datasets: [
        {
          label: 'Records',
          data: [10, 20, 35, 30, 50, 65],
          borderColor: '#3F51B5',
          backgroundColor: 'rgba(63,81,181,0.1)',
          fill: true,
          borderWidth: 2,
          tension: 0.4
        }
      ]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { display: false }
      },
      scales: {
        y: { beginAtZero: true }
      }
    }
  })
})
</script>

<style scoped>
.chart-canvas {
  height: 300px !important;
  max-width: 100%;
}
</style>
