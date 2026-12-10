interface JobfairLogoMarkProps {
  className?: string;
}

export function JobfairLogoMark({ className = 'w-7 h-7' }: JobfairLogoMarkProps) {
  return (
    <svg
      viewBox="0 0 40 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M5 4H35V34C35 41.1797 29.1797 47 22 47H7V36.5H19.5C22.5376 36.5 25 34.0376 25 31V14.5H11L5 4Z"
        fill="#DF6A50"
      />
    </svg>
  );
}
