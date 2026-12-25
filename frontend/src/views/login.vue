
<template>
  <div class="min-h-screen flex items-center justify-center bg-bgray-100">
    <div class="bg-white p-8 rounded-2xl shadow-lg w-full max-w-md">
      <h1 class="text-3xl font-bold text-center mb-6">Login</h1>

      <form @submit.prevent="handleLogin">
        <div class="mb-4">
          <label class="block mb-1">Email</label>
          <input
            v-model="email"
            type="email"
            class="w-full border p-2 rounded"
            placeholder="Enter email"
            required
          />
        </div>

        <div class="mb-4">
          <label class="block mb-1">Password</label>
          <input
            v-model="password"
            type="password"
            class="w-full border p-2 rounded"
            placeholder="Enter password"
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
          <router-link to="/signup" class="text-blue-600 hover:underline">
            Sign up
          </router-link>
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
  const cleanEmail = email.value.trim().toLowerCase()

  if (!cleanEmail || !password.value.trim()) {
    window.alert("Please enter your email and password.")
    return
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

  if (!emailPattern.test(cleanEmail)) {
    window.alert("Please enter a valid email address.")
    return
  }

  try {
    const res = await axios.post(
      import.meta.env.VITE_API_URL + "/api/users/login",
      {
        email: cleanEmail,
        password: password.value
      }
    )

    authStore.login(res.data.user, res.data.token)
    window.alert("Login successful")
    router.push("/vehicles")

  } catch (err) {
    const status = err.response?.status
    const serverMessage = err.response?.data?.message

    if (status === 401) {
      window.alert("Invalid email or password.")
    } else {
      window.alert(
        serverMessage || "Unable to login. Please try again."
      )
    }

    console.error("Login error:", err.response?.data || err.message)
  }
}
</script>
