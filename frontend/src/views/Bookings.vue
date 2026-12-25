
<template>
  <div class="min-h-screen bg-gray-100 py-10">
    <div class="max-w-4xl mx-auto bg-white p-8 rounded-xl shadow">
      <h1 class="text-3xl font-bold text-center mb-6">
        Book Your Vehicle
      </h1>

      <div v-if="!vehicleId" class="text-center">
        <h2 class="text-xl font-bold mb-4">No Vehicle Selected</h2>
        <button
          @click="goToVehicles"
          class="bg-black text-white px-5 py-2 rounded"
        >
          Browse Vehicles
        </button>
      </div>

      <div v-else>
        <img
          :src="carImage"
          class="w-full h-60 object-cover mb-4 rounded"
          alt="Vehicle"
        />

        <h2 class="text-2xl font-bold mb-2">{{ carName }}</h2>
        <p class="mb-4">₹{{ carPrice }}/day</p>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              Pickup Date
            </label>
            <input
              v-model="pickupDate"
              type="date"
              class="border p-3 rounded-lg w-full"
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              Pickup Time
            </label>

            <div class="flex gap-2">
              <select
                v-model="pickupHour"
                class="border p-3 rounded-lg w-full"
              >
                <option v-for="hour in hours" :key="hour" :value="hour">
                  {{ hour }}
                </option>
              </select>

              <select
                v-model="pickupMinute"
                class="border p-3 rounded-lg w-full"
              >
                <option v-for="minute in minutes" :key="minute" :value="minute">
                  {{ minute }}
                </option>
              </select>

              <select
                v-model="pickupPeriod"
                class="border p-3 rounded-lg"
              >
                <option value="AM">AM</option>
                <option value="PM">PM</option>
              </select>
            </div>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              Return Date
            </label>
            <input
              v-model="returnDate"
              type="date"
              class="border p-3 rounded-lg w-full"
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              Return Time
            </label>

            <div class="flex gap-2">
              <select
                v-model="returnHour"
                class="border p-3 rounded-lg w-full"
              >
                <option v-for="hour in hours" :key="hour" :value="hour">
                  {{ hour }}
                </option>
              </select>

              <select
                v-model="returnMinute"
                class="border p-3 rounded-lg w-full"
              >
                <option v-for="minute in minutes" :key="minute" :value="minute">
                  {{ minute }}
                </option>
              </select>

              <select
                v-model="returnPeriod"
                class="border p-3 rounded-lg"
              >
                <option value="AM">AM</option>
                <option value="PM">PM</option>
              </select>
            </div>
          </div>
        </div>

        <input
          v-model="location"
          placeholder="Pickup Location"
          class="w-full border p-3 rounded-lg mb-6"
        />

        <div class="bg-blue-50 p-4 rounded-lg mb-6">
          <p class="font-bold">Rental Days: {{ days }}</p>

          <p class="text-2xl font-bold text-blue-600">
            Total: ₹{{ totalPrice }}
          </p>
        </div>

        <button
          @click="confirmBooking"
          class="bg-blue-600 hover:bg-blue-700 text-white w-full py-2 rounded"
        >
          Confirm & proceed to payment
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from "vue"
import { useRoute, useRouter } from "vue-router"
import { useAuthStore } from '@/stores/auth.js'
import { useToastStore } from '@/stores/toast.js'
import axios from 'axios'

const route = useRoute()
const router = useRouter()

const authStore = useAuthStore()
const toastStore = useToastStore()

const vehicleId = route.query.vehicleId
const carName = route.query.name || ""
const carPrice = Number(route.query.price) || 0
const carImage = route.query.image || "https://via.placeholder.com/400x300"

const pickupDate = ref("")
const returnDate = ref("")
const location = ref("")

// Local date in YYYY-MM-DD format
const getLocalDate = () => {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, "0")
  const day = String(now.getDate()).padStart(2, "0")

  return `${year}-${month}-${day}`
}

