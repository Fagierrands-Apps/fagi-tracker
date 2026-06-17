'use client'

import { APIProvider, Map, AdvancedMarker, useMap, useMapsLibrary } from '@vis.gl/react-google-maps'
import { useEffect, useState, useRef } from 'react'

const GOOGLE_MAPS_API_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY || ''
const NAIROBI_CENTER = { lat: -1.286389, lng: 36.817223 }

const RIDER_COLORS = [
  '#00E676', // Green
  '#FF5252', // Red
  '#FFD740', // Yellow
  '#40C4FF', // Blue
  '#E040FB', // Purple
  '#FF6E40', // Orange
]

function GeofenceCircles() {
  const map = useMap()

  useEffect(() => {
    if (!map) return

    // 20km border circle only
    const border = new google.maps.Circle({
      map,
      center: NAIROBI_CENTER,
      radius: 20000,
      strokeColor: '#00E676',
      strokeOpacity: 0.8,
      strokeWeight: 3,
      fillColor: 'transparent',
    })

    return () => {
      border.setMap(null)
    }
  }, [map])

  return null
}

function PlacesAutocomplete({ onPickupSelect, onDropoffSelect }: { 
  onPickupSelect: (place: google.maps.places.PlaceResult | null) => void
  onDropoffSelect: (place: google.maps.places.PlaceResult | null) => void
}) {
  const places = useMapsLibrary('places')
  const pickupRef = useRef<HTMLInputElement>(null)
  const dropoffRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!places || !pickupRef.current || !dropoffRef.current) return

    const options = {
      fields: ['geometry', 'name', 'formatted_address'],
      bounds: new google.maps.LatLngBounds(
        new google.maps.LatLng(-1.4, 36.6),
        new google.maps.LatLng(-1.1, 37.1)
      ),
    }

    const pickupAc = new places.Autocomplete(pickupRef.current, options)
    const dropoffAc = new places.Autocomplete(dropoffRef.current, options)

    pickupAc.addListener('place_changed', () => {
      onPickupSelect(pickupAc.getPlace())
    })

    dropoffAc.addListener('place_changed', () => {
      onDropoffSelect(dropoffAc.getPlace())
    })

    return () => {
      google.maps.event.clearInstanceListeners(pickupAc)
      google.maps.event.clearInstanceListeners(dropoffAc)
    }
  }, [places, onPickupSelect, onDropoffSelect])

  return (
    <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-10 flex gap-2">
      <input
        ref={pickupRef}
        type="text"
        placeholder="Pick up location..."
        className="w-64 px-4 py-2 bg-gray-800 text-white rounded-lg shadow-lg border border-gray-700 focus:outline-none focus:border-green-500"
      />
      <input
        ref={dropoffRef}
        type="text"
        placeholder="Drop off location..."
        className="w-64 px-4 py-2 bg-gray-800 text-white rounded-lg shadow-lg border border-gray-700 focus:outline-none focus:border-blue-500"
      />
    </div>
  )
}

function RouteDrawer({ pickup, dropoff }: { 
  pickup: google.maps.places.PlaceResult | null
  dropoff: google.maps.places.PlaceResult | null
}) {
  const map = useMap()
  const [directionsRenderer, setDirectionsRenderer] = useState<google.maps.DirectionsRenderer | null>(null)

  useEffect(() => {
    if (!map) return
    const renderer = new google.maps.DirectionsRenderer({
      map,
      suppressMarkers: false,
      polylineOptions: {
        strokeColor: '#00E676',
        strokeWeight: 4,
      }
    })
    setDirectionsRenderer(renderer)
    return () => {
      renderer.setMap(null)
    }
  }, [map])

  useEffect(() => {
    if (!pickup?.geometry?.location || !dropoff?.geometry?.location || !directionsRenderer) {
      console.log('Missing data:', { pickup: !!pickup, dropoff: !!dropoff, renderer: !!directionsRenderer })
      return
    }

    console.log('Drawing route...')
    const directionsService = new google.maps.DirectionsService()
    
    directionsService.route({
      origin: pickup.geometry.location,
      destination: dropoff.geometry.location,
      travelMode: google.maps.TravelMode.DRIVING,
    }, (result, status) => {
      console.log('Route status:', status)
      if (status === 'OK' && result) {
        directionsRenderer.setDirections(result)
        console.log('Route drawn!')
      } else {
        console.error('Route failed:', status)
      }
    })
  }, [pickup, dropoff, directionsRenderer])

  return null
}

