import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, it, beforeAll, afterAll, beforeEach } from 'vitest';
import {
  initializeTestEnvironment,
  assertSucceeds,
  assertFails,
} from '@firebase/rules-unit-testing';
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  collection,
  getDocs,
  query,
  where,
  setLogLevel,
} from 'firebase/firestore';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const RULES_PATH = path.resolve(__dirname, '../firestore.rules');
const PROJECT_ID = 'demo-dna-test';
const APP_ID = 'demo-dna-app';

const dataPath = (...segments) => ['artifacts', APP_ID, 'public', 'data', ...segments];
const piiPath = (...segments) => ['artifacts', APP_ID, 'private', 'data', 'playerPii', ...segments];

const USERS = {
  athlete: { uid: 'uid-athlete-1', email: 'athlete@test.com' },
  otherAthlete: { uid: 'uid-athlete-2', email: 'other.athlete@test.com' },
  parent: { uid: 'uid-parent-1', email: 'parent@test.com' },
  scoutEdu: { uid: 'uid-scout-edu', email: 'scout@college.edu' },
  scoutOtherEdu: { uid: 'uid-scout-other', email: 'coach2@rival.edu' },
  scoutNewEdu: { uid: 'uid-scout-new-edu', email: 'newcoach@university.edu' },
  scoutGmail: { uid: 'uid-scout-gmail', email: 'fakecoach@gmail.com' },
  legacyScout: { uid: 'uid-scout-legacy', email: 'legacy.coach@gmail.com' },
  admin: { uid: 'uid-admin-1', email: 'admin@dnaflagfootball.com' },
  fakeAdmin: { uid: 'uid-fake-admin', email: 'fakeadmin@dnaflagfootball.com' },
  unverifiedSpoof: { uid: 'uid-spoof-athlete', email: 'athlete@test.com' },
};

let testEnv;