const today = getLocalDate()

// 12-hour time options
const hours = Array.from({ length: 12 }, (_, i) =>
  String(i + 1).padStart(2, '0')
)

const minutes = Array.from({ length: 60 }, (_, i) =>
  String(i).padStart(2, '0')
)

const pickupHour = ref("09")
const pickupMinute = ref("00")
const pickupPeriod = ref("AM")

const returnHour = ref("06")
const returnMinute = ref("00")
const returnPeriod = ref("PM")

// Convert AM/PM time into 24-hour format
const convertTo24Hour = (hour, minute, period) => {
  let h = Number(hour)

  if (period === "AM") {
    if (h === 12) h = 0
  } else if (h !== 12) {
    h += 12
  }

  return `${String(h).padStart(2, '0')}:${minute}`
}

const pickupTime = computed(() =>
  convertTo24Hour(
    pickupHour.value,
    pickupMinute.value,
    pickupPeriod.value
  )
)

const returnTime = computed(() =>
  convertTo24Hour(
    returnHour.value,
    returnMinute.value,
    returnPeriod.value
  )
)

// Calculate rental days
const days = computed(() => {
  if (!pickupDate.value || !returnDate.value) return 0

  const [sy, sm, sd] = pickupDate.value.split("-").map(Number)
  const [ey, em, ed] = returnDate.value.split("-").map(Number)

  const start = Date.UTC(sy, sm - 1, sd)
  const end = Date.UTC(ey, em - 1, ed)

  return Math.max(
    1,
    Math.ceil((end - start) / (1000 * 60 * 60 * 24))
  )
})

const totalPrice = computed(() => carPrice * days.value)

const goToVehicles = () => {
  router.push("/vehicles")
}

// Confirm booking
const confirmBooking = async () => {
  if (!authStore.isLoggedIn) {
    toastStore.showToast('Please login first', 'error')
    router.push('/login')
    return
  }

  if (!vehicleId) {
    toastStore.showToast(
      'No vehicle selected. Please browse vehicles first.',
      'error'
    )
    router.push('/vehicles')
    return
  }

  // Validate dates
  if (
    !pickupDate.value ||
    !returnDate.value ||
    pickupDate.value < today ||
    returnDate.value < pickupDate.value
  ) {
    window.alert("Please select a valid pickup or return date.")
    return
  }

  // Same-day return must be later than pickup time
  if (
    pickupDate.value === returnDate.value &&
    returnTime.value <= pickupTime.value
  ) {
    window.alert("Please select a valid pickup or return date.")
    return
  }

  if (!location.value.trim()) {
    toastStore.showToast('Please enter pickup location.', 'error')
    return
  }

  const payload = {
    vehicleId,
    vehicleImage: carImage,
    vehicleName: carName,
    pricePerDay: carPrice,
    days: days.value,
    pickupDate: pickupDate.value,
    pickupTime: pickupTime.value,
    returnDate: returnDate.value,
    returnTime: returnTime.value,
    location: location.value.trim(),
    totalPrice: totalPrice.value
  }

  try {
    const res = await axios.post(
      import.meta.env.VITE_API_URL + '/api/bookings',
      payload,
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`
        }
      }
    )

    toastStore.showToast('Booking confirmed!', 'success')

    router.push({
      path: "/payment",
      query: {
        bookingId: res.data._id,
        carName,
        days: days.value,
        totalPrice: totalPrice.value
      }
    })

  } catch (error) {
    console.error(
      'Booking error:',
      error.response?.data || error.message
    )

    const msg =
      error.response?.data?.message ||
      error.response?.data?.error ||
      'Booking failed'

    toastStore.showToast(msg, 'error')

    if (
      msg === 'Invalid token.' ||
      msg.toLowerCase().includes('token')
    ) {
      authStore.logout()
      router.push('/login')
    }
  }
}
</script>
