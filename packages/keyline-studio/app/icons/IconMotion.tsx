/** Placeholder (hand-drawn): swap for a Hugeicons motion/speed icon. */
export const IconMotion = ({
  dxSize = 24,
  ...restProps
}: React.SVGProps<SVGSVGElement> & { dxSize: number }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    width={dxSize}
    height={dxSize}
    color="currentColor"
    fill={"none"}
    {...restProps}
  >
    <circle cx="16" cy="12" r="5" stroke="currentColor" strokeWidth="1.5" />
    <path d="M2 12H8M4 8H9M4 16H9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);
