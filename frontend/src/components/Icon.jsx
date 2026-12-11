// src/components/Icon.jsx
//
// Íconos de trazo propios (24×24, sin dependencias externas). Se usan en lugar
// de emojis para que la interfaz se vea igual en cualquier sistema operativo
// y herede el color del texto (currentColor).

const TRAZOS = {
  paw: (
    <>
      <circle cx="5.5" cy="10" r="2" /><circle cx="9" cy="5.5" r="2" />
      <circle cx="15" cy="5.5" r="2" /><circle cx="18.5" cy="10" r="2" />
      <path d="M12 12c-3 0-6 3.6-6 6.2 0 1.6 1.2 2.3 2.6 2.3 1.4 0 2.2-.8 3.4-.8s2 .8 3.4.8c1.4 0 2.6-.7 2.6-2.3C18 15.6 15 12 12 12z" />
    </>
  ),
  clipboard: (
    <>
      <rect x="5" y="4" width="14" height="17" rx="2" /><path d="M9 4V3h6v1" />
      <path d="M9 10h6M9 14h6M9 18h3" />
    </>
  ),
  chat: <path d="M20 12a8 8 0 0 1-11.6 7.1L4 20l1-4.4A8 8 0 1 1 20 12z" />,
  stethoscope: (
    <>
      <path d="M6 3H5v5a4.5 4.5 0 0 0 9 0V3h-1" /><path d="M9.5 12.5V15a5 5 0 0 0 10 0v-2" />
      <circle cx="19.5" cy="11" r="2" />
    </>
  ),
  flask: (
    <>
      <path d="M9 3h6M10 3v6L4.6 18.4A1.8 1.8 0 0 0 6.2 21h11.6a1.8 1.8 0 0 0 1.6-2.6L14 9V3" />
      <path d="M7.2 15h9.6" />
    </>
  ),
  fileCheck: (
    <>
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5" />
      <path d="m9 14.5 2 2 4-4" />
    </>
  ),
  pill: (
    <>
      <path d="M10.5 20.5a5 5 0 0 1-7-7l6-6a5 5 0 0 1 7 7z" /><path d="m7 10 7 7" />
    </>
  ),
  lock: (
    <>
      <rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </>
  ),
  check: <path d="m5 12.5 4.5 4.5L19 7" />,
  x: <path d="M6 6l12 12M18 6 6 18" />,
  arrowRight: <path d="M5 12h14M13 6l6 6-6 6" />,
  arrowLeft: <path d="M19 12H5M11 6l-6 6 6 6" />,
  send: (
    <>
      <path d="M21 3 10 14" /><path d="M21 3 14.5 21l-4.5-7-7-4.5z" />
    </>
  ),
  refresh: (
    <>
      <path d="M20 11a8 8 0 0 0-14.8-3.8L3 10" /><path d="M3 4v6h6" />
      <path d="M4 13a8 8 0 0 0 14.8 3.8L21 14" /><path d="M21 20v-6h-6" />
    </>
  ),
  thermometer: <path d="M14 14.8V4.5a2 2 0 0 0-4 0v10.3a4 4 0 1 0 4 0z" />,
  heart: <path d="M20.4 5.6a5 5 0 0 0-7.1 0L12 6.9l-1.3-1.3a5 5 0 0 0-7.1 7.1L12 21l8.4-8.3a5 5 0 0 0 0-7.1z" />,
  wind: (
    <>
      <path d="M3 8h10a3 3 0 1 0-3-3" /><path d="M3 12h15a3 3 0 1 1-3 3" /><path d="M3 16h7" />
    </>
  ),
  scale: (
    <>
      <path d="M12 4v16M6 20h12M5 7h14" /><path d="m5 7-3 6.5a3 3 0 0 0 6 0zM19 7l-3 6.5a3 3 0 0 0 6 0z" />
    </>
  ),
  droplet: <path d="M12 3s6 6.4 6 11a6 6 0 0 1-12 0c0-4.6 6-11 6-11z" />,
  eye: (
    <>
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" />
    </>
  ),
  activity: <path d="M3 12h4l3-7 4 14 3-7h4" />,
  alert: (
    <>
      <path d="M10.3 4 2.6 17.5A2 2 0 0 0 4.3 20.5h15.4a2 2 0 0 0 1.7-3L13.7 4a2 2 0 0 0-3.4 0z" />
      <path d="M12 9.5v4M12 17h.01" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="9" /><path d="M12 11v5.5M12 7.5h.01" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" />
    </>
  ),
  teacher: (
    <>
      <path d="M2 9l10-5 10 5-10 5z" /><path d="M6 11v5c3 2.4 9 2.4 12 0v-5" /><path d="M22 9v6" />
    </>
  ),
  chart: <path d="M4 20V11M10 20V4M16 20v-6M21 20H3" />,
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </>
  ),
  moon: <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" />,
  logout: (
    <>
      <path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3" /><path d="M10 17l5-5-5-5M15 12H3" />
    </>
  ),
  chevronDown: <path d="m6 9 6 6 6-6" />,
  plus: <path d="M12 5v14M5 12h14" />,
  calculator: (
    <>
      <rect x="5" y="3" width="14" height="18" rx="2" /><path d="M8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01" />
    </>
  ),
};

export default function Icon({ name, size = 18, className = '', strokeWidth = 1.8, ...resto }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={`icon ${className}`}
      {...resto}
    >
      {TRAZOS[name] ?? TRAZOS.info}
    </svg>
  );
}
