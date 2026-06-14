import React, { useState } from 'react';
import { Subject, AttendanceRecord, SelfAttendanceStatus } from '../types';
import { TrendingUp, AlertTriangle, CheckCircle2, ShieldCheck, Flame, Award, Sliders, Info, HelpCircle, Edit2, Check } from 'lucide-react';
import { getColorClasses } from './DailySessionsLog';

interface SubjectStatsProps {
  subjects: Subject[];
  records: AttendanceRecord[];
  onUpdateTargetPct: (subjectId: string, percentage: number) => void;
  lateWeight: number; // 0.0, 0.5, or 1.0
  onUpdateLateWeight: (weight: number) => void;
  onEditSubject?: (subjectId: string, updated: Partial<Subject>) => void;
}

export default function SubjectStats({
  subjects,
  records,
  onUpdateTargetPct,
  lateWeight,
  onUpdateLateWeight,
  onEditSubject
}: SubjectStatsProps) {

  const [editingSubjectId, setEditingSubjectId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editCode, setEditCode] = useState('');

  // Calculate stats for a given subject
  const getSubjectMetrics = (sub: Subject) => {
    const subRecords = records.filter(r => r.subjectId === sub.id);
    
    let present = 0;
    let absent = 0;
    let late = 0;

    subRecords.forEach(r => {
      if (r.status === 'Present') present++;
      else if (r.status === 'Absent') absent++;
      else if (r.status === 'Late') late++;
    });

    const conducted = present + absent + late;
    const attended = present + (late * lateWeight);
    const targetDecimal = sub.targetPct / 100;

    const currentRate = conducted > 0 ? (attended / conducted) * 100 : 100;
    const isSafe = currentRate >= sub.targetPct;

    let bunkableCount = 0;
    let neededToRecover = 0;

    if (conducted === 0) {
      // If no class has been held yet, they are theoretically at 100% and safe, but can't bunk infinite.
      bunkableCount = 0;
      neededToRecover = 0;
    } else if (isSafe) {
      // Attended / (Conducted + B) >= T
      // Attended >= T * Conducted + T * B
      // B <= (Attended - T * Conducted) / T
      bunkableCount = Math.floor((attended - (targetDecimal * conducted)) / targetDecimal);
      if (bunkableCount < 0) bunkableCount = 0;
    } else {
      // (Attended + R) / (Conducted + R) >= T
      // Attended + R >= T * Conducted + T * R
      // R * (1 - T) >= T * Conducted - Attended
      // R >= (T * Conducted - Attended) / (1 - T)
      if (targetDecimal < 1) {
        neededToRecover = Math.ceil(((targetDecimal * conducted) - attended) / (1 - targetDecimal));
      } else {
        // Target is 100%, can only recover by having no absences, which is impossible if already absent.
        neededToRecover = 99; // Represents near impossible recovery without resetting
      }
    }

    return {
      present,
      absent,
      late,
      conducted,
      attended,
      currentRate,
      isSafe,
      bunkableCount,
      neededToRecover
    };
  };

  // Overall Statistics aggregates
  const totalConductedAll = subjects.reduce((acc, sub) => acc + getSubjectMetrics(sub).conducted, 0);
  const totalAttendedAll = subjects.reduce((acc, sub) => acc + getSubjectMetrics(sub).attended, 0);
  const averagePercentage = totalConductedAll > 0 ? (totalAttendedAll / totalConductedAll) * 100 : 100;

  // Count subjects below threshold
  const lowAttendanceCount = subjects.filter(sub => {
    const metrics = getSubjectMetrics(sub);
    return metrics.conducted > 0 && metrics.currentRate < sub.targetPct;
  }).length;

  return (
    <div className="space-y-6">
      
      {/* 1. Overall Aggregated Bento Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5" id="stats-summary-bento">
        {/* Left Bento: Big circular / large display percent */}
        <div className="bg-gradient-to-br from-slate-900 to-indigo-950 text-white p-6 rounded-2xl border border-slate-800 shadow-lg flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-bold tracking-widest text-indigo-300 uppercase block mb-1">Cumulative Grade</span>
            <h3 className="text-4xl font-black font-sans tracking-tight">{averagePercentage.toFixed(1)}%</h3>
            <p className="text-xs text-indigo-200/80 mt-1%">
              Based on {totalConductedAll} tracked sessions across {subjects.length} subjects.
            </p>
          </div>

          <div className="mt-6 pt-4 border-t border-indigo-900/60">
            <div className="w-full bg-slate-800/85 h-2 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-emerald-400 to-teal-400 rounded-full transition-all duration-500" 
                style={{ width: `${Math.min(100, averagePercentage)}%` }}
              ></div>
            </div>
            <div className="flex justify-between items-center mt-2.5 text-[11px] text-indigo-200">
              <span>Overall Average</span>
              <span className="font-bold">Required Target Avg: ~76%</span>
            </div>
          </div>
        </div>

        {/* Center Bento: Low Attendance Alerts */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <div className={`p-2 rounded-xl shrink-0 ${lowAttendanceCount > 0 ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400' : 'bg-emerald-100 text-emerald-750 dark:bg-emerald-950/40 dark:text-emerald-400'}`}>
                {lowAttendanceCount > 0 ? <AlertTriangle className="w-5 h-5" /> : <ShieldCheck className="w-5 h-5" />}
              </div>
              <div>
                <span className="text-xs font-bold text-slate-400 dark:text-slate-500 block">Attendance Thresholds</span>
                <span className="text-base font-bold text-slate-800 dark:text-slate-150">
                  {lowAttendanceCount > 0 ? `${lowAttendanceCount} Subject(s) Below Target` : 'All Subjects Safe & Clear'}
                </span>
              </div>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mt-2">
              If marked lates count as partial sessions, your metrics might adjust. Ensure you check the Late Parameter configuration.
            </p>
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-bold text-slate-650 dark:text-slate-400">
            <span>Critical Threshold Status</span>
            <span className={lowAttendanceCount > 0 ? 'text-amber-600 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400'}>
              {lowAttendanceCount > 0 ? 'Action Required' : 'Excellent Work'}
            </span>
          </div>
        </div>

        {/* Right Bento: Late weight config tuner */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col justify-between" id="late-weight-slider-card">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold text-teal-800 dark:text-teal-400 uppercase tracking-wide mb-1">
              <Sliders className="w-3.5 h-3.5" />
              <span>Late Weight Tuning</span>
            </div>
            <span className="text-sm font-bold text-slate-800 dark:text-slate-150 block mb-2">How do Late sessions count?</span>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              Your college might treat Lates as full, half, or zero presence. Set weight to auto-compute:
            </p>
          </div>

          <div className="space-y-2.5">
            <div className="flex gap-2 p-1 bg-slate-100 dark:bg-slate-850 rounded-xl border border-slate-200/50 dark:border-slate-800">
              {[
                { label: 'Absent (0%)', value: 0.0 },
                { label: 'Half (50%)', value: 0.5 },
                { label: 'Present (100%)', value: 1.0 }
              ].map(opt => (
                <button
                  key={opt.value}
                  onClick={() => onUpdateLateWeight(opt.value)}
                  className={`flex-1 text-center py-2 text-[10px] sm:text-xs font-bold rounded-lg transition-all cursor-interactive ${
                    lateWeight === opt.value
                      ? 'bg-white dark:bg-slate-900 text-teal-600 dark:text-teal-400 shadow-xs'
                      : 'text-slate-450 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-350'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <p className="text-[10px] text-slate-400 dark:text-slate-500 italic flex items-center justify-center gap-1">
              <Info className="w-3 h-3" />
              <span>Formula: Attended = Present + (Late × {lateWeight})</span>
            </p>
          </div>
        </div>
      </div>

      {/* 2. Subjects Grid with Smart Bunk Calculators */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">Subject Breakdown & Bunk Planner</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">See your live status, skip allowance thresholds, and attendance trajectories.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5" id="subject-cards-grid">
          {subjects.map(sub => {
            const metrics = getSubjectMetrics(sub);
            const classes = getColorClasses(sub.color);

            return (
              <div 
                key={sub.id} 
                className={`flex flex-col justify-between bg-white dark:bg-slate-900 border rounded-2xl p-5 shadow-xs transition-all duration-300 hover:shadow-md hover:border-slate-250 dark:hover:border-slate-800`}
                id={`card-${sub.id}`}
              >
                {/* Header of card: Name, code, color dot */}
                <div>
                  <div className="flex justify-between items-start gap-4 mb-2">
                    {editingSubjectId === sub.id ? (
                      <div className="space-y-2 flex-grow pr-4">
                        <div className="grid grid-cols-3 gap-2">
                          <div className="col-span-1">
                            <label className="text-[9px] font-bold text-slate-400 block uppercase mb-0.5">Code</label>
                            <input
                              type="text"
                              value={editCode}
                              onChange={(e) => setEditCode(e.target.value)}
                              className="w-full bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-750 px-2 py-1 rounded-lg text-xs font-bold font-mono focus:outline-none focus:ring-1 focus:ring-indigo-500"
                            />
                          </div>
                          <div className="col-span-2">
                            <label className="text-[9px] font-bold text-slate-400 block uppercase mb-0.5">Subject Name</label>
                            <input
                              type="text"
                              value={editName}
                              onChange={(e) => setEditName(e.target.value)}
                              className="w-full bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-750 px-2 py-1 rounded-lg text-xs font-bold focus:outline-none focus:ring-1 focus:ring-indigo-500"
                            />
                          </div>
                        </div>
                        <div className="flex justify-start gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              if (editName.trim() && onEditSubject) {
                                onEditSubject(sub.id, {
                                  name: editName.trim(),
                                  code: editCode.trim().toUpperCase()
                                });
                              }
                              setEditingSubjectId(null);
                            }}
                            className="px-2 py-1 text-[10px] font-black bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg flex items-center gap-1 transition-colors cursor-interactive"
                          >
                            <Check className="w-3 h-3" />
                            <span>Save</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingSubjectId(null)}
                            className="px-2 py-1 text-[10px] font-black text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-850 rounded-lg border border-slate-200 dark:border-slate-800 transition-colors cursor-interactive"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-0.5 max-w-[calc(100%-110px)]">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${classes.pill}`}>
                            {sub.code}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingSubjectId(sub.id);
                              setEditName(sub.name);
                              setEditCode(sub.code);
                            }}
                            className="p-1 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-interactive"
                            title="Edit code or subject name"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <h4 className="text-base font-bold text-slate-900 dark:text-slate-100 tracking-tight leading-tight pt-1">
                          {sub.name}
                        </h4>
                      </div>
                    )}

                    {/* Target Rate Selector inline slider */}
                    <div className="text-right shrink-0 bg-slate-50 dark:bg-slate-850 border border-slate-150 dark:border-slate-800 px-3 py-1.5 rounded-xl">
                      <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 block uppercase">Target Pct</span>
                      <div className="flex items-center gap-2 mt-0.5">
                        <input
                          type="range"
                          min="50"
                          max="100"
                          step="5"
                          value={sub.targetPct}
                          onChange={(e) => onUpdateTargetPct(sub.id, parseInt(e.target.value))}
                          className="w-16 h-1 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-teal-600 dark:accent-teal-400"
                        />
                        <span className="text-xs font-bold font-mono text-slate-800 dark:text-slate-200">
                          {sub.targetPct}%
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Summary Bar counts: Conducted, Present, Absent, Late */}
                  <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 font-mono mb-4">
                    <span>Held: <strong className="text-slate-800 dark:text-slate-205">{metrics.conducted}</strong></span>
                    <span className="w-1 h-1 rounded-full bg-slate-300 dark:bg-slate-700"></span>
                    <span className="text-emerald-600">Pres: <strong>{metrics.present}</strong></span>
                    <span className="w-1 h-1 rounded-full bg-slate-300 dark:bg-slate-700"></span>
                    <span className="text-rose-500">Abs: <strong>{metrics.absent}</strong></span>
                    <span className="w-1 h-1 rounded-full bg-slate-300 dark:bg-slate-700"></span>
                    <span className="text-amber-500">Late: <strong>{metrics.late}</strong></span>
                  </div>

                  {/* Progress gauge element */}
                  <div className="space-y-1.5 mb-5">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-semibold text-slate-550 dark:text-slate-400">Current Standing</span>
                      <span className={`font-black font-mono ${metrics.isSafe ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'}`}>
                        {metrics.currentRate.toFixed(1)}%
                      </span>
                    </div>

                    <div className="relative w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      {/* Target line indicator tick */}
                      <div 
                        className="absolute top-0 bottom-0 z-10 w-0.5 bg-indigo-500 dark:bg-indigo-400 pointer-events-none" 
                        style={{ left: `${sub.targetPct}%` }}
                        title={`Target: ${sub.targetPct}%`}
                      />
                      
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          metrics.conducted === 0
                            ? 'bg-slate-300 dark:bg-slate-700'
                            : metrics.currentRate >= sub.targetPct
                            ? 'bg-gradient-to-r from-emerald-500 to-teal-400'
                            : 'bg-gradient-to-r from-rose-500 to-amber-500'
                        }`}
                        style={{ width: `${Math.min(100, metrics.currentRate)}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Bunk advice planner box */}
                <div className={`mt-auto p-3.5 rounded-xl border flex items-start gap-2.5 ${
                  metrics.conducted === 0
                    ? 'bg-slate-50 dark:bg-slate-850/40 text-slate-500 border-slate-150 dark:border-slate-800'
                    : metrics.isSafe
                    ? 'bg-emerald-50/50 text-emerald-800 border-emerald-100 dark:bg-emerald-950/20 dark:text-emerald-300 dark:border-emerald-950'
                    : 'bg-rose-50/50 text-rose-800 border-rose-100 dark:bg-rose-950/20 dark:text-rose-300 dark:border-rose-950'
                }`}>
                  <div className="mt-0.5">
                    {metrics.conducted === 0 ? (
                      <TrendingUp className="w-4 h-4 text-slate-400" />
                    ) : metrics.isSafe ? (
                      <AwesomeSafeIcon />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-rose-500 dark:text-rose-450 shrink-0" />
                    )}
                  </div>

                  <div className="text-xs leading-relaxed">
                    {metrics.conducted === 0 ? (
                      <span>No attendance records logged yet. Begin self-marking in the 7-Period log on today's calendar.</span>
                    ) : metrics.isSafe ? (
                      <span>
                        <strong>Safe Zone!</strong> You can safely miss (bunk) the next{' '}
                        <strong className="text-emerald-700 dark:text-emerald-300 text-sm font-black underline decoration-2">{metrics.bunkableCount}</strong> sessions{' '}
                        consecutively. Skipping counts will bring your rate down to ~{sub.targetPct}%.
                      </span>
                    ) : (
                      <span>
                        <strong>Deficit alert!</strong> You are below your regulatory constraint of {sub.targetPct}%. You must attend the next{' '}
                        <strong className="text-rose-600 dark:text-rose-400 text-sm font-black underline decoration-2">{metrics.neededToRecover}</strong> sessions{' '}
                        consecutively to recover compliance. No further skipping allowed.
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// Minimalist sub SVG indicator icons
function AwesomeSafeIcon() {
  return (
    <svg className="w-4.5 h-4.5 text-emerald-500 dark:text-emerald-450 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
      <path d="m9 12 2 2 4-4"/>
    </svg>
  );
}
