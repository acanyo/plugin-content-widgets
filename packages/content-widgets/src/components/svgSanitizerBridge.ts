export type SvgSanitizer = (value: string) => string;

let syncSanitizer: SvgSanitizer | undefined;
let pendingLoader: Promise<SvgSanitizer> | undefined;

export function registerSyncSvgSanitizer(sanitizer: SvgSanitizer) {
  syncSanitizer = sanitizer;
}

export function getSyncSvgSanitizer(): SvgSanitizer | undefined {
  return syncSanitizer;
}

export function loadSvgSanitizer(): Promise<SvgSanitizer> {
  if (syncSanitizer) {
    return Promise.resolve(syncSanitizer);
  }
  if (!pendingLoader) {
    pendingLoader = import("./sanitizeContentWidgetHtml")
      .then((mod) => {
        syncSanitizer = mod.sanitizeCustomSvg;
        return mod.sanitizeCustomSvg;
      })
      .catch((error) => {
        pendingLoader = undefined;
        throw error;
      });
  }
  return pendingLoader;
}
