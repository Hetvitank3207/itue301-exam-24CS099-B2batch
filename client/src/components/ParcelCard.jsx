const STATUS_COLOR_MAP = {
  booked: {
    backgroundColor: '#dbeafe',
    color: '#1e40af',
    border: '1px solid #93c5fd',
  },
  'in-transit': {
    backgroundColor: '#ffedd5',
    color: '#9a3412',
    border: '1px solid #fdba74',
  },
  'out-for-delivery': {
    backgroundColor: '#f3e8ff',
    color: '#6b21a8',
    border: '1px solid #d8b4fe',
  },
  delivered: {
    backgroundColor: '#dcfce7',
    color: '#166534',
    border: '1px solid #86efac',
  },
  cancelled: {
    backgroundColor: '#f1f5f9',
    color: '#475569',
    border: '1px solid #cbd5e1',
  },
};

export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  const pillStyle = STATUS_COLOR_MAP[status] || STATUS_COLOR_MAP.cancelled;

  return (
    <article className="parcel-card">
      <div className="parcel-card-header">
        <div>
          <span className="tracking-id">{trackingId}</span>
        </div>
        <div className="badge-group">
          {serviceType === 'express' && (
            <span className="express-tag">EXPRESS</span>
          )}
          <span className="status-pill" style={pillStyle}>
            {status}
          </span>
        </div>
      </div>

      <dl className="parcel-details">
        <div className="parcel-detail">
          <dt>Destination City</dt>
          <dd>{destinationCity}</dd>
        </div>
        <div className="parcel-detail">
          <dt>Weight</dt>
          <dd>{weightKg} kg</dd>
        </div>
        <div className="parcel-detail">
          <dt>Service Type</dt>
          <dd style={{ textTransform: 'capitalize' }}>{serviceType}</dd>
        </div>
        <div className="parcel-detail">
          <dt>Charge</dt>
          <dd>₹{charge}</dd>
        </div>
      </dl>

      {status === 'booked' && (
        <div className="parcel-card-actions">
          <button
            type="button"
            className="btn btn-danger btn-sm"
            onClick={() => onCancel && onCancel(trackingId)}
          >
            Cancel
          </button>
        </div>
      )}
    </article>
  );
}
