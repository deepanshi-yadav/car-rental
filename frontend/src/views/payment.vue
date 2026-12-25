
<template>
  <div class="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
    <div class="container mx-auto px-4 py-20">
      <div class="text-center mb-16">
        <h1 class="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
          Complete Your Booking
        </h1>
        <p class="text-xl text-gray-600 max-w-2xl mx-auto">
          Complete your payment for {{ carName }}
        </p>
      </div>

      <div class="max-w-md mx-auto bg-white rounded-2xl shadow-2xl p-8">
        <h2 class="text-2xl font-bold text-center mb-8">Payment Details</h2>

        <div class="mb-8 p-6 bg-gray-50 rounded-xl">
          <div class="flex items-center mb-4">
            <div class="w-16 h-16 bg-blue-100 rounded-lg flex items-center justify-center mr-4">
              <span class="text-2xl">🚗</span>
            </div>
            <div>
              <h3 class="font-bold text-lg">{{ carName }}</h3>
              <p class="text-gray-600">{{ days }} days</p>
            </div>
          </div>

          <div class="text-right">
            <p class="text-3xl font-bold text-blue-600">₹{{ totalPrice }}</p>
          </div>
        </div>

        <div class="p-5 bg-green-50 rounded-xl text-center mb-6">
          <div class="text-4xl text-green-600 mb-3">✓</div>
          <h3 class="font-bold text-green-800 text-lg">Razorpay Test Mode</h3>
          <p class="text-sm text-green-700 mt-2">
            This is a test payment. No real money will be deducted.
          </p>
        </div>

        <button
          @click="payNow"
          :disabled="loading"
          class="bg-green-600 hover:bg-green-700 text-white w-full py-4 rounded-xl font-bold disabled:opacity-50 disabled:cursor-not-allowed transition"
        >
          {{ loading ? 'Processing...' : 'Pay Now' }}
        </button>

        <p class="text-xs text-gray-500 text-center mt-4">
          Secure payment powered by Razorpay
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

const carName = ref(route.query.carName || '')
const days = ref(Number(route.query.days) || 1)
const totalPrice = ref(Number(route.query.totalPrice) || 0)
const bookingId = ref(route.query.bookingId || '')

const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true)
      return
    }

    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.onload = () => resolve(true)
    script.onerror = () => resolve(false)

    document.body.appendChild(script)
  })
}

const payNow = async () => {
  if (!bookingId.value) {
    toastStore.showToast('Booking ID not found.', 'error')
    return
  }

  const token = localStorage.getItem('token')

  if (!token) {
    toastStore.showToast('Please login first.', 'error')
    router.push('/login')
    return
  }

  loading.value = true

  try {
    const scriptLoaded = await loadRazorpayScript()

    if (!scriptLoaded) {
      throw new Error('Unable to load Razorpay checkout. Please try again.')
    }

    const headers = {
      Authorization: `Bearer ${token}`
    }

    // Create order on backend
    const orderResponse = await axios.post(
      `${import.meta.env.VITE_API_URL}/api/payments/create-order`,
      { bookingId: bookingId.value },
      { headers }
    )

    const order = orderResponse.data

    const options = {
      key: order.keyId,
      amount: order.amount,
      currency: order.currency,
      name: 'RentifyCar',
      description: `Car Rental - ${carName.value}`,
      order_id: order.orderId,

      handler: async (response) => {
        try {
          const verifyResponse = await axios.post(
            `${import.meta.env.VITE_API_URL}/api/payments/verify`,
            {
              bookingId: bookingId.value,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature
            },
            { headers }
          )

          toastStore.showToast(
            verifyResponse.data.message || 'Payment successful!',
            'success'
          )

          router.push('/myvehicle')
        } catch (error) {
          console.error('Payment verification error:', error)
          toastStore.showToast(
            error.response?.data?.message || 'Payment verification failed.',
            'error'
          )
        } finally {
          loading.value = false
        }
      },

      modal: {
        ondismiss: () => {
          loading.value = false
        }
      },

      theme: {
        color: '#2563eb'
      }
    }

    const razorpay = new window.Razorpay(options)

    razorpay.on('payment.failed', (response) => {
      console.error('Payment failed:', response.error)
      toastStore.showToast(
        response.error?.description || 'Payment failed. Please try again.',
        'error'
      )
      loading.value = false
    })

    razorpay.open()
  } catch (error) {
    console.error('Payment error:', error)

    toastStore.showToast(
      error.response?.data?.message || error.message || 'Unable to start payment.',
      'error'
    )

    loading.value = false
  }
}
</script>
