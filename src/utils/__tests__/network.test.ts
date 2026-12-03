import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatUrlHost, resolveDisplayHost, isWildcardHost } from '../network.js';

const ifaces = {
  lo: [{ address: '127.0.0.1', family: 'IPv4', internal: true }],
  eth0: [
    { address: 'fe80::1', family: 'IPv6', internal: false },
    { address: '192.168.1.10', family: 'IPv4', internal: false },
  ],
} as unknown as ReturnType<typeof import('node:os').networkInterfaces>;

test('formatUrlHost: brackets IPv6 literals only', () => {
  assert.equal(formatUrlHost('::1'), '[::1]');
  assert.equal(formatUrlHost('[::1]'), '[::1]');
  assert.equal(formatUrlHost('10.0.0.5'), '10.0.0.5');
  assert.equal(formatUrlHost('example.com'), 'example.com');
});

test('resolveDisplayHost: unset host shows localhost', () => {
  assert.equal(resolveDisplayHost(undefined, undefined, ifaces), 'localhost');
});

test('resolveDisplayHost: wildcard binds show first external IPv4', () => {
  assert.equal(resolveDisplayHost('0.0.0.0', undefined, ifaces), '192.168.1.10');
  assert.equal(resolveDisplayHost('::', undefined, ifaces), '192.168.1.10');
});

test('resolveDisplayHost: wildcard falls back to localhost without external IPv4', () => {
  assert.equal(resolveDisplayHost('0.0.0.0', undefined, { lo: ifaces.lo }), 'localhost');
});

test('resolveDisplayHost: explicit host is used as-is, IPv6 bracketed', () => {
  assert.equal(resolveDisplayHost('10.1.2.3', undefined, ifaces), '10.1.2.3');
  assert.equal(resolveDisplayHost('::1', undefined, ifaces), '[::1]');
});

test('resolveDisplayHost: publicHost overrides everything', () => {
  assert.equal(resolveDisplayHost('0.0.0.0', 'media.lan', ifaces), 'media.lan');
});

test('isWildcardHost', () => {
  assert.equal(isWildcardHost('0.0.0.0'), true);
  assert.equal(isWildcardHost('::'), true);
  assert.equal(isWildcardHost('127.0.0.1'), false);
  assert.equal(isWildcardHost(undefined), false);
});
