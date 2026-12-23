// [icon, name, how to earn it, stat, target]
const LIST = [
  ["🔑", "First keys", "Finish your first run", "runs", 1],
  ["📝", "Regular", "Finish 25 runs", "runs", 25],
  ["🏅", "Dedicated", "Finish 100 runs", "runs", 100],
  ["🎯", "Perfect shot", "Get 100% accuracy once", "perfect", 1],
  ["📅", "Coming back", "Practise on 3 different days", "days", 3],
  ["🔥", "Committed", "Practise on 14 different days", "days", 14],
  ["📘", "First chapter", "Complete 1 chapter", "chapters", 1],
  ["🎓", "Graduate", "Complete all 11 chapters", "chapters", 11],
  ["🐇", "Quick fingers", "30 WPM in a full Freestyle passage", "best", 30],
  ["⚡", "Lightning", "50 WPM in a full Freestyle passage", "best", 50],
  ["🚀", "Typing master", "70 WPM in a full Freestyle passage", "best", 70],
];
export const badges = (stats, chapters) => LIST.map(([icon, name, how, stat, target]) => {
  const value = Math.min({ ...stats, chapters }[stat] || 0, target);
  return { icon, name, how, value, target, earned: value >= target };
});
