import { useState } from 'react';

const DEFAULT_HUBS = [
  { _id: 'hub-amd', name: 'Ahmedabad Central Hub', city: 'Ahmedabad', isOperational: true },
  { _id: 'hub-srt', name: 'Surat Ring Road Hub', city: 'Surat', isOperational: true },
  { _id: 'hub-vad', name: 'Vadodara East Hub', city: 'Vadodara', isOperational: false },
];

export default function BookParcelPage() {
  const [originHub, setOriginHub] = useState(DEFAULT_HUBS[0]._id);
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('1');
  const [serviceType, setServiceType] = useState('standard');
  const [confirmation, setConfirmation] = useState('');
  const [error, setError] = useState('');

  const parsedWeight = parseFloat(weightKg);
  const estimatedCharge =
    !Number.isNaN(parsedWeight) && parsedWeight > 0
      ? Math.round((50 + 20 * parsedWeight) * (serviceType === 'express' ? 1.5 : 1))
      : 0;

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setConfirmation('');

    if (!destinationCity.trim()) {
      setError('Please enter a destination city.');
      return;
    }

    if (Number.isNaN(parsedWeight) || parsedWeight < 0.1 || parsedWeight > 30) {
      setError('Weight must be between 0.1 kg and 30 kg.');
      return;
    }

    const generatedId = `SP${Date.now()}${Math.floor(100 + Math.random() * 900)}`;
    setConfirmation(generatedId);
    setDestinationCity('');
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

          {confirmation && (
            <div className="alert alert-success" role="status">
              Parcel booked successfully! Tracking ID: <strong>{confirmation}</strong>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="origin-hub">Origin Hub</label>
              <select
                id="origin-hub"
                name="originHubId"
                className="form-select"
                value={originHub}
                onChange={(e) => setOriginHub(e.target.value)}
                required
              >
                {DEFAULT_HUBS.map((hub) => (
                  <option key={hub._id} value={hub._id}>
                    {hub.name} — {hub.city} {!hub.isOperational ? '(Inactive)' : ''}
                  </option>
                ))}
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

            <button type="submit" className="btn btn-primary full-width">
              Confirm Booking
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
