import { describe, expect, it } from 'vitest';
import { slugify } from './slug';

describe('slugify', () => {
  it('makes a lowercase, dash-separated URL part', () => {
    expect(slugify('Byahero Motors E-Vehicle')).toBe('byahero-motors-e-vehicle');
    expect(slugify('Grading System for SHS')).toBe('grading-system-for-shs');
  });

  it('drops punctuation and stray dashes', () => {
    expect(slugify('  Capital Home Mortgage & Co. ')).toBe('capital-home-mortgage-co');
  });
});
