'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import dynamic from 'next/dynamic'

const MapView = dynamic(() => import('@/components/MapView'), { ssr: false })

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://backend-acme254.vercel.app'

export default function RiderDetailPage() {
  const params = useParams()
  const router = useRouter()
  const riderId = params?.id as string

  const [rider, setRider] = useState<any>(null)
  const [route, setRoute] = useState<any[]>([])
  const [availableDates, setAvailableDates] = useState<string[]>([])
  const [selectedDate, setSelectedDate] = useState<string>('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [idleEvents, setIdleEvents] = useState<any[]>([])
  const [speedViolations, setSpeedViolations] = useState<any[]>([])
  const [fuelEstimate, setFuelEstimate] = useState({ liters: 0, cost: 0 })
  const [routeEfficiency, setRouteEfficiency] = useState({ actual: 0, optimal: 0, score: 0 })

  const SPEED_LIMIT = 60 // km/h
  const IDLE_THRESHOLD = 300 // 5 minutes in seconds
  const FUEL_CONSUMPTION_RATE = 0.04 // liters per km (average for motorcycle)
  const FUEL_PRICE = 180 // KES per liter
  const WALKING_SPEED_THRESHOLD = 8 // km/h - speeds below this are considered walking
  const MIN_RIDING_SPEED = 10 // km/h - minimum speed to count as riding

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0]
    setSelectedDate(today)
  }, [])

  useEffect(() => {
    if (riderId) {
      fetchRiderInfo()
      fetchAvailableDates()
    }
  }, [riderId])

  useEffect(() => {
    if (selectedDate && riderId) {
      fetchRouteHistory()
    }
  }, [selectedDate, riderId])

  const fetchRiderInfo = async () => {
    try {
      const res = await fetch(`${API_URL}/api/riders`)
      const data = await res.json()
      const riderData = data.riders?.find((r: any) => r.deviceId === riderId || r.device_id === riderId)
      setRider(riderData)
    } catch (error) {
      console.error('Failed to fetch rider info:', error)
      setError('Failed to load rider info')
    }
  }

  const fetchAvailableDates = async () => {
    try {
      const res = await fetch(`${API_URL}/api/rider-history/${riderId}/dates`)
      const data = await res.json()
      const dates = (data.dates || []).map((d: string) => d.split('T')[0])
      setAvailableDates(dates)
    } catch (error) {
      console.error('Failed to fetch available dates:', error)
    }
  }

  const fetchRouteHistory = async () => {
    setLoading(true)
    setError('')
    try {
      const url = `${API_URL}/api/rider-history/${riderId}/history?date=${selectedDate}`
      console.log('Fetching route from:', url)
      const res = await fetch(url)
      const data = await res.json()
      console.log('Route data received:', data)
      const locations = data.locations || []
      setRoute(locations)
      
      if (locations.length === 0) {
        setError('No location data for this date')
      } else {
        analyzeRoute(locations)
      }
    } catch (error) {
      console.error('Failed to fetch route history:', error)
      setError('Failed to load route')
    } finally {
      setLoading(false)
    }
  }

  const analyzeRoute = (locations: any[]) => {
    // Calculate total distance (only when riding, not walking)
    let totalDistance = 0
    let ridingDistance = 0
    let walkingDistance = 0
    
    for (let i = 0; i < locations.length - 1; i++) {
      const speed = parseFloat(locations[i].speed || '0')
      const dist = calculateDistance(
        parseFloat(locations[i].latitude),
        parseFloat(locations[i].longitude),
        parseFloat(locations[i + 1].latitude),
        parseFloat(locations[i + 1].longitude)
      )
      
      // Only count distance if speed indicates riding (not walking)
      if (speed >= MIN_RIDING_SPEED) {
        ridingDistance += dist
      } else if (speed > 0 && speed < WALKING_SPEED_THRESHOLD) {
        walkingDistance += dist
      }
      
      totalDistance += dist
    }

    // Calculate fuel consumption (only for riding distance)
    const liters = ridingDistance * FUEL_CONSUMPTION_RATE
    const cost = liters * FUEL_PRICE
    setFuelEstimate({ liters: parseFloat(liters.toFixed(2)), cost: Math.round(cost) })

    // Calculate route efficiency (optimal vs actual riding distance)
    if (locations.length > 0) {
      const optimalDistance = calculateDistance(
        parseFloat(locations[0].latitude),
        parseFloat(locations[0].longitude),
        parseFloat(locations[locations.length - 1].latitude),
        parseFloat(locations[locations.length - 1].longitude)
      )
      const efficiency = (optimalDistance / ridingDistance) * 100
      setRouteEfficiency({
        actual: parseFloat(ridingDistance.toFixed(2)),
        optimal: parseFloat(optimalDistance.toFixed(2)),
        score: Math.round(efficiency)
      })
    }

    // Detect idle times
    const idle: any[] = []
    for (let i = 0; i < locations.length - 1; i++) {
      const current = locations[i]
      const next = locations[i + 1]
      const timeDiff = (new Date(next.timestamp).getTime() - new Date(current.timestamp).getTime()) / 1000
      const speed = parseFloat(current.speed || '0')
      
      if (timeDiff >= IDLE_THRESHOLD && speed < 5) {
        idle.push({
          start: current.timestamp,
          duration: Math.round(timeDiff / 60),
          location: { lat: current.latitude, lng: current.longitude }
        })
      }
    }
    setIdleEvents(idle)

    // Detect speed violations
    const violations: any[] = []
    locations.forEach((loc, idx) => {
      const speed = parseFloat(loc.speed || '0')
      if (speed > SPEED_LIMIT) {
        violations.push({
          time: loc.timestamp,
          speed: Math.round(speed),
          location: { lat: loc.latitude, lng: loc.longitude }
        })
      }
    })
    setSpeedViolations(violations)
  }

  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371 // Earth's radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180
    const dLon = (lon2 - lon1) * Math.PI / 180
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLon / 2) * Math.sin(dLon / 2)
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
    return R * c
  }

  if (!riderId) {
    return <div className="h-screen flex items-center justify-center bg-gray-900 text-white">Loading...</div>
  }

  return (
    <div className="h-screen flex flex-col bg-gray-900 text-white">
      <header className="bg-gray-800 p-4 border-b border-gray-700 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={() => router.push('/')} className="text-blue-400 hover:text-blue-300">
            ← Back
          </button>
          <h1 className="text-2xl font-bold">Rider: {riderId}</h1>
        </div>
        <div className="flex items-center gap-4">
          <label className="text-sm">Select Date:</label>
          <select 
            value={selectedDate} 
            onChange={(e) => setSelectedDate(e.target.value)}
            className="bg-gray-700 border border-gray-600 rounded px-3 py-1"
          >
            {availableDates.length === 0 && selectedDate && (
              <option value={selectedDate}>Today</option>
            )}
            {availableDates.map(date => (
              <option key={date} value={date}>
                {new Date(date + 'T12:00:00').toLocaleDateString()}
              </option>
            ))}
          </select>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        <aside className="w-80 bg-gray-800 border-r border-gray-700 p-4 overflow-y-auto">
          <h2 className="text-xl font-bold mb-4">Route Details</h2>
          
          {error && (
            <div className="mb-4 p-3 bg-red-900 text-red-200 rounded">
              {error}
            </div>
          )}

          {rider && (
            <div className="mb-6 p-3 bg-gray-700 rounded">
              <p className="text-sm text-gray-400">Device Model</p>
              <p className="font-semibold">{rider.deviceModel || rider.device_model}</p>
              <p className="text-sm text-gray-400 mt-2">OS Version</p>
              <p className="font-semibold">{rider.osVersion || rider.os_version}</p>
              <p className="text-sm text-gray-400 mt-2">Last Seen</p>
              <p className="font-semibold">{new Date(rider.lastSeen || rider.last_seen).toLocaleString()}</p>
            </div>
          )}

          <div className="mb-4">
            <h3 className="font-semibold mb-2">Statistics</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-400">Total Points:</span>
                <span className="font-semibold">{route.length}</span>
              </div>
              {route.length > 0 && (
                <>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Start Time:</span>
                    <span className="font-semibold">{new Date(route[0].timestamp).toLocaleTimeString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">End Time:</span>
                    <span className="font-semibold">{new Date(route[route.length - 1].timestamp).toLocaleTimeString()}</span>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Fuel Consumption */}
          {fuelEstimate.liters > 0 && (
            <div className="mb-4 p-3 bg-blue-900 border border-blue-700 rounded">
              <h3 className="font-semibold mb-2 flex items-center gap-2">
                ⛽ Fuel Consumption
              </h3>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span className="text-blue-200">Estimated:</span>
                  <span className="font-bold text-white">{fuelEstimate.liters} L</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-blue-200">Cost:</span>
                  <span className="font-bold text-white">KES {fuelEstimate.cost}</span>
                </div>
              </div>
            </div>
          )}

          {/* Route Efficiency */}
          {routeEfficiency.score > 0 && (
            <div className={`mb-4 p-3 border rounded ${
              routeEfficiency.score >= 80 ? 'bg-green-900 border-green-700' : 
              routeEfficiency.score >= 60 ? 'bg-yellow-900 border-yellow-700' : 
              'bg-red-900 border-red-700'
            }`}>
              <h3 className="font-semibold mb-2 flex items-center gap-2">
                📍 Route Efficiency
              </h3>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-200">Score:</span>
                  <span className="font-bold text-white">{routeEfficiency.score}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-200">Actual:</span>
                  <span className="text-white">{routeEfficiency.actual} km</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-200">Optimal:</span>
                  <span className="text-white">{routeEfficiency.optimal} km</span>
                </div>
                {routeEfficiency.score < 80 && (
                  <p className="text-xs mt-2 text-yellow-200">
                    ⚠️ Possible detour detected
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Idle Time Alerts */}
          {idleEvents.length > 0 && (
            <div className="mb-4 p-3 bg-yellow-900 border border-yellow-700 rounded">
              <h3 className="font-semibold mb-2 flex items-center gap-2">
                ⚠️ Idle Time Detected
              </h3>
              <p className="text-xs text-yellow-200 mb-2">
                {idleEvents.length} idle period(s) found (engine running, no movement)
              </p>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {idleEvents.map((event, idx) => (
                  <div key={idx} className="text-xs bg-yellow-950 p-2 rounded">
                    <p className="font-semibold">{new Date(event.start).toLocaleTimeString()}</p>
                    <p className="text-yellow-300">Duration: {event.duration} minutes</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Speed Violations */}
          {speedViolations.length > 0 && (
            <div className="mb-4 p-3 bg-red-900 border border-red-700 rounded">
              <h3 className="font-semibold mb-2 flex items-center gap-2">
                🚨 Speed Violations
              </h3>
              <p className="text-xs text-red-200 mb-2">
                {speedViolations.length} violation(s) over {SPEED_LIMIT} km/h
              </p>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {speedViolations.slice(0, 10).map((violation, idx) => (
                  <div key={idx} className="text-xs bg-red-950 p-2 rounded">
                    <p className="font-semibold">{new Date(violation.time).toLocaleTimeString()}</p>
                    <p className="text-red-300">Speed: {violation.speed} km/h</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div>
            <h3 className="font-semibold mb-2">Location History</h3>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {loading ? (
                <p className="text-gray-400 text-sm">Loading...</p>
              ) : route.length === 0 ? (
                <p className="text-gray-400 text-sm">No data for this date</p>
              ) : (
                route.map((loc, idx) => (
                  <div key={idx} className="p-2 bg-gray-700 rounded text-xs">
                    <p className="font-semibold">{new Date(loc.timestamp).toLocaleTimeString()}</p>
                    <p className="text-gray-400">
                      {parseFloat(loc.latitude).toFixed(6)}, {parseFloat(loc.longitude).toFixed(6)}
                    </p>
                    {loc.speed && <p className="text-gray-400">Speed: {loc.speed} km/h</p>}
                    {loc.battery_level && <p className="text-gray-400">Battery: {loc.battery_level}%</p>}
                  </div>
                ))
              )}
            </div>
          </div>
        </aside>

        <main className="flex-1 overflow-hidden">
          {loading ? (
            <div className="h-full flex items-center justify-center bg-gray-800">
              <p className="text-gray-400">Loading route...</p>
            </div>
          ) : route.length > 0 ? (
            <MapView route={route} idleEvents={idleEvents} speedViolations={speedViolations} />
          ) : (
            <div className="h-full flex items-center justify-center bg-gray-800">
              <p className="text-gray-400">No route data for {selectedDate}</p>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
