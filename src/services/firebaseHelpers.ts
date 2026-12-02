// ============================================================
// MBsG — Pure Firebase Preparation Helpers
// DOM- and SDK-free utilities so they can be unit-tested cleanly:
// - stripUndefinedDeep: prevents Firestore `undefined` write errors
// - parseFirebaseConfigSnippet: parses JSON or JS firebaseConfig snippets
// - Shared collection constants & Firestore rules template
// ============================================================

export interface FirebaseConfigInput {
  apiKey: string;
  authDomain?: string;
  projectId: string;
  storageBucket?: string;
  messagingSenderId?: string;
  appId?: string;
}

export const FIREBASE_COLLECTIONS = {
  STUDENTS: 'students',
  TEACHER_APPS: 'platform_apps',
} as const;

/**
 * Recursively removes keys whose value is `undefined` so Firestore `setDoc`
 * never throws "Unsupported field value: undefined".
 */
export function stripUndefinedDeep<T>(value: T): T {
  if (value === null || typeof value !== 'object') {
    return value;
  }
  if (Array.isArray(value)) {
    return value
      .filter((item) => item !== undefined)
      .map((item) => stripUndefinedDeep(item)) as unknown as T;
  }
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
    if (v !== undefined) {
      out[k] = stripUndefinedDeep(v);
    }
  }
  return out as T;
}

/**
 * Parses either a strict JSON object OR a raw JavaScript `const firebaseConfig = { ... };`
 * snippet copied directly from Firebase Console -> Project Settings -> Web App.
 */
export function parseFirebaseConfigSnippet(raw: string): FirebaseConfigInput | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  // 1. Try direct JSON parse first
  try {
    const parsed = JSON.parse(trimmed) as Partial<FirebaseConfigInput>;
    if (parsed && typeof parsed.apiKey === 'string' && typeof parsed.projectId === 'string') {
      return normalizeConfig(parsed);
    }
  } catch {
    // Fall through to JS object literal extraction
  }

  // 2. Extract known keys via safe regex from JS snippet
  const extract = (key: keyof FirebaseConfigInput): string | undefined => {
    const pattern = new RegExp(
      `(?:["']?${key}["']?)\\s*:\\s*["']([^"']+)["']`,
      'i'
    );
    const match = trimmed.match(pattern);
    return match?.[1]?.trim() || undefined;
  };

  const apiKey = extract('apiKey');
  const projectId = extract('projectId');
  if (!apiKey || !projectId) return null;

  return normalizeConfig({
    apiKey,
    projectId,
    authDomain: extract('authDomain'),
    storageBucket: extract('storageBucket'),
    messagingSenderId: extract('messagingSenderId'),
    appId: extract('appId'),
  });
}

function normalizeConfig(input: Partial<FirebaseConfigInput>): FirebaseConfigInput | null {
  const apiKey = (input.apiKey ?? '').trim();
  const projectId = (input.projectId ?? '').trim();
  if (!apiKey || !projectId) return null;

  const out: FirebaseConfigInput = { apiKey, projectId };
  if (input.authDomain?.trim()) out.authDomain = input.authDomain.trim();
  if (input.storageBucket?.trim()) out.storageBucket = input.storageBucket.trim();
  if (input.messagingSenderId?.trim()) out.messagingSenderId = input.messagingSenderId.trim();
  if (input.appId?.trim()) out.appId = input.appId.trim();
  return out;
}

export const FIRESTORE_RULES_TEMPLATE = `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Koleksi akun & progres belajar siswa MBsG
    match /students/{studentKey} {
      allow read: if true;
      allow create, update: if request.resource.data.keys().hasAll([
          'username', 'usernameKey', 'className', 'updatedAt'
        ])
        && request.resource.data.username is string
        && request.resource.data.username.size() >= 1
        && request.resource.data.username.size() <= 80
        && request.resource.data.usernameKey == studentKey
        && request.resource.data.className is string
        && request.resource.data.className.size() <= 40
        && request.resource.data.totalKills is number
        && request.resource.data.totalKills >= 0
        && request.resource.data.puzzlesAttempted is number
        && request.resource.data.puzzlesAttempted >= 0
        && request.resource.data.puzzlesCorrect is number
        && request.resource.data.puzzlesCorrect >= 0
        && request.resource.data.puzzlesCorrect <= request.resource.data.puzzlesAttempted
        && request.resource.data.updatedAt is number;
      allow delete: if true;
    }

    // Koleksi media pembelajaran yang diunggah guru di MBsG
    match /platform_apps/{appId} {
      allow read: if true;
      allow create, update: if request.resource.data.keys().hasAll([
          'id', 'title', 'subject', 'creator', 'learningPurpose'
        ])
        && request.resource.data.id == appId
        && request.resource.data.title is string
        && request.resource.data.title.size() >= 2
        && request.resource.data.title.size() <= 120
        && request.resource.data.subject is string
        && request.resource.data.creator is string;
      allow delete: if true;
    }
  }
}
`;
