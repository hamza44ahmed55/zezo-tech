import { test, expect } from '@playwright/test';

const newUsername = () => `user_${Date.now()}_${Math.floor(Math.random() * 1e6)}`;
const password = 'correct horse battery';

test('signup creates a user who can then sign in', async ({ request }) => {
  const username = newUsername();

  const signup = await request.post('/api/signup', { data: { username, password } });
  expect(signup.status()).toBe(201);

  await request.get('/api/logout');

  const login = await request.post('/api/login', { data: { username, password } });
  expect(login.status()).toBe(200);
  expect((await login.json()).user.username).toBe(username);
});

test('signup refuses a username that is already taken', async ({ request }) => {
  const username = newUsername();

  expect((await request.post('/api/signup', { data: { username, password } })).status()).toBe(201);
  expect((await request.post('/api/signup', { data: { username, password } })).status()).toBe(409);
});

test('signup refuses a short password', async ({ request }) => {
  const response = await request.post('/api/signup', {
    data: { username: newUsername(), password: 'short' },
  });
  expect(response.status()).toBe(400);
});

test('login with the wrong password is rejected', async ({ request }) => {
  const username = newUsername();

  await request.post('/api/signup', { data: { username, password } });
  await request.get('/api/logout');

  const login = await request.post('/api/login', {
    data: { username, password: 'not the password' },
  });
  expect(login.status()).toBe(401);
});

test('login with an unknown user is rejected', async ({ request }) => {
  const login = await request.post('/api/login', {
    data: { username: newUsername(), password },
  });
  expect(login.status()).toBe(401);
});

test('logout ends the session', async ({ request }) => {
  const username = newUsername();

  await request.post('/api/signup', { data: { username, password } });
  expect((await request.get('/api/me')).status()).toBe(200);

  expect((await request.get('/api/logout')).status()).toBe(200);
  expect((await request.get('/api/me')).status()).toBe(401);
});
