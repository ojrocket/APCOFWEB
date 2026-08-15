import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';

const Dashboard = () => {
  const { authenticatedFetch } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await authenticatedFetch('/api/dashboard/stats');
      const json = await res.json();
      setStats(json.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading dashboard details...</div>;
  }

  const sections = [
    { label: 'Pages', count: stats?.pages?.total || 0, published: stats?.pages?.published || 0, color: '#0f4c81' },
    { label: 'Schemes', count: stats?.schemes?.total || 0, published: stats?.schemes?.published || 0, color: '#10b981' },
    { label: 'Acts & G.O.s', count: stats?.acts?.total || 0, published: stats?.acts?.published || 0, color: '#f59e0b' },
    { label: 'Notifications', count: stats?.notifications?.total || 0, published: stats?.notifications?.published || 0, color: '#8b5cf6' },
    { label: 'Events & Gallery', count: stats?.events?.total || 0, published: stats?.events?.published || 0, color: '#ec4899' },
    { label: 'Publications', count: stats?.publications?.total || 0, published: stats?.publications?.published || 0, color: '#3b82f6' },
  ];

  return (
    <div>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 700 }}>Dashboard Overview</h1>
        <p style={{ color: 'var(--text-muted)' }}>Real-time statistics and recent content activity</p>
      </div>

      <div className="dashboard-grid">
        {sections.map((sec, idx) => (
          <div key={idx} className="stat-card" style={{ borderLeft: `4px solid ${sec.color}` }}>
            <span className="stat-label">{sec.label}</span>
            <span className="stat-value">{sec.count}</span>
            <div className="stat-footer">
              <span style={{ color: '#059669', fontWeight: 600 }}>{sec.published} Published</span>
              <span>•</span>
              <span>{sec.count - sec.published} Drafts</span>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem', marginTop: '2rem' }}>
        <div className="panel-card">
          <div className="panel-title">Recent Activity Audit Trail</div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  <th>User</th>
                  <th>Action</th>
                  <th>Collection</th>
                  <th>Record ID</th>
                  <th>Time</th>
                </tr>
              </thead>
              <tbody>
                {stats?.recent_activity?.length === 0 ? (
                  <tr>
                    <td colSpan="5" style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--text-muted)' }}>
                      No recent activities recorded.
                    </td>
                  </tr>
                ) : (
                  stats?.recent_activity?.map((act, idx) => (
                    <tr key={idx}>
                      <td style={{ fontWeight: 600 }}>{act.changed_by_name || 'System'}</td>
                      <td>
                        <span className={`badge badge-${act.action === 'update' ? 'review' : 'published'}`} style={{ textTransform: 'capitalize' }}>
                          {act.action || 'update'}
                        </span>
                      </td>
                      <td style={{ textTransform: 'capitalize' }}>{act.collection}</td>
                      <td>#{act.record_id}</td>
                      <td style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{act.changed_at}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="panel-card">
          <div className="panel-title">Workflow Actions Summary</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.75rem', background: '#fafbfc', borderRadius: '6px' }}>
              <span style={{ fontWeight: 600 }}>Pending Review</span>
              <span className="badge badge-review">{stats?.pages?.review || 0} items</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.75rem', background: '#fafbfc', borderRadius: '6px' }}>
              <span style={{ fontWeight: 600 }}>Total Active Users</span>
              <span className="badge badge-published">{stats?.users?.active || 0} active</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.75rem', background: '#fafbfc', borderRadius: '6px' }}>
              <span style={{ fontWeight: 600 }}>Media Library Items</span>
              <span className="badge badge-draft">{stats?.media?.total || 0} uploads</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
