export function LoadingState() {
  return (
    <div className="status-card">
      <div className="status-card__spinner" aria-hidden="true" />
      <div>
        <h2>Şube verileri yükleniyor</h2>
        <p>Harita ve marker'lar hazırlanırken lütfen bekleyin.</p>
      </div>
    </div>
  );
}
