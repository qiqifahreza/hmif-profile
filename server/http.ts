import type { IncomingMessage } from 'node:http';

// The platform adapter parses JSON before invoking our handlers. Validate untrusted fields at use sites.
export type ApiRequest<T = unknown> = Pick<IncomingMessage, 'method' | 'headers'> & { body?: T };

export interface ApiResponse {
  setHeader(key: string, value: string): void;
  status(code: number): ApiResponse;
  json(value: unknown): void;
  send(value: string): void;
}
