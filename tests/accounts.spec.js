import { test, expect } from '@playwright/test';

const PROJECT_ID = 'demo-dna-test';
const APP_ID = 'demo-dna-app';
const API_KEY = 'demo-api-key';
const AUTH_EMULATOR_URL = 'http://127.0.0.1:9099';
const FIRESTORE_EMULATOR_URL = 'http://127.0.0.1:8080';
const FUNCTIONS_EMULATOR_URL = 'http://127.0.0.1:5001';

const CREDENTIALS = {
  athlete: { email: 'athlete@test.com', password: 'AthletePass123!', name: 'Taylor Athlete' },
  scout: { email: 'scout@college.edu', password: 'ScoutPass123!', name: 'Coach Alex Miller' },
  parent: { email: 'parent@test.com', password: 'ParentPass123!', name: 'Pat Parent' },
  admin: { email: 'admin@dnaflagfootball.com', password: 'AdminPass123!', name: 'DNA Admin' },
  disposable: { email: 'disposable@test.com', password: 'DisposePass123!', name: 'Casey Disposable' },
};

// Convert plain JS values into Firestore REST API Value objects
function toFirestoreValue(value) {
  if (value === null || value === undefined) return { nullValue: null };
  if (typeof value === 'boolean') return { booleanValue: value };
  if (typeof value === 'number') {
    return Number.isInteger(value) ? { integerValue: String(value) } : { doubleValue: value };
  }
  if (typeof value === 'string') return { stringValue: value };
  if (Array.isArray(value)) {
    return { arrayValue: { values: value.map(toFirestoreValue) } };
  }
  if (typeof value === 'object') {
    const fields = {};
    for (const [k, v] of Object.entries(value)) {
      if (v !== undefined) fields[k] = toFirestoreValue(v);
    }
    return { mapValue: { fields } };
  }
  return { stringValue: String(value) };
}

function toFirestoreFields(obj) {
  const fields = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) fields[k] = toFirestoreValue(v);
  }
  return { fields };
}

function fromFirestoreValue(val) {
  if (!val || typeof val !== 'object') return null;
  if ('nullValue' in val) return null;
  if ('booleanValue' in val) return val.booleanValue;
  if ('integerValue' in val) return Number(val.integerValue);
  if ('doubleValue' in val) return Number(val.doubleValue);
  if ('stringValue' in val) return val.stringValue;
  if ('arrayValue' in val) return (val.arrayValue.values || []).map(fromFirestoreValue);
  if ('mapValue' in val) {
    const out = {};
    for (const [k, v] of Object.entries(val.mapValue.fields || {})) {
      out[k] = fromFirestoreValue(v);
    }
    return out;
  }
  return null;
}

async function clearEmulators() {
  const authRes = await fetch(
    `${AUTH_EMULATOR_URL}/emulator/v1/projects/${PROJECT_ID}/accounts`,
    { method: 'DELETE' }
  );
  if (!authRes.ok) {
    throw new Error(`Failed to clear Auth Emulator: ${authRes.status} ${await authRes.text()}`);
  }

  const fsRes = await fetch(
    `${FIRESTORE_EMULATOR_URL}/emulator/v1/projects/${PROJECT_ID}/databases/(default)/documents`,
    { method: 'DELETE' }
  );
  if (!fsRes.ok) {
    throw new Error(`Failed to clear Firestore Emulator: ${fsRes.status} ${await fsRes.text()}`);
  }
}

async function createAuthUser({ email, password, name, emailVerified = false }) {
  const res = await fetch(
    `${AUTH_EMULATOR_URL}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=${API_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email,
        password,
        displayName: name,
        returnSecureToken: true,
      }),
    }
  );
  const data = await res.json();
  if (!res.ok) {
    throw new Error(`Failed to seed Auth user ${email}: ${JSON.stringify(data)}`);
  }

  if (emailVerified) {
    const verifyRes = await fetch(
      `${AUTH_EMULATOR_URL}/identitytoolkit.googleapis.com/v1/projects/${PROJECT_ID}/accounts:update`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer owner',
        },
        body: JSON.stringify({
          localId: data.localId,
          emailVerified: true,
        }),
      }
    );
    if (!verifyRes.ok) {
      throw new Error(`Failed to mark ${email} verified: ${verifyRes.status} ${await verifyRes.text()}`);
    }
  }

  return { uid: data.localId, email: data.email };
}

async function setRootFirestoreDoc(docPath, data) {
  const url = `${FIRESTORE_EMULATOR_URL}/v1/projects/${PROJECT_ID}/databases/(default)/documents/${docPath}`;
  const res = await fetch(url, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer owner',
    },
    body: JSON.stringify(toFirestoreFields(data)),
  });
  if (!res.ok) {
    throw new Error(`Failed to seed ${docPath}: ${res.status} ${await res.text()}`);
  }
}

async function setFirestoreDoc(collectionName, docId, data) {
  const url = `${FIRESTORE_EMULATOR_URL}/v1/projects/${PROJECT_ID}/databases/(default)/documents/artifacts/${APP_ID}/public/data/${collectionName}/${docId}`;
  const res = await fetch(url, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer owner',
    },
    body: JSON.stringify(toFirestoreFields(data)),
  });
  if (!res.ok) {
    throw new Error(`Failed to seed ${collectionName}/${docId}: ${res.status} ${await res.text()}`);
  }
}

async function getFirestoreDoc(collectionName, docId) {
  const url = `${FIRESTORE_EMULATOR_URL}/v1/projects/${PROJECT_ID}/databases/(default)/documents/artifacts/${APP_ID}/public/data/${collectionName}/${docId}`;
  const res = await fetch(url, {
    method: 'GET',
    headers: { Authorization: 'Bearer owner' },
  });
  if (res.status === 404) return { exists: false, data: null };
  if (!res.ok) {
    throw new Error(`Failed to read ${collectionName}/${docId}: ${res.status} ${await res.text()}`);
  }
  const raw = await res.json();
  const data = {};
  for (const [k, v] of Object.entries(raw.fields || {})) {
    data[k] = fromFirestoreValue(v);
  }
  return { exists: true, data };
}

async function getOobCodes() {
  const res = await fetch(`${AUTH_EMULATOR_URL}/emulator/v1/projects/${PROJECT_ID}/oobCodes`);
  if (!res.ok) {
    throw new Error(`Failed to fetch OOB codes: ${res.status} ${await res.text()}`);
  }
  const body = await res.json();
  return body.oobCodes || [];
}

async function confirmPasswordReset(oobCode, newPassword) {
  const res = await fetch(
    `${AUTH_EMULATOR_URL}/identitytoolkit.googleapis.com/v1/accounts:resetPassword?key=${API_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ oobCode, newPassword }),
    }
  );
  const body = await res.json();
  if (!res.ok) {
    throw new Error(`Failed to confirm password reset: ${res.status} ${JSON.stringify(body)}`);
  }
  return body;
}

