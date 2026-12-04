import { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { auth, signInWithGoogle, signOutAccount } from './lib/firebase';
import {
  deleteScoutMember,
  registerScoutMember,
  seedInitialAlgerianScouts,
  subscribePublicRoster,
  updateScoutRosterEntry,
} from './lib/scoutService';
import type {
  MemberStatus,
  ScoutRank,
  ScoutRegistrationInput,
  ScoutRosterMember,
} from './types/scout';
import { ErrorBoundary } from './components/ErrorBoundary';
import { HeaderNav } from './components/HeaderNav';
import { HeroSection } from './components/HeroSection';
import { RankClassificationsSection } from './components/RankClassificationsSection';
import { MemberDirectory } from './components/MemberDirectory';
import { RegistrationForm } from './components/RegistrationForm';
import { MemberCardModal } from './components/MemberCardModal';
import { AlgerianScoutsEmblem } from './components/AlgerianScoutsEmblem';

function ScoutsPortalApp() {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  const [members, setMembers] = useState<ScoutRosterMember[]>([]);
  const [rosterLoading, setRosterLoading] = useState(true);
  const [rosterError, setRosterError] = useState<string | null>(null);

  const [selectedRankFilter, setSelectedRankFilter] = useState<ScoutRank | 'الكل'>('الكل');
  const [preselectedRegisterRank, setPreselectedRegisterRank] = useState<ScoutRank | null>(null);
  const [activeCardMember, setActiveCardMember] = useState<ScoutRosterMember | null>(null);
  const [seeding, setSeeding] = useState(false);

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthLoading(false);
    });
    return () => unsubAuth();
  }, []);

  useEffect(() => {
    setRosterLoading(true);
    setRosterError(null);

    const unsubRoster = subscribePublicRoster(
      (data) => {
        setMembers(data);
        setRosterLoading(false);
      },
      (err) => {
        setRosterError(err.message);
        setRosterLoading(false);
      }
    );

    return () => unsubRoster();
  }, []);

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

  const handleSignIn = async () => {
    try {
      await signInWithGoogle();
    } catch (error) {
      console.error('Auth sign-in error:', error);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOutAccount();
    } catch (error) {
      console.error('Auth sign-out error:', error);
    }
  };

  const handleSignInAndSubmit = async (
    input: ScoutRegistrationInput
  ): Promise<ScoutRosterMember> => {
    const cred = await signInWithGoogle();
    return registerScoutMember(input, cred.user.uid);
  };

  const handleSubmitAuthenticated = async (
    input: ScoutRegistrationInput
  ): Promise<ScoutRosterMember> => {
    if (!user) {
      throw new Error('المستخدم غير مسجل الدخول');
    }
    return registerScoutMember(input, user.uid);
  };

  const handleSeedSampleData = async () => {
    setSeeding(true);
    try {
      let currentUid = user?.uid;
      if (!currentUid) {
        const cred = await signInWithGoogle();
        currentUid = cred.user.uid;
      }
      await seedInitialAlgerianScouts(currentUid);
    } catch (err) {
      setRosterError(err instanceof Error ? err.message : String(err));
    } finally {
      setSeeding(false);
    }
  };

  const handleUpdateMember = async (
    scoutId: string,
    updates: { rank?: ScoutRank; status?: MemberStatus }
  ) => {
    await updateScoutRosterEntry(scoutId, updates);
  };

  const handleDeleteMember = async (scoutId: string) => {
    await deleteScoutMember(scoutId);
  };

  return (
    <div dir="rtl" className="min-h-screen flex flex-col bg-[#F8FAF8] text-[#111914]">
      <HeaderNav
        user={user}
        authLoading={authLoading}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
      />

      <main className="flex-1">
        <HeroSection
          rankCounts={rankCounts}
          totalMembers={members.length}
          onSelectRankFilter={(rank) => setSelectedRankFilter(rank)}
        />

        <RankClassificationsSection
          rankCounts={rankCounts}
          onFilterRank={(rank) => setSelectedRankFilter(rank)}
          onPreselectRankForRegister={(rank) => setPreselectedRegisterRank(rank)}
        />

        <MemberDirectory
          members={members}
          loading={rosterLoading}
          error={rosterError}
          user={user}
          selectedRank={selectedRankFilter}
          onSelectRank={setSelectedRankFilter}
          onOpenMemberCard={(member) => setActiveCardMember(member)}
          onUpdateMember={handleUpdateMember}
          onDeleteMember={handleDeleteMember}
          onSeedSampleData={handleSeedSampleData}
          seeding={seeding}
        />

        <RegistrationForm
          user={user}
          preselectedRank={preselectedRegisterRank}
          onSignInAndSubmit={handleSignInAndSubmit}
          onSubmitAuthenticated={handleSubmitAuthenticated}
          onOpenMemberCard={(member) => setActiveCardMember(member)}
        />
      </main>

      <footer className="bg-white border-t border-[#E2E8E3] py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <AlgerianScoutsEmblem size="sm" />
            <div>
              <p className="font-display text-sm font-bold text-[#111914]">
                الكشافة الإسلامية الجزائرية
              </p>
              <p className="text-xs text-[#546359]">
                بوابة الانخراط وتصنيف المنخرطين · كن مستعداً
              </p>
            </div>
          </div>

          <nav className="flex items-center gap-6 text-xs font-medium text-[#425247]">
            <a href="#hero" className="hover:text-[#0E4B33]">
              الرئيسية
            </a>
            <a href="#classifications" className="hover:text-[#0E4B33]">
              التصنيفات الخمسة
            </a>
            <a href="#directory" className="hover:text-[#0E4B33]">
              قوائم المنخرطين
            </a>
            <a href="#register" className="hover:text-[#0E4B33]">
              استمارة التسجيل
            </a>
          </nav>
        </div>
      </footer>

      <MemberCardModal
        member={activeCardMember}
        user={user}
        onClose={() => setActiveCardMember(null)}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ScoutsPortalApp />
    </ErrorBoundary>
  );
}
