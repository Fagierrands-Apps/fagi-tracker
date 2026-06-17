'use client'

import { MapContainer, TileLayer, Marker, Circle } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import L from 'leaflet'

// Fix Leaflet default marker icon issue
delete (L.Icon.Default.prototype as any)._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
})

export default function SimpleMap({ center, markers }: { 
  center: { lat: number, lng: number }
  markers: any[]
}) {
  return (
    <MapContainer 
      center={[center.lat, center.lng]} 
      zoom={11} 
      style={{ height: '100%', width: '100%', background: '#1f2937' }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Circle center={[center.lat, center.lng]} radius={20000} pathOptions={{ color: '#00E676', fillOpacity: 0 }} />
      {markers.map((marker, i) => (
        <Marker key={i} position={[marker.position.lat, marker.position.lng]} />
      ))}
    </MapContainer>
  )
}
