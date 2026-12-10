export const PENDO_PROP_REGEX = /^[a-zA-Z_][a-zA-Z0-9_]{0,31}$/;

export interface PendoPropertyAuditResult {
  isDirty: boolean;
  notes: string[];
}

export function auditEventProperties(
  props: Record<string, unknown> = {}
): PendoPropertyAuditResult {
  const notes: string[] = [];
  for (const key of Object.keys(props)) {
    if (key === 'error') {
      notes.push('Reserved property name "error" used');
    }
    if (key.startsWith('__') || key.endsWith('__')) {
      notes.push(`Double underscore in "${key}"`);
    }
    if (!PENDO_PROP_REGEX.test(key)) {
      notes.push(`Invalid schema format for property "${key}"`);
    }
  }
  return { isDirty: notes.length > 0, notes };
}
