'use client'

import { useRouter } from 'next/navigation'

function getTimeAgo(dateString: string) {
  const now = new Date()
  const past = new Date(dateString)
  const diffMs = now.getTime() - past.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  
  if (diffMins < 1) return 'Just now'
  if (diffMins < 60) return `${diffMins}m ago`
  const diffHours = Math.floor(diffMins / 60)
  if (diffHours < 24) return `${diffHours}h ago`
  const diffDays = Math.floor(diffHours / 24)
  return `${diffDays}d ago`
}

export default function RiderList({ riders, selectedRider, onSelectRider }: any) {
  const router = useRouter()
  console.log('RiderList - riders:', riders)
  
  return (
    <div className="flex-1 overflow-y-auto p-4">
      <h2 className="text-lg font-bold mb-4">Active Riders ({riders.length})</h2>
      <div className="space-y-2">
        {riders.map((rider: any) => (
          <div
            key={rider.deviceId || rider.device_id}
            onClick={() => router.push(`/rider/${rider.deviceId || rider.device_id}`)}
            className="p-3 rounded cursor-pointer bg-gray-700 hover:bg-gray-600"
          >
            <div className="font-bold">{rider.deviceId || rider.device_id}</div>
            <div className="text-sm text-gray-300">{rider.deviceModel || rider.device_model}</div>
            {rider.lastSeen || rider.last_seen ? (
              <div className="text-xs text-gray-400 mt-1">
                {getTimeAgo(rider.lastSeen || rider.last_seen)}
              </div>
            ) : null}
            {rider.currentLocation && (
              <div className="text-xs text-green-400 mt-1">● Live</div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
