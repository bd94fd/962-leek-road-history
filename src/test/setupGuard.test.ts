import { describe, expect, it, vi } from 'vitest';

describe('Global Vitest setup.ts offline fetch guard and afterEach cleanup', () => {
  it('blocks non-/data/ relative fetches and protocol-relative // fetches', async () => {
    await expect(fetch('/api/should-not-hit-network')).rejects.toThrow(/Offline test guard/);
    await expect(fetch('relative/path.json')).rejects.toThrow(/Offline test guard/);
    await expect(fetch('//example.com/script.js')).rejects.toThrow(/Offline test guard/);
  });

  it('seeds sessionStorage and fake timers to verify afterEach resets them', () => {
    sessionStorage.setItem('setup-guard-leak-key', 'should-be-cleared');
    vi.useFakeTimers();
    expect(vi.isFakeTimers()).toBe(true);
    expect(sessionStorage.getItem('setup-guard-leak-key')).toBe('should-be-cleared');
  });

  it('starts the next test with clean sessionStorage and real timers', () => {
    expect(sessionStorage.getItem('setup-guard-leak-key')).toBeNull();
    expect(vi.isFakeTimers()).toBe(false);
  });
});
