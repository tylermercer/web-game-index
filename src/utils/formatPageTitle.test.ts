import { describe, expect, it } from 'vitest';
import formatPageTitle from './formatPageTitle';

describe('formatPageTitle', () => {
  it('puts the page title before the site name', () => {
    expect(formatPageTitle('About', 'My Site')).toBe('About | My Site');
  });

  it('uses only the site name for pages without a title', () => {
    expect(formatPageTitle(undefined, 'My Site')).toBe('My Site');
    expect(formatPageTitle('', 'My Site')).toBe('My Site');
    expect(formatPageTitle('   ', 'My Site')).toBe('My Site');
  });

  it("doesn't repeat the site name", () => {
    expect(formatPageTitle('My Site', 'My Site')).toBe('My Site');
  });

  it('trims the page title', () => {
    expect(formatPageTitle('  About  ', 'My Site')).toBe('About | My Site');
  });
});
