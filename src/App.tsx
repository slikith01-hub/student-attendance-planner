import React, { useState, useEffect } from 'react';
import { 
  BookOpen, 
  Calendar, 
  Clock, 
  Sliders, 
  History, 
  Sparkles, 
  User, 
  Layers, 
  ShieldCheck, 
  TrendingUp, 
  Compass, 
  GraduationCap, 
  Flame,
  Info
} from 'lucide-react';
import { Subject, DaySchedule, AttendanceRecord, SelfAttendanceStatus, DaySlot } from './types';
import { 
  INITIAL_SUBJECTS, 
  INITIAL_WEEKLY_SCHEDULE, 
  INITIAL_HISTORICAL_RECORDS 
} from './data';

// Import subcomponents
import DailySessionsLog from './components/DailySessionsLog';
import SubjectStats from './components/SubjectStats';
import WeeklyScheduleEditor from './components/WeeklyScheduleEditor';
import BunkSimulator from './components/BunkSimulator';
import SubjectManager from './components/SubjectManager';
import HistoryLogs from './components/HistoryLogs';
import SMSAlertConfig from './components/SMSAlertConfig';
import SemesterConfig from './components/SemesterConfig';
import OfficialReconciliation from './components/OfficialReconciliation';

export default function App() {
  // Navigation tab state
  const [activeTab, setActiveTab] = useState<'dashboard' | 'history' | 'timetable' | 'subjects' | 'oracle' | 'verify'>('dashboard');

  // Toasts notification state
  interface Toast {
    id: string;
    message: string;
    type: 'success' | 'warning' | 'error' | 'info';
  }
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = (message: string, type: Toast['type'] = 'info') => {
    const id = Date.now().toString();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 6000);
  };

  // Load state from LocalStorage or fallbacks
  const [subjects, setSubjects] = useState<Subject[]>(() => {
    const saved = localStorage.getItem('self_subjects');
    return saved ? JSON.parse(saved) : INITIAL_SUBJECTS;
  });

  const [weeklySchedule, setWeeklySchedule] = useState<DaySchedule[]>(() => {
    const saved = localStorage.getItem('self_schedule');
    return saved ? JSON.parse(saved) : INITIAL_WEEKLY_SCHEDULE;
  });

  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>(() => {
    const saved = localStorage.getItem('self_records');
    return saved ? JSON.parse(saved) : INITIAL_HISTORICAL_RECORDS;
  });

  const [dailySlotsOverride, setDailySlotsOverride] = useState<Record<string, DaySlot[]>>(() => {
    const saved = localStorage.getItem('self_daily_slots_override');
    return saved ? JSON.parse(saved) : {};
  });

  const [holidays, setHolidays] = useState<string[]>(() => {
    const saved = localStorage.getItem('self_holidays');
    return saved ? JSON.parse(saved) : [];
  });

  const [selectedDate, setSelectedDate] = useState<string>(() => {
    // Default to a standard date of simulation or today
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  });

  const [lateWeight, setLateWeight] = useState<number>(() => {
    const saved = localStorage.getItem('self_lateweight');
    return saved ? parseFloat(saved) : 0.5; // Counts as 50% presence by default
  });

  // SMS Configuration State
  const [userPhone, setUserPhone] = useState<string>(() => {
    return localStorage.getItem('self_userphone') || '';
  });

  const [smsEnabled, setSmsEnabled] = useState<boolean>(() => {
    const saved = localStorage.getItem('self_smsenabled');
    return saved ? saved === 'true' : true;
  });

  const [smsThreshold, setSmsThreshold] = useState<number>(() => {
    const saved = localStorage.getItem('self_smsthreshold');
    return saved ? parseInt(saved) : 75;
  });

  // Semester Timeline configuration state
  const [semesterMode, setSemesterMode] = useState<'dates' | 'duration' | 'unbounded' | 'start_only'>(() => {
    const saved = localStorage.getItem('self_sem_mode');
    return (saved as 'dates' | 'duration' | 'unbounded' | 'start_only') || 'unbounded';
  });

  const [semesterDurationDays, setSemesterDurationDays] = useState<number>(() => {
    const saved = localStorage.getItem('self_sem_duration');
    return saved ? parseInt(saved) : 90;
  });

  const [semesterStartDate, setSemesterStartDate] = useState<string>(() => {
    return localStorage.getItem('self_sem_start') || '2026-06-01';
  });

  const [semesterEndDate, setSemesterEndDate] = useState<string>(() => {
    return localStorage.getItem('self_sem_end') || '2026-08-31';
  });

  // Persist states to local storage
  useEffect(() => {
    localStorage.setItem('self_subjects', JSON.stringify(subjects));
  }, [subjects]);

  useEffect(() => {
    localStorage.setItem('self_schedule', JSON.stringify(weeklySchedule));
  }, [weeklySchedule]);

  useEffect(() => {
    localStorage.setItem('self_records', JSON.stringify(attendanceRecords));
  }, [attendanceRecords]);

  useEffect(() => {
    localStorage.setItem('self_daily_slots_override', JSON.stringify(dailySlotsOverride));
  }, [dailySlotsOverride]);

  useEffect(() => {
    localStorage.setItem('self_holidays', JSON.stringify(holidays));
  }, [holidays]);

  useEffect(() => {
    localStorage.setItem('self_lateweight', lateWeight.toString());
  }, [lateWeight]);

  useEffect(() => {
    localStorage.setItem('self_userphone', userPhone || '');
  }, [userPhone]);

  useEffect(() => {
    localStorage.setItem('self_smsenabled', smsEnabled ? 'true' : 'false');
  }, [smsEnabled]);

  useEffect(() => {
    localStorage.setItem('self_smsthreshold', smsThreshold.toString());
  }, [smsThreshold]);

  useEffect(() => {
    localStorage.setItem('self_sem_mode', semesterMode);
  }, [semesterMode]);

  useEffect(() => {
    localStorage.setItem('self_sem_duration', semesterDurationDays.toString());
  }, [semesterDurationDays]);

  useEffect(() => {
    localStorage.setItem('self_sem_start', semesterStartDate);
  }, [semesterStartDate]);

  useEffect(() => {
    localStorage.setItem('self_sem_end', semesterEndDate);
  }, [semesterEndDate]);

  // Determine weekday template for selected date
  const getWeekdayName = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { weekday: 'long' }) as DaySchedule['dayName'];
  };

  const currentWeekday = getWeekdayName(selectedDate);
  const slotsTemplateForDay = weeklySchedule.find(s => s.dayName === currentWeekday)?.slots || [];

  // Active slots: customized override for current day, falling back to weekly template
  const activeSlots = dailySlotsOverride[selectedDate] || slotsTemplateForDay;

  // Filter records marked specifically on this selected date
  const filteredRecordsForDate = attendanceRecords.filter(r => r.date === selectedDate);

  // SMS Warning Alert trigger logic
  const checkAndTriggerSmsAlert = async (subjectId: string, slotNumber: number, status: SelfAttendanceStatus) => {
    if (!smsEnabled || !userPhone || status !== 'Absent') return;

    const sub = subjects.find(s => s.id === subjectId);
    if (!sub) return;

    // Filter all records of this subject EXCEPT the current slot being updated
    const otherRecords = attendanceRecords.filter(r => 
      r.subjectId === subjectId && 
      !(r.date === selectedDate && r.slot === slotNumber)
    );

    let present = 0;
    let absent = 0;
    let late = 0;

    otherRecords.forEach(r => {
      if (r.status === 'Present') present++;
      else if (r.status === 'Absent') absent++;
      else if (r.status === 'Late') late++;
    });

    // Standing BEFORE registering this absence
    const currentConducted = present + absent + late;
    const currentAttended = present + (late * lateWeight);
    const currentRate = currentConducted > 0 ? (currentAttended / currentConducted) * 100 : 100;

    // Standing AFTER registering this absence
    const nextConducted = currentConducted + 1;
    const nextAttended = currentAttended; // Absent adds 0 to attendance
    const nextRate = nextConducted > 0 ? (nextAttended / nextConducted) * 100 : 100;

    // If next rate drops below the configured alert threshold
    if (nextRate < smsThreshold && currentRate >= smsThreshold) {
      addToast(`🚨 WARNING: Absence drops ${sub.code} to ${nextRate.toFixed(1)}% (below ${smsThreshold}%). Dispatching SMS text...`, 'warning');
      try {
        const response = await fetch('/api/send-alert', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            phoneNumber: userPhone,
            subjectName: sub.name,
            subjectCode: sub.code,
            predictedRate: nextRate,
            currentRate: currentRate
          })
        });

        const data = await response.json();
        if (data.success) {
          addToast(`📬 SMS warning sent successfully to +${userPhone}!`, 'success');
        } else if (data.error === 'MISSING_API_KEYS') {
          addToast(`⚠️ Sandbox Simulation Alert: Trigger level crossed for ${sub.code} (${nextRate.toFixed(1)}%). To receive actual text alerts, add your Twilio SID & Token credentials in Settings.`, 'info');
        } else {
          addToast(`❌ SMS Alert service error: ${data.message}`, 'error');
        }
      } catch (err: any) {
        addToast(`❌ SMS trigger failed: ${err.message || 'Server connection error.'}`, 'error');
      }
    }
  };

  // Mark single slot status callback
  const handleMarkStatus = (
    slotNumber: number,
    status: SelfAttendanceStatus,
    subjectId: string | null,
    notes?: string
  ) => {
    // Intercept and run the predictive SMS warning trigger check
    if (status === 'Absent' && subjectId) {
      checkAndTriggerSmsAlert(subjectId, slotNumber, status);
    }

    setAttendanceRecords((prev) => {
      const recordId = `${selectedDate}_${slotNumber}`;
      const existingIdx = prev.findIndex((r) => r.id === recordId);
      const now = new Date();
      const timestampStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

      if (existingIdx > -1) {
        // If status is Unmarked, remove the record
        if (status === 'Unmarked') {
          return prev.filter(r => r.id !== recordId);
        }
        const updated = [...prev];
        updated[existingIdx] = {
          ...updated[existingIdx],
          status,
          subjectId,
          notes: notes !== undefined ? notes : updated[existingIdx].notes || '',
          timestamp: updated[existingIdx].timestamp || timestampStr
        };
        return updated;
      } else {
        // Create new record
        if (status === 'Unmarked') return prev; // Cannot mark unmarked if doesn't exist
        
        const newRecord: AttendanceRecord = {
          id: recordId,
          date: selectedDate,
          slot: slotNumber,
          subjectId,
          status,
          notes: notes || '',
          timestamp: timestampStr
        };
        return [...prev, newRecord];
      }
    });
  };

  // Bulk mark all scheduled subjects as present for today
  const handleMarkAllPresent = () => {
    activeSlots.forEach(slot => {
      // Only mark if we have a scheduled subject and it's not already marked
      if (slot.subjectId) {
        const isAlreadyMarked = filteredRecordsForDate.some(r => r.slot === slot.slotNumber);
        if (!isAlreadyMarked) {
          handleMarkStatus(slot.slotNumber, 'Present', slot.subjectId, '');
        }
      }
    });
  };

  // Add dynamic custom period for the selected date
  const handleAddPeriod = () => {
    const nextSlotNum = activeSlots.length > 0
      ? Math.max(...activeSlots.map(s => s.slotNumber), 0) + 1
      : 1;

    // Generate a reasonable default time label based on typical college class hour
    const hour = 8 + (nextSlotNum <= 4 ? nextSlotNum : nextSlotNum + 1);
    const suffix = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour > 12 ? hour - 12 : hour;
    const formattedHour = String(displayHour).padStart(2, '0');
    const defaultTimeLabel = `${formattedHour}:00 ${suffix} - ${formattedHour}:50 ${suffix}`;

    const newSlot: DaySlot = {
      slotNumber: nextSlotNum,
      subjectId: null,
      timeLabel: defaultTimeLabel
    };

    setDailySlotsOverride(prev => ({
      ...prev,
      [selectedDate]: [...activeSlots, newSlot]
    }));

    addToast(`➕ Added slot ${nextSlotNum} to today's schedule!`, 'success');
  };

  // Remove period from selected date's tracker
  const handleRemovePeriod = (slotNumber: number) => {
    const updated = activeSlots.filter(s => s.slotNumber !== slotNumber);

    setDailySlotsOverride(prev => ({
      ...prev,
      [selectedDate]: updated
    }));

    // Also remove any attendance records stored for this slot on this day
    setAttendanceRecords(prev => prev.filter(r => !(r.date === selectedDate && r.slot === slotNumber)));

    addToast(`🗑️ Removed slot ${slotNumber} from today's layout.`, 'info');
  };

  // Update dynamic time label for slot
  const handleUpdateSlotTimeLabel = (slotNumber: number, newTimeLabel: string) => {
    const updated = activeSlots.map(s => {
      if (s.slotNumber === slotNumber) {
        return { ...s, timeLabel: newTimeLabel };
      }
      return s;
    });

    setDailySlotsOverride(prev => ({
      ...prev,
      [selectedDate]: updated
    }));
  };

  // Update dynamic subject on slot override level
  const handleUpdateSlotSubjectId = (slotNumber: number, subjectId: string | null) => {
    const updated = activeSlots.map(s => {
      if (s.slotNumber === slotNumber) {
        return { ...s, subjectId };
      }
      return s;
    });

    setDailySlotsOverride(prev => ({
      ...prev,
      [selectedDate]: updated
    }));
  };

  // Add a brand-new subject
  const handleAddSubject = (code: string, name: string, color: string, targetPct: number) => {
    const newSub: Subject = {
      id: `sub-${Date.now()}`,
      code,
      name,
      color,
      targetPct
    };
    setSubjects(prev => [...prev, newSub]);
  };

  // Edit fields on subject
  const handleEditSubject = (id: string, updated: Partial<Subject>) => {
    setSubjects(prev => prev.map(s => s.id === id ? { ...s, ...updated } : s));
  };

  // Delete subject
  const handleDeleteSubject = (id: string) => {
    setSubjects(prev => prev.filter(s => s.id !== id));
    // Also clean up schedule references to this subject
    setWeeklySchedule(prev => prev.map(day => {
      const updatedSlots = day.slots.map(slot => {
        if (slot.subjectId === id) {
          return { ...slot, subjectId: null };
        }
        return slot;
      });
      return { ...day, slots: updatedSlots };
    }));
    // Clean up historic records
    setAttendanceRecords(prev => prev.filter(r => r.subjectId !== id));
  };

  // Save / apply entire modified weekly template
  const handleSaveSchedule = (updatedSchedule: DaySchedule[]) => {
    setWeeklySchedule(updatedSchedule);
  };

  // Delete matching historical record directly
  const handleDeleteRecord = (id: string) => {
    setAttendanceRecords(prev => prev.filter(r => r.id !== id));
  };

  const handleToggleHoliday = (date: string, shouldBeHoliday: boolean) => {
    setHolidays(prev => {
      if (shouldBeHoliday) {
        if (!prev.includes(date)) {
          addToast(`🏖️ Marked ${date} as an Academic Holiday!`, 'success');
          return [...prev, date];
        }
        return prev;
      } else {
        addToast(`📅 Restored ${date} as a standard active day.`, 'info');
        return prev.filter(d => d !== date);
      }
    });
  };

  // Wipe all stored data and refresh default seeded template
  const handleResetLocalStorage = () => {
    if (window.confirm('Wipe calendar records and reset back to original default subjects?')) {
      localStorage.clear();
      setSubjects(INITIAL_SUBJECTS);
      setWeeklySchedule(INITIAL_WEEKLY_SCHEDULE);
      setAttendanceRecords(INITIAL_HISTORICAL_RECORDS);
      setDailySlotsOverride({});
      setHolidays([]);
      setLateWeight(0.5);
      setSelectedDate('2026-06-12'); // Return to Friday baseline for simulation
    }
  };

  // Calculate Cumulative Attendance Rate
  const totalConductedAll = subjects.reduce((acc, sub) => {
    const subRecords = attendanceRecords.filter(r => r.subjectId === sub.id && !holidays.includes(r.date));
    let present = 0;
    let absent = 0;
    let late = 0;
    subRecords.forEach(r => {
      if (r.status === 'Present') present++;
      else if (r.status === 'Absent') absent++;
      else if (r.status === 'Late') late++;
    });
    return acc + present + absent + late;
  }, 0);

  const totalAttendedAll = subjects.reduce((acc, sub) => {
    const subRecords = attendanceRecords.filter(r => r.subjectId === sub.id && !holidays.includes(r.date));
    let present = 0;
    let late = 0;
    subRecords.forEach(r => {
      if (r.status === 'Present') present++;
      else if (r.status === 'Late') late++;
    });
    return acc + present + (late * lateWeight);
  }, 0);

  const cumulativePercentage = totalConductedAll > 0 ? (totalAttendedAll / totalConductedAll) * 100 : 100;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 flex flex-col font-sans">
      
      {/* 1. Header Bar */}
      <header className="sticky top-0 z-50 bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
          {/* Logo brand */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 dark:bg-indigo-500 rounded-xl flex items-center justify-center text-white shadow-md shadow-indigo-600/10 hover:rotate-3 transition-transform shrink-0">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-bold text-base tracking-tight text-slate-950 dark:text-white flex items-center gap-1.5">
                <span>Self-Attendance Planner</span>
                <span className="text-[10px] bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-extrabold px-1.5 py-0.5 rounded-full uppercase tracking-wider">Student</span>
              </h1>
              <p className="text-[11px] text-slate-400 dark:text-slate-500 font-medium">College Subject logs & Bunk Prediction Oracle</p>
            </div>
          </div>

          {/* Quick Metrics Badge and Reset */}
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex bg-slate-50 dark:bg-slate-850 border border-slate-150 dark:border-slate-800 rounded-xl px-3.5 py-1.5 items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-200 shadow-3xs">
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 animate-pulse"></span>
              <span>Cumulative Att: {cumulativePercentage.toFixed(1)}%</span>
            </div>

            <button
              onClick={handleResetLocalStorage}
              className="px-2.5 py-1.5 border border-indigo-200 text-indigo-700 dark:border-indigo-900/60 dark:text-indigo-400 bg-indigo-500/5 hover:bg-indigo-500/10 rounded-lg text-[10px] font-black uppercase tracking-wider cursor-interactive transition-all"
            >
              Reset Data
            </button>
          </div>
        </div>
      </header>

      {/* 2. Warning message if we are below certain levels */}
      {totalConductedAll > 0 && cumulativePercentage < 75 && (
        <div className="bg-rose-50 border-b border-rose-200/90 dark:bg-rose-955/20 dark:border-rose-900/30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center gap-2.5 text-xs text-rose-800 dark:text-rose-450 font-bold">
            <Flame className="w-4 h-4 text-rose-500 shrink-0" />
            <span>Cumulative Attendance Warning! You are currently at {cumulativePercentage.toFixed(1)}%, which fails the general 75% university eligibility requirement. Open Subject Analytics to plan recovery.</span>
          </div>
        </div>
      )}

      {/* 3. Main Workspace Container */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 mt-6 pb-12 flex flex-col gap-6">
        
        {/* Navigation Sidebar & tabs row */}
        <div className="flex bg-slate-200/50 dark:bg-slate-900 p-1 rounded-2xl border border-slate-200/40 dark:border-slate-800 gap-1 overflow-x-auto scroller-hidden">
          {[
            { id: 'dashboard', label: "7-Period Logs", icon: Clock },
            { id: 'verify', label: "Portal Sync", icon: ShieldCheck },
            { id: 'subjects', label: "Subject Analytics", icon: BookOpen },
            { id: 'timetable', label: "Default Timetable", icon: Calendar },
            { id: 'oracle', label: "Bunk Simulator", icon: Compass },
            { id: 'history', label: "Audit History", icon: History }
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex-1 min-w-[130px] py-3.5 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-interactive ${
                  isActive
                    ? 'bg-white dark:bg-slate-800 text-indigo-650 dark:text-indigo-400 shadow-sm font-black scale-[1.01]'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* 4. Tab Views Router */}
        <div className="transition-all duration-300">
          
          {activeTab === 'dashboard' && (
            <div className="grid grid-cols-1 gap-6">
              <DailySessionsLog
                selectedDate={selectedDate}
                onDateChange={setSelectedDate}
                subjects={subjects}
                recordsForDate={filteredRecordsForDate}
                activeSlots={activeSlots}
                onMarkStatus={handleMarkStatus}
                onMarkAllPresent={handleMarkAllPresent}
                onAddPeriod={handleAddPeriod}
                onRemovePeriod={handleRemovePeriod}
                onUpdateSlotTimeLabel={handleUpdateSlotTimeLabel}
                onUpdateSlotSubjectId={handleUpdateSlotSubjectId}
                isHoliday={holidays.includes(selectedDate)}
                onToggleHoliday={(shouldBeHoliday) => handleToggleHoliday(selectedDate, shouldBeHoliday)}
              />

              <SMSAlertConfig
                userPhone={userPhone}
                onUpdatePhone={setUserPhone}
                smsEnabled={smsEnabled}
                onUpdateSmsEnabled={setSmsEnabled}
                smsThreshold={smsThreshold}
                onUpdateSmsThreshold={setSmsThreshold}
              />

              <SemesterConfig
                semesterMode={semesterMode}
                onUpdateSemesterMode={setSemesterMode}
                semesterDurationDays={semesterDurationDays}
                onUpdateSemesterDurationDays={setSemesterDurationDays}
                semesterStartDate={semesterStartDate}
                onUpdateSemesterStartDate={setSemesterStartDate}
                semesterEndDate={semesterEndDate}
                onUpdateSemesterEndDate={setSemesterEndDate}
                selectedDate={selectedDate}
                weeklySchedule={weeklySchedule}
                subjects={subjects}
                recordsCount={attendanceRecords.filter(r => !holidays.includes(r.date)).length}
              />
            </div>
          )}

          {activeTab === 'subjects' && (
            <div className="space-y-6">
              <SubjectStats
                subjects={subjects}
                records={attendanceRecords.filter(r => !holidays.includes(r.date))}
                onUpdateTargetPct={(subId, val) => {
                  setSubjects(prev => prev.map(s => s.id === subId ? { ...s, targetPct: val } : s));
                }}
                lateWeight={lateWeight}
                onUpdateLateWeight={setLateWeight}
                onEditSubject={handleEditSubject}
              />
              
              <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm">
                <h4 className="text-sm font-bold text-slate-800 dark:text-white mb-2 flex items-center gap-1.5">
                  <Sliders className="w-4 h-4 text-indigo-600" />
                  <span>Configure Registered Classes</span>
                </h4>
                <p className="text-xs text-slate-550 dark:text-slate-400 mb-5">Would you like to add, rename, or delete tracking parameters for specific courses? Switch to Subject Manager.</p>
                <button
                  onClick={() => setActiveTab('subjects-editor' as any)}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-800 dark:text-slate-200 text-xs font-bold rounded-xl transition-colors cursor-interactive"
                >
                  Manage Subject Profiles & Targets
                </button>
              </div>
            </div>
          )}

          {/* Hacky placeholder inside tabs representation to support tab switching */}
          {(activeTab as string) === 'subjects-editor' && (
            <div className="space-y-6">
              <button
                onClick={() => setActiveTab('subjects')}
                className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline mb-2 flex items-center gap-1 cursor-interactive"
              >
                ← Back to Analytics Breakdown
              </button>
              <SubjectManager
                subjects={subjects}
                onAddSubject={handleAddSubject}
                onEditSubject={handleEditSubject}
                onDeleteSubject={handleDeleteSubject}
              />
            </div>
          )}

          {activeTab === 'timetable' && (
            <WeeklyScheduleEditor
              subjects={subjects}
              weeklySchedule={weeklySchedule}
              onSaveSchedule={handleSaveSchedule}
            />
          )}

          {activeTab === 'oracle' && (
            <BunkSimulator
              subjects={subjects}
              records={attendanceRecords.filter(r => !holidays.includes(r.date))}
              lateWeight={lateWeight}
            />
          )}

          {activeTab === 'history' && (
            <HistoryLogs
              subjects={subjects}
              records={attendanceRecords}
              onDeleteRecord={handleDeleteRecord}
              holidays={holidays}
            />
          )}

          {activeTab === 'verify' && (
            <OfficialReconciliation
              subjects={subjects}
              records={attendanceRecords}
              holidays={holidays}
              lateWeight={lateWeight}
            />
          )}

        </div>

      </main>

      {/* 5. Minimalist footer of the app, keeping layout spacing tidy */}
      <footer className="bg-slate-100 dark:bg-slate-900/60 text-slate-400 dark:text-slate-505 text-xs py-10 mt-auto border-t border-slate-200/50 dark:border-slate-850">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-2">
          <p className="font-bold text-slate-650 dark:text-slate-300">Self-Tracking Attendance Planner Suite</p>
          <p className="text-[10px] text-slate-450 dark:text-slate-500">
            Engineered compliance simulator. Compute safely. Bunk mathematically. Follow institutional rules responsibly.
          </p>
        </div>
      </footer>

      {/* Dynamic Toast Alerts layer container */}
      <div className="fixed bottom-5 right-5 z-[9999] max-w-sm w-full space-y-3 pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`p-4 rounded-2xl shadow-xl border text-xs font-bold leading-relaxed flex items-center justify-between gap-3 pointer-events-auto transition-all ${
              toast.type === 'success'
                ? 'bg-emerald-600 text-white border-emerald-500'
                : toast.type === 'warning'
                ? 'bg-amber-500 text-white border-amber-400'
                : toast.type === 'error'
                ? 'bg-rose-600 text-white border-rose-500'
                : 'bg-slate-800 text-white border-slate-700'
            }`}
          >
            <span>{toast.message}</span>
            <button
              onClick={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))}
              className="text-white hover:opacity-75 font-black text-sm p-1 shrink-0"
            >
              ×
            </button>
          </div>
        ))}
      </div>

    </div>
  );
}
