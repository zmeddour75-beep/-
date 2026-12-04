import React, { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { AlgerianScoutsEmblem, RankInsigniaIcon } from './AlgerianScoutsEmblem';
import { RANK_METADATA, SCOUT_RANKS, type ScoutRank } from '../types/scout';

interface RankClassificationsSectionProps {
  rankCounts: Record<ScoutRank, number>;
  onFilterRank: (rank: ScoutRank) => void;
  onPreselectRankForRegister: (rank: ScoutRank) => void;
}

export const RankClassificationsSection: React.FC<RankClassificationsSectionProps> = ({
  rankCounts,
  onFilterRank,
  onPreselectRankForRegister,
}) => {
  const [activityImgFailed, setActivityImgFailed] = useState(false);

  return (
    <section id="classifications" className="py-12 lg:py-16 bg-[#F8FAF8] border-b border-[#E2E8E3]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-10">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold text-[#0E4B33] mb-2">
              الهيكلة التربوية للكشافة الإسلامية الجزائرية
            </p>
            <h2
              className="font-display text-2xl sm:text-3xl font-bold text-[#111914] mb-3"
              style={{ textWrap: 'balance' }}
            >
              تصنيف المنخرطين عبر المراحل الكشفية الخمس
            </h2>
            <p className="text-sm sm:text-base text-[#4B5950] leading-relaxed max-w-2xl">
              تعتمد الكشافة الإسلامية الجزائرية مساراً تربوياً متدرجاً يراعي الفئات العمرية والقدرات القيادية لكل منخرط، بدءاً من مرحلة الأشبال وصولاً إلى الجوالة والقادة المؤطرين.
            </p>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-xl overflow-hidden border border-[#DDE3DE] bg-white">
              {!activityImgFailed ? (
                <img
                  src="/src/assets/images/scout_patrol_activity_1796380659191.jpg"
                  alt="نشاط كشفي لتعلم العقد والإسعافات الأولية في الطبيعة"
                  referrerPolicy="no-referrer"
                  onError={() => setActivityImgFailed(true)}
                  className="w-full h-48 object-cover"
                />
              ) : (
                <div className="w-full h-48 bg-[#0E4B33] flex items-center justify-center p-6">
                  <AlgerianScoutsEmblem size="lg" />
                </div>
              )}
              <div className="px-4 py-3 flex items-center justify-between text-xs text-[#4B5950] bg-white border-t border-[#E8ECE9]">
                <span>التكوين الميداني · العقد الكشفية والإسعاف</span>
                <span className="font-medium text-[#0E4B33]">نظام الطلائع والباقات</span>
              </div>
            </div>
          </div>
        </div>

        {/* 5 Rank Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {SCOUT_RANKS.map((rank) => {
            const meta = RANK_METADATA[rank];
            const count = rankCounts[rank] ?? 0;

            return (
              <article
                key={rank}
                className="bg-white border border-[#DDE3DE] rounded-xl p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-[#EEF2EE]">
                    <div className="flex items-center gap-2">
                      <span
                        className={`inline-flex items-center justify-center w-8 h-8 rounded-lg ${meta.badgeBgClass} ${meta.badgeTextClass} border ${meta.borderClass}`}
                      >
                        <RankInsigniaIcon rank={rank} className="w-4 h-4" />
                      </span>
                      <h3 className="font-display text-lg font-bold text-[#111914]">
                        {rank}
                      </h3>
                    </div>
                    <span className="font-mono-tabular text-sm font-semibold text-[#0E4B33]">
                      {count}
                    </span>
                  </div>

                  <div className="text-xs text-[#546359] space-y-1 mb-3">
                    <div>
                      <span className="font-semibold text-[#111914]">الفئة العمرية:</span>{' '}
                      <span className="tabular-nums">{meta.ageRange}</span>
                    </div>
                    <div>
                      <span className="font-semibold text-[#111914]">الوحدة:</span>{' '}
                      <span>{meta.unitLabel}</span>
                    </div>
                    <div>
                      <span className="font-semibold text-[#111914]">الشعار:</span>{' '}
                      <span>{meta.motto}</span>
                    </div>
                  </div>

                  <p className="text-xs text-[#4B5950] leading-relaxed mb-5">
                    {meta.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#EEF2EE] flex items-center justify-between gap-2 text-xs font-semibold">
                  <a
                    href="#directory"
                    onClick={() => onFilterRank(rank)}
                    className="text-[#0E4B33] hover:underline whitespace-nowrap"
                  >
                    عرض القائمة ({count})
                  </a>
                  <a
                    href="#register"
                    onClick={() => onPreselectRankForRegister(rank)}
                    className="inline-flex items-center gap-1 text-[#B91C1C] hover:underline whitespace-nowrap"
                  >
                    <span>تسجيل كـ {rank}</span>
                    <ArrowLeft className="w-3.5 h-3.5" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
