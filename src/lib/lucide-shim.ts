/**
 * Re-exports every lucide icon, but replaces the spinner icons (Loader2 / LoaderCircle)
 * with the app's own animated loaders (see components/ui/loaders.tsx).
 * Wired up through the "lucide-react" alias in vite.config.ts.
 */
export * from '../../node_modules/lucide-react/dist/esm/lucide-react.js';
export { Loader2, Loader2 as LoaderCircle } from '@/components/ui/loaders';
