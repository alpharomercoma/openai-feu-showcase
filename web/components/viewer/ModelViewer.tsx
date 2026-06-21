"use client";

import dynamic from "next/dynamic";

// ssr:false is only allowed inside a Client Component (Next 16). This boundary
// lets Server Components render a 3D model without importing the web component
// on the server.
const ModelViewer = dynamic(() => import("./ModelViewerClient"), {
  ssr: false,
  loading: () => (
    <div className="h-[min(68vh,560px)] w-full animate-pulse rounded-xl border border-border bg-surface-2" />
  ),
});

export default ModelViewer;
