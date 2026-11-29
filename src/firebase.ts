import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  signOut,
  onAuthStateChanged,
  type User
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDoc,
  getDocFromServer,
  setDoc,
  deleteDoc,
  writeBatch,
  serverTimestamp,
  collection,
  query,
  where,
  onSnapshot,
  type Unsubscribe
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import {
  type EducationItem,
  type ExperienceItem,
  type FamilyItem,
  type PendingChangeRequest,
  type PendingRegistration,
  type PoliceMember,
  type TrainingItem
} from './data/dupmpSeedData';
import { normalizeDumkiUnion, toEnglishDigits, validateTenDigitBp } from './utils/policeFormatters';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export const SUPER_ADMIN_EMAIL = 'police.dumki@gmail.com';
export const FIREBASE_CONFIG_META = {
  projectId: firebaseConfig.projectId,
  authDomain: firebaseConfig.authDomain,
  firestoreDatabaseId: firebaseConfig.firestoreDatabaseId
};

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write'
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid ?? null,
      email: auth.currentUser?.email ?? null,
      emailVerified: auth.currentUser?.emailVerified ?? null,
      isAnonymous: auth.currentUser?.isAnonymous ?? null,
      tenantId: auth.currentUser?.tenantId ?? null,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email
        })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
      return false;
    }
    return true;
  }
}

void testConnection();

export function bpToAuthEmail(bpNumber: string): string {
  const digits = toEnglishDigits(bpNumber).replace(/\D/g, '').padStart(10, '0').slice(0, 10);
  return `bp${digits}@dupmp.local`;
}

export function authEmailToBp(email: string | null | undefined): string {
  if (!email) return '';
  const match = /^bp(\d{10})@dupmp\.local$/i.exec(email.trim());
  return match ? match[1] : '';
}

export function isActiveMemberUser(user: User | null): boolean {
  if (!user) return false;
  return Boolean(user.emailVerified || authEmailToBp(user.email));
}

export function isSuperAdminUser(user: User | null): boolean {
  if (!user || !user.emailVerified) return false;
  return (user.email || '').toLowerCase() === SUPER_ADMIN_EMAIL;
}

export async function signInWithGooglePopup(): Promise<User> {
  const cred = await signInWithPopup(auth, googleProvider);
  return cred.user;
}

export async function signInWithBpPassword(bpInput: string, password: string): Promise<User> {
  const check = validateTenDigitBp(bpInput);
  if (!check.valid) {
    throw new Error(check.error || 'সঠিক ১০ ডিজিটের বিপি নম্বর দিন।');
  }
  const email = bpToAuthEmail(check.sanitized);
  const cred = await signInWithEmailAndPassword(auth, email, password);
  return cred.user;
}

export async function registerWithBpPassword(
  bpInput: string,
  nameBn: string,
  password: string
): Promise<User> {
  const check = validateTenDigitBp(bpInput);
  if (!check.valid) {
    throw new Error(check.error || 'সঠিক ১০ ডিজিটের বিপি নম্বর দিন।');
  }
  const cleanName = String(nameBn || '').trim();
  if (!cleanName) {
    throw new Error('আপনার বাংলা নাম লিখুন।');
  }
  if (!password || password.length < 6) {
    throw new Error('পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।');
  }
  const email = bpToAuthEmail(check.sanitized);
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  try {
    await updateProfile(cred.user, { displayName: cleanName.slice(0, 120) });
  } catch {
    // Non-critical display name update
  }
  return cred.user;
}

export async function signOutFirebase(): Promise<void> {
  await signOut(auth);
}

export { onAuthStateChanged };

function clip(val: unknown, maxLen: number): string {
  return String(val ?? '').trim().slice(0, maxLen);
}

function sanitizeArray<T extends object>(arr: T[] | undefined, maxItems = 30): T[] {
  if (!Array.isArray(arr)) return [];
  return arr
    .filter((item): item is T => typeof item === 'object' && item !== null)
    .slice(0, maxItems)
    .map((item) => {
      const clean: Record<string, string> = {};
      for (const [k, v] of Object.entries(item)) {
        clean[k] = clip(v, 160);
      }
      return clean as T;
    });
}

