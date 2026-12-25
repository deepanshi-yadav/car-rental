
<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-100">
    <div class="bg-white shadow-lg rounded-lg p-8 w-96">
      <h2 class="text-2xl font-bold text-center mb-6">Signup</h2>

      <form @submit.prevent="handleSignup">
        <div class="mb-4">
          <label class="block text-gray-700 mb-2">Name</label>
          <input
            v-model="name"
            type="text"
            placeholder="Enter Name"
            class="w-full border px-4 py-2 rounded-lg"
            required
          />
        </div>

        <div class="mb-4">
          <label class="block text-gray-700 mb-2">Email</label>
          <input
            v-model="email"
            type="email"
            placeholder="Enter Email"
            class="w-full border px-4 py-2 rounded-lg"
            required
          />
        </div>

        <div class="mb-4">
          <label class="block text-gray-700 mb-2">Phone</label>
          <input
            v-model="phone"
            type="tel"
            placeholder="Enter Phone"
            class="w-full border px-4 py-2 rounded-lg"
          />
        </div>

        <div class="mb-4">
          <label class="block text-gray-700 mb-2">Password</label>
          <input
            v-model="password"
            type="password"
            placeholder="Enter Password"
            class="w-full border px-4 py-2 rounded-lg"
            required
          />
        </div>

        <button
          type="submit"
          class="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 px-6 rounded-xl font-semibold shadow-md transition duration-300"
        >
          Signup
        </button>

        <p class="mt-4 text-center text-sm text-gray-600">
          Already have an account?
          <router-link to="/login" class="text-blue-600 hover:underline">
            Login
          </router-link>
        </p>
      </form>
    </div>
  </div>
</template>

<script setup>
import { useAuthStore } from '@/stores/auth.js'
import { useRouter } from 'vue-router'
import { ref } from 'vue'
import axios from 'axios'

const authStore = useAuthStore()
const router = useRouter()

const name = ref('')
const email = ref('')
const phone = ref('')
const password = ref('')

const handleSignup = async () => {
  const cleanName = name.value.trim()
  const cleanEmail = email.value.trim().toLowerCase()
  const cleanPhone = phone.value.trim()

  if (!cleanName || !cleanEmail || !password.value.trim()) {
    window.alert('Please fill all required details.')
    return
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

  if (!emailPattern.test(cleanEmail)) {
    window.alert('Please enter a valid email address.')
    return
  }

  if (cleanPhone && !/^[6-9]\d{9}$/.test(cleanPhone)) {
    window.alert('Please enter a valid 10-digit phone number.')
    return
  }

  try {
    const res = await axios.post(
      import.meta.env.VITE_API_URL + '/api/users',
      {
        name: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        password: password.value
      }
    )

    authStore.login(res.data.user, res.data.token)

    window.alert('Signup successful')
    router.push('/')

  } catch (error) {
    const status = error.response?.status
    const serverMessage =
      error.response?.data?.message ||
      error.response?.data?.error ||
      error.message ||
      ''

    const message = String(serverMessage).toLowerCase()

    if (
      status === 409 ||
      status === 400 ||
      message.includes('already exists') ||
      message.includes('duplicate') ||
      message.includes('e11000') ||
      message.includes('email')
    ) {
      window.alert('Email already exists. Please login.')
    } else {
      window.alert('Signup failed. Please check your details.')
    }

    console.error(
      'Signup error:',
      error.response?.data || error.message
    )
  }
}
</script>
