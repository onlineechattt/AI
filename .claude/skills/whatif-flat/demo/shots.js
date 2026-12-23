// An ordered list of [name, start, end] in seconds.
export function checkShots(shots, duration) {
  const errors = []
  let cursor = 0
  for (const [name, start, end] of shots) {
    if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start)
      throw new RangeError('Invalid shot duration for ' + name)
    if (Math.abs(start - cursor) > 1e-6) errors.push({shot: name, at: cursor, gap: start - cursor})
    cursor = end
  }
  if (Math.abs(duration - cursor) > 1e-6)
    errors.push({shot: 'end', at: cursor, gap: duration - cursor})
  return errors
}
