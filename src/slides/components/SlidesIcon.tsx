import { memo } from "react";

export const SlidesIcon = memo<{ size?: number }>(({ size = 32 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <rect x="3" y="4" width="26" height="18" rx="2.5" fill="#E8A230" />
    <rect x="6" y="7.5" width="20" height="11" rx="1" fill="white" fillOpacity="0.35" />
    <rect x="11" y="25" width="10" height="2" rx="1" fill="#E8A230" />
    <line x1="16" y1="22" x2="16" y2="25" stroke="#E8A230" strokeWidth="2" strokeLinecap="round" />
  </svg>
));
SlidesIcon.displayName = "SlidesIcon";