describe('DNA Flag Ratings — Firestore Security Rules Gate', () => {
  beforeAll(async () => {
    setLogLevel('error');

    const [host, portStr] = (process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8080').split(':');
    testEnv = await initializeTestEnvironment({
      projectId: PROJECT_ID,
      firestore: {
        host,
        port: Number(portStr) || 8080,
        rules: readFileSync(RULES_PATH, 'utf8'),
      },
    });
  });

  afterAll(async () => {
    if (testEnv) {
      await testEnv.cleanup();
    }
  });

  beforeEach(async () => {
    await testEnv.clearFirestore();

    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      const db = ctx.firestore();

      // Seed explicit admin allowlist document for legitimate admin
      await setDoc(doc(db, ...dataPath('admins', USERS.admin.uid)), {
        uid: USERS.admin.uid,
        email: USERS.admin.email,
        role: 'admin',
      });

      // Seed primary athlete public profile (ZERO PII on public players doc)
      await setDoc(doc(db, ...dataPath('players', 'player-1')), {
        name: 'Taylor Test',
        primaryPos: 'QB',
        gradYear: 2028,
        city: 'Succasunna',
        state: 'NJ',
        gpa: '3.8',
        dnaScore: 8.6,
        metrics: {
          sprint: '4.92s',
          shuttle: '4.35s',
          lDrill: '7.10s',
          mph: '18.2 mph',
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
            date: '2026-10-01',
            dnaScore: 8.6,
            metrics: { sprint: '4.92s' },
          },
        ],
        athleteUid: USERS.athlete.uid,
        guardianUid: USERS.parent.uid,
        hasGuardianEmail: true,
        isHidden: false,
        views: 12,
        createdAt: 1700000000000,
      });

      // Seed private PII doc for player-1
      await setDoc(doc(db, ...piiPath('player-1')), {
        athleteUid: USERS.athlete.uid,
        athleteEmail: USERS.athlete.email,
        guardianUid: USERS.parent.uid,
        guardianEmail: USERS.parent.email,
        accessCode: 'DNA123',
        updatedAt: 1700000000000,
      });

      // Seed a second athlete owned by someone else (public doc has zero PII)
      await setDoc(doc(db, ...dataPath('players', 'player-2')), {
        name: 'Jordan Rival',
        primaryPos: 'WR',
        gradYear: 2027,
        city: 'Miami',
        state: 'FL',
        gpa: '3.9',
        dnaScore: 8.9,
        metrics: { sprint: '4.80s' },
        athleteUid: USERS.otherAthlete.uid,
        guardianUid: 'uid-other-parent',
        hasGuardianEmail: true,
        isHidden: false,
        views: 5,
        createdAt: 1700000000000,
      });

      await setDoc(doc(db, ...piiPath('player-2')), {
        athleteUid: USERS.otherAthlete.uid,
        athleteEmail: USERS.otherAthlete.email,
        guardianUid: 'uid-other-parent',
        guardianEmail: 'other.parent@test.com',
        accessCode: 'RIV456',
        updatedAt: 1700000000000,
      });

      // Seed role link docs (used for list queries)
      await setDoc(doc(db, ...dataPath('athletes', USERS.athlete.uid)), {
        uid: USERS.athlete.uid,
        email: USERS.athlete.email,
        role: 'athlete',
        linkedAthleteId: 'player-1',
      });
      await setDoc(doc(db, ...dataPath('parents', USERS.parent.uid)), {
        uid: USERS.parent.uid,
        email: USERS.parent.email,
        role: 'parent',
        linkedAthleteId: 'player-1',
      });

      // Seed approved .edu scout
      await setDoc(doc(db, ...dataPath('recruiters', USERS.scoutEdu.uid)), {
        name: 'Coach Alex Miller',
        school: 'Keiser University',
        collegeId: 'college-keiser',
        email: USERS.scoutEdu.email,
        role: 'recruiter',
        approved: true,
        board: { priority: ['player-1'], interested: [], pass: [] },
        notes: { 'player-1': 'Top 2028 QB target — confidential staff note.' },
        createdAt: 1700000000000,
      });

      // Seed second approved .edu scout (for cross-claim denial check)
      await setDoc(doc(db, ...dataPath('recruiters', USERS.scoutOtherEdu.uid)), {
        name: 'Coach Sam Brooks',
        school: 'Rival University',
        collegeId: 'college-rival',
        email: USERS.scoutOtherEdu.email,
        role: 'recruiter',
        approved: true,
        board: { priority: [], interested: [], pass: [] },
        notes: {},
        createdAt: 1700000000000,
      });

      // Seed legacy pre-existing scout (non-.edu email already approved)
      await setDoc(doc(db, ...dataPath('recruiters', USERS.legacyScout.uid)), {
        name: 'Coach Legacy Smith',
        school: 'Legacy College',
        collegeId: 'college-legacy',
        email: USERS.legacyScout.email,
        role: 'recruiter',
        approved: true,
        board: { priority: [], interested: ['player-1'], pass: [] },
        notes: { 'player-1': 'Legacy private evaluation note.' },
        createdAt: 1690000000000,
      });

      // Seed colleges (one claimed by scoutEdu, one unclaimed for legacyScout)
      await setDoc(doc(db, ...dataPath('colleges', 'college-keiser')), {
        name: 'Keiser University',
        state: 'FL',
        division: 'NAIA',
        coach: 'Coach Alex Miller',
        email: USERS.scoutEdu.email,
        claimedBy: USERS.scoutEdu.uid,
        activelyRecruiting: true,
        recruitingNeeds: ['2027 QB'],
        recruitingNote: 'Looking for QB/WR.',
      });

      await setDoc(doc(db, ...dataPath('colleges', 'college-legacy')), {
        name: 'Legacy College',
        state: 'NJ',
        division: 'NCAA DIII',
        coach: 'Coach Legacy Smith',
        email: USERS.legacyScout.email,
        claimedBy: USERS.legacyScout.uid,
        activelyRecruiting: false,
        recruitingNeeds: [],
      });

      // Seed compliance inbox thread between scoutEdu and player-1
      await setDoc(doc(db, ...dataPath('threads', `${USERS.scoutEdu.uid}_player-1`)), {
        threadId: `${USERS.scoutEdu.uid}_player-1`,
        scoutId: USERS.scoutEdu.uid,
        athleteId: 'player-1',
        athleteUid: USERS.athlete.uid,
        athleteEmail: USERS.athlete.email,
        guardianUid: USERS.parent.uid,
        guardianEmail: USERS.parent.email,
        scoutName: 'Coach Alex Miller',
        scoutSchool: 'Keiser University',
        athleteName: 'Taylor Test',
        lastUpdate: 1700000005000,
        lastMessagePreview: 'Loved your clinic film!',
      });

      // Seed camp collections
      await setDoc(doc(db, ...dataPath('camps', 'camp-1')), {
        title: 'DNA Summer Verification Clinic',
        host: 'DNA Flag Football',
        date: '2027-06-15',
        city: 'Succasunna',
        state: 'NJ',
        division: 'DNA Clinic',
      });

      await setDoc(doc(db, ...dataPath('pendingCamps', 'pending-camp-1')), {
        title: 'Pending College Prospect Day',
        host: 'Keiser University',
        date: '2027-07-10',
        city: 'West Palm Beach',
        state: 'FL',
        division: 'NAIA',
        createdAt: 1700000010000,
      });
    });
  });

  // =========================================================================
  // 1. ATHLETE ROLE
  // =========================================================================
  describe('Athlete Role', () => {
    it('can update own non-verified profile fields', async () => {
      const db = testEnv
        .authenticatedContext(USERS.athlete.uid, { email: USERS.athlete.email })
        .firestore();

      await assertSucceeds(
        updateDoc(doc(db, ...dataPath('players', 'player-1')), {
          gpa: '3.95',
          hudlLink: 'https://www.hudl.com/video/3/12345/abcdef',
          twitter: '@taylortest_qb',
          updatedAt: Date.now(),
        })
      );
    });

    it('can read and write own compliance inbox threads', async () => {
      const db = testEnv
        .authenticatedContext(USERS.athlete.uid, { email: USERS.athlete.email })
        .firestore();

      const threadRef = doc(db, ...dataPath('threads', `${USERS.scoutEdu.uid}_player-1`));
      await assertSucceeds(getDoc(threadRef));

      await assertSucceeds(
        getDocs(
          query(
            collection(db, ...dataPath('threads')),
            where('athleteId', '==', 'player-1')
          )
        )
      );

      await assertSucceeds(
        updateDoc(threadRef, {
          lastMessagePreview: 'Thanks Coach, excited to connect!',
          lastUpdate: Date.now(),
        })
      );
    });

    it('FAILS when attempting to overwrite verified combine scores or metrics', async () => {
      const db = testEnv
        .authenticatedContext(USERS.athlete.uid, { email: USERS.athlete.email })
        .firestore();

      const playerRef = doc(db, ...dataPath('players', 'player-1'));

      await assertFails(updateDoc(playerRef, { dnaScore: 9.9 }));
      await assertFails(
        updateDoc(playerRef, {
          metrics: { sprint: '4.10s', shuttle: '3.90s' },
        })
      );
      await assertFails(
        updateDoc(playerRef, {
          speedVerifications: { sprint: 'laser' },
          combineHistory: [{ date: '2026-11-01', dnaScore: 9.9 }],
        })
      );
    });

    it('FAILS when attempting to read private recruiter notes', async () => {
      const db = testEnv
        .authenticatedContext(USERS.athlete.uid, { email: USERS.athlete.email })
        .firestore();

      await assertFails(getDoc(doc(db, ...dataPath('recruiters', USERS.scoutEdu.uid))));
      await assertFails(getDocs(collection(db, ...dataPath('recruiters'))));
    });
  });

  // =========================================================================
  // 2. SCOUT (RECRUITER) ROLE
  // =========================================================================
  describe('Scout (Recruiter) Role', () => {
    it('SUCCEEDS creating a new recruiter doc with a .edu email', async () => {
      const db = testEnv
        .authenticatedContext(USERS.scoutNewEdu.uid, { email: USERS.scoutNewEdu.email })
        .firestore();

      await assertSucceeds(
        setDoc(doc(db, ...dataPath('recruiters', USERS.scoutNewEdu.uid)), {
          name: 'Coach New Recruiter',
          school: 'State University',
          collegeId: 'college-state',
          email: USERS.scoutNewEdu.email,
          role: 'recruiter',
          approved: false,
          board: { priority: [], interested: [], pass: [] },
          createdAt: Date.now(),
        })
      );
    });

    it('FAILS creating a new recruiter doc with a non-.edu email (@gmail.com)', async () => {
      const db = testEnv
        .authenticatedContext(USERS.scoutGmail.uid, { email: USERS.scoutGmail.email })
        .firestore();

      await assertFails(
        setDoc(doc(db, ...dataPath('recruiters', USERS.scoutGmail.uid)), {
          name: 'Fake Coach',
          school: 'Keiser University',
          collegeId: 'college-keiser',
          email: USERS.scoutGmail.email,
          role: 'recruiter',
          approved: false,
          board: { priority: [], interested: [], pass: [] },
          createdAt: Date.now(),
        })
      );
    });

    it('FAILS if a new scout attempts to self-approve on signup', async () => {
      const db = testEnv
        .authenticatedContext(USERS.scoutNewEdu.uid, { email: USERS.scoutNewEdu.email })
        .firestore();

      await assertFails(
        setDoc(doc(db, ...dataPath('recruiters', USERS.scoutNewEdu.uid)), {
          name: 'Self Approver',
          school: 'State University',
          email: USERS.scoutNewEdu.email,
          role: 'recruiter',
          approved: true,
          createdAt: Date.now(),
        })
      );
    });

    it('preserves existing legacy non-.edu scout access to read/update own doc and claimed college', async () => {
      const db = testEnv
        .authenticatedContext(USERS.legacyScout.uid, { email: USERS.legacyScout.email })
        .firestore();

      const legacyRef = doc(db, ...dataPath('recruiters', USERS.legacyScout.uid));
      await assertSucceeds(getDoc(legacyRef));
      await assertSucceeds(
        updateDoc(legacyRef, {
          board: { priority: ['player-1'], interested: [], pass: [] },
          notes: { 'player-1': 'Updated legacy evaluation note.' },
          updatedAt: Date.now(),
        })
      );

      await assertSucceeds(
        updateDoc(doc(db, ...dataPath('colleges', 'college-legacy')), {
          activelyRecruiting: true,
          recruitingNeeds: ['2028 QB', '2028 DB'],
          updatedAt: Date.now(),
        })
      );
    });

    it('allows approved scout to write private notes/boards and update recruitingNeeds/activelyRecruiting on claimed college', async () => {
      const db = testEnv
        .authenticatedContext(USERS.scoutEdu.uid, { email: USERS.scoutEdu.email })
        .firestore();

      await assertSucceeds(
        updateDoc(doc(db, ...dataPath('recruiters', USERS.scoutEdu.uid)), {
          board: { priority: ['player-1', 'player-2'], interested: [], pass: [] },
          notes: {
            'player-1': 'Elite arm strength and 4.92 laser speed.',
          },
          updatedAt: Date.now(),
        })
      );

      await assertSucceeds(
        updateDoc(doc(db, ...dataPath('colleges', 'college-keiser')), {
          claimedBy: USERS.scoutEdu.uid,
          activelyRecruiting: true,
          recruitingNeeds: ['2027 QB', '2028 WR'],
          recruitingNote: 'Summer prospect day open for 2027-2029 classes.',
          updatedAt: Date.now(),
        })
      );

      // Rival scout cannot overwrite another scout's claimed college
      const rivalDb = testEnv
        .authenticatedContext(USERS.scoutOtherEdu.uid, { email: USERS.scoutOtherEdu.email })
        .firestore();
      await assertFails(
        updateDoc(doc(rivalDb, ...dataPath('colleges', 'college-keiser')), {
          activelyRecruiting: false,
          recruitingNeeds: [],
        })
      );
    });
  });

  // =========================================================================
  // 3. PARENT ROLE
  // =========================================================================
  describe('Parent Role', () => {
    it('can read/write linked family inbox threads and view the college directory', async () => {
      const db = testEnv
        .authenticatedContext(USERS.parent.uid, { email: USERS.parent.email })
        .firestore();

      const threadRef = doc(db, ...dataPath('threads', `${USERS.scoutEdu.uid}_player-1`));
      await assertSucceeds(getDoc(threadRef));
      await assertSucceeds(
        updateDoc(threadRef, {
          lastMessagePreview: 'Parent reviewed & approved thread.',
          lastUpdate: Date.now(),
        })
      );

      await assertSucceeds(getDocs(collection(db, ...dataPath('colleges'))));
    });

    it('FAILS when attempting to edit another athlete or write to admin-only collections', async () => {
      const db = testEnv
        .authenticatedContext(USERS.parent.uid, { email: USERS.parent.email })
        .firestore();

      // Cannot edit another athlete's profile
      await assertFails(
        updateDoc(doc(db, ...dataPath('players', 'player-2')), {
          gpa: '1.0',
        })
      );

      // Cannot write/delete admin-only collections (camps, news, admins, pendingCamps moderation, recruiters)
      await assertFails(
        setDoc(doc(db, ...dataPath('camps', 'camp-parent-hack')), {
          title: 'Unauthorized Camp',
          host: 'Parent',
          date: '2027-08-01',
        })
      );
      await assertFails(deleteDoc(doc(db, ...dataPath('camps', 'camp-1'))));
      await assertFails(
        setDoc(doc(db, ...dataPath('news', 'news-parent-hack')), {
          title: 'Unauthorized Headline',
          category: 'GLOBAL',
          timestamp: Date.now(),
        })
      );
      await assertFails(getDoc(doc(db, ...dataPath('pendingCamps', 'pending-camp-1'))));
      await assertFails(deleteDoc(doc(db, ...dataPath('pendingCamps', 'pending-camp-1'))));
      await assertFails(
        setDoc(doc(db, ...dataPath('admins', USERS.parent.uid)), {
          role: 'admin',
        })
      );
    });
  });

  // =========================================================================
  // 4. ADMIN ROLE
  // =========================================================================
  describe('Admin Role', () => {
    it('SUCCEEDS on full read/write/delete across players, recruiters, and camp collections', async () => {
      const db = testEnv
        .authenticatedContext(USERS.admin.uid, { email: USERS.admin.email })
        .firestore();

      // Players: create, read, update verified metrics, delete
      const newPlayerRef = doc(db, ...dataPath('players', 'player-admin-created'));
      await assertSucceeds(
        setDoc(newPlayerRef, {
          name: 'Admin Created Athlete',
          primaryPos: 'DB',
          gradYear: 2028,
          dnaScore: 9.1,
          metrics: { sprint: '4.75s' },
        })
      );
      await assertSucceeds(getDoc(newPlayerRef));
      await assertSucceeds(updateDoc(newPlayerRef, { dnaScore: 9.3, isHidden: true }));
      await assertSucceeds(deleteDoc(newPlayerRef));

      // Recruiters: read all, approve, delete
      const scoutRef = doc(db, ...dataPath('recruiters', USERS.scoutEdu.uid));
      await assertSucceeds(getDocs(collection(db, ...dataPath('recruiters'))));
      await assertSucceeds(updateDoc(scoutRef, { approved: false }));
      await assertSucceeds(deleteDoc(scoutRef));

      // Camps & pendingCamps: create, read, update, delete
      const campRef = doc(db, ...dataPath('camps', 'camp-admin-1'));
      await assertSucceeds(
        setDoc(campRef, {
          title: 'DNA Fall Showcase',
          host: 'DNA Flag Football',
          date: '2027-09-12',
          city: 'Succasunna',
          state: 'NJ',
        })
      );
      await assertSucceeds(getDoc(campRef));
      await assertSucceeds(updateDoc(campRef, { isDnaFeatured: true }));
      await assertSucceeds(deleteDoc(campRef));

      const pendingCampRef = doc(db, ...dataPath('pendingCamps', 'pending-camp-1'));
      await assertSucceeds(getDoc(pendingCampRef));
      await assertSucceeds(updateDoc(pendingCampRef, { status: 'reviewed' }));
      await assertSucceeds(deleteDoc(pendingCampRef));
    });
  });

  // =========================================================================
  // 5. AUTH BYPASS REGRESSION GUARDS
  // =========================================================================
  describe('Auth Bypass Regression Guards', () => {
    it('REJECTS unverified user signed up as fakeadmin@dnaflagfootball.com (not in admins/ and no admin claim)', async () => {
      const fakeAdminDb = testEnv
        .authenticatedContext(USERS.fakeAdmin.uid, {
          email: USERS.fakeAdmin.email,
          email_verified: false,
        })
        .firestore();

      await assertFails(
        setDoc(doc(fakeAdminDb, ...dataPath('players', 'player-fake-admin')), {
          name: 'Injected Athlete',
          primaryPos: 'QB',
          gradYear: 2028,
        })
      );
      await assertFails(
        updateDoc(doc(fakeAdminDb, ...dataPath('players', 'player-1')), {
          dnaScore: 9.9,
        })
      );
      await assertFails(deleteDoc(doc(fakeAdminDb, ...dataPath('players', 'player-1'))));

      await assertFails(
        setDoc(doc(fakeAdminDb, ...dataPath('news', 'news-fake-admin')), {
          title: 'Fake Admin News',
          category: 'GLOBAL',
          timestamp: Date.now(),
        })
      );

      await assertFails(
        setDoc(doc(fakeAdminDb, ...dataPath('camps', 'camp-fake-admin')), {
          title: 'Fake Admin Camp',
          host: 'Fake',
          date: '2027-08-01',
        })
      );
      await assertFails(deleteDoc(doc(fakeAdminDb, ...dataPath('camps', 'camp-1'))));
    });

    it('REJECTS unverified user matching a player athleteEmail with a different UID from updating or deleting that profile', async () => {
      const spoofDb = testEnv
        .authenticatedContext(USERS.unverifiedSpoof.uid, {
          email: USERS.unverifiedSpoof.email,
          email_verified: false,
        })
        .firestore();

      const targetPlayerRef = doc(spoofDb, ...dataPath('players', 'player-1'));
      await assertFails(
        updateDoc(targetPlayerRef, {
          gpa: '1.0',
          hudlLink: 'https://evil.example.com',
        })
      );
      await assertFails(deleteDoc(targetPlayerRef));

      // Also cannot read or write the victim's compliance inbox thread via unverified email fallback
      const threadRef = doc(spoofDb, ...dataPath('threads', `${USERS.scoutEdu.uid}_player-1`));
      await assertFails(getDoc(threadRef));
      await assertFails(
        updateDoc(threadRef, {
          lastMessagePreview: 'Spoofed message',
        })
      );
    });
  });

  // =========================================================================
  // 6. PASS 3: PRIVATE playerPii & PUBLIC players PII LOCKDOWN
  // =========================================================================
  describe('Pass 3 — Private playerPii & Public players PII Split', () => {
    it('REJECTS unauthenticated visitor, approved Scout, unrelated Athlete/Parent, and unverified email impersonator on get and list of playerPii', async () => {
      const unauthDb = testEnv.unauthenticatedContext().firestore();
      const scoutDb = testEnv
        .authenticatedContext(USERS.scoutEdu.uid, { email: USERS.scoutEdu.email, email_verified: true })
        .firestore();
      const otherAthleteDb = testEnv
        .authenticatedContext(USERS.otherAthlete.uid, { email: USERS.otherAthlete.email, email_verified: true })
        .firestore();
      const unverifiedSpoofDb = testEnv
        .authenticatedContext(USERS.unverifiedSpoof.uid, { email: USERS.unverifiedSpoof.email, email_verified: false })
        .firestore();

      for (const db of [unauthDb, scoutDb, otherAthleteDb, unverifiedSpoofDb]) {
        await assertFails(getDoc(doc(db, ...piiPath('player-1'))));
        await assertFails(getDocs(collection(db, ...piiPath())));
      }

      // Unverified email impersonator cannot list even with a matching where() filter
      await assertFails(
        getDocs(
          query(
            collection(unverifiedSpoofDb, ...piiPath()),
            where('athleteEmail', '==', USERS.athlete.email)
          )
        )
      );
    });

    it('ALLOWS allowlisted Admin, linked athleteUid, linked guardianUid, and email_verified == true matching email to read playerPii', async () => {
      const adminDb = testEnv
        .authenticatedContext(USERS.admin.uid, { email: USERS.admin.email, email_verified: true })
        .firestore();
      const athleteDb = testEnv
        .authenticatedContext(USERS.athlete.uid, { email: USERS.athlete.email, email_verified: false })
        .firestore();
      const parentDb = testEnv
        .authenticatedContext(USERS.parent.uid, { email: USERS.parent.email, email_verified: false })
        .firestore();
      const verifiedEmailFallbackDb = testEnv
        .authenticatedContext('uid-verified-email-match', {
          email: USERS.parent.email,
          email_verified: true,
        })
        .firestore();

      // Admin: get & full list
      await assertSucceeds(getDoc(doc(adminDb, ...piiPath('player-1'))));
      await assertSucceeds(getDocs(collection(adminDb, ...piiPath())));

      // Linked athleteUid: get & scoped list
      await assertSucceeds(getDoc(doc(athleteDb, ...piiPath('player-1'))));
      await assertSucceeds(
        getDocs(
          query(collection(athleteDb, ...piiPath()), where('athleteUid', '==', USERS.athlete.uid))
        )
      );

      // Linked guardianUid: get & scoped list
      await assertSucceeds(getDoc(doc(parentDb, ...piiPath('player-1'))));
      await assertSucceeds(
        getDocs(
          query(collection(parentDb, ...piiPath()), where('guardianUid', '==', USERS.parent.uid))
        )
      );

      // Verified email match (even with different UID): get & scoped list
      await assertSucceeds(getDoc(doc(verifiedEmailFallbackDb, ...piiPath('player-1'))));
      await assertSucceeds(
        getDocs(
          query(
            collection(verifiedEmailFallbackDb, ...piiPath()),
            where('guardianEmail', '==', USERS.parent.email)
          )
        )
      );

      // Non-admins cannot mutate playerPii
      await assertFails(updateDoc(doc(athleteDb, ...piiPath('player-1')), { accessCode: 'HACKED' }));
      await assertFails(updateDoc(doc(parentDb, ...piiPath('player-1')), { accessCode: 'HACKED' }));
      await assertFails(deleteDoc(doc(parentDb, ...piiPath('player-1'))));
    });

    it('REJECTS writing accessCode, athleteEmail, guardianEmail, or contact PII onto public players docs EVEN for an allowlisted Admin', async () => {
      const adminDb = testEnv
        .authenticatedContext(USERS.admin.uid, { email: USERS.admin.email, email_verified: true })
        .firestore();

      // Create with PII keys rejected
      await assertFails(
        setDoc(doc(adminDb, ...dataPath('players', 'player-pii-leak-1')), {
          name: 'Leak Test',
          primaryPos: 'QB',
          gradYear: 2028,
          accessCode: 'BAD123',
        })
      );
      await assertFails(
        setDoc(doc(adminDb, ...dataPath('players', 'player-pii-leak-2')), {
          name: 'Leak Test',
          primaryPos: 'QB',
          gradYear: 2028,
          athleteEmail: 'minor@test.com',
        })
      );
      await assertFails(
        setDoc(doc(adminDb, ...dataPath('players', 'player-pii-leak-3')), {
          name: 'Leak Test',
          primaryPos: 'QB',
          gradYear: 2028,
          guardianEmail: 'parent@test.com',
        })
      );

      // Update with PII keys rejected
      await assertFails(
        updateDoc(doc(adminDb, ...dataPath('players', 'player-1')), {
          accessCode: 'LEAK99',
        })
      );
      await assertFails(
        updateDoc(doc(adminDb, ...dataPath('players', 'player-1')), {
          athleteEmail: 'leak@test.com',
        })
      );
      await assertFails(
        updateDoc(doc(adminDb, ...dataPath('players', 'player-1')), {
          guardianEmail: 'leak.parent@test.com',
        })
      );
      await assertFails(
        updateDoc(doc(adminDb, ...dataPath('players', 'player-1')), {
          familyAddress: { address: '123 Main St', city: 'Dover', state: 'NJ', zip: '07801' },
        })
      );

      // Admin CAN write PII to private playerPii and non-PII to public players
      await assertSucceeds(
        setDoc(doc(adminDb, ...piiPath('player-1')), {
          accessCode: 'NEW789',
          athleteEmail: USERS.athlete.email,
          guardianEmail: USERS.parent.email,
          athleteUid: USERS.athlete.uid,
          guardianUid: USERS.parent.uid,
          updatedAt: Date.now(),
        })
      );
    });

    it('PRESERVES public players directory reads for unauthenticated visitors and scouts without PII fields', async () => {
      const unauthDb = testEnv.unauthenticatedContext().firestore();
      const scoutDb = testEnv
        .authenticatedContext(USERS.scoutEdu.uid, { email: USERS.scoutEdu.email, email_verified: true })
        .firestore();

      await assertSucceeds(getDoc(doc(unauthDb, ...dataPath('players', 'player-1'))));
      await assertSucceeds(getDocs(collection(unauthDb, ...dataPath('players'))));
      await assertSucceeds(getDoc(doc(scoutDb, ...dataPath('players', 'player-1'))));
      await assertSucceeds(getDocs(collection(scoutDb, ...dataPath('players'))));
    });
  });
});
