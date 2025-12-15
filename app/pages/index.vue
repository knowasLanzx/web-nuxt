<template>
  <v-container class="fill-height d-flex align-center justify-center">
    <v-card width="400" class="pa-6">
      <v-card-title class="text-h5 text-center">Login</v-card-title>

      <v-card-text>
        <v-text-field
          v-model="email"
          label="Email"
          type="email"
          prepend-icon="mdi-email"
        />

        <v-text-field
          v-model="password"
          label="Password"
          type="password"
          prepend-icon="mdi-lock"
        />

        <v-alert
          v-if="error"
          type="error"
          class="mt-2"
        >
          {{ error }}
        </v-alert>
      </v-card-text>

      <v-card-actions>
        <v-btn block color="primary" @click="login">
          Login
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-container>
</template>

<script setup>
import { ref } from "vue";

const email = ref("");
const password = ref("");
const error = ref("");

const login = () => {
  if (email.value === "admin@gmail.com" && password.value === "1234") {
    error.value = "";
    navigateTo("/dashboard"); // <-- redirect to dashboard
  } else {
    error.value = "Invalid login credentials";
  }
};
</script>
