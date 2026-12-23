
<template>
  <div class="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
    <div class="container mx-auto px-4 py-20">

      <!-- PAGE HEADING -->
      <div class="text-center mb-16">
        <h1 class="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
          Complete Your Booking
        </h1>

        <p class="text-xl text-gray-600 max-w-2xl mx-auto">
          Complete your demo payment for {{ carName }}
        </p>
      </div>

      <!-- PAYMENT CARD -->
      <div class="max-w-md mx-auto bg-white rounded-2xl shadow-2xl p-8">

        <h2 class="text-2xl font-bold text-center mb-8">
          Payment Details
        </h2>

        <!-- BOOKING SUMMARY -->
        <div class="mb-8 p-6 bg-gray-50 rounded-xl">

          <div class="flex items-center mb-4">
            <div
              class="w-16 h-16 bg-blue-100 rounded-lg flex items-center justify-center mr-4"
            >
              <span class="text-2xl">🚗</span>
            </div>

            <div>
              <h3 class="font-bold text-lg">
                {{ carName }}
              </h3>

              <p class="text-gray-600">
                {{ days }} days
              </p>
            </div>
          </div>

          <div class="text-right">
            <p class="text-3xl font-bold text-blue-600">
              ₹{{ totalPrice }}
            </p>
          </div>

        </div>

        <!-- DEMO PAYMENT INFORMATION -->
        <div class="p-5 bg-green-50 rounded-xl text-center mb-6">

          <div class="text-4xl text-green-600 mb-3">
            ✓
          </div>

          <h3 class="font-bold text-green-800 text-lg">
            Demo Payment Mode
          </h3>

          <p class="text-sm text-green-700 mt-2">
            This is a demonstration payment.
            No real money will be deducted.
          </p>

        </div>

        <!-- PAY BUTTON -->
        <button
          @click="payNow"
          :disabled="loading"
          class="bg-green-600 hover:bg-green-700 text-white w-full py-4 rounded-xl font-bold disabled:opacity-50 disabled:cursor-not-allowed transition"
        >
          {{
            loading
              ? 'Processing Payment...'
              : 'Complete Demo Payment'
          }}
        </button>

        <p class="text-xs text-gray-500 text-center mt-4">
          This payment is only for project demonstration.
        </p>

      </div>
    </div>
  </div>
</template>

<script setup>
import { useRoute, useRouter } from 'vue-router'
import { ref } from 'vue'
import { useToastStore } from '@/stores/toast.js'
import axios from 'axios'

const route = useRoute()
const router = useRouter()
const toastStore = useToastStore()

const loading = ref(false)

// Booking data from query parameters
const carName = ref(route.query.carName || '')
const days = ref(Number(route.query.days) || 1)
const totalPrice = ref(Number(route.query.totalPrice) || 0)
const bookingId = ref(route.query.bookingId || '')

// Demo payment
const payNow = async () => {

  // Check booking ID
  if (!bookingId.value) {
    toastStore.showToast(
      'No booking ID found. Cannot process payment.',
      'error'
    )
    return
  }

  // Check authentication
  const token = localStorage.getItem('token')

  if (!token) {
    toastStore.showToast(
      'Please login first to complete payment.',
      'error'
    )
    return
  }

  loading.value = true

  try {

    // Process demo payment using existing backend API
    const response = await axios.post(
      `${import.meta.env.VITE_API_URL}/api/payments`,
      {
        bookingId: bookingId.value,
        amount: totalPrice.value
      },
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    )

    // Payment successful
    toastStore.showToast(
      response.data.message || 'Demo payment successful!',
      'success'
    )

    // Navigate to bookings
    router.push('/myvehicle')

  } catch (error) {

    console.error('Demo payment error:', error)

    const message =
      error.response?.data?.message ||
      'Payment failed. Please try again.'

    toastStore.showToast(message, 'error')

  } finally {

    loading.value = false

  }
}
</script>
