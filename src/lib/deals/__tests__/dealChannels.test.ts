import { describe, expect, it } from 'vitest';
import { getDealChannels, TELEGRAM_CHANNEL_URL, WHATSAPP_CHANNEL_URL } from '../dealChannels';

describe('getDealChannels', () => {
  it('shows WhatsApp first, then Telegram, from the built-in channel URLs', () => {
    const channels = getDealChannels({});
    expect(channels.map(c => c.id)).toEqual(['whatsapp', 'telegram']);
    expect(channels[0].url).toBe(WHATSAPP_CHANNEL_URL);
    expect(channels[1].url).toBe(TELEGRAM_CHANNEL_URL);
    expect(TELEGRAM_CHANNEL_URL).toBe('https://t.me/dhrudhideals');
  });

  it('lets a build-time URL override the built-in one', () => {
    const channels = getDealChannels({ telegram: 'https://t.me/example' });
    expect(channels[1].url).toBe('https://t.me/example');
  });

  it('ignores blank or non-https overrides', () => {
    expect(getDealChannels({ telegram: '   ' })[1].url).toBe(TELEGRAM_CHANNEL_URL);
    expect(getDealChannels({ telegram: 'javascript:alert(1)' })[1].url).toBe(TELEGRAM_CHANNEL_URL);
    expect(getDealChannels({ whatsapp: 'http://insecure.example' })[0].url).toBe(WHATSAPP_CHANNEL_URL);
  });
});
