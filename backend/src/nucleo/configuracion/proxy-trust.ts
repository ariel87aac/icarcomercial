import type { Express } from 'express';

export const TRUSTED_PROXY_HOPS = 2;

export function trustProxyHop(_address: string, hop: number): boolean {
  return hop < TRUSTED_PROXY_HOPS;
}

export function configureTrustedProxyChain(application: Express): void {
  // Public requests pass through aaPanel and the frontend Nginx before NestJS.
  application.set('trust proxy', trustProxyHop);
}
