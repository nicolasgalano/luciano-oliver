type OliverVisualsLogoProps = {
  className?: string;
  size?: number;
};

export function OliverVisualsLogo({
  className,
  size = 32,
}: OliverVisualsLogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      width={size}
      height={size}
      aria-hidden="true"
      className={className}
    >
      <title>Oliver Visuals</title>
      <rect width="64" height="64" rx="12" fill="#0B0B0F" />
      <text
        x="50%"
        y="54%"
        textAnchor="middle"
        dominantBaseline="middle"
        fontFamily="system-ui, sans-serif"
        fontWeight="700"
        fontSize="28"
        fill="#FAFAFA"
      >
        OV
      </text>
    </svg>
  );
}
