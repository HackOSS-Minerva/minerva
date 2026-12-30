export const shiftColors = ["blue", "violet", "rose", "amber", "emerald", "cyan"] as const;

export type ShiftColor = (typeof shiftColors)[number];

export const shiftColorStyles: Record<ShiftColor, string> = {
  blue: "border-blue-900 bg-blue-800 text-white dark:border-blue-600 dark:bg-blue-800 dark:text-white",
  violet:
    "border-violet-900 bg-violet-800 text-white dark:border-violet-600 dark:bg-violet-800 dark:text-white",
  rose: "border-rose-900 bg-rose-800 text-white dark:border-rose-600 dark:bg-rose-800 dark:text-white",
  amber:
    "border-amber-900 bg-amber-800 text-white dark:border-amber-600 dark:bg-amber-800 dark:text-white",
  emerald:
    "border-emerald-900 bg-emerald-800 text-white dark:border-emerald-600 dark:bg-emerald-800 dark:text-white",
  cyan: "border-cyan-900 bg-cyan-800 text-white dark:border-cyan-600 dark:bg-cyan-800 dark:text-white",
};
