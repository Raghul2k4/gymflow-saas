import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import api from '../lib/api';
import { Building, Check, X, Power, Edit, Trash2 } from 'lucide-react';

const statusColors = {
  PENDING: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
  ACTIVE: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
  INACTIVE: 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200',
  REJECTED: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
};

export default function Gyms() {
  const [gyms, setGyms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchGyms();
  }, [page, statusFilter]);

  const fetchGyms = async () => {
    try {
      setLoading(true);
      const params = { page, limit: 10 };
      if (statusFilter) params.status = statusFilter;

      const { data } = await api.get('/gyms', { params });
      setGyms(data.data.data);
      setTotalPages(data.data.totalPages);
    } catch (error) {
      console.error('Error fetching gyms:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (gymId) => {
    try {
      await api.post(`/gyms/${gymId}/approve`);
      fetchGyms();
    } catch (error) {
      console.error('Error approving gym:', error);
      alert('Failed to approve gym');
    }
  };

  const handleReject = async (gymId) => {
    try {
      await api.post(`/gyms/${gymId}/reject`);
      fetchGyms();
    } catch (error) {
      console.error('Error rejecting gym:', error);
      alert('Failed to reject gym');
    }
  };

  const handleActivate = async (gymId) => {
    try {
      await api.post(`/gyms/${gymId}/activate`);
      fetchGyms();
    } catch (error) {
      console.error('Error activating gym:', error);
    }
  };

  const handleDeactivate = async (gymId) => {
    try {
      await api.post(`/gyms/${gymId}/deactivate`);
      fetchGyms();
    } catch (error) {
      console.error('Error deactivating gym:', error);
    }
  };

  const filteredGyms = gyms.filter(gym =>
    gym.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold">Gyms</h1>
            <p className="text-muted-foreground mt-1">Manage all gyms on the platform</p>
          </div>
        </div>

        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row gap-4">
              <Input
                placeholder="Search gyms..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="max-w-sm"
              />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="flex h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="">All Statuses</option>
                <option value="PENDING">Pending</option>
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
                <option value="REJECTED">Rejected</option>
              </select>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p className="text-center text-muted-foreground py-8">Loading gyms...</p>
            ) : filteredGyms.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">No gyms found.</p>
            ) : (
              <div className="space-y-4">
                {filteredGyms.map((gym) => (
                  <div
                    key={gym._id}
                    className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 border rounded-lg gap-4"
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-purple-100 dark:bg-purple-900 rounded-lg">
                        <Building className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                      </div>
                      <div>
                        <h3 className="font-semibold">{gym.name}</h3>
                        <p className="text-sm text-muted-foreground">{gym.address}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {gym.contactEmail} • {gym.contactPhone}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[gym.status]}`}>
                        {gym.status}
                      </span>
                      {gym.status === 'PENDING' && (
                        <>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleApprove(gym._id)}
                          >
                            <Check className="h-4 w-4 mr-1" /> Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleReject(gym._id)}
                          >
                            <X className="h-4 w-4 mr-1" /> Reject
                          </Button>
                        </>
                      )}
                      {gym.status === 'ACTIVE' && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleDeactivate(gym._id)}
                        >
                          <Power className="h-4 w-4 mr-1" /> Deactivate
                        </Button>
                      )}
                      {gym.status === 'INACTIVE' && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleActivate(gym._id)}
                        >
                          <Check className="h-4 w-4 mr-1" /> Activate
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {totalPages > 1 && (
              <div className="flex justify-center gap-2 mt-6">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                >
                  Previous
                </Button>
                <span className="flex items-center px-4 text-sm">
                  Page {page} of {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                >
                  Next
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
