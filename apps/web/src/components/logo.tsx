import Link from "next/link";
import { Icon } from "@/components/icons";

export function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="group flex items-center gap-2 font-semibold">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-teal-500 to-indigo-600 text-white shadow-md shadow-teal-700/30 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6">
        <Icon name="heart" className="h-5 w-5" />
      </span>
      <span className="text-lg tracking-tight">CareBook</span>
    </Link>
  );
}
