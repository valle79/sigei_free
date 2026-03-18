// Bloques lectivos oficiales MINEDU 2026:
// Bloque 1: 16 marzo - 15 mayo
// Bloque 2: 25 mayo - 24 julio
// Bloque 3: 10 agosto - 9 octubre
// Bloque 4: 19 octubre - 18 diciembre

const BIMESTRE_RANGES = {
  1: { startMonth: 3, startDay: 16, endMonth: 5,  endDay: 15,  label: '16 Mar - 15 May' },
  2: { startMonth: 5, startDay: 25, endMonth: 7,  endDay: 24,  label: '25 May - 24 Jul' },
  3: { startMonth: 8, startDay: 10, endMonth: 10, endDay: 9,   label: '10 Ago - 09 Oct' },
  4: { startMonth: 10, startDay: 19, endMonth: 12, endDay: 18, label: '19 Oct - 18 Dic' },
}

const TRIMESTRE_RANGES = {
  1: { startMonth: 3, startDay: 16, endMonth: 6,  endDay: 13,  label: '16 Mar - 13 Jun' },
  2: { startMonth: 6, startDay: 23, endMonth: 9,  endDay: 11,  label: '23 Jun - 11 Sep' },
  3: { startMonth: 9, startDay: 21, endMonth: 12, endDay: 18,  label: '21 Sep - 18 Dic' },
}

export function getCurrentPeriodNumber(periodType) {
  const now = new Date()
  const month = now.getMonth() + 1
  const day = now.getDate()

  const ranges = periodType === 'BIMESTRE' ? BIMESTRE_RANGES : TRIMESTRE_RANGES

  for (const [num, range] of Object.entries(ranges)) {
    const start = new Date(now.getFullYear(), range.startMonth - 1, range.startDay)
    const end = new Date(now.getFullYear(), range.endMonth - 1, range.endDay)
    if (now >= start && now <= end) return Number(num)
  }

  // Si estamos antes del inicio del año escolar → Bloque 1
  if (month < 3 || (month === 3 && day < 16)) return 1

  // Si estamos después del fin del año escolar → último bloque
  return periodType === 'BIMESTRE' ? 4 : 3
}

export function getPeriodLabel(periodType, periodNumber) {
  const prefix = periodType === 'BIMESTRE' ? 'Bimestre' : 'Trimestre'
  const ordinals = ['', '1°', '2°', '3°', '4°']
  return `${ordinals[periodNumber] || ''} ${prefix}`
}

export function getPeriodDateRange(periodType, periodNumber) {
  const ranges = periodType === 'BIMESTRE' ? BIMESTRE_RANGES : TRIMESTRE_RANGES
  return ranges[periodNumber]?.label || ''
}

// Utilidad para saber las fechas de inicio y fin de un bloque
// Útil para filtrar evaluaciones diarias por período
export function getPeriodDates(periodType, periodNumber, year = new Date().getFullYear()) {
  const ranges = periodType === 'BIMESTRE' ? BIMESTRE_RANGES : TRIMESTRE_RANGES
  const range = ranges[periodNumber]
  if (!range) return null
  return {
    startDate: new Date(year, range.startMonth - 1, range.startDay),
    endDate: new Date(year, range.endMonth - 1, range.endDay),
    startStr: `${year}-${String(range.startMonth).padStart(2,'0')}-${String(range.startDay).padStart(2,'0')}`,
    endStr: `${year}-${String(range.endMonth).padStart(2,'0')}-${String(range.endDay).padStart(2,'0')}`,
  }
}