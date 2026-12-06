"use client";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="page-main-container">
      <section className="page-section-container">
        <div className="page-content-wrapper">
          <div className="flex flex-col items-center gap-6 py-12 text-center">
            <h1 className="page-title-main">Something went wrong</h1>
            <p className="text-gray-600">We couldn’t load this page. Please try again.</p>
            <button type="button" onClick={reset} className="btn-black">Try again</button>
          </div>
        </div>
      </section>
    </div>
  );
}
