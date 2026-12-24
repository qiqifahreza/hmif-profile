import type { IncomingMessage, ServerResponse } from 'node:http';

// Vercel parses JSON before invoking our handlers. Validate untrusted fields at use sites.
export type ApiRequest<T = unknown> = Pick<IncomingMessage, 'method' | 'headers'> & { body?: T };

export interface ApiResponse extends Pick<ServerResponse, 'setHeader'> {
  status(code: number): ApiResponse;
  json(value: unknown): void;
  send(value: string): void;
}
