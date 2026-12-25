
<template>
  <div class="min-h-screen bg-gray-100 py-10">
    <div class="max-w-5xl mx-auto">

      <h1 class="text-4xl font-bold text-center mb-8">
        My Vehicles
      </h1>

      <div v-if="loading" class="text-center mt-20">
        <p class="text-gray-600">Loading your bookings...</p>
      </div>

      <div v-else-if="bookings.length === 0" class="text-center mt-20">
        <h2 class="text-2xl font-bold text-gray-700">
          No Booking Yet
        </h2>
      </div>

      <div v-else class="grid md:grid-cols-2 gap-6">

        <div
          v-for="booking in bookings"
          :key="booking._id"
          class="bg-white p-6 rounded-xl shadow"
        >

          <img
            :src="booking.vehicleImage || 'https://via.placeholder.com/400'"
            class="w-full h-48 object-cover rounded mb-4"
          />

          <h2 class="text-xl font-bold">{{ booking.vehicleName }}</h2>

          <p class="mt-2">Days: {{ booking.days }}</p>
          <p>Pickup: {{ booking.pickupDate }} {{ booking.pickupTime }}</p>
          <p>Return: {{ booking.returnDate }} {{ booking.returnTime }}</p>
          <p>Location: {{ booking.location }}</p>

          <p class="text-green-600 font-bold mt-2">
            ₹{{ booking.totalPrice }}
          </p>

          <p class="mt-3 font-semibold">
            Status:
            <span
              :class="{
                'text-green-600': booking.status === 'paid',
                'text-yellow-600': booking.status === 'pending',
                'text-red-600': booking.status === 'cancelled',
                'text-blue-600': booking.status === 'confirmed'
              }"
            >
              {{ booking.status || 'pending' }}
            </span>
          </p>

          <button
            v-if="booking.status !== 'cancelled'"
            @click="cancelBooking(booking._id)"
            :disabled="cancellingId === booking._id"
            class="mt-5 w-full bg-red-600 hover:bg-red-700 text-white py-3 rounded-lg font-semibold disabled:opacity-50"
          >
            {{ cancellingId === booking._id ? 'Cancelling...' : 'Cancel Booking' }}
          </button>

          <p
            v-else
            class="mt-5 text-center text-red-600 font-semibold"
          >
            Booking Cancelled
          </p>

        </div>

      </div>

    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue"
import { useRouter } from "vue-router"
import { useToastStore } from '@/stores/toast.js'
import axios from 'axios'

const bookings = ref([])
const loading = ref(true)
const cancellingId = ref(null)

const router = useRouter()
const toastStore = useToastStore()

const getBookings = async () => {
  try {
    const token = localStorage.getItem("token")

    if (!token) {
      toastStore.showToast("Please login first", "error")
      router.push("/login")
      return
    }

    const res = await axios.get(
      `${import.meta.env.VITE_API_URL}/api/bookings`,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    )

    bookings.value = res.data
  } catch (err) {
    console.error("Error fetching bookings:", err)
    toastStore.showToast("Error loading bookings", "error")
  } finally {
    loading.value = false
  }
}

const cancelBooking = async (bookingId) => {
  const confirmed = window.confirm(
    "Are you sure you want to cancel this booking?"
  )

  if (!confirmed) return

  cancellingId.value = bookingId

  try {
    const token = localStorage.getItem("token")

    await axios.delete(
      `${import.meta.env.VITE_API_URL}/api/bookings/${bookingId}`,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    )

    toastStore.showToast("Booking cancelled successfully", "success")

    await getBookings()
  } catch (err) {
    console.error("Cancel booking error:", err)

    toastStore.showToast(
      err.response?.data?.message || "Unable to cancel booking",
      "error"
    )
  } finally {
    cancellingId.value = null
  }
}

onMounted(getBookings)
</script>
