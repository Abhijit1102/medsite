import Link from "next/link";
export default function NotFound() {
  return <main className="mx-auto max-w-md px-5 py-24 text-center">
    <h1 className="text-2xl font-semibold">Page not found</h1>
    <p className="mt-2 text-muted-foreground">That website or page doesn&apos;t exist.</p>
    <Link href="/" className="mt-6 inline-block text-brand underline">Go to the home page</Link>
  </main>;
}
