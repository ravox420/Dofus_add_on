import type { VerificationStatus } from "../domain/common";

const labels: Record<VerificationStatus, string> = {
  verified: "Verificado",
  unverified: "Não verificado",
  unknown: "Desconhecido",
};

export function VerificationBadge({
  status,
}: {
  status: VerificationStatus;
}) {
  return <span className={`badge ${status}`}>{labels[status]}</span>;
}
