"use client";
export default function Error({ reset }: { error: Error; reset: () => void }) {
  return <main className="mx-auto max-w-md px-5 py-24 text-center">
    <h1 className="text-2xl font-semibold">Something went wrong</h1>
    <p className="mt-2 text-muted-foreground">Please try again. For urgent medical help, call emergency services.</p>
    <button onClick={reset} className="mt-6 rounded-card bg-brand px-5 py-3 text-brand-fg">Try again</button>
  </main>;
}
