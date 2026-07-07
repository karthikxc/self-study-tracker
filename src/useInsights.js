export default function useInsights(streak, weeklyProgress) {
  if (streak >= 7) return "🔥 Strong discipline habit";
  if (streak >= 3) return "📈 Consistency improving";
  return "⚠️ Focus on small daily sessions";
}
