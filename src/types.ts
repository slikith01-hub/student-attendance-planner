export type SelfAttendanceStatus = 'Present' | 'Absent' | 'Late' | 'No Class' | 'Unmarked';

export interface Subject {
  id: string;
  code: string;
  name: string;
  color: string; // e.g., 'teal', 'emerald', 'sky', 'rose', 'indigo', 'amber', 'purple'
  targetPct: number; // default: 75
}

export interface DaySlot {
  slotNumber: number; // 1 to 7
  subjectId: string | null; // null represents empty/free lecture slot
  timeLabel: string; // e.g., "09:00 AM"
}

// Fixed sequence schedule for weekly cycle
export interface DaySchedule {
  dayName: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday';
  slots: DaySlot[]; // Always 7 slots representation
}

export interface AttendanceRecord {
  id: string; // format: `${date}_${slot}`
  date: string; // YYYY-MM-DD
  slot: number; // 1 to 7
  subjectId: string | null;
  status: SelfAttendanceStatus;
  notes?: string;
  timestamp?: string; // time recorded
}

export interface BunkCalculationResult {
  currentRate: number;
  attended: number;
  totalConducted: number;
  status: 'SAFE' | 'WARNING' | 'CRITICAL';
  bunkableCount: number; // How many more consecutive sessions can be skipped
  neededToRecover: number; // How many consecutive present attendances needed to hit target percentage
}
