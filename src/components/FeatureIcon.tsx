import type { ReactElement } from 'react'

const KNOWN_ICONS = ['bolt', 'clock', 'lock', 'devices'] as const
export type FeatureIconName = (typeof KNOWN_ICONS)[number]

const icons: Record<FeatureIconName, ReactElement> = {
  bolt: <path d="M13 2 4.9 13.3h5.6L9.4 22l8.7-11.3h-5.6L13.6 2z" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5.2l3.6 2.1" />
    </>
  ),
  lock: (
    <>
      <path d="M7.5 10V8a4.5 4.5 0 0 1 9 0v2" />
      <rect x="4.5" y="10" width="15" height="10" rx="2" />
      <path d="M12 14v2.5" />
    </>
  ),
  devices: (
    <>
      <rect x="2.5" y="5" width="14" height="10" rx="2" />
      <rect x="16" y="9" width="5.5" height="10" rx="1.5" />
      <path d="M6.5 19h6" />
    </>
  ),
}

export function FeatureIcon({ name }: { name: string }) {
  const iconName = isKnownIcon(name) ? name : 'bolt'
  return (
    <svg
      className="feature-card__icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {icons[iconName]}
    </svg>
  )
}

function isKnownIcon(name: string): name is FeatureIconName {
  return (KNOWN_ICONS as readonly string[]).includes(name)
}
