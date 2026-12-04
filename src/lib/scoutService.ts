import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import { ADMIN_EMAIL, auth, db, handleFirestoreError, OperationType } from './firebase';
import type {
  MemberStatus,
  ScoutPrivateInfo,
  ScoutRank,
  ScoutRegistrationInput,
  ScoutRosterMember,
} from '../types/scout';

function generateSafeId(prefix = 'sma'): string {
  const ts = Date.now().toString(36);
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${ts}_${rand}`.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
}

function generateRegistrationCode(rank: ScoutRank): string {
  const year = new Date().getFullYear();
  const rankCodeMap: Record<ScoutRank, string> = {
    'قائد': 'LD',
    'جوال': 'RV',
    'كشاف متقدم': 'SS',
    'كشاف': 'SC',
    'شبل': 'CB',
  };
  const suffix = Math.floor(1000 + Math.random() * 9000);
  return `SMA-${year}-${rankCodeMap[rank]}-${suffix}`;
}

function sanitizeStr(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

export function subscribePublicRoster(
  onData: (members: ScoutRosterMember[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const path = 'scouts_roster';
  const q = query(collection(db, path), where('isPublic', '==', true));

  return onSnapshot(
    q,
    (snapshot) => {
      const items: ScoutRosterMember[] = snapshot.docs.map((d) => d.data() as ScoutRosterMember);
      items.sort((a, b) => {
        const aSec = (a.createdAt as { seconds?: number } | undefined)?.seconds ?? 0;
        const bSec = (b.createdAt as { seconds?: number } | undefined)?.seconds ?? 0;
        return bSec - aSec;
      });
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function fetchScoutPrivateInfo(scoutId: string): Promise<ScoutPrivateInfo | null> {
  const path = `scouts_private/${scoutId}`;
  try {
    const snap = await getDoc(doc(db, 'scouts_private', scoutId));
    return snap.exists() ? (snap.data() as ScoutPrivateInfo) : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function registerScoutMember(
  input: ScoutRegistrationInput,
  uid: string
): Promise<ScoutRosterMember> {
  const scoutId = generateSafeId('scout');
  const registrationCode = generateRegistrationCode(input.rank);
  const currentYear = String(new Date().getFullYear());
  const isAdmin = auth.currentUser?.email === ADMIN_EMAIL && auth.currentUser?.emailVerified;

  const rosterPayload: ScoutRosterMember = {
    id: scoutId,
    registrationCode,
    fullName: sanitizeStr(input.fullName, 100),
    rank: input.rank,
    wilaya: sanitizeStr(input.wilaya, 60),
    fawj: sanitizeStr(input.fawj, 80),
    patrolName: sanitizeStr(input.patrolName || 'بدون طليعة محددة', 60),
    gender: input.gender,
    joinYear: /^20\d{2}$/.test(currentYear) ? currentYear : '2026',
    status: isAdmin ? 'مصادق عليه' : 'قيد المراجعة',
    isPublic: true,
    ownerUid: uid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const privatePayload: ScoutPrivateInfo = {
    scoutId,
    ownerUid: uid,
    phone: sanitizeStr(input.phone, 24),
    email: sanitizeStr(input.email, 120),
    birthDate: sanitizeStr(input.birthDate, 10),
    guardianName: sanitizeStr(input.guardianName, 100),
    notes: sanitizeStr(input.notes, 300),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const batch = writeBatch(db);
  batch.set(doc(db, 'scouts_roster', scoutId), rosterPayload);
  batch.set(doc(db, 'scouts_private', scoutId), privatePayload);

  try {
    await batch.commit();
    return rosterPayload;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `scouts_roster/${scoutId}`);
  }
}

export async function updateScoutRosterEntry(
  scoutId: string,
  updates: {
    rank?: ScoutRank;
    status?: MemberStatus;
    fawj?: string;
    patrolName?: string;
  }
): Promise<void> {
  const path = `scouts_roster/${scoutId}`;
  const batch = writeBatch(db);
  const payload: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };
  if (updates.rank !== undefined) payload.rank = updates.rank;
  if (updates.status !== undefined) payload.status = updates.status;
  if (updates.fawj !== undefined) payload.fawj = sanitizeStr(updates.fawj, 80);
  if (updates.patrolName !== undefined) payload.patrolName = sanitizeStr(updates.patrolName, 60);

  batch.update(doc(db, 'scouts_roster', scoutId), payload);

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteScoutMember(scoutId: string): Promise<void> {
  const path = `scouts_roster/${scoutId}`;
  const batch = writeBatch(db);
  batch.delete(doc(db, 'scouts_roster', scoutId));
  batch.delete(doc(db, 'scouts_private', scoutId));

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

const SAMPLE_SCOUTS: Array<ScoutRegistrationInput & { codeSuffix: string }> = [
  {
    fullName: 'عبد الرحمان بن بوزيد',
    rank: 'قائد',
    wilaya: '16 - الجزائر',
    fawj: 'فوج الشهيد محمد بوراس',
    patrolName: 'هيئة القيادة الولائية',
    gender: 'ذكر',
    phone: '0550142890',
    email: 'abderrahmane.sma@example.dz',
    birthDate: '1991-04-12',
    guardianName: '',
    notes: 'قائد وحدة معتمد — شارة الخشب',
    codeSuffix: '1011',
  },
  {
    fullName: 'سمية لعريبي',
    rank: 'قائد',
    wilaya: '25 - قسنطينة',
    fawj: 'فوج النهضة الكشفي',
    patrolName: 'قيادة المرشدات',
    gender: 'أنثى',
    phone: '0661284910',
    email: 'soumia.sma@example.dz',
    birthDate: '1994-09-23',
    guardianName: '',
    notes: 'مسؤولة التكوين والإعلام الكشفي',
    codeSuffix: '1012',
  },
  {
    fullName: 'يوسف مزياني',
    rank: 'جوال',
    wilaya: '15 - تيزي وزو',
    fawj: 'فوج جرجرة الكشفي',
    patrolName: 'عشيرة الوفاء',
    gender: 'ذكر',
    phone: '0771349021',
    email: 'youcef.rover@example.dz',
    birthDate: '2003-06-18',
    guardianName: '',
    notes: 'مشارك في قوافل الإغاثة والتشجير',
    codeSuffix: '2021',
  },
  {
    fullName: 'خديجة بن سالم',
    rank: 'جوال',
    wilaya: '31 - وهران',
    fawj: 'فوج الباهية الكشفي',
    patrolName: 'عشيرة الأمل',
    gender: 'أنثى',
    phone: '0554829104',
    email: 'khadidja.rover@example.dz',
    birthDate: '2004-11-05',
    guardianName: '',
    notes: 'منشطة في المبادرات التطوعية',
    codeSuffix: '2022',
  },
  {
    fullName: 'إلياس قاسيمي',
    rank: 'كشاف متقدم',
    wilaya: '19 - سطيف',
    fawj: 'فوج الهضاب العليا',
    patrolName: 'طليعة الصقور',
    gender: 'ذكر',
    phone: '0662910482',
    email: 'ilyes.sc@example.dz',
    birthDate: '2009-02-14',
    guardianName: 'كمال قاسيمي',
    notes: 'عريف طليعة — مهارات التخييم والبوصلة',
    codeSuffix: '3031',
  },
  {
    fullName: 'مريم بوعلام',
    rank: 'كشاف متقدم',
    wilaya: '06 - بجاية',
    fawj: 'فوج يما قورايا',
    patrolName: 'طليعة النور',
    gender: 'أنثى',
    phone: '0774129850',
    email: 'meriem.sc@example.dz',
    birthDate: '2010-08-27',
    guardianName: 'نور الدين بوعلام',
    notes: 'مهتمة بالإسعافات الأولية والبيئة',
    codeSuffix: '3032',
  },
  {
    fullName: 'آدم زروقي',
    rank: 'كشاف',
    wilaya: '13 - تلمسان',
    fawj: 'فوج المنصورة الكشفي',
    patrolName: 'طليعة الغزال',
    gender: 'ذكر',
    phone: '0558392014',
    email: 'adam.scout@example.dz',
    birthDate: '2013-05-10',
    guardianName: 'رشيد زروقي',
    notes: 'حاصل على وسام العقد الكشفية',
    codeSuffix: '4041',
  },
  {
    fullName: 'سارة حمداني',
    rank: 'كشاف',
    wilaya: '23 - عنابة',
    fawj: 'فوج المرجان الكشفي',
    patrolName: 'طليعة الياسمين',
    gender: 'أنثى',
    phone: '0669482710',
    email: 'sara.scout@example.dz',
    birthDate: '2012-12-03',
    guardianName: 'فريد حمداني',
    notes: 'مشاركة في المخيم الولائي الربيعي',
    codeSuffix: '4042',
  },
  {
    fullName: 'أمين بلحاج',
    rank: 'شبل',
    wilaya: '09 - البليدة',
    fawj: 'فوج الشريعة الكشفي',
    patrolName: 'سداسي الأسود',
    gender: 'ذكر',
    phone: '0551928374',
    email: 'amine.cub@example.dz',
    birthDate: '2017-03-19',
    guardianName: 'توفيق بلحاج',
    notes: 'منتسب جديد في باقة الأشبال',
    codeSuffix: '5051',
  },
  {
    fullName: 'لينة بن عيسى',
    rank: 'شبل',
    wilaya: '30 - ورقلة',
    fawj: 'فوج الواحات الكشفي',
    patrolName: 'سداسي النخيل',
    gender: 'أنثى',
    phone: '0665102938',
    email: 'lina.cub@example.dz',
    birthDate: '2016-07-22',
    guardianName: 'سليم بن عيسى',
    notes: 'نشيطة في الأناشيد والورشات الفنية',
    codeSuffix: '5052',
  },
];

export async function seedInitialAlgerianScouts(uid: string): Promise<void> {
  const isAdmin = auth.currentUser?.email === ADMIN_EMAIL && auth.currentUser?.emailVerified;
  const rankCodeMap: Record<ScoutRank, string> = {
    'قائد': 'LD',
    'جوال': 'RV',
    'كشاف متقدم': 'SS',
    'كشاف': 'SC',
    'شبل': 'CB',
  };

  const batch = writeBatch(db);
  for (const sample of SAMPLE_SCOUTS) {
    const scoutId = generateSafeId('seed');
    const rosterPayload: ScoutRosterMember = {
      id: scoutId,
      registrationCode: `SMA-2026-${rankCodeMap[sample.rank]}-${sample.codeSuffix}`,
      fullName: sample.fullName,
      rank: sample.rank,
      wilaya: sample.wilaya,
      fawj: sample.fawj,
      patrolName: sample.patrolName,
      gender: sample.gender,
      joinYear: '2026',
      status: isAdmin ? 'مصادق عليه' : 'قيد المراجعة',
      isPublic: true,
      ownerUid: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    const privatePayload: ScoutPrivateInfo = {
      scoutId,
      ownerUid: uid,
      phone: sample.phone,
      email: sample.email,
      birthDate: sample.birthDate,
      guardianName: sample.guardianName,
      notes: sample.notes,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    batch.set(doc(db, 'scouts_roster', scoutId), rosterPayload);
    batch.set(doc(db, 'scouts_private', scoutId), privatePayload);
  }

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'scouts_roster/seed');
  }
}
