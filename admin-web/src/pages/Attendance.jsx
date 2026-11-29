import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Loader2, Calendar } from 'lucide-react'
import api from '@/lib/api'
import useAuthStore from '@/store/authStore'
import { formatDate } from '@/lib/utils'

export default function Attendance() {
  const { gymId } = useAuthStore()
  const [attendance, setAttendance] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])

  useEffect(() => {
    fetchAttendance()
  }, [gymId, date])

  const fetchAttendance = async () => {
    setIsLoading(true)
    try {
      const res = await api.get('/attendance', { params: { gymId, date } })
      setAttendance(res.data.data || [])
    } catch (error) {
      console.error('Failed to fetch attendance:', error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Attendance</h2>
          <p className="text-muted-foreground">Track customer check-ins</p>
        </div>
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-muted-foreground" />
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="rounded-md border border-input bg-background px-3 py-1 text-sm"
          />
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Check-ins for {formatDate(date)}</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : attendance.length === 0 ? (
            <p className="text-center py-8 text-muted-foreground">No check-ins on this day</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Customer</TableHead>
                  <TableHead>Check-in Time</TableHead>
                  <TableHead>Device</TableHead>
                  <TableHead>IP Address</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {attendance.map((record) => (
                  <TableRow key={record._id}>
                    <TableCell className="font-medium">{record.userId?.fullName || record.userId?.username}</TableCell>
                    <TableCell>{new Date(record.date).toLocaleTimeString()}</TableCell>
                    <TableCell>{record.deviceInfo || '-'}</TableCell>
                    <TableCell>{record.ipAddress || '-'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}