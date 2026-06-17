'use client'

import { useEffect, useRef, useState } from 'react'
import QRCode from 'qrcode'

export default function AppInstallPage() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [downloadUrl, setDownloadUrl] = useState('')

  useEffect(() => {
    setDownloadUrl(`${window.location.origin}/ridesync.apk`)
  }, [])

  useEffect(() => {
    if (canvasRef.current && downloadUrl) {
      QRCode.toCanvas(canvasRef.current, downloadUrl, {
        width: 300,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        }
      })
    }
  }, [downloadUrl])

  const handleDownload = () => {
    window.location.href = downloadUrl
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <div className="max-w-2xl mx-auto text-center">
        <h1 className="text-4xl font-bold mb-4">Install RideSync</h1>
        <p className="text-gray-400 mb-8">Scan QR code or click the button to install</p>

        <div className="bg-gray-800 rounded-lg p-8 mb-6">
          <h2 className="text-xl font-semibold mb-4">Scan QR Code</h2>
          <div className="flex justify-center mb-4">
            <canvas ref={canvasRef} className="bg-white p-4 rounded"></canvas>
          </div>
          <p className="text-sm text-gray-400">Scan with your Android device camera</p>
        </div>

        <div className="bg-gray-800 rounded-lg p-8">
          <h2 className="text-xl font-semibold mb-4">Direct Download</h2>
          <button
            onClick={handleDownload}
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-lg text-lg"
          >
            Download APK
          </button>
          <p className="text-sm text-gray-400 mt-4">
            Click to download and install on your device
          </p>
        </div>

        <div className="mt-8 text-left bg-gray-800 rounded-lg p-6">
          <h3 className="text-lg font-semibold mb-3">Installation Steps:</h3>
          <ol className="list-decimal list-inside space-y-2 text-gray-300">
            <li>Download the APK file</li>
            <li>Open the downloaded file</li>
            <li>Allow installation from unknown sources if prompted</li>
            <li>Tap Install</li>
            <li>Open RideSync and grant location permissions</li>
          </ol>
        </div>

        <div className="mt-6">
          <a href="/" className="text-blue-400 hover:text-blue-300">
            ← Back to Dashboard
          </a>
        </div>
      </div>
    </div>
  )
}
