type Props = { size: number; rounded?: boolean };
export default function Mark({ size, rounded = false }: Props) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 512 512"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect width="512" height="512" rx={rounded ? 112 : 0} fill="#d9c2ff" />
      <g
        fill="none"
        stroke="#14141a"
        strokeWidth="30"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M150 210V150H210" />
        <path d="M302 150H362V210" />
        <path d="M362 302V362H302" />
        <path d="M210 362H150V302" />
        <circle cx="256" cy="256" r="74" />
      </g>
      <circle cx="256" cy="256" r="34" fill="#14141a" />
    </svg>
  );
}
