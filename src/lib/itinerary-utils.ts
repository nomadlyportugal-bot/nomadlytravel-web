export const getDifficultyColor = (difficulty: string) => {
  switch (difficulty) {
    case "easy":
      return "bg-green-500/10 text-green-700 border-green-500/20";
    case "moderate":
      return "bg-yellow-500/10 text-yellow-700 border-yellow-500/20";
    case "hard":
      return "bg-red-500/10 text-red-700 border-red-500/20";
    default:
      return "bg-muted";
  }
};

export const getDifficultyLabel = (difficulty: string) => {
  switch (difficulty) {
    case "easy":
      return "Facile";
    case "moderate":
      return "Modéré";
    case "hard":
      return "Difficile";
    default:
      return difficulty;
  }
};
