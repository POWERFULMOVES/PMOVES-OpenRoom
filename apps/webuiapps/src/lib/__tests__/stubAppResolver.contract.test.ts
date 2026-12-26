import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import path from 'node:path';

// Source-contract ratchet (the same idiom as the glances wiring gate):
// the unit tests in roomIframes.test.ts supply the app name directly, so
// they would still pass if StubApp stopped passing it to the resolver
// (CodeRabbit review finding, PMOVES-OpenRoom #20). These assertions pin
// the call site itself. Hermetic by design: source text only, no browser,
// no component render — CI and offline nodes run it identically.

const stubAppSource = readFileSync(
  path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../pages/StubApp/index.tsx'),
  'utf8',
);

describe('StubApp ↔ resolveRoomIframe contract', () => {
  it('derives the app name from appId via getAppName', () => {
    expect(stubAppSource).toMatch(/getAppName\(appId\)/);
  });

  it('passes the derived appName (and roomId) to resolveRoomIframe', () => {
    const call = stubAppSource.match(/resolveRoomIframe\(([^)]*)\)/);
    expect(call, 'StubApp must call resolveRoomIframe').toBeTruthy();
    const args = call![1];
    expect(args).toContain('roomId');
    expect(args).toContain('appName');
  });

  it('re-resolves inside a useMemo keyed on the app name', () => {
    const call = stubAppSource.match(/resolveRoomIframe\(/);
    expect(call, 'resolver call site').toBeTruthy();
    const tail = stubAppSource.slice(call!.index!);
    const deps = tail.match(/\[\s*roomId\s*,\s*appName\s*,?\s*\]/);
    expect(deps, 'the useMemo dependency array must contain roomId and appName').toBeTruthy();
  });
});
