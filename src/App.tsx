import { useEffect, useState } from 'react';
import { type User } from 'firebase/auth';
import { AlertTriangle, CheckCircle2, Database, FileSpreadsheet, LogIn, ShieldCheck, Upload, X } from 'lucide-react';
import { TopBar, type ActiveTab } from './components/TopBar';
import { StatsDashboard } from './components/StatsDashboard';
import { MemberDirectory, type DirectoryFilters } from './components/MemberDirectory';
import { MemberEntryModal } from './components/MemberEntryModal';
import { PimsDetailModal } from './components/PimsDetailModal';
import { PendingApprovalsPanel } from './components/PendingApprovalsPanel';
import { PrintDossierPortal, type PrintJob } from './components/PrintDossierPortal';
import { CloudflareGuidePanel } from './components/CloudflareGuidePanel';
import { SheetCsvImportModal } from './components/SheetCsvImportModal';
import { LoginModal } from './components/LoginModal';
import {
  INITIAL_MEMBERS,
  INITIAL_PENDING_CHANGES,
  INITIAL_PENDING_REGISTRATIONS,
  type EducationItem,
  type ExperienceItem,
  type FamilyItem,
  type PendingChangeRequest,
  type PendingRegistration,
  type PoliceMember,
  type TrainingItem
} from './data/dupmpSeedData';
import {
  approveChangeRequestAtomic,
  approvePendingRegistrationsAtomic,
  auth,
  bulkImportMembersAtomic,
  deleteMemberAtomic,
  ensureUserProfile,
  isActiveMemberUser,
  onAuthStateChanged,
  rejectChangeRequestAtomic,
  rejectPendingRegistrationsAtomic,
  signOutFirebase,
  submitPendingRegistrationDoc,
  subscribeAdminMembers,
  subscribeOwnMember,
  subscribePendingChanges,
  subscribePendingRegistrations,
  subscribePublicMembers,
  SUPER_ADMIN_EMAIL,
  upsertMemberAtomic
} from './firebase';
import { normalizeDumkiUnion, toBanglaDigits, toEnglishDigits, validateTenDigitBp } from './utils/policeFormatters';

const THEME_STORAGE_KEY = 'DUMKI_DUPMP_THEME';
const MEMBERS_STORAGE_KEY = 'DUMKI_DUPMP_MEMBERS_V2';
const PENDING_STORAGE_KEY = 'DUMKI_DUPMP_PENDING_V1';
const PENDING_CHANGES_STORAGE_KEY = 'DUMKI_DUPMP_PENDING_CHG_V1';

const EMPTY_FILTERS: DirectoryFilters = {
  search: '',
  mainUnit: '',
  rank: '',
  gender: '',
  bloodGroup: '',
  permUnion: ''
};

function normalizeMemberRecord(member: PoliceMember): PoliceMember {
  const digits = toEnglishDigits(String(member.bpNumber || '')).replace(/\D/g, '');
  const padded = digits && digits.length < 10 ? digits.padStart(10, '0') : digits.slice(0, 10);
  const bpCheck = validateTenDigitBp(padded);
  return {
    ...member,
    bpNumber: bpCheck.valid ? bpCheck.sanitized : padded
  };
}

