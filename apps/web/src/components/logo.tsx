import Link from "next/link";

export function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="flex items-center gap-2 font-semibold">
      <span
        aria-hidden
        className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-700 text-lg text-white"
      >
        +
      </span>
      CareBook
    </Link>
  );
}
