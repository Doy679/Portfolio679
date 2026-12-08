import { describe, expect, it } from 'vitest';
import { escapeHtml, oneLine } from './email';

describe('escapeHtml', () => {
  it('turns markup characters into harmless text', () => {
    expect(escapeHtml(`<img src=x onerror="alert('hi')"> & more`)).toBe(
      '&lt;img src=x onerror=&quot;alert(&#39;hi&#39;)&quot;&gt; &amp; more',
    );
  });

  it('leaves ordinary text alone', () => {
    expect(escapeHtml('Hello, I need a website.\nThanks!')).toBe('Hello, I need a website.\nThanks!');
  });
});

describe('oneLine', () => {
  it('removes line breaks so a value cannot add email headers', () => {
    expect(oneLine('Hello\r\nBcc: someone@example.com')).toBe('Hello Bcc: someone@example.com');
  });

  it('trims and keeps normal text', () => {
    expect(oneLine('  Project inquiry  ')).toBe('Project inquiry');
  });
});
