
'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import { apiRequest } from '../../../lib/admin-api'
import { readAdminSession } from '../../../lib/admin-session'

const EMPTY_ZONE_FORM = {
  code: '',
  name: '',
  delivery_method: 'home_delivery',
  default_pricing_method: 'fixed_rate',
  country: 'Nigeria',
  state: '',
  city: '',
  lga: '',
  fixed_fee: ''
}

const EMPTY_PARK_FORM = {
  code: '',
  delivery_zone_id: '',
  name: '',
  address_line: '',
  country: 'Nigeria',
  state: '',
  city: '',
  lga: '',
  latitude: '',
  longitude: ''
}

const NIGERIAN_STATES = [
  'Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi',
  'Bayelsa', 'Benue', 'Borno', 'Cross River', 'Delta',
  'Ebonyi', 'Edo', 'Ekiti', 'Enugu', 'FCT',
  'Gombe', 'Imo', 'Jigawa', 'Kaduna', 'Kano',
  'Katsina', 'Kebbi', 'Kogi', 'Kwara', 'Lagos',
  'Nasarawa', 'Niger', 'Ogun', 'Ondo', 'Osun',
  'Oyo', 'Plateau', 'Rivers', 'Sokoto', 'Taraba',
  'Yobe', 'Zamfara'
]

const EMPTY_CITY_FORM = {
  country: 'Nigeria',
  state: '',
  lga: '',
  city: '',
  latitude: '',
  longitude: ''
}

const uniqueSorted = values =>
  [...new Set(values.filter(Boolean))].sort((a, b) =>
    a.localeCompare(b)
  )

