import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';

const BorrowRequestsManager = () => {
  const { authenticatedFetch } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loanDays, setLoanDays] = useState(14);

  const loadRequests = async () => {
    setLoading(true);
    try {
      const response = await authenticatedFetch('/api/borrow-requests');
      const json = await response.json();
      setRequests(json.data || []);
    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadRequests(); }, []);

  const review = async (id, action) => {
    try {
      const response = await authenticatedFetch(`/api/borrow-requests/${id}/${action}`, {
        method: 'PUT',
        body: JSON.stringify(action === 'approve' ? { loan_days: Number(loanDays) } : {})
      });
      const json = await response.json();
      if (!response.ok) throw new Error(json.error || 'Unable to review request');
      await loadRequests();
    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 700 }}>Borrow Requests</h1>
          <p style={{ color: 'var(--text-muted)' }}>Approve student book requests and set the return deadline.</p>
        </div>
        <label className="form-group" style={{ minWidth: '180px' }}>
          <span>Loan period (days)</span>
          <input className="form-control" type="number" min="1" max="365" value={loanDays} onChange={(event) => setLoanDays(event.target.value)} />
        </label>
      </div>
      {loading ? <div className="panel-card">Loading borrow requests...</div> : (
        <div className="panel-card">
          {!requests.length && <p>No borrow requests have been submitted.</p>}
          {requests.map((request) => (
            <div key={request.id} style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', padding: '1rem 0', borderBottom: '1px solid var(--border-light)' }}>
              <div>
                <strong>{request.publication?.title_en || 'Unknown publication'}</strong>
                <div>{request.reader?.display_name || request.reader?.username} ({request.reader?.username})</div>
                <small>Requested: {request.requested_at} · Status: {request.status}{request.due_date ? ` · Return by: ${request.due_date}` : ''}</small>
              </div>
              {request.status === 'pending' && (
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <button className="btn btn-primary" onClick={() => review(request.id, 'approve')}>Approve</button>
                  <button className="btn btn-secondary" onClick={() => review(request.id, 'reject')}>Reject</button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default BorrowRequestsManager;
