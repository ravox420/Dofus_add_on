interface EmptyStateProps {
  title: string;
  description: string;
}

export function EmptyState({ title, description }: EmptyStateProps) {
  return (
    <div className="empty-state">
      <p className="empty-icon" aria-hidden="true">
        ◇
      </p>
      <h2>{title}</h2>
      <p>{description}</p>
    </div>
  );
}
