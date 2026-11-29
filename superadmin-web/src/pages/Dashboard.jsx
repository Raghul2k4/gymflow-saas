import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import api from '../lib/api';
import { Building, Users, DollarSign, TrendingUp } from 'lucide-react';

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalGyms: 0,
    activeGyms: 0,
    pendingGyms: 0,
    totalUsers: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [gymsRes] = await Promise.all([
        api.get('/gyms', { params: { limit: 1 } }),
      ]);

      const gyms = gymsRes.data.data;

      setStats({
        totalGyms: gyms.total,
        activeGyms: gyms.data.filter(g => g.status === 'ACTIVE').length,
        pendingGyms: gyms.data.filter(g => g.status === 'PENDING').length,
        totalUsers: 0,
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: 'Total Gyms',
      value: stats.totalGyms,
      icon: Building,
      color: 'text-blue-500',
    },
    {
      title: 'Active Gyms',
      value: stats.activeGyms,
      icon: TrendingUp,
      color: 'text-green-500',
    },
    {
      title: 'Pending Approval',
      value: stats.pendingGyms,
      icon: Users,
      color: 'text-yellow-500',
    },
    {
      title: 'Platform Revenue',
      value: '$0',
      icon: DollarSign,
      color: 'text-purple-500',
    },
  ];

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <p className="text-muted-foreground">Loading dashboard...</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground mt-1">Platform overview and statistics</p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {statCards.map((stat) => {
            const Icon = stat.icon;
            return (
              <Card key={stat.title}>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    {stat.title}
                  </CardTitle>
                  <Icon className={`h-4 w-4 ${stat.color}`} />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stat.value}</div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">No recent activity to display.</p>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
