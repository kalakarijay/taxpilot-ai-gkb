import { Injectable } from '@nestjs/common';
import { scrypt, randomBytes, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const scryptAsync = promisify(scrypt);

/**
 * Password hashing using Node's built-in scrypt (memory-hard KDF, no native deps).
 * Stored format: "scrypt$<saltHex>$<hashHex>". Compatible with the DB seed.
 */
@Injectable()
export class PasswordService {
  async hash(password: string): Promise<string> {
    const salt = randomBytes(16).toString('hex');
    const derived = (await scryptAsync(password, salt, 64)) as Buffer;
    return `scrypt$${salt}$${derived.toString('hex')}`;
  }

  async verify(password: string, stored: string | null): Promise<boolean> {
    if (!stored) return false;
    const [scheme, salt, hashHex] = stored.split('$');
    if (scheme !== 'scrypt' || !salt || !hashHex) return false;
    const derived = (await scryptAsync(password, salt, 64)) as Buffer;
    const expected = Buffer.from(hashHex, 'hex');
    return derived.length === expected.length && timingSafeEqual(derived, expected);
  }
}
