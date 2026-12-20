import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import worker from './worker.mjs';

const credential = 'test-admin:example-test-password';
let assetCalls = 0;
const env = {
  HISTORY_LOGIN_SHA256: createHash('sha256').update(credential).digest('hex'),
  ASSETS: { fetch: async () => { assetCalls++; return new Response('protected fixture'); } },
};
for (const pathname of ['/versions', '/versions/', '/versions/1.3/', '/versions/1.3/architecture-demo/app.js', '/versions/2.0/game/index.html', '/versions/1.1/', '/versions/1.1/architecture-demo/index.html', '/versions/1.0/architecture-demo/app.js', '/%76ersions/1.1/', '/versions%2f1.1/', '/%2fversions/1.1/', '/%2576ersions/1.1/', '/foo%2f..%2fversions/1.1/']) {
  for (const authorization of [null, 'Basic malformed!', `Basic ${btoa('wrong:password')}`]) {
    const headers = authorization ? { Authorization: authorization } : {};
    const response = await worker.fetch(new Request(`https://example.com${pathname}`, { headers }), env);
    assert.equal(response.status, 401, pathname);
    assert.match(response.headers.get('WWW-Authenticate'), /^Basic /);
    assert.equal(response.headers.get('Cache-Control'), 'private, no-store');
  }
}
assert.equal(assetCalls, 0, 'Unauthenticated requests must not read protected assets.');
const headers = { Authorization: `Basic ${btoa(credential)}` };
const allowed = await worker.fetch(new Request('https://example.com/versions/1.1/', { headers }), env);
assert.equal(allowed.status, 200);
assert.equal(await allowed.text(), 'protected fixture');
assert.equal(allowed.headers.get('Cache-Control'), 'private, no-store');
assert.equal((await worker.fetch(new Request('https://example.com/versions/'), { ...env, HISTORY_LOGIN_SHA256: undefined })).status, 503);
assert.equal((await worker.fetch(new Request('https://example.com/'), env)).status, 200);
console.log('Protected history paths, assets, invalid credentials, valid login and public homepage passed.');
