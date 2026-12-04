import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';

const StudentAccessManager = () => {
  const { authenticatedFetch } = useAuth();
  const [requests, setRequests] = useState([]);
  const [file, setFile] = useState(null);
  const [message, setMessage] = useState('');
  const [resetRequests, setResetRequests] = useState([]);

  const loadRequests = async () => {
    const response = await authenticatedFetch('/api/students/requests');
    const data = await response.json();
    setRequests(data.data || []);
    const resetResponse = await authenticatedFetch('/api/students/password-reset-requests');
    const resetData = await resetResponse.json();
    setResetRequests(resetData.data || []);
  };

  useEffect(() => { loadRequests().catch((error) => setMessage(error.message)); }, []);

  const importCsv = async (event) => {
    event.preventDefault();
    if (!file) return;
    const body = new FormData();
    body.append('file', file);
    const response = await authenticatedFetch('/api/students/import', { method: 'POST', body });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'CSV import failed.');
    setMessage(`Imported ${data.imported} students.`);
    setFile(null);
    event.target.reset();
  };

  const review = async (id, action) => {
    const response = await authenticatedFetch(`/api/students/requests/${id}/${action}`, { method: 'POST' });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Request update failed.');
    setMessage(data.message);
    await loadRequests();
  };

  const reviewReset = async (id, action) => {
    const response = await authenticatedFetch(`/api/students/password-reset-requests/${id}/${action}`, { method: 'POST' });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Password reset update failed.');
    setMessage(data.message);
    await loadRequests();
  };

  const pendingResetCount = resetRequests.filter((request) => request.status === 'pending').length;

  return (
    <div>
      <h1 style={{ fontSize: '1.75rem', fontWeight: 700 }}>Student Access</h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>Import the student directory and approve reader access requests.</p>
      {message && <div className="user-login-success">{message}</div>}
      {pendingResetCount > 0 && (
        <div className="panel-card" style={{ marginBottom: '1.5rem', borderLeft: '4px solid #dc2626' }}>
          <strong>Password reset notification:</strong> {pendingResetCount} approved student account(s) are waiting for password reset approval.
        </div>
      )}
      <form className="panel-card student-csv-form" onSubmit={(event) => importCsv(event).catch((error) => setMessage(error.message))}>
        <h3 className="panel-title">Import Student CSV</h3>
        <p className="user-content-meta">Required columns: <strong>roll_number</strong>, <strong>year_of_study</strong></p>
        <input type="file" accept=".csv,text/csv" onChange={(event) => setFile(event.target.files[0])} required />
        <button className="btn btn-primary" type="submit">Import CSV</button>
      </form>
      <div className="table-container">
        <table className="data-table">
          <thead><tr><th>Name</th><th>Roll Number</th><th>Year</th><th>Type</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>
            {requests.map((request) => (
              <tr key={request.id}>
                <td>{request.display_name}</td><td>{request.roll_number}</td><td>{request.year_of_study}</td>
                <td>{request.is_outsider ? 'Outsider' : 'Student directory'}</td><td>{request.status}</td>
                <td>{request.status === 'pending' && <><button className="btn btn-primary btn-sm" onClick={() => review(request.id, 'approve')}>Approve</button> <button className="btn btn-secondary btn-sm" onClick={() => review(request.id, 'reject')}>Reject</button></>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="table-container" style={{ marginTop: '1.5rem' }}>
        <h3 className="panel-title">Student Password Reset Requests</h3>
        <table className="data-table">
          <thead><tr><th>Name</th><th>Roll Number</th><th>Status</th><th>Submitted</th><th>Action</th></tr></thead>
          <tbody>
            {resetRequests.map((request) => (
              <tr key={request.id}>
                <td>{request.display_name}</td>
                <td>{request.username}</td>
                <td>{request.status}</td>
                <td>{request.created_at}</td>
                <td>
                  {request.status === 'pending' && (
                    <>
                      <button className="btn btn-primary btn-sm" onClick={() => reviewReset(request.id, 'approve').catch((error) => setMessage(error.message))}>Approve Reset</button>{' '}
                      <button className="btn btn-secondary btn-sm" onClick={() => reviewReset(request.id, 'reject').catch((error) => setMessage(error.message))}>Reject</button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default StudentAccessManager;
