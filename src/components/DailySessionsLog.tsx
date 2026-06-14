import React, { useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight, CheckCircle, XCircle, AlertCircle, EyeOff, Save, Sparkles, CheckSquare, Plus, Trash2 } from 'lucide-react';
import { Subject, AttendanceRecord, SelfAttendanceStatus, DaySlot } from '../types';

export const getColorClasses = (color: string) => {
  switch (color) {
    case 'indigo':
      return {
        bg: 'bg-indigo-50/70 dark:bg-indigo-950/30',
        text: 'text-indigo-700 dark:text-indigo-300',
        border: 'border-indigo-100 dark:border-indigo-900/50',
        pill: 'bg-indigo-100 dark:bg-indigo-900 text-indigo-700 dark:text-indigo-300'
      };
    case 'teal':
      return {
        bg: 'bg-teal-50/70 dark:bg-teal-950/30',
        text: 'text-teal-700 dark:text-teal-300',
        border: 'border-teal-100 dark:border-teal-900/50',
        pill: 'bg-teal-100 dark:bg-teal-900 text-teal-700 dark:text-teal-300'
      };
    case 'purple':
      return {
        bg: 'bg-purple-50/70 dark:bg-purple-950/30',
        text: 'text-purple-700 dark:text-purple-300',
        border: 'border-purple-100 dark:border-purple-900/50',
        pill: 'bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-300'
      };
    case 'amber':
      return {
        bg: 'bg-amber-50/70 dark:bg-amber-950/30',
        text: 'text-amber-700 dark:text-amber-300',
        border: 'border-amber-100 dark:border-amber-900/50',
        pill: 'bg-amber-100 dark:bg-amber-900 text-amber-700 dark:text-amber-300'
      };
    case 'rose':
      return {
        bg: 'bg-rose-50/70 dark:bg-rose-950/30',
        text: 'text-rose-700 dark:text-rose-300',
        border: 'border-rose-100 dark:border-rose-900/50',
        pill: 'bg-rose-100 dark:bg-rose-900 text-rose-700 dark:text-rose-300'
      };
    case 'sky':
    default:
      return {
        bg: 'bg-sky-50/70 dark:bg-sky-950/30',
        text: 'text-sky-700 dark:text-sky-300',
        border: 'border-sky-100 dark:border-sky-900/50',
        pill: 'bg-sky-100 dark:bg-sky-900 text-sky-700 dark:text-sky-300'
      };
  }
};

interface DailySessionsLogProps {
  selectedDate: string;
  onDateChange: (date: string) => void;
  subjects: Subject[];
  recordsForDate: AttendanceRecord[];
  activeSlots: DaySlot[];
  onMarkStatus: (slotNumber: number, status: SelfAttendanceStatus, subjectId: string | null, notes?: string) => void;
  onMarkAllPresent: () => void;
  onAddPeriod: () => void;
  onRemovePeriod: (slotNumber: number) => void;
  onUpdateSlotTimeLabel: (slotNumber: number, newTimeLabel: string) => void;
  onUpdateSlotSubjectId: (slotNumber: number, subjectId: string | null) => void;
  isHoliday: boolean;
  onToggleHoliday: (shouldBeHoliday: boolean) => void;
}