export function sanitizeMemberPayload(member: PoliceMember): Record<string, unknown> {
  const digits = toEnglishDigits(String(member.bpNumber || '')).replace(/\D/g, '');
  const padded = digits.length < 10 ? digits.padStart(10, '0') : digits.slice(0, 10);
  const bpCheck = validateTenDigitBp(padded);
  const bpNumber = bpCheck.valid ? bpCheck.sanitized : padded;

  const validStatuses: Array<PoliceMember['accountStatus']> = [
    'চাকুরীরত',
    'পিআরএল',
    'অবসরপ্রাপ্ত',
    'সাময়িক বরখাস্ত'
  ];
  const accountStatus = validStatuses.includes(member.accountStatus)
    ? member.accountStatus
    : 'চাকুরীরত';

  const gender: 'পুরুষ' | 'মহিলা' = member.gender === 'মহিলা' ? 'মহিলা' : 'পুরুষ';
  const rank = clip(member.rank, 80) || 'কনস্টেবল';
  const rawMobile = clip(toEnglishDigits(member.mobile || ''), 32);
  const mobile = rawMobile.length >= 6 ? rawMobile : '01700000000';

  const payload: Record<string, unknown> = {
    bpNumber,
    brushNo: clip(member.brushNo, 64) || '-',
    nameBn: clip(member.nameBn, 160) || 'অজ্ঞাত সদস্য',
    nameEn: clip(member.nameEn, 160),
    rank,
    designation: clip(member.designation, 80) || rank,
    mainUnit: clip(member.mainUnit, 120) || 'জেলা পুলিশ, পটুয়াখালী',
    unit: clip(member.unit, 120) || 'দুমকি থানা',
    subUnit: clip(member.subUnit, 120),
    mobile,
    gender,
    bloodGroup: clip(member.bloodGroup, 10),
    permUnion: clip(normalizeDumkiUnion(member.permUnion), 80) || '১নং পাংগাশিয়া',
    permThana: clip(member.permThana, 60) || 'দুমকি',
    permDistrict: clip(member.permDistrict, 60) || 'পটুয়াখালী',
    permVillage: clip(member.permVillage, 160),
    presentDistrict: clip(member.presentDistrict, 80),
    presentThana: clip(member.presentThana, 80),
    presentUnion: clip(member.presentUnion, 80),
    recruitmentDate: clip(member.recruitmentDate, 32),
    unitJoinDate: clip(member.unitJoinDate, 32),
    dob: clip(member.dob, 32),
    nid: clip(member.nid, 40),
    fatherName: clip(member.fatherName, 160),
    motherName: clip(member.motherName, 160),
    accountStatus,
    education: sanitizeArray<EducationItem>(member.education, 30),
    family: sanitizeArray<FamilyItem>(member.family, 30),
    training: sanitizeArray<TrainingItem>(member.training, 30),
    experience: sanitizeArray<ExperienceItem>(member.experience, 30)
  };

  if (member.photoDataUrl && member.photoDataUrl.length <= 720000) {
    payload.photoDataUrl = member.photoDataUrl;
  }

  return payload;
}

export function buildPublicMemberPayload(
  sanitized: Record<string, unknown>,
  ownerUid: string
): Record<string, unknown> {
  return {
    bpNumber: sanitized.bpNumber,
    brushNo: sanitized.brushNo,
    nameBn: sanitized.nameBn,
    nameEn: sanitized.nameEn,
    rank: sanitized.rank,
    mainUnit: sanitized.mainUnit,
    unit: sanitized.unit,
    subUnit: sanitized.subUnit,
    gender: sanitized.gender,
    bloodGroup: sanitized.bloodGroup,
    permUnion: sanitized.permUnion,
    permThana: sanitized.permThana,
    permDistrict: sanitized.permDistrict,
    recruitmentDate: sanitized.recruitmentDate,
    unitJoinDate: sanitized.unitJoinDate,
    accountStatus: sanitized.accountStatus,
    ownerUid: clip(ownerUid, 128),
    updatedAt: serverTimestamp()
  };
}

