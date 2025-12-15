<template>
  <v-app>

    <!-- HIDE SIDEBAR + APP BAR ON LOGIN PAGE -->
    <template v-if="!isLoginPage">

      <!-- SIDEBAR -->
      <v-navigation-drawer
        v-model="drawer"
        permanent
        color="grey-lighten-4"
        width="260"
      >
        <!-- USER INFO -->
        <v-list class="pa-4">
          <v-list-item
            prepend-avatar="https://randomuser.me/api/portraits/men/85.jpeg"
            title="SNC Student"
            subtitle="Charles & Nathaniel"
          />
        </v-list>

        <v-divider />

        <!-- MENU -->
        <v-list density="comfortable" nav class="mt-2">
          <v-list-item
            prepend-icon="mdi-view-dashboard"
            title="Dashboard"
            to="/dashboard"
          />
          <v-list-item
            prepend-icon="mdi-account-group"
            title="Employee"
            to="/employee"
          />
          <v-list-item
            prepend-icon="mdi-file-document"
            title="Record"
            to="/record"
          />
          <v-list-item
            prepend-icon="mdi-alert-circle"
            title="Report"
            to="/report"
          />
          <v-list-item
            prepend-icon="mdi-cube-outline"
            title="Product"
            to="/product"
          />
          <v-list-item
            prepend-icon="mdi-cash-multiple"
            title="Sales"
            to="/sales"
          />

        </v-list>
      </v-navigation-drawer>

      <!-- TOP BAR -->
      <v-app-bar
        elevation="0"
        color="white"
        border
      >
        <template #prepend>
          <v-app-bar-nav-icon @click="drawer = !drawer" />
        </template>

        <v-app-bar-title class="font-weight-bold">
          Employee Management System
        </v-app-bar-title>
      </v-app-bar>

    </template>

    <!-- PAGE CONTENT -->
    <v-main class="bg-grey-lighten-5">
      <v-container fluid class="pa-6">
        <slot />
      </v-container>
    </v-main>

  </v-app>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'

const drawer = ref(true)
const route = useRoute()

// CHECK IF CURRENT PAGE IS LOGIN PAGE
const isLoginPage = computed(() => route.path === '/')
</script>
