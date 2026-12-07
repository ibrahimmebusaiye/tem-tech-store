
'use client'

import React, { useState, useEffect, useMemo, useRef } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useCart } from '../component/CartProvider'
import { apiRequest } from '../../lib/admin-api'

const formatPrice = (price) =>
  `₦${Number(price || 0).toLocaleString('en-NG')}`

const normalize = (value) =>
  String(value || '').trim().toLowerCase()

// The state list is local so it never depends on delivery-city records.
const NIGERIAN_STATES = [
  'Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa',
  'Benue', 'Borno', 'Cross River', 'Delta', 'Ebonyi', 'Edo',
  'Ekiti', 'Enugu', 'FCT', 'Gombe', 'Imo', 'Jigawa', 'Kaduna',
  'Kano', 'Katsina', 'Kebbi', 'Kogi', 'Kwara', 'Lagos', 'Nasarawa',
  'Niger', 'Ogun', 'Ondo', 'Osun', 'Oyo', 'Plateau', 'Rivers',
  'Sokoto', 'Taraba', 'Yobe', 'Zamfara',
]

function extractArray(response) {
  if (Array.isArray(response)) return response
  if (!response || typeof response !== 'object') return []

  const candidates = [
    response.items,
    response.results,
    response.locations,
    response.data,
    response.data?.items,
    response.data?.results,
    response.data?.locations,
  ]

  return candidates.find(Array.isArray) || []
}

function buildLgaDirectory(data) {
  // Support both a state-to-LGA object and the Open Admin Data flat API.
  if (data && typeof data === 'object' && !Array.isArray(data)) {
    const directMap = data.data && typeof data.data === 'object' ? data.data : data
    const hasStateLists = Object.values(directMap).some(
      (value) => Array.isArray(value) && value.every((entry) => typeof entry === 'string')
    )
    if (hasStateLists) return directMap
  }

  const rows = extractArray(data)
  const directory = {}

  for (const row of rows) {
    const lgaName = typeof row?.name === 'string'
      ? row.name
      : row?.name?.en || row?.name?.local

    const ancestorState = Array.isArray(row?.ancestors)
      ? row.ancestors.find((ancestor) =>
          ancestor?.level === 1 ||
          normalize(ancestor?.level_name?.en || ancestor?.level_name) === 'state'
        )
      : null

    const parentName = typeof row?.parent?.name === 'string'
      ? row.parent.name
      : row?.parent?.name?.en || row?.parent?.name?.local

    const ancestorStateName = typeof ancestorState?.name === 'string'
      ? ancestorState.name
      : ancestorState?.name?.en || ancestorState?.name?.local

    const stateName =
      ancestorStateName ||
      parentName ||
      row?.state?.name?.en ||
      row?.state?.name?.local ||
      row?.state

    if (!lgaName || typeof stateName !== 'string') continue

    if (!directory[stateName]) directory[stateName] = []
    directory[stateName].push(String(lgaName).trim())
  }

  for (const stateName of Object.keys(directory)) {
    directory[stateName] = [...new Set(directory[stateName])]
  }

  return directory
}

function hasCoordinates(latitude, longitude) {
  return (
    latitude !== null && latitude !== undefined && latitude !== '' &&
    longitude !== null && longitude !== undefined && longitude !== '' &&
    Number.isFinite(Number(latitude)) &&
    Number.isFinite(Number(longitude))
  )
}

// Calculate distance between two coordinates in kilometres.
function getDistanceKm(lat1, lon1, lat2, lon2) {
  const earthRadius = 6371
  const toRadians = (value) => (value * Math.PI) / 180

  const latitudeDifference = toRadians(lat2 - lat1)
  const longitudeDifference = toRadians(lon2 - lon1)

  const a =
    Math.sin(latitudeDifference / 2) ** 2 +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(longitudeDifference / 2) ** 2

  return (
    2 *
    earthRadius *
    Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  )
}

