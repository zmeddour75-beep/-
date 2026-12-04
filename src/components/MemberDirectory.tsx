import React, { useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  CheckCircle2,
  Clock,
  Download,
  IdCard,
  LayoutGrid,
  List,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { RankInsigniaIcon } from './AlgerianScoutsEmblem';
import {
  ALGERIA_WILAYAS,
  RANK_METADATA,
  SCOUT_RANKS,
  type MemberStatus,
  type ScoutRank,
  type ScoutRosterMember,
} from '../types/scout';
import { ADMIN_EMAIL } from '../lib/firebase';

interface MemberDirectoryProps {
  members: ScoutRosterMember[];
  loading: boolean;
  error: string | null;
  user: User | null;
  selectedRank: ScoutRank | 'الكل';
  onSelectRank: (rank: ScoutRank | 'الكل') => void;
  onOpenMemberCard: (member: ScoutRosterMember) => void;
  onUpdateMember: (
    scoutId: string,
    updates: { rank?: ScoutRank; status?: MemberStatus }
  ) => Promise<void>;
  onDeleteMember: (scoutId: string) => Promise<void>;
  onSeedSampleData: () => Promise<void>;
  seeding: boolean;
}

export const MemberDirectory: React.FC<MemberDirectoryProps> = ({
  members,
  loading,
  error,
  user,
  selectedRank,
  onSelectRank,
  onOpenMemberCard,
  onUpdateMember,
  onDeleteMember,
  onSeedSampleData,
  seeding,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedWilaya, setSelectedWilaya] = useState<string>('الكل');
  const [viewMode, setViewMode] = useState<'grouped' | 'table'>('grouped');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const isAdmin = Boolean(
    user?.email === ADMIN_EMAIL && user?.emailVerified
  );

  const rankCounts = useMemo(() => {
    const counts: Record<ScoutRank, number> = {
      'قائد': 0,
      'جوال': 0,
      'كشاف متقدم': 0,
      'كشاف': 0,
      'شبل': 0,
    };
    for (const m of members) {
      if (counts[m.rank] !== undefined) {
        counts[m.rank] += 1;
      }
    }
    return counts;
  }, [members]);

  const filteredMembers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return members.filter((m) => {
      if (selectedRank !== 'الكل' && m.rank !== selectedRank) return false;
      if (selectedWilaya !== 'الكل' && m.wilaya !== selectedWilaya) return false;
      if (!q) return true;
      return (
        m.fullName.toLowerCase().includes(q) ||
        m.fawj.toLowerCase().includes(q) ||
        m.patrolName.toLowerCase().includes(q) ||
        m.registrationCode.toLowerCase().includes(q) ||
        m.wilaya.toLowerCase().includes(q)
      );
    });
  }, [members, selectedRank, selectedWilaya, searchQuery]);

  const groupedSections = useMemo(() => {
    const ranksToShow =
      selectedRank === 'الكل' ? SCOUT_RANKS : [selectedRank];
    return ranksToShow.map((rank) => ({
      rank,
      meta: RANK_METADATA[rank],
      items: filteredMembers.filter((m) => m.rank === rank),
    }));
  }, [filteredMembers, selectedRank]);

  const handleExportCsv = () => {
    const headers = [
      'رقم التسجيل',
      'الاسم الكامل',
      'التصنيف الكشفي',
      'الولاية',
      'الفوج الكشفي',
      'الطليعة / الوحدة',
      'الجنس',
      'سنة الانخراط',
      'الحالة',
    ];
    const rows = filteredMembers.map((m) => [
      m.registrationCode,
      m.fullName,
      m.rank,
      m.wilaya,
      m.fawj,
      m.patrolName,
      m.gender,
      m.joinYear,
      m.status,
    ]);
    const csvContent =
      '\uFEFF' +
      [headers, ...rows]
        .map((row) =>
          row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')
        )
        .join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `scouts_algeria_${selectedRank === 'الكل' ? 'all' : selectedRank}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleApprove = async (scoutId: string) => {
    setBusyId(scoutId);
    try {
      await onUpdateMember(scoutId, { status: 'مصادق عليه' });
    } finally {
      setBusyId(null);
    }
  };

  const handleRankChange = async (scoutId: string, newRank: ScoutRank) => {
    setBusyId(scoutId);
    try {
      await onUpdateMember(scoutId, { rank: newRank });
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmDelete = async (scoutId: string) => {
    setBusyId(scoutId);
    try {
      await onDeleteMember(scoutId);
      setConfirmDeleteId(null);
    } finally {
      setBusyId(null);
    }
  };

  const renderStatusLabel = (status: MemberStatus) => {
    if (status === 'مصادق عليه' || status === 'نشط') {
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0E4B33]">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
          <span>{status}</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9A5B13]">
        <Clock className="w-3.5 h-3.5 shrink-0" />
        <span>{status}</span>
      </span>
    );
  };

  const renderMemberRowActions = (member: ScoutRosterMember) => {
    const canModify =
      isAdmin || (user?.uid === member.ownerUid && member.status !== 'مصادق عليه');
    const canDelete = isAdmin || user?.uid === member.ownerUid;

    return (
      <div className="flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => onOpenMemberCard(member)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0E4B33] bg-[#F2F7F4] border border-[#CFE0D5] rounded-lg hover:bg-[#E4EFE8] transition-colors whitespace-nowrap shrink-0"
        >
          <IdCard className="w-3.5 h-3.5" />
          <span>البطاقة</span>
        </button>

        {isAdmin && member.status === 'قيد المراجعة' && (
          <button
            type="button"
            disabled={busyId === member.id}
            onClick={() => handleApprove(member.id)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-white bg-[#0E4B33] rounded-lg hover:bg-[#0A3A27] transition-colors whitespace-nowrap shrink-0 disabled:opacity-50"
          >
            <span>مصادقة</span>
          </button>
        )}

        {canModify && (
          <select
            aria-label={`تغيير رتبة ${member.fullName}`}
            value={member.rank}
            disabled={busyId === member.id}
            onChange={(e) => handleRankChange(member.id, e.target.value as ScoutRank)}
            className="px-2 py-1.5 text-xs font-medium bg-white border border-[#D5DDD7] rounded-lg text-[#111914] focus-visible:outline-2 focus-visible:outline-[#0E4B33]"
          >
            {SCOUT_RANKS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        )}

        {canDelete && (
          confirmDeleteId === member.id ? (
            <div className="inline-flex items-center gap-1">
              <button
                type="button"
                disabled={busyId === member.id}
                onClick={() => handleConfirmDelete(member.id)}
                className="px-2.5 py-1.5 text-xs font-semibold text-white bg-[#B91C1C] rounded-lg hover:bg-[#991B1B]"
              >
                تأكيد الحذف
              </button>
              <button
                type="button"
                onClick={() => setConfirmDeleteId(null)}
                className="px-2 py-1.5 text-xs font-medium text-[#4B5950] bg-[#F1F5F2] rounded-lg"
              >
                إلغاء
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmDeleteId(member.id)}
              aria-label={`حذف ${member.fullName}`}
              className="inline-flex items-center justify-center w-8 h-8 text-[#6B786F] hover:text-[#B91C1C] hover:bg-[#FEF2F2] rounded-lg transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )
        )}
      </div>
    );
  };

  return (
    <section id="directory" className="py-12 lg:py-16 bg-white border-b border-[#E2E8E3]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold text-[#0E4B33] mb-1.5">
              السجل الكشفي الوطني · قوائم محدثة فورياً
            </p>
            <h2
              className="font-display text-2xl sm:text-3xl font-bold text-[#111914]"
              style={{ textWrap: 'balance' }}
            >
              قوائم المنخرطين وتصنيفهم الكشفي
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* View Mode Segmented Control */}
            <div className="inline-flex items-center p-1 bg-[#F2F5F3] border border-[#E1E7E2] rounded-lg">
              <button
                type="button"
                onClick={() => setViewMode('grouped')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  viewMode === 'grouped'
                    ? 'bg-white text-[#111914] shadow-xs'
                    : 'text-[#546359] hover:text-[#111914]'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>قوائم حسب التصنيف</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  viewMode === 'table'
                    ? 'bg-white text-[#111914] shadow-xs'
                    : 'text-[#546359] hover:text-[#111914]'
                }`}
              >
                <List className="w-3.5 h-3.5" />
                <span>جدول موحد</span>
              </button>
            </div>

            {filteredMembers.length > 0 && (
              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#111914] bg-[#F4F7F5] border border-[#D6E0D8] rounded-lg hover:bg-[#E8EEEA] transition-colors whitespace-nowrap shrink-0 min-h-[36px]"
              >
                <Download className="w-3.5 h-3.5 text-[#0E4B33]" />
                <span>تصدير CSV</span>
              </button>
            )}
          </div>
        </div>

        {/* Interactive Classification Filter Tabs + Search Bar */}
        <div className="bg-[#F9FBFA] border border-[#E1E7E2] rounded-xl p-4 mb-8 space-y-4">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => onSelectRank('الكل')}
              className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                selectedRank === 'الكل'
                  ? 'bg-[#0E4B33] text-white'
                  : 'bg-white text-[#425247] border border-[#DDE3DE] hover:border-[#0E4B33]'
              }`}
            >
              <span>جميع التصنيفات</span>
              <span className="font-mono-tabular opacity-85">({members.length})</span>
            </button>

            {SCOUT_RANKS.map((rank) => {
              const active = selectedRank === rank;
              return (
                <button
                  key={rank}
                  type="button"
                  onClick={() => onSelectRank(rank)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#0E4B33] text-white'
                      : 'bg-white text-[#425247] border border-[#DDE3DE] hover:border-[#0E4B33]'
                  }`}
                >
                  <RankInsigniaIcon rank={rank} className="w-3.5 h-3.5" />
                  <span>{rank}</span>
                  <span className="font-mono-tabular opacity-85">
                    ({rankCounts[rank]})
                  </span>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-7 relative">
              <Search className="w-4 h-4 text-[#6B786F] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ابحث بالاسم الكامل، رقم التسجيل (SMA)، الفوج أو الطليعة..."
                className="w-full pr-10 pl-4 py-2.5 text-sm bg-white border border-[#D5DDD7] rounded-lg text-[#111914] placeholder:text-[#7A877E] focus-visible:outline-2 focus-visible:outline-[#0E4B33]"
              />
            </div>

            <div className="md:col-span-5">
              <select
                aria-label="تصفية حسب الولاية"
                value={selectedWilaya}
                onChange={(e) => setSelectedWilaya(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#D5DDD7] rounded-lg text-[#111914] focus-visible:outline-2 focus-visible:outline-[#0E4B33]"
              >
                <option value="الكل">جميع الولايات (58 ولاية)</option>
                {ALGERIA_WILAYAS.map((w) => (
                  <option key={w} value={w}>
                    {w}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Error Banner */}
        {error && (
          <div className="mb-6 p-4 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-sm text-[#991B1B]">
            حدث خطأ أثناء تحميل السجل: {error}
          </div>
        )}

        {/* Loading Skeleton */}
        {loading && (
          <div className="space-y-3" aria-busy="true">
            {[1, 2, 3, 4].map((row) => (
              <div
                key={row}
                className="h-14 rounded-xl bg-[#F4F7F5] border border-[#E6ECE7] animate-pulse"
              />
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && members.length === 0 && (
          <div className="border border-[#DDE3DE] rounded-xl bg-[#F9FBFA] p-8 sm:p-12 text-center">
            <h3 className="font-display text-xl font-bold text-[#111914] mb-2">
              السجل الكشفي فارغ حالياً
            </h3>
            <p className="text-sm text-[#4B5950] max-w-xl mx-auto mb-6 leading-relaxed">
              ابدأ بتسجيل أول منخرط عبر الاستمارة أدناه، أو يمكنك تحميل قائمة نموذجية تضم 10 منخرطين موزعين على التصنيفات الخمسة (قائد، جوال، كشاف متقدم، كشاف، وشبل) عبر ولايات الجزائر.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <a
                href="#register"
                className="px-5 py-2.5 bg-[#0E4B33] text-white text-sm font-semibold rounded-lg hover:bg-[#0A3A27] transition-colors"
              >
                تسجيل منخرط جديد
              </a>
              <button
                type="button"
                disabled={seeding}
                onClick={onSeedSampleData}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-white text-[#111914] border border-[#CFD8D1] text-sm font-semibold rounded-lg hover:bg-[#F1F5F2] transition-colors disabled:opacity-50"
              >
                <Sparkles className="w-4 h-4 text-[#0E4B33]" />
                <span>
                  {seeding
                    ? 'جاري إضافة القائمة النموذجية...'
                    : 'تحميل قائمة نموذجية للأفواج (10 منخرطين)'}
                </span>
              </button>
            </div>
          </div>
        )}

        {/* Filtered Empty State */}
        {!loading && members.length > 0 && filteredMembers.length === 0 && (
          <div className="border border-[#DDE3DE] rounded-xl bg-[#F9FBFA] p-8 text-center">
            <p className="font-display text-base font-bold text-[#111914] mb-2">
              لا توجد نتائج مطابقة لمعايير البحث الحالية
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedWilaya('الكل');
                onSelectRank('الكل');
              }}
              className="mt-2 px-4 py-2 text-xs font-semibold text-[#0E4B33] bg-white border border-[#D4DFD7] rounded-lg hover:bg-[#F2F7F4]"
            >
              إعادة ضبط الفلاتر
            </button>
          </div>
        )}

        {/* Grouped By Rank View (5 Classified Sections) */}
        {!loading && filteredMembers.length > 0 && viewMode === 'grouped' && (
          <div className="space-y-8">
            {groupedSections.map(({ rank, meta, items }) => (
              <div
                key={rank}
                className="border border-[#DDE3DE] rounded-xl overflow-hidden bg-white"
              >
                <div className="px-5 py-4 bg-[#F7FAF8] border-b border-[#E2E8E3] flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span
                      className={`inline-flex items-center justify-center w-9 h-9 rounded-lg ${meta.badgeBgClass} ${meta.badgeTextClass} border ${meta.borderClass}`}
                    >
                      <RankInsigniaIcon rank={rank} className="w-5 h-5" />
                    </span>
                    <div>
                      <h3 className="font-display text-lg font-bold text-[#111914]">
                        قائمة تصنيف: {rank} ({meta.pluralTitle})
                      </h3>
                      <p className="text-xs text-[#546359]">
                        {meta.unitLabel} · {meta.ageRange} · شعار المرحلة: {meta.motto}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono-tabular text-sm font-bold text-[#0E4B33]">
                    {items.length} منخرط
                  </span>
                </div>

                {items.length === 0 ? (
                  <div className="px-5 py-6 text-xs text-[#6B786F] text-center">
                    لا يوجد منخرطون مسجلون في تصنيف «{rank}» ضمن الفلتر الحالي.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-right border-collapse">
                      <thead>
                        <tr className="border-b border-[#EEF2EE] text-xs font-semibold text-[#546359] bg-[#FCFDFC]">
                          <th className="py-3 px-4">رقم التسجيل</th>
                          <th className="py-3 px-4">الاسم الكامل</th>
                          <th className="py-3 px-4">الولاية</th>
                          <th className="py-3 px-4">الفوج والطليعة</th>
                          <th className="py-3 px-4">السنة</th>
                          <th className="py-3 px-4">الحالة</th>
                          <th className="py-3 px-4 text-left">الإجراءات</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F0F4F1] text-sm">
                        {items.map((member) => (
                          <tr
                            key={member.id}
                            className="hover:bg-[#F9FBFA] transition-colors"
                          >
                            <td className="py-3 px-4 font-mono-tabular text-xs font-medium text-[#425247] whitespace-nowrap">
                              {member.registrationCode}
                            </td>
                            <td className="py-3 px-4 font-semibold text-[#111914] whitespace-nowrap">
                              {member.fullName}
                              <span className="text-xs font-normal text-[#6B786F] mr-2">
                                ({member.gender})
                              </span>
                            </td>
                            <td className="py-3 px-4 text-xs text-[#425247] whitespace-nowrap">
                              {member.wilaya}
                            </td>
                            <td className="py-3 px-4 text-xs text-[#425247]">
                              <span className="font-medium text-[#111914]">
                                {member.fawj}
                              </span>
                              <span className="mx-1.5 text-[#9AA69E]">·</span>
                              <span>{member.patrolName}</span>
                            </td>
                            <td className="py-3 px-4 font-mono-tabular text-xs text-[#546359] whitespace-nowrap">
                              {member.joinYear}
                            </td>
                            <td className="py-3 px-4 whitespace-nowrap">
                              {renderStatusLabel(member.status)}
                            </td>
                            <td className="py-3 px-4 whitespace-nowrap">
                              {renderMemberRowActions(member)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Unified Table View */}
        {!loading && filteredMembers.length > 0 && viewMode === 'table' && (
          <div className="border border-[#DDE3DE] rounded-xl overflow-hidden bg-white">
            <div className="overflow-x-auto">
              <table className="w-full text-right border-collapse">
                <thead>
                  <tr className="border-b border-[#E2E8E3] text-xs font-semibold text-[#546359] bg-[#F7FAF8]">
                    <th className="py-3.5 px-4">رقم التسجيل</th>
                    <th className="py-3.5 px-4">الاسم الكامل</th>
                    <th className="py-3.5 px-4">التصنيف الكشفي</th>
                    <th className="py-3.5 px-4">الولاية</th>
                    <th className="py-3.5 px-4">الفوج والطليعة</th>
                    <th className="py-3.5 px-4">الحالة</th>
                    <th className="py-3.5 px-4 text-left">الإجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF2EE] text-sm">
                  {filteredMembers.map((member) => {
                    const meta = RANK_METADATA[member.rank];
                    return (
                      <tr
                        key={member.id}
                        className="hover:bg-[#F9FBFA] transition-colors"
                      >
                        <td className="py-3 px-4 font-mono-tabular text-xs font-medium text-[#425247] whitespace-nowrap">
                          {member.registrationCode}
                        </td>
                        <td className="py-3 px-4 font-semibold text-[#111914] whitespace-nowrap">
                          {member.fullName}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1.5 text-xs font-bold ${meta.badgeTextClass}`}
                          >
                            <RankInsigniaIcon rank={member.rank} className="w-3.5 h-3.5" />
                            <span>{member.rank}</span>
                          </span>
                        </td>
                        <td className="py-3 px-4 text-xs text-[#425247] whitespace-nowrap">
                          {member.wilaya}
                        </td>
                        <td className="py-3 px-4 text-xs text-[#425247]">
                          <span className="font-medium text-[#111914]">
                            {member.fawj}
                          </span>
                          <span className="mx-1.5 text-[#9AA69E]">·</span>
                          <span>{member.patrolName}</span>
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          {renderStatusLabel(member.status)}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          {renderMemberRowActions(member)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
