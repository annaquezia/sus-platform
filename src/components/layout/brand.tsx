import Link from "next/link";

export function Brand({ href = "/" }: { href?: "/" | "/studies" }) {
  return (
    <Link href={href} className="brand">
      <span className="brand-icon" aria-hidden="true" />
      <span>SUS Platform</span>
    </Link>
  );
}
