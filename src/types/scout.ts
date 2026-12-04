export type ScoutRank = 'قائد' | 'جوال' | 'كشاف متقدم' | 'كشاف' | 'شبل';

export type ScoutGender = 'ذكر' | 'أنثى';

export type MemberStatus = 'قيد المراجعة' | 'مصادق عليه' | 'نشط';

export interface ScoutRosterMember {
  id: string;
  registrationCode: string;
  fullName: string;
  rank: ScoutRank;
  wilaya: string;
  fawj: string;
  patrolName: string;
  gender: ScoutGender;
  joinYear: string;
  status: MemberStatus;
  isPublic: boolean;
  ownerUid: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ScoutPrivateInfo {
  scoutId: string;
  ownerUid: string;
  phone: string;
  email: string;
  birthDate: string;
  guardianName: string;
  notes: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ScoutRegistrationInput {
  fullName: string;
  rank: ScoutRank;
  wilaya: string;
  fawj: string;
  patrolName: string;
  gender: ScoutGender;
  phone: string;
  email: string;
  birthDate: string;
  guardianName: string;
  notes: string;
}

export interface RankMetadata {
  rank: ScoutRank;
  pluralTitle: string;
  unitLabel: string;
  ageRange: string;
  motto: string;
  description: string;
  badgeTextClass: string;
  badgeBgClass: string;
  borderClass: string;
  order: number;
}

export const SCOUT_RANKS: ScoutRank[] = [
  'قائد',
  'جوال',
  'كشاف متقدم',
  'كشاف',
  'شبل',
];

export const RANK_METADATA: Record<ScoutRank, RankMetadata> = {
  'قائد': {
    rank: 'قائد',
    pluralTitle: 'القادة والإطارات',
    unitLabel: 'القيادة والمفوضية',
    ageRange: '22 سنة فما فوق',
    motto: 'القدوة والريادة',
    description: 'المؤطرون التربويون وقادة الأفواج والوحدات الكشفية الساهرون على التكوين والتسيير.',
    badgeTextClass: 'text-[#7F1D1D]',
    badgeBgClass: 'bg-[#FEF2F2]',
    borderClass: 'border-[#FECACA]',
    order: 1,
  },
  'جوال': {
    rank: 'جوال',
    pluralTitle: 'قسم الجوالة',
    unitLabel: 'العشيرة',
    ageRange: '18 – 24 سنة',
    motto: 'خدمة المجتمع',
    description: 'شباب متطوعون في خدمة الوطن والمجتمع عبر المشاريع الميدانية والرحلات الاستكشافية.',
    badgeTextClass: 'text-[#0E4B33]',
    badgeBgClass: 'bg-[#ECFDF5]',
    borderClass: 'border-[#A7F3D0]',
    order: 2,
  },
  'كشاف متقدم': {
    rank: 'كشاف متقدم',
    pluralTitle: 'قسم الكشاف المتقدم',
    unitLabel: 'الفرقة المتقدمة',
    ageRange: '15 – 17 سنة',
    motto: 'انطلاق وبناء',
    description: 'مرحلة المبادرة والمسؤولية القيادية داخل الطلائع واكتساب المهارات الكشفية المتقدمة.',
    badgeTextClass: 'text-[#9A3412]',
    badgeBgClass: 'bg-[#FFF7ED]',
    borderClass: 'border-[#FED7AA]',
    order: 3,
  },
  'كشاف': {
    rank: 'كشاف',
    pluralTitle: 'قسم الكشاف',
    unitLabel: 'الفرقة الكشفية',
    ageRange: '12 – 14 سنة',
    motto: 'كن مستعداً',
    description: 'حياة الخلاء، العمل بنظام الطلائع، والاعتماد على النفس في المخيمات والأنشطة التربوية.',
    badgeTextClass: 'text-[#1E3A8A]',
    badgeBgClass: 'bg-[#EFF6FF]',
    borderClass: 'border-[#BFDBFE]',
    order: 4,
  },
  'شبل': {
    rank: 'شبل',
    pluralTitle: 'قسم الأشبال',
    unitLabel: 'الباقة الكشفية',
    ageRange: '7 – 11 سنة',
    motto: 'أبذل جهدي',
    description: 'البدايات الأولى في التربية الكشفية عبر الألعاب الهادفة، الأناشيد، وروح الجماعة.',
    badgeTextClass: 'text-[#854D0E]',
    badgeBgClass: 'bg-[#FEFCE8]',
    borderClass: 'border-[#FDE047]',
    order: 5,
  },
};

export const ALGERIA_WILAYAS: string[] = [
  '01 - أدرار',
  '02 - الشلف',
  '03 - الأغواط',
  '04 - أم البواقي',
  '05 - باتنة',
  '06 - بجاية',
  '07 - بسكرة',
  '08 - بشار',
  '09 - البليدة',
  '10 - البويرة',
  '11 - تمنراست',
  '12 - تبسة',
  '13 - تلمسان',
  '14 - تيارت',
  '15 - تيزي وزو',
  '16 - الجزائر',
  '17 - الجلفة',
  '18 - جيجل',
  '19 - سطيف',
  '20 - سعيدة',
  '21 - سكيكدة',
  '22 - سيدي بلعباس',
  '23 - عنابة',
  '24 - قالمة',
  '25 - قسنطينة',
  '26 - المدية',
  '27 - مستغانم',
  '28 - المسيلة',
  '29 - معسكر',
  '30 - ورقلة',
  '31 - وهران',
  '32 - البيض',
  '33 - إليزي',
  '34 - برج بوعريريج',
  '35 - بومرداس',
  '36 - الطارف',
  '37 - تندوف',
  '38 - تيسمسيلت',
  '39 - الوادي',
  '40 - خنشلة',
  '41 - سوق أهراس',
  '42 - تيبازة',
  '43 - ميلة',
  '44 - عين الدفلى',
  '45 - النعامة',
  '46 - عين تموشنت',
  '47 - غرداية',
  '48 - غليزان',
  '49 - تيميمون',
  '50 - برج باجي مختار',
  '51 - أولاد جلال',
  '52 - بني عباس',
  '53 - عين صالح',
  '54 - عين قزام',
  '55 - تقرت',
  '56 - جانت',
  '57 - المغير',
  '58 - المنيعة',
];

export function calculateAgeFromBirthDate(birthDate: string): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(birthDate)) return null;
  const dob = new Date(`${birthDate}T00:00:00`);
  if (Number.isNaN(dob.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const monthDiff = today.getMonth() - dob.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
    age -= 1;
  }
  return age >= 0 && age <= 110 ? age : null;
}

export function suggestRankFromAge(age: number | null): ScoutRank | null {
  if (age === null) return null;
  if (age <= 11) return 'شبل';
  if (age <= 14) return 'كشاف';
  if (age <= 17) return 'كشاف متقدم';
  if (age <= 24) return 'جوال';
  return 'قائد';
}
