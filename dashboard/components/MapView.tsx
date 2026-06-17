'use client'

import { APIProvider, Map, AdvancedMarker, useMap } from '@vis.gl/react-google-maps'
import { useEffect } from 'react'

const GOOGLE_MAPS_API_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY || ''

export default function MapView({ route, idleEvents = [], speedViolations = [] }: { 
  route: any[]
  idleEvents?: any[]
  speedViolations?: any[]
}) {
  if (route.length === 0) return null

  const positions = route.map(loc => ({
    lat: parseFloat(loc.latitude),
    lng: parseFloat(loc.longitude)
  }))

  const center = positions[0]

  return (
    <APIProvider apiKey={GOOGLE_MAPS_API_KEY}>
      <Map
        defaultCenter={center}
        defaultZoom={13}
        mapId="DEMO_MAP_ID"
        colorScheme="DARK"
        style={{ width: '100%', height: '100%' }}
      >
        <RoutePolyline route={route} />
        <IdleMarkers events={idleEvents} />
        <SpeedViolationMarkers violations={speedViolations} />
        <AdvancedMarker position={positions[0]}>
          <div className="bg-green-500 text-white px-2 py-1 rounded text-xs font-bold">START</div>
        </AdvancedMarker>
        <AdvancedMarker position={positions[positions.length - 1]}>
          <div className="bg-red-500 text-white px-2 py-1 rounded text-xs font-bold">END</div>
        </AdvancedMarker>
      </Map>
    </APIProvider>
  )
}

function RoutePolyline({ route }: { route: any[] }) {
  const map = useMap()

  useEffect(() => {
    if (!map) return

    const positions = route.map(loc => ({
      lat: parseFloat(loc.latitude),
      lng: parseFloat(loc.longitude)
    }))

    const polyline = new google.maps.Polyline({
      path: positions,
      geodesic: true,
      strokeColor: '#3B82F6',
      strokeOpacity: 1.0,
      strokeWeight: 4,
      map
    })

    // Add speed markers only every 20 points
    const markers: google.maps.Marker[] = []
    const step = Math.max(Math.floor(route.length / 10), 20)
    route.forEach((loc, idx) => {
      if (idx % step === 0 && loc.speed) {
        const marker = new google.maps.Marker({
          position: { lat: parseFloat(loc.latitude), lng: parseFloat(loc.longitude) },
          map,
          label: {
            text: `${Math.round(parseFloat(loc.speed))}`,
            color: '#fff',
            fontSize: '9px'
          },
          icon: {
            path: google.maps.SymbolPath.CIRCLE,
            scale: 4,
            fillColor: '#FFD740',
            fillOpacity: 0.7,
            strokeWeight: 0
          }
        })
        markers.push(marker)
      }
    })

    const bounds = new google.maps.LatLngBounds()
    positions.forEach(pos => bounds.extend(pos))
    map.fitBounds(bounds)

    return () => {
      polyline.setMap(null)
      markers.forEach(m => m.setMap(null))
    }
  }, [route, map])

  return null
}

function IdleMarkers({ events }: { events: any[] }) {
  const map = useMap()

  useEffect(() => {
    if (!map || events.length === 0) return

    const markers = events.map(event => 
      new google.maps.Marker({
        position: { lat: parseFloat(event.location.lat), lng: parseFloat(event.location.lng) },
        map,
        icon: {
          path: google.maps.SymbolPath.CIRCLE,
          scale: 8,
          fillColor: '#FFA500',
          fillOpacity: 0.9,
          strokeColor: '#fff',
          strokeWeight: 2
        },
        title: `Idle: ${event.duration} min`
      })
    )

    return () => markers.forEach(m => m.setMap(null))
  }, [events, map])

  return null
}

function SpeedViolationMarkers({ violations }: { violations: any[] }) {
  const map = useMap()

  useEffect(() => {
    if (!map || violations.length === 0) return

    const markers = violations.slice(0, 20).map(violation => 
      new google.maps.Marker({
        position: { lat: parseFloat(violation.location.lat), lng: parseFloat(violation.location.lng) },
        map,
        icon: {
          path: google.maps.SymbolPath.CIRCLE,
          scale: 6,
          fillColor: '#FF0000',
          fillOpacity: 0.8,
          strokeColor: '#fff',
          strokeWeight: 1
        },
        title: `${violation.speed} km/h`
      })
    )

    return () => markers.forEach(m => m.setMap(null))
  }, [violations, map])

  return null
}
