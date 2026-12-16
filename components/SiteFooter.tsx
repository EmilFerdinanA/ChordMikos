import { CONTACT_EMAIL } from "@/common/contant";
import Link from "next/link";

export default function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-zinc-200 dark:border-zinc-800">
      <div className="mx-auto flex w-full max-w-3xl flex-wrap gap-x-4 gap-y-2 px-4 py-6 text-sm text-zinc-600 dark:text-zinc-400">
        <Link href="/disclaimer" className="underline-offset-2 hover:underline">
          Disclaimer
        </Link>
        <a
          href={`mailto:${CONTACT_EMAIL}`}
          className="underline-offset-2 hover:underline"
        >
          Kontak
        </a>
      </div>
    </footer>
  );
}
