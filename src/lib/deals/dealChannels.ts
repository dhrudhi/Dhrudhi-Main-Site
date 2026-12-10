/**
 * Deal-alert channels shown on /picks (header button + "Join our deal alerts" band).
 *
 * The WhatsApp channel is public, so its URL lives here as the default.
 * Telegram has no channel yet: leave TELEGRAM_CHANNEL_URL empty and it stays hidden.
 * Either can be overridden at build time with NEXT_PUBLIC_WHATSAPP_CHANNEL_URL /
 * NEXT_PUBLIC_TELEGRAM_CHANNEL_URL.
 */
export const WHATSAPP_CHANNEL_URL = 'https://whatsapp.com/channel/0029VbEPBCjEAKWGhkTNQL0n';
export const TELEGRAM_CHANNEL_URL = '';

export type DealChannelId = 'whatsapp' | 'telegram';

export interface DealChannel {
  id: DealChannelId;
  name: string;
  url: string;
}

function safeHttpsUrl(value: string | undefined): string | null {
  const trimmed = value?.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' ? parsed.toString() : null;
  } catch {
    return null;
  }
}

export function getDealChannels(
  env: { whatsapp?: string; telegram?: string } = {
    whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_CHANNEL_URL,
    telegram: process.env.NEXT_PUBLIC_TELEGRAM_CHANNEL_URL,
  },
): DealChannel[] {
  const whatsapp = safeHttpsUrl(env.whatsapp) ?? safeHttpsUrl(WHATSAPP_CHANNEL_URL);
  const telegram = safeHttpsUrl(env.telegram) ?? safeHttpsUrl(TELEGRAM_CHANNEL_URL);
  const channels: DealChannel[] = [];
  if (whatsapp) channels.push({ id: 'whatsapp', name: 'WhatsApp', url: whatsapp });
  if (telegram) channels.push({ id: 'telegram', name: 'Telegram', url: telegram });
  return channels;
}
