"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="reader py-24">
      <h1 className="font-serif text-4xl">Couldn’t load this page.</h1>
      <button className="quiet-link mt-6" onClick={reset}>
        Try again
      </button>
    </main>
  );
}
