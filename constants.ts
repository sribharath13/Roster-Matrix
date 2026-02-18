
export const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

export const getMonthIndex = (monthName: string): number => {
  const index = MONTHS.findIndex(m => m.toLowerCase() === monthName.toLowerCase());
  return index === -1 ? 0 : index;
};

export const getDaysInMonth = (year: number, month: number): number => {
  return new Date(year, month + 1, 0).getDate();
};

export const getDayName = (year: number, month: number, day: number): string => {
  return new Date(year, month, day).toLocaleDateString('en-US', { weekday: 'short' });
};

export const formatDateColumn = (year: number, month: number, day: number): string => {
  const d = String(day).padStart(2, '0');
  const m = String(month + 1).padStart(2, '0');
  const dayName = getDayName(year, month, day);
  return `${d}/${m}/${year} (${dayName})`;
};
