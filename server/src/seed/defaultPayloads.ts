import type { ScreenKey } from "../models/ScreenDocument.js";

/** Unsplash image helper — IDs are `timestamp-suffix` from share links. */
const u = (id: string, w = 800) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;

export const defaultPayloads: Record<ScreenKey, unknown> = {
  onboarding: {
    brand: "FITLIFE",
    badge: "LIVE THE MOVEMENT",
    titleLines: ["WELCOME TO", "FITLIFE."],
    subtitle:
      "Your fitness journey starts here. High-performance coaching in the palm of your hand.",
    backgroundImage: u("1571019614242-c5c5dee9f50b", 1200),
    accent: "#A2FF86",
  },
  home: {
    brand: "FITLIFE",
    avatarUrl: u("1535713875002-d1d0cf377fde", 200),
    goalPercent: 75,
    stats: [
      { id: "kcal", label: "KCAL", value: "1,240", icon: "flame" },
      { id: "steps", label: "STEPS", value: "8,432", icon: "footprints" },
      { id: "water", label: "LITERS", value: "1.8", icon: "droplet" },
    ],
    mantra: "The only bad workout is the one that didn't happen.",
    featuredWorkout: {
      badge: "HIGH INTENSITY",
      title: "FULL BODY BLAST",
      durationMin: 45,
      calories: 650,
      imageUrl: u("1581009146145-b5ef050c2e1e", 900),
    },
    nutritionPreview: {
      consumed: 1840,
      goal: 2400,
      protein: { current: 142, goal: 180 },
      carbs: { current: 210, goal: 250 },
    },
  },
  workouts: {
    brand: "FITLIFE",
    avatarUrl: u("1527980965264-3f4d921f76ee", 200),
    headline: "FUEL YOUR MOMENTUM",
    subheadline:
      "Curated sessions for every level. Push harder, recover smarter.",
    filters: ["BEGINNER", "INTERMEDIATE", "ADVANCED"],
    activeFilter: "BEGINNER",
    hiitCard: {
      badges: ["EXTREME INTENSITY", "45 MIN"],
      title: "HIIT POWER",
      illustrationUrl: u("1517836357463-d25dfeac3438", 900),
    },
    coreCard: {
      title: "CORE CRUSHER",
      meta: "20 MIN | MID",
      imageUrl: u("1517964603303-10a132c7e3e6", 900),
    },
    yogaCard: {
      title: "YOGA FLOW",
      description: "Mobility, breath, and steady strength.",
      meta: "30 MIN • LOW INTENSITY",
      imageUrl: u("1544367567-0f2fcb09e0b6", 600),
    },
    customRoutine: {
      title: "CUSTOM ROUTINE",
      subtitle: "Build your own protocol.",
    },
    trending: {
      title: "FAST BURN SESSIONS",
      eyebrow: "TRENDING NOW",
      items: [
        {
          title: "POWER LIFT",
          meta: "Strength • 40M",
          imageUrl: u("1534438327276-14e5300d3b51", 500),
        },
        {
          title: "STAMINA 101",
          meta: "Endurance • 25M",
          imageUrl: u("1517836357463-d25dfeac3438", 500),
        },
      ],
    },
  },
  nutrition: {
    brand: "FitLife",
    avatarUrl: u("1494790108377-be9c29b29330", 200),
    dailyEnergy: {
      consumed: 1420,
      goal: 2200,
      consumedLabel: "CONSUMED",
      leftLabel: "780 KCAL LEFT",
    },
    macros: [
      { name: "PROTEIN", current: 112, goal: 160, unit: "g", tone: "green" },
      { name: "CARBS", current: 180, goal: 220, unit: "g", tone: "blue" },
      { name: "FATS", current: 48, goal: 70, unit: "g", tone: "green" },
    ],
    mealDiaryTitle: "MEAL DIARY",
    mealDiaryDate: "Today, Oct 24",
    meals: [
      {
        id: "1",
        name: "Breakfast",
        ingredients: "Oats, Blueberries, Almonds",
        calories: 420,
        imageUrl: u("1493770348161-369560ae357d", 400),
      },
      {
        id: "2",
        name: "Lunch",
        ingredients: "Grilled Chicken, Quinoa, Greens",
        calories: 540,
        imageUrl: u("1546069901-ba9599a7e63c", 400),
      },
      {
        id: "3",
        name: "Dinner",
        ingredients: "Salmon, Asparagus, Sweet Potato",
        calories: 380,
        imageUrl: u("1467003909584-2f8a72700288", 400),
      },
      {
        id: "4",
        name: "Snacks",
        ingredients: "Greek Yogurt, Honey",
        calories: 180,
        imageUrl: u("1488477181946-642144229c72", 400),
      },
    ],
    aiInsight: {
      title: "AI INSIGHT",
      html: `You've hit <span class="hl">70% of your protein goal</span> today. Consider a high-protein dinner to finish strong.`,
    },
  },
};
