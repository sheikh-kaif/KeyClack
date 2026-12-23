// Highest first. "chapters" is how many completed chapters each medal needs.
const MEDALS = [
  { name: "Gold", icon: "🥇", chapters: 11 },
  { name: "Silver", icon: "🥈", chapters: 8 },
  { name: "Bronze", icon: "🥉", chapters: 4 },
];
export const medalFor = (completed) => MEDALS.find((m) => completed >= m.chapters);
