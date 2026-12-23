<template>
  <div class="min-h-screen flex items-center justify-center bg-bgray-100">
    <div class="bg-white p-8 rounded-2xl shadow-lg w-full max-w-md">

      <h1 class="text-3xl font-bold text-center mb-6">Login</h1>

      <form @submit.prevent="handleLogin">

        <!-- EMAIL -->
        <div class="mb-4">
          <label class="block mb-1">Email</label>
          <input
            v-model="email"
            type="email"
            class="w-full border p-2 rounded"
            required
          />
        </div>

        <!-- PASSWORD -->
        <div class="mb-4">
          <label class="block mb-1">Password</label>
          <input
            v-model="password"
            type="password"
            class="w-full border p-2 rounded"
            required
          />
        </div>

<button
          type="submit"
          class="bg-blue-600 hover:bg-blue-700 text-white w-full py-2 rounded"
        >
          Login
        </button>

        <p class="mt-4 text-center text-sm text-gray-600">
          Don't have an account?
          <router-link to="/signup" class="text-blue-600 hover:underline">Sign up</router-link>
        </p>

      </form>

    </div>
  </div>
</template>

<script setup>
import { ref } from "vue"
import { useRouter } from "vue-router"
import { useAuthStore } from '@/stores/auth.js'
import { useToastStore } from '@/stores/toast.js'
import axios from "axios"

const email = ref("")
const password = ref("")
const router = useRouter()
const authStore = useAuthStore()
const toastStore = useToastStore()

const handleLogin = async () => {
  try {
    const cleanEmail = email.value.trim().toLowerCase()
    const cleanPassword = password.value.trim()

    const res = await axios.post(import.meta.env.VITE_API_URL + "/api/users/login", {
      email: cleanEmail,
      password: cleanPassword
    })

    authStore.login(res.data.user, res.data.token)
    toastStore.showToast("Login successful", "success")
    router.push("/vehicles")
  } catch (err) {
    const msg = err.response?.data?.message || "Login failed"
    toastStore.showToast(msg, "error")
    console.log(err)
  }
}
</script>

