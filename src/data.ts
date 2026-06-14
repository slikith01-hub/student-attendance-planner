import { Subject, DaySchedule, AttendanceRecord } from './types';

export const INITIAL_SUBJECTS: Subject[] = [
  { id: 'sub-alg', code: 'CS-401', name: 'Advanced Algorithms', color: 'indigo', targetPct: 75 },
  { id: 'sub-web', code: 'CS-402', name: 'Web Architectures & Principles', color: 'teal', targetPct: 75 },
  { id: 'sub-comp', code: 'CS-403', name: 'Compiler Engineering', color: 'purple', targetPct: 75 },
  { id: 'sub-ai', code: 'CS-404', name: 'Artificial Intelligence & Ethics', color: 'amber', targetPct: 75 },
  { id: 'sub-sec', code: 'CS-405', name: 'Applied Cryptography & Cybersecurity', color: 'rose', targetPct: 75 },
  { id: 'sub-math', code: 'MA-202', name: 'Linear Algebra & Probability', color: 'sky', targetPct: 80 }
];

export const SLOT_TIME_LABELS = [
  '09:00 AM - 09:50 AM', // Slot 1
  '10:00 AM - 10:50 AM', // Slot 2
  '11:00 AM - 11:50 AM', // Slot 3
  '12:00 PM - 12:50 PM', // Slot 4
  '01:00 PM - 01:50 PM', // Slot 5
  '02:00 PM - 02:50 PM', // Slot 6
  '03:00 PM - 03:50 PM'  // Slot 7
];

