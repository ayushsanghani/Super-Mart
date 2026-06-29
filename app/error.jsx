"use client"; // Error components must be Client Components

import { useEffect } from 'react';
import Link from 'next/link';

export default function Error({ error, reset }) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error('Page-level error caught by error.jsx:', error);
  }, [error]);

  return (
    <div className="container" style={{ minHeight: '60vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
      <div style={{ marginBottom: '24px' }}>
        <span style={{ fontSize: '4rem' }}>⚠️</span>
      </div>
      <h2 className="text-3xl font-bold mb-4">Something went wrong!</h2>
      <p className="text-muted mb-8 max-w-md mx-auto">
        We encountered an unexpected issue while loading this page. Don't worry, our team has been notified.
      </p>
      <div className="flex gap-4 justify-center">
        <button
          className="btn btn-primary"
          onClick={() => reset()}
        >
          Try again
        </button>
        <Link href="/" className="btn btn-secondary">
          Go Home
        </Link>
      </div>
    </div>
  );
}
