import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Loader2, QrCode, Download, RefreshCw } from 'lucide-react'
import api from '@/lib/api'
import useAuthStore from '@/store/authStore'

export default function QR() {
  const { user, gymId } = useAuthStore()
  const [qrData, setQRData] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isRegenerating, setIsRegenerating] = useState(false)

  useEffect(() => {
    fetchQRData()
  }, [gymId])

  const fetchQRData = async () => {
    setIsLoading(true)
    try {
      const res = await api.get(`/gyms/${user.gymId}`)
      const gym = res.data.data
      if (gym.qrVersion > 0) {
        // QR data would be generated on demand with gymId and version
        setQRData({
          gymId: gym._id,
          version: gym.qrVersion,
          issuedAt: gym.updatedAt,
        })
      }
    } catch (error) {
      console.error('Failed to fetch QR data:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleGenerate = async () => {
    setIsRegenerating(true)
    try {
      const res = await api.post(`/gyms/${gymId}/qr/generate`)
      setQRData(res.data.data)
    } catch (error) {
      console.error('Failed to generate QR:', error)
    } finally {
      setIsRegenerating(false)
    }
  }

  const handleRegenerate = async () => {
    if (!confirm('This will invalidate the current QR code. Continue?')) return
    setIsRegenerating(true)
    try {
      const res = await api.post(`/gyms/${gymId}/qr/regenerate`)
      setQRData(res.data.data)
    } catch (error) {
      console.error('Failed to regenerate QR:', error)
    } finally {
      setIsRegenerating(false)
    }
  }

  // Generate QR code URL (using a simple QR API)
  const getQRUrl = () => {
    if (!qrData) return ''
    const data = JSON.stringify(qrData)
    return `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(data)}`
  }

  const downloadQR = () => {
    if (!qrData) return
    const link = document.createElement('a')
    link.href = getQRUrl()
    link.download = `gym-qr-${qrData.version}.png`
    link.click()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">QR Code</h2>
          <p className="text-muted-foreground">Manage gym check-in QR code</p>
        </div>
        {qrData && (
          <div className="flex gap-2">
            <Button variant="outline" onClick={downloadQR}>
              <Download className="h-4 w-4 mr-2" />
              Download
            </Button>
            <Button variant="outline" onClick={handleRegenerate} disabled={isRegenerating}>
              <RefreshCw className={`h-4 w-4 mr-2 ${isRegenerating ? 'animate-spin' : ''}`} />
              Regenerate
            </Button>
          </div>
        )}
      </div>

      <Card className="max-w-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <QrCode className="h-5 w-5" />
            Gym Check-in QR
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center">
          {isLoading ? (
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          ) : qrData ? (
            <>
              <div className="border-4 border-black rounded-lg p-2 bg-white mb-4">
                <img src={getQRUrl()} alt="QR Code" className="w-64 h-64" />
              </div>
              <p className="text-sm text-muted-foreground">
                Version: {qrData.version} | Issued: {new Date(qrData.issuedAt).toLocaleString()}
              </p>
              <p className="text-xs text-muted-foreground mt-2 text-center">
                Share this QR with your customers. Scan with the customer app to check in.
              </p>
            </>
          ) : (
            <div className="text-center py-8">
              <p className="text-muted-foreground mb-4">No QR code generated yet</p>
              <Button onClick={handleGenerate} disabled={isRegenerating}>
                {isRegenerating ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <QrCode className="h-4 w-4 mr-2" />
                    Generate QR
                  </>
                )}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}