export type GenderSplit = {
  total: number
  female: number
  male: number
  unknown_gender: number
}

export type GusVisits = {
  completed: GenderSplit
  no_show: GenderSplit
  under_18: GenderSplit
  adults: GenderSplit
  pregnant: number
  average_per_patient: number
}

export type GusPatients = {
  treated: GenderSplit
  first_time: GenderSplit
  returning: GenderSplit
  under_18: GenderSplit
  adults: GenderSplit
  pregnant: number
}

export type GusAgeGroup = {
  label: string
  from: number
  to: number | null
  patients: GenderSplit
  visits: GenderSplit
}

export type GusMonthly = {
  month: number
  visits: GenderSplit
  patients: GenderSplit
  new_patients: GenderSplit
  no_show: GenderSplit
  pregnant: number
}

export type GusWeekday = {
  day: number
  label: string
  visits: GenderSplit
}

export type GusBreakdownItem = {
  name: string
  visits: GenderSplit
}

export type GusStatistics = {
  year: number
  visits: GusVisits
  patients: GusPatients
  age_groups: GusAgeGroup[]
  monthly: GusMonthly[]
  weekdays: GusWeekday[]
  services: GusBreakdownItem[]
  doctors: GusBreakdownItem[]
}
