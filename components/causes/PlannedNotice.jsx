import Link from "next/link";

// Shown on cause pages for work that is planned but has not started yet.
// Remove it from a page once that program is actually running.
export default function PlannedNotice({ children }) {
  return (
    <aside
      aria-label="Program status"
      className="max-w-5xl mx-auto my-8 px-4 sm:px-6 lg:px-8"
    >
      <div className="rounded-xl border-l-4 border-[#EA802F] bg-[#F9EED4] p-5 text-neutral-900">
        <p className="font-semibold mb-1">Part of our plan, not running yet</p>
        <p className="text-base leading-relaxed">
          {children} Right now we&apos;re raising funds to launch{" "}
          <Link href="/campaigns/five-loaves" className="underline underline-offset-2 font-medium">
            Full Spoons
          </Link>
          , our weekend meal program. Need food today? Visit{" "}
          <Link href="/get-help" className="underline underline-offset-2 font-medium">
            Get Help
          </Link>{" "}
          for local pantries, or call 2-1-1.
        </p>
      </div>
    </aside>
  );
}
