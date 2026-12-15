'use client';
export default function ErrorPage({ reset }: { reset: () => void }) { return <main><h1>We couldn’t load this report.</h1><p>Please retry. Your browser draft is preserved.</p><button className="primary" onClick={reset}>Try again</button></main>; }
