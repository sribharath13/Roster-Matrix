
export interface RawRosterRow {
  Name1?: string;
  Email1?: string;
  Terminal?: string;
  "Contracted Hours"?: string | number;
  "Select Month"?: string;
  Dates?: string;
}

export interface ShiftData {
  day: number;
  shift: 'AM' | 'PM';
}

export interface ProcessedStaff {
  sNo: number;
  email: string;
  contract: string | number;
  name: string;
  shifts: Record<number, string>; // day_number -> "AM", "PM", or "AM/PM"
}

export interface RosterContext {
  monthName: string;
  year: number;
  daysInMonth: number;
  staff: ProcessedStaff[];
}
