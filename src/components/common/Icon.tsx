import type { SVGProps } from 'react'

const ICON_PATHS = {
  search: 'M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13ZM15.5 15.5 20 20',
  command: 'M5 7l5 5-5 5M12 18h7',
  sliders: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4',
  more: '',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  close: 'M6 6l12 12M18 6 6 18',
  chevronLeft: 'M15 6l-6 6 6 6',
  chevronRight: 'M9 6l6 6-6 6',
  moon: 'M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z',
  download: 'M12 4v11M7 10l5 5 5-5M5 20h14',
  upload: 'M12 20V9M7 14l5-5 5 5M5 4h14',
  wand: 'M4 20 15 9M17 3v4M15 5h4M20 10v2M19 11h2M10 3v2M9 4h2',
  trash: 'M4 7h16M10 11v6M14 11v6M6 7l1 12a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-12M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2',
  pin: 'M9 4h6l-1 6 3 3H7l3-3-1-6ZM12 13v7',
  edit: 'M4 20h4L19 9l-4-4L4 16v4ZM13 7l4 4',
  book: 'M5 4h10a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3V4ZM5 17a3 3 0 0 1 3-3h10',
  eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12ZM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z',
  check: 'M5 12l5 5L20 7',
  bolt: 'M13 3 5 14h6l-1 7 8-11h-6l1-7Z',
  select: 'M4 5h4v4H4ZM4 15h4v4H4ZM11 7h9M11 17h9M5 6.8l1 1 1.6-1.8',
  d20: 'M12 2.5 20.5 7.25v9.5L12 21.5 3.5 16.75v-9.5L12 2.5ZM12 7.5 16.5 15h-9L12 7.5ZM12 2.5v5M3.5 7.25 7.5 15M20.5 7.25 16.5 15M7.5 15 12 21.5 16.5 15',
} as const

// Filled dots drawn as circles so they stay legible at small sizes.
const ICON_DOTS: Partial<Record<keyof typeof ICON_PATHS, Array<[number, number]>>> = {
  more: [
    [5.5, 12],
    [12, 12],
    [18.5, 12],
  ],
}

export type IconName = keyof typeof ICON_PATHS

export function Icon({ name, ...props }: { name: IconName } & SVGProps<SVGSVGElement>) {
  return (
    <svg
      className="icon"
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {ICON_PATHS[name] ? <path d={ICON_PATHS[name]} /> : null}
      {ICON_DOTS[name]?.map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="1.6" fill="currentColor" stroke="none" />
      ))}
    </svg>
  )
}
