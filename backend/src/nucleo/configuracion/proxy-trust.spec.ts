import type { Request } from 'express';
import { describe, expect, it } from 'vitest';
import { trustProxyHop } from './proxy-trust';

const proxyaddr = require('proxy-addr') as (
  request: Request,
  trust: (address: string, hop: number) => boolean,
) => string;

describe('trusted proxy chain', () => {
  it('ignora un X-Forwarded-For falsificado antes de los dos proxies conocidos', () => {
    const request = {
      socket: { remoteAddress: '172.20.0.5' },
      headers: { 'x-forwarded-for': '198.51.100.77, 203.0.113.8, 172.20.0.1' },
    } as unknown as Request;
    expect(proxyaddr(request, trustProxyHop)).toBe('203.0.113.8');
  });
});
