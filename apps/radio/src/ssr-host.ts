/** Hosting pinTag addresses the same Cloud Run service through a revision tag. */
export function normalizeHostingHost(host: string | undefined, allowedHosts: readonly string[]): string | undefined {
 if (!host) return host;
 const match = /^fh-[a-f0-9]+---([a-z0-9-]+\.a\.run\.app)$/.exec(host);
 return match && allowedHosts.includes(match[1]) ? match[1] : host;
}