export default function RiderMap({ riders, selectedRider }: any) {
  const center = selectedRider?.currentLocation || NAIROBI_CENTER
  const [pickup, setPickup] = useState<google.maps.places.PlaceResult | null>(null)
  const [dropoff, setDropoff] = useState<google.maps.places.PlaceResult | null>(null)
  
  console.log('RiderMap - riders:', riders)
  console.log('Pickup:', pickup?.formatted_address)
  console.log('Dropoff:', dropoff?.formatted_address)
  
  if (!GOOGLE_MAPS_API_KEY) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-gray-800">
        <div className="text-center">
          <p className="text-xl mb-2">⚠️ Google Maps API Key Missing</p>
          <p className="text-sm text-gray-400">Add NEXT_PUBLIC_GOOGLE_MAPS_KEY to Vercel environment variables</p>
        </div>
      </div>
    )
  }
  
  return (
    <APIProvider apiKey={GOOGLE_MAPS_API_KEY}>
      <Map
        defaultCenter={center}
        defaultZoom={11}
        mapId="DEMO_MAP_ID"
        colorScheme="DARK"
        className="w-full h-full"
        styles={[
          { elementType: 'geometry', stylers: [{ color: '#242f3e' }] },
          { elementType: 'labels.text.stroke', stylers: [{ color: '#242f3e' }] },
          { elementType: 'labels.text.fill', stylers: [{ color: '#746855' }] },
          { featureType: 'administrative.locality', elementType: 'labels.text.fill', stylers: [{ color: '#d59563' }] },
          { featureType: 'poi', stylers: [{ visibility: 'off' }] },
          { featureType: 'poi.park', elementType: 'geometry', stylers: [{ color: '#263c3f' }] },
          { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#38414e' }] },
          { featureType: 'road', elementType: 'geometry.stroke', stylers: [{ color: '#212a37' }] },
          { featureType: 'road', elementType: 'labels.text.fill', stylers: [{ color: '#9ca5b3' }] },
          { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#746855' }] },
          { featureType: 'road.highway', elementType: 'geometry.stroke', stylers: [{ color: '#1f2835' }] },
          { featureType: 'transit', stylers: [{ visibility: 'off' }] },
          { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#17263c' }] },
          { featureType: 'water', elementType: 'labels.text.fill', stylers: [{ color: '#515c6d' }] }
        ]}
        disableDefaultUI={false}
        zoomControl={true}
        mapTypeControl={false}
        streetViewControl={false}
        fullscreenControl={true}
      >
        <GeofenceCircles />
        <RouteDrawer pickup={pickup} dropoff={dropoff} />
        <PlacesAutocomplete onPickupSelect={setPickup} onDropoffSelect={setDropoff} />
        {riders.map((rider: any, index: number) => {
          const color = RIDER_COLORS[index % RIDER_COLORS.length]
          return rider.currentLocation && (
            <AdvancedMarker
              key={rider.deviceId || rider.device_id}
              position={rider.currentLocation}
            >
              <div 
                className="w-10 h-10 rounded-full flex items-center justify-center text-white text-lg font-bold shadow-lg"
                style={{ backgroundColor: color }}
              >
                R
              </div>
            </AdvancedMarker>
          )
        })}
      </Map>
    </APIProvider>
  )
}
