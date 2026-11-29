import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Loader2, CreditCard, Calendar } from 'lucide-react'
import api from '@/lib/api'
import { formatDate, formatCurrency } from '@/lib/utils'

export default function Subscription() {
  const [subscription, setSubscription] = useState(null)
  const [plans, setPlans] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    setIsLoading(true)
    try {
      const [subRes, plansRes] = await Promise.all([
        api.get('/subscriptions/my-subscription'),
        api.get('/subscriptions/plans'),
      ])
      setSubscription(subRes.data.data)
      setPlans(plansRes.data.data || [])
    } catch (error) {
      console.error('Failed to fetch:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const getStatusVariant = (status) => {
    switch (status) {
      case 'ACTIVE': return 'success'
      case 'EXPIRED': return 'destructive'
      default: return 'secondary'
    }
  }

  const daysRemaining = () => {
    if (!subscription) return 0
    const end = new Date(subscription.endDate)
    const now = new Date()
    return Math.max(0, Math.ceil((end - now) / (1000 * 60 * 60 * 24)))
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">My Subscription</h2>
        <p className="text-muted-foreground">View your current plan and renew</p>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : subscription ? (
        <>
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5" />
                  Current Plan
                </CardTitle>
                <Badge variant={getStatusVariant(subscription.status)}>
                  {subscription.status}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-2xl font-bold">{subscription.planId?.name || 'N/A'}</span>
                <span className="text-2xl font-bold text-primary">
                  {formatCurrency(subscription.planId?.price || 0)}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                <div>
                  <p className="text-sm text-muted-foreground">Start Date</p>
                  <p className="font-medium">{formatDate(subscription.startDate)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">End Date</p>
                  <p className="font-medium">{formatDate(subscription.endDate)}</p>
                </div>
              </div>
              <div className="pt-4 border-t">
                <p className="text-sm text-muted-foreground">Days Remaining</p>
                <p className={`text-3xl font-bold ${daysRemaining() === 0 ? 'text-destructive' : 'text-green-600'}`}>
                  {daysRemaining()}
                </p>
              </div>
            </CardContent>
          </Card>

          {subscription.status === 'EXPIRED' && (
            <Card className="border-yellow-200 bg-yellow-50">
              <CardContent className="py-4">
                <p className="text-center text-yellow-800">
                  Your subscription has expired. Please renew to continue using the gym.
                </p>
              </CardContent>
            </Card>
          )}
        </>
      ) : (
        <Card>
          <CardContent className="py-8">
            <p className="text-center text-muted-foreground">No active subscription</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}