export async function ensureUserProfile(user: User): Promise<'super_admin' | 'admin' | 'member'> {
  const userRef = doc(db, 'users', user.uid);
  const superAdmin = isSuperAdminUser(user);
  const bpFromEmail = authEmailToBp(user.email);
  let role: 'super_admin' | 'admin' | 'member' = superAdmin ? 'super_admin' : 'member';

  if (!superAdmin) {
    try {
      const adminSnap = await getDoc(doc(db, 'admins', user.uid));
      if (adminSnap.exists()) role = 'admin';
    } catch {
      // Non-admins cannot see other admin docs; keep 'member'
    }
  }

  try {
    const snap = await getDoc(userRef);
    if (!snap.exists()) {
      await setDoc(userRef, {
        uid: user.uid,
        email: clip(user.email || '', 160),
        displayName: clip(user.displayName || (bpFromEmail ? `BP ${bpFromEmail}` : user.email) || 'Member', 120),
        role,
        linkedBp: bpFromEmail,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    } else if (superAdmin && snap.data()?.role !== 'super_admin') {
      const existingData = snap.data() || {};
      await setDoc(userRef, {
        uid: user.uid,
        email: clip(user.email || existingData.email || '', 160),
        displayName: clip(existingData.displayName || user.displayName || user.email || 'Member', 120),
        role: 'super_admin',
        linkedBp: typeof existingData.linkedBp === 'string' ? existingData.linkedBp : bpFromEmail,
        createdAt: existingData.createdAt || serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${user.uid}`);
  }
  return role;
}

export function subscribeAdminMembers(
  onData: (members: PoliceMember[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  return onSnapshot(
    collection(db, 'members'),
    (snap) => {
      const list = snap.docs.map((d) => d.data() as PoliceMember);
      onData(list);
    },
    (err) => {
      try {
        handleFirestoreError(err, OperationType.LIST, 'members');
      } catch (wrapped) {
        onError(wrapped as Error);
      }
    }
  );
}

export function subscribePublicMembers(
  onData: (members: PoliceMember[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const q = query(
    collection(db, 'membersPublic'),
    where('accountStatus', 'in', ['চাকুরীরত', 'পিআরএল', 'অবসরপ্রাপ্ত', 'সাময়িক বরখাস্ত'])
  );
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => {
        const data = d.data();
        return {
          bpNumber: String(data.bpNumber || d.id),
          brushNo: String(data.brushNo || '-'),
          nameBn: String(data.nameBn || ''),
          nameEn: String(data.nameEn || ''),
          rank: String(data.rank || ''),
          designation: String(data.rank || ''),
          mainUnit: String(data.mainUnit || ''),
          unit: String(data.unit || ''),
          subUnit: String(data.subUnit || ''),
          mobile: '*** (গোপনীয়)',
          gender: (data.gender === 'মহিলা' ? 'মহিলা' : 'পুরুষ') as 'পুরুষ' | 'মহিলা',
          bloodGroup: String(data.bloodGroup || ''),
          permUnion: String(data.permUnion || ''),
          permThana: String(data.permThana || 'দুমকি'),
          permDistrict: String(data.permDistrict || 'পটুয়াখালী'),
          permVillage: '',
          presentDistrict: '',
          presentThana: '',
          presentUnion: '',
          recruitmentDate: String(data.recruitmentDate || ''),
          unitJoinDate: String(data.unitJoinDate || ''),
          dob: '',
          nid: '',
          fatherName: '',
          motherName: '',
          accountStatus: (data.accountStatus || 'চাকুরীরত') as PoliceMember['accountStatus']
        };
      });
      onData(list);
    },
    (err) => {
      try {
        handleFirestoreError(err, OperationType.LIST, 'membersPublic');
      } catch (wrapped) {
        onError(wrapped as Error);
      }
    }
  );
}

export function subscribeOwnMember(
  uid: string,
  onData: (members: PoliceMember[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const q = query(collection(db, 'members'), where('ownerUid', '==', uid));
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => d.data() as PoliceMember));
    },
    (err) => {
      try {
        handleFirestoreError(err, OperationType.LIST, 'members');
      } catch (wrapped) {
        onError(wrapped as Error);
      }
    }
  );
}

export function subscribePendingRegistrations(
  isAdmin: boolean,
  uid: string,
  onData: (items: PendingRegistration[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const q = isAdmin
    ? query(collection(db, 'pendingRegistrations'), where('status', '==', 'pending'))
    : query(collection(db, 'pendingRegistrations'), where('ownerUid', '==', uid));
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs
        .map((d) => d.data() as PendingRegistration & { status?: string })
        .filter((it) => !it.status || it.status === 'pending');
      onData(items);
    },
    (err) => {
      try {
        handleFirestoreError(err, OperationType.LIST, 'pendingRegistrations');
      } catch (wrapped) {
        onError(wrapped as Error);
      }
    }
  );
}

export function subscribePendingChanges(
  isAdmin: boolean,
  uid: string,
  onData: (items: PendingChangeRequest[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const q = isAdmin
    ? query(collection(db, 'pendingChangeRequests'), where('status', '==', 'pending'))
    : query(collection(db, 'pendingChangeRequests'), where('ownerUid', '==', uid));
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs
        .map((d) => d.data() as PendingChangeRequest & { status?: string })
        .filter((it) => !it.status || it.status === 'pending');
      onData(items);
    },
    (err) => {
      try {
        handleFirestoreError(err, OperationType.LIST, 'pendingChangeRequests');
      } catch (wrapped) {
        onError(wrapped as Error);
      }
    }
  );
}

export async function upsertMemberAtomic(
  member: PoliceMember,
  ownerUid: string,
  isEdit: boolean
): Promise<void> {
  const clean = sanitizeMemberPayload(member);
  const bp = String(clean.bpNumber);
  const memberRef = doc(db, 'members', bp);
  const publicRef = doc(db, 'membersPublic', bp);
  try {
    const snap = await getDoc(memberRef);
    const exists = snap.exists();
    const existingData = exists ? snap.data() : null;
    const createdAtValue: unknown = existingData?.createdAt || serverTimestamp();
    const existingOwner = String(existingData?.ownerUid || ownerUid);
    if (!clean.photoDataUrl && typeof existingData?.photoDataUrl === 'string' && existingData.photoDataUrl) {
      clean.photoDataUrl = existingData.photoDataUrl;
    }

    const batch = writeBatch(db);
    batch.set(memberRef, {
      ...clean,
      ownerUid: clip(existingOwner, 128),
      createdAt: createdAtValue,
      updatedAt: serverTimestamp()
    });
    batch.set(publicRef, buildPublicMemberPayload(clean, existingOwner));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, isEdit ? OperationType.UPDATE : OperationType.CREATE, `members/${bp}`);
  }
}

export async function bulkImportMembersAtomic(
  members: PoliceMember[],
  ownerUid: string
): Promise<number> {
  const dedupedMap = new Map<string, Record<string, unknown>>();
  for (const m of members) {
    const clean = sanitizeMemberPayload(m);
    const bp = String(clean.bpNumber);
    if (/^\d{10}$/.test(bp)) {
      dedupedMap.set(bp, clean);
    }
  }

  const dedupedList = Array.from(dedupedMap.values());
  const CHUNK_SIZE = 200; // 200 members = 400 writes (<= 500 batch limit)
  let imported = 0;

  for (let i = 0; i < dedupedList.length; i += CHUNK_SIZE) {
    const slice = dedupedList.slice(i, i + CHUNK_SIZE);
    let existingSnaps;
    try {
      existingSnaps = await Promise.all(
        slice.map((clean) => getDoc(doc(db, 'members', String(clean.bpNumber))))
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, 'members (bulk import preflight)');
    }

    const batch = writeBatch(db);
    slice.forEach((clean, idx) => {
      const bp = String(clean.bpNumber);
      const snap = existingSnaps[idx];
      const existingData = snap.exists() ? snap.data() : null;
      const rowOwnerUid = String(existingData?.ownerUid || ownerUid);
      const createdAtValue: unknown = existingData?.createdAt || serverTimestamp();
      const rowPayload = { ...clean };
      if (!rowPayload.photoDataUrl && typeof existingData?.photoDataUrl === 'string' && existingData.photoDataUrl) {
        rowPayload.photoDataUrl = existingData.photoDataUrl;
      }

      batch.set(doc(db, 'members', bp), {
        ...rowPayload,
        ownerUid: clip(rowOwnerUid, 128),
        createdAt: createdAtValue,
        updatedAt: serverTimestamp()
      });
      batch.set(doc(db, 'membersPublic', bp), buildPublicMemberPayload(rowPayload, rowOwnerUid));
      imported += 1;
    });

    try {
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'members (bulk import)');
    }
  }
  return imported;
}

export async function deleteMemberAtomic(bpNumber: string): Promise<void> {
  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'members', bpNumber));
    batch.delete(doc(db, 'membersPublic', bpNumber));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `members/${bpNumber}`);
  }
}

export async function submitPendingRegistrationDoc(
  member: PoliceMember,
  ownerUid: string
): Promise<string> {
  const requestId = `REG-${Date.now()}-${Math.floor(Math.random() * 900 + 100)}`;
  const cleanMember = sanitizeMemberPayload(member);
  const nowLabel = new Date().toLocaleString('bn-BD', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
  try {
    await setDoc(doc(db, 'pendingRegistrations', requestId), {
      requestId,
      requestedAt: clip(nowLabel, 80),
      status: 'pending',
      ownerUid: clip(ownerUid, 128),
      member: cleanMember,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    return requestId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `pendingRegistrations/${requestId}`);
  }
}

export async function approvePendingRegistrationsAtomic(
  reqs: PendingRegistration[],
  fallbackAdminUid: string
): Promise<number> {
  if (reqs.length === 0) return 0;
  try {
    const batch = writeBatch(db);
    let count = 0;
    for (const req of reqs) {
      const clean = sanitizeMemberPayload(req.member);
      const bp = String(clean.bpNumber);
      const ownerUid = clip(req.ownerUid || fallbackAdminUid, 128);
      batch.set(doc(db, 'members', bp), {
        ...clean,
        ownerUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      batch.set(doc(db, 'membersPublic', bp), buildPublicMemberPayload(clean, ownerUid));
      batch.update(doc(db, 'pendingRegistrations', req.requestId), {
        status: 'approved',
        updatedAt: serverTimestamp()
      });
      count += 1;
    }
    await batch.commit();
    return count;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'pendingRegistrations (approve)');
  }
}

export async function rejectPendingRegistrationsAtomic(requestIds: string[]): Promise<void> {
  if (requestIds.length === 0) return;
  try {
    const batch = writeBatch(db);
    for (const reqId of requestIds) {
      batch.update(doc(db, 'pendingRegistrations', reqId), {
        status: 'rejected',
        updatedAt: serverTimestamp()
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, 'pendingRegistrations (reject)');
  }
}

export async function approveChangeRequestAtomic(
  req: PendingChangeRequest,
  updatedMember: PoliceMember,
  fallbackAdminUid: string
): Promise<void> {
  const clean = sanitizeMemberPayload(updatedMember);
  const bp = String(clean.bpNumber);
  const memberRef = doc(db, 'members', bp);
  try {
    const existingSnap = await getDoc(memberRef);
    const createdAtValue = existingSnap.exists()
      ? existingSnap.data().createdAt || serverTimestamp()
      : serverTimestamp();
    const ownerUid = existingSnap.exists()
      ? String(existingSnap.data().ownerUid || fallbackAdminUid)
      : fallbackAdminUid;

    const batch = writeBatch(db);
    batch.set(memberRef, {
      ...clean,
      ownerUid: clip(ownerUid, 128),
      createdAt: createdAtValue,
      updatedAt: serverTimestamp()
    });
    batch.set(doc(db, 'membersPublic', bp), buildPublicMemberPayload(clean, ownerUid));
    batch.update(doc(db, 'pendingChangeRequests', req.requestId), {
      status: 'approved',
      updatedAt: serverTimestamp()
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `pendingChangeRequests/${req.requestId}`);
  }
}

export async function rejectChangeRequestAtomic(requestId: string): Promise<void> {
  try {
    await setDoc(
      doc(db, 'pendingChangeRequests', requestId),
      {
        status: 'rejected',
        updatedAt: serverTimestamp()
      },
      { merge: true }
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `pendingChangeRequests/${requestId}`);
  }
}

export async function deletePendingChangeDoc(requestId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'pendingChangeRequests', requestId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `pendingChangeRequests/${requestId}`);
  }
}
