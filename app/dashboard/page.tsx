"use client";
import Link from "next/link";
import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { useUserStore } from "@/lib/store/user";
import CountUp from "@/components/ui/CountUp";
import TextHighlight from "@/components/ui/TextHighlight";
import GlowCard from "@/components/ui/GlowCard";
import ScrollReveal from "@/components/ui/ScrollReveal";
import ProgressBar from "@/components/ui/ProgressBar";
import DonutRing from "@/components/ui/DonutRing";
import { computeTargets } from "@/lib/nutrition/targets";

const queryClient = new QueryClient();

function DashboardContent() {
  const {
    firstName,
    lastName,
    email,
    weightKg,
    heightCm,
    age,
    gender,
    goal,
    level,
    activityLevel,
    cuisinePreference,
    workoutStreak,
    nutritionStreak,
    waterStreak,
    bmi,
    bmiCategory,
  } = useUserStore();

  const name = firstName || "Athlete";
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const today = new Date().toISOString().split("T")[0];

  // Fetch today's meal logs
  const { data: mealLogs = [] } = useQuery({
    queryKey: ["meal-logs", email, today],
    queryFn: async () => {
      const res = await fetch(`/api/nutrition/daily-summary?userId=${email}&date=${today}`);
      if (!res.ok) return [];
      const data = await res.json();
      return data.mealLogs || [];
    },
    enabled: !!email,
    refetchInterval: 30000, // Refetch every 30 seconds
    staleTime: 10000, // Consider data stale after 10 seconds
  });

  // Calculate today's nutrition totals
  const consumed = mealLogs.reduce(
    (acc, meal: any) => ({
      calories: acc.calories + (meal.calories || 0),
      protein_g: acc.protein_g + (meal.protein_g || 0),
      carbs_g: acc.carbs_g + (meal.carbs_g || 0),
      fat_g: acc.fat_g + (meal.fat_g || 0),
    }),
    { calories: 0, protein_g: 0, carbs_g: 0, fat_g: 0 }
  );

  // Calculate targets if we have profile data
  const targets = weightKg && heightCm && age ? (() => {
    const genderMap: 'male' | 'female' | 'other' = 
      gender.toLowerCase() === 'male' ? 'male' : 
      gender.toLowerCase() === 'female' ? 'female' : 'other';
    const activityMap = ['sedentary', 'lightly_active', 'moderately_active', 'very_active', 'extra_active'].includes(activityLevel)
      ? activityLevel as 'sedentary' | 'lightly_active' | 'moderately_active' | 'very_active' | 'extra_active'
      : 'moderately_active';
    const goalMap: 'lose' | 'maintain' | 'gain' = 
      goal.toLowerCase().includes('loss') || goal.toLowerCase().includes('lose') ? 'lose' :
      goal.toLowerCase().includes('gain') || goal.toLowerCase().includes('muscle') ? 'gain' : 'maintain';
    return computeTargets(weightKg, heightCm, age, genderMap, activityMap, goalMap);
  })() : null;

  const remaining = targets ? {
    calories: Math.max(0, targets.target_calories - consumed.calories),
    protein_g: Math.max(0, targets.target_protein_g - consumed.protein_g),
    carbs_g: Math.max(0, targets.target_carbs_g - consumed.carbs_g),
    fat_g: Math.max(0, targets.target_fat_g - consumed.fat_g),
  } : null;

  const totalStreak = workoutStreak + nutritionStreak + waterStreak;
  const hasProfile = !!(weightKg && heightCm && age);

  return (
    <div className="flex flex-col gap-4 px-4 pt-4 pb-6">

      {/* ── Greeting ── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="mb-1"
      >
        <p className="font-caption text-[10px] font-light text-[var(--color-text-3)] uppercase tracking-widest">
          {new Date().toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" })}
        </p>
        <h1 className="font-heading text-[1.375rem] text-[var(--color-text-1)] tracking-wide leading-tight">
          {greeting.toUpperCase()},{" "}
          <TextHighlight color="#2563EB" delay={0.4}>
            <span className="text-[var(--color-primary)]">{name.toUpperCase()}</span>
          </TextHighlight>
        </h1>
      </motion.div>

      {/* ── Profile Summary Card ── */}
      {hasProfile && (
        <ScrollReveal direction="up" delay={0.02}>
          <GlowCard glowColor="37,99,235">
            <div className="p-4">
              <div className="flex items-center justify-between mb-3">
                <p className="font-heading text-[.875rem] text-[var(--color-text-1)] tracking-wide">YOUR PROFILE</p>
                <Link href="/profile" className="font-caption text-[10px] font-light text-[var(--color-primary)] hover:opacity-80">
                  View profile
                </Link>
              </div>
              <div className="grid grid-cols-5 gap-2">
                {[
                  { label: "Weight", val: `${weightKg}kg` },
                  { label: "Height", val: `${heightCm}cm` },
                  { label: "Age", val: `${age}yr` },
                  { label: "BMI", val: bmi ? bmi.toFixed(1) : "—" },
                  { label: "Goal", val: goal.includes("loss") ? "Lose" : goal.includes("muscle") || goal.includes("gain") ? "Gain" : "Maintain" },
                ].map((item) => (
                  <div key={item.label} className="flex flex-col items-center bg-[var(--color-surface-2)] rounded-[10px] py-2.5 px-2 border border-[var(--color-border)]">
                    <span className="font-metric text-[1rem] text-[var(--color-text-1)]">{item.val}</span>
                    <span className="font-caption text-[8px] font-light text-[var(--color-text-3)] uppercase tracking-wide mt-0.5">{item.label}</span>
                  </div>
                ))}
              </div>
              {level && (
                <div className="mt-3 pt-3 border-t border-[var(--color-border)] flex items-center justify-between">
                  <span className="font-body text-[12px] text-[var(--color-text-2)]">Fitness Level</span>
                  <span className="font-body font-bold text-[12px] text-[var(--color-text-1)]">{level}</span>
                </div>
              )}
              {cuisinePreference && (
                <div className="pt-2 flex items-center justify-between">
                  <span className="font-body text-[12px] text-[var(--color-text-2)]">Cuisine Preference</span>
                  <span className="font-body font-bold text-[12px] text-[var(--color-text-1)]">{cuisinePreference}</span>
                </div>
              )}
            </div>
          </GlowCard>
        </ScrollReveal>
      )}

      {/* ── Streaks Card ── */}
      <ScrollReveal direction="up" delay={0.04}>
        <GlowCard glowColor="37,99,235">
          <div className="p-4">
            <div className="flex items-center justify-between mb-3">
              <p className="font-heading text-[.875rem] text-[var(--color-text-1)] tracking-wide">STREAKS</p>
              <span className="font-metric text-[1.25rem] text-[var(--color-primary)]">
                <CountUp to={totalStreak} duration={1.5}/>d
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[
                { label: "Workout", days: workoutStreak, icon: <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M3 7h8M1 5h3M10 5h3M1 9h3M10 9h3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/><rect x="1" y="3.5" width="3" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.5" fill="none"/><rect x="10" y="3.5" width="3" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.5" fill="none"/></svg> },
                { label: "Nutrition", days: nutritionStreak, icon: <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><circle cx="7" cy="7" r="4.5" stroke="currentColor" strokeWidth="1.5"/><path d="M4.5 7a2.5 2.5 0 005 0" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg> },
                { label: "Water", days: waterStreak, icon: <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M7 1.5C7 1.5 3 6 3 9a4 4 0 008 0c0-3-4-7.5-4-7.5z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg> },
              ].map((s) => (
                <motion.div
                  key={s.label}
                  whileHover={{ y: -2 }}
                  transition={{ duration: 0.18 }}
                  className="flex flex-col items-center gap-1.5 py-3 rounded-[12px] border border-[var(--color-border)] bg-[var(--color-surface-2)] text-[var(--color-text-1)]"
                >
                  {s.icon}
                  <CountUp to={s.days} duration={1.4} className="font-metric text-[1.375rem] leading-none"/>
                  <span className="font-caption text-[8px] font-light text-[var(--color-text-3)] uppercase tracking-wide">{s.label}</span>
                </motion.div>
              ))}
            </div>
          </div>
        </GlowCard>
      </ScrollReveal>

      {/* ── Nutrition Summary ── */}
      {targets && (
        <ScrollReveal direction="up" delay={0.06}>
          <GlowCard glowColor="37,99,235">
            <div className="p-4">
              <div className="flex items-center justify-between mb-3">
                <p className="font-heading text-[.875rem] text-[var(--color-text-1)] tracking-wide">NUTRITION TODAY</p>
              </div>

              {/* Calorie Progress */}
              <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-body text-[12px] text-[var(--color-text-2)]">Calories</span>
                  <span className="font-body font-bold text-[12px] text-[var(--color-text-1)]">
                    <CountUp to={consumed.calories} duration={1.2}/> / {targets.target_calories}
                  </span>
                </div>
                <ProgressBar 
                  value={(consumed.calories / targets.target_calories) * 100} 
                  color="var(--color-primary)" 
                  height={8}
                />
                <div className="flex justify-between mt-1">
                  <span className="font-caption text-[9px] font-light text-[var(--color-text-3)]">
                    <CountUp to={consumed.calories} duration={1}/> eaten
                  </span>
                  <span className="font-caption text-[9px] font-light text-[var(--color-text-2)]">
                    {remaining.calories} remaining
                  </span>
                </div>
              </div>

              {/* Macros Grid */}
              <div className="grid grid-cols-3 gap-2">
                {[
                  { label: "Protein", val: consumed.protein_g, goal: targets.target_protein_g, unit: "g" },
                  { label: "Carbs", val: consumed.carbs_g, goal: targets.target_carbs_g, unit: "g" },
                  { label: "Fat", val: consumed.fat_g, goal: targets.target_fat_g, unit: "g" },
                ].map((m) => (
                  <div key={m.label} className="flex flex-col items-center gap-1.5">
                    <DonutRing value={(m.val / m.goal) * 100} size={64} stroke={6} color="var(--color-primary)">
                      <CountUp to={Math.round(m.val)} duration={1.2} className="font-metric text-[13px] text-[var(--color-text-1)]"/>
                    </DonutRing>
                    <div className="text-center">
                      <p className="font-caption text-[9px] font-light text-[var(--color-text-3)]">{m.label}</p>
                      <p className="font-caption text-[8px] font-light text-[var(--color-text-4)]">{m.goal}{m.unit} goal</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Meals Summary */}
              <div className="mt-4 pt-4 border-t border-[var(--color-border)]">
                <p className="font-body font-bold text-[11px] text-[var(--color-text-3)] uppercase tracking-wider mb-2">Today's Meals</p>
                {mealLogs.length === 0 ? (
                  <p className="font-body text-[12px] text-[var(--color-text-3)] text-center py-2">No meals logged yet</p>
                ) : (
                  <div className="flex flex-col gap-1.5">
                    {mealLogs.slice(0, 4).map((meal: any, i: number) => (
                      <div key={i} className="flex items-center justify-between py-2 px-3 rounded-[8px] bg-[var(--color-surface-2)]">
                        <div className="flex-1 min-w-0">
                          <p className="font-body font-bold text-[11px] text-[var(--color-text-1)] truncate">{meal.food_name}</p>
                          <p className="font-caption text-[9px] font-light text-[var(--color-text-3)]">
                            {meal.meal_type?.charAt(0).toUpperCase() + meal.meal_type?.slice(1)}
                          </p>
                        </div>
                        <span className="font-metric text-[12px] text-[var(--color-text-1)]">{meal.calories}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </GlowCard>
        </ScrollReveal>
      )}

      {/* ── Quick Actions ── */}
      <ScrollReveal direction="up" delay={0.08}>
        <GlowCard glowColor="37,99,235">
          <div className="p-4">
            <p className="font-heading text-[.875rem] text-[var(--color-text-1)] tracking-wide mb-3">QUICK ACTIONS</p>
            <div className="grid grid-cols-2 gap-2">
              <Link href="/nutrition">
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="h-20 rounded-[12px] border-2 border-[var(--color-border)] bg-[var(--color-surface-2)] flex flex-col items-center justify-center gap-1.5 transition-colors hover:border-[var(--color-primary)]"
                >
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <circle cx="10" cy="10" r="6" stroke="var(--color-primary)" strokeWidth="1.75"/>
                    <path d="M7 10a3 3 0 006 0" stroke="var(--color-primary)" strokeWidth="1.75" strokeLinecap="round"/>
                  </svg>
                  <span className="font-body font-bold text-[12px] text-[var(--color-text-1)]">Log Meal</span>
                </motion.div>
              </Link>

              <Link href="/workouts">
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="h-20 rounded-[12px] border-2 border-[var(--color-border)] bg-[var(--color-surface-2)] flex flex-col items-center justify-center gap-1.5 transition-colors hover:border-[var(--color-primary)]"
                >
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <path d="M4 10h12M2 7h4M14 7h4M2 13h4M14 13h4" stroke="var(--color-primary)" strokeWidth="1.75" strokeLinecap="round"/>
                    <rect x="2" y="5.5" width="4" height="9" rx="2" stroke="var(--color-primary)" strokeWidth="1.75" fill="none"/>
                    <rect x="14" y="5.5" width="4" height="9" rx="2" stroke="var(--color-primary)" strokeWidth="1.75" fill="none"/>
                  </svg>
                  <span className="font-body font-bold text-[12px] text-[var(--color-text-1)]">Start Workout</span>
                </motion.div>
              </Link>
            </div>
          </div>
        </GlowCard>
      </ScrollReveal>

      {/* ── Empty State if no profile ── */}
      {!hasProfile && (
        <ScrollReveal direction="up" delay={0.03}>
          <GlowCard glowColor="37,99,235">
            <div className="p-6 text-center">
              <div className="w-12 h-12 rounded-full bg-[var(--color-primary-light)] border-2 border-[var(--color-primary)] flex items-center justify-center mx-auto mb-3">
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <circle cx="10" cy="7" r="3" stroke="var(--color-primary)" strokeWidth="1.75"/>
                  <path d="M4 17c0-3.5 2.5-6 6-6s6 2.5 6 6" stroke="var(--color-primary)" strokeWidth="1.75" strokeLinecap="round"/>
                </svg>
              </div>
              <p className="font-heading text-[1rem] text-[var(--color-text-1)] tracking-wide mb-2">Complete Your Profile</p>
              <p className="font-body text-[12px] text-[var(--color-text-2)] mb-4">
                Set up your profile to see personalized nutrition and workout recommendations
              </p>
              <Link href="/profile">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="h-10 px-6 rounded-[10px] bg-[#2563EB] text-white font-body font-bold text-[13px] hover:bg-[#1D4ED8] transition-colors"
                >
                  Set Up Profile
                </motion.button>
              </Link>
            </div>
          </GlowCard>
        </ScrollReveal>
      )}
    </div>
  );
}

export default function DashboardPage() {
  return (
    <QueryClientProvider client={queryClient}>
      <DashboardContent />
    </QueryClientProvider>
  );
}
