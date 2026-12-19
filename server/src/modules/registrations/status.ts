import type { RegStatus } from './schemas.js';

const transitions = {
  requested: ['confirmed', 'cancelled'], confirmed: ['dns', 'cancelled', 'dnf'],
  dns: ['confirmed'], cancelled: [], finished: [], dnf: [],
} satisfies Record<RegStatus, RegStatus[]>;
export function canTransition(from: RegStatus, to: RegStatus): boolean {
  const allowed: readonly RegStatus[] = transitions[from];
  return allowed.includes(to);
}
