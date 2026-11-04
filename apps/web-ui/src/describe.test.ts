import { describe, expect, it } from 'vitest';
import { approvalWords } from './describe.js';

describe('approvalWords', () => {
  it('says an approved call ran only when the gateway released it and it ran', () => {
    expect(approvalWords('approved', 'allow', 'ok')).toBe('You approved it, so it ran.');
    expect(approvalWords('approved', 'block', 'cancelled')).toBe(
      'You approved it too late: the call had already been cancelled or its session closed, so it never ran.',
    );
  });

  it('uses how the call ended after it was released', () => {
    // A cancel that lands while the approval is written: the ledger says `allow`, the call
    // `cancelled`. It never ran then; a cancel after forwarding may have stopped it mid-run.
    expect(approvalWords('approved', 'allow', 'cancelled')).toBe(
      'You approved it, but the call was cancelled before it finished, so it may not have run.',
    );
    expect(approvalWords('approved', 'allow', null)).toBe('You approved it; it is still running.');
    expect(approvalWords('approved', 'allow', 'tool-error')).toBe(
      'You approved it; it ran but the tool reported an error.',
    );
    expect(approvalWords('approved', 'allow', 'timeout')).toBe('You approved it; it timed out.');
    for (const r of ['cancelled', null, 'tool-error', 'timeout', 'protocol-error']) {
      expect(approvalWords('approved', 'allow', r)).not.toMatch(/so it ran/);
    }
  });

  it('keeps the denied and timed-out sentences', () => {
    expect(approvalWords('denied', 'block', 'denied')).toBe('You denied it, so it never ran.');
    expect(approvalWords('timed-out', 'block', 'timeout')).toBe(
      'timed-out: nobody decided in time, so it never ran.',
    );
    expect(approvalWords('timed-out', 'allow', 'ok')).toBe('timed-out: it ran.');
    expect(approvalWords('timed-out', 'allow', 'cancelled')).toBe(
      'timed-out: the call was cancelled before it finished, so it may not have run.',
    );
  });
});
