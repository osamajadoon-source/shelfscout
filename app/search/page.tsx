import type { Metadata } from "next";
import { Explorer } from "@/components/Explorer";
import { getActiveScholarships, toExplorerItems } from "@/lib/data";

export const metadata: Metadata = {
  title: "Search scholarships",
  description: "Search and filter active Master's and PhD scholarships by degree, funding, country and discipline.",
  alternates: { canonical: "/search" },
  robots: { index: false, follow: true },
};

export default function SearchPage() {
  return (
    <>
      <h1 className="mb-6 text-3xl font-bold">Search scholarships</h1>
      <Explorer items={toExplorerItems(getActiveScholarships())} syncUrl autoFocus />
    </>
  );
}