export default function CheckoutPage() {
  const { cartItems, cartTotal, isLoaded, clearCart } = useCart()
  const router = useRouter()
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  const [loading, setLoading] = useState(false)
  const [initializing, setInitializing] = useState(true)
  const [error, setError] = useState('')
  const [isEngineer, setIsEngineer] = useState(false)

  const [cities, setCities] = useState([])
  const [zones, setZones] = useState([])
  const [pickupPoints, setPickupPoints] = useState([])
  const [lgaDirectory, setLgaDirectory] = useState({})
  const [lgaDirectoryError, setLgaDirectoryError] = useState('')

  const [customer, setCustomer] = useState({
    fullName: '',
    phone: '',
    email: '',
    state: '',
    lga: '',
    city: '',
    address: '',
    pickupPointId: '',
    instructions: '',
  })

  const [quote, setQuote] = useState(null)

  const quoteRequestId = useRef(0)

  // --------------------------------------------------
  // 1. LOAD DELIVERY DATA
  // --------------------------------------------------

  useEffect(() => {
    let cancelled = false

    async function initializeCheckout() {
      try {
        const sessionRaw = sessionStorage.getItem('temtech_session')

        if (!sessionRaw) {
          throw new Error('Please log in before proceeding to checkout.')
        }

        const session = JSON.parse(sessionRaw)

        if (!session.accessToken) {
          throw new Error('Your login session has expired. Please log in again.')
        }

        setIsEngineer(
          Array.isArray(session.roles) &&
          session.roles.includes('engineer')
        )

        const token = session.accessToken

        const results = await Promise.allSettled([
          apiRequest('/delivery/locations/cities', { token }),
          apiRequest('/delivery/zones', { token }),
          apiRequest('/delivery/pickup-points', { token }),
        ])

        if (cancelled) return

        const [citiesResult, zonesResult, parksResult] = results

        if (citiesResult.status === 'fulfilled') {
          setCities(extractArray(citiesResult.value))
        } else {
          console.error('Unable to load TEM-TECH city catalogue:', citiesResult.reason)
          setError('The city catalogue could not be loaded. Please refresh or contact support.')
        }

        if (zonesResult.status === 'fulfilled') {
          setZones(extractArray(zonesResult.value))
        } else {
          console.error('Unable to load delivery zones:', zonesResult.reason)
        }

        if (parksResult.status === 'fulfilled') {
          setPickupPoints(extractArray(parksResult.value))
        } else {
          console.error('Unable to load pickup points:', parksResult.reason)
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Unable to load delivery information.')
        }
      } finally {
        if (!cancelled) setInitializing(false)
      }
    }

    initializeCheckout()

    return () => {
      cancelled = true
    }
  }, [router])

  // Load the complete Nigerian LGA directory independently of the TEM-TECH
  // delivery-city catalogue. This keeps the LGA dropdown usable even before
  // an admin has configured cities for a particular location.
  useEffect(() => {
    if (!isAuthenticated) return
    let cancelled = false

    async function loadLgaDirectory() {
      try {
        const response = await fetch(
          'https://api.openadmindata.org/api/v1/ng/lga.json',
          { cache: 'force-cache' }
        )

        if (!response.ok) {
          throw new Error(`LGA directory request failed (${response.status})`)
        }

        const data = await response.json()
        const directory = buildLgaDirectory(data)
        if (!directory || Object.keys(directory).length === 0) {
          throw new Error('The LGA directory returned no usable state/LGA records.')
        }

        if (!cancelled) setLgaDirectory(directory)
      } catch (err) {
        console.error('Unable to load Nigerian LGA directory:', err)
        if (!cancelled) {
          setLgaDirectoryError('The LGA directory is temporarily unavailable. Please refresh the page.')
        }
      }
    }

    loadLgaDirectory()
    return () => { cancelled = true }
  }, [isAuthenticated])

  // --------------------------------------------------
  // 2. BUILD LOCATION OPTIONS
  // --------------------------------------------------

  const availableStates = NIGERIAN_STATES

  const availableLGAs = useMemo(() => {
    if (!customer.state) return []

    // Some datasets label FCT as 'Federal Capital Territory'.
    const stateCandidates = customer.state === 'FCT'
      ? ['FCT', 'Federal Capital Territory']
      : customer.state === 'Nasarawa'
        ? ['Nasarawa', 'Nassarawa']
        : [customer.state]

    const sourceState = stateCandidates.find((name) => Array.isArray(lgaDirectory[name]))
    const directoryList = sourceState ? lgaDirectory[sourceState] : null
    if (Array.isArray(directoryList) && directoryList.length) {
      return [...new Set(directoryList.map((value) => String(value).trim()).filter(Boolean))]
        .sort((a, b) => a.localeCompare(b))
    }

    // Fallback to LGAs already represented in the admin-managed city list.
    return [...new Set(
      cities
        .filter((item) =>
          item.is_active !== false &&
          normalize(item.state) === normalize(customer.state)
        )
        .map((item) => item.lga)
        .filter(Boolean)
    )].sort((a, b) => a.localeCompare(b))
  }, [lgaDirectory, cities, customer.state])

  const availableCities = useMemo(() => {
    if (!customer.state || !customer.lga) return []

    return cities
      .filter((item) =>
        item.is_active !== false &&
        normalize(item.state) === normalize(customer.state) &&
        normalize(item.lga) === normalize(customer.lga)
      )
      .sort((a, b) => String(a.city || '').localeCompare(String(b.city || '')))
  }, [cities, customer.state, customer.lga])

  const selectedCity = useMemo(() => {
    return cities.find((item) =>
      item.is_active !== false &&
      normalize(item.state) === normalize(customer.state) &&
      normalize(item.lga) === normalize(customer.lga) &&
      normalize(item.city) === normalize(customer.city)
    ) || null
  }, [cities, customer.state, customer.lga, customer.city])

  // --------------------------------------------------
  // 3. FIND THE CORRECT DELIVERY ZONE
  // --------------------------------------------------

  const matchingZones = useMemo(() => {
    if (!customer.state || !customer.lga || !customer.city) {
      return []
    }

    return zones.filter((zone) => {
      if (zone.is_active === false) return false

      const sameCountry =
        normalize(zone.country) === 'nigeria'

      const sameState =
        normalize(zone.state) === normalize(customer.state)

      const sameCity =
        normalize(zone.city) === normalize(customer.city)

      const sameLGA =
        !zone.lga ||
        normalize(zone.lga) === normalize(customer.lga)

      return sameCountry && sameState && sameCity && sameLGA
    })
  }, [zones, customer.state, customer.lga, customer.city])

  const selectedZone = useMemo(() => {
    if (!matchingZones.length) return null

    // Prefer an LGA-specific zone over a general city zone.
    return [...matchingZones].sort((a, b) => {
      const aSpecific = a.lga ? 1 : 0
      const bSpecific = b.lga ? 1 : 0
      return bSpecific - aSpecific
    })[0]
  }, [matchingZones])

  const isHomeDelivery =
    selectedZone?.delivery_method === 'home_delivery'

  const isParkToPark =
    selectedZone?.delivery_method === 'park_to_park'

  // --------------------------------------------------
  // 4. FIND THE THREE NEAREST APPROVED PARKS
  // --------------------------------------------------

  const availablePickupPoints = useMemo(() => {
    if (
      !isParkToPark ||
      !selectedZone ||
      !selectedCity ||
      !customer.state ||
      !customer.lga
    ) {
      return []
    }

    const cityLatitude = Number(selectedCity.latitude)
    const cityLongitude = Number(selectedCity.longitude)

    if (!hasCoordinates(selectedCity.latitude, selectedCity.longitude)) {
      return []
    }

    return pickupPoints
      .filter((park) => {
        const parkLatitude = Number(park.latitude)
        const parkLongitude = Number(park.longitude)

        return (
          park.is_approved === true &&
          park.is_active === true &&
          Number(park.delivery_zone_id) === Number(selectedZone.id) &&
          normalize(park.state) === normalize(customer.state) &&
          normalize(park.lga) === normalize(customer.lga) &&
          Number.isFinite(parkLatitude) &&
          Number.isFinite(parkLongitude)
        )
      })
      .map((park) => {
        const distance = getDistanceKm(
          cityLatitude,
          cityLongitude,
          Number(park.latitude),
          Number(park.longitude)
        )

        return {
          ...park,
          distance_km: distance,
        }
      })
      .sort((a, b) => a.distance_km - b.distance_km)
      .slice(0, 3)
  }, [
    pickupPoints,
    selectedZone,
    selectedCity,
    customer.state,
    customer.lga,
    isParkToPark,
  ])

  const hasCityCoordinates = Boolean(
    selectedCity && hasCoordinates(selectedCity.latitude, selectedCity.longitude)
  )

  // --------------------------------------------------
  // 5. HANDLE CUSTOMER LOCATION CHANGES
  // --------------------------------------------------

  function updateCustomer(event) {
    const { name, value } = event.target

    setCustomer((previous) => {
      const updated = {
        ...previous,
        [name]: value,
      }

      if (name === 'state') {
        updated.lga = ''
        updated.city = ''
        updated.address = ''
        updated.pickupPointId = ''
      }

      if (name === 'lga') {
        updated.city = ''
        updated.address = ''
        updated.pickupPointId = ''
      }

      if (name === 'city') {
        updated.address = ''
        updated.pickupPointId = ''
      }

      if (name === 'pickupPointId') {
        updated.address = ''
      }

      return updated
    })

    setQuote(null)
    setError('')
  }

  // --------------------------------------------------
  // 6. AUTOMATICALLY REQUEST DELIVERY QUOTE
  // --------------------------------------------------

  useEffect(() => {
    const requestId = ++quoteRequestId.current

    async function fetchQuote() {
      const hasCustomerDetails =
        customer.fullName.trim() &&
        customer.phone.trim() &&
        customer.state &&
        customer.lga &&
        customer.city &&
        selectedZone

      const hasDeliveryDetails = isHomeDelivery
        ? customer.address.trim()
        : isParkToPark
          ? customer.pickupPointId
          : false

      if (!hasCustomerDetails || !hasDeliveryDetails) {
        setQuote(null)
        setLoading(false)
        return
      }

      setLoading(true)
      setError('')
      setQuote(null)

      try {
        const sessionRaw = sessionStorage.getItem('temtech_session')

        if (!sessionRaw) {
          throw new Error('Please log in again to continue.')
        }

        const session = JSON.parse(sessionRaw)

        const payload = {
          delivery_method: selectedZone.delivery_method,
          recipient_name: customer.fullName.trim(),
          recipient_phone: customer.phone.trim(),

          address_line: isHomeDelivery
            ? customer.address.trim()
            : null,

          state: customer.state,
          city: customer.city,
          lga: customer.lga,
          country: 'Nigeria',

          delivery_instructions:
            customer.instructions.trim() || null,
        }

        if (isParkToPark) {
          payload.pickup_point_id = Number(customer.pickupPointId)
        }

        const response = await apiRequest('/delivery/quotes', {
          method: 'POST',
          token: session.accessToken,
          body: JSON.stringify(payload),
        })

        if (requestId !== quoteRequestId.current) return

        if (response?.status === 'manual_review') {
          setError(
            'Your delivery requires manual review. Please contact support.'
          )
          setQuote(null)
        } else {
          setQuote(response)
        }
      } catch (err) {
        if (requestId !== quoteRequestId.current) return

        setError(
          err.message || 'Unable to calculate your delivery fee.'
        )
        setQuote(null)
      } finally {
        if (requestId === quoteRequestId.current) {
          setLoading(false)
        }
      }
    }

    const timeoutId = setTimeout(fetchQuote, 800)

    return () => clearTimeout(timeoutId)
  }, [
    customer.fullName,
    customer.phone,
    customer.address,
    customer.pickupPointId,
    customer.state,
    customer.lga,
    customer.city,
    customer.instructions,
    selectedZone,
    isHomeDelivery,
    isParkToPark,
  ])

  // --------------------------------------------------
  // 7. PLACE ORDER AND INITIALIZE PAYMENT
  // --------------------------------------------------

  async function handlePlaceOrder() {
    if (!quote || loading || !cartItems.length) return

    setLoading(true)
    setError('')

    try {
      const sessionRaw = sessionStorage.getItem('temtech_session')

        if (!sessionRaw) {
          sessionStorage.setItem('temtech_auth_next', '/checkout')
          router.replace('/login?next=%2Fcheckout')
          return
        }

        let session

        try {
          session = JSON.parse(sessionRaw)
        } catch {
          sessionStorage.removeItem('temtech_session')
          sessionStorage.setItem('temtech_auth_next', '/checkout')
          router.replace('/login?next=%2Fcheckout')
          return
        }

        if (!session.accessToken) {
          sessionStorage.removeItem('temtech_session')
          sessionStorage.setItem('temtech_auth_next', '/checkout')
          router.replace('/login?next=%2Fcheckout')
          return
        }

      setIsAuthenticated(true)

      const orderResponse = await apiRequest('/orders/checkout', {
        method: 'POST',
        token: session.accessToken,
        body: JSON.stringify(orderPayload),
      })

      const paymentResponse = await apiRequest(
        `/payments/orders/${orderResponse.id}/paystack/initialize`,
        {
          method: 'POST',
          token: session.accessToken,
          body: JSON.stringify({
            idempotency_key: `pay-${Date.now()}`,
          }),
        }
      )

      if (!paymentResponse.authorization_url) {
        throw new Error('Payment authorization link was not returned.')
      }

      clearCart()
      window.location.href = paymentResponse.authorization_url
    } catch (err) {
      setError(
        err.message || 'Unable to complete your order. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  // --------------------------------------------------
  // 8. LOADING AND EMPTY CART
  // --------------------------------------------------

  if (!isLoaded || initializing) {
    return (
      <div className="p-20 text-center">
        Loading checkout...
      </div>
    )
  }

  if (!cartItems.length) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center bg-neutral-50 px-5 py-16">
        <div className="max-w-lg rounded-2xl border border-neutral-200 bg-white p-8 text-center shadow-sm sm:p-12">
          <h1 className="mt-5 text-2xl font-extrabold text-neutral-950">
            Your cart is empty
          </h1>

          <Link
            href="/shop"
            className="mt-7 inline-flex rounded-lg bg-red-700 px-6 py-3 font-bold text-white"
          >
            Return to Shop
          </Link>
        </div>
      </main>
    )
  }

  // --------------------------------------------------
  // 9. CHECKOUT UI
  // --------------------------------------------------

  return (
    <main className="min-h-screen bg-neutral-50 text-neutral-900">

      <section className="bg-black px-5 py-12 text-white sm:px-8 sm:py-16">
        <div className="mx-auto max-w-7xl">
          <h1 className="mt-4 text-3xl font-black sm:text-4xl">
            Checkout
          </h1>

          <p className="mt-2 text-sm text-neutral-300">
            Complete your delivery details to place your order.
          </p>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl grid-cols-1 items-start gap-8 px-5 py-10 sm:px-8 lg:grid-cols-3 lg:py-14">

        <div className="space-y-8 lg:col-span-2">

          <section className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm sm:p-7">

            <div className="mb-6">
              <h2 className="text-xl font-extrabold">
                Delivery Details
              </h2>
              <p className="mt-1 text-sm text-neutral-500">
                Enter your details and select your delivery location.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">

              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-semibold">
                  Full Name *
                </label>

                <input
                  name="fullName"
                  type="text"
                  required
                  value={customer.fullName}
                  onChange={updateCustomer}
                  className="w-full rounded-lg border border-neutral-300 px-4 py-3 outline-none focus:border-red-600"
                  placeholder="Enter your full name"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Phone Number *
                </label>

                <input
                  name="phone"
                  type="tel"
                  required
                  value={customer.phone}
                  onChange={updateCustomer}
                  className="w-full rounded-lg border border-neutral-300 px-4 py-3 outline-none focus:border-red-600"
                  placeholder="Enter phone number"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Email Address
                </label>

                <input
                  name="email"
                  type="email"
                  value={customer.email}
                  onChange={updateCustomer}
                  className="w-full rounded-lg border border-neutral-300 px-4 py-3 outline-none focus:border-red-600"
                  placeholder="Email address"
                />
              </div>

              {/* STATE */}

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  State *
                </label>

                <select
                  name="state"
                  required
                  value={customer.state}
                  onChange={updateCustomer}
                  className="w-full cursor-pointer appearance-auto rounded-lg border border-neutral-300 bg-white px-4 py-3 text-neutral-900 outline-none focus:border-red-600 focus:ring-2 focus:ring-red-100"
                >
                  <option value="">Select State</option>

                  {availableStates.map((state) => (
                    <option key={state} value={state}>
                      {state}
                    </option>
                  ))}
                </select>
              </div>

              {/* LGA */}

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Local Government *
                </label>

                <select
                  name="lga"
                  required
                  disabled={!customer.state}
                  value={customer.lga}
                  onChange={updateCustomer}
                  className="w-full cursor-pointer appearance-auto rounded-lg border border-neutral-300 bg-white px-4 py-3 text-neutral-900 outline-none focus:border-red-600 focus:ring-2 focus:ring-red-100 disabled:cursor-not-allowed disabled:bg-neutral-100"
                >
                  <option value="">Select LGA</option>

                  {availableLGAs.map((lga) => (
                    <option key={lga} value={lga}>
                      {lga}
                    </option>
                  ))}
                </select>
                {customer.state && availableLGAs.length === 0 && (
                  <p className="mt-2 text-xs text-amber-700">
                    {lgaDirectoryError || 'Loading local governments...'}
                  </p>
                )}
              </div>

              {/* CITY */}

              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-semibold">
                  City *
                </label>

                <select
                  name="city"
                  required
                  disabled={!customer.lga}
                  value={customer.city}
                  onChange={updateCustomer}
                  className="w-full cursor-pointer appearance-auto rounded-lg border border-neutral-300 bg-white px-4 py-3 text-neutral-900 outline-none focus:border-red-600 focus:ring-2 focus:ring-red-100 disabled:cursor-not-allowed disabled:bg-neutral-100"
                >
                  <option value="">Select City</option>

                  {availableCities.map((item) => (
                    <option key={item.id} value={item.city}>
                      {item.city}
                    </option>
                  ))}
                </select>
                {customer.lga && availableCities.length === 0 && (
                  <p className="mt-2 text-xs text-amber-700">
                    No active city has been configured for this LGA yet. Please contact TEM-TECH support.
                  </p>
                )}
              </div>

              {/* DELIVERY ZONE STATUS */}

              {customer.city && (
                <div className="sm:col-span-2">

                  {!selectedZone ? (
                    <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                      Delivery is not currently configured for this location.
                      Please contact support.
                    </div>
                  ) : (
                    <div className="rounded-lg border border-green-200 bg-green-50 p-4">
                      <p className="text-sm font-bold text-green-800">
                        Delivery available
                      </p>

                      <p className="mt-1 text-sm text-green-700">
                        {selectedZone.delivery_method === 'home_delivery'
                          ? 'Home delivery is available for this location.'
                          : 'Park-to-park delivery is available for this location.'}
                      </p>
                    </div>
                  )}

                </div>
              )}

              {/* HOME DELIVERY ADDRESS */}

              {customer.city && isHomeDelivery && (
                <div className="sm:col-span-2 rounded-xl border border-green-200 bg-green-50 p-4">

                  <label className="mb-2 block text-sm font-bold text-green-800">
                    Street Address *
                  </label>

                  <input
                    name="address"
                    type="text"
                    required
                    value={customer.address}
                    onChange={updateCustomer}
                    placeholder="Enter your house number and street"
                    className="w-full rounded-lg border border-green-300 bg-white px-4 py-3 outline-none focus:border-green-600"
                  />

                  <p className="mt-2 text-xs text-green-700">
                    Enter the address where you want your order delivered.
                  </p>

                </div>
              )}

              {/* PARK-TO-PARK */}

              {customer.city && isParkToPark && (
                <div className="sm:col-span-2 rounded-xl border border-blue-200 bg-blue-50 p-4">

                  <label className="mb-2 block text-sm font-bold text-blue-900">
                    Select One of the Three Nearest Parks *
                  </label>

                  {!hasCityCoordinates ? (
                    <div className="rounded-lg border border-amber-200 bg-white p-4 text-sm text-amber-800">
                      Reference coordinates have not been configured for this
                      city yet. Please contact support.
                    </div>
                  ) : availablePickupPoints.length === 0 ? (
                    <div className="rounded-lg border border-blue-200 bg-white p-4 text-sm text-blue-800">
                      No approved and active parks were found in {customer.lga}.
                      Please contact support.
                    </div>
                  ) : (
                    <div className="space-y-3">

                      {availablePickupPoints.map((park, index) => (
                        <label
                          key={park.id}
                          className={`flex cursor-pointer items-start gap-3 rounded-lg border p-4 transition ${
                            customer.pickupPointId === String(park.id)
                              ? 'border-blue-600 bg-blue-100'
                              : 'border-blue-200 bg-white hover:border-blue-400'
                          }`}
                        >

                          <input
                            type="radio"
                            name="pickupPointId"
                            value={String(park.id)}
                            checked={
                              customer.pickupPointId === String(park.id)
                            }
                            onChange={updateCustomer}
                            className="mt-1 h-4 w-4"
                          />

                          <div className="min-w-0 flex-1">

                            <div className="flex flex-wrap items-center justify-between gap-2">

                              <p className="text-sm font-bold text-blue-900">
                                {index + 1}. {park.name}
                              </p>

                              <span className="rounded-full bg-blue-100 px-2 py-1 text-xs font-bold text-blue-800">
                                {park.distance_km.toFixed(1)} km away
                              </span>

                            </div>

                            <p className="mt-1 text-xs text-blue-700">
                              {park.address_line}
                            </p>

                            <p className="mt-1 text-xs text-neutral-500">
                              {park.city}, {park.lga}
                            </p>

                          </div>

                        </label>
                      ))}

                    </div>
                  )}

                </div>
              )}

              {/* INSTRUCTIONS */}

              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-semibold">
                  Additional Instructions
                </label>

                <textarea
                  name="instructions"
                  rows={3}
                  value={customer.instructions}
                  onChange={updateCustomer}
                  placeholder="Any helpful delivery information..."
                  className="w-full resize-y rounded-lg border border-neutral-300 px-4 py-3 outline-none focus:border-red-600"
                />
              </div>

            </div>
          </section>

        </div>

        {/* ORDER SUMMARY */}

        <aside className="h-fit rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm lg:sticky lg:top-6 sm:p-7">

          <h2 className="text-xl font-extrabold">
            Order Summary
          </h2>

          <div className="mt-6 max-h-48 space-y-4 overflow-y-auto border-b border-neutral-200 pb-4 pr-2">

            {cartItems.map((item) => {
              const displayPrice =
                isEngineer && item.engineer_price
                  ? item.engineer_price
                  : item.price

              return (
                <div key={item.id} className="flex gap-3 text-sm">

                  <span className="font-bold text-neutral-500">
                    {item.quantity}x
                  </span>

                  <span className="line-clamp-1 flex-1 font-semibold">
                    {item.name}
                  </span>

                  <span className="font-bold">
                    {formatPrice(displayPrice * item.quantity)}
                  </span>

                </div>
              )
            })}

          </div>

          <div className="mt-4 space-y-3 border-b border-neutral-200 pb-4">

            <div className="flex justify-between gap-4 text-sm">
              <span className="text-neutral-600">
                Subtotal
              </span>

              <span className="font-semibold">
                {formatPrice(cartTotal)}
              </span>
            </div>

            <div className="flex justify-between gap-4 text-sm">
              <span className="text-neutral-600">
                Delivery Fee
              </span>

              <span className="font-semibold text-green-600">
                {loading
                  ? 'Calculating...'
                  : quote
                    ? formatPrice(quote.delivery_fee)
                    : '—'}
              </span>
            </div>

            <div className="flex items-center justify-between gap-4 pt-2">

              <span className="font-bold">
                Total to Pay
              </span>

              <span className="text-2xl font-extrabold text-red-700">
                {formatPrice(
                  cartTotal +
                  (quote ? Number(quote.delivery_fee || 0) : 0)
                )}
              </span>

            </div>

          </div>

          {error && (
            <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-xs font-bold text-red-700">
              {error}
            </div>
          )}

          <button
            onClick={handlePlaceOrder}
            disabled={!quote || loading}
            className="mt-6 flex w-full items-center justify-center rounded-lg bg-red-700 px-5 py-4 font-bold text-white transition hover:bg-red-800 disabled:bg-neutral-300 disabled:text-neutral-500"
          >
            {loading ? 'Processing...' : 'Pay with Paystack'}
          </button>

          <p className="mt-3 text-center text-xs text-neutral-500">
            Your delivery fee is calculated using the delivery zone configured
            for your location.
          </p>

        </aside>

      </div>
    </main>
  )
}
