'use client'

import { APIProvider, Map, Polyline, Marker } from '@vis.gl/react-google-maps'

const GOOGLE_MAPS_API_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || ''

export default function MapComponent({ routePath, center }: any) {
  return (
    <APIProvider apiKey={GOOGLE_MAPS_API_KEY}>
      <Map
        defaultCenter={center}
        defaultZoom={13}
        mapId="rider-route-map"
        style={{ width: '100%', height: '100%' }}
      >
        {routePath.length > 0 && (
          <>
            <Polyline
              path={routePath}
              strokeColor="#3B82F6"
              strokeWeight={4}
            />
            <Marker position={routePath[0]} label="S" />
            <Marker position={routePath[routePath.length - 1]} label="E" />
          </>
        )}
      </Map>
    </APIProvider>
  )
}