export default function DailySessionsLog({
  selectedDate,
  onDateChange,
  subjects,
  recordsForDate,
  activeSlots,
  onMarkStatus,
  onMarkAllPresent,
  onAddPeriod,
  onRemovePeriod,
  onUpdateSlotTimeLabel,
  onUpdateSlotSubjectId,
  isHoliday,
  onToggleHoliday
}: DailySessionsLogProps) {
  const [editingNotesSlot, setEditingNotesSlot] = useState<number | null>(null);
  const [tempNotes, setTempNotes] = useState<string>('');

  // Move date backward or forward by 1 day
  const handleStepDate = (days: number) => {
    const current = new Date(selectedDate);
    current.setDate(current.getDate() + days);
    const yyyy = current.getFullYear();
    const mm = String(current.getMonth() + 1).padStart(2, '0');
    const dd = String(current.getDate()).padStart(2, '0');
    onDateChange(`${yyyy}-${mm}-${dd}`);
  };

  const getWeekdayName = () => {
    const d = new Date(selectedDate);
    return d.toLocaleDateString('en-US', { weekday: 'long' });
  };

  const getFormattedDateLong = () => {
    const d = new Date(selectedDate);
    return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden" id="daily-log-card">
      <div className="px-6 py-5 bg-gradient-to-r from-teal-50 to-emerald-50 dark:from-slate-850 dark:to-slate-800 border-b border-slate-150 dark:border-slate-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-bold text-teal-800 dark:text-teal-400 tracking-wider uppercase mb-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>Dynamic Daily Tracker Log</span>
          </div>
          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-teal-600 dark:text-teal-400" />
            <span>{getWeekdayName()}, {getFormattedDateLong()}</span>
          </h2>
        </div>

        {/* Date controls */}
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200/60 dark:border-slate-700/80">
            <button
              onClick={() => handleStepDate(-1)}
              className="p-1 px-2 hover:bg-white dark:hover:bg-slate-900 text-slate-650 dark:text-slate-300 rounded-lg transition-all"
              title="Previous Day"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => e.target.value && onDateChange(e.target.value)}
              className="bg-transparent text-xs font-bold font-mono px-2 py-1 text-slate-800 dark:text-slate-150 focus:outline-none border-none cursor-pointer"
            />
            <button
              onClick={() => handleStepDate(1)}
              className="p-1 px-2 hover:bg-white dark:hover:bg-slate-900 text-slate-650 dark:text-slate-300 rounded-lg transition-all"
              title="Next Day"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={() => {
              const now = new Date();
              const yyyy = now.getFullYear();
              const mm = String(now.getMonth() + 1).padStart(2, '0');
              const dd = String(now.getDate()).padStart(2, '0');
              onDateChange(`${yyyy}-${mm}-${dd}`);
            }}
            className="px-3 py-2 text-xs font-semibold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-750 text-slate-800 dark:text-slate-200 rounded-xl transition-all cursor-interactive"
          >
            Today
          </button>

          <button
            onClick={() => onToggleHoliday(!isHoliday)}
            className={`px-3 py-2 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-interactive border shadow-2xs ${
              isHoliday
                ? 'bg-amber-500 hover:bg-amber-600 text-white border-amber-600 shadow-amber-500/20'
                : 'bg-amber-500/5 hover:bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-200/50 dark:border-amber-900/30'
            }`}
            title={isHoliday ? 'Academic holiday registered. Click to disable.' : 'Mark today as an academic holiday.'}
          >
            <span>🏖️</span>
            <span>{isHoliday ? 'Holiday Set' : 'Mark Holiday'}</span>
          </button>
        </div>
      </div>

      <div className="p-6">
        {isHoliday ? (
          <div className="text-center py-14 bg-gradient-to-br from-amber-500/5 to-orange-500/5 dark:from-amber-955/20 dark:to-orange-955/20 border border-dashed border-amber-300/60 dark:border-amber-900/40 rounded-2xl p-6 shadow-3xs max-w-2xl mx-auto my-4 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
              <span className="text-[120px] font-black leading-none uppercase">Off</span>
            </div>
            
            <div className="w-16 h-16 bg-amber-100 dark:bg-amber-950/50 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-amber-200/50 dark:border-amber-900/30">
              <span className="text-3xl">🏖️</span>
            </div>
            
            <h3 className="text-lg font-black text-amber-800 dark:text-amber-400">Academic Holiday Active!</h3>
            <p className="text-xs text-slate-550 dark:text-slate-400 mt-2 max-w-sm mx-auto leading-relaxed">
              No classes are calculated or tracked for standard record keeping on this date. Your attendance percentages are safe!
            </p>
            
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                onClick={() => onToggleHoliday(false)}
                className="px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold rounded-xl transition-all hover:scale-[1.01] cursor-interactive active:scale-100 shadow-md shadow-amber-500/10"
              >
                Restore Standard Lecture Slots
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Quick Batch Actions */}
            <div className="flex items-center justify-between mb-4 border-b border-slate-100 dark:border-slate-800 pb-3">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Log your attendance status for each period. Missing timetables? Edit defaults under <span className="font-semibold text-teal-600 dark:text-teal-400">Default Timetable</span>.
              </p>
              <button
                onClick={onMarkAllPresent}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-900/40 text-emerald-700 dark:text-emerald-400 text-xs font-bold rounded-xl hover:bg-emerald-100 dark:hover:bg-emerald-900/50 transition-all cursor-interactive shrink-0 shadow-sm"
              >
                <CheckSquare className="w-3.5 h-3.5" />
                <span>Mark Scheduled as Present</span>
              </button>
            </div>

            {/* Dynamic Period Grid Log */}
            <div className="space-y-3.5">
              {activeSlots.length === 0 ? (
                <div className="text-center py-10 bg-slate-50/50 dark:bg-slate-900/40 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 p-6">
                  <Sparkles className="w-6 h-6 text-teal-500 mx-auto mb-2 animate-pulse" />
                  <p className="text-xs text-slate-400 dark:text-slate-500 font-bold mb-3">No tracking period slots registered for today.</p>
                  <button
                    onClick={onAddPeriod}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-400 text-xs font-bold rounded-xl hover:bg-teal-100/70 transition-all cursor-interactive border border-teal-200/50 dark:border-teal-900/30"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add First Period Slot</span>
                  </button>
                </div>
              ) : (
                activeSlots.map((slot) => {
                  const slotNumber = slot.slotNumber;
                  // Find existing record if logged
                  const record = recordsForDate.find(r => r.slot === slotNumber);

                  // Active subjectId either from logged record (if exists) or fallback to schedule template
                  const activeSubjectId = record ? record.subjectId : slot.subjectId;
                  const activeSubject = subjects.find(s => s.id === activeSubjectId);
                  const activeStatus = record ? record.status : 'Unmarked';

                  const colors = activeSubject ? getColorClasses(activeSubject.color) : {
                    bg: 'bg-slate-50 dark:bg-slate-900/40',
                    text: 'text-slate-550 dark:text-slate-450',
                    border: 'border-slate-100 dark:border-slate-800',
                    pill: 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                  };

                  return (
                    <div
                      key={slotNumber}
                      className={`group relative p-4 rounded-xl border transition-all duration-250 ${colors.bg} ${colors.border} flex flex-col lg:flex-row lg:items-center justify-between gap-4`}
                    >
                      {/* Left side: Period Badge & Time & Assigned Subject */}
                      <div className="flex items-start gap-3.5">
                        <div className="w-10 h-10 rounded-lg bg-white dark:bg-slate-850 border border-slate-150 dark:border-slate-800 shadow-xs flex flex-col items-center justify-center shrink-0">
                          <span className="text-[10px] text-slate-400 uppercase font-bold tracking-tight">Slot</span>
                          <span className="text-sm font-black text-teal-600 dark:text-teal-400 leading-tight">{slotNumber}</span>
                        </div>

                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              value={slot.timeLabel}
                              onChange={(e) => onUpdateSlotTimeLabel(slotNumber, e.target.value)}
                              className="bg-transparent border-b border-transparent hover:border-slate-300 dark:hover:border-slate-705 focus:border-emerald-500 font-mono font-bold text-xs text-slate-450 dark:text-slate-400 focus:outline-none w-44 transition-colors"
                              placeholder="Time Range (e.g. 09:00 AM - 09:50 AM)"
                              title="Click to edit period time label"
                            />
                          </div>

                          {/* Subject Chooser dropdown for flexible changes */}
                          <div className="flex items-center gap-1.5">
                            <select
                              value={activeSubjectId || ''}
                              onChange={(e) => {
                                const val = e.target.value === '' ? null : e.target.value;
                                onUpdateSlotSubjectId(slotNumber, val);
                                onMarkStatus(slotNumber, activeStatus, val, record?.notes);
                              }}
                              className="bg-transparent border-none text-sm font-bold text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-0 p-0 pr-6 mr-1 cursor-pointer hover:underline underline-offset-4 decoration-dashed decoration-teal-500/50"
                            >
                              <option value="">No Class / Empty Slot</option>
                              {subjects.map(sub => (
                                <option key={sub.id} value={sub.id}>
                                  {sub.code} — {sub.name}
                                </option>
                              ))}
                            </select>

                            {activeSubject && (
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${colors.pill}`}>
                                {activeSubject.code}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Right side: Attendance Status Toggle buttons & notes & deletion */}
                      <div className="flex flex-wrap items-center gap-2.5">
                        {/* Status Picker Pills */}
                        <div className="flex bg-slate-200/50 dark:bg-slate-850 p-1 rounded-xl border border-slate-200/30 dark:border-slate-800">
                          {(['Present', 'Absent', 'Late', 'No Class'] as SelfAttendanceStatus[]).map((status) => {
                            const isSelected = activeStatus === status;
                            let btnStyle = 'text-slate-500 dark:text-slate-450 hover:bg-slate-100 dark:hover:bg-slate-800';
                            if (isSelected) {
                              if (status === 'Present') btnStyle = 'bg-emerald-500 text-white font-bold shadow-md shadow-emerald-500/15 scale-[1.02]';
                              if (status === 'Absent') btnStyle = 'bg-rose-500 text-white font-bold shadow-md shadow-rose-500/15 scale-[1.02]';
                              if (status === 'Late') btnStyle = 'bg-amber-500 text-white font-bold shadow-md shadow-amber-500/15 scale-[1.02]';
                              if (status === 'No Class') btnStyle = 'bg-slate-650 dark:bg-slate-600 text-white font-bold shadow-md scale-[1.02]';
                            }

                            return (
                              <button
                                key={status}
                                onClick={() => onMarkStatus(slotNumber, status, activeSubjectId, record?.notes)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition-all cursor-interactive ${btnStyle}`}
                              >
                                {status}
                              </button>
                            );
                          })}
                        </div>

                        {/* Notes trigger */}
                        <div className="flex items-center gap-1.5">
                          {editingNotesSlot === slotNumber ? (
                            <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-1">
                              <input
                                type="text"
                                value={tempNotes}
                                onChange={(e) => setTempNotes(e.target.value)}
                                placeholder="Why missed or late?"
                                className="bg-transparent border-none text-xs text-slate-800 dark:text-slate-150 focus:outline-none w-36 sm:w-44 lg:w-48 placeholder-slate-400 py-0.5"
                                autoFocus
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') {
                                    onMarkStatus(slotNumber, activeStatus, activeSubjectId, tempNotes);
                                    setEditingNotesSlot(null);
                                  }
                                }}
                              />
                              <button
                                onClick={() => {
                                  onMarkStatus(slotNumber, activeStatus, activeSubjectId, tempNotes);
                                  setEditingNotesSlot(null);
                                }}
                                className="text-emerald-500 hover:text-emerald-600 p-0.5 cursor-interactive"
                                title="Save note"
                              >
                                <Save className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => {
                                setEditingNotesSlot(slotNumber);
                                setTempNotes(record?.notes || '');
                              }}
                              className={`text-xs px-2.5 py-1.5 rounded-xl border border-dashed transition-colors cursor-interactive ${
                                record?.notes
                                  ? 'bg-amber-500/5 text-amber-600 border-amber-300 dark:border-amber-900/60 dark:text-amber-400'
                                  : 'bg-transparent text-slate-400 hover:text-slate-750 dark:hover:text-slate-200 border-slate-200 dark:border-slate-800 hover:border-slate-350'
                              }`}
                              title={record?.notes ? `Note: ${record.notes}` : 'Add comment/reason'}
                            >
                              {record?.notes ? `Note: ${record.notes.substring(0, 15)}${record.notes.length > 15 ? '...' : ''}` : '+ Note'}
                            </button>
                          )}
                        </div>

                        {/* Delete period slot */}
                        <button
                          onClick={() => {
                            if (window.confirm(`Are you sure you want to delete period slot ${slotNumber} from today's log? Any marked attendance for this slot will be cleared.`)) {
                              onRemovePeriod(slotNumber);
                            }
                          }}
                          className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-955/20 rounded-lg transition-colors cursor-interactive ml-1"
                          title={`Remove Slot ${slotNumber}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}

              {/* Quick Slot Add Button at the bottom */}
              {activeSlots.length > 0 && (
                <button
                  onClick={onAddPeriod}
                  className="w-full py-4 border border-dashed border-slate-200 hover:border-teal-400 dark:border-slate-800 dark:hover:border-teal-500/40 bg-slate-50/40 hover:bg-teal-50/10 dark:bg-slate-900/10 dark:hover:bg-teal-950/10 rounded-xl flex items-center justify-center gap-2 text-xs font-bold text-slate-500 hover:text-teal-600 dark:text-slate-450 dark:hover:text-teal-400 transition-all cursor-interactive"
                >
                  <Plus className="w-4 h-4 text-teal-500" />
                  <span>Add Extra Period / Slot for Today</span>
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
