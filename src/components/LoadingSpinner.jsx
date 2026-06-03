export default function LoadingSpinner({ size = 'md', text = '' }) {
  const sizeClass = size === 'lg' ? 'spinner-lg' : '';
  return (
    <div className="spinner-container" style={{ flexDirection: 'column', gap: 'var(--space-4)' }}>
      <div className={`spinner ${sizeClass}`}></div>
      {text && <p className="text-muted text-sm">{text}</p>}
    </div>
  );
}
