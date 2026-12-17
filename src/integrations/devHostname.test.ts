import { describe, expect, it, vi } from 'vitest';
import devHostname, { devUrl } from './devHostname';

describe('devUrl', () => {
  it('puts the name before localhost', () => {
    expect(devUrl('my-site', 4321)).toBe('http://my-site.localhost:4321/');
  });
});

describe('devHostname', () => {
  it('logs the named URL with the port the server started on', () => {
    const info = vi.fn();
    const hook = devHostname('my-site').hooks['astro:server:start'];
    // Only the parts of the hook's options the integration uses.
    hook?.({ address: { port: 4322, address: '::1', family: 'IPv6' }, logger: { info } } as never);
    expect(info).toHaveBeenCalledWith(expect.stringContaining('http://my-site.localhost:4322/'));
  });
});
