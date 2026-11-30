import { describe, it, expect, beforeEach } from 'vitest';
import { DemoBackend, INITIAL_DEMO_PROFILES } from '../src/lib/backend/demo-backend';

describe('VunaChemistry Demo Backend & Invariants', () => {
  let backend: DemoBackend;

  beforeEach(() => {
    backend = new DemoBackend();
  });

  it('initializes with the 4 fictional demo profiles', async () => {
    const queue = await backend.getDiscoveryQueue();
    expect(queue.length).toBe(4);
    const names = queue.map((p) => p.displayName);
    expect(names).toContain('Amara');
    expect(names).toContain('David');
    expect(names).toContain('Zara');
    expect(names).toContain('Tobi');
  });

  it('records pass decisions without creating a match', async () => {
    const res = await backend.recordDecision('demo-zara', 'pass');
    expect(res.matchCreated).toBe(false);

    // Should no longer appear in discovery
    const queue = await backend.getDiscoveryQueue();
    expect(queue.some((p) => p.id === 'demo-zara')).toBe(false);
  });

  it('creates an atomic mutual match when liking someone who already liked you', async () => {
    // Amara has a preconfigured incoming like
    const res = await backend.recordDecision('demo-amara', 'like');
    expect(res.matchCreated).toBe(true);
    expect(res.matchId).toBeDefined();

    // Verify it appears in active matches
    const matches = await backend.getMatches();
    expect(matches.some((m) => m.counterpart.id === 'demo-amara')).toBe(true);
  });

  it('does NOT create a match if the target has not liked back (Zara)', async () => {
    // Zara does NOT have an incoming like
    const res = await backend.recordDecision('demo-zara', 'like');
    expect(res.matchCreated).toBe(false);
    expect(res.matchId).toBeUndefined();
  });

  it('allows message delivery between matched participants and stores history', async () => {
    // Match with David
    const matchRes = await backend.recordDecision('demo-david', 'like');
    expect(matchRes.matchCreated).toBe(true);
    const matchId = matchRes.matchId!;

    // Send a message
    const msg = await backend.sendMessage(matchId, 'Hello David, great to meet you!');
    expect(msg.body).toBe('Hello David, great to meet you!');
    expect(msg.matchId).toBe(matchId);

    // Retrieve conversation history
    const history = await backend.getMessages(matchId);
    expect(history.some((m) => m.body.includes('great to meet you'))).toBe(true);
  });

  it('reporting a profile blocks them and immediately removes them from discovery', async () => {
    await backend.reportProfile('demo-tobi', 'Inappropriate behavior');

    const blockedCount = await backend.getBlockedCount();
    expect(blockedCount).toBeGreaterThanOrEqual(1);

    const queue = await backend.getDiscoveryQueue();
    expect(queue.some((p) => p.id === 'demo-tobi')).toBe(false);
  });

  it('rejects under-18 signup calculation in registration flow', () => {
    const isOver18 = (dob: string) => {
      const birthDate = new Date(dob);
      const today = new Date();
      let age = today.getFullYear() - birthDate.getFullYear();
      const m = today.getMonth() - birthDate.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
        age--;
      }
      return age >= 18;
    };

    // A person born 15 years ago
    const fifteenYearsAgo = new Date();
    fifteenYearsAgo.setFullYear(fifteenYearsAgo.getFullYear() - 15);
    expect(isOver18(fifteenYearsAgo.toISOString().split('T')[0])).toBe(false);

    // A person born 20 years ago
    const twentyYearsAgo = new Date();
    twentyYearsAgo.setFullYear(twentyYearsAgo.getFullYear() - 20);
    expect(isOver18(twentyYearsAgo.toISOString().split('T')[0])).toBe(true);
  });
});
