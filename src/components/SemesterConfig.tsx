import React, { useState, useEffect } from 'react';
import { Calendar, Clock, Sparkles, CheckCircle2, ChevronRight, HelpCircle, HelpCircle as HelpIcon, Smile, Milestone, HelpCircle as InfoIcon } from 'lucide-react';
import { Subject, DaySchedule } from '../types';

interface SemesterConfigProps {
  semesterMode: 'dates' | 'duration' | 'unbounded' | 'start_only';
  onUpdateSemesterMode: (mode: 'dates' | 'duration' | 'unbounded' | 'start_only') => void;
  semesterDurationDays: number;
  onUpdateSemesterDurationDays: (days: number) => void;
  semesterStartDate: string;
  onUpdateSemesterStartDate: (dateStr: string) => void;
  semesterEndDate: string;
  onUpdateSemesterEndDate: (dateStr: string) => void;
  selectedDate: string;
  weeklySchedule: DaySchedule[];
  subjects: Subject[];
  recordsCount: number;
}

export default function SemesterConfig({
  semesterMode,
  onUpdateSemesterMode,
  semesterDurationDays,
  onUpdateSemesterDurationDays,
  semesterStartDate,
  onUpdateSemesterStartDate,
  semesterEndDate,
  onUpdateSemesterEndDate,
  selectedDate,
  weeklySchedule,
  subjects,
  recordsCount
}: SemesterConfigProps) {
  const [durationInput, setDurationInput] = useState<number>(semesterDurationDays || 90);
  const [startInput, setStartInput] = useState<string>(semesterStartDate);
  const [endInput, setEndInput] = useState<string>(semesterEndDate);

  useEffect(() => {
    if (semesterDurationDays) {
      setDurationInput(semesterDurationDays);
    }
  }, [semesterDurationDays]);

  useEffect(() => {
    setStartInput(semesterStartDate);
  }, [semesterStartDate]);

  useEffect(() => {
    setEndInput(semesterEndDate);
  }, [semesterEndDate]);

  // Calculations
  let totalDays = semesterDurationDays || 90;
  let elapsedDays = 0;
  let remainingDays = totalDays;
  let pctComplete = 0;

  if (semesterMode === 'dates') {
    const start = new Date(startInput || '2026-06-01');
    const end = new Date(endInput || '2026-08-31');
    const diffTime = Math.max(0, end.getTime() - start.getTime());
    totalDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) || 1;

    // Calculate elapsed against selected date
    const selected = new Date(selectedDate);
    const elapsedDiff = Math.max(0, selected.getTime() - start.getTime());
    elapsedDays = Math.min(totalDays, Math.ceil(elapsedDiff / (1000 * 60 * 60 * 24)));
    remainingDays = Math.max(0, totalDays - elapsedDays);
    pctComplete = Math.min(100, Math.round((elapsedDays / totalDays) * 100));
  } else if (semesterMode === 'start_only') {
    // Starts on startInput, end is dynamically left empty or configured by the user
    const start = new Date(startInput || '2026-06-01');
    const selected = new Date(selectedDate);
    const elapsedDiff = selected.getTime() - start.getTime();
    elapsedDays = Math.max(0, Math.ceil(elapsedDiff / (1000 * 60 * 60 * 24)));

    const hasEndDate = !!endInput && endInput.trim() !== '';
    if (hasEndDate) {
      const end = new Date(endInput);
      const diffTime = Math.max(0, end.getTime() - start.getTime());
      totalDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) || 1;
      elapsedDays = Math.min(totalDays, elapsedDays);
      remainingDays = Math.max(0, totalDays - elapsedDays);
      pctComplete = Math.min(100, Math.round((elapsedDays / totalDays) * 100));
    } else {
      // Dynamic mode: end date is left empty!
      totalDays = semesterDurationDays || 90;
      remainingDays = Math.max(0, totalDays - elapsedDays);
      pctComplete = Math.min(100, Math.round((elapsedDays / totalDays) * 100));
    }
  } else if (semesterMode === 'unbounded') {
    // Unbounded mode calculations:
    // We assume a dynamic fluid estimate based on some average buffer, defaulting to 90 days (approx. 13 weeks).
    // The student doesn't need to specify exact bounds, but they can select of how long they expect classes to go on.
    totalDays = semesterDurationDays || 90;
    
    // Elapsed is estimated softly using log metrics or fallback to standard 14 days
    elapsedDays = Math.min(totalDays, Math.max(1, Math.round(recordsCount / 3.2))) || 14;
    remainingDays = Math.max(0, totalDays - elapsedDays);
    pctComplete = Math.min(100, Math.round((elapsedDays / totalDays) * 100));
  } else {
    // Mode duration
    totalDays = semesterDurationDays;
    elapsedDays = Math.min(totalDays, Math.round(recordsCount / 3.5)) || 12; // fallback estimate
    remainingDays = Math.max(0, totalDays - elapsedDays);
    pctComplete = Math.min(100, Math.round((elapsedDays / totalDays) * 100));
  }

  const handleSaveDuration = (e: React.FormEvent) => {
    e.preventDefault();
    if (durationInput > 0) {
      onUpdateSemesterDurationDays(durationInput);
    }
  };

  const handleSaveDates = (e: React.FormEvent) => {
    e.preventDefault();
    if (startInput && endInput) {
      onUpdateSemesterStartDate(startInput);
      onUpdateSemesterEndDate(endInput);
      
      const start = new Date(startInput);
      const end = new Date(endInput);
      const diffTime = Math.max(0, end.getTime() - start.getTime());
      const computedDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) || 1;
      onUpdateSemesterDurationDays(computedDays);
    }
  };

  // Remaining sessions estimator
  const getWeeklyLecCount = () => {
    let count = 0;
    weeklySchedule.forEach(day => {
      day.slots.forEach(slot => {
        if (slot.subjectId) count++;
      });
    });
    return count;
  };

  const weeklyLectureCount = getWeeklyLecCount();
  const weeksRemaining = Math.max(0, remainingDays / 7);
  const estimatedRemainingLectures = Math.round(weeksRemaining * weeklyLectureCount);

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-105 dark:border-slate-800 shadow-sm overflow-hidden" id="semester-timeline-config-card">
      <div className="p-6 bg-gradient-to-r from-sky-50/50 to-indigo-50/50 dark:from-slate-850 dark:to-indigo-950/10 border-b border-slate-150 dark:border-slate-800">
        <div className="flex items-center gap-1.5 text-xs font-bold text-sky-700 dark:text-sky-400 tracking-wider uppercase mb-1">
          <Calendar className="w-3.5 h-3.5" />
          <span>Timeline Bounds</span>
        </div>
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">Semester Duration Manager</h3>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Configure how many days your semester spans. Choose exact calendar bounds, a specific day count, or select "I Don't Know Any" for automated dynamic estimation.
        </p>
      </div>

      <div className="p-6">
        {/* Toggle Mode Option selectors */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl gap-1 mb-6">
          <button
            type="button"
            onClick={() => {
              onUpdateSemesterMode('unbounded');
              onUpdateSemesterDurationDays(90); // default fallback standard
            }}
            className={`py-2 text-[11px] font-bold rounded-lg transition-all text-center leading-tight cursor-interactive ${
              semesterMode === 'unbounded'
                ? 'bg-white dark:bg-slate-700 text-slate-950 dark:text-white shadow-xs font-black'
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            I Don't Know Any (Continuous)
          </button>
          <button
            type="button"
            onClick={() => onUpdateSemesterMode('start_only')}
            className={`py-2 text-[11px] font-bold rounded-lg transition-all text-center leading-tight cursor-interactive ${
              semesterMode === 'start_only'
                ? 'bg-white dark:bg-slate-700 text-slate-950 dark:text-white shadow-xs font-black'
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            I Only Know Starting Date
          </button>
          <button
            type="button"
            onClick={() => onUpdateSemesterMode('duration')}
            className={`py-2 text-[11px] font-bold rounded-lg transition-all text-center leading-tight cursor-interactive ${
              semesterMode === 'duration'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs font-black'
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            I Only Know Total Days
          </button>
          <button
            type="button"
            onClick={() => onUpdateSemesterMode('dates')}
            className={`py-2 text-[11px] font-bold rounded-lg transition-all text-center leading-tight cursor-interactive ${
              semesterMode === 'dates'
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs font-black'
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            I Know Start & End Dates
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Controls Form column */}
          <div className="lg:col-span-5 space-y-4">
            
            {/* 1. UNBOUNDED MODE UI (I don't know anything) */}
            {semesterMode === 'unbounded' && (
              <div className="space-y-4">
                <div className="p-4 bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-100/50 dark:border-indigo-900/40 rounded-xl space-y-2">
                  <h4 className="text-xs font-bold text-indigo-900 dark:text-indigo-305 flex items-center gap-1.5 leading-tight">
                    <Smile className="w-4 h-4 text-indigo-500 shrink-0" />
                    <span>No Stress! Continuous Estimator Enabled</span>
                  </h4>
                  <p className="text-[11px] text-slate-600 dark:text-slate-350 leading-relaxed">
                    It is perfectly normal not to know exact duration dates! The planner will automatically analyze your daily logs to calculate your current attendance. 
                  </p>
                  <p className="text-[11px] text-slate-600 dark:text-slate-350 leading-relaxed font-semibold">
                    Select a rough estimation level below to estimate how many bunks you can afford overall:
                  </p>
                </div>

                {/* Estimation Presets */}
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase block tracking-wider">
                    Term Approximation Presets
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { label: '3 Months Semester', val: 90 },
                      { label: '4 Months Semester', val: 120 },
                      { label: '6 Months Semester', val: 180 },
                      { label: 'Short 6-Week Block', val: 45 },
                    ].map((preset) => (
                      <button
                        key={preset.val}
                        type="button"
                        onClick={() => onUpdateSemesterDurationDays(preset.val)}
                        className={`p-3 text-left rounded-xl border transition-all cursor-interactive ${
                          semesterDurationDays === preset.val
                            ? 'border-indigo-500 bg-indigo-500/5 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 font-bold'
                            : 'border-slate-150 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-850'
                        }`}
                      >
                        <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 block mb-0.5">Preset Option</span>
                        <span className="text-xs">{preset.label}</span>
                        <span className="text-[10px] font-mono text-slate-500 block">({preset.val} active days)</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 1.5 ONLY KNOW STARTING DATE MODE UI */}
            {semesterMode === 'start_only' && (
              <div className="space-y-4">
                <div className="p-4 bg-sky-50/50 dark:bg-sky-950/20 border border-sky-100/50 dark:border-sky-900/40 rounded-xl space-y-2">
                  <h4 className="text-xs font-bold text-sky-900 dark:text-sky-305 flex items-center gap-1.5 leading-tight">
                    <Milestone className="w-4 h-4 text-sky-500 shrink-0" />
                    <span>Exact Start Date Tracker</span>
                  </h4>
                  <p className="text-[11px] text-slate-600 dark:text-slate-355 leading-relaxed">
                    Set your classes' start date below. Leaving the end option empty tracks your semester continuously (open-ended). Enter an end date later when exams are announced.
                  </p>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-650 dark:text-slate-400 block">
                    Semester Start Date
                  </label>
                  <input
                    type="date"
                    value={startInput}
                    onChange={(e) => {
                      setStartInput(e.target.value);
                      onUpdateSemesterStartDate(e.target.value);
                    }}
                    className="w-full bg-slate-50 dark:bg-slate-850 border border-slate-200/80 dark:border-slate-750 px-3 py-2.5 rounded-xl text-xs font-bold text-slate-800 dark:text-slate-150 focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <label className="text-xs font-bold text-slate-650 dark:text-slate-400 block">
                      Semester End Date <span className="text-slate-400 dark:text-slate-500 font-normal">(Optional)</span>
                    </label>
                    {endInput && (
                      <button
                        type="button"
                        onClick={() => {
                          setEndInput('');
                          onUpdateSemesterEndDate('');
                        }}
                        className="text-[10px] text-red-500 hover:text-red-650 bg-red-55 dark:bg-red-950/30 px-2 py-0.5 rounded font-bold cursor-interactive"
                      >
                        Clear (Leave Empty)
                      </button>
                    )}
                  </div>
                  <input
                    type="date"
                    value={endInput}
                    onChange={(e) => {
                      setEndInput(e.target.value);
                      onUpdateSemesterEndDate(e.target.value);
                    }}
                    className="w-full bg-slate-50 dark:bg-slate-850 border border-slate-200/80 dark:border-slate-750 px-3 py-2.5 rounded-xl text-xs font-bold text-slate-800 dark:text-slate-150 focus:outline-none"
                    placeholder="Leave empty for ongoing"
                  />
                  {!endInput && (
                    <p className="text-[10px] text-emerald-600 dark:text-emerald-400 italic">
                      ✓ Currently left empty. The semester tracks dynamically with No Stress!
                    </p>
                  )}
                </div>

                {/* Approximate duration helper for start_only mode */}
                {!endInput && (
                  <div className="space-y-2 pt-1 border-t border-slate-100 dark:border-slate-800">
                    <label className="text-[10px] font-bold text-slate-400 dark:text-slate-505 uppercase block tracking-wider">
                      Term Approximation (For Afforded Bunks)
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { label: '3 Months (90 days)', val: 90 },
                        { label: '4 Months (120 days)', val: 120 },
                        { label: '6 Months (180 days)', val: 180 },
                        { label: 'Short 6-Week Block', val: 45 },
                      ].map((preset) => (
                        <button
                          key={preset.val}
                          type="button"
                          onClick={() => onUpdateSemesterDurationDays(preset.val)}
                          className={`p-3 text-left rounded-xl border transition-all cursor-interactive ${
                            semesterDurationDays === preset.val
                              ? 'border-indigo-500 bg-indigo-500/5 dark:bg-indigo-950/20 text-indigo-650 dark:text-indigo-400 font-bold'
                              : 'border-slate-150 dark:border-slate-800 text-slate-705 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-850'
                          }`}
                        >
                          <span className="text-[10px] uppercase font-bold text-slate-455 dark:text-slate-505 block mb-0.5">Scale</span>
                          <span className="text-xs">{preset.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 2. ONLY KNOW DURATION DAYS MODE UI */}
            {semesterMode === 'duration' && (
              <form onSubmit={handleSaveDuration} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-650 dark:text-slate-400 block">
                    Semester Length (Total Days)
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      min="10"
                      max="365"
                      value={durationInput}
                      onChange={(e) => setDurationInput(parseInt(e.target.value) || 0)}
                      className="flex-grow bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-750 px-4 py-2.5 rounded-xl text-xs font-bold text-slate-800 dark:text-slate-150 focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2.5 bg-slate-800 hover:bg-slate-900 dark:bg-slate-155 dark:hover:bg-slate-100 text-white dark:text-slate-900 text-xs font-bold rounded-xl transition-colors cursor-interactive whitespace-nowrap"
                    >
                      Apply Days
                    </button>
                  </div>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500 italic">
                    Configure approximate total active days of the term. Default is 90 days (~13 weeks).
                  </p>
                </div>

                <div className="flex gap-2 pt-1.5">
                  {[45, 90, 120, 150].map(val => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => {
                        setDurationInput(val);
                        onUpdateSemesterDurationDays(val);
                      }}
                      className={`flex-1 py-1 px-2 text-[10px] font-bold rounded-lg border transition-all ${
                        semesterDurationDays === val
                          ? 'border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-slate-800 dark:text-white'
                          : 'border-slate-200 dark:border-slate-800 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-850'
                      }`}
                    >
                      {val} days
                    </button>
                  ))}
                </div>
              </form>
            )}

            {/* 3. EXACT START & END CALENDAR DATES MODE UI */}
            {semesterMode === 'dates' && (
              <form onSubmit={handleSaveDates} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-650 dark:text-slate-400 block">
                      Start Date
                    </label>
                    <input
                      type="date"
                      value={startInput}
                      onChange={(e) => setStartInput(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-850 border border-slate-200/80 dark:border-slate-750 px-3 py-2.5 rounded-xl text-xs font-bold text-slate-800 dark:text-slate-150 focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-650 dark:text-slate-400 block">
                      End Date
                    </label>
                    <input
                      type="date"
                      value={endInput}
                      onChange={(e) => setEndInput(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-850 border border-slate-200/80 dark:border-slate-750 px-3 py-2.5 rounded-xl text-xs font-bold text-slate-800 dark:text-slate-150 focus:outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold rounded-xl transition-colors cursor-interactive"
                >
                  Save Calendar Interval
                </button>
                <div className="text-[10px] text-slate-400 dark:text-slate-500 italic space-y-0.5">
                  <p>Computed calendar diff: <span className="font-bold text-slate-700 dark:text-slate-300 font-mono">{totalDays} days</span></p>
                  <p>Selected session date: <span className="font-bold text-slate-700 dark:text-slate-300 font-mono">{selectedDate}</span></p>
                </div>
              </form>
            )}
          </div>          {/* Dynamic Statistics Display Column */}
          <div className="lg:col-span-7 bg-slate-50/50 dark:bg-slate-850/40 p-5 rounded-2xl border border-slate-150 dark:border-slate-850 flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-center mb-3">
                <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                  Timeline Status Dashboard
                </span>
                {semesterMode === 'start_only' && !endInput ? (
                  <span className="text-[10px] text-emerald-555 dark:text-emerald-400 font-bold bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-full animate-pulse flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></span>
                    Ongoing Semester
                  </span>
                ) : (
                  <span className="text-[10px] text-indigo-500 dark:text-indigo-400 font-bold bg-indigo-50 dark:bg-indigo-950/40 px-2 py-0.5 rounded-full">
                    {pctComplete}% Term Complete
                  </span>
                )}
              </div>

              {/* Progress bar */}
              <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden mb-4 border border-slate-150/40 dark:border-slate-800">
                {semesterMode === 'start_only' && !endInput ? (
                  <div 
                    className="h-full bg-gradient-to-r from-sky-450 via-indigo-505 to-emerald-400 rounded-full animate-pulse" 
                    style={{ width: '100%' }}
                  />
                ) : (
                  <div 
                    className="h-full bg-gradient-to-r from-indigo-500 to-sky-400 rounded-full transition-all duration-500" 
                    style={{ width: `${pctComplete}%` }}
                  />
                )}
              </div>

              <div className="grid grid-cols-3 gap-2.5 mb-4">
                <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 p-3 rounded-xl text-center">
                  <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 block uppercase">
                    {semesterMode === 'start_only' && !endInput ? 'Term Target' : 'Estimated Period'}
                  </span>
                  <span className="text-sm font-bold text-slate-800 dark:text-white font-mono">
                    {semesterMode === 'start_only' && !endInput ? 'Indefinite' : `${totalDays} Days`}
                  </span>
                </div>

                <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 p-3 rounded-xl text-center">
                  <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 block uppercase">Elapsed Time</span>
                  <span className="text-sm font-bold text-slate-800 dark:text-white font-mono">{elapsedDays} Days</span>
                </div>

                <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 p-3 rounded-xl text-center">
                  <span className="text-[9px] font-bold text-indigo-500 dark:text-indigo-400 block uppercase">Remaining</span>
                  <span className="text-sm font-bold text-indigo-600 dark:text-indigo-400 font-mono">
                    {semesterMode === 'start_only' && !endInput ? 'Continuous' : `${remainingDays} Days`}
                  </span>
                </div>
              </div>
            </div>

            {/* Projection Summary Box */}
            <div className="bg-sky-50 dark:bg-sky-955/15 p-3.5 rounded-xl border border-sky-101/30 dark:border-sky-900/30 flex gap-2.5 items-start text-xs">
              <Sparkles className="w-4 h-4 text-sky-500 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <span className="font-bold text-sky-900 dark:text-sky-305 block">Predicted Semester Lectures</span>
                <p className="text-slate-600 dark:text-slate-400 leading-normal text-[11.5px]">
                  {semesterMode === 'start_only' && !endInput ? (
                    <>
                      Since your end date is open-ended, the planner is continuously tracing your weekly load of <span className="font-bold font-mono text-slate-800 dark:text-slate-200">{weeklyLectureCount} lectures</span>. You can log attendance indefinitely as your semester keeps going!
                    </>
                  ) : (
                    <>
                      Based on your configured timetable of <span className="font-bold font-mono text-slate-800 dark:text-slate-200">{weeklyLectureCount} classes/week</span>, you have approximately <span className="font-bold font-mono text-slate-800 dark:text-slate-200">{estimatedRemainingLectures} lectures</span> left in this estimated cycle to plan.
                    </>
                  )}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
