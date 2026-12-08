export default function AgentPanel() {
  return (
    <section className="card">
      <h1>Agent Operations Panel</h1>
      <p className="page-subtitle">
        Delivery agent workspace for managing parcel transit stages and hub status.
      </p>
      <div
        style={{
          marginTop: '1.5rem',
          padding: '1.25rem',
          borderRadius: '10px',
          backgroundColor: '#f8fafc',
          border: '1px dashed #cbd5e1',
        }}
      >
        <h2 style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>
          Parcel Status Updates
        </h2>
        <p style={{ margin: 0, color: '#64748b' }}>
          Status progression controls (booked → in-transit → out-for-delivery → delivered)
          will be managed from this panel.
        </p>
      </div>
    </section>
  );
}
