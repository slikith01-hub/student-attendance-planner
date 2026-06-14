import React, { useState } from 'react';
import { Subject, DaySchedule, DaySlot } from '../types';
import { Clock, Save, ThumbsUp, Calendar, AlertCircle, Sparkles } from 'lucide-react';
import { SLOT_TIME_LABELS } from '../data';

interface WeeklyScheduleEditorProps {
  subjects: Subject[];
  weeklySchedule: DaySchedule[];
  onSaveSchedule: (updatedSchedule: DaySchedule[]) => void;
}

const DAYS_LIST: Array<'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday'> = [
  'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'
];

export default function WeeklyScheduleEditor({
  subjects,
  weeklySchedule,
  onSaveSchedule
}: WeeklyScheduleEditorProps) {
  const [activeDay, setActiveDay] = useState<'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday'>('Monday');
  
  // Clone schedule state to local edit buffer
  const [scheduleBuffer, setScheduleBuffer] = useState<DaySchedule[]>(() => JSON.parse(JSON.stringify(weeklySchedule)));
  const [showSavedFeedback, setShowSavedFeedback] = useState(false);

  // Sync buffer if prop updates external
  React.useEffect(() => {
    setScheduleBuffer(JSON.parse(JSON.stringify(weeklySchedule)));
  }, [weeklySchedule]);

  const handleUpdateSlotSubject = (dayName: string, slotNo: number, subjectId: string | null) => {
    setScheduleBuffer(prev => {
      return prev.map(day => {
        if (day.dayName === dayName) {
          const updatedSlots = day.slots.map(s => {
            if (s.slotNumber === slotNo) {
              return { ...s, subjectId };
            }
            return s;
          });
          return { ...day, slots: updatedSlots };
        }
        return day;
      });
    });
  };

  const handleCopyDay = (sourceDay: string) => {
    const sourceSchedule = scheduleBuffer.find(d => d.dayName === sourceDay);
    if (!sourceSchedule) return;

    setScheduleBuffer(prev => {
      return prev.map(day => {
        if (day.dayName === activeDay) {
          const copiedSlots = day.slots.map((s, idx) => {
            return {
              ...s,
              subjectId: sourceSchedule.slots[idx]?.subjectId || null
            };
          });
          return { ...day, slots: copiedSlots };
        }
        return day;
      });
    });
  };

  const handleCommitSchedule = () => {
    onSaveSchedule(scheduleBuffer);
    setShowSavedFeedback(true);
    setTimeout(() => {
      setShowSavedFeedback(false);
    }, 2500);
  };

  const currentDaySchedule = scheduleBuffer.find(d => d.dayName === activeDay) || { dayName: activeDay, slots: [] };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-105 dark:border-slate-800 shadow-sm overflow-hidden" id="timetable-schedule-editor">
      
      {/* Header banner */}
      <div className="p-6 bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-slate-850 dark:to-slate-800/80 border-b border-slate-150 dark:border-slate-800">
        <div className="flex justify-between items-center flex-wrap gap-4">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-700 dark:text-indigo-400 tracking-wider uppercase mb-1">
              <Clock className="w-3.5 h-3.5" />
              <span>Timetable Automation Engine</span>
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Default Weekly Timetable</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Configure which subject occurs in each of the 7 daily periods. These pre-populate automatically so logging takes only 1 click!
            </p>
          </div>

          <div className="flex items-center gap-2">
            {showSavedFeedback && (
              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 px-3 py-1.5 rounded-xl border border-emerald-200/50 dark:border-emerald-900/60 flex items-center gap-1 animate-fade-in">
                <ThumbsUp className="w-3.5 h-3.5" />
                <span>Timetable Saved!</span>
              </span>
            )}
            <button
              onClick={handleCommitSchedule}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-md shadow-indigo-600/10 hover:shadow-indigo-600/20 active:scale-95 transition-all flex items-center gap-1.5 cursor-interactive"
            >
              <Save className="w-4 h-4" />
              <span>Apply Changes</span>
            </button>
          </div>
        </div>
      </div>

      <div className="p-6">
        {/* Day selection pill tabs */}
        <div className="flex flex-wrap gap-1.5 bg-slate-100 dark:bg-slate-850 p-1 rounded-xl mb-6">
          {DAYS_LIST.map((day) => {
            const isActive = activeDay === day;
            const daySlots = scheduleBuffer.find(d => d.dayName === day)?.slots || [];
            const mappedSlotsCount = daySlots.filter(s => s.subjectId !== null).length;

            return (
              <button
                key={day}
                onClick={() => {
                  setActiveDay(day);
                }}
                className={`flex-1 min-w-[80px] text-center py-2 text-xs font-bold rounded-lg transition-all cursor-interactive ${
                  isActive
                    ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm font-black'
                    : 'text-slate-500 hover:text-slate-850 dark:text-slate-400 dark:hover:text-slate-205'
                }`}
              >
                <span>{day.substring(0, 3)}</span>
                {mappedSlotsCount > 0 && (
                  <span className="ml-1 text-[9px] bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 px-1 py-0.5 rounded-md font-mono">
                    {mappedSlotsCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Copy-day tool */}
        <div className="mb-5 p-3.5 bg-slate-50 dark:bg-slate-850 rounded-xl border border-slate-150 dark:border-slate-800 flex justify-between items-center text-xs">
          <span className="text-slate-550 dark:text-slate-400 font-medium">Want to save time configuring?</span>
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-slate-400">Copy schedule from:</span>
            <select
              value=""
              onChange={(e) => {
                if (e.target.value) {
                  handleCopyDay(e.target.value);
                  e.target.value = '';
                }
              }}
              className="bg-white dark:bg-slate-850 border border-slate-200/70 dark:border-slate-700/80 rounded-lg text-[11px] font-bold py-1 px-2 text-slate-700 dark:text-slate-250 cursor-pointer focus:outline-none"
            >
              <option value="">Select source day...</option>
              {DAYS_LIST.filter(d => d !== activeDay).map(day => (
                <option key={day} value={day}>{day}</option>
              ))}
            </select>
          </div>
        </div>

        {/* List of 7 Slots configuration inputs */}
        <div className="space-y-3">
          {currentDaySchedule.slots.map((slot) => {
            return (
              <div
                key={slot.slotNumber}
                className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-3 rounded-xl border border-slate-150 dark:border-slate-800/80 hover:bg-slate-50/50 dark:hover:bg-slate-850/20 transition-colors gap-3"
              >
                {/* Slot Period Indicator */}
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 text-xs font-black flex items-center justify-center shrink-0">
                    P{slot.slotNumber}
                  </div>
                  <div>
                    <span className="text-xs font-bold text-slate-850 dark:text-slate-200 block">Period {slot.slotNumber}</span>
                    <span className="text-[10px] text-slate-450 dark:text-slate-500 font-mono block">{SLOT_TIME_LABELS[slot.slotNumber - 1]}</span>
                  </div>
                </div>

                {/* Subject Selector dropdown */}
                <div className="w-full sm:w-auto">
                  <select
                    value={slot.subjectId || ''}
                    onChange={(e) => handleUpdateSlotSubject(activeDay, slot.slotNumber, e.target.value === '' ? null : e.target.value)}
                    className="w-full sm:w-64 bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-750 dark:text-slate-150 focus:outline-none focus:ring-1 focus:ring-indigo-500/50 focus:border-indigo-500 cursor-pointer"
                  >
                    <option value="">-- No Class / Free Lecture --</option>
                    {subjects.map(sub => (
                      <option key={sub.id} value={sub.id}>
                        {sub.code} — {sub.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
