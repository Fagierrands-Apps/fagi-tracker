'use client'

import { useEffect, useState } from 'react'
import RiderMap from './components/RiderMap'
import RiderList from './components/RiderList'
import StatsPanel from './components/StatsPanel'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://backend-acme254.vercel.app'

export default function Home() {
  const [riders, setRiders] = useState<any[]>([])
  const [stats, setStats] = useState({ totalRiders: 0, activeRiders: 0, totalDistanceToday: 0 })
  const [selectedRider, setSelectedRider] = useState<any>(null)

  useEffect(() => {
    fetchRiders()
    fetchStats()
    const interval = setInterval(() => {
      fetchRiders()
      fetchStats()
    }, 30000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    if (!API_URL) return
    
    const ws = new WebSocket(API_URL.replace('https', 'wss').replace('http', 'ws') + '/ws')
    
    ws.onmessage = (event) => {
      const message = JSON.parse(event.data)
      if (message.type === 'rider_location') {
        setRiders(prev => prev.map(r => 
          r.device_id === message.data.deviceId 
            ? { ...r, currentLocation: { lat: message.data.latitude, lng: message.data.longitude }, last_seen: message.data.timestamp }
            : r
        ))
      }
    }

    ws.onerror = () => console.log('WebSocket connection failed')

    return () => ws.close()
  }, [])

  const fetchRiders = async () => {
    try {
      console.log('Fetching riders from:', `${API_URL}/api/riders`)
      const res = await fetch(`${API_URL}/api/riders`)
      console.log('Response status:', res.status)
      const data = await res.json()
      console.log('Riders data:', data)
      
      // Transform backend data and filter only riders with current location
      const ridersWithLocation = data.riders
        .filter((r: any) => r.currentLocation && r.currentLocation.latitude && r.currentLocation.longitude)
        .map((r: any) => ({
          ...r,
          currentLocation: {
            lat: r.currentLocation.latitude,
            lng: r.currentLocation.longitude
          }
        }))
      
      console.log('Transformed riders:', ridersWithLocation)
      setRiders(ridersWithLocation)
    } catch (error) {
      console.error('Failed to fetch riders:', error)
    }
  }

  const fetchStats = async () => {
    try {
      console.log('Fetching stats from:', `${API_URL}/api/stats/overview`)
      const res = await fetch(`${API_URL}/api/stats/overview`)
      console.log('Stats response status:', res.status)
      const data = await res.json()
      console.log('Stats data:', data)
      setStats(data)
    } catch (error) {
      console.error('Failed to fetch stats:', error)
    }
  }

  return (
    <div className="h-screen flex flex-col">
      <header className="bg-gray-800 p-4 border-b border-gray-700 flex items-center justify-between">
        <h1 className="text-2xl font-bold">🚴 Rider Tracker Dashboard</h1>
        <a 
          href="/install" 
          className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded text-sm font-semibold"
        >
          📱 Install App
        </a>
      </header>

      <div className="flex-1 flex overflow-hidden">
        <aside className="w-80 bg-gray-800 border-r border-gray-700 flex flex-col">
          <StatsPanel stats={stats} />
          <RiderList 
            riders={riders} 
            selectedRider={selectedRider}
            onSelectRider={setSelectedRider}
          />
        </aside>

        <main className="flex-1">
          <RiderMap riders={riders} selectedRider={selectedRider} />
        </main>
      </div>
    </div>
  )
}
