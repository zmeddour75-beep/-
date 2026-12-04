import React, { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { CheckCircle2, IdCard, ShieldCheck, UserPlus } from 'lucide-react';
import { AlgerianScoutsEmblem, RankInsigniaIcon } from './AlgerianScoutsEmblem';
import {
  ALGERIA_WILAYAS,
  calculateAgeFromBirthDate,
  RANK_METADATA,
  SCOUT_RANKS,
  suggestRankFromAge,
  type ScoutGender,
  type ScoutRank,
  type ScoutRegistrationInput,
  type ScoutRosterMember,
} from '../types/scout';

interface RegistrationFormProps {
  user: User | null;
  preselectedRank: ScoutRank | null;
  onSignInAndSubmit: (input: ScoutRegistrationInput) => Promise<ScoutRosterMember>;
  onSubmitAuthenticated: (input: ScoutRegistrationInput) => Promise<ScoutRosterMember>;
  onOpenMemberCard: (member: ScoutRosterMember) => void;
}

export const RegistrationForm: React.FC<RegistrationFormProps> = ({
  user,
  preselectedRank,
  onSignInAndSubmit,
  onSubmitAuthenticated,
  onOpenMemberCard,
}) => {
  const [fullName, setFullName] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [rank, setRank] = useState<ScoutRank>('كشاف');
  const [gender, setGender] = useState<ScoutGender>('ذكر');
  const [wilaya, setWilaya] = useState('16 - الجزائر');
  const [fawj, setFawj] = useState('');
  const [patrolName, setPatrolName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [guardianName, setGuardianName] = useState('');
  const [notes, setNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedMember, setSubmittedMember] = useState<ScoutRosterMember | null>(
    null
  );

  useEffect(() => {
    if (preselectedRank) {
      setRank(preselectedRank);
    }
  }, [preselectedRank]);

  useEffect(() => {
    if (user?.email && !email) {
      setEmail(user.email);
    }
  }, [user?.email, email]);

  const computedAge = calculateAgeFromBirthDate(birthDate);
  const suggestedRank = suggestRankFromAge(computedAge);
  const needsGuardian =
    rank === 'شبل' ||
    rank === 'كشاف' ||
    rank === 'كشاف متقدم' ||
    (computedAge !== null && computedAge < 18);

  const handleBirthDateChange = (val: string) => {
    setBirthDate(val);
    const age = calculateAgeFromBirthDate(val);
    const rec = suggestRankFromAge(age);
    if (rec) {
      setRank(rec);
    }
  };

  const validate = (): string | null => {
    if (fullName.trim().length < 3) {
      return 'يرجى إدخال الاسم الكامل (3 أحرف على الأقل).';
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(birthDate)) {
      return 'يرجى تحديد تاريخ الميلاد بشكل صحيح.';
    }
    if (fawj.trim().length < 2) {
      return 'يرجى إدخال اسم الفوج الكشفي.';
    }
    const cleanPhone = phone.replace(/\s+/g, '');
    if (cleanPhone.length < 8 || cleanPhone.length > 20) {
      return 'يرجى إدخال رقم هاتف جزائري صحيح.';
    }
    if (needsGuardian && guardianName.trim().length < 3) {
      return 'يرجى إدخال اسم الولي الشرعي للمنخرطين دون 18 سنة.';
    }
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const validationError = validate();
    if (validationError) {
      setFormError(validationError);
      return;
    }

    const input: ScoutRegistrationInput = {
      fullName: fullName.trim(),
      rank,
      wilaya,
      fawj: fawj.trim(),
      patrolName: patrolName.trim(),
      gender,
      phone: phone.trim(),
      email: email.trim(),
      birthDate,
      guardianName: needsGuardian ? guardianName.trim() : '',
      notes: notes.trim(),
    };

    setSubmitting(true);
    try {
      const created = user
        ? await onSubmitAuthenticated(input)
        : await onSignInAndSubmit(input);

      setSubmittedMember(created);
      setFullName('');
      setBirthDate('');
      setFawj('');
      setPatrolName('');
      setPhone('');
      setGuardianName('');
      setNotes('');
    } catch (err) {
      setFormError(
        err instanceof Error
          ? 'تعذّر إكمال التسجيل، يرجى التأكد من تسجيل الدخول بحساب Google والمحاولة مجدداً.'
          : 'حدث خطأ غير متوقع أثناء التسجيل.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="register" className="py-12 lg:py-16 bg-[#F8FAF8]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white border border-[#DDE3DE] rounded-xl p-6 sm:p-8 lg:p-10">
          {/* Header with Official Emblem */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-8 border-b border-[#E5EAE6]">
            <div className="flex items-center gap-4">
              <AlgerianScoutsEmblem size="md" />
              <div>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#111914]">
                  استمارة التسجيل في الكشافة الإسلامية الجزائرية
                </h2>
                <p className="text-xs sm:text-sm text-[#4B5950] mt-1">
                  يُصنَّف المنخرط تلقائياً حسب العمر أو اختيار الرتبة مع حفظ بيانات الاتصال بشكل محمي.
                </p>
              </div>
            </div>
            <div className="text-xs text-[#0E4B33] font-medium flex items-center gap-1.5 shrink-0">
              <ShieldCheck className="w-4 h-4" />
              <span>سجل موثق وآمن</span>
            </div>
          </div>

          {submittedMember && (
            <div className="mb-8 p-5 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#0E4B33] mt-0.5 shrink-0" />
                <div>
                  <h3 className="font-display text-base font-bold text-[#0E4B33]">
                    تم تسجيل المنخرط بنجاح في قائمة «{submittedMember.rank}»
                  </h3>
                  <p className="text-xs sm:text-sm text-[#14532D] mt-1">
                    الاسم: <span className="font-semibold">{submittedMember.fullName}</span> · رقم التسجيل:{' '}
                    <span className="font-mono-tabular font-bold">
                      {submittedMember.registrationCode}
                    </span>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onOpenMemberCard(submittedMember)}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-[#0E4B33] text-white text-xs font-semibold rounded-lg hover:bg-[#0A3A27] transition-colors whitespace-nowrap shrink-0"
              >
                <IdCard className="w-4 h-4" />
                <span>عرض بطاقة الانخراط</span>
              </button>
            </div>
          )}

          {formError && (
            <div className="mb-6 p-4 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-sm text-[#991B1B]">
              {formError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6" noValidate>
            {/* Row 1: Full Name + Birth Date + Gender */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
              <div className="md:col-span-5">
                <label
                  htmlFor="scout-fullname"
                  className="block text-xs font-semibold text-[#111914] mb-1.5"
                >
                  الاسم واللقب الكامل *
                </label>
                <input
                  id="scout-fullname"
                  type="text"
                  required
                  maxLength={100}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="مثال: محمد أمين بن عبد الله"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CFD8D1] rounded-lg text-[#111914] focus-visible:outline-2 focus-visible:outline-[#0E4B33]"
                />
              </div>

              <div className="md:col-span-4">
                <label
                  htmlFor="scout-birthdate"
                  className="block text-xs font-semibold text-[#111914] mb-1.5"
                >
                  تاريخ الميلاد *{' '}
                  {computedAge !== null && (
                    <span className="text-[#0E4B33] font-normal tabular-nums">
                      (العمر: {computedAge} سنة)
                    </span>
                  )}
                </label>
                <input
                  id="scout-birthdate"
                  type="date"
                  required
                  value={birthDate}
                  onChange={(e) => handleBirthDateChange(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CFD8D1] rounded-lg text-[#111914] tabular-nums focus-visible:outline-2 focus-visible:outline-[#0E4B33]"
                />
              </div>

              <div className="md:col-span-3">
                <span className="block text-xs font-semibold text-[#111914] mb-1.5">
                  الجنس *
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {(['ذكر', 'أنثى'] as ScoutGender[]).map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setGender(g)}
                      className={`py-2.5 text-sm font-semibold rounded-lg border transition-colors ${
                        gender === g
                          ? 'bg-[#0E4B33] text-white border-[#0E4B33]'
                          : 'bg-white text-[#425247] border-[#CFD8D1] hover:border-[#0E4B33]'
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Row 2: Rank Classification Selector */}
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <span className="text-xs font-semibold text-[#111914]">
                  التصنيف الكشفي (المرحلة) *
                </span>
                {suggestedRank && (
                  <span className="text-xs text-[#0E4B33]">
                    التصنيف المقترح حسب العمر: <strong>{suggestedRank}</strong>
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                {SCOUT_RANKS.map((r) => {
                  const meta = RANK_METADATA[r];
                  const active = rank === r;
                  return (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setRank(r)}
                      className={`p-3 rounded-xl border text-right transition-colors flex flex-col justify-between gap-1.5 ${
                        active
                          ? 'bg-[#0E4B33] text-white border-[#0E4B33]'
                          : 'bg-[#F9FBFA] text-[#111914] border-[#DDE3DE] hover:border-[#0E4B33]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-sm font-bold">{r}</span>
                        <RankInsigniaIcon rank={r} className="w-4 h-4 shrink-0" />
                      </div>
                      <span
                        className={`text-[11px] tabular-nums ${
                          active ? 'text-white/85' : 'text-[#546359]'
                        }`}
                      >
                        {meta.ageRange}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Row 3: Wilaya, Fawj, Patrol */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
              <div className="md:col-span-4">
                <label
                  htmlFor="scout-wilaya"
                  className="block text-xs font-semibold text-[#111914] mb-1.5"
                >
                  الولاية *
                </label>
                <select
                  id="scout-wilaya"
                  value={wilaya}
                  onChange={(e) => setWilaya(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CFD8D1] rounded-lg text-[#111914] focus-visible:outline-2 focus-visible:outline-[#0E4B33]"
                >
                  {ALGERIA_WILAYAS.map((w) => (
                    <option key={w} value={w}>
                      {w}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-4">
                <label
                  htmlFor="scout-fawj"
                  className="block text-xs font-semibold text-[#111914] mb-1.5"
                >
                  الفوج الكشفي *
                </label>
                <input
                  id="scout-fawj"
                  type="text"
                  required
                  maxLength={80}
                  value={fawj}
                  onChange={(e) => setFawj(e.target.value)}
                  placeholder="مثال: فوج الأمل الكشفي"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CFD8D1] rounded-lg text-[#111914] focus-visible:outline-2 focus-visible:outline-[#0E4B33]"
                />
              </div>

              <div className="md:col-span-4">
                <label
                  htmlFor="scout-patrol"
                  className="block text-xs font-semibold text-[#111914] mb-1.5"
                >
                  الطليعة / السداسي / العشيرة
                </label>
                <input
                  id="scout-patrol"
                  type="text"
                  maxLength={60}
                  value={patrolName}
                  onChange={(e) => setPatrolName(e.target.value)}
                  placeholder="مثال: طليعة النسور"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CFD8D1] rounded-lg text-[#111914] focus-visible:outline-2 focus-visible:outline-[#0E4B33]"
                />
              </div>
            </div>

            {/* Row 4: Private PII Contact Details */}
            <div className="pt-4 border-t border-[#EEF2EE]">
              <p className="text-xs text-[#546359] mb-3">
                بيانات الاتصال الشخصية (تُحفظ بسرية ولا تظهر في القوائم العامة)
              </p>
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                <div className="md:col-span-4">
                  <label
                    htmlFor="scout-phone"
                    className="block text-xs font-semibold text-[#111914] mb-1.5"
                  >
                    رقم الهاتف *
                  </label>
                  <input
                    id="scout-phone"
                    type="tel"
                    required
                    maxLength={24}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0550 00 00 00"
                    dir="ltr"
                    className="w-full px-3.5 py-2.5 text-sm text-right bg-white border border-[#CFD8D1] rounded-lg text-[#111914] font-mono-tabular focus-visible:outline-2 focus-visible:outline-[#0E4B33]"
                  />
                </div>

                <div className="md:col-span-4">
                  <label
                    htmlFor="scout-email"
                    className="block text-xs font-semibold text-[#111914] mb-1.5"
                  >
                    البريد الإلكتروني
                  </label>
                  <input
                    id="scout-email"
                    type="email"
                    maxLength={120}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.dz"
                    dir="ltr"
                    className="w-full px-3.5 py-2.5 text-sm text-right bg-white border border-[#CFD8D1] rounded-lg text-[#111914] focus-visible:outline-2 focus-visible:outline-[#0E4B33]"
                  />
                </div>

                {needsGuardian && (
                  <div className="md:col-span-4">
                    <label
                      htmlFor="scout-guardian"
                      className="block text-xs font-semibold text-[#111914] mb-1.5"
                    >
                      اسم الولي الشرعي * (لدون 18 سنة)
                    </label>
                    <input
                      id="scout-guardian"
                      type="text"
                      required={needsGuardian}
                      maxLength={100}
                      value={guardianName}
                      onChange={(e) => setGuardianName(e.target.value)}
                      placeholder="الاسم الكامل للأب أو الوصي"
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CFD8D1] rounded-lg text-[#111914] focus-visible:outline-2 focus-visible:outline-[#0E4B33]"
                    />
                  </div>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="scout-notes"
                className="block text-xs font-semibold text-[#111914] mb-1.5"
              >
                المهارات أو الملاحظات الكشفية (اختياري)
              </label>
              <textarea
                id="scout-notes"
                rows={2}
                maxLength={300}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="مثال: الإسعافات الأولية، التخييم، العزف أو التنشيط..."
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#CFD8D1] rounded-lg text-[#111914] focus-visible:outline-2 focus-visible:outline-[#0E4B33]"
              />
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-[#E5EAE6]">
              <p className="text-xs text-[#546359]">
                {user
                  ? `سيتم تسجيل الطلب بحساب: ${user.email}`
                  : 'سيُطلب منك تسجيل الدخول السريع بحساب Google لتوثيق وحفظ الاستمارة في السجل الرسمي.'}
              </p>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 px-7 py-3 bg-[#0E4B33] text-white text-sm font-bold rounded-lg hover:bg-[#0A3A27] transition-colors whitespace-nowrap shrink-0 min-h-[44px] disabled:opacity-50"
              >
                <UserPlus className="w-4 h-4" />
                <span>
                  {submitting
                    ? 'جاري التسجيل والحفظ...'
                    : user
                      ? 'تأكيد تسجيل المنخرط'
                      : 'دخول وحفظ التسجيل في السجل'}
                </span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
};
