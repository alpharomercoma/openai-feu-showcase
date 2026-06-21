import Link from "next/link";
import { Container } from "@/components/shell/Container";

export default function NotFound() {
  return (
    <div className="py-24">
      <Container>
        <div className="mx-auto max-w-lg text-center">
          <p className="font-display text-6xl font-bold text-brand-green">404</p>
          <h1 className="mt-4 font-display text-2xl font-bold text-ink">
            Page not found
          </h1>
          <p className="mt-2 text-muted">
            That asset or program doesn&apos;t exist yet.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex rounded-lg bg-brand-green px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-green-strong"
          >
            Back to overview
          </Link>
        </div>
      </Container>
    </div>
  );
}
