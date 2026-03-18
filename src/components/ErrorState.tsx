type ErrorStateProps = {
  message: string;
  onRetry: () => void;
};

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <div className="status-card status-card--error" role="alert">
      <div>
        <h2>Veri yüklenemedi</h2>
        <p>{message}</p>
      </div>
      <button type="button" className="primary-button" onClick={onRetry}>
        Yeniden dene
      </button>
    </div>
  );
}
