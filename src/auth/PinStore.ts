import { getSetting, setSetting, db } from '../db/database';

const SALT = 'tehran-re-crm-salt-v1';

async function sha256(text: string): Promise<string> {
  const data = new TextEncoder().encode(text + SALT);
  const buf = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(buf))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function isPinEnabled(): Promise<boolean> {
  return (await getSetting<boolean>('pin_enabled', false)) === true;
}

export async function setPin(pin: string) {
  const hash = await sha256(pin);
  await setSetting('pin_hash', hash);
  await setSetting('pin_enabled', true);
}

export async function verifyPin(pin: string): Promise<boolean> {
  const stored = await getSetting<string>('pin_hash', '');
  if (!stored) return false;
  return (await sha256(pin)) === stored;
}

export async function disablePin() {
  await setSetting('pin_enabled', false);
  await db.settings.delete('pin_hash');
}

export async function setRecovery(question: string, answer: string) {
  await setSetting('recovery_question', question);
  await setSetting('recovery_answer_hash', await sha256(answer.trim().toLowerCase()));
}

export async function getRecoveryQuestion(): Promise<string> {
  return getSetting<string>('recovery_question', '');
}

export async function verifyRecoveryAnswer(answer: string): Promise<boolean> {
  const stored = await getSetting<string>('recovery_answer_hash', '');
  if (!stored) return false;
  return (await sha256(answer.trim().toLowerCase())) === stored;
}

export async function wipeAllData() {
  await db.delete();
  window.location.reload();
}
