import type { DetailedHTMLProps, HTMLAttributes } from "react";

// <model-viewer> is a custom element (web component). React 19 keeps the JSX
// namespace inside the "react" module, so we augment it there.
type ModelViewerAttributes = DetailedHTMLProps<
  HTMLAttributes<HTMLElement>,
  HTMLElement
> & {
  src?: string;
  poster?: string;
  alt?: string;
  "camera-controls"?: boolean;
  "auto-rotate"?: boolean;
  "auto-rotate-delay"?: number;
  "rotation-per-second"?: string;
  "shadow-intensity"?: string | number;
  "environment-image"?: string;
  "interaction-prompt"?: "auto" | "none";
  "camera-orbit"?: string;
  "field-of-view"?: string;
  "touch-action"?: string;
  exposure?: string | number;
  loading?: "auto" | "lazy" | "eager";
  reveal?: "auto" | "manual" | "interaction";
  ar?: boolean;
};

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "model-viewer": ModelViewerAttributes;
    }
  }
}
