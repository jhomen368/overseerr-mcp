import { networkInterfaces } from 'node:os';

const WILDCARD_HOSTS = new Set(['0.0.0.0', '::']);

/** Wrap bare IPv6 literals in brackets so they are valid in a URL authority. */
export function formatUrlHost(host: string): string {
  return host.includes(':') && !host.startsWith('[') ? `[${host}]` : host;
}

/**
 * Host to advertise in startup URLs.
 *
 * - `publicHost` (PUBLIC_HOST) wins when set, e.g. the Docker host's address.
 * - No bind host configured: `localhost`.
 * - Wildcard bind (0.0.0.0 / ::): first non-internal IPv4 address of this machine,
 *   falling back to `localhost`. Inside a container this is the container's address.
 * - Otherwise the configured bind host.
 *
 * The result is URL-safe (IPv6 literals are bracketed).
 */
export function resolveDisplayHost(
  host: string | undefined,
  publicHost?: string,
  interfaces: ReturnType<typeof networkInterfaces> = networkInterfaces(),
): string {
  if (publicHost) return formatUrlHost(publicHost);
  if (!host) return 'localhost';
  if (!WILDCARD_HOSTS.has(host)) return formatUrlHost(host);
  for (const addrs of Object.values(interfaces)) {
    const match = addrs?.find((a) => a.family === 'IPv4' && !a.internal);
    if (match) return match.address;
  }
  return 'localhost';
}

export function isWildcardHost(host: string | undefined): boolean {
  return host !== undefined && WILDCARD_HOSTS.has(host);
}