async function signInWithPasswordEmulator({ email, password }) {
  const res = await fetch(
    `${AUTH_EMULATOR_URL}/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${API_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, returnSecureToken: true }),
    }
  );
  const body = await res.json();
  return { ok: res.ok, status: res.status, idToken: body.idToken || null, body };
}

async function invokeCallable(functionName, payload = {}, idToken = null) {
  const headers = { 'Content-Type': 'application/json' };
  if (idToken) {
    headers.Authorization = `Bearer ${idToken}`;
  }
  const res = await fetch(
    `${FUNCTIONS_EMULATOR_URL}/${PROJECT_ID}/us-central1/${functionName}`,
    {
      method: 'POST',
      headers,
      body: JSON.stringify({ data: payload }),
    }
  );
  const body = await res.json();
  return { ok: res.ok, status: res.status, body };
}

async function invokeAdminDeleteUser(payload, idToken = null) {
  return invokeCallable('adminDeleteUser', payload, idToken);
}

async function seedEmulatorState() {
  await clearEmulators();

  const athleteUser = await createAuthUser({ ...CREDENTIALS.athlete, emailVerified: true });
  const scoutUser = await createAuthUser({ ...CREDENTIALS.scout, emailVerified: true });
  const parentUser = await createAuthUser({ ...CREDENTIALS.parent, emailVerified: true });
  const adminUser = await createAuthUser({ ...CREDENTIALS.admin, emailVerified: true });
  const disposableUser = await createAuthUser({ ...CREDENTIALS.disposable, emailVerified: true });

  // Seed admin allowlist doc
  await setFirestoreDoc('admins', adminUser.uid, {
    uid: adminUser.uid,
    email: CREDENTIALS.admin.email,
    role: 'admin',
  });

  // Seed primary athlete linked to athlete@test.com + parent@test.com
  await setFirestoreDoc('players', 'player-athlete-1', {
    name: CREDENTIALS.athlete.name,
    primaryPos: 'QB',
    secondaryPos: 'WR',
    gradYear: 2028,
    city: 'Succasunna',
    state: 'NJ',
    gpa: '3.90',
    dnaScore: 8.6,
    height: `5'6"`,
    weight: 128,
    hudlLink: 'https://www.hudl.com/video/3/99999/testclip',
    metrics: {
      sprint: '4.92s',
      shuttle: '4.35s',
      lDrill: '7.10s',
      mph: '18.2 mph',
      broad: `8'2"`,
      catching: '92%',
      throwing: '90%',
      flag: '88%',
    },
    speedVerifications: {
      sprint: 'laser',
      shuttle: 'laser',
      lDrill: 'laser',
      mph: 'laser',
    },
    combineHistory: [
      {
        location: 'Horseshoe Lake Turf, NJ',
        date: '2026-10-01',
        dnaScore: 8.6,
        metrics: {
          sprint: '4.92s',
          shuttle: '4.35s',
          lDrill: '7.10s',
          mph: '18.2 mph',
          broad: `8'2"`,
          catching: '92%',
          throwing: '90%',
          flag: '88%',
        },
        speedVerifications: {
          sprint: 'laser',
          shuttle: 'laser',
          lDrill: 'laser',
          mph: 'laser',
        },
      },
    ],
    athleteUid: athleteUser.uid,
    athleteEmail: CREDENTIALS.athlete.email,
    guardianUid: parentUser.uid,
    guardianEmail: CREDENTIALS.parent.email,
    guardianName: CREDENTIALS.parent.name,
    accessCode: 'DNA123',
    isHidden: false,
    views: 15,
    recentViews: [
      {
        coach: CREDENTIALS.scout.name,
        school: 'Keiser University',
        time: Date.now() - 3600000,
      },
    ],
    createdAt: Date.now() - 86400000,
  });

  // Seed disposable athlete for Profile Deletion vs Account Deletion test
  await setFirestoreDoc('players', 'player-disposable', {
    name: CREDENTIALS.disposable.name,
    primaryPos: 'WR',
    gradYear: 2029,
    city: 'Dover',
    state: 'NJ',
    gpa: '3.70',
    dnaScore: 8.1,
    metrics: {
      sprint: '5.05s',
      shuttle: '4.45s',
      catching: '89%',
    },
    speedVerifications: {
      sprint: 'laser',
      shuttle: 'stopwatch',
    },
    athleteUid: disposableUser.uid,
    athleteEmail: CREDENTIALS.disposable.email,
    accessCode: 'DEL999',
    isHidden: false,
    views: 2,
    createdAt: Date.now() - 86400000,
  });

  // Seed family link registries
  await setFirestoreDoc('athletes', athleteUser.uid, {
    uid: athleteUser.uid,
    email: CREDENTIALS.athlete.email,
    role: 'athlete',
    linkedAthleteId: 'player-athlete-1',
  });
  await setFirestoreDoc('athletes', disposableUser.uid, {
    uid: disposableUser.uid,
    email: CREDENTIALS.disposable.email,
    role: 'athlete',
    linkedAthleteId: 'player-disposable',
  });
  await setFirestoreDoc('parents', parentUser.uid, {
    uid: parentUser.uid,
    email: CREDENTIALS.parent.email,
    role: 'parent',
    linkedAthleteId: 'player-athlete-1',
  });

  // Seed approved .edu scout
  await setFirestoreDoc('recruiters', scoutUser.uid, {
    name: CREDENTIALS.scout.name,
    school: 'Keiser University',
    collegeId: 'college-keiser',
    email: CREDENTIALS.scout.email,
    role: 'recruiter',
    approved: true,
    board: {
      priority: ['player-athlete-1'],
      interested: [],
      pass: [],
    },
    notes: {},
    createdAt: Date.now() - 86400000,
  });

  // Seed college directory entry matching scout's school
  await setFirestoreDoc('colleges', 'college-keiser', {
    name: 'Keiser University',
    state: 'FL',
    division: 'NAIA',
    conference: 'Sun Conference',
    coach: CREDENTIALS.scout.name,
    email: CREDENTIALS.scout.email,
    activelyRecruiting: false,
    recruitingNeeds: [],
    recruitingNote: '',
  });

  // Seed compliance inbox thread + pending message for parent moderation queue
  const threadId = `${scoutUser.uid}_player-athlete-1`;
  await setFirestoreDoc('threads', threadId, {
    threadId,
    scoutId: scoutUser.uid,
    athleteId: 'player-athlete-1',
    athleteUid: athleteUser.uid,
    athleteEmail: CREDENTIALS.athlete.email,
    guardianUid: parentUser.uid,
    guardianEmail: CREDENTIALS.parent.email,
    scoutName: CREDENTIALS.scout.name,
    scoutSchool: 'Keiser University',
    athleteName: CREDENTIALS.athlete.name,
    lastUpdate: Date.now() - 10000,
    lastMessagePreview: 'We loved your clinic film and would love to invite you to camp.',
  });

  await setFirestoreDoc('messages', 'msg-pending-1', {
    threadId,
    athleteId: 'player-athlete-1',
    scoutId: scoutUser.uid,
    athleteName: CREDENTIALS.athlete.name,
    guardianEmail: CREDENTIALS.parent.email,
    athleteEmail: CREDENTIALS.athlete.email,
    senderName: CREDENTIALS.scout.name,
    senderSchool: 'Keiser University',
    senderId: scoutUser.uid,
    senderRole: 'scout',
    content: 'We loved your clinic film and would love to invite you to our summer prospect day.',
    status: 'pending',
    timestamp: Date.now() - 10000,
    readAt: null,
  });

  // Seed news item so AppContext reaches LIVE SYNC
  await setFirestoreDoc('news', 'news-seed-1', {
    title: 'DNA Flag Ratings Local Test Clinic Results Posted',
    category: 'GLOBAL',
    timestamp: Date.now() - 3600000,
  });

  return { athleteUser, scoutUser, parentUser, adminUser, disposableUser };
}

async function dismissTutorialIfOpen(page) {
  const skipBtn = page.getByRole('button', { name: /Skip Tour/i });
  try {
    await skipBtn.waitFor({ state: 'visible', timeout: 2500 });
    await skipBtn.click();
    await expect(skipBtn).toBeHidden({ timeout: 3000 });
  } catch {
    // Tutorial modal was not shown or already dismissed
  }
}

async function openLoginModal(page, roleMenuLabel) {
  await page.getByRole('button', { name: 'Open navigation menu' }).click();
  await page.getByRole('button', { name: roleMenuLabel }).click();
  await expect(page.getByRole('button', { name: /Authenticate & Enter/i })).toBeVisible();
}

async function loginViaModal(page, { roleMenuLabel, email, password }) {
  await openLoginModal(page, roleMenuLabel);
  await page.locator('input[placeholder="Enter email"]').fill(email);
  await page.locator('input[placeholder="Enter password"]').fill(password);
  await page.getByRole('button', { name: /Authenticate & Enter/i }).click();
}

