export function LogoMark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      className={className}
      aria-hidden="true"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect width="32" height="32" rx="8" fill="#c44b1a" />
      <path d="M0 21h32v3.5C32 28.4 28.4 32 24.5 32h-17C3.6 32 0 28.4 0 24.5V21Z" fill="#083f36" />
      <path
        d="M6 21c4.2-9 15.8-9 20 0"
        fill="none"
        stroke="#fffaf3"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M11 21v5M21 21v5"
        fill="none"
        stroke="#fffaf3"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <circle cx="16" cy="8.2" r="2.5" fill="#c9922a" />
    </svg>
  );
}
