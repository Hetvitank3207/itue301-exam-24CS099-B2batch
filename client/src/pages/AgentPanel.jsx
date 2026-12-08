import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient, { authHeaders } from '../services/api';
import { useAuth } from '../context/AuthContext';

const STATUS_FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

export default function AgentPanel() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [parcelId, setParcelId] = useState('');
  const [nextStatus, setNextStatus] = useState('in-transit');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    setFeedback('');
    setError('');

    if (!parcelId.trim()) {
      setError('Enter a parcel ID or tracking ID.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await apiClient.patch(
        `/parcels/${encodeURIComponent(parcelId.trim())}/status`,
        { status: nextStatus },
        { headers: authHeaders(token) }
      );
      const updated = response.data?.parcel;
      setFeedback(
        `Updated parcel ${updated?.trackingId || parcelId} to ${updated?.status || nextStatus}.`
      );
      setParcelId('');
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setError(err.response?.data?.message || 'Unable to update parcel status.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="card">
      <h1>Agent Operations Panel</h1>
      <p className="page-subtitle">
        Manage forward parcel status transitions along the delivery pipeline.
      </p>

      <div
        style={{
          marginTop: '1.5rem',
          padding: '1.25rem',
          borderRadius: '10px',
          backgroundColor: '#f8fafc',
          border: '1px solid #e2e8f0',
        }}
      >
        <h2 style={{ fontSize: '1.15rem', marginBottom: '0.5rem' }}>
          Parcel Status Updates
        </h2>
        <p className="form-hint" style={{ marginBottom: '1rem' }}>
          Allowed progression: {STATUS_FLOW.join(' → ')}.
        </p>

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        {feedback && (
          <div className="alert alert-success" role="status">
            {feedback}
          </div>
        )}

        <form onSubmit={handleStatusUpdate}>
          <div className="form-group">
            <label htmlFor="agent-parcel-id">Parcel ID or Tracking ID</label>
            <input
              id="agent-parcel-id"
              name="parcelId"
              type="text"
              className="form-input"
              value={parcelId}
              onChange={(e) => setParcelId(e.target.value)}
              placeholder="e.g. SP1710000000123"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="agent-next-status">Next Status</label>
            <select
              id="agent-next-status"
              name="status"
              className="form-select"
              value={nextStatus}
              onChange={(e) => setNextStatus(e.target.value)}
            >
              <option value="in-transit">in-transit</option>
              <option value="out-for-delivery">out-for-delivery</option>
              <option value="delivered">delivered</option>
            </select>
          </div>

          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Updating…' : 'Advance Status'}
          </button>
        </form>
      </div>
    </section>
  );
}
