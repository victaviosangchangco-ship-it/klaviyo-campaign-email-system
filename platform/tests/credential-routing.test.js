'use strict';

const path = require('path');
// This repo runs `node --test` (node:test), which has no Jest globals. Import the
// runner functions explicitly and shim the few Jest-style matchers this file uses.
const { describe, test, before: beforeAll } = require('node:test');
const assert = require('node:assert/strict');
const { loadKlaviyoConfig } = require('../integrations/klaviyo/config');

function expect(actual) {
  const matchers = (neg) => {
    const ok = (cond, msg) => assert.ok(neg ? !cond : cond, `${neg ? 'not ' : ''}${msg}`);
    return {
      toBeDefined: () => ok(actual !== undefined, 'expected value to be defined'),
      toBe: (exp) => ok(Object.is(actual, exp), `expected ${String(actual)} toBe ${String(exp)}`),
      toBeTruthy: () => ok(Boolean(actual), 'expected value to be truthy'),
      toContain: (exp) => ok(actual != null && actual.includes(exp), `expected value toContain ${String(exp)}`),
      toMatch: (re) => ok(re.test(String(actual)), `expected value toMatch ${String(re)}`),
    };
  };
  return { ...matchers(false), not: matchers(true) };
}

const REPO_ROOT = path.resolve(__dirname, '../..');

describe('Credential routing — role separation', () => {
  const brands = ['RDD', 'SS', 'SC'];

  for (const brand of brands) {
    describe(brand, () => {
      let cfg;
      beforeAll(() => {
        cfg = loadKlaviyoConfig(brand, { repoRoot: REPO_ROOT });
      });

      test('loads without error', () => {
        expect(cfg).toBeDefined();
        expect(cfg.brand).toBe(brand);
      });

      test('has three credential roles', () => {
        expect(cfg.credentials).toBeDefined();
        expect(cfg.credentials.campaign).toBeDefined();
        expect(cfg.credentials.template).toBeDefined();
        expect(cfg.credentials.verification).toBeDefined();
      });

      test('campaign role has envPath and fileEnvVar', () => {
        const c = cfg.credentials.campaign;
        expect(c.envPath).toBeTruthy();
        expect(c.fileEnvVar).toBeTruthy();
        expect(c.role).toBe('campaign');
      });

      test('template role points to Flows project envPath', () => {
        const t = cfg.credentials.template;
        expect(t.envPath).toBeTruthy();
        expect(t.envPath).toContain('Klaviyo Flows Automation System');
        expect(t.fileEnvVar).toBeTruthy();
        expect(t.role).toBe('template');
      });

      test('template role has distinct processEnvVar to prevent shadowing', () => {
        const t = cfg.credentials.template;
        expect(t.processEnvVar).toBeTruthy();
        expect(t.processEnvVar).toMatch(/_FLOW_TEMPLATE_API_KEY$/);
      });

      test('verification role points to Campaign project envPath', () => {
        const v = cfg.credentials.verification;
        expect(v.envPath).toBeTruthy();
        expect(v.envPath).toContain('Brands/');
        expect(v.fileEnvVar).toBeTruthy();
        expect(v.role).toBe('verification');
      });

      test('verification role uses the credential with campaign and template read permissions', () => {
        const v = cfg.credentials.verification;
        if (brand === 'RDD') {
          expect(v.fileEnvVar).toBe(cfg.credentials.campaign.fileEnvVar);
        } else {
          expect(v.fileEnvVar).toMatch(/FORMS_API_KEY$/);
        }
      });

      test('campaign and template roles use different envPaths', () => {
        const c = cfg.credentials.campaign;
        const t = cfg.credentials.template;
        expect(c.envPath).not.toBe(t.envPath);
      });

      test('no cross-brand key names', () => {
        const otherBrands = brands.filter(b => b !== brand);
        for (const role of ['campaign', 'template', 'verification']) {
          const cred = cfg.credentials[role];
          for (const other of otherBrands) {
            expect(cred.fileEnvVar).not.toContain(`${other}_`);
            if (cred.processEnvVar !== cred.fileEnvVar) {
              expect(cred.processEnvVar).not.toContain(`${other}_`);
            }
          }
        }
      });

      test('account idHint is set', () => {
        expect(cfg.account.idHint).toBeTruthy();
      });
    });
  }

  test('each brand has a distinct account idHint', () => {
    const hints = brands.map(b => loadKlaviyoConfig(b, { repoRoot: REPO_ROOT }).account.idHint);
    expect(new Set(hints).size).toBe(brands.length);
  });

  test('brands do not share campaign envPaths', () => {
    const paths = brands.map(b => loadKlaviyoConfig(b, { repoRoot: REPO_ROOT }).credentials.campaign.envPath);
    expect(new Set(paths).size).toBe(brands.length);
  });

  test('RDD-specific: KLAVIYO_API_KEY is the campaign key name', () => {
    const cfg = loadKlaviyoConfig('RDD', { repoRoot: REPO_ROOT });
    expect(cfg.credentials.campaign.fileEnvVar).toBe('KLAVIYO_API_KEY');
  });

  test('SS-specific: SS_KLAVIYO_API_KEY is the campaign key name', () => {
    const cfg = loadKlaviyoConfig('SS', { repoRoot: REPO_ROOT });
    expect(cfg.credentials.campaign.fileEnvVar).toBe('SS_KLAVIYO_API_KEY');
  });

  test('SC-specific: SC_KLAVIYO_API_KEY is the campaign key name', () => {
    const cfg = loadKlaviyoConfig('SC', { repoRoot: REPO_ROOT });
    expect(cfg.credentials.campaign.fileEnvVar).toBe('SC_KLAVIYO_API_KEY');
  });
});
