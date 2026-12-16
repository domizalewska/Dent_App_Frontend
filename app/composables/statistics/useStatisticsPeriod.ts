import type { Ref } from 'vue'
import { getCurrentYearMonth } from '~/utils/formatDate'

export interface YearMonth {
  year: number
  month: number
}

export type StatisticsPeriodMode = 'month' | 'year'

export function useStatisticsPeriod(): {
  period: Ref<YearMonth>
  mode: Ref<StatisticsPeriodMode>
  query: ComputedRef<{ year: number; month?: number; period: StatisticsPeriodMode }>
} {
  const period = useState<YearMonth>('statistics-period', getCurrentYearMonth)
  const mode = useState<StatisticsPeriodMode>('statistics-period-mode', () => 'month')
  const query = computed(() =>
    mode.value === 'year'
      ? { year: period.value.year, period: mode.value }
      : { year: period.value.year, month: period.value.month, period: mode.value },
  )

  return { period, mode, query }
}
