import type { ReactNode } from "react";

type IconProps = {
  className?: string;
};

function baseProps(className?: string) {
  return {
    className,
    viewBox: "0 0 24 24",
    fill: "none",
    xmlns: "http://www.w3.org/2000/svg",
    "aria-hidden": true,
  } as const;
}

function ProjectsIcon({ className }: IconProps) {
  return (
    <svg
      {...baseProps(className)}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="icon icon-tabler icons-tabler-outline icon-tabler-library-photo"
    >
      <path stroke="none" d="M0 0h24v24H0z" fill="none" />
      <path d="M7 5.667a2.667 2.667 0 0 1 2.667 -2.667h8.666a2.667 2.667 0 0 1 2.667 2.667v8.666a2.667 2.667 0 0 1 -2.667 2.667h-8.666a2.667 2.667 0 0 1 -2.667 -2.667l0 -8.666" />
      <path d="M4.012 7.26a2.005 2.005 0 0 0 -1.012 1.737v10c0 1.1 .9 2 2 2h10c.75 0 1.158 -.385 1.5 -1" />
      <path d="M17 7h.01" />
      <path d="M7 13l3.644 -3.644a1.21 1.21 0 0 1 1.712 0l3.644 3.644" />
      <path d="M15 12l1.644 -1.644a1.21 1.21 0 0 1 1.712 0l2.644 2.644" />
    </svg>
  );
}

function PricesIcon({ className }: IconProps) {
  return (
    <svg
      {...baseProps(className)}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="icon icon-tabler icons-tabler-outline icon-tabler-currency-ruble"
    >
      <path stroke="none" d="M0 0h24v24H0z" fill="none" />
      <path d="M8 19v-14h6a3 3 0 0 1 0 6h-8" />
      <path d="M14 15h-8" />
    </svg>
  );
}

function MaterialsIcon({ className }: IconProps) {
  return (
    <svg
      {...baseProps(className)}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="icon icon-tabler icons-tabler-outline icon-tabler-file-description"
    >
      <path stroke="none" d="M0 0h24v24H0z" fill="none" />
      <path d="M14 3v4a1 1 0 0 0 1 1h4" />
      <path d="M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2" />
      <path d="M9 17h6" />
      <path d="M9 13h6" />
    </svg>
  );
}

function SiteIcon({ className }: IconProps) {
  return (
    <svg {...baseProps(className)}>
      <circle
        cx="12"
        cy="12"
        r="8.25"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path d="M3.75 12H20.25" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M12 3.75C14.2091 6.16077 15.4649 9.29305 15.5357 12C15.4649 14.707 14.2091 17.8392 12 20.25C9.79086 17.8392 8.53505 14.707 8.46429 12C8.53505 9.29305 9.79086 6.16077 12 3.75Z"
        stroke="currentColor"
        strokeWidth="1.5"
      />
    </svg>
  );
}

function VkIcon({ className }: IconProps) {
  return (
    <svg
      {...baseProps(className)}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="icon icon-tabler icons-tabler-outline icon-tabler-brand-vk"
    >
      <path stroke="none" d="M0 0h24v24H0z" fill="none" />
      <path d="M14 19h-4a8 8 0 0 1 -8 -8v-5h4v5a4 4 0 0 0 4 4v-9h4v4.5l.03 0a4.531 4.531 0 0 0 3.97 -4.496h4l-.342 1.711a6.858 6.858 0 0 1 -3.658 4.789a5.34 5.34 0 0 1 3.566 4.111l.434 2.389h-4a4.531 4.531 0 0 0 -3.97 -4.496v4.5l-.03 -.008" />
    </svg>
  );
}

function TelegramIcon({ className }: IconProps) {
  return (
    <svg
      {...baseProps(className)}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="icon icon-tabler icons-tabler-outline icon-tabler-brand-telegram"
    >
      <path stroke="none" d="M0 0h24v24H0z" fill="none" />
      <path d="M15 10l-4 4l6 6l4 -16l-18 7l4 2l2 6l3 -4" />
    </svg>
  );
}

function PinterestIcon({ className }: IconProps) {
  return (
    <svg
      {...baseProps(className)}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="icon icon-tabler icons-tabler-outline icon-tabler-brand-pinterest"
    >
      <path stroke="none" d="M0 0h24v24H0z" fill="none" />
      <path d="M8 20l4 -9" />
      <path d="M10.7 14c.437 1.263 1.43 2 2.55 2c2.071 0 3.75 -1.554 3.75 -4a5 5 0 1 0 -9.7 1.7" />
      <path d="M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" />
    </svg>
  );
}

const icons: Record<string, ReactNode> = {
  projects: <ProjectsIcon className="size-5" />,
  prices: <PricesIcon className="size-5" />,
  materials: <MaterialsIcon className="size-5" />,
  home: <SiteIcon className="size-5" />,
  vk: <VkIcon className="size-5" />,
  telegram: <TelegramIcon className="size-5" />,
  pinterest: <PinterestIcon className="size-5" />,
};

export function BioLinkIcon({ id }: { id: string }) {
  return (
    <span
      aria-hidden="true"
      className="text-brand-milk/90 flex size-5 shrink-0 items-center justify-center"
    >
      {icons[id] ?? <SiteIcon className="size-5" />}
    </span>
  );
}
