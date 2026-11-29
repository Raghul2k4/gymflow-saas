import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import api from '../lib/api';
import { Building, Check, X, Clock } from 'lucide-react';

export default function Approvals() {
  const [pendingGyms, setPendingGyms] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPendingGyms();
  }, []);

  const fetchPendingGyms = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/gyms', { params: { status: 'PENDING', limit: 50 } });
      setPendingGyms(data.data.data);
    } catch (error) {
      console.error('Error fetching pending gyms:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (gymId) => {
    try {
      await api.post(`/gyms/${gymId}/approve`);
      setPendingGyms(gyms => gyms.filter(g => g._id !== gymId));
    } catch (error) {
      console.error('Error approving gym:', error);
      alert('Failed to approve gym');
    }
  };

  const handleReject = async (gymId) => {
    try {
      await api.post(`/gyms/${gymId}/reject`);
      setPendingGyms(gyms => gyms.filter(g => g._id !== gymId));
    } catch (error) {
      console.error('Error rejecting gym:', error);
      alert('Failed to reject gym');
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Approvals</h1>
          <p className="text-muted-foreground mt-1">Review and approve pending gym registrations</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Pending Approvals ({pendingGyms.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p className="text-center text-muted-foreground py-8">Loading pending gyms...</p>
            ) : pendingGyms.length === 0 ? (
              <div className="text-center py-12">
                <Building className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">No pending gym approvals</p>
              </div>
            ) : (
              <div className="space-y-4">
                {pendingGyms.map((gym) => (
                  <div
                    key={gym._id}
                    className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 border rounded-lg gap-4"
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-yellow-100 dark:bg-yellow-900 rounded-lg">
                        <Building className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
                      </div>
                      <div>
                        <h3 className="font-semibold">{gym.name}</h3>
                        <p className="text-sm text-muted-foreground">{gym.address}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {gym.contactEmail} • {gym.contactPhone}
                        </p>
                        {gym.adminId && (
                          <p className="text-xs text-purple-600 dark:text-purple-400 mt-1">
                            Admin: {gym.adminId.fullName || gym.adminId.username}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => handleApprove(gym._id)}
                      >
                        <Check className="h-4 w-4 mr-1" /> Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleReject(gym._id)}
                      >
                        <X className="h-4 w-4 mr-1" /> Reject
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
