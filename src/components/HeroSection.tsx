import React, { useState } from 'react';
import { ArrowDownLeft, Users } from 'lucide-react';
import { AlgerianScoutsEmblem, RankInsigniaIcon } from './AlgerianScoutsEmblem';
import { RANK_METADATA, SCOUT_RANKS, type ScoutRank } from '../types/scout';

interface HeroSectionProps {
  rankCounts: Record<ScoutRank, number>;
  totalMembers: number;
  onSelectRankFilter: (rank: ScoutRank) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  rankCounts,
  totalMembers,
  onSelectRankFilter,
}) => {
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  return (
    <section id="hero" className="bg-white border-b border-[#E2E8E3]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
        {/* 2-Column Institutional Hero Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Editorial & Emblem Column */}
          <div className="lg:col-span-6 flex flex-col justify-between py-2">
            <div>
              <div className="flex items-center gap-4 mb-6">
                <AlgerianScoutsEmblem size="lg" />
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-[#0E4B33] tracking-wide">
                    تأسست سنة 1935 · حركة تربوية تطوعية وطنية
                  </p>
                  <p className="text-sm text-[#4B5950]">
                    القيادة العامة — السجل الرقمي للانخراط والتصنيف الكشفي
                  </p>
                </div>
              </div>

              <h1
                className="font-display font-extrabold text-[#111914] leading-[1.2] mb-5"
                style={{
                  fontSize: 'clamp(2rem, 3.6vw, 3.25rem)',
                  textWrap: 'balance',
                }}
              >
                بوابة التسجيل وقوائم المنخرطين في الكشافة الإسلامية الجزائرية
              </h1>

              <p className="text-base sm:text-lg text-[#3D4B41] leading-relaxed max-w-2xl mb-8">
                سجّل بيانات المنتسبين الجدد عبر الولايات الثماني والخمسين، واستعرض قوائم المنخرطين مصنفةً بدقة وفق المراحل الكشفية المعتمدة: قائد، جوال، كشاف متقدم، كشاف، وشبل.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <a
                href="#register"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#0E4B33] text-white text-sm font-semibold rounded-lg hover:bg-[#0A3A27] transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
              >
                <span>تسجيل منخرط جديد</span>
                <ArrowDownLeft className="w-4 h-4" />
              </a>

              <a
                href="#directory"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#F4F7F5] text-[#111914] border border-[#D6E0D8] text-sm font-semibold rounded-lg hover:bg-[#E9EFEA] transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
              >
                <Users className="w-4 h-4 text-[#0E4B33]" />
                <span>استعراض قوائم المنخرطين</span>
                <span className="font-mono-tabular text-[#0E4B33]">({totalMembers})</span>
              </a>
            </div>
          </div>

          {/* Official Emblem Visual Column */}
          <div className="lg:col-span-6">
            <div className="relative h-full min-h-[320px] lg:min-h-[400px] rounded-xl overflow-hidden border border-[#DDE3DE] bg-[#F4F7F5] flex flex-col justify-between">
              {!heroImgFailed ? (
                <img
                  src="/sma-logo.svg"
                  alt="الشعار الرسمي للكشافة الإسلامية الجزائرية — زهرة الفل والهلال الأخضر وكن مستعداً"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="w-full h-full max-h-[340px] object-contain p-6 sm:p-8 mx-auto my-auto"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center text-[#111914]">
                  <AlgerianScoutsEmblem size="xl" className="mb-4" />
                  <p className="font-display text-xl font-bold">
                    الكشافة الإسلامية الجزائرية
                  </p>
                  <p className="text-sm text-[#4B5950] mt-1">
                    كن مستعداً · الجزائر
                  </p>
                </div>
              )}
              <div className="px-5 py-3.5 bg-white border-t border-[#E2E8E3] flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs text-[#546359]">
                    الشعار الرسمي المعتمد · زهرة الفل الخماسية والهلال الأخضر
                  </p>
                  <p className="font-display text-sm font-bold text-[#111914]">
                    الكشافة الإسلامية الجزائرية — كن مستعداً
                  </p>
                </div>
                <span className="text-xs font-medium text-[#0E4B33]">
                  58 ولاية · أفواج وطنية
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width 5-Rank Classification Strip Directly Beneath Split */}
        <div className="mt-10 pt-8 border-t border-[#E5EAE6]">
          <div className="flex items-center justify-between gap-4 mb-4">
            <h2 className="font-display text-base font-bold text-[#111914]">
              توزيع المنخرطين حسب التصنيف الكشفي المعتمد
            </h2>
            <span className="text-xs text-[#546359] tabular-nums">
              الإجمالي المسجل: {totalMembers} منخرط
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {SCOUT_RANKS.map((rank) => {
              const meta = RANK_METADATA[rank];
              const count = rankCounts[rank] ?? 0;
              return (
                <a
                  key={rank}
                  href="#directory"
                  onClick={() => onSelectRankFilter(rank)}
                  className="group flex flex-col justify-between p-4 rounded-xl bg-[#F9FBFA] border border-[#E1E7E2] hover:border-[#0E4B33] hover:bg-white transition-colors"
                >
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span
                      className={`inline-flex items-center gap-1.5 text-sm font-bold ${meta.badgeTextClass}`}
                    >
                      <RankInsigniaIcon rank={rank} className="w-4 h-4" />
                      <span>{rank}</span>
                    </span>
                    <span className="font-mono-tabular text-xl font-bold text-[#111914]">
                      {count}
                    </span>
                  </div>
                  <div className="text-xs text-[#546359] flex items-center justify-between gap-2">
                    <span className="truncate">{meta.unitLabel}</span>
                    <span className="shrink-0 tabular-nums">{meta.ageRange}</span>
                  </div>
                </a>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
