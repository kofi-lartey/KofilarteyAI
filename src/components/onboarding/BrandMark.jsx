export function BrandMark({ className = 'h-9 w-9' }) {
  return (
    <img
      src="/kofilartey-icon-512.png"
      alt=""
      aria-hidden="true"
      className={`block object-contain ${className}`}
      draggable="false"
    />
  );
}
