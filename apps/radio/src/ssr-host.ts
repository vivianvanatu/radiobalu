/** Hosting pinTag addresses the same Cloud Run service through a revision tag. */
export function normalizeHostingHost(host: string | undefined, allowedHosts: readonly string[]): string | undefined {
 if (!host) return host;
 const match = /^fh-[a-f0-9]+---([a-z0-9-]+\.a\.run\.app)$/.exec(host);
 return match && allowedHosts.includes(match[1]) ? match[1] : host;
}

/** Discard proxy metadata: SSR uses the validated Host and configured public origin. */
export function discardProxyHeaders(headers: Record<string,string|string[]|undefined>): void {
 for(const name of Object.keys(headers))if(name.toLowerCase().startsWith('x-forwarded-'))delete headers[name];
}
