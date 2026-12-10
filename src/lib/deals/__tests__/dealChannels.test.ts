import { describe, expect, it } from 'vitest';
import { getDealChannels, WHATSAPP_CHANNEL_URL } from '../dealChannels';

describe('getDealChannels', () => {
  it('shows the WhatsApp channel by default and hides Telegram until a URL is set', () => {
    const channels = getDealChannels({});
    expect(channels.map(c => c.id)).toEqual(['whatsapp']);
    expect(channels[0].url).toBe(WHATSAPP_CHANNEL_URL);
  });

  it('adds Telegram once a URL is configured', () => {
    const channels = getDealChannels({ telegram: 'https://t.me/example' });
    expect(channels.map(c => c.id)).toEqual(['whatsapp', 'telegram']);
    expect(channels[1].url).toBe('https://t.me/example');
  });

  it('ignores blank or non-https values', () => {
    expect(getDealChannels({ telegram: '   ' }).map(c => c.id)).toEqual(['whatsapp']);
    expect(getDealChannels({ telegram: 'javascript:alert(1)' }).map(c => c.id)).toEqual(['whatsapp']);
    expect(getDealChannels({ whatsapp: 'http://insecure.example' })[0].url).toBe(WHATSAPP_CHANNEL_URL);
  });
});
