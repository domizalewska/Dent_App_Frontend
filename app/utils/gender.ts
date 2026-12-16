const GENDER_LABELS: Record<string, string> = {
  MALE: 'Mężczyzna',
  M: 'Mężczyzna',
  FEMALE: 'Kobieta',
  F: 'Kobieta',
}

export function genderLabel(gender?: string | null): string {
  return (gender && GENDER_LABELS[gender]) || '—'
}
