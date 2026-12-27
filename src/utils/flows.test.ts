import test from 'node:test';
import assert from 'node:assert/strict';
import { COMPARISON_ROWS } from '../data/siteData';
import {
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

test('validateDemoForm rejects empty and malformed inputs', () => {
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

  const badContactRes = validateDemoForm({
    name: 'Алексей',
    organization: 'ПромАвтоматика',
    contact: 'abc-123',
    sitesCount: '1-5',
    comment: '',
  });
  assert.equal(badContactRes.valid, false);
  assert.equal(badContactRes.errors.name, undefined);
  assert.equal(badContactRes.errors.organization, undefined);
  assert.ok(badContactRes.errors.contact);
});

test('validateDemoForm accepts valid email, phone, and telegram contacts', () => {
  const emailRes = validateDemoForm({
    name: 'Алексей',
    organization: 'ПромАвтоматика',
    contact: 'a.smirnov@promavtomatika.ru',
    sitesCount: '6-20',
    comment: 'Нужен пилот для 8 промышленных площадок',
  });
  assert.equal(emailRes.valid, true);
  assert.deepEqual(emailRes.errors, {});

  const phoneRes = validateDemoForm({
    name: 'Алексей',
    organization: 'ПромАвтоматика',
    contact: '+7 (999) 123-45-67',
    sitesCount: '1-5',
    comment: '',
  });
  assert.equal(phoneRes.valid, true);
  assert.deepEqual(phoneRes.errors, {});

  const tgRes = validateDemoForm({
    name: 'Алексей',
    organization: 'ПромАвтоматика',
    contact: '@engineer_rl',
    sitesCount: '1-5',
    comment: '',
  });
  assert.equal(tgRes.valid, true);
  assert.deepEqual(tgRes.errors, {});
});
