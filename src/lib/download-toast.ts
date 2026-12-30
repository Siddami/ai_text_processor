import { toast } from '@/hooks/use-toast';

let dismissLatest: (() => void) | undefined;

// Used when a download fails, so the toast does not stay on screen
export const dismissDownloadToast = () => dismissLatest?.();

// Returns a progress callback that shows one toast and keeps it updated
export function downloadToast(feature: string) {
  let current: ReturnType<typeof toast> | undefined;

  return (percent: number) => {
    const content = {
      title:
        percent < 100
          ? `Downloading ${feature}: ${percent}%`
          : `${feature} model downloaded`,
      description:
        percent < 100
          ? 'This only happens the first time. Keep this tab open and stay online.'
          : 'Getting it ready. Your result is coming.',
      // The theme has no toast colours, so set them here
      className: 'bg-purple-950 text-white border-purple-400',
      duration: percent < 100 ? Infinity : 4000,
    };

    if (current) {
      current.update({ id: current.id, ...content });
    } else {
      current = toast(content);
      dismissLatest = current.dismiss;
    }
  };
}