function parseChangeArray<T>(val: unknown): T[] | null {
  if (Array.isArray(val)) return val as T[];
  if (typeof val === 'string' && val.trim().startsWith('[')) {
    try {
      const parsed = JSON.parse(val);
      return Array.isArray(parsed) ? (parsed as T[]) : null;
    } catch {
      return null;
    }
  }
  return null;
}

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      return saved === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  // Firebase Auth state
  const [authReady, setAuthReady] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [userRole, setUserRole] = useState<'super_admin' | 'admin' | 'member'>('member');
  const [fatalError, setFatalError] = useState<Error | null>(null);

  // Local offline preview fallback state (used only when not signed in)
  const [localMembers, setLocalMembers] = useState<PoliceMember[]>(() => {
    try {
      const raw = localStorage.getItem(MEMBERS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map(normalizeMemberRecord);
        }
      }
    } catch {
      // Ignore storage parse failure
    }
    return INITIAL_MEMBERS.map(normalizeMemberRecord);
  });

  const [localPendingList, setLocalPendingList] = useState<PendingRegistration[]>(() => {
    try {
      const raw = localStorage.getItem(PENDING_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return parsed.map((p: PendingRegistration) => ({
            ...p,
            member: normalizeMemberRecord(p.member)
          }));
        }
      }
    } catch {
      // Ignore storage parse failure
    }
    return INITIAL_PENDING_REGISTRATIONS;
  });

  const [localPendingChanges, setLocalPendingChanges] = useState<PendingChangeRequest[]>(() => {
    try {
      const raw = localStorage.getItem(PENDING_CHANGES_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage parse failure
    }
    return INITIAL_PENDING_CHANGES;
  });

  // Live Firestore state (when signed in)
  const [fsMembers, setFsMembers] = useState<PoliceMember[]>([]);
  const [fsPublicMembers, setFsPublicMembers] = useState<PoliceMember[]>([]);
  const [fsOwnMembers, setFsOwnMembers] = useState<PoliceMember[]>([]);
  const [fsPendingList, setFsPendingList] = useState<PendingRegistration[]>([]);
  const [fsPendingChanges, setFsPendingChanges] = useState<PendingChangeRequest[]>([]);
  const [fsMembersLoaded, setFsMembersLoaded] = useState(false);

  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [filters, setFilters] = useState<DirectoryFilters>(EMPTY_FILTERS);
  const [selectedBps, setSelectedBps] = useState<string[]>([]);
  const [entryModalState, setEntryModalState] = useState<{ open: boolean; editing: PoliceMember | null }>({
    open: false,
    editing: null
  });
  const [detailMember, setDetailMember] = useState<PoliceMember | null>(null);
  const [deleteTargetBp, setDeleteTargetBp] = useState<string | null>(null);
  const [csvImportOpen, setCsvImportOpen] = useState(false);
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [printJob, setPrintJob] = useState<PrintJob | null>(null);
  const [toastMessage, setToastMessage] = useState<string>('');

  if (fatalError) {
    throw fatalError;
  }

  const isSignedIn = isActiveMemberUser(currentUser);
  const isAdmin = isSignedIn && (userRole === 'super_admin' || userRole === 'admin');
  // In signed-out preview mode, allow exploring UI locally; once signed in, use strict RBAC
  const canEditRecords = isSignedIn ? isAdmin : true;

  // Derived active lists (Firestore live when signed in, local preview when signed out)
  const members: PoliceMember[] = isSignedIn
    ? isAdmin
      ? fsMembers.map(normalizeMemberRecord)
      : (() => {
          const ownMap = new Map(fsOwnMembers.map((m) => [m.bpNumber, normalizeMemberRecord(m)]));
          const merged = fsPublicMembers.map((pub) => ownMap.get(pub.bpNumber) || normalizeMemberRecord(pub));
          ownMap.forEach((m, bp) => {
            if (!merged.some((x) => x.bpNumber === bp)) merged.push(m);
          });
          return merged;
        })()
    : localMembers;

  const pendingList: PendingRegistration[] = isSignedIn ? fsPendingList : localPendingList;
  const pendingChanges: PendingChangeRequest[] = isSignedIn ? fsPendingChanges : localPendingChanges;

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage write failure
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(MEMBERS_STORAGE_KEY, JSON.stringify(localMembers));
    } catch {
      // Ignore storage write failure
    }
  }, [localMembers]);

  useEffect(() => {
    try {
      localStorage.setItem(PENDING_STORAGE_KEY, JSON.stringify(localPendingList));
    } catch {
      // Ignore storage write failure
    }
  }, [localPendingList]);

  useEffect(() => {
    try {
      localStorage.setItem(PENDING_CHANGES_STORAGE_KEY, JSON.stringify(localPendingChanges));
    } catch {
      // Ignore storage write failure
    }
  }, [localPendingChanges]);

  // Firebase Auth listener
  useEffect(() => {
    const authFallbackTimer = window.setTimeout(() => {
      setAuthReady(true);
    }, 1500);

    const unsub = onAuthStateChanged(auth, async (user) => {
      window.clearTimeout(authFallbackTimer);
      setCurrentUser(user);
      if (isActiveMemberUser(user) && user) {
        try {
          const role = await ensureUserProfile(user);
          setUserRole(role);
        } catch (err) {
          setFatalError(err instanceof Error ? err : new Error(String(err)));
        }
      } else {
        setUserRole('member');
        setFsMembers([]);
        setFsPublicMembers([]);
        setFsOwnMembers([]);
        setFsPendingList([]);
        setFsPendingChanges([]);
        setFsMembersLoaded(false);
      }
      setAuthReady(true);
    });
    return () => {
      window.clearTimeout(authFallbackTimer);
      unsub();
    };
  }, []);

  // Firestore real-time listeners (strictly gated on authReady && verified/BP user)
  useEffect(() => {
    if (!authReady || !currentUser || !isActiveMemberUser(currentUser)) return;

    const unsubs: Array<() => void> = [];
    const uid = currentUser.uid;
    const adminMode = userRole === 'super_admin' || userRole === 'admin';

    if (adminMode) {
      unsubs.push(
        subscribeAdminMembers(
          (list) => {
            setFsMembers(list);
            setFsMembersLoaded(true);
          },
          (err) => setFatalError(err)
        )
      );
    } else {
      unsubs.push(
        subscribePublicMembers(
          (list) => {
            setFsPublicMembers(list);
            setFsMembersLoaded(true);
          },
          (err) => setFatalError(err)
        )
      );
      unsubs.push(
        subscribeOwnMember(
          uid,
          (list) => setFsOwnMembers(list),
          (err) => setFatalError(err)
        )
      );
    }

    unsubs.push(
      subscribePendingRegistrations(
        adminMode,
        uid,
        (items) => setFsPendingList(items),
        (err) => setFatalError(err)
      )
    );

    unsubs.push(
      subscribePendingChanges(
        adminMode,
        uid,
        (items) => setFsPendingChanges(items),
        (err) => setFatalError(err)
      )
    );

    return () => {
      unsubs.forEach((u) => u());
    };
  }, [authReady, currentUser, userRole]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? '' : prev));
    }, 4200);
  };

  const handleOpenLogin = () => {
    setLoginModalOpen(true);
  };

  const handleSignOut = async () => {
    try {
      await signOutFirebase();
      showToast('সফলভাবে লগআউট হয়েছে (অফলাইন প্রিভিউ মোডে)।');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'লগআউট করতে সমস্যা হয়েছে।');
    }
  };

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const handleFilterByUnion = (unionName: string) => {
    setFilters({ ...EMPTY_FILTERS, permUnion: unionName === 'অনির্ধারিত' ? '' : unionName });
    setActiveTab('directory');
  };

  const handleFilterByRank = (rank: string) => {
    setFilters({ ...EMPTY_FILTERS, rank });
    setActiveTab('directory');
  };

  const handleFilterByGender = (gender: 'পুরুষ' | 'মহিলা' | '') => {
    setFilters({ ...EMPTY_FILTERS, gender });
    setActiveTab('directory');
  };

  const handleSaveMember = async (savedMember: PoliceMember, isEdit: boolean) => {
    const normalized = normalizeMemberRecord(savedMember);

    if (isSignedIn && currentUser) {
      try {
        if (isAdmin) {
          await upsertMemberAtomic(normalized, currentUser.uid, isEdit);
          setEntryModalState({ open: false, editing: null });
          showToast(
            isEdit
              ? `বিপি ${normalized.bpNumber} (${normalized.nameBn})-এর তথ্য Firebase-এ হালনাগাদ হয়েছে।`
              : `নতুন সদস্য ${normalized.nameBn} (বিপি ${normalized.bpNumber}) Firebase-এ সংরক্ষিত হয়েছে।`
          );
        } else {
          await submitPendingRegistrationDoc(normalized, currentUser.uid);
          setEntryModalState({ open: false, editing: null });
          showToast(
            `আপনার নিবন্ধন আবেদন (বিপি ${normalized.bpNumber}) এডমিন অনুমোদনের জন্য পাঠানো হয়েছে।`
          );
        }
      } catch (err) {
        setFatalError(err instanceof Error ? err : new Error(String(err)));
      }
      return;
    }

    // Signed-out local preview mode
    setLocalMembers((prev) => {
      if (isEdit) {
        return prev.map((m) => (m.bpNumber === normalized.bpNumber ? normalized : m));
      }
      return [normalized, ...prev];
    });
    setEntryModalState({ open: false, editing: null });
    showToast(
      isEdit
        ? `বিপি ${normalized.bpNumber} (${normalized.nameBn})-এর তথ্য প্রিভিউতে হালনাগাদ হয়েছে।`
        : `নতুন সদস্য ${normalized.nameBn} (বিপি ${normalized.bpNumber}) প্রিভিউতে সংযুক্ত হয়েছে।`
    );
  };

  const confirmDeleteMember = async () => {
    if (!deleteTargetBp) return;
    const target = members.find((m) => m.bpNumber === deleteTargetBp);

    if (isSignedIn) {
      if (!isAdmin) {
        setDeleteTargetBp(null);
        showToast('সদস্য অপসারণের অনুমতি শুধুমাত্র এডমিনের।');
        return;
      }
      try {
        await deleteMemberAtomic(deleteTargetBp);
        setSelectedBps((prev) => prev.filter((bp) => bp !== deleteTargetBp));
        setDeleteTargetBp(null);
        showToast(`সদস্য ${target?.nameBn || deleteTargetBp}-কে Firebase থেকে অপসারণ করা হয়েছে।`);
      } catch (err) {
        setFatalError(err instanceof Error ? err : new Error(String(err)));
      }
      return;
    }

    setLocalMembers((prev) => prev.filter((m) => m.bpNumber !== deleteTargetBp));
    setSelectedBps((prev) => prev.filter((bp) => bp !== deleteTargetBp));
    setDeleteTargetBp(null);
    showToast(`সদস্য ${target?.nameBn || deleteTargetBp}-কে প্রিভিউ থেকে অপসারণ করা হয়েছে।`);
  };

  const handleToggleSelectBp = (bp: string) => {
    setSelectedBps((prev) =>
      prev.includes(bp) ? prev.filter((x) => x !== bp) : [...prev, bp]
    );
  };

  const handleToggleSelectAll = (bps: string[], checked: boolean) => {
    setSelectedBps((prev) => {
      if (checked) {
        const merged = new Set([...prev, ...bps]);
        return Array.from(merged);
      }
      const removeSet = new Set(bps);
      return prev.filter((bp) => !removeSet.has(bp));
    });
  };

  const handleDownloadServerPdf = (bps: string[], mode: 'pims' | 'roster') => {
    if (!bps || bps.length === 0) {
      setActiveTab('directory');
      showToast('সার্ভার PDF ডাউনলোডের জন্য নামের পাশের বক্সে টিক দিন।');
      return;
    }
    const lookup = new Map(members.map((m) => [m.bpNumber, m]));
    const matched = bps.map((bp) => lookup.get(bp)).filter((m): m is PoliceMember => Boolean(m));
    if (matched.length === 0) {
      showToast('নির্বাচিত কোনো সদস্য খুঁজে পাওয়া যায়নি।');
      return;
    }
    setPrintJob({ members: matched, mode });
    showToast(`${toBanglaDigits(matched.length)} জন সদস্যের PDF প্রিভিউ খোলা হয়েছে।`);
  };

  const handleOpenServerPdfFromTopBar = () => {
    if (activeTab === 'directory' && selectedBps.length > 0) {
      handleDownloadServerPdf(selectedBps, 'pims');
      return;
    }
    setActiveTab('directory');
    if (selectedBps.length > 0) {
      showToast(`${toBanglaDigits(selectedBps.length)} জন সদস্য মার্ক করা আছে — ডিরেক্টরির 'সার্ভার PDF ডাউনলোড' চাপুন।`);
    } else {
      showToast('সার্ভার PDF ডাউনলোডের জন্য সদস্যের নামের পাশের বক্সে টিক দিন।');
    }
  };

  const approveRequestsByIds = async (requestIds: string[]) => {
    const idSet = new Set(requestIds);
    const toApprove = pendingList.filter((p) => idSet.has(p.requestId));
    if (toApprove.length === 0) return;

    if (isSignedIn && currentUser) {
      if (!isAdmin) return;
      try {
        const count = await approvePendingRegistrationsAtomic(toApprove, currentUser.uid);
        showToast(`${toBanglaDigits(count)} টি আবেদন Firebase-এ অনুমোদিত হয়ে সদস্য যুক্ত হয়েছে।`);
      } catch (err) {
        setFatalError(err instanceof Error ? err : new Error(String(err)));
      }
      return;
    }

    const existingSet = new Set(localMembers.map((m) => m.bpNumber));
    const newlyAdded: PoliceMember[] = [];
    toApprove.forEach((req) => {
      const normalizedMember = normalizeMemberRecord(req.member);
      if (!existingSet.has(normalizedMember.bpNumber)) {
        existingSet.add(normalizedMember.bpNumber);
        newlyAdded.push(normalizedMember);
      }
    });

    if (newlyAdded.length > 0) {
      setLocalMembers((prev) => [...newlyAdded, ...prev]);
    }
    setLocalPendingList((prev) => prev.filter((p) => !idSet.has(p.requestId)));
    showToast(
      `${toBanglaDigits(newlyAdded.length)} টি আবেদন অনুমোদিত হয়ে সদস্য ডিরেক্টরিতে যুক্ত হয়েছে।`
    );
  };

  const rejectRequestsByIds = async (requestIds: string[]) => {
    if (requestIds.length === 0) return;
    if (isSignedIn) {
      if (!isAdmin) return;
      try {
        await rejectPendingRegistrationsAtomic(requestIds);
        showToast(`${toBanglaDigits(requestIds.length)} টি অপেক্ষমাণ আবেদন বাতিল করা হয়েছে।`);
      } catch (err) {
        setFatalError(err instanceof Error ? err : new Error(String(err)));
      }
      return;
    }

    const idSet = new Set(requestIds);
    const count = localPendingList.filter((p) => idSet.has(p.requestId)).length;
    if (count === 0) return;
    setLocalPendingList((prev) => prev.filter((p) => !idSet.has(p.requestId)));
    showToast(`${toBanglaDigits(count)} টি অপেক্ষমাণ আবেদন বাতিল করা হয়েছে।`);
  };

  const applyChangeToMember = (m: PoliceMember, req: PendingChangeRequest): PoliceMember => {
    const next: PoliceMember = { ...m };
    const after = req.after || {};
    if (typeof after.Mobile === 'string' && after.Mobile) next.mobile = after.Mobile;
    if (typeof after.Name_BN === 'string' && after.Name_BN) next.nameBn = after.Name_BN;
    if (typeof after.Name_EN === 'string' && after.Name_EN) next.nameEn = after.Name_EN;
    if (typeof after.Rank === 'string' && after.Rank) next.rank = after.Rank;
    if (typeof after.Main_Unit === 'string' && after.Main_Unit) next.mainUnit = after.Main_Unit;
    if (typeof after.Unit === 'string' && after.Unit) next.unit = after.Unit;
    if (typeof after.Sub_Unit === 'string') next.subUnit = after.Sub_Unit;
    if (typeof after.Blood_Group === 'string' && after.Blood_Group) next.bloodGroup = after.Blood_Group;
    if (typeof after.Perm_Union === 'string' && after.Perm_Union) {
      next.permUnion = normalizeDumkiUnion(after.Perm_Union);
    }

    const edu = parseChangeArray<EducationItem>(after.education ?? after.Education_JSON);
    if (edu) next.education = edu;
    const fam = parseChangeArray<FamilyItem>(after.family ?? after.Family_JSON);
    if (fam) next.family = fam;
    const trn = parseChangeArray<TrainingItem>(after.training ?? after.Training_JSON);
    if (trn) next.training = trn;
    const exp = parseChangeArray<ExperienceItem>(after.experience ?? after.Experience_JSON);
    if (exp) next.experience = exp;
    return next;
  };

  const handleApproveChangeRequest = async (requestId: string) => {
    const req = pendingChanges.find((c) => c.requestId === requestId);
    if (!req) return;
    const targetMember = members.find((m) => m.bpNumber === req.bpNumber);

    if (isSignedIn && currentUser) {
      if (!isAdmin || !targetMember) {
        showToast('সদস্যের মূল রেকর্ড পাওয়া যায়নি বা অনুমোদনের অনুমতি নেই।');
        return;
      }
      try {
        const updated = applyChangeToMember(targetMember, req);
        await approveChangeRequestAtomic(req, updated, currentUser.uid);
        showToast(`${req.memberName} (${req.bpNumber})-এর তথ্য পরিবর্তন অনুমোদিত হয়েছে।`);
      } catch (err) {
        setFatalError(err instanceof Error ? err : new Error(String(err)));
      }
      return;
    }

    setLocalMembers((prev) =>
      prev.map((m) => (m.bpNumber === req.bpNumber ? applyChangeToMember(m, req) : m))
    );
    setLocalPendingChanges((prev) => prev.filter((c) => c.requestId !== requestId));
    showToast(`${req.memberName} (${req.bpNumber})-এর তথ্য পরিবর্তন আবেদন অনুমোদিত হয়েছে।`);
  };

  const handleRejectChangeRequest = async (requestId: string) => {
    if (isSignedIn) {
      if (!isAdmin) return;
      try {
        await rejectChangeRequestAtomic(requestId);
        showToast('তথ্য পরিবর্তন আবেদন বাতিল করা হয়েছে।');
      } catch (err) {
        setFatalError(err instanceof Error ? err : new Error(String(err)));
      }
      return;
    }

    setLocalPendingChanges((prev) => prev.filter((c) => c.requestId !== requestId));
    showToast('তথ্য পরিবর্তন আবেদন বাতিল করা হয়েছে।');
  };

  const handleBulkCsvImport = async (importedRows: PoliceMember[]) => {
    if (isSignedIn && currentUser && isAdmin) {
      try {
        const count = await bulkImportMembersAtomic(importedRows, currentUser.uid);
        showToast(`${toBanglaDigits(count)} জন সদস্য Google Sheet CSV থেকে Firebase-এ ইমপোর্ট হয়েছে!`);
      } catch (err) {
        setFatalError(err instanceof Error ? err : new Error(String(err)));
      }
      return;
    }

    const existingMap = new Map(localMembers.map((m) => [m.bpNumber, m]));
    importedRows.forEach((m) => {
      const norm = normalizeMemberRecord(m);
      existingMap.set(norm.bpNumber, norm);
    });
    setLocalMembers(Array.from(existingMap.values()));
    showToast(`${toBanglaDigits(importedRows.length)} জন সদস্য CSV থেকে যুক্ত হয়েছে (Firebase-এ সংরক্ষণ করতে Google লগইন করুন)।`);
  };

  const handleSeedInitialData = async () => {
    if (!isSignedIn || !currentUser || !isAdmin) {
      showToast(`Firebase-এ নমুনা ডাটা তুলতে ${SUPER_ADMIN_EMAIL} দিয়ে Google লগইন করুন।`);
      return;
    }
    try {
      const count = await bulkImportMembersAtomic(INITIAL_MEMBERS, currentUser.uid);
      showToast(`${toBanglaDigits(count)} জন নমুনা সদস্য Firebase-এ সংযুক্ত হয়েছে।`);
    } catch (err) {
      setFatalError(err instanceof Error ? err : new Error(String(err)));
    }
  };

  const handleExportCsv = (rows: PoliceMember[]) => {
    const headers = [
      'ক্রমিক',
      'বিপি নং (১০ ডিজিট)',
      'ব্রাশ নং',
      'নাম (বাংলা)',
      'নাম (ইংরেজি)',
      'পদবী',
      'Main Unit',
      'কর্মস্থল',
      'Sub-Unit',
      'মোবাইল নং',
      'লিঙ্গ',
      'রক্তের গ্রুপ',
      'স্থায়ী ইউনিয়ন',
      'স্থায়ী থানা',
      'স্থায়ী জেলা',
      'চাকুরীতে যোগদান'
    ];
    const escapeCell = (val: string) => `"${String(val || '').replace(/"/g, '""')}"`;
    const csvLines = [
      headers.map(escapeCell).join(','),
      ...rows.map((m, idx) =>
        [
          String(idx + 1),
          `="${m.bpNumber}"`,
          m.brushNo || '-',
          m.nameBn,
          m.nameEn || '-',
          m.rank,
          m.mainUnit,
          m.unit,
          m.subUnit || '-',
          m.mobile,
          m.gender,
          m.bloodGroup || '-',
          normalizeDumkiUnion(m.permUnion) || m.permUnion,
          m.permThana,
          m.permDistrict,
          m.recruitmentDate
        ]
          .map(escapeCell)
          .join(',')
      )
    ];

    const blob = new Blob(['\uFEFF' + csvLines.join('\r\n')], {
      type: 'text/csv;charset=utf-8;'
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `DUPMP_Members_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    window.setTimeout(() => {
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }, 200);
    showToast(`${toBanglaDigits(rows.length)} জন সদস্যের তথ্য CSV ফাইল হিসেবে ডাউনলোড হয়েছে।`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-100 dark:bg-[#070d1b] text-slate-900 dark:text-slate-100 transition-colors">
      <TopBar
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onOpenNewMember={() => setEntryModalState({ open: true, editing: null })}
        onOpenServerPdf={handleOpenServerPdfFromTopBar}
        memberCount={members.length}
        pendingCount={pendingList.length + pendingChanges.length}
        userEmail={isSignedIn ? (currentUser?.email || null) : null}
        isAdmin={isAdmin}
        onSignIn={handleOpenLogin}
        onSignOut={handleSignOut}
      />

      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 max-w-md rounded-xl bg-slate-900 dark:bg-blue-950 text-white border border-amber-500/70 px-4 py-3 shadow-xl flex items-center gap-2.5 text-xs sm:text-sm font-semibold">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="flex-1">{toastMessage}</span>
          <button
            type="button"
            onClick={() => setToastMessage('')}
            className="text-slate-300 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <main className="flex-1 max-w-[1380px] w-full mx-auto px-4 sm:px-6 py-6 space-y-5">
        {/* Auth / Live Firebase Connection Banner */}
        {authReady && !isSignedIn && (
          <div className="rounded-xl border border-blue-300 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/40 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start sm:items-center gap-2.5 text-xs sm:text-sm text-blue-950 dark:text-blue-100">
              <Database className="w-4 h-4 text-blue-700 dark:text-amber-400 shrink-0 mt-0.5 sm:mt-0" />
              <span>
                বর্তমানে <strong>অফলাইন নমুনা মোড (৫ জন নমুনা সদস্য)</strong> দেখাচ্ছে। <strong>Firebase-এর সব লাইভ সদস্য (১৬+ জন)</strong> দেখতে আপনার <strong>বিপি নম্বর ও পাসওয়ার্ড</strong> দিয়ে লগইন করুন, আর এডমিন নিয়ন্ত্রণের জন্য <code className="font-mono font-bold">{SUPER_ADMIN_EMAIL}</code> দিয়ে প্রবেশ করুন।
              </span>
            </div>
            <button
              type="button"
              onClick={handleOpenLogin}
              className="px-3.5 py-2 rounded-lg bg-blue-900 hover:bg-blue-800 text-white text-xs font-bold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>বিপি / এডমিন লগইন</span>
            </button>
          </div>
        )}

        {/* Signed-in Admin Quick Setup Banner when Firestore members collection is empty */}
        {isSignedIn && isAdmin && fsMembersLoaded && fsMembers.length === 0 && (
          <div className="rounded-xl border border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/40 px-4 py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-start md:items-center gap-2.5 text-xs sm:text-sm text-emerald-950 dark:text-emerald-100">
              <ShieldCheck className="w-5 h-5 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5 md:mt-0" />
              <span>
                আপনার লাইভ <strong>Firebase</strong> ডাটাবেজ প্রস্তুত! আগের Google Sheet থেকে ডাউনলোড করা <strong>CSV</strong> ফাইল আপলোড করে ১৫ জনের তথ্য তুলুন অথবা নমুনা সদস্য যুক্ত করুন।
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setCsvImportOpen(true)}
                className="px-3.5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
                <span>Google Sheet (.csv) ইমপোর্ট</span>
              </button>
              <button
                type="button"
                onClick={handleSeedInitialData}
                className="px-3 py-2 rounded-lg bg-blue-900 hover:bg-blue-800 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>নমুনা ডাটা তুলুন</span>
              </button>
            </div>
          </div>
        )}

        {activeTab === 'dashboard' && (
          <StatsDashboard
            members={members}
            onFilterByUnion={handleFilterByUnion}
            onFilterByRank={handleFilterByRank}
            onFilterByGender={handleFilterByGender}
            onOpenDirectory={() => setActiveTab('directory')}
            onOpenGasExporter={() => setActiveTab('gas-export')}
          />
        )}

        {activeTab === 'directory' && (
          <MemberDirectory
            members={members}
            filters={filters}
            selectedBps={selectedBps}
            isAdmin={canEditRecords}
            onToggleSelectBp={handleToggleSelectBp}
            onToggleSelectAll={handleToggleSelectAll}
            onDownloadServerPdf={handleDownloadServerPdf}
            onChangeFilters={setFilters}
            onResetFilters={() => setFilters(EMPTY_FILTERS)}
            onViewMember={(m) => setDetailMember(m)}
            onEditMember={(m) => setEntryModalState({ open: true, editing: m })}
            onDeleteMember={(bp) => setDeleteTargetBp(bp)}
            onAddNew={() => setEntryModalState({ open: true, editing: null })}
            onExportCsv={handleExportCsv}
            onOpenCsvImport={() => setCsvImportOpen(true)}
          />
        )}

        {activeTab === 'pending' && (
          <PendingApprovalsPanel
            pendingList={pendingList}
            pendingChanges={pendingChanges}
            isAdmin={canEditRecords}
            onApproveOne={(id) => approveRequestsByIds([id])}
            onRejectOne={(id) => rejectRequestsByIds([id])}
            onBulkApprove={approveRequestsByIds}
            onBulkReject={rejectRequestsByIds}
            onApproveChange={handleApproveChangeRequest}
            onRejectChange={handleRejectChangeRequest}
          />
        )}

        {activeTab === 'gas-export' && (
          <CloudflareGuidePanel
            isAdmin={canEditRecords}
            isFirebaseLive={isSignedIn}
            memberCount={members.length}
            onOpenCsvImporter={() => setCsvImportOpen(true)}
            onSeedInitialData={handleSeedInitialData}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 py-4 px-4 sm:px-6 text-center text-xs text-slate-600 dark:text-slate-400">
        Dumki Upzila Police Member Portal (DUPMP) · পটুয়াখালী জেলা পুলিশ · দুমকি উপজেলা (১নং পাংগাশিয়া, ২নং লেবুখালী, ৩নং মুরাদিয়া, ৪নং আংগারিয়া, ৫নং শ্রীরামপুর)
      </footer>

      {entryModalState.open && (
        <MemberEntryModal
          initialMember={entryModalState.editing}
          existingBpNumbers={members.map((m) => m.bpNumber)}
          onClose={() => setEntryModalState({ open: false, editing: null })}
          onSave={handleSaveMember}
        />
      )}

      {csvImportOpen && (
        <SheetCsvImportModal
          onClose={() => setCsvImportOpen(false)}
          onImportMembers={handleBulkCsvImport}
        />
      )}

      {detailMember && (
        <PimsDetailModal
          member={detailMember}
          onClose={() => setDetailMember(null)}
          onDownloadPdf={(m) => handleDownloadServerPdf([m.bpNumber], 'pims')}
        />
      )}

      {deleteTargetBp && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-6 shadow-2xl space-y-4">
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-xl bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400 shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-50">
                  সদস্য অপসারণ নিশ্চিত করুন
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
                  আপনি কি নিশ্চিতভাবে বিপি নম্বর <strong className="font-mono">{deleteTargetBp}</strong> ডিরেক্টরি থেকে অপসারণ করতে চান?
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTargetBp(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                বাতিল
              </button>
              <button
                type="button"
                onClick={confirmDeleteMember}
                className="px-4 py-2 rounded-lg bg-rose-700 hover:bg-rose-600 text-white text-xs sm:text-sm font-bold cursor-pointer"
              >
                হ্যাঁ, অপসারণ করুন
              </button>
            </div>
          </div>
        </div>
      )}

      <PrintDossierPortal printJob={printJob} onClose={() => setPrintJob(null)} />

      {loginModalOpen && (
        <LoginModal
          onClose={() => setLoginModalOpen(false)}
          onSuccessToast={showToast}
        />
      )}
    </div>
  );
}
