const time = (d: Date) =>
  d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })

/** "Today 3:00 PM", "Tomorrow 9:00 AM", "Sat, Dec 20 9:00 AM" */
export function formatWhen(value: string | Date) {
  const date = new Date(value)
  const now = new Date()
  const tomorrow = new Date(now.getTime() + 86_400_000)
  if (date.toDateString() === now.toDateString()) return `Today ${time(date)}`
  if (date.toDateString() === tomorrow.toDateString()) return `Tomorrow ${time(date)}`
  return `${date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })} ${time(date)}`
}

export function formatDuration(start: string, end: string) {
  const hours = Math.ceil((new Date(end).getTime() - new Date(start).getTime()) / 3_600_000)
  if (hours < 24) return `${hours} hr${hours === 1 ? '' : 's'}`
  const days = Math.round(hours / 24)
  return `${days} day${days === 1 ? '' : 's'}`
}

/** 0..1 progress of "now" through a window (clamped). */
export function windowProgress(start: string, end: string, now = Date.now()) {
  const s = new Date(start).getTime()
  const e = new Date(end).getTime()
  if (e <= s) return 1
  return Math.min(1, Math.max(0, (now - s) / (e - s)))
}

export function isLive(start: string, end: string, now = Date.now()) {
  return new Date(start).getTime() <= now && new Date(end).getTime() > now
}

/** "Ends in 3 hrs" / "Starts in 40 min" */
export function relativeWindow(start: string, end: string, now = Date.now()) {
  const s = new Date(start).getTime()
  const e = new Date(end).getTime()
  const fmt = (ms: number) => {
    const mins = Math.round(ms / 60_000)
    if (mins < 60) return `${mins} min`
    const hrs = Math.round(mins / 60)
    if (hrs < 48) return `${hrs} hr${hrs === 1 ? '' : 's'}`
    return `${Math.round(hrs / 24)} days`
  }
  if (now < s) return `Starts in ${fmt(s - now)}`
  if (now < e) return `Ends in ${fmt(e - now)}`
  return 'Ended'
}
