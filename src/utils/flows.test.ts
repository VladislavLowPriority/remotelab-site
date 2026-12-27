import test from 'node:test';
import assert from 'node:assert/strict';
import { COMPARISON_ROWS } from '../data/siteData';
import {
  formatContactInput,
  getFlowHighlightState,
  parseRouteFromHash,
  routeToHash,
  validateDemoForm,
} from './flows';

test('COMPARISON_ROWS orders classic VPN/PAM support from yes to partial to no', () => {
  const rank = { yes: 0, partial: 1, no: 2 } as const;
  for (let i = 1; i < COMPARISON_ROWS.length; i += 1) {
    assert.ok(
      rank[COMPARISON_ROWS[i - 1].classic] <= rank[COMPARISON_ROWS[i].classic],
      `Row ${i} is out of order`,
    );
  }
});

test('parseRouteFromHash resolves product and documentation routes cleanly', () => {
  assert.equal(parseRouteFromHash(''), 'product');
  assert.equal(parseRouteFromHash('#/'), 'product');
  assert.equal(parseRouteFromHash('#/docs'), 'docs');
  assert.equal(parseRouteFromHash('#docs'), 'docs');
  assert.equal(parseRouteFromHash('#/docs/edge'), 'docs');
  assert.equal(parseRouteFromHash('#/unknown'), 'product');
});

test('routeToHash returns canonical hash strings', () => {
  assert.equal(routeToHash('product'), '#/');
  assert.equal(routeToHash('docs'), '#/docs');
});

test('getFlowHighlightState returns exact nodes and edges for reverse tunnel flow', () => {
  const tunnel = getFlowHighlightState('tunnel');
  assert.equal(tunnel.activeFlow, 'tunnel');
  assert.equal(tunnel.activeNodes.has('edge'), true);
  assert.equal(tunnel.activeNodes.has('proxy'), true);
  assert.equal(tunnel.activeNodes.has('plc'), true);
  assert.equal(tunnel.activeNodes.has('video'), false);
  assert.equal(tunnel.activeEdges.has('edge-proxy'), true);
  assert.equal(tunnel.activeEdges.has('user-proxy'), true);
  assert.equal(tunnel.activeEdges.has('edge-video'), false);
});

test('getFlowHighlightState returns exact nodes and edges for video flow', () => {
  const video = getFlowHighlightState('video');
  assert.equal(video.activeNodes.has('video'), true);
  assert.equal(video.activeNodes.has('cam'), true);
  assert.equal(video.activeNodes.has('edge'), true);
  assert.equal(video.activeNodes.has('plc'), false);
  assert.equal(video.activeEdges.has('edge-video'), true);
  assert.equal(video.activeEdges.has('user-video'), true);
});

test('formatContactInput auto-formats Russian phone numbers and leaves text untouched', () => {
  assert.equal(formatContactInput(''), '');
  assert.equal(formatContactInput('8'), '8');
  assert.equal(formatContactInput('87', '8'), '+7 (7');
  assert.equal(formatContactInput('+7', '+'), '+7');
  assert.equal(formatContactInput('+79', '+7'), '+7 (9');
  assert.equal(formatContactInput('89991234567'), '+7 (999) 123-45-67');
  assert.equal(formatContactInput('+79991234'), '+7 (999) 123-4');
  assert.equal(formatContactInput('+79991234567890'), '+7 (999) 123-45-67');
  // Deleting back into prefix does not trap user
  assert.equal(formatContactInput('+7', '+7 (9'), '+7');
  assert.equal(formatContactInput('+', '+7'), '+');
  // Non-RU international & free text/email/telegram stay untouched
  assert.equal(formatContactInput('+375291234567'), '+375291234567');
  assert.equal(formatContactInput('user@company.ru'), 'user@company.ru');
  assert.equal(formatContactInput('@engineer_rl'), '@engineer_rl');
  assert.equal(formatContactInput('Написать в Telegram @rl'), 'Написать в Telegram @rl');
});

test('validateDemoForm rejects empty, too short, and incomplete phone inputs', () => {
  const emptyRes = validateDemoForm({
    name: '',
    organization: '',
    contact: '',
    sitesCount: '1-5',
    comment: '',
  });
  assert.equal(emptyRes.valid, false);
  assert.ok(emptyRes.errors.name);
  assert.ok(emptyRes.errors.organization);
  assert.ok(emptyRes.errors.contact);

  const shortPhoneRes = validateDemoForm({
    name: 'Алексей',
    organization: 'ПромАвтоматика',
    contact: '+7 (99',
    sitesCount: '1-5',
    comment: '',
  });
  assert.equal(shortPhoneRes.valid, false);
  assert.equal(shortPhoneRes.errors.name, undefined);
  assert.equal(shortPhoneRes.errors.organization, undefined);
  assert.ok(shortPhoneRes.errors.contact);
});

test('validateDemoForm accepts valid email, phone, telegram, and free text contacts', () => {
  for (const contact of [
    'a.smirnov@promavtomatika.ru',
    '+7 (999) 123-45-67',
    '@engineer_rl',
    'Телеграм: engineer_rl',
  ]) {
    const res = validateDemoForm({
      name: 'Алексей',
      organization: 'ПромАвтоматика',
      contact,
      sitesCount: '1-5',
      comment: '',
    });
    assert.equal(res.valid, true, `Expected valid contact: ${contact}`);
    assert.deepEqual(res.errors, {});
  }
});
