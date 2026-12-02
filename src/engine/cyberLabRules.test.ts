import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CYBER_INSPECTION_CASES,
  TWO_FA_METHODS,
  analyzePasswordStrength,
  evaluateThreatInspection,
} from './cyberLabRules.ts';

test('analyzePasswordStrength penalizes common passwords and rewards long passphrases', () => {
  const weak = analyzePasswordStrength('123456');
  assert.equal(weak.isCommonPattern, true);
  assert.equal(weak.verdict, 'SANGAT LEMAH');
  assert.ok(weak.effectiveEntropyBits <= 18);

  const strong = analyzePasswordStrength('Kucing!Biru-Makan9Nanas');
  assert.equal(strong.isCommonPattern, false);
  assert.equal(strong.charsetSize, 94);
  assert.equal(strong.verdict, 'SANGAT KUAT');
  assert.ok(strong.effectiveEntropyBits > 120);
});

test('TWO_FA_METHODS lists Passkey as resistant to phishing domain and SIM swap', () => {
  const passkey = TWO_FA_METHODS.find((m) => m.id === 'passkey_fido2');
  const sms = TWO_FA_METHODS.find((m) => m.id === 'sms_otp');
  assert.ok(passkey && sms);
  assert.equal(passkey.resistsFakePhishingDomain, true);
  assert.equal(passkey.resistsSimSwap, true);
  assert.equal(sms.resistsSimSwap, false);
  assert.equal(sms.resistsFakePhishingDomain, false);
});

test('evaluateThreatInspection validates exact threat picks across all 3 cases', () => {
  assert.equal(CYBER_INSPECTION_CASES.length, 3);
  const wa = evaluateThreatInspection('wa_courier_apk', ['c1_h2', 'c1_h3']);
  assert.equal(wa.isComplete, true);
  assert.equal(wa.scorePercent, 100);

  const email = evaluateThreatInspection('scholarship_phishing', ['c2_h1', 'c2_h2']);
  assert.equal(email.isComplete, true);

  const privacy = evaluateThreatInspection('privacy_overexposure', ['c3_h1']);
  assert.equal(privacy.isComplete, false);
  assert.equal(privacy.foundThreats, 1);
  assert.equal(privacy.totalThreats, 2);
});
