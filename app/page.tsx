import { ExternalLink } from "lucide-react";
import { Logo } from "@/components/Logo";
import { SearchForm } from "@/components/SearchForm";
import { db } from "@/adapters/db";

export default function HomePage() {
  return (
    <main className="min-h-screen px-5 py-6">
      <div className="mx-auto max-w-6xl">
        <Logo />
        <section className="mx-auto flex min-h-[72vh] max-w-4xl flex-col items-center justify-center text-center">
          <h1 className="text-4xl font-semibold tracking-normal text-ink sm:text-6xl">Find a family doctor accepting new patients near you.</h1>
          <p className="mt-5 max-w-2xl text-lg text-muted">
            Search Ontario clinics with current availability signals from calls and patient updates.
          </p>
          <SearchForm />
          <p className="mt-6 text-sm font-medium text-muted">{db.clinics.length} clinics tracked across the GTA.</p>
          <a
            href="https://www.ontario.ca/page/find-family-doctor-or-nurse-practitioner"
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-brand"
          >
            On the Health Care Connect waitlist? Search clinics accepting patients right now while you wait.
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </section>
      </div>
    </main>
  );
}
