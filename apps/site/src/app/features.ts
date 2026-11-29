export type FeatureStatus = 'ready' | 'coming'

export type Feature = {
  slug: string
  title: string
  description: string
  usage: string
  status: FeatureStatus
}

/**
 * Home page feature cards are built only from this list.
 * Mark a feature ready when its comparison page ships.
 */
export const features: Feature[] = [
  {
    slug: 'invoker-commands',
    title: 'Modal & Dialog',
    description: 'Open, close, and dismiss dialogs from HTML — no client component.',
    usage: 'Confirm dialogs, forms, image previews',
    status: 'ready',
  },
  {
    slug: 'anchor-positioning',
    title: 'Anchor Positioning',
    description: 'Pin a popover to its trigger in CSS — no measuring in JavaScript.',
    usage: 'Tooltips, dropdown menus, popovers',
    status: 'ready',
  },
  {
    slug: 'scroll-animations',
    title: 'Scroll Animations',
    description: 'Drive scroll motion from CSS timelines — no scroll listener.',
    usage: 'Reading progress, reveal-on-scroll, parallax',
    status: 'ready',
  },
  {
    slug: 'view-transitions',
    title: 'View Transitions',
    description: 'Cross-document page transitions with CSS — no Framer Motion.',
    usage: 'Route fades, shared-element morphs, page handoffs',
    status: 'coming',
  },
  {
    slug: 'custom-select',
    title: 'Custom Select',
    description: 'Style a native select in CSS — no react-select.',
    usage: 'Filter menus, form dropdowns, styled pickers',
    status: 'coming',
  },
  {
    slug: 'css-carousel',
    title: 'CSS Carousel',
    description: 'Build a carousel with scroll snap and CSS — no Embla or Swiper.',
    usage: 'Image galleries, product carousels, card sliders',
    status: 'coming',
  },
  {
    slug: 'sibling-functions',
    title: 'Sibling Functions',
    description: 'Style by sibling index in CSS — no inline --i.',
    usage: 'Staggered lists, zebra rows, index-based themes',
    status: 'coming',
  },
]
