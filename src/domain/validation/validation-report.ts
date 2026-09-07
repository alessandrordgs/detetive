export type ValidationReport = {
  consistencyErrors: string[];
  solvabilityErrors: string[];
  accepted: boolean;
};

export function createValidationReport(consistencyErrors: string[], solvabilityErrors: string[]): ValidationReport {
  return { consistencyErrors, solvabilityErrors, accepted: consistencyErrors.length === 0 && solvabilityErrors.length === 0 };
}
