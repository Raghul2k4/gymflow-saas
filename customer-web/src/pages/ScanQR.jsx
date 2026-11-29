import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Loader2, Camera, CheckCircle, XCircle } from 'lucide-react'
import api from '@/lib/api'
import useAuthStore from '@/store/authStore'

export default function ScanQR() {
  const { gymId } = useAuthStore()
  const [scannedData, setScannedData] = useState(null)
  const [result, setResult] = useState(null)
  const [isLoading, setIsLoading] = useState(false)

  const handleScan = async () => {
    // In a real app, this would use camera to scan QR
    // For demo, we'll show a simulated scan
    const sampleQR = JSON.stringify({
      gymId: gymId,
      version: 1,
      issuedAt: new Date().toISOString(),
    })
    setScannedData(JSON.parse(sampleQR))
  }

  const handleCheckIn = async () => {
    if (!scannedData) return

    setIsLoading(true)
    try {
      const res = await api.post('/attendance/checkin', {
        gymId: scannedData.gymId,
        version: scannedData.version,
        issuedAt: scannedData.issuedAt,
      })
      setResult({ success: true, message: 'Check-in successful!' })
    } catch (error) {
      setResult({
        success: false,
        message: error.response?.data?.message || 'Check-in failed'
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Scan QR</h2>
        <p className="text-muted-foreground">Scan the gym's QR code to check in</p>
      </div>

      <Card className="max-w-md mx-auto">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Camera className="h-5 w-5" />
            Scan Gym QR
          </CardTitle>
          <CardDescription>
            Point your camera at the gym's QR code
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Camera placeholder */}
          <div className="aspect-square bg-muted rounded-lg flex items-center justify-center">
            {scannedData ? (
              <div className="text-center p-4">
                <CheckCircle className="h-12 w-12 text-green-600 mx-auto mb-2" />
                <p className="font-medium">QR Scanned</p>
                <p className="text-sm text-muted-foreground">Gym: {scannedData.gymId}</p>
              </div>
            ) : (
              <div className="text-center p-4">
                <Camera className="h-12 w-12 text-muted-foreground mx-auto mb-2" />
                <p className="text-muted-foreground">Tap to scan</p>
              </div>
            )}
          </div>

          {result && (
            <div className={`p-4 rounded-lg ${result.success ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
              <p className="font-medium">{result.message}</p>
            </div>
          )}

          <div className="flex gap-2">
            {!scannedData ? (
              <Button onClick={handleScan} className="w-full">
                <Camera className="h-4 w-4 mr-2" />
                Simulate Scan
              </Button>
            ) : !result ? (
              <Button onClick={handleCheckIn} className="w-full" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Checking in...
                  </>
                ) : (
                  'Check In'
                )}
              </Button>
            ) : (
              <Button onClick={() => { setScannedData(null); setResult(null) }} className="w-full">
                Scan Again
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}