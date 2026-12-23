import { createHmac, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const derive = promisify(scrypt);
export async function hashPassword(password: string, salt = randomBytes(16).toString('hex')) {
  const key = await derive(password, salt, 64) as Buffer;
  return `scrypt:${salt}:${key.toString('hex')}`;
}

function equals(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

export async function matches(password: string, stored: string) {
  if (!/^scrypt:[a-f0-9]{32}:[a-f0-9]{128}$/.test(stored)) return false;
  return equals(await hashPassword(password, stored.split(':')[1]), stored);
}

export function issue(secret: string, hash: string, expires = Date.now() + 8 * 3600000) {
  const signature = createHmac('sha256', secret).update(hash + '.' + expires).digest('base64url');
  return expires + '.' + signature;
}

export function valid(header: string | undefined, secret: string, hash: string) {
  const expires = Number(header?.slice(7).split('.')[0]);
  return !!header && expires > Date.now() && equals(header, 'Bearer ' + issue(secret, hash, expires));
}
