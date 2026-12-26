import { describe, it, expect } from 'vitest';
import { resolveRoomIframe } from '../roomIframes';

const MAP = JSON.stringify({
  'darkxsides.room/pub-gate-notebook': '/surfaces/pr-status.html',
  'persona.room.livingdoc': 'http://localhost:4482/persona/livingdoc',
});

describe('resolveRoomIframe', () => {
  it('uses the per-app key for that app window only', () => {
    expect(resolveRoomIframe(MAP, 'darkxsides.room', 'pub-gate-notebook')).toBe(
      '/surfaces/pr-status.html',
    );
    expect(resolveRoomIframe(MAP, 'darkxsides.room', 'persona-console')).toBe('');
  });

  it('keeps the room-wide key working for every window in the room', () => {
    expect(resolveRoomIframe(MAP, 'persona.room.livingdoc', 'anything')).toBe(
      'http://localhost:4482/persona/livingdoc',
    );
    expect(resolveRoomIframe(MAP, 'persona.room.livingdoc')).toBe(
      'http://localhost:4482/persona/livingdoc',
    );
  });

  it('prefers the per-app key over the room-wide key', () => {
    const both = JSON.stringify({ 'r.room': '/a', 'r.room/app': '/b' });
    expect(resolveRoomIframe(both, 'r.room', 'app')).toBe('/b');
    expect(resolveRoomIframe(both, 'r.room', 'other')).toBe('/a');
  });

  it('returns no URL for an empty, malformed or non-string map', () => {
    expect(resolveRoomIframe(undefined, 'r.room', 'app')).toBe('');
    expect(resolveRoomIframe('', 'r.room', 'app')).toBe('');
    expect(resolveRoomIframe('{not json', 'r.room', 'app')).toBe('');
    expect(resolveRoomIframe('null', 'r.room', 'app')).toBe('');
    expect(resolveRoomIframe(JSON.stringify({ 'r.room/app': 42 }), 'r.room', 'app')).toBe('');
    expect(resolveRoomIframe(MAP, '', 'pub-gate-notebook')).toBe('');
  });
});
