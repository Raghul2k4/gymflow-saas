import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Users, CreditCard, Calendar, TrendingUp } from 'lucide-react'
import api from '@/lib/api'
import useAuthStore from '@/store/authStore'
import { formatDate, formatCurrency } from '@/lib/utils'

export default function Dashboard() {
  const { gymId } = useAuthStore()
  const [stats, setStats] = useState({
    totalCustomers: 0,
    activeSubscriptions: 0,
    todayAttendance: 0,
    monthlyRevenue: 0,
  })
  const [recentActivity, setRecentActivity] = useState([])

  useEffect(() => {
    fetchDashboardData()
  }, [gymId])

  const fetchDashboardData = async () => {
    try {
      const [customersRes, subscriptionsRes, attendanceRes, paymentsRes] = await Promise.all([
        api.get('/users', { params: { gymId } }),
        api.get('/subscriptions', { params: { gymId } }),
        api.get('/attendance', { params: { gymId, date: new Date().toISOString().split('T')[0] } }),
        api.get('/payments', { params: { gymId } }),
      ])

      const customers = customersRes.data.data || []
      const subscriptions = subscriptionsRes.data.data || []
      const activeSubscriptions = subscriptions.filter(s => s.status === 'ACTIVE').length
      const attendance = attendanceRes.data.data || []
      const payments = paymentsRes.data.data || []

      const todayStr = new Date().toISOString().split('T')[0]
      const todayRevenue = payments
        .filter(p => p.status === 'COMPLETED' && p.createdAt?.startsWith(todayStr))
        .reduce((sum, p) => sum + p.amount, 0)

      setStats({
        totalCustomers: customers.length,
        activeSubscriptions,
        todayAttendance: attendance.length,
        monthlyRevenue: todayRevenue,
      })

      // Get recent attendance
      const recentRes = await api.get('/attendance', { params: { gymId, limit: 5 } })
      setRecentActivity(recentRes.data.data || [])
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error)
    }
  }

  const statCards = [
    { title: 'Total Customers', value: stats.totalCustomers, icon: Users, color: 'text-blue-600' },
    { title: 'Active Subscriptions', value: stats.activeSubscriptions, icon: CreditCard, color: 'text-green-600' },
    { title: "Today's Attendance", value: stats.todayAttendance, icon: Calendar, color: 'text-purple-600' },
    { title: "Today's Revenue", value: formatCurrency(stats.monthlyRevenue), icon: TrendingUp, color: 'text-orange-600' },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
        <p className="text-muted-foreground">Welcome back! Here's what's happening today.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Attendance</CardTitle>
        </CardHeader>
        <CardContent>
          {recentActivity.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">No recent attendance</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Customer</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentActivity.map((record) => (
                  <TableRow key={record._id}>
                    <TableCell className="font-medium">{record.userId?.fullName || 'Unknown'}</TableCell>
                    <TableCell>{formatDate(record.date)}</TableCell>
                    <TableCell>
                      <Badge variant="success">Checked In</Badge>
                    </TableCell>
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