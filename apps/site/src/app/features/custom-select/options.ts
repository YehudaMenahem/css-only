export const editionOptions = [
  { value: 'night', label: 'Night' },
  { value: 'morning', label: 'Morning' },
  { value: 'weekend', label: 'Weekend' },
  { value: 'archive', label: 'Archive' },
] as const

export type EditionValue = (typeof editionOptions)[number]['value']
