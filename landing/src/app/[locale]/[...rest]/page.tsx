import { notFound } from "next/navigation";

// Catch-all inside the locale segment so unknown paths render the
// localized 404 page.
export default function CatchAllPage() {
  notFound();
}
