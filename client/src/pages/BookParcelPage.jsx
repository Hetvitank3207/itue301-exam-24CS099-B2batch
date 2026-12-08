import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient, { authHeaders } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function BookParcelPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('1');
  const [serviceType, setServiceType] = useState('standard');
  const [submitting, setSubmitting] = useState(false);
  const [createdTrackingId, setCreatedTrackingId] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;

    async function fetchHubs() {
      setHubsLoading(true);
      try {
        const res = await apiClient.get('/hubs');
        const list = res.data?.hubs || [];
        if (!ignore) {
          setHubs(list);
          const firstOperational = list.find((h) => h.isOperational) || list[0];
          if (firstOperational) {
            setOriginHubId(firstOperational._id);
          }
        }
      } catch {
        if (!ignore) {
          setError('Unable to load courier hubs right now.');
        }
      } finally {
        if (!ignore) {
          setHubsLoading(false);
        }
      }
    }

    fetchHubs();
    return () => {
      ignore = true;
    };
  }, []);

  const parsedWeight = parseFloat(weightKg);
  const estimatedCharge =
    !Number.isNaN(parsedWeight) && parsedWeight > 0
      ? Math.round((50 + 20 * parsedWeight) * (serviceType === 'express' ? 1.5 : 1))
      : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setCreatedTrackingId('');

    if (!originHubId) {
      setError('Please select an origin hub.');
      return;
    }

    if (!destinationCity.trim()) {
      setError('Please enter a destination city.');
      return;
    }

    if (Number.isNaN(parsedWeight) || parsedWeight < 0.1 || parsedWeight > 30) {
      setError('Weight must be between 0.1 kg and 30 kg.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await apiClient.post(
        '/parcels',
        {
          originHubId,
          destinationCity: destinationCity.trim(),
          weightKg: parsedWeight,
          serviceType,
        },
        { headers: authHeaders(token) }
      );

      const parcel = response.data?.parcel;
      setCreatedTrackingId(parcel?.trackingId || response.data?.trackingId || '');
      setDestinationCity('');
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setError(err.response?.data?.message || 'Failed to book parcel. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section>
      <div className="page-header">
        <div>
          <h1>Book a Parcel</h1>
          <p className="page-subtitle">
            Enter shipment details to calculate your fare and schedule dispatch.
          </p>
        </div>
      </div>

      <div className="book-layout">
        <div className="card">
          {error && (
            <div className="alert alert-error" role="alert">
              {error}
            </div>
          )}

          {createdTrackingId && (
            <div className="alert alert-success" role="status">
              Parcel booked successfully! Tracking ID:{' '}
              <strong>{createdTrackingId}</strong>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="origin-hub">Origin Hub</label>
              <select
                id="origin-hub"
                name="originHubId"
                className="form-select"
                value={originHubId}
                onChange={(e) => setOriginHubId(e.target.value)}
                disabled={hubsLoading}
                required
              >
                {hubsLoading ? (
                  <option value="">Loading hubs…</option>
                ) : hubs.length === 0 ? (
                  <option value="">No hubs available</option>
                ) : (
                  hubs.map((hub) => (
                    <option key={hub._id} value={hub._id}>
                      {hub.name} — {hub.city}
                      {!hub.isOperational ? ' (Inactive)' : ''}
                    </option>
                  ))
                )}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="destination-city">Destination City</label>
              <input
                id="destination-city"
                name="destinationCity"
                type="text"
                className="form-input"
                value={destinationCity}
                onChange={(e) => setDestinationCity(e.target.value)}
                placeholder="e.g. Anand"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="weight-kg">Weight (kg)</label>
              <span id="weight-hint" className="form-hint">
                Allowed parcel weight: 0.1 kg to 30 kg.
              </span>
              <input
                id="weight-kg"
                name="weightKg"
                type="number"
                step="0.1"
                min="0.1"
                max="30"
                className="form-input"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                aria-describedby="weight-hint"
                required
              />
            </div>

            <fieldset className="radio-fieldset">
              <legend>Service Type</legend>
              <div className="radio-group">
                <label className="radio-option">
                  <input
                    type="radio"
                    name="serviceType"
                    value="standard"
                    checked={serviceType === 'standard'}
                    onChange={(e) => setServiceType(e.target.value)}
                  />
                  <span>Standard (1x)</span>
                </label>
                <label className="radio-option">
                  <input
                    type="radio"
                    name="serviceType"
                    value="express"
                    checked={serviceType === 'express'}
                    onChange={(e) => setServiceType(e.target.value)}
                  />
                  <span>Express (1.5x)</span>
                </label>
              </div>
            </fieldset>

            <div className="estimate-box" aria-live="polite">
              <div className="estimate-label">Live Fare Preview</div>
              <div className="estimate-value">Estimated charge: ₹{estimatedCharge}</div>
            </div>

            <button
              type="submit"
              className="btn btn-primary full-width"
              disabled={submitting || hubsLoading}
            >
              {submitting ? 'Booking Parcel…' : 'Confirm Booking'}
            </button>
          </form>
        </div>

        <aside className="card">
          <h2>Pricing Rule</h2>
          <p className="page-subtitle">
            Transparent regional courier pricing calculated automatically.
          </p>
          <ul className="checklist">
            <li>Base dispatch charge: ₹50</li>
            <li>Weight fee: ₹20 per kg</li>
            <li>Express multiplier: 1.5x (rounded to nearest rupee)</li>
            <li>Example: 2 kg express = (50 + 40) × 1.5 = ₹135</li>
          </ul>
        </aside>
      </div>
    </section>
  );
}
