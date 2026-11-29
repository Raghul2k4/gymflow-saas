import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { CheckCircle, XCircle, Clock, CreditCard } from 'lucide-react'
import api from '@/lib/api'
import useAuthStore from '@/store/authStore'
import { formatDate } from '@/lib/utils'

export default function Dashboard() {
  const { user, gymId } = useAuthStore()
  const [subscription, setSubscription] = useState(null)
  const [stats, setStats] = useState({ totalCheckins: 0, thisMonth: 0 })

  useEffect(() => {
    fetchData()
  }, [gymId])

  const fetchData = async () => {
    try {
      const [subRes, attendanceRes] = await Promise.all([
        api.get('/subscriptions/my-subscription'),
        api.get('/attendance/my-attendance'),
      ])
      setSubscription(subRes.data.data)
      const attendance = attendanceRes.data.data || []
      const thisMonth = new Date().toISOString().startsWith(new Date().toISOString().split('-').slice(0, 2).join('-'))
      setStats({
        totalCheckins: attendance.length,
        thisMonth: attendance.filter(a => {
          const d = new Date(a.date)
          const now = new Date()
          return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
        }).length,
      })
    } catch (error) {
      console.error('Failed to fetch data:', error)
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'ACTIVE': return <CheckCircle className="h-4 w-4 text-green-600" />
      case 'EXPIRED': return <XCircle className="h-4 w-4 text-red-600" />
      default: return <Clock className="h-4 w-4 text-yellow-600" />
    }
  }

  const getStatusVariant = (status) => {
    switch (status) {
      case 'ACTIVE': return 'success'
      case 'EXPIRED': return 'destructive'
      default: return 'secondary'
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Welcome, {user?.fullName || user?.username}!</h2>
        <p className="text-muted-foreground">Your gym membership dashboard</p>
      </div>

      {/* Subscription Card */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5" />
            Subscription
          </CardTitle>
          {subscription && (
            <Badge variant={getStatusVariant(subscription.status)} className="flex items-center gap-1">
              {getStatusIcon(subscription.status)}
              {subscription.status}
            </Badge>
          )}
        </CardHeader>
        <CardContent>
          {subscription ? (
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Plan</span>
                <span className="font-medium">{subscription.planId?.name || 'N/A'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Started</span>
                <span>{formatDate(subscription.startDate)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Expires</span>
                <span className={subscription.status === 'EXPIRED' ? 'text-destructive' : ''}>
                  {formatDate(subscription.endDate)}
                </span>
              </div>
            </div>
          ) : (
            <p className="text-muted-foreground text-center py-4">No active subscription</p>
          )}
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Check-ins</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.totalCheckins}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">This Month</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.thisMonth}</div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}