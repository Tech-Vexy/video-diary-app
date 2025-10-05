"use client";

import { useEffect, useState } from 'react';
import Script from 'next/script';

export default function GapiLoader({ onReady }: { onReady: () => void }) {
  const [gapiLoaded, setGapiLoaded] = useState(false);

  useEffect(() => {
    if (gapiLoaded && window.gapi) {
      onReady();
    }
  }, [gapiLoaded, onReady]);

  return (
    <Script
      src="https://apis.google.com/js/api.js"
      onLoad={() => setGapiLoaded(true)}
    />
  );
}
