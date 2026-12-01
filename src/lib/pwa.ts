// Service worker registration helper.
// Kept free of browser globals in its core so it can be unit tested in Node.

export interface ServiceWorkerRegistrationLike {
  scope: string;
}

export interface ServiceWorkerContainerLike {
  register(
    scriptUrl: string,
    options?: { scope?: string },
  ): Promise<ServiceWorkerRegistrationLike>;
}

export type RegistrationResult =
  | { ok: true; scope: string }
  | { ok: false; reason: 'unsupported' | 'error'; message: string };

/**
 * Register the service worker.
 * `container` is `navigator.serviceWorker` in the browser; tests pass a fake.
 * Returns a result object so callers never need a try/catch.
 */
export async function registerServiceWorker(
  container: ServiceWorkerContainerLike | undefined,
  scriptUrl = '/sw.js',
): Promise<RegistrationResult> {
  if (!container || typeof container.register !== 'function') {
    return { ok: false, reason: 'unsupported', message: 'No service worker support in this browser.' };
  }
  try {
    const registration = await container.register(scriptUrl);
    return { ok: true, scope: registration.scope };
  } catch (error) {
    return {
      ok: false,
      reason: 'error',
      message: error instanceof Error ? error.message : String(error),
    };
  }
}
