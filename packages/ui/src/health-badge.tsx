type HealthBadgeProps = {
  label: string;
  healthy: boolean;
};

export function HealthBadge({ label, healthy }: HealthBadgeProps) {
  const color = healthy ? '#0f8a3c' : '#b91c1c';
  const text = healthy ? 'OK' : 'ERROR';

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.5rem',
        border: `1px solid ${color}`,
        borderRadius: '999px',
        padding: '0.35rem 0.75rem',
        fontSize: '0.875rem',
      }}
    >
      <strong>{label}</strong>
      <span style={{ color }}>{text}</span>
    </span>
  );
}
