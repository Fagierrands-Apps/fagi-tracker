'use client'

export default function StatsPanel({ stats }: any) {
  return (
    <div className="p-4 border-b border-gray-700">
      <div className="grid grid-cols-3 gap-4">
        <div>
          <div className="text-2xl font-bold text-green-500">{stats.totalRiders}</div>
          <div className="text-xs text-gray-400">Total Riders</div>
        </div>
        <div>
          <div className="text-2xl font-bold text-green-500">{stats.activeRiders}</div>
          <div className="text-xs text-gray-400">Active Now</div>
        </div>
        <div>
          <div className="text-2xl font-bold text-green-500">{stats.totalDistanceToday.toFixed(1)} km</div>
          <div className="text-xs text-gray-400">Today</div>
        </div>
      </div>
    </div>
  )
}
