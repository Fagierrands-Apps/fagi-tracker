'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://backend-acme254.vercel.app'

export default function RiderDetails({ params }: { params: { id: string } }) {
  const router = useRouter()
  const [rider, setRider] = useState<any>(null)
  const [location, setLocation] = useState<string>('Loading...')

  useEffect(() => {
    fetchRider()
  }, [params.id])

  useEffect(() => {
    if (rider?.currentLocation) {
      getLocationName(rider.currentLocation.lat, rider.currentLocation.lng)
    }
  }, [rider])

  const fetchRider = async () => {
    try {
      const res = await fetch(`${API_URL}/api/riders/${params.id}`)
      const data = await res.json()
      setRider({
        ...data,
        currentLocation: data.currentLocation ? {
          lat: data.currentLocation.latitude,
          lng: data.currentLocation.longitude
        } : null
      })
    } catch (error) {
      console.error('Failed to fetch rider:', error)
    }
  }

  const getLocationName = async (lat: number, lng: number) => {
    try {
      const res = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY}`
      )
      const data = await res.json()
      if (data.results?.[0]) {
        setLocation(data.results[0].formatted_address)
      }
    } catch (error) {
      setLocation('Unknown location')
    }
  }

  if (!rider) return <div className="p-8 text-white">Loading...</div>

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <button 
        onClick={() => router.push('/')}
        className="mb-6 px-4 py-2 bg-gray-700 rounded hover:bg-gray-600"
      >
        ← Back to Dashboard
      </button>

      <div className="max-w-2xl mx-auto bg-gray-800 rounded-lg p-6">
        <h1 className="text-3xl font-bold mb-6">Rider Details</h1>
        
        <div className="space-y-4">
          <div>
            <label className="text-gray-400 text-sm">Device ID</label>
            <div className="text-xl font-bold">{rider.deviceId}</div>
          </div>

          <div>
            <label className="text-gray-400 text-sm">Device Model</label>
            <div className="text-lg">{rider.deviceModel}</div>
          </div>

          <div>
            <label className="text-gray-400 text-sm">OS Version</label>
            <div className="text-lg">Android {rider.osVersion}</div>
          </div>

          <div>
            <label className="text-gray-400 text-sm">Status</label>
            <div className="text-lg">
              {rider.isActive ? (
                <span className="text-green-400">● Active</span>
              ) : (
                <span className="text-gray-400">○ Inactive</span>
              )}
            </div>
          </div>

          {rider.currentLocation && (
            <>
              <div>
                <label className="text-gray-400 text-sm">Current Location</label>
                <div className="text-lg">{location}</div>
              </div>

              <div>
                <label className="text-gray-400 text-sm">Coordinates</label>
                <div className="text-sm text-gray-300">
                  {rider.currentLocation.lat.toFixed(6)}, {rider.currentLocation.lng.toFixed(6)}
                </div>
              </div>

              <div>
                <label className="text-gray-400 text-sm">Battery Level</label>
                <div className="text-lg">{rider.currentLocation.batteryLevel}%</div>
              </div>
            </>
          )}

          <div>
            <label className="text-gray-400 text-sm">Last Seen</label>
            <div className="text-lg">{new Date(rider.lastSeen).toLocaleString()}</div>
          </div>

          <div>
            <label className="text-gray-400 text-sm">Registered</label>
            <div className="text-lg">{new Date(rider.createdAt).toLocaleString()}</div>
          </div>
        </div>
      </div>
    </div>
  )
}
