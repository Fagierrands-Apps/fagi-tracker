'use client'

import dynamic from 'next/dynamic'
import { useMemo } from 'react'

const NAIROBI_CENTER = { lat: -1.286389, lng: 36.817223 }

const RIDER_COLORS = [
  '#00E676', '#FF5252', '#FFD740', '#40C4FF', '#E040FB', '#FF6E40',
]

// Dynamically import SimpleMap to avoid SSR issues
const SimpleMap = dynamic(() => import('../../../components/SimpleMap'), { ssr: false })

export default function RiderMap({ riders, selectedRider }: any) {
  const center = selectedRider?.currentLocation || NAIROBI_CENTER
  
  const markers = useMemo(() => {
    return riders.map((rider: any, index: number) => ({
      position: rider.currentLocation,
      color: RIDER_COLORS[index % RIDER_COLORS.length],
      label: 'R',
      deviceId: rider.deviceId || rider.device_id
    })).filter((m: any) => m.position)
  }, [riders])
  
  return <SimpleMap center={center} markers={markers} />
}
