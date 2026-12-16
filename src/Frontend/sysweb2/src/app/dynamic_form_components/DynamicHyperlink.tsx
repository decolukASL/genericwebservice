"use client";

type DynamicHyperlinkProps = {
  href: string;
  label: string;
  target?: "_blank" | "_self" | "_parent" | "_top";
  hidden?: boolean;
  className?: string;
};

export default function DynamicHyperlink({
  href,
  label,
  target = "_self",
  hidden,
  className,
}: Readonly<DynamicHyperlinkProps>) {
  if (hidden) {
    return null;
  }

  return (
    <a
      href={href}
      target={target}
      rel={target === "_blank" ? "noopener noreferrer" : undefined}
      className={
        className ||
        "text-sm font-medium text-zinc-900 underline hover:text-zinc-700 dark:text-zinc-200 dark:hover:text-zinc-300"
      }
    >
      {label}
    </a>
  );
}