export const INITIAL_WEEKLY_SCHEDULE: DaySchedule[] = [
  {
    dayName: 'Monday',
    slots: [
      { slotNumber: 1, subjectId: 'sub-alg', timeLabel: SLOT_TIME_LABELS[0] },
      { slotNumber: 2, subjectId: 'sub-web', timeLabel: SLOT_TIME_LABELS[1] },
      { slotNumber: 3, subjectId: 'sub-comp', timeLabel: SLOT_TIME_LABELS[2] },
      { slotNumber: 4, subjectId: null, timeLabel: SLOT_TIME_LABELS[3] }, // Lunch / Free Slot
      { slotNumber: 5, subjectId: 'sub-ai', timeLabel: SLOT_TIME_LABELS[4] },
      { slotNumber: 6, subjectId: 'sub-sec', timeLabel: SLOT_TIME_LABELS[5] },
      { slotNumber: 7, subjectId: 'sub-math', timeLabel: SLOT_TIME_LABELS[6] }
    ]
  },
  {
    dayName: 'Tuesday',
    slots: [
      { slotNumber: 1, subjectId: 'sub-math', timeLabel: SLOT_TIME_LABELS[0] },
      { slotNumber: 2, subjectId: 'sub-ai', timeLabel: SLOT_TIME_LABELS[1] },
      { slotNumber: 3, subjectId: 'sub-web', timeLabel: SLOT_TIME_LABELS[2] },
      { slotNumber: 4, subjectId: null, timeLabel: SLOT_TIME_LABELS[3] },
      { slotNumber: 5, subjectId: 'sub-comp', timeLabel: SLOT_TIME_LABELS[4] },
      { slotNumber: 6, subjectId: 'sub-sec', timeLabel: SLOT_TIME_LABELS[5] },
      { slotNumber: 7, subjectId: null, timeLabel: SLOT_TIME_LABELS[6] }
    ]
  },
  {
    dayName: 'Wednesday',
    slots: [
      { slotNumber: 1, subjectId: 'sub-alg', timeLabel: SLOT_TIME_LABELS[0] },
      { slotNumber: 2, subjectId: 'sub-web', timeLabel: SLOT_TIME_LABELS[1] },
      { slotNumber: 3, subjectId: 'sub-comp', timeLabel: SLOT_TIME_LABELS[2] },
      { slotNumber: 4, subjectId: null, timeLabel: SLOT_TIME_LABELS[3] },
      { slotNumber: 5, subjectId: 'sub-ai', timeLabel: SLOT_TIME_LABELS[4] },
      { slotNumber: 6, subjectId: 'sub-math', timeLabel: SLOT_TIME_LABELS[5] },
      { slotNumber: 7, subjectId: 'sub-sec', timeLabel: SLOT_TIME_LABELS[6] }
    ]
  },
  {
    dayName: 'Thursday',
    slots: [
      { slotNumber: 1, subjectId: 'sub-sec', timeLabel: SLOT_TIME_LABELS[0] },
      { slotNumber: 2, subjectId: 'sub-comp', timeLabel: SLOT_TIME_LABELS[1] },
      { slotNumber: 3, subjectId: 'sub-math', timeLabel: SLOT_TIME_LABELS[2] },
      { slotNumber: 4, subjectId: null, timeLabel: SLOT_TIME_LABELS[3] },
      { slotNumber: 5, subjectId: 'sub-alg', timeLabel: SLOT_TIME_LABELS[4] },
      { slotNumber: 6, subjectId: 'sub-web', timeLabel: SLOT_TIME_LABELS[5] },
      { slotNumber: 7, subjectId: 'sub-ai', timeLabel: SLOT_TIME_LABELS[6] }
    ]
  },
  {
    dayName: 'Friday',
    slots: [
      { slotNumber: 1, subjectId: 'sub-comp', timeLabel: SLOT_TIME_LABELS[0] },
      { slotNumber: 2, subjectId: 'sub-math', timeLabel: SLOT_TIME_LABELS[1] },
      { slotNumber: 3, subjectId: 'sub-alg', timeLabel: SLOT_TIME_LABELS[2] },
      { slotNumber: 4, subjectId: null, timeLabel: SLOT_TIME_LABELS[3] },
      { slotNumber: 5, subjectId: 'sub-sec', timeLabel: SLOT_TIME_LABELS[4] },
      { slotNumber: 6, subjectId: 'sub-ai', timeLabel: SLOT_TIME_LABELS[5] },
      { slotNumber: 7, subjectId: 'sub-web', timeLabel: SLOT_TIME_LABELS[6] }
    ]
  },
  {
    dayName: 'Saturday',
    slots: [
      { slotNumber: 1, subjectId: null, timeLabel: SLOT_TIME_LABELS[0] },
      { slotNumber: 2, subjectId: null, timeLabel: SLOT_TIME_LABELS[1] },
      { slotNumber: 3, subjectId: null, timeLabel: SLOT_TIME_LABELS[2] },
      { slotNumber: 4, subjectId: null, timeLabel: SLOT_TIME_LABELS[3] },
      { slotNumber: 5, subjectId: null, timeLabel: SLOT_TIME_LABELS[4] },
      { slotNumber: 6, subjectId: null, timeLabel: SLOT_TIME_LABELS[5] },
      { slotNumber: 7, subjectId: null, timeLabel: SLOT_TIME_LABELS[6] }
    ]
  },
  {
    dayName: 'Sunday',
    slots: [
      { slotNumber: 1, subjectId: null, timeLabel: SLOT_TIME_LABELS[0] },
      { slotNumber: 2, subjectId: null, timeLabel: SLOT_TIME_LABELS[1] },
      { slotNumber: 3, subjectId: null, timeLabel: SLOT_TIME_LABELS[2] },
      { slotNumber: 4, subjectId: null, timeLabel: SLOT_TIME_LABELS[3] },
      { slotNumber: 5, subjectId: null, timeLabel: SLOT_TIME_LABELS[4] },
      { slotNumber: 6, subjectId: null, timeLabel: SLOT_TIME_LABELS[5] },
      { slotNumber: 7, subjectId: null, timeLabel: SLOT_TIME_LABELS[6] }
    ]
  }
];

