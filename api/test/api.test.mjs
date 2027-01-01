// Tests de bout en bout : l'API compilée tourne en mode démo devant une vraie base MySQL.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { after, before, test } from 'node:test';
import { setTimeout as wait } from 'node:timers/promises';

const url = 'http://127.0.0.1:3099';
const password = 'mot-de-passe-de-test';
const run = Date.now();
const admin = { email: `admin-${run}@example.org`, password };
let api;

async function call(method, path, { token, body } = {}) {
  const res = await fetch(url + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body)
  });
  const json = await res.json();
  return { code: res.status, message: json.message, data: json.data };
}
const signUp = async name => (await call('POST', '/user', {
  body: { name, forename: 'Test', email: `${name}-${run}@example.org`, password }
})).data;
const order = (token, serverName = 'nextcloud-test', serverSize = 20) =>
  call('POST', '/server', { token, body: { serverName, serverSize } });
async function until(check) {
  for (let i = 0; i < 50; i++) { if (await check()) return; await wait(100); }
  assert.fail('état attendu non atteint');
}

before(async () => {
  api = spawn('node', ['dist/main.js'], {
    stdio: ['ignore', 'ignore', 'inherit'],
    env: { ...process.env, PORT_API: '3099', PROVISIONER: 'demo', DEMO_DELAY_MS: '300',
      ADMIN_EMAIL: admin.email, ADMIN_PASSWORD: admin.password }
  });
  await until(() => fetch(`${url}/health`).then(r => r.ok, () => false));
});
after(() => api.kill());

test('les routes protégées refusent un visiteur sans session', async () => {
  for (const path of ['/user', '/user/me', '/server', '/server/1']) {
    assert.equal((await call('GET', path)).code, 401, path);
  }
  assert.equal((await order()).code, 401);
  assert.equal((await call('GET', '/server', { token: 'faux' })).code, 401);
});

test('inscription puis connexion, sans jamais renvoyer le mot de passe', async () => {
  const { user } = await signUp('alice');
  assert.equal(user.password, undefined);
  const ok = await call('POST', '/user/login', { body: { email: user.email, password } });
  assert.equal(ok.code, 200);
  assert.equal(ok.data.user.password, undefined);
  const ko = await call('POST', '/user/login', { body: { email: user.email, password: 'mauvais' } });
  assert.equal(ko.code, 401);
});

test('un e-mail ne sert qu\'une fois et un mot de passe court est refusé', async () => {
  const { user } = await signUp('bob');
  const body = { name: 'x', forename: 'y', email: user.email, password };
  assert.equal((await call('POST', '/user', { body })).code, 409);
  assert.equal((await call('POST', '/user', { body: { ...body, password: 'court' } })).code, 400);
});

test('un utilisateur ne peut pas se donner les droits administrateur', async () => {
  const { user, token } = await signUp('carol');
  const attempt = await call('POST', '/user', {
    body: { name: 'x', forename: 'y', email: `x-${run}@example.org`, password, isadmin: true }
  });
  assert.equal(attempt.code, 400);
  assert.equal((await call('PUT', `/user/${user.id}`, { token, body: { isadmin: true } })).code, 403);
  assert.equal((await call('GET', '/user', { token })).code, 403);
});

test('création, adresse IP, puis suppression d\'un serveur', async () => {
  const { token } = await signUp('dave');
  const created = await order(token);
  assert.equal(created.code, 202);
  const { id, state } = created.data.server;
  assert.equal(state, 'creating');
  assert.equal((await call('DELETE', `/server/${id}`, { token })).code, 409);

  let server;
  await until(async () => {
    ({ server } = (await call('GET', `/server/${id}`, { token })).data);
    return server.state === 'ready';
  });
  assert.match(server.serverIP, /^203\.0\.113\./);

  assert.equal((await call('DELETE', `/server/${id}`, { token })).code, 202);
  await until(async () => (await call('GET', `/server/${id}`, { token })).code === 404);
});

test('deux serveurs restent indépendants', async () => {
  const { token } = await signUp('erin');
  await order(token, 'nextcloud-un');
  await order(token, 'nextcloud-deux');
  const { servers } = (await call('GET', '/server', { token })).data;
  assert.deepEqual(servers.map(s => s.serverName), ['nextcloud-un', 'nextcloud-deux']);
});

test('un nom de serveur ne peut pas contenir de commande', async () => {
  const { token } = await signUp('frank');
  for (const name of ['a; id', '$(id)', 'a`id`', '-var=x', 'Majuscule', '../etc']) {
    assert.equal((await order(token, name)).code, 400, name);
  }
});

test('chacun ne voit que ses serveurs, sauf un administrateur', async () => {
  const owner = await signUp('grace');
  const other = await signUp('heidi');
  const { id } = (await order(owner.token)).data.server;
  assert.equal((await call('GET', `/server/${id}`, { token: other.token })).code, 403);
  assert.equal((await call('DELETE', `/server/${id}`, { token: other.token })).code, 403);
  assert.deepEqual((await call('GET', '/server', { token: other.token })).data.servers, []);
  const { token } = (await call('POST', '/user/login', { body: admin })).data;
  assert.equal((await call('GET', `/server/${id}`, { token })).code, 200);
});

test('un compte désactivé perd l\'accès immédiatement', async () => {
  const { user, token } = await signUp('ivan');
  const adminToken = (await call('POST', '/user/login', { body: admin })).data.token;
  const off = await call('PUT', `/user/${user.id}`, { token: adminToken, body: { status: false } });
  assert.equal(off.code, 200);
  assert.equal((await call('GET', '/server', { token })).code, 401);
  assert.equal((await call('POST', '/user/login', { body: { email: user.email, password } })).code, 403);
});
