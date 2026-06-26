import Link from "next/link";

export function Logo() {
  return (
    <Link href="/" className="inline-flex items-center gap-3 font-semibold text-ink">
      <span className="grid h-9 w-9 place-items-center rounded bg-brand text-sm font-bold text-white">FD</span>
      <span>FindADoctor.ca</span>
    </Link>
  );
}
