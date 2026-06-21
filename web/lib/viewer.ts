// Links to the standalone CAD viewer (the `cad-viewer` app), opened in a new tab.
//
// The viewer is a separate running app (static SPA + /__cad/* backend). We point
// at it via env vars so the same build works against a local or hosted viewer:
//
//   NEXT_PUBLIC_CAD_VIEWER_BASE  base URL of the viewer
//                                local:  http://127.0.0.1:4178
//                                hosted: https://<viewer>.vercel.app
//   NEXT_PUBLIC_CAD_VIEWER_DIR   absolute repo root for LOCAL mode only
//                                (the hosted Vercel-Blob backend ignores ?dir)
//
// Local link:  {BASE}/?dir={DIR}&file={viewerFile}
// Hosted link: {BASE}/?file={viewerFile}
//
// `viewerFile` is repo-root-relative (e.g.
// "mechanical-engineering/axle-motor/axle_motor.step"). Our viewerFile values are
// plain, URL-safe paths, so we build the query directly to match the viewer's
// expected `?dir=…&file=…` format exactly.

const BASE = process.env.NEXT_PUBLIC_CAD_VIEWER_BASE?.replace(/\/+$/, "");
const DIR = process.env.NEXT_PUBLIC_CAD_VIEWER_DIR?.replace(/\/+$/, "");

export function cadViewerConfigured(): boolean {
  return Boolean(BASE);
}

export function cadViewerUrl(viewerFile?: string): string | null {
  if (!BASE || !viewerFile) return null;
  const query = DIR ? `dir=${DIR}&file=${viewerFile}` : `file=${viewerFile}`;
  return `${BASE}/?${query}`;
}
