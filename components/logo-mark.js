export default function LogoMark({ className = "" }) {
  return (
    <svg
      viewBox="0 0 168 168"
      aria-hidden="true"
      className={className}
      fill="none"
    >
      <polygon points="20,20 96,96 20,148 40,108" fill="#38aee2" />
      <polygon points="28,12 156,156 44,94" fill="#090933" />
      <polygon points="96,96 136,28 118,96" fill="#6bc0ef" />
    </svg>
  );
}
