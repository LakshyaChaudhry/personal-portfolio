/** Colors shared by every halftone picture on the site. */
export type Palette = Record<'ink' | 'red' | 'rust' | 'sea' | 'mist' | 'sun' | 'sunLow' | 'pale', string>

export const day: Palette = {
  ink: '#1c282d',
  red: '#af412d',
  rust: '#682d29',
  sea: '#345461',
  mist: '#819d9e',
  sun: '#ed7746',
  sunLow: '#e75d34',
  pale: '#c4bfae',
}

export const night: Palette = {
  ink: '#fff1cd',
  red: '#ff9568',
  rust: '#f8c290',
  sea: '#92b6d5',
  mist: '#7198b7',
  sun: '#ffdda0',
  sunLow: '#ffbc80',
  pale: '#5c6a70',
}

/** `#rrggbb` with an opacity from 0 to 1. */
export const withAlpha = (color: string, alpha: number) =>
  color + Math.round(alpha * 255).toString(16).padStart(2, '0')

const named = new Map<number, string>()

/** A CSS color for a pixel, rounded so neighboring dots share a fill. */
export function mixColors(red: number, green: number, blue: number): string {
  const key = ((red >> 4) << 8) | ((green >> 4) << 4) | (blue >> 4)
  let color = named.get(key)
  if (color === undefined) {
    color = `rgb(${(key >> 8) * 17},${((key >> 4) & 15) * 17},${(key & 15) * 17})`
    named.set(key, color)
  }
  return color
}
