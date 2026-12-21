"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

// The Sponsors page was replaced by the Resume Book. The site is a static
// export, so the redirect has to happen in the browser.
export default function SponsorsRedirect() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/resume-book");
  }, [router]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-black px-4 text-white">
      <noscript>
        <meta httpEquiv="refresh" content="0; url=/resume-book/" />
      </noscript>
      <p className="text-gray-400">
        This page has moved to the{" "}
        <Link href="/resume-book" className="text-red-400 underline hover:text-red-300">
          Resume Book
        </Link>
        .
      </p>
    </main>
  );
}
