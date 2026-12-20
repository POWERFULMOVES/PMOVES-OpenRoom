/**
 * Room iframe map lookup (openroom-adapter Level B).
 *
 * VITE_PMOVES_ROOM_IFRAMES is a build-time JSON map from a key to a served
 * URL. A window shows that URL in a sandboxed iframe instead of the metadata
 * stub. Two key shapes are read, most specific first:
 *
 *   "<room_id>/<app_id>"  one app window in one room, e.g.
 *                         "darkxsides.room/pub-gate-notebook"
 *   "<room_id>"           every app window in that room (the original shape)
 *
 * The per-app key lets a room show a real surface in one panel while its
 * other panels stay stubs, instead of the same page in every window.
 */

export function resolveRoomIframe(
  raw: string | undefined,
  roomId: string,
  appName?: string,
): string {
  if (!raw || !roomId) return '';
  let map: Record<string, unknown>;
  try {
    map = JSON.parse(raw) as Record<string, unknown>;
  } catch {
    return '';
  }
  if (!map || typeof map !== 'object') return '';
  const candidates = appName ? [`${roomId}/${appName}`, roomId] : [roomId];
  for (const key of candidates) {
    const value = map[key];
    if (typeof value === 'string' && value) return value;
  }
  return '';
}
