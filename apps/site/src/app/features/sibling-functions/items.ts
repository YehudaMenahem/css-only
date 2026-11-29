export const staggerNotes = [
  {
    kicker: 'Map index',
    text: 'The array index exists only while React renders this list.',
  },
  {
    kicker: 'Inline style',
    text: 'Each item gets --i and --n in its style attribute.',
  },
  {
    kicker: 'Zero-based',
    text: 'map() counts from 0, so the first delay is 0ms.',
  },
  {
    kicker: 'Written again',
    text: 'Insert, remove, or reorder, and React writes every attribute again.',
  },
  {
    kicker: 'In the HTML',
    text: 'Those attributes are in the document the server sends.',
  },
] as const

export const spreadLabels = ['Red', 'Gold', 'Blue', 'Ink'] as const

export const ringLabels = ['1', '2', '3', '4', '5', '6'] as const
