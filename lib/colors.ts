export function getPushupColor(total?: number | null) {
  if (!total) {
    return {
      bg: "bg-goalGrey/18",
      text: "text-zinc-300",
      border: "border-goalGrey/25"
    };
  }

  if (total < 10) {
    return { bg: "bg-goalRed/18", text: "text-red-300", border: "border-goalRed/35" };
  }
  if (total <= 20) {
    return {
      bg: "bg-goalOrange/18",
      text: "text-orange-300",
      border: "border-goalOrange/35"
    };
  }
  if (total <= 50) {
    return {
      bg: "bg-goalYellow/18",
      text: "text-yellow-200",
      border: "border-goalYellow/35"
    };
  }
  if (total <= 75) {
    return { bg: "bg-goalTeal/18", text: "text-teal-200", border: "border-goalTeal/35" };
  }
  if (total <= 100) {
    return {
      bg: "bg-goalGreen/18",
      text: "text-green-300",
      border: "border-goalGreen/35"
    };
  }

  return { bg: "bg-goalGold/18", text: "text-amber-200", border: "border-goalGold/35" };
}
