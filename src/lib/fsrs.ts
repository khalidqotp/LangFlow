export type Rating = 1 | 2 | 3 | 4

const RATING_MULTIPLIERS: Record<Rating, number> = {
  1: 1.0,
  2: 1.2,
  3: 2.5,
  4: 4.0,
}

// Massed practice intervals in hours: 2h, 1 day, 7 days
export const MASSED_INTERVALS_HOURS = [2, 24, 168]

export function getMassedIntervalHours(session: number): number {
  return MASSED_INTERVALS_HOURS[Math.min(session, MASSED_INTERVALS_HOURS.length - 1)]
}

export function calculateFSRSInterval(stability: number, rating: Rating): number {
  const newStability = Math.max(stability * RATING_MULTIPLIERS[rating], 0.5)
  return Math.max(1, Math.round(newStability))
}

export function getNewStability(stability: number, rating: Rating): number {
  return Math.max(stability * RATING_MULTIPLIERS[rating], 0.5)
}

export function addHours(date: Date, hours: number): Date {
  return new Date(date.getTime() + hours * 60 * 60 * 1000)
}

export function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * 24 * 60 * 60 * 1000)
}

export function isDue(dueDate: string): boolean {
  return new Date(dueDate) <= new Date()
}
