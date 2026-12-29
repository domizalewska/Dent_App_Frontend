const formatter = new Intl.NumberFormat('pl-PL', { style: 'currency', currency: 'PLN' })

export function formatGrosze(grosze: number | null | undefined): string {
  return formatter.format((grosze ?? 0) / 100)
}

export function groszeToPln(grosze: number): number {
  return Math.round(grosze) / 100
}

export function plnToGrosze(pln: number): number {
  return Math.round(pln * 100)
}
