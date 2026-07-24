interface RelationButtonProps {
  label: string;
  onNavigate?: () => void;
}

export function RelationButton({
  label,
  onNavigate,
}: RelationButtonProps) {
  if (!onNavigate) {
    return <span>{label}</span>;
  }

  return (
    <button className="relation-button" onClick={onNavigate} type="button">
      {label}
    </button>
  );
}
