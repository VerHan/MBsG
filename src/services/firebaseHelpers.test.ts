import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FIRESTORE_RULES_TEMPLATE,
  mapFirebaseAuthError,
  parseFirebaseConfigSnippet,
  stripUndefinedDeep,
} from './firebaseHelpers';

test('stripUndefinedDeep removes nested undefined properties while preserving valid primitives and arrays', () => {
  const dirty = {
    username: 'Budi Santoso',
    savedGear: undefined,
    totalKills: 0,
    completedStages: ['stage_1', undefined, 'stage_2'],
    nested: {
      ok: true,
      missing: undefined,
      sub: { score: 120, extra: undefined },
    },
  };

  const cleaned = stripUndefinedDeep(dirty);
  assert.equal('savedGear' in cleaned, false);
  assert.equal(cleaned.totalKills, 0);
  assert.deepEqual(cleaned.completedStages, ['stage_1', 'stage_2']);
  assert.equal('missing' in cleaned.nested, false);
  assert.deepEqual(cleaned.nested.sub, { score: 120 });
});

test('parseFirebaseConfigSnippet parses Firebase Console JS snippet and raw JSON cleanly', () => {
  const jsSnippet = `
    // Your web app's Firebase configuration
    const firebaseConfig = {
      apiKey: "AIzaSyExampleKey123",
      authDomain: "mbsg-sekolah.firebaseapp.com",
      projectId: "mbsg-sekolah",
      storageBucket: "mbsg-sekolah.firebasestorage.app",
      messagingSenderId: "1234567890",
      appId: "1:1234567890:web:abcdef123456"
    };
  `;
  const parsedJs = parseFirebaseConfigSnippet(jsSnippet);
  assert.ok(parsedJs);
  assert.equal(parsedJs.apiKey, 'AIzaSyExampleKey123');
  assert.equal(parsedJs.projectId, 'mbsg-sekolah');
  assert.equal(parsedJs.authDomain, 'mbsg-sekolah.firebaseapp.com');
  assert.equal(parsedJs.storageBucket, 'mbsg-sekolah.firebasestorage.app');
  assert.equal(parsedJs.messagingSenderId, '1234567890');
  assert.equal(parsedJs.appId, '1:1234567890:web:abcdef123456');

  const jsonSnippet = JSON.stringify({
    apiKey: 'AIzaJsonKey',
    projectId: 'mbsg-json',
  });
  const parsedJson = parseFirebaseConfigSnippet(jsonSnippet);
  assert.deepEqual(parsedJson, {
    apiKey: 'AIzaJsonKey',
    projectId: 'mbsg-json',
  });

  assert.equal(parseFirebaseConfigSnippet('not a config'), null);
  assert.equal(parseFirebaseConfigSnippet('{ "apiKey": "only-key" }'), null);
});

test('FIRESTORE_RULES_TEMPLATE protects student listing, deletion, and catalog writes behind Firebase Auth admin', () => {
  assert.match(FIRESTORE_RULES_TEMPLATE, /function isAdmin\(\)/);
  assert.match(FIRESTORE_RULES_TEMPLATE, /request\.auth != null/);
  assert.match(FIRESTORE_RULES_TEMPLATE, /match \/students\/\{studentKey\}/);
  assert.match(FIRESTORE_RULES_TEMPLATE, /allow get: if true;/);
  assert.match(FIRESTORE_RULES_TEMPLATE, /allow list: if isAdmin\(\);/);
  assert.match(FIRESTORE_RULES_TEMPLATE, /allow delete: if isAdmin\(\);/);
  assert.match(FIRESTORE_RULES_TEMPLATE, /match \/platform_apps\/\{appId\}/);
  assert.match(FIRESTORE_RULES_TEMPLATE, /puzzlesCorrect <= request\.resource\.data\.puzzlesAttempted/);
});

test('mapFirebaseAuthError returns clear Indonesian messages for common Firebase Auth codes', () => {
  assert.match(mapFirebaseAuthError('auth/invalid-credential'), /Email atau kata sandi admin salah/i);
  assert.match(mapFirebaseAuthError('auth/too-many-requests'), /Terlalu banyak percobaan/i);
  assert.match(mapFirebaseAuthError('auth/operation-not-allowed'), /Email\/Password belum diaktifkan/i);
  assert.match(mapFirebaseAuthError('auth/network-request-failed'), /Koneksi internet/i);
});
