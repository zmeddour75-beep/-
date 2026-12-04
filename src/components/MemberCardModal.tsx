import React, { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { Printer, X } from 'lucide-react';
import { AlgerianScoutsEmblem, RankInsigniaIcon } from './AlgerianScoutsEmblem';
import { fetchScoutPrivateInfo } from '../lib/scoutService';
import { ADMIN_EMAIL } from '../lib/firebase';
import { RANK_METADATA, type ScoutPrivateInfo, type ScoutRosterMember } from '../types/scout';

interface MemberCardModalProps {
  member: ScoutRosterMember | null;
  user: User | null;
  onClose: () => void;
}

export const MemberCardModal: React.FC<MemberCardModalProps> = ({
  member,
  user,
  onClose,
}) => {
  const [privateInfo, setPrivateInfo] = useState<ScoutPrivateInfo | null>(null);
  const [loadingPrivate, setLoadingPrivate] = useState(false);

  const canViewPrivate = Boolean(
    member &&
      user &&
      (user.uid === member.ownerUid ||
        (user.email === ADMIN_EMAIL && user.emailVerified))
  );

  useEffect(() => {
    let active = true;
    if (!member || !canViewPrivate) {
      setPrivateInfo(null);
      return;
    }

    setLoadingPrivate(true);
    fetchScoutPrivateInfo(member.id)
      .then((info) => {
        if (active) setPrivateInfo(info);
      })
      .catch(() => {
        if (active) setPrivateInfo(null);
      })
      .finally(() => {
        if (active) setLoadingPrivate(false);
      });

    return () => {
      active = false;
    };
  }, [member, canViewPrivate]);

  if (!member) return null;

  const meta = RANK_METADATA[member.rank];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`بطاقة الانخراط الكشفية - ${member.fullName}`}
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div className="bg-white border border-[#DDE3DE] rounded-2xl max-w-lg w-full overflow-hidden shadow-xl">
        {/* Card Header Banner */}
        <div className="bg-[#0E4B33] text-white px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <AlgerianScoutsEmblem size="md" />
            <div>
              <p className="text-[11px] text-white/80">الجمهورية الجزائرية الديمقراطية الشعبية</p>
              <h3 className="font-display text-base font-bold">
                بطاقة انخراط — الكشافة الإسلامية الجزائرية
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق البطاقة"
            className="w-9 h-9 rounded-lg flex items-center justify-center text-white/85 hover:bg-white/15"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Card Body */}
        <div className="p-6 space-y-5">
          <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#E5EAE6]">
            <div>
              <p className="text-xs text-[#546359] mb-1">الاسم واللقب</p>
              <p className="font-display text-xl font-bold text-[#111914]">
                {member.fullName}
              </p>
              <p className="font-mono-tabular text-xs text-[#0E4B33] font-semibold mt-1">
                {member.registrationCode}
              </p>
            </div>

            <div
              className={`px-3.5 py-2 rounded-xl border ${meta.badgeBgClass} ${meta.borderClass} ${meta.badgeTextClass} flex items-center gap-2`}
            >
              <RankInsigniaIcon rank={member.rank} className="w-4 h-4" />
              <span className="text-sm font-bold">{member.rank}</span>
            </div>
          </div>

          <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
            <div>
              <dt className="text-xs text-[#546359]">الولاية</dt>
              <dd className="font-semibold text-[#111914] mt-0.5">{member.wilaya}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#546359]">الفوج الكشفي</dt>
              <dd className="font-semibold text-[#111914] mt-0.5">{member.fawj}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#546359]">الطليعة / الوحدة</dt>
              <dd className="font-semibold text-[#111914] mt-0.5">
                {member.patrolName}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#546359]">سنة الانخراط والحالة</dt>
              <dd className="font-semibold text-[#111914] mt-0.5 tabular-nums">
                {member.joinYear} · {member.status}
              </dd>
            </div>
          </dl>

          {canViewPrivate && (
            <div className="pt-4 border-t border-[#E5EAE6]">
              <p className="text-xs font-semibold text-[#0E4B33] mb-2.5">
                البيانات الشخصية الخاصة (مرئية للمالك والقائد المسؤول فقط)
              </p>
              {loadingPrivate ? (
                <p className="text-xs text-[#546359]">جاري تحميل بيانات الاتصال...</p>
              ) : privateInfo ? (
                <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs">
                  <div>
                    <dt className="text-[#546359]">رقم الهاتف</dt>
                    <dd className="font-mono-tabular font-semibold text-[#111914] mt-0.5">
                      {privateInfo.phone}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#546359]">تاريخ الميلاد</dt>
                    <dd className="font-mono-tabular font-semibold text-[#111914] mt-0.5">
                      {privateInfo.birthDate}
                    </dd>
                  </div>
                  {privateInfo.email && (
                    <div>
                      <dt className="text-[#546359]">البريد الإلكتروني</dt>
                      <dd className="font-semibold text-[#111914] mt-0.5 truncate">
                        {privateInfo.email}
                      </dd>
                    </div>
                  )}
                  {privateInfo.guardianName && (
                    <div>
                      <dt className="text-[#546359]">اسم الولي الشرعي</dt>
                      <dd className="font-semibold text-[#111914] mt-0.5">
                        {privateInfo.guardianName}
                      </dd>
                    </div>
                  )}
                  {privateInfo.notes && (
                    <div className="col-span-2">
                      <dt className="text-[#546359]">ملاحظات كشفية</dt>
                      <dd className="text-[#111914] mt-0.5">{privateInfo.notes}</dd>
                    </div>
                  )}
                </dl>
              ) : (
                <p className="text-xs text-[#6B786F]">لا تتوفر بيانات إضافية.</p>
              )}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 bg-[#F7FAF8] border-t border-[#E2E8E3] flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#0E4B33] rounded-lg hover:bg-[#0A3A27] transition-colors"
          >
            <Printer className="w-4 h-4" />
            <span>طباعة البطاقة</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-[#425247] bg-white border border-[#CFD8D1] rounded-lg hover:bg-[#F1F5F2]"
          >
            إغلاق
          </button>
        </div>
      </div>
    </div>
  );
};
