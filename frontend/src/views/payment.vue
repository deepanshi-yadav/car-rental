<template>
<div class="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
    <div class="container mx-auto px-4 py-20">
      <div class="text-center mb-16">
        <h1 class="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
          Complete Your Booking
        </h1>
        <p class="text-xl text-gray-600 max-w-2xl mx-auto">
          Secure payment for {{ carName }}
        </p>
      </div>

      <div class="max-w-md mx-auto bg-white rounded-2xl shadow-2xl p-8">
        <h2 class="text-2xl font-bold text-center mb-8">
          Payment Details
        </h2>

        <!-- BOOKING SUMMARY -->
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
            <p class="text-3xl font-bold text-blue-600">
              ₹{{ totalPrice }}
            </p>
          </div>
        </div>

        <!-- CARD FORM (for demo feel) -->
        <div class="space-y-4">
          <input 
            v-model="name" 
            placeholder="Card Holder Name" 
            class="w-full border border-gray-300 p-4 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent" 
          />
          <input 
            v-model="cardNumber" 
            placeholder="Card Number" 
            maxlength="19" 
            class="w-full border border-gray-300 p-4 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent" 
            @input="formatCardNumber"
          />
          <div class="grid grid-cols-2 gap-4">
            <input 
              v-model="expiry" 
              placeholder="MM/YY" 
              class="border border-gray-300 p-4 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent" 
            />
            <input 
              v-model="cvv" 
              type="password" 
              placeholder="CVV" 
              class="border border-gray-300 p-4 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent" 
            />
          </div>
        </div>

<button 
          @click="payNow"
          :disabled="loading"
          class="bg-green-600 text-white w-full py-3 rounded-xl font-bold disabled:opacity-50 disabled:cursor-not-allowed mt-6"
        >
          {{ loading ? 'Processing...' : 'Pay Now' }}
        </button>
      </div>
    </div>
  </div>

</template>

<script setup>
import { useRoute, useRouter } from "vue-router"
import { ref } from "vue"
import { useToastStore } from '@/stores/toast.js'
import axios from 'axios'

const route = useRoute()
const router = useRouter()
const toastStore = useToastStore()
const loading = ref(false)

// Booking data from query params
const carName = ref(route.query.carName || "")
const days = ref(Number(route.query.days) || 1)
const totalPrice = ref(Number(route.query.totalPrice) || 0)
const bookingId = ref(route.query.bookingId || '')

// Card form - consistent vars
const name = ref("")
const cardNumber = ref("")
const expiry = ref("")
const cvv = ref("")

const formatCardNumber = (e) => {
  let value = e.target.value.replace(/\s/g, '').replace(/[^0-9]/gi, '')
  const formatted = value.match(/.{1,4}/g)?.join(' ') || value
  e.target.value = formatted
  cardNumber.value = formatted
}

const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    if (document.getElementById('razorpay-script')) {
      resolve(true)
      return
    }
    const script = document.createElement('script')
    script.id = 'razorpay-script'
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.onload = () => resolve(true)
    script.onerror = () => resolve(false)
    document.body.appendChild(script)
  })
}

const payNow = async () => {
  // Validation
  if (!name.value.trim() || !cardNumber.value.trim() || !expiry.value.trim() || !cvv.value.trim()) {
    toastStore.showToast('Please fill all card details', 'error')
    return
  }
  if (!bookingId.value) {
    toastStore.showToast('No booking ID found. Cannot process payment.', 'error')
    return
  }

  loading.value = true
  try {
    // 1. Get Razorpay key from backend
    const keyRes = await axios.get(import.meta.env.VITE_API_URL + '/api/payments/key')
    const razorpayKey = keyRes.data.key

    // 2. Create Razorpay order
    const orderRes = await axios.post(import.meta.env.VITE_API_URL + '/api/payments/create-order', {
      amount: totalPrice.value
    }, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem('token')}`
      }
    })

    const { id: order_id, amount, currency } = orderRes.data

    // 3. Load Razorpay script
    const loaded = await loadRazorpayScript()
    if (!loaded) {
      toastStore.showToast('Failed to load payment gateway', 'error')
      loading.value = false
      return
    }

    // 4. Open Razorpay checkout
    const options = {
      key: razorpayKey,
      amount: amount,
      currency: currency,
      name: 'Rentify Car Rental',
      description: `Payment for ${carName.value}`,
      order_id: order_id,
      handler: async function (response) {
        try {
          // 5. Verify payment on backend
          const verifyRes = await axios.post(import.meta.env.VITE_API_URL + '/api/payments/verify', {
            bookingId: bookingId.value,
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature
          }, {
            headers: {
              Authorization: `Bearer ${localStorage.getItem('token')}`
            }
          })
          toastStore.showToast('Payment successful! Booking confirmed.', 'success')
          router.push('/myvehicle')
        } catch (err) {
          console.error('Verify error:', err)
          toastStore.showToast(err.response?.data?.message || 'Payment verification failed', 'error')
        }
      },
      prefill: {
        name: name.value,
        email: 'user@example.com',
        contact: '9999999999'
      },
      theme: {
        color: '#16a34a'
      },
      modal: {
        ondismiss: function() {
          loading.value = false
          toastStore.showToast('Payment cancelled', 'error')
        }
      }
    }

    const rzp = new window.Razorpay(options)
    rzp.open()
  } catch (error) {
    console.error('Payment error:', error)
    const msg = error.response?.data?.message || 'Payment failed. Please try again.'
    toastStore.showToast(msg, 'error')
  } finally {
    loading.value = false
  }
}

</script>