export default function AdminDeliveryPage() {
  const [activeTab, setActiveTab] = useState('zones')

  const [zones, setZones] = useState([])
  const [parks, setParks] = useState([])
  const [locations, setLocations] = useState([])

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [saving, setSaving] = useState(false)
  const [approvingId, setApprovingId] = useState(null)

  const [isModalOpen, setIsModalOpen] = useState(false)

  const [zoneForm, setZoneForm] = useState(EMPTY_ZONE_FORM)
  const [parkForm, setParkForm] = useState(EMPTY_PARK_FORM)
  const [cityForm, setCityForm] = useState(EMPTY_CITY_FORM)

  // Only active backend locations can be selected for new zones and parks.
  const activeLocations = useMemo(
    () => locations.filter(item => item.is_active !== false),
    [locations]
  )

  const states = useMemo(
    () => uniqueSorted(activeLocations.map(item => item.state)),
    [activeLocations]
  )

  const zoneLgas = useMemo(
    () => uniqueSorted(
      activeLocations
        .filter(item => item.state === zoneForm.state)
        .map(item => item.lga)
    ),
    [activeLocations, zoneForm.state]
  )

  const zoneCities = useMemo(
    () => uniqueSorted(
      activeLocations
        .filter(item =>
          item.state === zoneForm.state &&
          (!zoneForm.lga || item.lga === zoneForm.lga)
        )
        .map(item => item.city)
    ),
    [activeLocations, zoneForm.state, zoneForm.lga]
  )

  const selectedZone = useMemo(
    () => zones.find(
      zone => String(zone.id) === String(parkForm.delivery_zone_id)
    ),
    [zones, parkForm.delivery_zone_id]
  )

  const parkLgas = useMemo(
    () => uniqueSorted(
      activeLocations
        .filter(item => item.state === parkForm.state)
        .map(item => item.lga)
    ),
    [activeLocations, parkForm.state]
  )

  const parkCities = useMemo(
    () => uniqueSorted(
      activeLocations
        .filter(item =>
          item.state === parkForm.state &&
          (!parkForm.lga || item.lga === parkForm.lga)
        )
        .map(item => item.city)
    ),
    [activeLocations, parkForm.state, parkForm.lga]
  )

  // Load zones, parks and the complete admin location catalogue.
  const loadData = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const session = readAdminSession()

      if (!session?.accessToken) {
        throw new Error('Admin session not found. Please sign in again.')
      }

      const [zonesRes, parksRes, locationsRes] = await Promise.all([
        apiRequest('/delivery/admin/zones', {
          token: session.accessToken
        }),

        apiRequest('/delivery/admin/pickup-points', {
          token: session.accessToken
        }),

        apiRequest('/delivery/admin/locations/cities', {
          token: session.accessToken
        })
      ])

      setZones(Array.isArray(zonesRes) ? zonesRes : [])
      setParks(Array.isArray(parksRes) ? parksRes : [])
      setLocations(Array.isArray(locationsRes) ? locationsRes : [])
    } catch (err) {
      setError(err.message || 'Failed to load delivery information.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  // Zone form changes.
  function handleZoneChange(e) {
    const { name, value } = e.target

    setZoneForm(prev => ({
      ...prev,
      [name]: value,

      ...(name === 'state'
        ? { lga: '', city: '' }
        : {}),

      ...(name === 'lga'
        ? { city: '' }
        : {})
    }))
  }

  // Park form changes.
  function handleParkChange(e) {
    const { name, value } = e.target

    // When a park is assigned to a zone, keep its location
    // consistent with that zone.
    if (name === 'delivery_zone_id') {
      const zone = zones.find(
        item => String(item.id) === String(value)
      )

      if (!zone) {
        setParkForm(prev => ({
          ...prev,
          delivery_zone_id: value
        }))
        return
      }

      const matchingLocation = activeLocations.find(item =>
        item.state === zone.state &&
        item.city === zone.city &&
        (!zone.lga || item.lga === zone.lga)
      )

      setParkForm(prev => ({
        ...prev,
        delivery_zone_id: value,
        state: zone.state || '',
        lga: zone.lga || matchingLocation?.lga || '',
        city: zone.lga ? '' : (zone.city || '')
      }))

      return
    }

    // When a zone has a defined LGA, its state and LGA
    // must not be changed independently.
    if (
      selectedZone &&
      (name === 'state' || name === 'lga')
    ) {
      return
    }

    // When a zone has no LGA, its city must remain the same.
    if (selectedZone && !selectedZone.lga && name === 'city') {
      return
    }

    setParkForm(prev => ({
      ...prev,
      [name]: value,

      ...(name === 'state'
        ? { lga: '', city: '' }
        : {}),

      ...(name === 'lga'
        ? { city: '' }
        : {})
    }))
  }

  // Register a delivery city and its reference coordinates.
  async function handleCreateCity(e) {
    e.preventDefault()

    setSaving(true)
    setError('')
    setSuccess('')

    try {
        const session = readAdminSession()

        if (!session?.accessToken) {
            throw new Error('Admin session not found. Please sign in again.')
        }

        const latitude = Number(cityForm.latitude)
        const longitude = Number(cityForm.longitude)

        if (!cityForm.state || !cityForm.lga.trim() || !cityForm.city.trim()) {
            throw new Error('Enter the state, LGA and city.')
        }

        if (
            !Number.isFinite(latitude) ||
            !Number.isFinite(longitude) ||
            latitude < -90 ||
            latitude > 90 ||
            longitude < -180 ||
            longitude > 180
            ) {
            throw new Error('Enter valid latitude and longitude coordinates.')
        }

        const payload = {
            country: 'Nigeria',
            state: cityForm.state,
            lga: cityForm.lga.trim(),
            city: cityForm.city.trim(),
            latitude,
            longitude,
            is_active: true
        }

        await apiRequest('/delivery/admin/locations/cities', {
            method: 'POST',
            token: session.accessToken,
            body: JSON.stringify(payload)
        })

        setSuccess('Delivery city registered successfully.')

        setIsModalOpen(false)
        setCityForm(EMPTY_CITY_FORM)

        await loadData()
    } catch (err) {
        setError(
        err.data?.detail || err.message || 'Failed to register delivery city.'
        )
    } finally {
        setSaving(false)
    }
  }

  // Create delivery zone.
  async function handleCreateZone(e) {
    e.preventDefault()

    setSaving(true)
    setError('')
    setSuccess('')

    try {
      const session = readAdminSession()

      if (!session?.accessToken) {
        throw new Error('Admin session not found. Please sign in again.')
      }

      if (!zoneForm.state || !zoneForm.city) {
        throw new Error('Select a state and city.')
      }

      if (
        zoneForm.lga &&
        !zoneLgas.includes(zoneForm.lga)
      ) {
        throw new Error('Select a valid LGA for this state.')
      }

      const fee = Number(zoneForm.fixed_fee)

      if (!Number.isFinite(fee) || fee < 0) {
        throw new Error('Enter a valid delivery fee.')
      }

      const payload = {
        ...zoneForm,
        lga: zoneForm.lga || null,
        fixed_fee: fee
      }

      await apiRequest('/delivery/zones', {
        method: 'POST',
        token: session.accessToken,
        body: JSON.stringify(payload)
      })

      setSuccess(
        'Delivery zone created successfully. Check its configuration and activate it when ready.'
      )

      setIsModalOpen(false)
      setZoneForm(EMPTY_ZONE_FORM)

      await loadData()
    } catch (err) {
      setError(
        err.data?.detail || err.message || 'Failed to create delivery zone.'
      )
    } finally {
      setSaving(false)
    }
  }

  // Register transport park.
  async function handleCreatePark(e) {
    e.preventDefault()

    setSaving(true)
    setError('')
    setSuccess('')

    try {
      const session = readAdminSession()

      if (!session?.accessToken) {
        throw new Error('Admin session not found. Please sign in again.')
      }

      if (!parkForm.delivery_zone_id) {
        throw new Error('Select a park-to-park delivery zone.')
      }

      if (!parkForm.state || !parkForm.lga || !parkForm.city) {
        throw new Error('Select the park state, LGA and city.')
      }

      if (
        selectedZone &&
        (
          selectedZone.state !== parkForm.state ||
          (
            selectedZone.lga &&
            selectedZone.lga !== parkForm.lga
          ) ||
          (
            !selectedZone.lga &&
            selectedZone.city !== parkForm.city
          )
        )
      ) {
        throw new Error(
          'The park location does not match the selected delivery zone.'
        )
      }

      if (!parkForm.latitude || !parkForm.longitude) {
        throw new Error('Enter both latitude and longitude.')
      }

      const latitude = Number(parkForm.latitude)
      const longitude = Number(parkForm.longitude)

      if (
        !Number.isFinite(latitude) ||
        !Number.isFinite(longitude) ||
        latitude < -90 ||
        latitude > 90 ||
        longitude < -180 ||
        longitude > 180
      ) {
        throw new Error('Enter valid latitude and longitude coordinates.')
      }

      const payload = {
        ...parkForm,
        delivery_zone_id: Number(parkForm.delivery_zone_id),
        latitude,
        longitude
      }

      await apiRequest('/delivery/pickup-points', {
        method: 'POST',
        token: session.accessToken,
        body: JSON.stringify(payload)
      })

      setSuccess(
        'Transport park registered successfully. It is waiting for admin approval.'
      )

      setIsModalOpen(false)
      setParkForm(EMPTY_PARK_FORM)

      await loadData()
    } catch (err) {
      setError(
        err.data?.detail || err.message || 'Failed to register transport park.'
      )
    } finally {
      setSaving(false)
    }
  }

  // Approve a registered transport park.
  async function handleApprovePark(parkId) {
    setApprovingId(parkId)
    setError('')
    setSuccess('')

    try {
      const session = readAdminSession()

      if (!session?.accessToken) {
        throw new Error('Admin session not found. Please sign in again.')
      }

      await apiRequest(
        `/delivery/pickup-points/${parkId}/approval`,
        {
          method: 'PATCH',
          token: session.accessToken,
          body: JSON.stringify({ approved: true })
        }
      )

      setSuccess('Park approved and activated successfully.')

      await loadData()
    } catch (err) {
      setError(
        err.data?.detail || err.message || 'Could not approve this park.'
      )
    } finally {
      setApprovingId(null)
    }
  }

  const formatPrice = price =>
    `₦${Number(price ?? 0).toLocaleString('en-NG')}`

  function openModal() {
    setError('')
    setSuccess('')

    if (activeTab === 'zones') {
        setZoneForm(EMPTY_ZONE_FORM)
    } else if (activeTab === 'parks') {
        setParkForm(EMPTY_PARK_FORM)
    } else {
        setCityForm(EMPTY_CITY_FORM)
    }

    setIsModalOpen(true)
  }

  return (
    <div className="space-y-6">

      {/* PAGE HEADER */}
      <div className="flex flex-wrap justify-between items-end gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-neutral-950">
            Delivery Management
          </h1>

          <p className="mt-2 text-sm text-neutral-500">
            Configure delivery zones, fixed delivery prices and transport parks.
          </p>
        </div>

        <button
          onClick={openModal}
          className="rounded-lg bg-red-600 px-5 py-3 text-sm font-bold text-white hover:bg-red-700"
        >
          + Add {activeTab === 'zones'
            ? 'Zone'
            : activeTab === 'parks'
                ? 'Park'
                : 'City'}
        </button>
      </div>

      {/* TABS */}
      <div className="flex space-x-1 border-b border-neutral-200">
        <button
          onClick={() => {
            setActiveTab('zones')
            setError('')
            setSuccess('')
          }}
          className={`px-6 py-3 text-sm font-bold border-b-2 ${
            activeTab === 'zones'
              ? 'border-red-600 text-red-600'
              : 'border-transparent text-neutral-500'
          }`}
        >
          Delivery Zones
        </button>

        <button
          onClick={() => {
            setActiveTab('parks')
            setError('')
            setSuccess('')
          }}
          className={`px-6 py-3 text-sm font-bold border-b-2 ${
            activeTab === 'parks'
              ? 'border-red-600 text-red-600'
              : 'border-transparent text-neutral-500'
          }`}
        >
          Transport Parks
        </button>

        <button
            onClick={() => {
                setActiveTab('cities')
                setError('')
                setSuccess('')
            }}
            className={`px-6 py-3 text-sm font-bold border-b-2 ${
                activeTab === 'cities'
                ? 'border-red-600 text-red-600'
                : 'border-transparent text-neutral-500'
            }`}
            >
            Cities
        </button>
      </div>

      {/* ALERTS */}
      {error && (
        <div className="bg-red-50 text-red-700 p-4 rounded-lg text-sm">
          {error}
        </div>
      )}

      {success && (
        <div className="bg-green-50 text-green-700 p-4 rounded-lg text-sm">
          {success}
        </div>
      )}

      {/* LOCATION CATALOGUE WARNING */}
      {!loading && locations.length === 0 && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          The backend location catalogue is empty. Add active state, LGA and city
          records before creating delivery zones or parks.
        </div>
      )}

      {/* LOADING */}
      {loading ? (
        <div className="rounded-xl border bg-white p-8 text-center text-neutral-500">
          Loading delivery information...
        </div>
      ) : activeTab === 'zones' ? (

        /* DELIVERY ZONES TABLE */
        <div className="bg-white rounded-xl border border-neutral-200 overflow-x-auto">
          <table className="w-full min-w-[850px] text-sm text-left">
            <thead className="bg-neutral-50 border-b">
              <tr className="text-[11px] font-bold text-neutral-500 uppercase">
                <th className="px-6 py-4">Zone Name</th>
                <th className="px-6 py-4">Location</th>
                <th className="px-6 py-4">Method</th>
                <th className="px-6 py-4">Pricing</th>
                <th className="px-6 py-4">Status</th>
              </tr>
            </thead>

            <tbody className="divide-y">
              {zones.map(zone => (
                <tr key={zone.id}>
                  <td className="px-6 py-4 font-bold">
                    {zone.name}
                    <div className="text-xs text-neutral-400">
                      {zone.code}
                    </div>
                  </td>

                  <td className="px-6 py-4">
                    {zone.city}, {zone.state}
                    <div className="text-xs text-neutral-400">
                      {zone.lga || 'All LGAs'}
                    </div>
                  </td>

                  <td className="px-6 py-4 uppercase text-xs">
                    {zone.delivery_method?.replaceAll('_', ' ')}
                  </td>

                  <td className="px-6 py-4 font-bold text-green-700">
                    {formatPrice(zone.fixed_fee ?? zone.base_fee)}
                  </td>

                  <td className="px-6 py-4">
                    <span
                      className={`px-2 py-1 rounded text-xs font-bold ${
                        zone.is_active
                          ? 'bg-green-100 text-green-700'
                          : 'bg-neutral-100 text-neutral-600'
                      }`}
                    >
                      {zone.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                </tr>
              ))}

              {zones.length === 0 && (
                <tr>
                  <td colSpan="5" className="p-8 text-center text-neutral-500">
                    No delivery zones have been created.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      ) : activeTab === 'parks' ? (

        /* TRANSPORT PARKS TABLE */
        <div className="bg-white rounded-xl border border-neutral-200 overflow-x-auto">
          <table className="w-full min-w-[950px] text-sm text-left">
            <thead className="bg-neutral-50 border-b">
              <tr className="text-[11px] font-bold text-neutral-500 uppercase">
                <th className="px-6 py-4">Park Name</th>
                <th className="px-6 py-4">Location</th>
                <th className="px-6 py-4">Coordinates</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y">
              {parks.map(park => (
                <tr key={park.id}>
                  <td className="px-6 py-4 font-bold">
                    {park.name}
                    <div className="text-xs text-neutral-400">
                      {park.code}
                    </div>
                  </td>

                  <td className="px-6 py-4">
                    {park.address_line}
                    <div className="text-xs text-neutral-500">
                      {park.city}, {park.lga}, {park.state}
                    </div>
                  </td>

                  <td className="px-6 py-4 text-xs">
                    {park.latitude != null && park.longitude != null
                      ? `${park.latitude}, ${park.longitude}`
                      : 'Coordinates missing'}
                  </td>

                  <td className="px-6 py-4">
                    <span
                      className={`px-2 py-1 rounded text-[10px] font-bold ${
                        park.is_approved
                          ? 'bg-green-100 text-green-700'
                          : 'bg-amber-100 text-amber-700'
                      }`}
                    >
                      {park.is_approved ? 'Approved' : 'Pending Approval'}
                    </span>
                  </td>

                  <td className="px-6 py-4">
                    {!park.is_approved && (
                      <button
                        onClick={() => handleApprovePark(park.id)}
                        disabled={approvingId === park.id}
                        className="rounded-lg bg-green-600 px-3 py-2 text-xs font-bold text-white hover:bg-green-700 disabled:opacity-50"
                      >
                        {approvingId === park.id
                          ? 'Approving...'
                          : 'Approve Park'}
                      </button>
                    )}

                    {park.is_approved && (
                      <span className="text-xs text-green-700 font-semibold">
                        Ready for customers
                      </span>
                    )}
                  </td>
                </tr>
              ))}

              {parks.length === 0 && (
                <tr>
                  <td colSpan="5" className="p-8 text-center text-neutral-500">
                    No transport parks have been registered.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      ) : (

        /* DELIVERY CITIES TABLE */
        <div className="bg-white rounded-xl border border-neutral-200 overflow-x-auto">
          <table className="w-full min-w-[850px] text-sm text-left">
            <thead className="bg-neutral-50 border-b">
              <tr className="text-[11px] font-bold text-neutral-500 uppercase">
                <th className="px-6 py-4">State</th>
                <th className="px-6 py-4">LGA</th>
                <th className="px-6 py-4">City</th>
                <th className="px-6 py-4">Coordinates</th>
                <th className="px-6 py-4">Status</th>
              </tr>
            </thead>

            <tbody className="divide-y">
              {locations.map(location => (
                <tr key={location.id}>
                  <td className="px-6 py-4">{location.state}</td>
                  <td className="px-6 py-4">{location.lga}</td>
                  <td className="px-6 py-4 font-bold">{location.city}</td>
                  <td className="px-6 py-4 text-xs">
                    {location.latitude != null && location.longitude != null
                      ? `${location.latitude}, ${location.longitude}`
                      : 'Coordinates missing'}
                  </td>
                  <td className="px-6 py-4">
                    {location.is_active
                      ? 'Active'
                      : 'Inactive'}
                  </td>
                </tr>
              ))}

              {locations.length === 0 && (
                <tr>
                  <td colSpan="5" className="p-8 text-center text-neutral-500">
                    No delivery cities registered yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* ADD ZONE / PARK MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl w-full max-w-2xl shadow-xl overflow-hidden my-6">

            {/* MODAL HEADER */}
            <div className="flex justify-between items-center p-6 border-b bg-neutral-50">
              <div>
                <h2 className="text-lg font-bold">
                  Add {activeTab === 'zones' ? 'Delivery Zone' : 'Transport Park'}
                </h2>

                <p className="text-xs text-neutral-500 mt-1">
                  Enter the correct location information.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-neutral-500 text-xl"
              >
                ✕
              </button>
            </div>

            {/* ZONE FORM */}
            {activeTab === 'zones' ? (

              <form onSubmit={handleCreateZone} className="p-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                  <div>
                    <label className="text-xs font-bold">Zone Code</label>
                    <input
                      name="code"
                      required
                      value={zoneForm.code}
                      onChange={handleZoneChange}
                      placeholder="e.g. KWR-ILR"
                      className="w-full border p-2 rounded"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold">Zone Name</label>
                    <input
                      name="name"
                      required
                      value={zoneForm.name}
                      onChange={handleZoneChange}
                      className="w-full border p-2 rounded"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold">State</label>
                    <select
                      name="state"
                      required
                      value={zoneForm.state}
                      onChange={handleZoneChange}
                      className="w-full border p-2 rounded"
                    >
                      <option value="">Select state</option>
                      {states.map(state => (
                        <option key={state} value={state}>
                          {state}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-bold">LGA</label>
                    <select
                      name="lga"
                      value={zoneForm.lga}
                      onChange={handleZoneChange}
                      disabled={!zoneForm.state}
                      className="w-full border p-2 rounded disabled:bg-neutral-100"
                    >
                      <option value="">All LGAs</option>
                      {zoneLgas.map(lga => (
                        <option key={lga} value={lga}>
                          {lga}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-bold">City</label>
                    <select
                      name="city"
                      required
                      value={zoneForm.city}
                      onChange={handleZoneChange}
                      disabled={!zoneForm.state}
                      className="w-full border p-2 rounded disabled:bg-neutral-100"
                    >
                      <option value="">Select city</option>
                      {zoneCities.map(city => (
                        <option key={city} value={city}>
                          {city}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-bold">Delivery Method</label>
                    <select
                      name="delivery_method"
                      value={zoneForm.delivery_method}
                      onChange={handleZoneChange}
                      className="w-full border p-2 rounded"
                    >
                      <option value="home_delivery">Home Delivery</option>
                      <option value="park_to_park">Park to Park</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-bold">
                      Default Pricing Method
                    </label>
                    <select
                      name="default_pricing_method"
                      value={zoneForm.default_pricing_method}
                      onChange={handleZoneChange}
                      className="w-full border p-2 rounded"
                    >
                      <option value="fixed_rate">Fixed Rate</option>
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="text-xs font-bold text-green-700">
                      Fixed Delivery Fee (₦)
                    </label>
                    <input
                      name="fixed_fee"
                      type="number"
                      min="0"
                      step="0.01"
                      required
                      value={zoneForm.fixed_fee}
                      onChange={handleZoneChange}
                      className="w-full border border-green-500 bg-green-50 p-2 rounded"
                    />
                    <p className="text-xs text-neutral-500 mt-1">
                      This amount is stored and controlled by the backend.
                      Customers will receive the fee from their delivery quote.
                    </p>
                  </div>

                </div>

                <button
                  type="submit"
                  disabled={saving || locations.length === 0}
                  className="w-full bg-red-600 text-white font-bold py-3 rounded disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save Delivery Zone'}
                </button>
              </form>

            ) : activeTab === 'parks' ? (

              /* PARK FORM */
              <form onSubmit={handleCreatePark} className="p-6 space-y-4">

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                  <div>
                    <label className="text-xs font-bold">Park Code</label>
                    <input
                      name="code"
                      required
                      value={parkForm.code}
                      onChange={handleParkChange}
                      placeholder="e.g. ILR-PARK-001"
                      className="w-full border p-2 rounded"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold">Park Name</label>
                    <input
                      name="name"
                      required
                      value={parkForm.name}
                      onChange={handleParkChange}
                      className="w-full border p-2 rounded"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="text-xs font-bold">
                      Assign to Delivery Zone
                    </label>
                    <select
                      name="delivery_zone_id"
                      required
                      value={parkForm.delivery_zone_id}
                      onChange={handleParkChange}
                      className="w-full border p-2 rounded"
                    >
                      <option value="">Select delivery zone</option>
                      {zones
                        .filter(zone =>
                          zone.delivery_method === 'park_to_park' &&
                          zone.is_active
                        )
                        .map(zone => (
                          <option key={zone.id} value={zone.id}>
                            {zone.name} — {zone.city}, {zone.state}
                            {zone.lga ? ` (${zone.lga})` : ''}
                          </option>
                        ))}
                    </select>
                  </div>

                  {selectedZone && (
                    <div className="sm:col-span-2 rounded-lg bg-blue-50 p-3 text-xs text-blue-800">
                      Selected zone: <strong>{selectedZone.name}</strong>.
                      {selectedZone.lga
                        ? ` The park must be in ${selectedZone.lga}, ${selectedZone.state}. You can select another city within that LGA.`
                        : ` The park must use ${selectedZone.city}, ${selectedZone.state}.`}
                    </div>
                  )}

                  <div className="sm:col-span-2">
                    <label className="text-xs font-bold">
                      Full Park Street Address
                    </label>
                    <input
                      name="address_line"
                      required
                      value={parkForm.address_line}
                      onChange={handleParkChange}
                      placeholder="Enter the park's street address"
                      className="w-full border p-2 rounded"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold">State</label>
                    <select
                      name="state"
                      required
                      value={parkForm.state}
                      onChange={handleParkChange}
                      disabled={!!selectedZone}
                      className="w-full border p-2 rounded disabled:bg-neutral-100"
                    >
                      <option value="">Select state</option>
                      {states.map(state => (
                        <option key={state} value={state}>
                          {state}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-bold">LGA</label>
                    <select
                      name="lga"
                      required
                      value={parkForm.lga}
                      onChange={handleParkChange}
                      disabled={!parkForm.state || !!selectedZone}
                      className="w-full border p-2 rounded disabled:bg-neutral-100"
                    >
                      <option value="">Select LGA</option>
                      {parkLgas.map(lga => (
                        <option key={lga} value={lga}>
                          {lga}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="text-xs font-bold">City</label>
                    <select
                      name="city"
                      required
                      value={parkForm.city}
                      onChange={handleParkChange}
                      disabled={
                        !parkForm.lga ||
                        (!!selectedZone && !selectedZone.lga)
                      }
                      className="w-full border p-2 rounded disabled:bg-neutral-100"
                    >
                      <option value="">Select city</option>
                      {parkCities.map(city => (
                        <option key={city} value={city}>
                          {city}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-2 border-t pt-4">
                    <h3 className="font-bold text-sm">
                      Park Coordinates
                    </h3>
                    <p className="text-xs text-neutral-500 mt-1">
                      Enter the actual coordinates of the transport park.
                      These coordinates help checkout rank nearby parks.
                    </p>
                  </div>

                  <div>
                    <label className="text-xs font-bold">Latitude</label>
                    <input
                      name="latitude"
                      type="number"
                      step="any"
                      required
                      value={parkForm.latitude}
                      onChange={handleParkChange}
                      placeholder="Enter latitude"
                      className="w-full border p-2 rounded"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold">Longitude</label>
                    <input
                      name="longitude"
                      type="number"
                      step="any"
                      required
                      value={parkForm.longitude}
                      onChange={handleParkChange}
                      placeholder="Enter longitude"
                      className="w-full border p-2 rounded"
                    />
                  </div>

                </div>

                <div className="rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
                  Newly registered parks remain pending until an authorised
                  administrator approves them. They will not appear to customers
                  before approval.
                </div>

                <button
                  type="submit"
                  disabled={saving || locations.length === 0}
                  className="w-full bg-red-600 text-white font-bold py-3 rounded disabled:opacity-50"
                >
                  {saving ? 'Registering...' : 'Register Transport Park'}
                </button>

              </form>

            ) : (

              /* CITY REGISTRATION FORM */
              <form onSubmit={handleCreateCity} className="p-6 space-y-4">

                <div className="rounded-lg bg-blue-50 p-3 text-xs text-blue-800">
                  Register a city and its reference coordinates. These
                  coordinates will help checkout identify nearby transport parks.
                </div>

                <div>
                  <label className="text-xs font-bold">State</label>
                  <select
                    required
                    value={cityForm.state}
                    onChange={e =>
                      setCityForm(prev => ({
                        ...prev,
                        state: e.target.value
                      }))
                    }
                    className="w-full border p-3 rounded"
                  >
                    <option value="">Select Nigerian state</option>
                    {NIGERIAN_STATES.map(state => (
                      <option key={state} value={state}>
                        {state}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold">Local Government Area (LGA)</label>
                  <input
                    required
                    value={cityForm.lga}
                    onChange={e =>
                      setCityForm(prev => ({
                        ...prev,
                        lga: e.target.value
                      }))
                    }
                    placeholder="Enter LGA"
                    className="w-full border p-3 rounded"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold">City</label>
                  <input
                    required
                    value={cityForm.city}
                    onChange={e =>
                      setCityForm(prev => ({
                        ...prev,
                        city: e.target.value
                      }))
                    }
                    placeholder="Enter city or town"
                    className="w-full border p-3 rounded"
                  />
                </div>

                <div className="border-t pt-4">
                  <h3 className="font-bold text-sm">City Reference Coordinates</h3>
                  <p className="text-xs text-neutral-500 mt-1">
                    Enter the latitude and longitude for the city reference
                    point. This is not the customer's home address.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold">Latitude</label>
                    <input
                      required
                      type="number"
                      step="any"
                      value={cityForm.latitude}
                      onChange={e =>
                        setCityForm(prev => ({
                          ...prev,
                          latitude: e.target.value
                        }))
                      }
                      placeholder="e.g. 8.4966"
                      className="w-full border p-3 rounded"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold">Longitude</label>
                    <input
                      required
                      type="number"
                      step="any"
                      value={cityForm.longitude}
                      onChange={e =>
                        setCityForm(prev => ({
                          ...prev,
                          longitude: e.target.value
                        }))
                      }
                      placeholder="e.g. 4.5421"
                      className="w-full border p-3 rounded"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={saving}
                  className="w-full bg-red-600 text-white font-bold py-3 rounded disabled:opacity-50"
                >
                  {saving ? 'Registering...' : 'Register Delivery City'}
                </button>

              </form>
            )}

          </div>
        </div>
      )}
    </div>
  )
}