async function logoutViaNavbar(page) {
  await page.getByRole('button', { name: 'Open navigation menu' }).click();
  await page.getByRole('button', { name: /Sign Out/i }).click();
  await expect(page).toHaveURL(/\/$/);
}

test.describe('DNA Flag Ratings — Isolated Emulator Account Flows', () => {
  let seeded;

  test.beforeEach(async () => {
    seeded = await seedEmulatorState();
  });

  test('Athlete logs in, sees unlocked metrics & dashboard tabs, and cannot access AdminPanel', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await expect(page.getByText(CREDENTIALS.athlete.name).first()).toBeVisible({ timeout: 15000 });

    await loginViaModal(page, {
      roleMenuLabel: 'Athlete Login',
      email: CREDENTIALS.athlete.email,
      password: CREDENTIALS.athlete.password,
    });

    await expect(page).toHaveURL(/\/athlete$/);
    await dismissTutorialIfOpen(page);

    await expect(page.getByRole('heading', { name: /Athlete Locker Room/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /My Profile/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /My Inbox/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Profile Analytics/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Matches & Directory/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Recruiting Roadmap/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Graphic Studio/i })).toBeVisible();

    // Verified metrics are unlocked (not gated/blurred)
    await expect(page.getByText('4.92s').first()).toBeVisible({ timeout: 10000 });
    await expect(page.getByText(/Verified Metrics & Contact Locked/i)).toHaveCount(0);

    // Non-admin role cannot access AdminPanel
    await page.goto('/admin', { waitUntil: 'domcontentloaded' });
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole('button', { name: /Athlete Entry/i })).toHaveCount(0);
  });

  test('Scout enforces .edu signup, logs in, writes private notes, claims school team needs, and cannot access AdminPanel', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await expect(page.getByText(CREDENTIALS.athlete.name).first()).toBeVisible({ timeout: 15000 });

    // 1. Verify .edu enforcement on Scout Signup in LoginModal
    await openLoginModal(page, 'College Scout Login');
    await page.getByRole('button', { name: /Don't have an account\? Create one\./i }).click();
    await page.locator('input[placeholder="Enter email"]').fill('nonedu.coach@gmail.com');
    await page.locator('input[placeholder="Enter password"]').fill('TestPass123!');
    await page.locator('input[placeholder="Coach Jane Doe"]').fill('Fake Coach');
    const collegeSelect = page.locator('select').first();
    await collegeSelect.selectOption({ index: 1 });
    await page.getByRole('button', { name: /Create Account/i }).click();

    await expect(
      page.getByText(/Access denied\. Scout accounts require a valid \.edu university email address\./i)
    ).toBeVisible();

    // 2. Switch back to Scout Sign In and log in with approved .edu scout
    await page.getByRole('button', { name: /Already registered\? Sign In\./i }).click();
    await page.locator('input[placeholder="Enter email"]').fill(CREDENTIALS.scout.email);
    await page.locator('input[placeholder="Enter password"]').fill(CREDENTIALS.scout.password);
    await page.getByRole('button', { name: /Authenticate & Enter/i }).click();

    await expect(page).toHaveURL(/\/scout$/);
    await dismissTutorialIfOpen(page);

    await expect(page.getByText(/Scout Portal: Keiser University/i)).toBeVisible();
    await expect(page.locator('[data-tour="scout-search"]')).toBeVisible();
    await expect(page.locator('[data-tour="scout-messages"]')).toBeVisible();
    await expect(page.locator('[data-tour="scout-board"]')).toBeVisible();
    await expect(page.locator('[data-tour="scout-interested"]')).toBeVisible();
    await expect(page.locator('[data-tour="scout-compare"]')).toBeVisible();

    // 3. Write a private note on seeded athlete in Board tab
    await page.locator('[data-tour="scout-board"]').click();
    await expect(page.getByText(CREDENTIALS.athlete.name).first()).toBeVisible();
    await page.getByRole('button', { name: /\+ Note|Edit Note/i }).first().click();

    const privateNoteText = 'Elite arm talent and 4.92 laser speed — invite to July camp.';
    await page.locator('textarea').fill(privateNoteText);
    await page.getByRole('button', { name: /Save Note/i }).click();
    await expect(page.locator('textarea')).toBeHidden({ timeout: 10000 });
    await expect(page.locator('p', { hasText: privateNoteText })).toBeVisible({ timeout: 10000 });

    // Confirm private note persisted in Firestore Emulator
    const scoutDoc = await getFirestoreDoc('recruiters', seeded.scoutUser.uid);
    expect(scoutDoc.exists).toBe(true);
    expect(scoutDoc.data?.notes?.['player-athlete-1']).toBe(privateNoteText);

    // 4. Claim & Set Team Needs on Keiser University
    await page.locator('[data-tour="scout-needs"]').click();
    await expect(page.getByText(/Keiser University — Team Needs/i)).toBeVisible();

    // Toggle Actively Recruiting ON
    const toggleRow = page.locator('div', { hasText: /Actively Recruiting Badge/i }).filter({ has: page.locator('button') }).last();
    await toggleRow.locator('button').click();

    // Add 2027 QB need and save
    await page.getByRole('button', { name: /\+ Add/i }).click();
    await page.locator('input[placeholder*="Hosting Fall Prospect Camp"]').fill('Actively scouting 2027-2028 QBs.');
    await page.getByRole('button', { name: /Save & Publish/i }).click();

    await expect(page.getByText(/Keiser University — Team Needs/i)).toBeHidden({ timeout: 10000 });
    await expect(page.locator('[data-tour="scout-needs"]')).toContainText(/Actively Recruiting/i, { timeout: 10000 });

    const collegeDoc = await getFirestoreDoc('colleges', 'college-keiser');
    expect(collegeDoc.data?.activelyRecruiting).toBe(true);
    expect(collegeDoc.data?.claimedBy).toBe(seeded.scoutUser.uid);
    expect(collegeDoc.data?.recruitingNeeds).toContain('2027 QB');

    // 5. Non-admin role cannot access AdminPanel
    await page.goto('/admin', { waitUntil: 'domcontentloaded' });
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole('button', { name: /Athlete Entry/i })).toHaveCount(0);
  });

  test('Parent logs in, sees family moderation inbox & unlocked directory, and cannot access AdminPanel', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await expect(page.getByText(CREDENTIALS.athlete.name).first()).toBeVisible({ timeout: 15000 });

    await loginViaModal(page, {
      roleMenuLabel: 'Parent Login',
      email: CREDENTIALS.parent.email,
      password: CREDENTIALS.parent.password,
    });

    await expect(page).toHaveURL(/\/parent$/);
    await dismissTutorialIfOpen(page);

    await expect(page.getByRole('heading', { name: /Family Inbox/i })).toBeVisible();
    await expect(page.getByText(/Recruiting Radar/i)).toBeVisible();
    await expect(page.getByText(/Action Required: Inbound Scout Messages/i)).toBeVisible();
    await expect(page.getByText(/loved your clinic film/i)).toBeVisible({ timeout: 10000 });

    // Parent can view unlocked College Directory
    await page.goto('/colleges', { waitUntil: 'domcontentloaded' });
    await expect(page.getByText('Keiser University').first()).toBeVisible({ timeout: 10000 });
    await expect(page.getByRole('button', { name: /Preview Public Blur/i })).toBeVisible();

    // Non-admin role cannot access AdminPanel
    await page.goto('/admin', { waitUntil: 'domcontentloaded' });
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole('button', { name: /Athlete Entry/i })).toHaveCount(0);
  });

  test('Admin logs in and has full AdminPanel portal access', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await expect(page.getByText(CREDENTIALS.athlete.name).first()).toBeVisible({ timeout: 15000 });

    await loginViaModal(page, {
      roleMenuLabel: 'Coach / Admin Login',
      email: CREDENTIALS.admin.email,
      password: CREDENTIALS.admin.password,
    });

    await expect(page).toHaveURL(/\/admin$/);
    await expect(page.getByRole('button', { name: /Athlete Entry/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Post News/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Manage Scouts/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Manage Colleges/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Camps & Clinics/i })).toBeVisible();
    await expect(page.locator('span', { hasText: CREDENTIALS.athlete.name }).first()).toBeVisible();
    await expect(page.locator('span', { hasText: CREDENTIALS.disposable.name }).first()).toBeVisible();
  });

  test('Profile & Auth Deletion: AdminPanel invokes adminDeleteUser to delete Firestore doc and Firebase Auth login', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await expect(page.getByText(CREDENTIALS.disposable.name).first()).toBeVisible({ timeout: 15000 });

    await loginViaModal(page, {
      roleMenuLabel: 'Coach / Admin Login',
      email: CREDENTIALS.admin.email,
      password: CREDENTIALS.admin.password,
    });
    await expect(page).toHaveURL(/\/admin$/);

    // Select Casey Disposable from the existing athlete dropdown
    const playerSelect = page.locator('select').first();
    await playerSelect.selectOption('player-disposable');

    // Accept the confirmation dialog and click Delete
    page.once('dialog', (dialog) => dialog.accept());
    await page.getByRole('button', { name: /^Delete$/i }).click();

    // 1. Assert athlete disappears from UI immediately
    await expect(page.getByText(CREDENTIALS.disposable.name)).toHaveCount(0, { timeout: 10000 });

    // Assert athlete stays gone after full page reload
    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(page).toHaveURL(/\/admin$/);
    await expect(page.locator('span', { hasText: CREDENTIALS.athlete.name }).first()).toBeVisible({ timeout: 10000 });
    await expect(page.getByText(CREDENTIALS.disposable.name)).toHaveCount(0);

    // Confirm Firestore Emulator player document was deleted
    const deletedDoc = await getFirestoreDoc('players', 'player-disposable');
    expect(deletedDoc.exists).toBe(false);

    // 2. Log out of Admin and verify re-login via LoginModal MUST FAIL (no orphan Auth record)
    await logoutViaNavbar(page);
    await loginViaModal(page, {
      roleMenuLabel: 'Athlete Login',
      email: CREDENTIALS.disposable.email,
      password: CREDENTIALS.disposable.password,
    });

    await expect(page.locator('.bg-rose-50')).toBeVisible({ timeout: 10000 });
    await expect(page).toHaveURL(/\/$/);

    // Confirm directly against Auth Emulator REST API that Auth account no longer exists
    const authSignIn = await signInWithPasswordEmulator(CREDENTIALS.disposable);
    expect(authSignIn.ok).toBe(false);
  });

  test('Permission Guard & Self-Delete Guard: adminDeleteUser rejects non-admins with permission-denied and blocks admin self-deletion', async () => {
    const deletePayload = {
      targetUid: seeded.disposableUser.uid,
      playerId: 'player-disposable',
      appId: APP_ID,
    };

    // Unauthenticated call MUST be rejected with unauthenticated
    const unauthRes = await invokeAdminDeleteUser(deletePayload, null);
    expect(unauthRes.ok).toBe(false);
    expect(unauthRes.body?.error?.status).toBe('UNAUTHENTICATED');

    // Athlete, Scout, and Parent callers MUST all be rejected with permission-denied
    for (const roleKey of ['athlete', 'scout', 'parent']) {
      const signIn = await signInWithPasswordEmulator(CREDENTIALS[roleKey]);
      expect(signIn.ok, `Expected ${roleKey} emulator sign-in to succeed`).toBe(true);

      const res = await invokeAdminDeleteUser(deletePayload, signIn.idToken);
      expect(res.ok, `Expected adminDeleteUser to reject ${roleKey}`).toBe(false);
      expect(res.body?.error?.status).toBe('PERMISSION_DENIED');
      expect(res.body?.error?.message).toBe('Admin access required.');
    }

    // Confirm target player document was NOT deleted by any non-admin attempt
    const stillExists = await getFirestoreDoc('players', 'player-disposable');
    expect(stillExists.exists).toBe(true);

    // Confirm Self-Delete Guard blocks an Admin from deleting their own UID
    const adminSignIn = await signInWithPasswordEmulator(CREDENTIALS.admin);
    expect(adminSignIn.ok).toBe(true);
    const selfDeleteRes = await invokeAdminDeleteUser(
      { targetUid: seeded.adminUser.uid, appId: APP_ID },
      adminSignIn.idToken
    );
    expect(selfDeleteRes.ok).toBe(false);
    expect(selfDeleteRes.body?.error?.status).toBe('FAILED_PRECONDITION');
  });

  test('Auth Bypass Regression: unverified fakeadmin@dnaflagfootball.com is rejected by adminDeleteUser and Firestore rules', async () => {
    const fakeAdminCreds = {
      email: 'fakeadmin@dnaflagfootball.com',
      password: 'FakeAdminPass123!',
      name: 'Fake Admin',
      emailVerified: false,
    };

    // Sign up unverified attacker with @dnaflagfootball.com email (NOT in admins/ and NO admin claim)
    await createAuthUser(fakeAdminCreds);
    const fakeSignIn = await signInWithPasswordEmulator(fakeAdminCreds);
    expect(fakeSignIn.ok).toBe(true);
    expect(fakeSignIn.idToken).toBeTruthy();

    // 1. adminDeleteUser callable MUST reject with PERMISSION_DENIED
    const deleteRes = await invokeAdminDeleteUser(
      {
        targetUid: seeded.disposableUser.uid,
        playerId: 'player-disposable',
        appId: APP_ID,
      },
      fakeSignIn.idToken
    );
    expect(deleteRes.ok).toBe(false);
    expect(deleteRes.body?.error?.status).toBe('PERMISSION_DENIED');
    expect(deleteRes.body?.error?.message).toBe('Admin access required.');

    // 2. Firestore rules MUST reject writes to players, news, and camps
    const baseDocUrl = `${FIRESTORE_EMULATOR_URL}/v1/projects/${PROJECT_ID}/databases/(default)/documents/artifacts/${APP_ID}/public/data`;
    const authHeaders = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${fakeSignIn.idToken}`,
    };

    const playerWrite = await fetch(`${baseDocUrl}/players/player-fake-admin`, {
      method: 'PATCH',
      headers: authHeaders,
      body: JSON.stringify(toFirestoreFields({ name: 'Injected Player', primaryPos: 'QB', gradYear: 2028 })),
    });
    expect(playerWrite.status).toBe(403);

    const newsWrite = await fetch(`${baseDocUrl}/news/news-fake-admin`, {
      method: 'PATCH',
      headers: authHeaders,
      body: JSON.stringify(toFirestoreFields({ title: 'Injected News', category: 'GLOBAL', timestamp: Date.now() })),
    });
    expect(newsWrite.status).toBe(403);

    const campWrite = await fetch(`${baseDocUrl}/camps/camp-fake-admin`, {
      method: 'PATCH',
      headers: authHeaders,
      body: JSON.stringify(toFirestoreFields({ title: 'Injected Camp', host: 'Fake', date: '2027-08-01' })),
    });
    expect(campWrite.status).toBe(403);

    // 3. Unverified email spoof (different UID matching a player's athleteEmail) CANNOT update or delete that profile
    const spoofEmail = 'unverified.victim@test.com';
    await setFirestoreDoc('players', 'player-unverified-victim', {
      name: 'Victim Athlete',
      primaryPos: 'DB',
      gradYear: 2028,
      gpa: '3.9',
      athleteUid: 'uid-legit-victim-owner',
      athleteEmail: spoofEmail,
      isHidden: false,
    });

    const spoofCreds = {
      email: spoofEmail,
      password: 'SpoofPass123!',
      name: 'Spoof Attacker',
      emailVerified: false,
    };
    await createAuthUser(spoofCreds);
    const spoofSignIn = await signInWithPasswordEmulator(spoofCreds);
    expect(spoofSignIn.ok).toBe(true);

    const spoofUpdate = await fetch(
      `${baseDocUrl}/players/player-unverified-victim?updateMask.fieldPaths=gpa`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${spoofSignIn.idToken}`,
        },
        body: JSON.stringify(toFirestoreFields({ gpa: '1.0' })),
      }
    );
    expect(spoofUpdate.status).toBe(403);

    const spoofDelete = await fetch(`${baseDocUrl}/players/player-unverified-victim`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${spoofSignIn.idToken}` },
    });
    expect(spoofDelete.status).toBe(403);
  });

  test('Pass 1 Functions Hardening: unauthenticated, non-admin, oversized batch, path-traversal, and SSRF calls are rejected', async () => {
    // 1. Unauthenticated calls to all 7 Pass 1 functions MUST fail with UNAUTHENTICATED
    const unauthChecks = [
      ['fetchImageAsDataUrl', { url: 'https://firebasestorage.googleapis.com/v0/b/test/o/a.jpg' }],
      ['importExternalProfile', { url: 'https://www.hudl.com/video/3/12345/abc' }],
      ['importSeasonStats', { url: 'https://www.hudl.com/profile/12345', seasonYear: '2026' }],
      ['enrichMissingColleges', { appId: APP_ID, batchSize: 1 }],
      ['triggerCampScan', { appId: APP_ID }],
      ['batchFindCollegeDomains', { appId: APP_ID, schools: [{ id: 'c1', name: 'Keiser University' }] }],
      ['triggerCollegeScan', { appId: APP_ID }],
    ];
    for (const [fnName, payload] of unauthChecks) {
      const res = await invokeCallable(fnName, payload, null);
      expect(res.ok, `Expected unauthenticated ${fnName} to fail`).toBe(false);
      expect(res.body?.error?.status, `Expected ${fnName} to return UNAUTHENTICATED`).toBe('UNAUTHENTICATED');
    }

    // 2. Non-admin authenticated users (athlete@test.com + fakeadmin@dnaflagfootball.com) MUST fail with PERMISSION_DENIED on admin functions
    const athleteSignIn = await signInWithPasswordEmulator(CREDENTIALS.athlete);
    expect(athleteSignIn.ok).toBe(true);

    const fakeAdminCreds = {
      email: 'fakeadmin@dnaflagfootball.com',
      password: 'FakeAdminPass123!',
      name: 'Fake Admin',
      emailVerified: false,
    };
    await createAuthUser(fakeAdminCreds);
    const fakeAdminSignIn = await signInWithPasswordEmulator(fakeAdminCreds);
    expect(fakeAdminSignIn.ok).toBe(true);

    const adminChecks = [
      ['enrichMissingColleges', { appId: APP_ID, batchSize: 1 }],
      ['triggerCampScan', { appId: APP_ID }],
      ['batchFindCollegeDomains', { appId: APP_ID, schools: [{ id: 'c1', name: 'Keiser University' }] }],
      ['triggerCollegeScan', { appId: APP_ID }],
    ];
    for (const token of [athleteSignIn.idToken, fakeAdminSignIn.idToken]) {
      for (const [fnName, payload] of adminChecks) {
        const res = await invokeCallable(fnName, payload, token);
        expect(res.ok, `Expected non-admin ${fnName} to fail`).toBe(false);
        expect(res.body?.error?.status, `Expected non-admin ${fnName} -> PERMISSION_DENIED`).toBe('PERMISSION_DENIED');
      }
    }

    // 3. Allowlisted Admin calling batchFindCollegeDomains with 51 schools or unsafe appId MUST fail with INVALID_ARGUMENT
    const adminSignIn = await signInWithPasswordEmulator(CREDENTIALS.admin);
    expect(adminSignIn.ok).toBe(true);

    const fiftyOneSchools = Array.from({ length: 51 }, (_, i) => ({
      id: `college-${i}`,
      name: `Test University ${i}`,
    }));
    const overLimitRes = await invokeCallable(
      'batchFindCollegeDomains',
      { appId: APP_ID, schools: fiftyOneSchools },
      adminSignIn.idToken
    );
    expect(overLimitRes.ok).toBe(false);
    expect(overLimitRes.body?.error?.status).toBe('INVALID_ARGUMENT');

    const badAppIdRes = await invokeCallable(
      'batchFindCollegeDomains',
      { appId: 'demo/evil', schools: [{ id: 'c1', name: 'Keiser University' }] },
      adminSignIn.idToken
    );
    expect(badAppIdRes.ok).toBe(false);
    expect(badAppIdRes.body?.error?.status).toBe('INVALID_ARGUMENT');

    // 4. Authenticated user calling SSRF-hardened URL functions with metadata/evil URLs MUST fail with INVALID_ARGUMENT
    const ssrfUrls = [
      'http://169.254.169.254/?hudl.com',
      'https://evil.com/hudl.com',
    ];
    for (const url of ssrfUrls) {
      for (const [fnName, payload] of [
        ['fetchImageAsDataUrl', { url }],
        ['importExternalProfile', { url }],
        ['importSeasonStats', { url, seasonYear: '2026', appId: APP_ID, playerId: 'player-athlete-1' }],
      ]) {
        const res = await invokeCallable(fnName, payload, athleteSignIn.idToken);
        expect(res.ok, `Expected ${fnName}(${url}) to fail`).toBe(false);
        expect(res.body?.error?.status, `Expected ${fnName}(${url}) -> INVALID_ARGUMENT`).toBe('INVALID_ARGUMENT');
      }
    }

    // 5. importSeasonStats mandatory ownership/admin checks and per-UID hourly rate limit
    const validStatsUrl = 'https://www.hudl.com/profile/12345';

    // 5a. Missing playerId or appId -> INVALID_ARGUMENT
    const missingPlayerRes = await invokeCallable(
      'importSeasonStats',
      { url: validStatsUrl, seasonYear: '2026', appId: APP_ID },
      athleteSignIn.idToken
    );
    expect(missingPlayerRes.ok).toBe(false);
    expect(missingPlayerRes.body?.error?.status).toBe('INVALID_ARGUMENT');

    const missingAppRes = await invokeCallable(
      'importSeasonStats',
      { url: validStatsUrl, seasonYear: '2026', playerId: 'player-athlete-1' },
      athleteSignIn.idToken
    );
    expect(missingAppRes.ok).toBe(false);
    expect(missingAppRes.body?.error?.status).toBe('INVALID_ARGUMENT');

    // 5b. Authenticated non-owner (scout and different athlete) -> PERMISSION_DENIED
    const scoutSignIn = await signInWithPasswordEmulator(CREDENTIALS.scout);
    expect(scoutSignIn.ok).toBe(true);
    const scoutStatsRes = await invokeCallable(
      'importSeasonStats',
      { url: validStatsUrl, seasonYear: '2026', appId: APP_ID, playerId: 'player-athlete-1' },
      scoutSignIn.idToken
    );
    expect(scoutStatsRes.ok).toBe(false);
    expect(scoutStatsRes.body?.error?.status).toBe('PERMISSION_DENIED');

    const otherAthleteSignIn = await signInWithPasswordEmulator(CREDENTIALS.disposable);
    expect(otherAthleteSignIn.ok).toBe(true);
    const otherAthleteStatsRes = await invokeCallable(
      'importSeasonStats',
      { url: validStatsUrl, seasonYear: '2026', appId: APP_ID, playerId: 'player-athlete-1' },
      otherAthleteSignIn.idToken
    );
    expect(otherAthleteStatsRes.ok).toBe(false);
    expect(otherAthleteStatsRes.body?.error?.status).toBe('PERMISSION_DENIED');

    // 5c. Unverified email matching athleteEmail (different UID) -> PERMISSION_DENIED
    const unverifiedEmail = 'stats.victim@test.com';
    await setFirestoreDoc('players', 'player-stats-victim', {
      name: 'Stats Victim',
      primaryPos: 'QB',
      gradYear: 2028,
      athleteUid: 'uid-real-stats-owner',
      athleteEmail: unverifiedEmail,
      isHidden: false,
    });
    const unverifiedCreds = {
      email: unverifiedEmail,
      password: 'UnverifiedPass123!',
      name: 'Unverified Spoof',
      emailVerified: false,
    };
    await createAuthUser(unverifiedCreds);
    const unverifiedSignIn = await signInWithPasswordEmulator(unverifiedCreds);
    expect(unverifiedSignIn.ok).toBe(true);
    const unverifiedStatsRes = await invokeCallable(
      'importSeasonStats',
      { url: validStatsUrl, seasonYear: '2026', appId: APP_ID, playerId: 'player-stats-victim' },
      unverifiedSignIn.idToken
    );
    expect(unverifiedStatsRes.ok).toBe(false);
    expect(unverifiedStatsRes.body?.error?.status).toBe('PERMISSION_DENIED');

    // 5d. Exceeding 10 calls/hour -> RESOURCE_EXHAUSTED (seeded deterministically without calling live Gemini)
    const now = Date.now();
    await setRootFirestoreDoc(`_rateLimits/importSeasonStats_${seeded.athleteUser.uid}`, {
      uid: seeded.athleteUser.uid,
      timestamps: Array.from({ length: 10 }, (_, idx) => now - idx * 1000),
      updatedAt: now,
    });
    const rateLimitedRes = await invokeCallable(
      'importSeasonStats',
      { url: validStatsUrl, seasonYear: '2026', appId: APP_ID, playerId: 'player-athlete-1' },
      athleteSignIn.idToken
    );
    expect(rateLimitedRes.ok).toBe(false);
    expect(rateLimitedRes.body?.error?.status).toBe('RESOURCE_EXHAUSTED');

    // 5e. adminDeleteUser rejects falsy non-strings like 0 or false with INVALID_ARGUMENT
    const falsyPlayerIdRes = await invokeCallable(
      'adminDeleteUser',
      { appId: APP_ID, playerId: 0 },
      adminSignIn.idToken
    );
    expect(falsyPlayerIdRes.ok).toBe(false);
    expect(falsyPlayerIdRes.body?.error?.status).toBe('INVALID_ARGUMENT');

    const falsyTargetUidRes = await invokeCallable(
      'adminDeleteUser',
      { appId: APP_ID, targetUid: false },
      adminSignIn.idToken
    );
    expect(falsyTargetUidRes.ok).toBe(false);
    expect(falsyTargetUidRes.body?.error?.status).toBe('INVALID_ARGUMENT');
  });

  test('Pass 2 Functions Hardening: linkFamilyAccount, sendMessage, moderateMessage, and markMessageRead enforce auth, ownership, moderation, validation, and rate limits', async () => {
    const athleteSignIn = await signInWithPasswordEmulator(CREDENTIALS.athlete);
    const scoutSignIn = await signInWithPasswordEmulator(CREDENTIALS.scout);
    const parentSignIn = await signInWithPasswordEmulator(CREDENTIALS.parent);
    const adminSignIn = await signInWithPasswordEmulator(CREDENTIALS.admin);
    const outsiderSignIn = await signInWithPasswordEmulator(CREDENTIALS.disposable);
    expect(athleteSignIn.ok).toBe(true);
    expect(scoutSignIn.ok).toBe(true);
    expect(parentSignIn.ok).toBe(true);
    expect(adminSignIn.ok).toBe(true);
    expect(outsiderSignIn.ok).toBe(true);

    // 1. Unauthenticated calls to all 4 Pass 2 functions MUST fail with UNAUTHENTICATED
    const unauthCases = [
      ['linkFamilyAccount', { appId: APP_ID, athleteId: 'player-athlete-1', accessCode: 'A1B2C3', role: 'athlete' }],
      ['sendMessage', { appId: APP_ID, athleteId: 'player-athlete-1', scoutId: seeded.scoutUser.uid, content: 'Hello' }],
      ['moderateMessage', { appId: APP_ID, messageId: 'msg-1', action: 'approved' }],
      ['markMessageRead', { appId: APP_ID, messageId: 'msg-1' }],
    ];
    for (const [fnName, payload] of unauthCases) {
      const res = await invokeCallable(fnName, payload, null);
      expect(res.ok, `Expected unauthenticated ${fnName} to fail`).toBe(false);
      expect(res.body?.error?.status, `Expected ${fnName} -> UNAUTHENTICATED`).toBe('UNAUTHENTICATED');
    }

    // 2. Path-traversal appId / ID inputs MUST fail with INVALID_ARGUMENT
    const traversalCases = [
      ['linkFamilyAccount', { appId: 'demo/evil', athleteId: 'player-athlete-1', accessCode: 'A1B2C3', role: 'athlete' }],
      ['linkFamilyAccount', { appId: APP_ID, athleteId: '../players', accessCode: 'A1B2C3', role: 'athlete' }],
      ['sendMessage', { appId: 'demo/evil', athleteId: 'player-athlete-1', scoutId: seeded.scoutUser.uid, content: 'Hello' }],
      ['sendMessage', { appId: APP_ID, athleteId: '../x', scoutId: seeded.scoutUser.uid, content: 'Hello' }],
      ['moderateMessage', { appId: '../x', messageId: 'msg-1', action: 'approved' }],
      ['moderateMessage', { appId: APP_ID, messageId: 'msg/evil', action: 'approved' }],
      ['markMessageRead', { appId: 'demo/evil', messageId: 'msg-1' }],
      ['markMessageRead', { appId: APP_ID, messageId: '../x' }],
    ];
    for (const [fnName, payload] of traversalCases) {
      const res = await invokeCallable(fnName, payload, parentSignIn.idToken);
      expect(res.ok, `Expected path-traversal ${fnName} to fail`).toBe(false);
      expect(res.body?.error?.status, `Expected ${fnName} traversal -> INVALID_ARGUMENT`).toBe('INVALID_ARGUMENT');
    }

    // 3. linkFamilyAccount: unverified email rejected, already-linked UID hijack rejected, verified email links cleanly, rate limit enforced
    const linkTargetEmail = 'newfamily.athlete@test.com';
    await setFirestoreDoc('players', 'player-link-target', {
      name: 'Morgan Linkable',
      primaryPos: 'WR',
      gradYear: 2028,
      accessCode: 'LINK99',
      athleteEmail: linkTargetEmail,
      guardianEmail: CREDENTIALS.parent.email,
      isHidden: false,
    });

    // 3a. Unverified email matching athleteEmail -> rejected (FAILED_PRECONDITION)
    const unverifiedLinkCreds = {
      email: 'unverified.link@test.com',
      password: 'LinkPass123!',
      name: 'Unverified Linker',
      emailVerified: false,
    };
    await createAuthUser(unverifiedLinkCreds);
    const unverifiedLinkSignIn = await signInWithPasswordEmulator(unverifiedLinkCreds);
    expect(unverifiedLinkSignIn.ok).toBe(true);

    const unverifiedLinkRes = await invokeCallable(
      'linkFamilyAccount',
      {
        appId: APP_ID,
        athleteId: 'player-link-target',
        accessCode: 'LINK99',
        role: 'athlete',
        fullName: 'Unverified Linker',
        phone: '555-0000',
      },
      unverifiedLinkSignIn.idToken
    );
    expect(unverifiedLinkRes.ok).toBe(false);
    expect(['FAILED_PRECONDITION', 'PERMISSION_DENIED']).toContain(unverifiedLinkRes.body?.error?.status);

    // 3b. Verified attacker attempting to hijack already-linked athleteUid on player-athlete-1 -> PERMISSION_DENIED
    await setFirestoreDoc('players', 'player-hijack-test', {
      name: 'Already Linked',
      primaryPos: 'QB',
      gradYear: 2027,
      accessCode: 'HIJK11',
      athleteUid: seeded.athleteUser.uid,
      athleteEmail: CREDENTIALS.athlete.email,
      guardianUid: seeded.parentUser.uid,
      guardianEmail: CREDENTIALS.parent.email,
      isHidden: false,
    });
    const hijackAthleteRes = await invokeCallable(
      'linkFamilyAccount',
      {
        appId: APP_ID,
        athleteId: 'player-hijack-test',
        accessCode: 'HIJK11',
        role: 'athlete',
        fullName: 'Hijacker',
        phone: '555-9999',
      },
      outsiderSignIn.idToken
    );
    expect(hijackAthleteRes.ok).toBe(false);
    expect(['PERMISSION_DENIED', 'ALREADY_EXISTS']).toContain(hijackAthleteRes.body?.error?.status);

    const hijackParentRes = await invokeCallable(
      'linkFamilyAccount',
      {
        appId: APP_ID,
        athleteId: 'player-hijack-test',
        accessCode: 'HIJK11',
        role: 'parent',
        fullName: 'Hijacker Parent',
        phone: '555-9999',
      },
      outsiderSignIn.idToken
    );
    expect(hijackParentRes.ok).toBe(false);
    expect(['PERMISSION_DENIED', 'ALREADY_EXISTS']).toContain(hijackParentRes.body?.error?.status);

    // 3c. Verified matching email links cleanly and ignores spoofed client uid/email/isAdmin
    const verifiedLinkCreds = {
      email: linkTargetEmail,
      password: 'LinkPass123!',
      name: 'Morgan Linkable',
      emailVerified: true,
    };
    const verifiedLinkUser = await createAuthUser(verifiedLinkCreds);
    const verifiedLinkSignIn = await signInWithPasswordEmulator(verifiedLinkCreds);
    expect(verifiedLinkSignIn.ok).toBe(true);

    const cleanLinkRes = await invokeCallable(
      'linkFamilyAccount',
      {
        appId: APP_ID,
        athleteId: 'player-link-target',
        accessCode: 'LINK99',
        role: 'athlete',
        fullName: 'Morgan Linkable',
        phone: '555-1212',
        uid: 'spoofed-uid',
        email: 'spoofed@evil.com',
        isAdmin: true,
      },
      verifiedLinkSignIn.idToken
    );
    expect(cleanLinkRes.ok).toBe(true);
    expect(cleanLinkRes.body?.result?.success).toBe(true);

    const linkedPlayerDoc = await getFirestoreDoc('players', 'player-link-target');
    expect(linkedPlayerDoc.data.athleteUid).toBe(verifiedLinkUser.uid);
    expect(linkedPlayerDoc.data.athleteEmail).toBe(linkTargetEmail);

    // 3d. Exceeding 10 attempts/hour on linkFamilyAccount -> RESOURCE_EXHAUSTED
    const now = Date.now();
    await setRootFirestoreDoc(`_rateLimits/linkFamilyAccount_${verifiedLinkUser.uid}`, {
      uid: verifiedLinkUser.uid,
      timestamps: Array.from({ length: 10 }, (_, idx) => now - idx * 1000),
      updatedAt: now,
    });
    const linkRateLimitedRes = await invokeCallable(
      'linkFamilyAccount',
      {
        appId: APP_ID,
        athleteId: 'player-link-target',
        accessCode: 'LINK99',
        role: 'athlete',
      },
      verifiedLinkSignIn.idToken
    );
    expect(linkRateLimitedRes.ok).toBe(false);
    expect(linkRateLimitedRes.body?.error?.status).toBe('RESOURCE_EXHAUSTED');

    // 4. sendMessage: outsider blocked, content length enforced, moderation enforced server-side, rate limit enforced
    // 4a. Unrelated authenticated user cannot inject into another family/scout thread -> PERMISSION_DENIED
    const outsiderSendRes = await invokeCallable(
      'sendMessage',
      {
        appId: APP_ID,
        athleteId: 'player-athlete-1',
        scoutId: seeded.scoutUser.uid,
        content: 'Injected spam message',
        senderRole: 'scout',
      },
      outsiderSignIn.idToken
    );
    expect(outsiderSendRes.ok).toBe(false);
    expect(outsiderSendRes.body?.error?.status).toBe('PERMISSION_DENIED');

    // 4b. Empty or oversized (>2,000 chars) message -> INVALID_ARGUMENT
    const emptyMsgRes = await invokeCallable(
      'sendMessage',
      {
        appId: APP_ID,
        athleteId: 'player-athlete-1',
        scoutId: seeded.scoutUser.uid,
        content: '   ',
      },
      scoutSignIn.idToken
    );
    expect(emptyMsgRes.ok).toBe(false);
    expect(emptyMsgRes.body?.error?.status).toBe('INVALID_ARGUMENT');

    const oversizedMsgRes = await invokeCallable(
      'sendMessage',
      {
        appId: APP_ID,
        athleteId: 'player-athlete-1',
        scoutId: seeded.scoutUser.uid,
        content: 'A'.repeat(2001),
      },
      scoutSignIn.idToken
    );
    expect(oversizedMsgRes.ok).toBe(false);
    expect(oversizedMsgRes.body?.error?.status).toBe('INVALID_ARGUMENT');

    // 4c. Scout sending message with spoofed status/approved/senderRole -> server forces scout + pending
    const scoutSendRes = await invokeCallable(
      'sendMessage',
      {
        appId: APP_ID,
        athleteId: 'player-athlete-1',
        scoutId: seeded.scoutUser.uid,
        content: 'We loved your combine tape!',
        senderRole: 'parent',
        status: 'approved',
        approved: true,
        maliciousField: 'should-not-persist',
      },
      scoutSignIn.idToken
    );
    expect(scoutSendRes.ok).toBe(true);
    const scoutMsgId = scoutSendRes.body?.result?.messageId;
    expect(scoutMsgId).toBeTruthy();

    const scoutMsgDoc = await getFirestoreDoc('messages', scoutMsgId);
    expect(scoutMsgDoc.exists).toBe(true);
    expect(scoutMsgDoc.data.senderRole).toBe('scout');
    expect(scoutMsgDoc.data.senderId).toBe(seeded.scoutUser.uid);
    expect(scoutMsgDoc.data.status).toBe('pending');
    expect(scoutMsgDoc.data.maliciousField).toBeUndefined();

    // Athlete reply also forced to draft
    const athleteReplyRes = await invokeCallable(
      'sendMessage',
      {
        appId: APP_ID,
        athleteId: 'player-athlete-1',
        scoutId: seeded.scoutUser.uid,
        content: 'Thank you Coach!',
        status: 'approved',
      },
      athleteSignIn.idToken
    );
    expect(athleteReplyRes.ok).toBe(true);
    const athleteMsgId = athleteReplyRes.body?.result?.messageId;
    const athleteMsgDoc = await getFirestoreDoc('messages', athleteMsgId);
    expect(athleteMsgDoc.data.senderRole).toBe('athlete');
    expect(athleteMsgDoc.data.status).toBe('draft');

    // 4d. Exceeding 30 messages/hour -> RESOURCE_EXHAUSTED (seeded deterministically)
    await setRootFirestoreDoc(`_rateLimits/sendMessage_${seeded.scoutUser.uid}`, {
      uid: seeded.scoutUser.uid,
      timestamps: Array.from({ length: 30 }, (_, idx) => now - idx * 1000),
      updatedAt: now,
    });
    const sendRateLimitedRes = await invokeCallable(
      'sendMessage',
      {
        appId: APP_ID,
        athleteId: 'player-athlete-1',
        scoutId: seeded.scoutUser.uid,
        content: 'Message 31 should be rate-limited',
      },
      scoutSignIn.idToken
    );
    expect(sendRateLimitedRes.ok).toBe(false);
    expect(sendRateLimitedRes.body?.error?.status).toBe('RESOURCE_EXHAUSTED');

    // 5. moderateMessage: Athlete, Scout, unrelated Parent, and unverified guardianEmail rejected; Parent & Admin succeed; invalid action fails
    // Seed an unverified user whose email matches a second player's guardianEmail
    const unverifiedGuardianEmail = 'unverified.guardian@test.com';
    await setFirestoreDoc('players', 'player-unverified-guard', {
      name: 'Unverified Guard Athlete',
      primaryPos: 'DB',
      gradYear: 2029,
      guardianUid: 'uid-real-guardian',
      guardianEmail: unverifiedGuardianEmail,
      isHidden: false,
    });
    await setFirestoreDoc('messages', 'msg-unverified-guard', {
      threadId: `${seeded.scoutUser.uid}_player-unverified-guard`,
      athleteId: 'player-unverified-guard',
      scoutId: seeded.scoutUser.uid,
      guardianUid: 'uid-real-guardian',
      guardianEmail: unverifiedGuardianEmail,
      senderRole: 'scout',
      senderId: seeded.scoutUser.uid,
      content: 'Pending guardian check',
      status: 'pending',
      timestamp: now,
      readAt: null,
    });
    const unverifiedGuardCreds = {
      email: unverifiedGuardianEmail,
      password: 'GuardPass123!',
      name: 'Unverified Guardian Spoof',
      emailVerified: false,
    };
    await createAuthUser(unverifiedGuardCreds);
    const unverifiedGuardSignIn = await signInWithPasswordEmulator(unverifiedGuardCreds);
    expect(unverifiedGuardSignIn.ok).toBe(true);

    // 5a. Athlete, Scout, unrelated outsider -> PERMISSION_DENIED on scoutMsgId
    for (const token of [athleteSignIn.idToken, scoutSignIn.idToken, outsiderSignIn.idToken]) {
      const modDeniedRes = await invokeCallable(
        'moderateMessage',
        { appId: APP_ID, messageId: scoutMsgId, action: 'approved' },
        token
      );
      expect(modDeniedRes.ok).toBe(false);
      expect(modDeniedRes.body?.error?.status).toBe('PERMISSION_DENIED');
    }

    // Unverified email matching guardianEmail -> PERMISSION_DENIED
    const unverifiedModRes = await invokeCallable(
      'moderateMessage',
      { appId: APP_ID, messageId: 'msg-unverified-guard', action: 'approved' },
      unverifiedGuardSignIn.idToken
    );
    expect(unverifiedModRes.ok).toBe(false);
    expect(unverifiedModRes.body?.error?.status).toBe('PERMISSION_DENIED');

    // 5b. Invalid moderation action -> INVALID_ARGUMENT
    const invalidActionRes = await invokeCallable(
      'moderateMessage',
      { appId: APP_ID, messageId: scoutMsgId, action: 'force_publish' },
      parentSignIn.idToken
    );
    expect(invalidActionRes.ok).toBe(false);
    expect(invalidActionRes.body?.error?.status).toBe('INVALID_ARGUMENT');

    // 5c. Owning Parent approves scoutMsgId -> succeeds and writes moderatedBy = parentUid
    const parentApproveRes = await invokeCallable(
      'moderateMessage',
      { appId: APP_ID, messageId: scoutMsgId, action: 'approved' },
      parentSignIn.idToken
    );
    expect(parentApproveRes.ok).toBe(true);
    const approvedDoc = await getFirestoreDoc('messages', scoutMsgId);
    expect(approvedDoc.data.status).toBe('approved');
    expect(approvedDoc.data.moderatedBy).toBe(seeded.parentUser.uid);
    expect(typeof approvedDoc.data.moderatedAt).toBe('number');

    // 5d. Allowlisted Admin rejects athleteMsgId -> succeeds and writes status='rejected' + moderatedBy = adminUid
    const adminRejectRes = await invokeCallable(
      'moderateMessage',
      { appId: APP_ID, messageId: athleteMsgId, action: 'rejected' },
      adminSignIn.idToken
    );
    expect(adminRejectRes.ok).toBe(true);
    const rejectedDoc = await getFirestoreDoc('messages', athleteMsgId);
    expect(rejectedDoc.data.status).toBe('rejected');
    expect(rejectedDoc.data.moderatedBy).toBe(seeded.adminUser.uid);

    // 6. markMessageRead: unrelated authenticated user fails with PERMISSION_DENIED; participant succeeds with read-only field update
    const outsiderReadRes = await invokeCallable(
      'markMessageRead',
      { appId: APP_ID, messageId: scoutMsgId },
      outsiderSignIn.idToken
    );
    expect(outsiderReadRes.ok).toBe(false);
    expect(outsiderReadRes.body?.error?.status).toBe('PERMISSION_DENIED');

    const athleteReadRes = await invokeCallable(
      'markMessageRead',
      {
        appId: APP_ID,
        messageId: scoutMsgId,
        content: 'tampered content',
        status: 'hacked',
      },
      athleteSignIn.idToken
    );
    expect(athleteReadRes.ok).toBe(true);
    const readMsgDoc = await getFirestoreDoc('messages', scoutMsgId);
    expect(typeof readMsgDoc.data.readAt).toBe('number');
    expect(readMsgDoc.data.readBy).toBe(seeded.athleteUser.uid);
    expect(readMsgDoc.data.content).toBe('We loved your combine tape!');
    expect(readMsgDoc.data.status).toBe('approved');
  });

  test('Forgot Password & Password Reset: generates PASSWORD_RESET oobCode, invalidates old password, accepts new password', async ({ page }) => {
    const newPassword = 'NewAthletePass456!';

    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await expect(page.getByText(CREDENTIALS.athlete.name).first()).toBeVisible({ timeout: 15000 });

    // Open LoginModal -> Athlete Login -> Forgot Password?
    await openLoginModal(page, 'Athlete Login');
    await page.getByRole('button', { name: /Forgot Password\?/i }).click();
    await page.locator('input[placeholder="Enter your account email"]').fill(CREDENTIALS.athlete.email);
    await page.getByRole('button', { name: /Send Reset Link/i }).click();

    // Assert confirmation UI appears
    await expect(
      page.getByText(/If an account exists for that email, a password reset link has been sent/i)
    ).toBeVisible({ timeout: 10000 });

    // Fetch generated reset code from Auth Emulator REST endpoint
    const oobCodes = await getOobCodes();
    const resetEntry = oobCodes.find(
      (entry) =>
        entry.email?.toLowerCase() === CREDENTIALS.athlete.email.toLowerCase() &&
        entry.requestType === 'PASSWORD_RESET'
    );
    expect(resetEntry, `Expected PASSWORD_RESET code for ${CREDENTIALS.athlete.email}`).toBeTruthy();
    expect(resetEntry.oobCode).toBeTruthy();

    // Complete password reset with the new password via Auth Emulator
    await confirmPasswordReset(resetEntry.oobCode, newPassword);

    // Return to LoginModal sign-in form
    await page.getByRole('button', { name: /Back to Sign In/i }).click();

    // Assert logging in with the OLD password FAILS
    await page.locator('input[placeholder="Enter email"]').fill(CREDENTIALS.athlete.email);
    await page.locator('input[placeholder="Enter password"]').fill(CREDENTIALS.athlete.password);
    await page.getByRole('button', { name: /Authenticate & Enter/i }).click();

    await expect(page.locator('.bg-rose-50')).toBeVisible({ timeout: 10000 });
    await expect(page).toHaveURL(/\/$/);

    // Assert logging in with the NEW password SUCCEEDS
    await page.locator('input[placeholder="Enter password"]').fill(newPassword);
    await page.getByRole('button', { name: /Authenticate & Enter/i }).click();

    await expect(page).toHaveURL(/\/athlete$/, { timeout: 10000 });
    await dismissTutorialIfOpen(page);
    await expect(page.getByRole('heading', { name: /Athlete Locker Room/i })).toBeVisible();
  });
});
