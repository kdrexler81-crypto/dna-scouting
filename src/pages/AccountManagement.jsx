// src/pages/AccountManagement.jsx
import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { doc, getDoc, setDoc, updateDoc, deleteDoc } from 'firebase/firestore';
import {
  getAuth,
  onAuthStateChanged,
  EmailAuthProvider,
  reauthenticateWithCredential,
  updatePassword,
  sendPasswordResetEmail,
  deleteUser,
} from 'firebase/auth';
import {
  Settings,
  User,
  Building,
  Shield,
  Trophy,
  Bell,
  Lock,
  KeyRound,
  Mail,
  MapPin,
  Phone,
  Eye,
  EyeOff,
  Download,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Loader2,
  ArrowLeft,
  Save,
  LogOut,
  ExternalLink,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

const displayFont = { fontFamily: "'Outfit', sans-serif" };

const DIVISIONS = [
  'NCAA DI',
  'NCAA DII',
  'NCAA DIII',
  'NAIA',
  'NJCAA',
  '3C2A',
  'USCAA',
  'Club',
];

const formatAuthError = (err) => {
  const code = err?.code || '';
  if (code === 'auth/wrong-password' || code === 'auth/invalid-credential') {
    return 'Incorrect current password. Please verify and try again.';
  }
  if (code === 'auth/weak-password') {
    return 'New password is too weak. Use at least 6 characters.';
  }
  if (code === 'auth/too-many-requests') {
    return 'Too many failed attempts. Please wait a moment or send a password reset email.';
  }
  if (code === 'auth/requires-recent-login') {
    return 'For security, please re-enter your current password and try again.';
  }
  return err?.message || 'An unexpected error occurred. Please try again.';
};

const StatusBanner = ({ status }) => {
  if (!status?.text) return null;
  const isSuccess = status.type === 'success';
  return (
    <div
      className={`flex items-start gap-2.5 p-3.5 rounded-2xl border text-xs font-semibold leading-relaxed ${
        isSuccess
          ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
          : 'bg-rose-50 border-rose-200 text-rose-700'
      }`}
    >
      {isSuccess ? (
        <CheckCircle2 size={16} className="shrink-0 mt-0.5 text-emerald-600" />
      ) : (
        <XCircle size={16} className="shrink-0 mt-0.5 text-rose-500" />
      )}
      <span>{status.text}</span>
    </div>
  );
};

export const AccountManagement = ({ onLogout }) => {
  const navigate = useNavigate();
  const {
    app,
    appId,
    db,
    authRole,
    familyData,
    setFamilyData,
    recruiterData,
    setRecruiterData,
    players,
  } = useApp();

  const isScout = authRole === 'recruiter' || authRole === 'scout';
  const isParent = authRole === 'parent';
  const isAthlete = authRole === 'athlete';
  const isFamily = isParent || isAthlete;

  const [firebaseUser, setFirebaseUser] = useState(() =>
    app ? getAuth(app).currentUser : null
  );

  useEffect(() => {
    if (!app) return undefined;
    const authInstance = getAuth(app);
    const unsub = onAuthStateChanged(authInstance, (user) => {
      setFirebaseUser(user);
    });
    return () => unsub();
  }, [app]);

  const uid =
    firebaseUser?.uid ||
    (isScout ? recruiterData?.uid : familyData?.uid) ||
    null;

  const primaryEmail =
    firebaseUser?.email ||
    (isScout ? recruiterData?.email : familyData?.email) ||
    '';

  const linkedAthlete = useMemo(() => {
    if (!isFamily || !Array.isArray(players) || players.length === 0) return null;
    const emailLower = (familyData?.email || primaryEmail || '').toLowerCase();
    return (
      players.find(
        (p) =>
          (familyData?.athleteId && p.id === familyData.athleteId) ||
          (familyData?.linkedAthleteId && p.id === familyData.linkedAthleteId) ||
          (emailLower && p.athleteEmail?.toLowerCase() === emailLower) ||
          (emailLower && p.guardianEmail?.toLowerCase() === emailLower)
      ) || null
    );
  }, [isFamily, players, familyData, primaryEmail]);

  // --- SECTION 1: CONTACT INFORMATION STATE ---
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [contact, setContact] = useState({
    name: '',
    phone: '',
    street: '',
    city: '',
    state: '',
    zip: '',
  });
  const [savingContact, setSavingContact] = useState(false);
  const [contactStatus, setContactStatus] = useState(null);

  // --- SECTION 2: ROLE-SPECIFIC STATE ---
  // Parent
  const [secondaryEmail, setSecondaryEmail] = useState('');
  // Athlete
  const [profileHiddenOverride, setProfileHiddenOverride] = useState(null);
  const profileHidden =
    profileHiddenOverride !== null
      ? profileHiddenOverride
      : Boolean(linkedAthlete?.profileHidden);
  const [togglingVisibility, setTogglingVisibility] = useState(false);
  // Scout
  const [verifiedSchool, setVerifiedSchool] = useState(recruiterData?.school || '');
  const [staffTitle, setStaffTitle] = useState(recruiterData?.staffTitle || '');
  const [division, setDivision] = useState(recruiterData?.division || '');
  const [savingRolePanel, setSavingRolePanel] = useState(false);
  const [roleStatus, setRoleStatus] = useState(null);

  // Scout Backup Data (Board + Private Notes)
  const [scoutBoard, setScoutBoard] = useState({
    priority: [],
    interested: [],
    pass: [],
  });
  const [scoutNotes, setScoutNotes] = useState({});
  const [exportStatus, setExportStatus] = useState(null);

  // --- SECTION 3: NOTIFICATION PREFERENCES STATE ---
  const [notifications, setNotifications] = useState({
    messages: true,
    profileViews: true,
    announcements: true,
  });
  const [savingNotifications, setSavingNotifications] = useState(false);
  const [notifStatus, setNotifStatus] = useState(null);

  // --- SECTION 4: SECURITY & PASSWORD CHANGE STATE ---
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [updatingPassword, setUpdatingPassword] = useState(false);
  const [sendingReset, setSendingReset] = useState(false);
  const [securityStatus, setSecurityStatus] = useState(null);

  // --- SECTION 5: CENTRALIZED DANGER ZONE STATE ---
  const [dangerPassword, setDangerPassword] = useState('');
  const [deletingAction, setDeletingAction] = useState(null);
  const [dangerStatus, setDangerStatus] = useState(null);

  // Load account document from Firestore
  useEffect(() => {
    let active = true;
    const loadAccountDoc = async () => {
      if (!db || !appId || !uid || (!isScout && !isFamily)) {
        setLoadingProfile(false);
        return;
      }

      setLoadingProfile(true);
      const collectionName = isScout ? 'recruiters' : 'families';
      try {
        const snap = await getDoc(
          doc(db, 'artifacts', appId, 'public', 'data', collectionName, uid)
        );
        if (!active) return;

        if (snap.exists()) {
          const data = snap.data();
          const addr =
            data.address && typeof data.address === 'object' ? data.address : {};

          setContact({
            name:
              data.name ||
              data.fullName ||
              (isScout ? recruiterData?.name : familyData?.name) ||
              '',
            phone: data.phone || '',
            street: addr.street || addr.address || '',
            city: addr.city || '',
            state: addr.state || '',
            zip: addr.zip || '',
          });

          setNotifications({
            messages: data.notifications?.messages ?? true,
            profileViews: data.notifications?.profileViews ?? true,
            announcements: data.notifications?.announcements ?? true,
          });

          if (isScout) {
            setVerifiedSchool(data.school || recruiterData?.school || '');
            setStaffTitle(data.staffTitle || '');
            setDivision(data.division || '');
            if (data.board) {
              setScoutBoard({
                priority: Array.isArray(data.board.priority) ? data.board.priority : [],
                interested: Array.isArray(data.board.interested) ? data.board.interested : [],
                pass: Array.isArray(data.board.pass) ? data.board.pass : [],
              });
            }
            if (data.notes && typeof data.notes === 'object') {
              setScoutNotes(data.notes);
            }
          }

          if (isParent) {
            setSecondaryEmail(data.secondaryEmail || '');
          }
        } else {
          // Graceful fallback prefill before first save
          const fallbackAddr = linkedAthlete?.familyAddress || {};
          setContact({
            name: isScout
              ? recruiterData?.name || ''
              : isParent
              ? linkedAthlete?.guardianName || familyData?.name || ''
              : linkedAthlete?.name || familyData?.name || '',
            phone: isScout
              ? recruiterData?.phone || ''
              : isParent
              ? linkedAthlete?.guardianPhone || ''
              : linkedAthlete?.athletePhone || '',
            street: fallbackAddr.street || fallbackAddr.address || '',
            city: fallbackAddr.city || linkedAthlete?.city || '',
            state: fallbackAddr.state || linkedAthlete?.state || '',
            zip: fallbackAddr.zip || '',
          });
          if (isScout) {
            setVerifiedSchool(recruiterData?.school || '');
            setStaffTitle(recruiterData?.staffTitle || '');
            setDivision(recruiterData?.division || '');
          }
        }
      } catch (err) {
        console.error('Error loading account document:', err);
      } finally {
        if (active) setLoadingProfile(false);
      }
    };

    loadAccountDoc();
    return () => {
      active = false;
    };
  }, [db, appId, uid, isScout, isFamily, isParent, recruiterData, familyData, linkedAthlete]);

  const getDashboardPath = () => {
    if (isScout) return '/scout';
    if (isParent) return '/parent';
    if (isAthlete) return '/athlete';
    if (authRole === 'admin') return '/admin';
    return '/';
  };

  const roleTheme = useMemo(() => {
    if (isScout) {
      return {
        label: 'College Scout Account',
        accent: '#1c7ed6',
        badgeText: 'text-[#1c7ed6]',
        Icon: Building,
      };
    }
    if (isParent) {
      return {
        label: 'Parent / Guardian Account',
        accent: '#059669',
        badgeText: 'text-emerald-400',
        Icon: Shield,
      };
    }
    if (isAthlete) {
      return {
        label: 'Athlete Account',
        accent: '#8b5cf6',
        badgeText: 'text-violet-400',
        Icon: Trophy,
      };
    }
    return {
      label: 'Admin Account',
      accent: '#d6336c',
      badgeText: 'text-pink-400',
      Icon: Lock,
    };
  }, [isScout, isParent, isAthlete]);

  const targetCollection = isScout ? 'recruiters' : 'families';

  // --- SAVE CONTACT INFORMATION ---
  const handleSaveContact = async (e) => {
    e.preventDefault();
    if (!db || !appId || !uid) {
      setContactStatus({
        type: 'error',
        text: 'Unable to save: missing active account session.',
      });
      return;
    }

    setSavingContact(true);
    setContactStatus(null);
    try {
      const payload = {
        name: contact.name.trim(),
        phone: contact.phone.trim(),
        address: {
          street: contact.street.trim(),
          city: contact.city.trim(),
          state: contact.state.trim().toUpperCase(),
          zip: contact.zip.trim(),
        },
        email: primaryEmail,
        updatedAt: Date.now(),
      };

      await setDoc(
        doc(db, 'artifacts', appId, 'public', 'data', targetCollection, uid),
        payload,
        { merge: true }
      );

      // Keep local context & sessionStorage in sync
      if (isScout && recruiterData) {
        const updated = {
          ...recruiterData,
          name: payload.name || recruiterData.name,
          phone: payload.phone,
          address: payload.address,
        };
        setRecruiterData(updated);
        sessionStorage.setItem('dna_recruiter_data', JSON.stringify(updated));
      } else if (isFamily && familyData) {
        const updated = {
          ...familyData,
          name: payload.name || familyData.name,
          phone: payload.phone,
          address: payload.address,
        };
        setFamilyData(updated);
        sessionStorage.setItem('dna_family_data', JSON.stringify(updated));
      }

      setContactStatus({
        type: 'success',
        text: 'Contact information saved successfully.',
      });
    } catch (err) {
      setContactStatus({
        type: 'error',
        text: err?.message || 'Failed to save contact information.',
      });
    } finally {
      setSavingContact(false);
    }
  };

  // --- SAVE PARENT SECONDARY EMAIL ---
  const handleSaveParentSettings = async (e) => {
    e.preventDefault();
    if (!db || !appId || !uid) return;
    setSavingRolePanel(true);
    setRoleStatus(null);
    try {
      await setDoc(
        doc(db, 'artifacts', appId, 'public', 'data', 'families', uid),
        {
          secondaryEmail: secondaryEmail.trim(),
          updatedAt: Date.now(),
        },
        { merge: true }
      );
      setRoleStatus({
        type: 'success',
        text: 'Secondary guardian email updated.',
      });
    } catch (err) {
      setRoleStatus({
        type: 'error',
        text: err?.message || 'Could not save parent preferences.',
      });
    } finally {
      setSavingRolePanel(false);
    }
  };

  // --- TOGGLE ATHLETE PUBLIC PROFILE VISIBILITY ---
  const handleToggleProfileVisibility = async () => {
    if (!db || !appId || !linkedAthlete?.id) return;
    const nextHidden = !profileHidden;
    setTogglingVisibility(true);
    setRoleStatus(null);
    try {
      await updateDoc(
        doc(db, 'artifacts', appId, 'public', 'data', 'players', linkedAthlete.id),
        { profileHidden: nextHidden }
      );
      setProfileHiddenOverride(nextHidden);
      setRoleStatus({
        type: 'success',
        text: nextHidden
          ? 'Your profile is now hidden from public leaderboard listings.'
          : 'Your profile is now publicly visible to coaches and fans.',
      });
    } catch (err) {
      setRoleStatus({
        type: 'error',
        text: err?.message || 'Could not update public profile visibility.',
      });
    } finally {
      setTogglingVisibility(false);
    }
  };

  // --- SAVE SCOUT STAFF TITLE & DIVISION ---
  const handleSaveScoutDetails = async (e) => {
    e.preventDefault();
    if (!db || !appId || !uid) return;
    setSavingRolePanel(true);
    setRoleStatus(null);
    try {
      const payload = {
        staffTitle: staffTitle.trim(),
        division,
        updatedAt: Date.now(),
      };
      await setDoc(
        doc(db, 'artifacts', appId, 'public', 'data', 'recruiters', uid),
        payload,
        { merge: true }
      );

      if (recruiterData) {
        const updated = { ...recruiterData, ...payload };
        setRecruiterData(updated);
        sessionStorage.setItem('dna_recruiter_data', JSON.stringify(updated));
      }

      setRoleStatus({
        type: 'success',
        text: 'Program staff title and division saved.',
      });
    } catch (err) {
      setRoleStatus({
        type: 'error',
        text: err?.message || 'Failed to update scout staff details.',
      });
    } finally {
      setSavingRolePanel(false);
    }
  };

  // --- SAVE EMAIL NOTIFICATION PREFERENCES ---
  const handleSaveNotifications = async (e) => {
    e.preventDefault();
    if (!db || !appId || !uid) return;
    setSavingNotifications(true);
    setNotifStatus(null);
    try {
      await setDoc(
        doc(db, 'artifacts', appId, 'public', 'data', targetCollection, uid),
        {
          notifications: {
            messages: Boolean(notifications.messages),
            profileViews: Boolean(notifications.profileViews),
            announcements: Boolean(notifications.announcements),
          },
          updatedAt: Date.now(),
        },
        { merge: true }
      );
      setNotifStatus({
        type: 'success',
        text: 'Email notification preferences updated.',
      });
    } catch (err) {
      setNotifStatus({
        type: 'error',
        text: err?.message || 'Failed to save notification preferences.',
      });
    } finally {
      setSavingNotifications(false);
    }
  };

  // --- SECURITY: UPDATE PASSWORD ---
  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    setSecurityStatus(null);

    if (!currentPassword || !newPassword || !confirmPassword) {
      setSecurityStatus({
        type: 'error',
        text: 'Please complete all password fields.',
      });
      return;
    }
    if (newPassword.length < 6) {
      setSecurityStatus({
        type: 'error',
        text: 'New password must be at least 6 characters long.',
      });
      return;
    }
    if (newPassword !== confirmPassword) {
      setSecurityStatus({
        type: 'error',
        text: 'New password and confirmation do not match.',
      });
      return;
    }

    const authInstance = app ? getAuth(app) : null;
    const activeUser = authInstance?.currentUser;
    if (!activeUser || !activeUser.email) {
      setSecurityStatus({
        type: 'error',
        text: 'Active Firebase Auth session not found. Please sign in again.',
      });
      return;
    }

    setUpdatingPassword(true);
    try {
      const credential = EmailAuthProvider.credential(
        activeUser.email,
        currentPassword
      );
      await reauthenticateWithCredential(activeUser, credential);
      await updatePassword(activeUser, newPassword);

      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setSecurityStatus({
        type: 'success',
        text: 'Your password has been updated successfully.',
      });
    } catch (err) {
      setSecurityStatus({
        type: 'error',
        text: formatAuthError(err),
      });
    } finally {
      setUpdatingPassword(false);
    }
  };

  // --- SECURITY: PASSWORD RESET EMAIL FALLBACK ---
  const handleSendPasswordReset = async () => {
    if (!app || !primaryEmail) {
      setSecurityStatus({
        type: 'error',
        text: 'No primary login email found for this account.',
      });
      return;
    }

    setSendingReset(true);
    setSecurityStatus(null);
    try {
      const authInstance = getAuth(app);
      await sendPasswordResetEmail(authInstance, primaryEmail);
      setSecurityStatus({
        type: 'success',
        text: `Password reset email sent to ${primaryEmail}. Check your inbox and spam folder.`,
      });
    } catch (err) {
      setSecurityStatus({
        type: 'error',
        text: formatAuthError(err),
      });
    } finally {
      setSendingReset(false);
    }
  };

  // --- SCOUT 1-CLICK CSV BACKUP (BOARD + PRIVATE NOTES) ---
  const handleExportScoutBackup = () => {
    const csvEscape = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;

    const headers = [
      'Name',
      'Position',
      'Class',
      'Board Status',
      'DNA Score',
      'Commitment Status',
      'High School',
      'Club Team',
      'City',
      'State',
      'GPA',
      'SAT',
      '40-Yd',
      '5-10-5 Shuttle',
      'L-Drill',
      'Max Speed',
      'Broad Jump',
      'Catching %',
      'Throwing %',
      'Flag Pull %',
      'Film Link',
      'Guardian Email',
      'Twitter',
      'HS Coach',
      'Club Coach',
      'Private Scout Notes',
    ];

    const buildRow = (p, boardLabel) => {
      const committedSchool = Array.isArray(p.offers)
        ? p.offers.find(
            (o) => String(o?.type || '').toLowerCase() === 'committed'
          )?.school || 'Uncommitted'
        : 'Uncommitted';

      return [
        p.name || '',
        p.primaryPos || '',
        p.gradYear || '',
        boardLabel,
        p.dnaScore || '',
        committedSchool,
        p.highSchool || '',
        p.clubTeam || '',
        p.city || '',
        p.state || '',
        p.gpa || '',
        p.sat || '',
        p.metrics?.sprint || '',
        p.metrics?.shuttle || '',
        p.metrics?.lDrill || '',
        p.metrics?.mph || '',
        p.metrics?.broad || '',
        p.metrics?.catching || '',
        p.metrics?.throwing || '',
        p.metrics?.flag || p.metrics?.flagPullingPct || '',
        p.hudlLink || p.youtubeLink || p.instagramReelsUrl || '',
        p.guardianEmail || '',
        p.twitter || '',
        [
          p.coachReferences?.hsName,
          p.coachReferences?.hsEmail,
          p.coachReferences?.hsPhone,
        ]
          .filter(Boolean)
          .join(' | '),
        [
          p.coachReferences?.clubName,
          p.coachReferences?.clubEmail,
          p.coachReferences?.clubPhone,
        ]
          .filter(Boolean)
          .join(' | '),
        scoutNotes[p.id] || '',
      ];
    };

    const includedIds = new Set();
    const rows = [];

    const appendGroup = (ids, label) => {
      (ids || []).forEach((id) => {
        if (includedIds.has(id)) return;
        const p = (players || []).find((pl) => pl.id === id);
        if (p) {
          includedIds.add(id);
          rows.push(buildRow(p, label));
        }
      });
    };

    appendGroup(scoutBoard.priority, 'Priority');
    appendGroup(scoutBoard.interested, 'Interested');
    appendGroup(scoutBoard.pass, 'Pass');

    // Also include any athletes with private notes who aren't in a board column
    Object.entries(scoutNotes || {}).forEach(([playerId, noteText]) => {
      if (!noteText || !String(noteText).trim() || includedIds.has(playerId)) {
        return;
      }
      const p = (players || []).find((pl) => pl.id === playerId);
      if (p) {
        includedIds.add(playerId);
        rows.push(buildRow(p, 'Private Note Only'));
      }
    });

    const csv = [
      headers.map(csvEscape).join(','),
      ...rows.map((r) => r.map(csvEscape).join(',')),
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `DNA_Scout_Backup_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);

    setExportStatus({
      type: 'success',
      text: `CSV backup downloaded with ${rows.length} ${
        rows.length === 1 ? 'prospect' : 'prospects'
      } (recruiting board & private notes).`,
    });
  };

  // --- RE-AUTHENTICATION HELPER FOR AUTH DELETION ---
  const reauthenticateActiveUser = async () => {
    const authInstance = app ? getAuth(app) : null;
    const activeUser = authInstance?.currentUser;
    if (!activeUser || !activeUser.email) {
      throw new Error(
        'No active Firebase Authentication session found. Please sign in again.'
      );
    }
    if (!dangerPassword) {
      throw new Error(
        'Please enter your current password in the Danger Zone to verify your identity before deleting your account.'
      );
    }
    const credential = EmailAuthProvider.credential(
      activeUser.email,
      dangerPassword
    );
    await reauthenticateWithCredential(activeUser, credential);
    return activeUser;
  };

  // --- FAMILY OPTION 1: DELETE PUBLIC PROFILE ONLY ---
  const handleDeletePublicProfileOnly = async () => {
    setDangerStatus(null);
    if (!linkedAthlete?.id || !db) {
      setDangerStatus({
        type: 'error',
        text: 'No linked public athlete profile was found to delete.',
      });
      return;
    }

    const confirmed = window.confirm(
      `PERMANENT ACTION: Are you sure you want to permanently delete ${linkedAthlete.name}'s public athlete profile from DNA Flag Ratings? Your login credentials will remain active. This cannot be undone.`
    );
    if (!confirmed) return;

    setDeletingAction('profile_only');
    try {
      await deleteDoc(
        doc(db, 'artifacts', appId, 'public', 'data', 'players', linkedAthlete.id)
      );
      localStorage.removeItem(`dna_checklist_${linkedAthlete.id}`);
      setDangerStatus({
        type: 'success',
        text: `${linkedAthlete.name}'s public athlete profile has been permanently deleted.`,
      });
    } catch (err) {
      setDangerStatus({
        type: 'error',
        text: err?.message || 'Error deleting public athlete profile.',
      });
    } finally {
      setDeletingAction(null);
    }
  };

  // --- FAMILY OPTIONS 2 & 3: DELETE LOGIN ONLY OR COMPLETE ACCOUNT & PROFILE ---
  const handleDeleteFamilyAccount = async (alsoDeleteProfile) => {
    setDangerStatus(null);
    if (!dangerPassword) {
      setDangerStatus({
        type: 'error',
        text: 'Please enter your current password below to confirm account deletion.',
      });
      return;
    }

    const confirmMsg =
      alsoDeleteProfile && linkedAthlete
        ? `PERMANENT ACTION: This will permanently delete ${linkedAthlete.name}'s public athlete profile AND your login account (${primaryEmail}). This cannot be undone. Continue?`
        : `PERMANENT ACTION: This will permanently delete your login account (${primaryEmail}) while leaving the public athlete profile intact. This cannot be undone. Continue?`;

    if (!window.confirm(confirmMsg)) return;

    setDeletingAction(alsoDeleteProfile ? 'complete' : 'login_only');
    try {
      // 1. Re-authenticate BEFORE deleting any Firestore records
      const activeUser = await reauthenticateActiveUser();

      // 2. Optionally delete linked athlete profile
      if (alsoDeleteProfile && linkedAthlete?.id && db) {
        await deleteDoc(
          doc(db, 'artifacts', appId, 'public', 'data', 'players', linkedAthlete.id)
        );
        localStorage.removeItem(`dna_checklist_${linkedAthlete.id}`);
      }

      // 3. Delete user document from 'families'
      if (db && activeUser.uid) {
        await deleteDoc(
          doc(db, 'artifacts', appId, 'public', 'data', 'families', activeUser.uid)
        ).catch(() => {});
      }

      // 4. Delete Firebase Auth user
      await deleteUser(activeUser);

      if (onLogout) await onLogout();
      navigate('/');
    } catch (err) {
      setDangerStatus({
        type: 'error',
        text: formatAuthError(err),
      });
    } finally {
      setDeletingAction(null);
    }
  };

  // --- SCOUT: PERMANENTLY DELETE SCOUT ACCOUNT ---
  const handleDeleteScoutAccount = async () => {
    setDangerStatus(null);
    if (!dangerPassword) {
      setDangerStatus({
        type: 'error',
        text: 'Please enter your current password below to confirm scout account deletion.',
      });
      return;
    }

    const confirmed = window.confirm(
      `PERMANENT ACTION: Are you sure you want to permanently delete your Scout Account (${primaryEmail}) and Recruiting Board? Make sure you have exported a CSV backup first. This cannot be undone.`
    );
    if (!confirmed) return;

    setDeletingAction('scout');
    try {
      // 1. Re-authenticate BEFORE removing Firestore document
      const activeUser = await reauthenticateActiveUser();

      // 2. Delete scout document from 'recruiters'
      if (db && activeUser.uid) {
        await deleteDoc(
          doc(db, 'artifacts', appId, 'public', 'data', 'recruiters', activeUser.uid)
        ).catch(() => {});
      }

      // 3. Delete Firebase Auth user
      await deleteUser(activeUser);

      if (onLogout) await onLogout();
      navigate('/');
    } catch (err) {
      setDangerStatus({
        type: 'error',
        text: formatAuthError(err),
      });
    } finally {
      setDeletingAction(null);
    }
  };

  const RoleIcon = roleTheme.Icon;
  const inputClasses =
    'w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-medium text-slate-900 focus:outline-none focus:border-[#1c7ed6] focus:bg-white transition-all';
  const labelClasses =
    'text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block mb-1.5';

  const savedBoardCount =
    scoutBoard.priority.length +
    scoutBoard.interested.length +
    scoutBoard.pass.length;
  const savedNotesCount = Object.values(scoutNotes || {}).filter(
    (v) => v && String(v).trim()
  ).length;

  return (
    <div className="max-w-5xl mx-auto p-4 py-8 animate-in fade-in">
      {/* TOP PORTAL HEADER */}
      <div
        className="bg-slate-900 rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8 border border-slate-800"
        style={{ borderTop: `4px solid ${roleTheme.accent}` }}
      >
        <div className="flex items-center gap-4 sm:gap-5">
          <div className="p-3.5 sm:p-4 bg-white/10 rounded-2xl shrink-0">
            <Settings size={26} className="text-white" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`text-[10px] font-extrabold uppercase tracking-widest flex items-center gap-1.5 ${roleTheme.badgeText}`}
              >
                <RoleIcon size={12} /> {roleTheme.label}
              </span>
            </div>
            <h1
              className="text-2xl sm:text-3xl font-extrabold text-white uppercase tracking-tight mt-0.5"
              style={displayFont}
            >
              Account Settings
            </h1>
            <p className="text-xs font-semibold text-slate-400 mt-1">
              {primaryEmail || 'Manage your profile, preferences, and security'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => navigate(getDashboardPath())}
            className="text-xs font-bold text-white border border-slate-700 bg-slate-800 hover:bg-slate-700 px-4 py-2.5 rounded-full uppercase tracking-wider flex items-center gap-2 transition-colors"
          >
            <ArrowLeft size={14} /> Back to Dashboard
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="text-xs font-bold text-rose-400 border border-rose-400/30 bg-rose-400/10 px-5 py-2.5 rounded-full hover:bg-rose-500 hover:text-white transition-colors uppercase tracking-wider flex items-center gap-1.5"
          >
            <LogOut size={13} /> Sign Out
          </button>
        </div>
      </div>

      {loadingProfile ? (
        <div className="bg-white rounded-3xl border border-slate-100 p-16 text-center shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
          <Loader2 size={32} className="animate-spin text-[#1c7ed6] mx-auto mb-3" />
          <p className="text-xs font-extrabold uppercase tracking-widest text-slate-400">
            Loading Account Profile...
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {/* 1. CONTACT INFORMATION FORM */}
          <section className="bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 overflow-hidden">
            <div className="p-6 sm:p-7 border-b border-slate-100 flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-blue-50 text-[#1c7ed6] flex items-center justify-center shrink-0">
                <User size={20} />
              </div>
              <div>
                <h2
                  className="text-lg font-extrabold text-slate-900 uppercase tracking-tight"
                  style={displayFont}
                >
                  Contact Information
                </h2>
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">
                  Personal Details &amp; Mailing Address
                </p>
              </div>
            </div>

            <form onSubmit={handleSaveContact} className="p-6 sm:p-7 space-y-5">
              <StatusBanner status={contactStatus} />

              {/* Read-Only Primary Login Email */}
              <div>
                <label className={labelClasses}>
                  Primary Login Email (Verified Auth Account)
                </label>
                <div className="relative">
                  <Mail
                    size={16}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="email"
                    readOnly
                    disabled
                    value={primaryEmail}
                    className="w-full bg-slate-100 border border-slate-200 rounded-xl pl-10 pr-24 py-2.5 text-sm font-semibold text-slate-500 cursor-not-allowed"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[9px] font-black uppercase tracking-widest bg-slate-200 text-slate-600 px-2.5 py-1 rounded-full">
                    Read-Only
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelClasses}>Full Name</label>
                  <input
                    type="text"
                    placeholder="Enter full name"
                    value={contact.name}
                    onChange={(e) =>
                      setContact((prev) => ({ ...prev, name: e.target.value }))
                    }
                    className={inputClasses}
                  />
                </div>
                <div>
                  <label className={labelClasses}>Phone Number</label>
                  <div className="relative">
                    <Phone
                      size={15}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      type="tel"
                      placeholder="(555) 123-4567"
                      value={contact.phone}
                      onChange={(e) =>
                        setContact((prev) => ({ ...prev, phone: e.target.value }))
                      }
                      className={`${inputClasses} pl-10`}
                    />
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 space-y-4">
                <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-slate-500">
                  <MapPin size={13} className="text-[#1c7ed6]" /> Address
                </div>
                <div>
                  <label className={labelClasses}>Street Address</label>
                  <input
                    type="text"
                    placeholder="123 Main Street"
                    value={contact.street}
                    onChange={(e) =>
                      setContact((prev) => ({ ...prev, street: e.target.value }))
                    }
                    className={inputClasses}
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-6 gap-4">
                  <div className="sm:col-span-3">
                    <label className={labelClasses}>City</label>
                    <input
                      type="text"
                      placeholder="City"
                      value={contact.city}
                      onChange={(e) =>
                        setContact((prev) => ({ ...prev, city: e.target.value }))
                      }
                      className={inputClasses}
                    />
                  </div>
                  <div className="sm:col-span-1">
                    <label className={labelClasses}>State</label>
                    <input
                      type="text"
                      maxLength={2}
                      placeholder="NJ"
                      value={contact.state}
                      onChange={(e) =>
                        setContact((prev) => ({
                          ...prev,
                          state: e.target.value.toUpperCase(),
                        }))
                      }
                      className={`${inputClasses} uppercase`}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className={labelClasses}>ZIP Code</label>
                    <input
                      type="text"
                      maxLength={10}
                      placeholder="07001"
                      value={contact.zip}
                      onChange={(e) =>
                        setContact((prev) => ({ ...prev, zip: e.target.value }))
                      }
                      className={inputClasses}
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={savingContact || (!isScout && !isFamily)}
                  className="bg-[#1c7ed6] hover:bg-blue-600 disabled:bg-slate-300 text-white font-bold px-6 py-3 rounded-xl uppercase tracking-wider text-xs flex items-center gap-2 shadow-sm transition-colors"
                >
                  {savingContact ? (
                    <Loader2 size={15} className="animate-spin" />
                  ) : (
                    <Save size={15} />
                  )}
                  Save Contact Info
                </button>
              </div>
            </form>
          </section>

          {/* 2. ROLE-SPECIFIC PANEL */}
          {(isParent || isAthlete || isScout) && (
            <section className="bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 overflow-hidden">
              <div className="p-6 sm:p-7 border-b border-slate-100 flex items-center gap-3.5">
                <div
                  className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
                    isScout
                      ? 'bg-blue-50 text-[#1c7ed6]'
                      : isParent
                      ? 'bg-emerald-50 text-emerald-600'
                      : 'bg-violet-50 text-violet-600'
                  }`}
                >
                  <RoleIcon size={20} />
                </div>
                <div>
                  <h2
                    className="text-lg font-extrabold text-slate-900 uppercase tracking-tight"
                    style={displayFont}
                  >
                    {isParent && 'Parent & Family Linking'}
                    {isAthlete && 'Athlete Compliance & Privacy'}
                    {isScout && 'Verified College Program Details'}
                  </h2>
                  <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">
                    {isParent && 'Linked Athlete Profile & Secondary Contact'}
                    {isAthlete && 'Guardian Compliance & Public Leaderboard Visibility'}
                    {isScout && 'University Affiliation & Coaching Staff Role'}
                  </p>
                </div>
              </div>

              <div className="p-6 sm:p-7 space-y-5">
                <StatusBanner status={roleStatus} />

                {/* PARENT PANEL */}
                {isParent && (
                  <form onSubmit={handleSaveParentSettings} className="space-y-5">
                    <div className="bg-emerald-50/60 border border-emerald-200 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      {linkedAthlete ? (
                        <>
                          <div className="flex items-center gap-4">
                            <img
                              src={
                                linkedAthlete.avatar ||
                                `https://api.dicebear.com/7.x/avataaars/svg?seed=${linkedAthlete.name}`
                              }
                              alt={linkedAthlete.name}
                              className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-sm shrink-0"
                            />
                            <div>
                              <span className="text-[10px] font-black uppercase tracking-widest text-emerald-700 block">
                                Linked Athlete Profile
                              </span>
                              <p
                                className="text-lg font-extrabold text-slate-900 uppercase tracking-tight"
                                style={displayFont}
                              >
                                {linkedAthlete.name}
                              </p>
                              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mt-0.5">
                                {linkedAthlete.primaryPos || 'ATH'} • Class of{' '}
                                {linkedAthlete.gradYear || 'N/A'}
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => navigate(`/player/${linkedAthlete.id}`)}
                            className="self-start sm:self-center text-xs font-extrabold uppercase tracking-wider bg-white hover:bg-emerald-600 text-emerald-700 hover:text-white border border-emerald-200 px-4 py-2 rounded-xl flex items-center gap-1.5 transition-colors"
                          >
                            View Profile <ExternalLink size={13} />
                          </button>
                        </>
                      ) : (
                        <div>
                          <span className="text-[10px] font-black uppercase tracking-widest text-amber-700 block">
                            No Athlete Linked
                          </span>
                          <p className="text-xs font-semibold text-slate-600 mt-1">
                            We could not find an athlete profile linked to {primaryEmail}. Contact your DNA coach for assistance.
                          </p>
                        </div>
                      )}
                    </div>

                    <div>
                      <label className={labelClasses}>
                        Secondary Guardian Email (Optional)
                      </label>
                      <div className="relative">
                        <Mail
                          size={15}
                          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                        />
                        <input
                          type="email"
                          placeholder="co-parent@example.com"
                          value={secondaryEmail}
                          onChange={(e) => setSecondaryEmail(e.target.value)}
                          className={`${inputClasses} pl-10`}
                        />
                      </div>
                      <p className="text-[11px] text-slate-400 font-medium mt-1.5">
                        Optional secondary parent/guardian email for family contact records.
                      </p>
                    </div>

                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={savingRolePanel}
                        className="bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white font-bold px-6 py-3 rounded-xl uppercase tracking-wider text-xs flex items-center gap-2 shadow-sm transition-colors"
                      >
                        {savingRolePanel ? (
                          <Loader2 size={15} className="animate-spin" />
                        ) : (
                          <Save size={15} />
                        )}
                        Save Family Settings
                      </button>
                    </div>
                  </form>
                )}

                {/* ATHLETE PANEL */}
                {isAthlete && (
                  <div className="space-y-5">
                    <div>
                      <label className={labelClasses}>
                        Guardian Compliance Email on File
                      </label>
                      <div className="relative">
                        <Shield
                          size={16}
                          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-emerald-500"
                        />
                        <input
                          type="text"
                          readOnly
                          disabled
                          value={
                            linkedAthlete?.guardianEmail ||
                            'No guardian email currently on file'
                          }
                          className="w-full bg-slate-100 border border-slate-200 rounded-xl pl-10 pr-24 py-2.5 text-sm font-semibold text-slate-600 cursor-not-allowed"
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[9px] font-black uppercase tracking-widest bg-emerald-100 text-emerald-700 px-2.5 py-1 rounded-full">
                          Compliance
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 font-medium mt-1.5">
                        Required for NCAA/NAIA recruiting communication safety. All scout messages are moderated by your verified guardian.
                      </p>
                    </div>

                    <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex items-start gap-3.5">
                        <div
                          className={`p-2.5 rounded-xl shrink-0 ${
                            profileHidden
                              ? 'bg-amber-100 text-amber-700'
                              : 'bg-emerald-100 text-emerald-700'
                          }`}
                        >
                          {profileHidden ? <EyeOff size={18} /> : <Eye size={18} />}
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3
                              className="text-sm font-extrabold text-slate-900 uppercase tracking-tight"
                              style={displayFont}
                            >
                              Public Profile Visibility
                            </h3>
                            <span
                              className={`text-[9px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-full ${
                                profileHidden
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-emerald-100 text-emerald-800'
                              }`}
                            >
                              {profileHidden ? 'Hidden' : 'Publicly Visible'}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 font-medium mt-1 leading-relaxed">
                            {profileHidden
                              ? 'Your athlete profile is currently hidden (profileHidden = true). Toggle on to appear publicly on leaderboards and search.'
                              : 'Your athlete profile is publicly visible to verified college coaches and visitors. Toggle off to hide your profile.'}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        role="switch"
                        aria-checked={!profileHidden}
                        disabled={togglingVisibility || !linkedAthlete?.id}
                        onClick={handleToggleProfileVisibility}
                        className={`w-14 h-8 rounded-full transition-colors p-1 shrink-0 flex items-center ${
                          !profileHidden ? 'bg-violet-600' : 'bg-slate-300'
                        } ${
                          togglingVisibility || !linkedAthlete?.id
                            ? 'opacity-50 cursor-not-allowed'
                            : 'cursor-pointer'
                        }`}
                        title="Toggle Public Profile Visibility"
                      >
                        <span
                          className={`w-6 h-6 rounded-full bg-white shadow-sm transition-transform flex items-center justify-center ${
                            !profileHidden ? 'translate-x-6' : 'translate-x-0'
                          }`}
                        >
                          {togglingVisibility && (
                            <Loader2 size={12} className="animate-spin text-slate-500" />
                          )}
                        </span>
                      </button>
                    </div>
                  </div>
                )}

                {/* SCOUT PANEL */}
                {isScout && (
                  <form onSubmit={handleSaveScoutDetails} className="space-y-5">
                    <div>
                      <label className={labelClasses}>Verified University / Program</label>
                      <div className="relative">
                        <Building
                          size={16}
                          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#1c7ed6]"
                        />
                        <input
                          type="text"
                          readOnly
                          disabled
                          value={verifiedSchool || 'Verified College Program'}
                          className="w-full bg-slate-100 border border-slate-200 rounded-xl pl-10 pr-28 py-2.5 text-sm font-bold text-slate-700 cursor-not-allowed"
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[9px] font-black uppercase tracking-widest bg-blue-100 text-[#1c7ed6] px-2.5 py-1 rounded-full">
                          Verified .EDU
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className={labelClasses}>Coaching / Staff Title</label>
                        <input
                          type="text"
                          placeholder="e.g. Head Coach, Recruiting Coordinator"
                          value={staffTitle}
                          onChange={(e) => setStaffTitle(e.target.value)}
                          className={inputClasses}
                        />
                      </div>
                      <div>
                        <label className={labelClasses}>Athletic Division</label>
                        <select
                          value={division}
                          onChange={(e) => setDivision(e.target.value)}
                          className={`${inputClasses} cursor-pointer`}
                        >
                          <option value="">-- Select Division --</option>
                          {DIVISIONS.map((div) => (
                            <option key={div} value={div}>
                              {div}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={savingRolePanel}
                        className="bg-[#1c7ed6] hover:bg-blue-600 disabled:bg-slate-300 text-white font-bold px-6 py-3 rounded-xl uppercase tracking-wider text-xs flex items-center gap-2 shadow-sm transition-colors"
                      >
                        {savingRolePanel ? (
                          <Loader2 size={15} className="animate-spin" />
                        ) : (
                          <Save size={15} />
                        )}
                        Save Program Details
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </section>
          )}

          {/* 3. EMAIL NOTIFICATION PREFERENCES */}
          <section className="bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 overflow-hidden">
            <div className="p-6 sm:p-7 border-b border-slate-100 flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-pink-50 text-[#d6336c] flex items-center justify-center shrink-0">
                <Bell size={20} />
              </div>
              <div>
                <h2
                  className="text-lg font-extrabold text-slate-900 uppercase tracking-tight"
                  style={displayFont}
                >
                  Email Notification Preferences
                </h2>
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">
                  Choose Which Recruiting Alerts You Receive
                </p>
              </div>
            </div>

            <form onSubmit={handleSaveNotifications} className="p-6 sm:p-7 space-y-5">
              <StatusBanner status={notifStatus} />

              <div className="space-y-3">
                {[
                  {
                    key: 'messages',
                    title: 'Direct Messages & Compliance Alerts',
                    desc: 'Receive email notifications when new recruiting messages or approval requests arrive.',
                  },
                  {
                    key: 'profileViews',
                    title: 'Profile Views & Recruiting Activity',
                    desc: 'Get notified when verified college scouts view a profile or update recruiting interest.',
                  },
                  {
                    key: 'announcements',
                    title: 'DNA Platform Announcements & Camps',
                    desc: 'Stay updated on official verification clinics, prospect days, and new platform features.',
                  },
                ].map((item) => (
                  <label
                    key={item.key}
                    className="flex items-start gap-3.5 p-4 rounded-2xl bg-slate-50 hover:bg-slate-100/80 border border-slate-200/80 cursor-pointer transition-colors"
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(notifications[item.key])}
                      onChange={(e) =>
                        setNotifications((prev) => ({
                          ...prev,
                          [item.key]: e.target.checked,
                        }))
                      }
                      className="mt-1 w-4 h-4 rounded border-slate-300 text-[#1c7ed6] focus:ring-[#1c7ed6] cursor-pointer"
                    />
                    <div>
                      <span
                        className="block text-sm font-extrabold text-slate-900 uppercase tracking-tight"
                        style={displayFont}
                      >
                        {item.title}
                      </span>
                      <span className="block text-xs text-slate-500 font-medium mt-0.5">
                        {item.desc}
                      </span>
                    </div>
                  </label>
                ))}
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={savingNotifications || (!isScout && !isFamily)}
                  className="bg-slate-900 hover:bg-[#1c7ed6] disabled:bg-slate-300 text-white font-bold px-6 py-3 rounded-xl uppercase tracking-wider text-xs flex items-center gap-2 shadow-sm transition-colors"
                >
                  {savingNotifications ? (
                    <Loader2 size={15} className="animate-spin" />
                  ) : (
                    <Save size={15} />
                  )}
                  Save Preferences
                </button>
              </div>
            </form>
          </section>

          {/* 4. SECURITY & PASSWORD CHANGE */}
          <section className="bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 overflow-hidden">
            <div className="p-6 sm:p-7 border-b border-slate-100 flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-slate-100 text-slate-800 flex items-center justify-center shrink-0">
                <KeyRound size={20} />
              </div>
              <div>
                <h2
                  className="text-lg font-extrabold text-slate-900 uppercase tracking-tight"
                  style={displayFont}
                >
                  Security &amp; Password
                </h2>
                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">
                  Update Your Login Password or Request a Reset Link
                </p>
              </div>
            </div>

            <div className="p-6 sm:p-7 space-y-6">
              <StatusBanner status={securityStatus} />

              <form onSubmit={handleUpdatePassword} className="space-y-4">
                <div>
                  <label className={labelClasses}>Current Password</label>
                  <div className="relative">
                    <Lock
                      size={15}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      type="password"
                      autoComplete="current-password"
                      placeholder="Enter your current password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className={`${inputClasses} pl-10`}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelClasses}>New Password</label>
                    <input
                      type="password"
                      autoComplete="new-password"
                      placeholder="At least 6 characters"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className={inputClasses}
                    />
                  </div>
                  <div>
                    <label className={labelClasses}>Confirm New Password</label>
                    <input
                      type="password"
                      autoComplete="new-password"
                      placeholder="Re-enter new password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className={inputClasses}
                    />
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    onClick={handleSendPasswordReset}
                    disabled={sendingReset || !primaryEmail}
                    className="text-xs font-extrabold uppercase tracking-wider text-[#1c7ed6] hover:text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 px-4 py-3 rounded-xl flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
                  >
                    {sendingReset ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : (
                      <Mail size={14} />
                    )}
                    Send Password Reset Email
                  </button>

                  <button
                    type="submit"
                    disabled={updatingPassword}
                    className="bg-slate-900 hover:bg-[#1c7ed6] disabled:bg-slate-300 text-white font-bold px-6 py-3 rounded-xl uppercase tracking-wider text-xs flex items-center justify-center gap-2 shadow-sm transition-colors"
                  >
                    {updatingPassword ? (
                      <Loader2 size={15} className="animate-spin" />
                    ) : (
                      <KeyRound size={15} />
                    )}
                    Update Password
                  </button>
                </div>
              </form>
            </div>
          </section>

          {/* 5. CENTRALIZED DANGER ZONE (DELETION) */}
          {(isFamily || isScout) && (
            <section className="bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border-2 border-rose-200 overflow-hidden">
              <div className="bg-rose-600 text-white p-6 sm:p-7 flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
                  <AlertTriangle size={22} />
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-rose-200 block">
                    Irreversible Account Actions
                  </span>
                  <h2
                    className="text-xl font-extrabold uppercase tracking-tight"
                    style={displayFont}
                  >
                    Danger Zone
                  </h2>
                </div>
              </div>

              <div className="p-6 sm:p-7 space-y-6">
                <StatusBanner status={dangerStatus} />
                <StatusBanner status={exportStatus} />

                {/* Password Re-Authentication Input */}
                <div className="bg-rose-50/70 border border-rose-200 rounded-2xl p-5">
                  <label className="text-[10px] font-black text-rose-900 uppercase tracking-widest block mb-2">
                    Re-Authenticate With Current Password (Required to Delete Login Account)
                  </label>
                  <div className="relative max-w-md">
                    <Lock
                      size={15}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-rose-400"
                    />
                    <input
                      type="password"
                      autoComplete="current-password"
                      placeholder="Enter your current password to unlock deletion"
                      value={dangerPassword}
                      onChange={(e) => setDangerPassword(e.target.value)}
                      className="w-full bg-white border border-rose-200 rounded-xl pl-10 pr-4 py-2.5 text-sm font-medium text-slate-900 focus:outline-none focus:border-rose-500 transition-all"
                    />
                  </div>
                  <p className="text-[11px] text-rose-800/80 font-medium mt-2">
                    For your protection, Firebase requires verifying your current password before permanently deleting your authentication account.
                  </p>
                </div>

                {/* PARENTS / ATHLETES: 3 DELETION OPTIONS */}
                {isFamily && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Option 1: Delete Public Profile Only */}
                    <div className="border border-slate-200 rounded-2xl p-5 bg-slate-50 flex flex-col justify-between gap-4">
                      <div>
                        <span className="text-[9px] font-black uppercase tracking-widest text-amber-700 bg-amber-100 px-2.5 py-0.5 rounded-full">
                          Option 1
                        </span>
                        <h3
                          className="text-base font-extrabold uppercase text-slate-900 mt-2.5"
                          style={displayFont}
                        >
                          Delete Public Profile Only
                        </h3>
                        <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                          {linkedAthlete
                            ? `Permanently removes ${linkedAthlete.name}'s public scouting profile and metrics from leaderboards, while keeping your login active.`
                            : 'No linked public athlete profile is currently attached to this account.'}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleDeletePublicProfileOnly}
                        disabled={Boolean(deletingAction) || !linkedAthlete}
                        className="w-full bg-rose-100 hover:bg-rose-200 disabled:opacity-50 text-rose-800 font-bold py-3 px-4 rounded-xl uppercase tracking-wider text-[11px] flex items-center justify-center gap-1.5 transition-colors"
                      >
                        {deletingAction === 'profile_only' ? (
                          <Loader2 size={14} className="animate-spin" />
                        ) : (
                          <>
                            <Trash2 size={14} /> Delete Public Profile Only
                          </>
                        )}
                      </button>
                    </div>

                    {/* Option 2: Delete Login Only */}
                    <div className="border border-slate-200 rounded-2xl p-5 bg-slate-50 flex flex-col justify-between gap-4">
                      <div>
                        <span className="text-[9px] font-black uppercase tracking-widest text-slate-600 bg-slate-200 px-2.5 py-0.5 rounded-full">
                          Option 2
                        </span>
                        <h3
                          className="text-base font-extrabold uppercase text-slate-900 mt-2.5"
                          style={displayFont}
                        >
                          Delete Login Only
                        </h3>
                        <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                          Permanently removes your login credentials ({primaryEmail}) and account record, while leaving the athlete&apos;s public profile intact.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteFamilyAccount(false)}
                        disabled={Boolean(deletingAction)}
                        className="w-full bg-slate-900 hover:bg-rose-600 disabled:opacity-50 text-white font-bold py-3 px-4 rounded-xl uppercase tracking-wider text-[11px] flex items-center justify-center gap-1.5 transition-colors"
                      >
                        {deletingAction === 'login_only' ? (
                          <Loader2 size={14} className="animate-spin" />
                        ) : (
                          <>
                            <Trash2 size={14} /> Delete Login Only
                          </>
                        )}
                      </button>
                    </div>

                    {/* Option 3: Delete Complete Account & Profile */}
                    <div className="border border-rose-200 rounded-2xl p-5 bg-rose-50/50 flex flex-col justify-between gap-4">
                      <div>
                        <span className="text-[9px] font-black uppercase tracking-widest text-rose-700 bg-rose-200 px-2.5 py-0.5 rounded-full">
                          Option 3
                        </span>
                        <h3
                          className="text-base font-extrabold uppercase text-rose-950 mt-2.5"
                          style={displayFont}
                        >
                          Delete Complete Account &amp; Profile
                        </h3>
                        <p className="text-xs text-rose-800 mt-1.5 leading-relaxed">
                          Permanently removes both your login account and{' '}
                          {linkedAthlete
                            ? `${linkedAthlete.name}'s public scouting profile`
                            : 'associated profile data'}
                          . Cannot be undone.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteFamilyAccount(true)}
                        disabled={Boolean(deletingAction)}
                        className="w-full bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white font-bold py-3 px-4 rounded-xl uppercase tracking-wider text-[11px] flex items-center justify-center gap-1.5 shadow-sm transition-colors"
                      >
                        {deletingAction === 'complete' ? (
                          <Loader2 size={14} className="animate-spin" />
                        ) : (
                          <>
                            <Trash2 size={14} /> Delete Complete Account &amp; Profile
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {/* SCOUTS: CSV BACKUP + PERMANENT DELETE */}
                {isScout && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* 1-Click CSV Backup */}
                    <div className="border border-slate-200 rounded-2xl p-5 bg-slate-50 flex flex-col justify-between gap-4">
                      <div>
                        <span className="text-[9px] font-black uppercase tracking-widest text-[#1c7ed6] bg-blue-100 px-2.5 py-0.5 rounded-full">
                          Recommended First
                        </span>
                        <h3
                          className="text-base font-extrabold uppercase text-slate-900 mt-2.5"
                          style={displayFont}
                        >
                          Export Recruiting Board &amp; Notes
                        </h3>
                        <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                          Download a complete CSV backup of your recruiting board (
                          <strong className="text-slate-700">{savedBoardCount}</strong>{' '}
                          saved prospects) and private staff notes (
                          <strong className="text-slate-700">{savedNotesCount}</strong>{' '}
                          notes) before closing your account.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleExportScoutBackup}
                        className="w-full bg-slate-900 hover:bg-[#1c7ed6] text-white font-bold py-3 px-4 rounded-xl uppercase tracking-wider text-xs flex items-center justify-center gap-2 transition-colors shadow-sm"
                      >
                        <Download size={15} /> Export CSV Backup
                      </button>
                    </div>

                    {/* Permanent Scout Account Deletion */}
                    <div className="border border-rose-200 rounded-2xl p-5 bg-rose-50/50 flex flex-col justify-between gap-4">
                      <div>
                        <span className="text-[9px] font-black uppercase tracking-widest text-rose-700 bg-rose-200 px-2.5 py-0.5 rounded-full">
                          Permanent Action
                        </span>
                        <h3
                          className="text-base font-extrabold uppercase text-rose-950 mt-2.5"
                          style={displayFont}
                        >
                          Delete Scout Account
                        </h3>
                        <p className="text-xs text-rose-800 mt-1.5 leading-relaxed">
                          Permanently removes your verified scout credentials (
                          {primaryEmail}), recruiting board, and private staff notes.
                          This cannot be undone.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleDeleteScoutAccount}
                        disabled={Boolean(deletingAction)}
                        className="w-full bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white font-bold py-3 px-4 rounded-xl uppercase tracking-wider text-xs flex items-center justify-center gap-2 shadow-sm transition-colors"
                      >
                        {deletingAction === 'scout' ? (
                          <Loader2 size={15} className="animate-spin" />
                        ) : (
                          <>
                            <Trash2 size={15} /> Permanently Delete Scout Account
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
};