// Seed rich historical logs from last week to make widgets & graphs instantly engaging
export const INITIAL_HISTORICAL_RECORDS: AttendanceRecord[] = [
  // 2026-06-08 (Monday)
  { id: '2026-06-08_1', date: '2026-06-08', slot: 1, subjectId: 'sub-alg', status: 'Present', timestamp: '09:02 AM' },
  { id: '2026-06-08_2', date: '2026-06-08', slot: 2, subjectId: 'sub-web', status: 'Present', timestamp: '10:05 AM' },
  { id: '2026-06-08_3', date: '2026-06-08', slot: 3, subjectId: 'sub-comp', status: 'Late', timestamp: '11:15 AM', notes: 'Heavy metropolitan traffic.' },
  { id: '2026-06-08_4', date: '2026-06-08', slot: 4, subjectId: null, status: 'No Class' },
  { id: '2026-06-08_5', date: '2026-06-08', slot: 5, subjectId: 'sub-ai', status: 'Present', timestamp: '01:03 PM' },
  { id: '2026-06-08_6', date: '2026-06-08', slot: 6, subjectId: 'sub-sec', status: 'Present', timestamp: '02:01 PM' },
  { id: '2026-06-08_7', date: '2026-06-08', slot: 7, subjectId: 'sub-math', status: 'Absent', notes: 'Missed class for clinic prescription.' },

  // 2026-06-09 (Tuesday)
  { id: '2026-06-09_1', date: '2026-06-09', slot: 1, subjectId: 'sub-math', status: 'Present', timestamp: '09:01 AM' },
  { id: '2026-06-09_2', date: '2026-06-09', slot: 2, subjectId: 'sub-ai', status: 'Present', timestamp: '10:04 AM' },
  { id: '2026-06-09_3', date: '2026-06-09', slot: 3, subjectId: 'sub-web', status: 'Present', timestamp: '11:02 AM' },
  { id: '2026-06-09_4', date: '2026-06-09', slot: 4, subjectId: null, status: 'No Class' },
  { id: '2026-06-09_5', date: '2026-06-09', slot: 5, subjectId: 'sub-comp', status: 'Present', timestamp: '01:04 PM' },
  { id: '2026-06-09_6', date: '2026-06-09', slot: 6, subjectId: 'sub-sec', status: 'Present', timestamp: '02:00 PM' },
  { id: '2026-06-09_7', date: '2026-06-09', slot: 7, subjectId: null, status: 'No Class' },

  // 2026-06-10 (Wednesday)
  { id: '2026-06-10_1', date: '2026-06-10', slot: 1, subjectId: 'sub-alg', status: 'Present', timestamp: '09:03 AM' },
  { id: '2026-06-10_2', date: '2026-06-10', slot: 2, subjectId: 'sub-web', status: 'Present', timestamp: '10:05 AM' },
  { id: '2026-06-10_3', date: '2026-06-10', slot: 3, subjectId: 'sub-comp', status: 'Present', timestamp: '11:01 AM' },
  { id: '2026-06-10_4', date: '2026-06-10', slot: 4, subjectId: null, status: 'No Class' },
  { id: '2026-06-10_5', date: '2026-06-10', slot: 5, subjectId: 'sub-ai', status: 'Absent', notes: 'Overslept!' },
  { id: '2026-06-10_6', date: '2026-06-10', slot: 6, subjectId: 'sub-math', status: 'Present', timestamp: '02:02 PM' },
  { id: '2026-06-10_7', date: '2026-06-10', slot: 7, subjectId: 'sub-sec', status: 'Present', timestamp: '03:01 PM' },

  // 2026-06-11 (Thursday)
  { id: '2026-06-11_1', date: '2026-06-11', slot: 1, subjectId: 'sub-sec', status: 'Present', timestamp: '09:01 AM' },
  { id: '2026-06-11_2', date: '2026-06-11', slot: 2, subjectId: 'sub-comp', status: 'Present', timestamp: '10:03 AM' },
  { id: '2026-06-11_3', date: '2026-06-11', slot: 3, subjectId: 'sub-math', status: 'Present', timestamp: '11:02 AM' },
  { id: '2026-06-11_4', date: '2026-06-11', slot: 4, subjectId: null, status: 'No Class' },
  { id: '2026-06-11_5', date: '2026-06-11', slot: 5, subjectId: 'sub-alg', status: 'Absent', notes: 'Felt unwell.' },
  { id: '2026-06-11_6', date: '2026-06-11', slot: 6, subjectId: 'sub-web', status: 'Present', timestamp: '02:04 PM' },
  { id: '2026-06-11_7', date: '2026-06-11', slot: 7, subjectId: 'sub-ai', status: 'Present', timestamp: '03:02 PM' },

  // 2026-06-12 (Friday)
  { id: '2026-06-12_1', date: '2026-06-12', slot: 1, subjectId: 'sub-comp', status: 'Present', timestamp: '09:02 AM' },
  { id: '2026-06-12_2', date: '2026-06-12', slot: 2, subjectId: 'sub-math', status: 'Late', timestamp: '10:18 AM' },
  { id: '2026-06-12_3', date: '2026-06-12', slot: 3, subjectId: 'sub-alg', status: 'Present', timestamp: '11:05 AM' },
  { id: '2026-06-12_4', date: '2026-06-12', slot: 4, subjectId: null, status: 'No Class' },
  { id: '2026-06-12_5', date: '2026-06-12', slot: 5, subjectId: 'sub-sec', status: 'Present', timestamp: '01:03 PM' },
  { id: '2026-06-12_6', date: '2026-06-12', slot: 6, subjectId: 'sub-ai', status: 'Present', timestamp: '02:01 PM' },
  { id: '2026-06-12_7', date: '2026-06-12', slot: 7, subjectId: 'sub-web', status: 'Present', timestamp: '03:01 PM' }
];
