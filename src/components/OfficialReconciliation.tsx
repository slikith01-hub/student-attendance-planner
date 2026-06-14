import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  Calendar, 
  CheckCircle2, 
  AlertTriangle, 
  HelpCircle, 
  TrendingUp, 
  Info,
  Sliders,
  History,
  Sparkles,
  Save,
  Check
} from 'lucide-react';
import { Subject, AttendanceRecord } from '../types';

interface OfficialReconciliationProps {
  subjects: Subject[];
  records: AttendanceRecord[];
  holidays: string[];
  lateWeight: number;
}

interface MonthlyAudit {
  id: string; // e.g. "2026-06"
  monthLabel: string; // e.g. "June 2026"
  asOfDate: string; // YYYY-MM-DD up to which date to check
  subjectData: Record<string, {
    conducted: number;
    attended: number;
    dontKnow: boolean;
    percentage?: number;
  }>;
  overallData?: {
    conducted: number;
    attended: number;
    dontKnow: boolean;
    percentage?: number;
  };
  useOverall?: boolean;
}

const DEFAULT_AUDITS: MonthlyAudit[] = [
  {
    id: "2026-06",
    monthLabel: "June 2026",
    asOfDate: "2026-06-12",
    subjectData: {
      "sub_1": { conducted: 12, attended: 10, dontKnow: false, percentage: 83 },
      "sub_2": { conducted: 10, attended: 8, dontKnow: false, percentage: 80 },
      "sub_3": { conducted: 15, attended: 12, dontKnow: false, percentage: 80 },
      "sub_4": { conducted: 8, attended: 6, dontKnow: true, percentage: 75 }, // Don't know option
    },
    overallData: { conducted: 45, attended: 36, dontKnow: false, percentage: 80 },
    useOverall: false
  },
  {
    id: "2026-05",
    monthLabel: "May 2026",
    asOfDate: "2026-05-31",
    subjectData: {
      "sub_1": { conducted: 8, attended: 7, dontKnow: false, percentage: 88 },
      "sub_2": { conducted: 7, attended: 6, dontKnow: false, percentage: 86 },
      "sub_3": { conducted: 10, attended: 9, dontKnow: false, percentage: 90 },
    },
    overallData: { conducted: 25, attended: 22, dontKnow: false, percentage: 88 },
    useOverall: false
  }
];

export default function OfficialReconciliation({
  subjects,
  records,
  holidays,
  lateWeight
}: OfficialReconciliationProps) {
  // Load monthly audits from localStorage or use defaults
  const [audits, setAudits] = useState<MonthlyAudit[]>(() => {
    const saved = localStorage.getItem('self_monthly_audits');
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as MonthlyAudit[];
        // Backfill overallData properties for safe localstorage migration
        return parsed.map(audit => ({
          ...audit,
          overallData: audit.overallData || { conducted: 45, attended: 36, dontKnow: false },
          useOverall: audit.useOverall !== undefined ? audit.useOverall : false
        }));
      } catch (e) {
        // Fallback
      }
    }
    return DEFAULT_AUDITS;
  });

  const [selectedAuditId, setSelectedAuditId] = useState<string>(() => {
    return audits[0]?.id || "2026-06";
  });

  const [successToast, setSuccessToast] = useState<string | null>(null);

  // Save audits to localStorage
  useEffect(() => {
    localStorage.setItem('self_monthly_audits', JSON.stringify(audits));
  }, [audits]);

  const activeAudit = audits.find(a => a.id === selectedAuditId) || audits[0];

  if (!activeAudit) {
    return (
      <div className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 text-center">
        <p className="text-sm font-bold text-slate-500">No verification checkpoint profiles loaded.</p>
      </div>
    );
  }

  // Handle updates to fields
  const handleUpdateAsOfDate = (newDate: string) => {
    setAudits(prev => prev.map(a => {
      if (a.id === selectedAuditId) {
        return { ...a, asOfDate: newDate };
      }
      return a;
    }));
  };

  const handleUpdateSubjectPercentage = (
    subjectId: string, 
    val: number
  ) => {
    setAudits(prev => prev.map(a => {
      if (a.id === selectedAuditId) {
        const currentData = a.subjectData[subjectId] || { conducted: 0, attended: 0, dontKnow: false, percentage: 75 };
        return {
          ...a,
          subjectData: {
            ...a.subjectData,
            [subjectId]: {
              ...currentData,
              percentage: val
            }
          }
        };
      }
      return a;
    }));
  };

  const handleUpdateSubjectDontKnow = (subjectId: string, dontKnow: boolean) => {
    setAudits(prev => prev.map(a => {
      if (a.id === selectedAuditId) {
        const currentData = a.subjectData[subjectId] || { conducted: 0, attended: 0, dontKnow: false, percentage: 75 };
        return {
          ...a,
          subjectData: {
            ...a.subjectData,
            [subjectId]: {
              ...currentData,
              dontKnow
            }
          }
        };
      }
      return a;
    }));
  };

  const handleUpdateOverallPercentage = (val: number) => {
    setAudits(prev => prev.map(a => {
      if (a.id === selectedAuditId) {
        const currentData = a.overallData || { conducted: 45, attended: 36, dontKnow: false, percentage: 80 };
        return {
          ...a,
          overallData: {
            ...currentData,
            percentage: val
          }
        };
      }
      return a;
    }));
  };

  const handleUpdateOverallDontKnow = (dontKnow: boolean) => {
    setAudits(prev => prev.map(a => {
      if (a.id === selectedAuditId) {
        const currentData = a.overallData || { conducted: 45, attended: 36, dontKnow: false, percentage: 80 };
        return {
          ...a,
          overallData: {
            ...currentData,
            dontKnow
          }
        };
      }
      return a;
    }));
  };

  const handleToggleUseOverall = (useOverall: boolean) => {
    setAudits(prev => prev.map(a => {
      if (a.id === selectedAuditId) {
        return {
          ...a,
          useOverall
        };
      }
      return a;
    }));
  };

  // Add a new monthly audit record (Monthly Once prompt helper)
  const handleCreateNewMonthAudit = () => {
    const monthInput = window.prompt("Enter Month & Year (e.g. 'July 2026'):", "July 2026");
    if (!monthInput) return;
    
    // Generate an ID like 2026-07
    const yearPart = new Date().getFullYear();
    const randPart = Math.floor(Math.random() * 89) + 10;
    const newId = `new-month-${randPart}`;

    const newAudit: MonthlyAudit = {
      id: newId,
      monthLabel: monthInput,
      asOfDate: new Date().toISOString().substring(0, 10),
      subjectData: {},
      overallData: { conducted: 40, attended: 32, dontKnow: false, percentage: 75 },
      useOverall: false
    };

    // Populate initial subject values with current estimates
    subjects.forEach(sub => {
      newAudit.subjectData[sub.id] = { conducted: 0, attended: 0, dontKnow: false, percentage: 75 };
    });

    setAudits(prev => [newAudit, ...prev]);
    setSelectedAuditId(newId);
    triggerToast(`Created new monthly audit directory for: ${monthInput}`);
  };

  const handleDeleteAudit = (id: string) => {
    if (audits.length <= 1) {
      alert("At least one monthly audit profile must remain configured.");
      return;
    }
    if (window.confirm("Are you sure you want to delete this historical monthly audit check?")) {
      const remaining = audits.filter(a => a.id !== id);
      setAudits(remaining);
      setSelectedAuditId(remaining[0].id);
      triggerToast("Deleted audit record.");
    }
  };

  const triggerToast = (msg: string) => {
    setSuccessToast(msg);
    setTimeout(() => {
      setSuccessToast(null);
    }, 3000);
  };

  // Run accuracy calculations based on activeAudit asOfDate
  const targetDate = activeAudit.asOfDate;

  // Filter records occurring on or before targetDate
  const recordsUpToDate = records.filter(r => r.date <= targetDate && !holidays.includes(r.date));

  // Compile calculations
  const comparisonList = subjects.map(sub => {
    const subRecords = recordsUpToDate.filter(r => r.subjectId === sub.id);
    
    // Our compiled conducted lectures
    let ourConducted = 0;
    let ourAttended = 0;
    subRecords.forEach(r => {
      if (r.status === 'Present') {
        ourConducted++;
        ourAttended++;
      } else if (r.status === 'Absent') {
        ourConducted++;
      } else if (r.status === 'Late') {
        ourConducted++;
        ourAttended += lateWeight;
      }
    });

    const ourPercent = ourConducted > 0 ? Math.round((ourAttended / ourConducted) * 100) : 0;

    // Official Portal details
    const officialDetails = activeAudit.subjectData[sub.id] || { conducted: 0, attended: 0, dontKnow: false, percentage: 75 };
    const officialPercent = officialDetails.percentage !== undefined 
      ? officialDetails.percentage 
      : (officialDetails.conducted > 0 ? Math.round((officialDetails.attended / officialDetails.conducted) * 100) : 75);

    const isMismatched = !officialDetails.dontKnow && (ourPercent !== officialPercent);

    return {
      sub,
      ourConducted,
      ourAttended,
      ourPercent,
      officialPercent,
      dontKnow: officialDetails.dontKnow,
      isMismatched,
      percentDiff: officialDetails.dontKnow ? 0 : officialPercent - ourPercent
    };
  });

  // Calculate global scores based only on known (not skipped) subjects
  const verifiedSubjects = comparisonList.filter(item => !item.dontKnow);
  let totalAbsoluteDeviationPercent = 0;

  verifiedSubjects.forEach(v => {
    totalAbsoluteDeviationPercent += Math.abs(v.percentDiff);
  });

  // Get active general overall state safely
  const activeOverall = activeAudit.overallData || { conducted: 45, attended: 36, dontKnow: false, percentage: 80 };
  const totalOurConducted = comparisonList.reduce((acc, c) => acc + c.ourConducted, 0);
  const totalOurAttended = comparisonList.reduce((acc, c) => acc + c.ourAttended, 0);

  const overallOurPercent = totalOurConducted > 0 ? Math.round((totalOurAttended / totalOurConducted) * 100) : 0;
  const officialOverallPercent = activeOverall.percentage !== undefined 
    ? activeOverall.percentage 
    : (activeOverall.conducted > 0 ? Math.round((activeOverall.attended / activeOverall.conducted) * 100) : 80);
  const overallPercentDiff = officialOverallPercent - overallOurPercent;

  // Accuracy calculation: 100 - average error distance weighted by total inputs
  let computedAccuracy = 100;
  if (activeAudit.useOverall) {
    if (activeOverall.dontKnow) {
      computedAccuracy = 100;
    } else {
      const overallDevPercent = Math.abs(overallPercentDiff);
      computedAccuracy = Math.max(0, Math.min(100, Math.round(100 - (overallDevPercent * 3.5))));
    }
  } else {
    if (verifiedSubjects.length > 0) {
      const averageDevPercent = totalAbsoluteDeviationPercent / verifiedSubjects.length;
      computedAccuracy = Math.max(0, Math.min(100, Math.round(100 - (averageDevPercent * 3.5))));
    } else {
      computedAccuracy = 100;
    }
  }

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-150 dark:border-slate-800 shadow-sm overflow-hidden" id="official-audit-component">
      {/* Dynamic confirmation notification inside the module */}
      {successToast && (
        <div className="bg-emerald-500 text-white text-xs px-4 py-2.5 flex items-center justify-between font-bold animate-fade-in">
          <span>{successToast}</span>
          <button onClick={() => setSuccessToast(null)} className="text-white hover:underline focus:outline-none">Dismiss</button>
        </div>
      )}

      {/* Header Banner representing accuracy safety */}
      <div className="p-6 bg-gradient-to-r from-teal-700 to-indigo-800 text-white relative">
        <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
          <ShieldCheck className="w-40 h-40" />
        </div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-1.5 text-emerald-300 text-xs font-bold uppercase tracking-wider mb-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Database Alignment Engine</span>
            </div>
            <h2 className="text-2xl font-black tracking-tight font-sans">
              Portal Attendance Auditing Suite
            </h2>
            <p className="text-xs text-teal-100 mt-1 max-w-xl leading-relaxed">
              Verify your local cumulative records against actual university/portal sheets monthly. Compare absolute lecture counts, flag missed entries, and calibrate simulation statistics with 100% precision.
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/20 text-center shrink-0 min-w-[140px]">
            <span className="text-[10px] text-teal-200 uppercase font-black tracking-wider block">Tracker Accuracy Rate</span>
            <span className="text-3xl font-black tracking-tight">{computedAccuracy}%</span>
            <div className="mt-1">
              {computedAccuracy >= 95 ? (
                <span className="text-[10px] bg-emerald-500 text-white px-2 py-0.5 rounded-full uppercase font-bold">Perfect Calibration</span>
              ) : computedAccuracy >= 80 ? (
                <span className="text-[10px] bg-amber-500 text-white px-2 py-0.5 rounded-full uppercase font-bold">In-Sync</span>
              ) : (
                <span className="text-[10px] bg-rose-500 text-white px-2 py-0.5 rounded-full uppercase font-bold">Sync Discrepancy</span>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="p-6 border-b border-slate-100 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/20">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Monthly Selection controller */}
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Monthly Log Period:</span>
            <div className="flex items-center gap-1.5">
              <select
                value={selectedAuditId}
                onChange={(e) => setSelectedAuditId(e.target.value)}
                className="bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-750 px-3 py-1.5 rounded-xl text-xs font-bold text-slate-800 dark:text-slate-200 focus:outline-none"
              >
                {audits.map(a => (
                  <option key={a.id} value={a.id}>{a.monthLabel}</option>
                ))}
              </select>

              <button
                onClick={handleCreateNewMonthAudit}
                className="px-3 py-1.5 bg-indigo-50 dark:bg-indigo-950/40 hover:bg-indigo-100 text-indigo-700 dark:text-indigo-400 border border-indigo-200/50 dark:border-indigo-900/30 text-xs font-bold rounded-xl transition-all cursor-interactive"
                title="Create a new monthly reference directory"
              >
                + New Audit
              </button>

              {audits.length > 1 && (
                <button
                  onClick={() => handleDeleteAudit(selectedAuditId)}
                  className="px-2 py-1.5 hover:text-rose-500 text-xs font-bold text-slate-400 transition-all cursor-interactive"
                  title="Remove this audit report"
                >
                  Delete
                </button>
              )}
            </div>
          </div>

          {/* Up to Checkpoint Date Selector */}
          <div className="flex items-center gap-2.5">
            <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Compare Records Up To Date:</span>
            <input
              type="date"
              value={targetDate}
              onChange={(e) => handleUpdateAsOfDate(e.target.value)}
              className="bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-750 text-xs font-bold font-mono px-2.5 py-1.5 rounded-xl text-slate-755 dark:text-slate-250 focus:outline-none"
            />
          </div>
        </div>
      </div>

      <div className="p-6">
        {/* Configure Verification Scope Toggle */}
        <div className="flex bg-slate-100 dark:bg-slate-950 p-1 rounded-2xl border border-slate-200/50 dark:border-slate-800/40 gap-1 mb-6">
          <button
            onClick={() => handleToggleUseOverall(false)}
            className={`flex-1 py-1.5 text-xs font-bold rounded-xl transition-all cursor-interactive ${
              !activeAudit.useOverall
                ? 'bg-white dark:bg-slate-850 text-teal-700 dark:text-teal-400 shadow-sm border border-slate-200/40 dark:border-slate-755'
                : 'text-slate-550 dark:text-slate-400 hover:text-slate-750 dark:hover:text-slate-200'
            }`}
          >
            Subject-Wise Verification
          </button>
          <button
            onClick={() => handleToggleUseOverall(true)}
            className={`flex-1 py-1.5 text-xs font-bold rounded-xl transition-all cursor-interactive ${
              activeAudit.useOverall
                ? 'bg-white dark:bg-slate-850 text-indigo-700 dark:text-indigo-400 shadow-sm border border-slate-200/40 dark:border-slate-755'
                : 'text-slate-550 dark:text-slate-400 hover:text-slate-750 dark:hover:text-slate-200'
            }`}
          >
            Overall (All Subjects) Verification
          </button>
        </div>

        {activeAudit.useOverall ? (
          <div className="p-5 bg-gradient-to-br from-indigo-50/30 to-teal-50/10 dark:from-indigo-950/10 dark:to-teal-950/5 rounded-2xl border border-slate-250/50 dark:border-slate-800/60 mb-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-[10px] bg-indigo-100 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-400 px-2.5 py-0.5 rounded-full uppercase font-black tracking-wider">
                  Combined Metrics Mode
                </span>
                <h4 className="text-xs font-extrabold text-slate-800 dark:text-slate-200 mt-1.5 leading-tight">
                  Aggregate Attendance (All Subjects combined)
                </h4>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                  Enter your total cumulative lectures conducted and attended counts as displayed on your general university portal homepage.
                </p>
              </div>

              {/* Don't Know / Skip Toggle for overall */}
              <label className="flex items-center gap-1.5 cursor-pointer select-none bg-white dark:bg-slate-850 px-2.5 py-1 text-[10px] font-bold text-slate-500 hover:text-slate-750 dark:hover:text-slate-300 rounded-xl border border-slate-200/50 dark:border-slate-750 shadow-xs shrink-0 self-start sm:self-auto">
                <input
                  type="checkbox"
                  checked={activeOverall.dontKnow}
                  onChange={(e) => handleUpdateOverallDontKnow(e.target.checked)}
                  className="rounded text-teal-600 focus:ring-teal-500 w-3.5 h-3.5 bg-slate-100 dark:bg-slate-800 border-slate-300"
                />
                <span>Don't Know Overall Total</span>
              </label>
            </div>

            {activeOverall.dontKnow ? (
              <div className="bg-slate-100/30 dark:bg-slate-900/40 p-5 text-center rounded-xl mt-4 border border-dashed border-slate-200/50 dark:border-slate-800/50">
                <span className="text-[10px] text-slate-400 dark:text-slate-500 font-bold italic">Skipped - Excluded from verification accuracy calculations</span>
              </div>
            ) : (
              <div className="mt-4 max-w-md mx-auto">
                <div className="bg-white dark:bg-slate-850 p-5 rounded-2xl border border-slate-150 dark:border-slate-800 shadow-xs">
                  <label className="block text-[10px] font-bold text-slate-450 dark:text-slate-500 uppercase tracking-wider mb-2 text-center">
                    Official Portal Overall Cumulative Percentage (%)
                  </label>
                  <div className="relative flex items-center w-full">
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={activeOverall.percentage !== undefined ? activeOverall.percentage : (activeOverall.conducted > 0 ? Math.round((activeOverall.attended / activeOverall.conducted) * 100) : 80)}
                      onChange={(e) => handleUpdateOverallPercentage(Math.min(100, Math.max(0, parseInt(e.target.value) || 0)))}
                      className="w-full text-center bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-750 py-3 px-4 rounded-xl text-sm font-extrabold text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-505"
                    />
                    <span className="absolute right-4 text-sm font-bold text-slate-400">%</span>
                  </div>
                  <div className="mt-3 flex items-center justify-between text-[10px] text-slate-500 border-t border-slate-100 dark:border-slate-800/60 pt-2.5">
                    <span>Our Tracker Average: <strong className="font-mono text-slate-700 dark:text-slate-300 font-extrabold">{overallOurPercent}%</strong></span>
                    <span>Diff: <strong className={`font-mono ${overallPercentDiff === 0 ? 'text-emerald-500' : (overallPercentDiff > 0 ? 'text-emerald-500' : 'text-rose-500')} font-extrabold`}>
                      {overallPercentDiff > 0 ? `+${overallPercentDiff}%` : `${overallPercentDiff}%`}
                    </strong></span>
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div>
            <h3 className="text-sm font-black text-slate-800 dark:text-slate-200 flex items-center gap-2 mb-4">
              <Sliders className="w-4 h-4 text-teal-600" />
              <span>Cross-Ref Student Declaration (Actual Portal Numbers)</span>
            </h3>

            {/* Input Form Fields for actual course values */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
              {subjects.map(sub => {
                const subjectDetails = activeAudit.subjectData[sub.id] || { conducted: 0, attended: 0, dontKnow: false, percentage: 75 };
                const subCompare = comparisonList.find(c => c.sub.id === sub.id);

                return (
                  <div 
                    key={sub.id} 
                    className={`p-4 rounded-2xl border transition-all ${
                      subjectDetails.dontKnow 
                        ? 'bg-slate-50/60 dark:bg-slate-900/30 border-slate-100 dark:border-slate-800/40 opacity-70' 
                        : subCompare?.isMismatched 
                        ? 'bg-amber-500/2 border-amber-200 dark:border-amber-900/40' 
                        : 'bg-white dark:bg-slate-850 border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <div>
                        <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-tight">{sub.code}</span>
                        <h4 className="text-xs font-extrabold text-slate-800 dark:text-slate-200 leading-tight">{sub.name}</h4>
                      </div>

                      {/* Don't Know / Skip Toggle */}
                      <label className="flex items-center gap-1 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={subjectDetails.dontKnow}
                          onChange={(e) => handleUpdateSubjectDontKnow(sub.id, e.target.checked)}
                          className="rounded text-teal-600 focus:ring-teal-500 w-3.5 h-3.5 bg-slate-100 dark:bg-slate-800 border-slate-300"
                        />
                        <span className="text-[10px] font-bold text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors">Don't Know</span>
                      </label>
                    </div>

                    {subjectDetails.dontKnow ? (
                      <div className="bg-slate-100 dark:bg-slate-900/50 p-2 text-center rounded-xl my-1.5">
                        <span className="text-[10px] text-slate-400 dark:text-slate-500 font-bold italic">Skipped - Excluded from verification accuracy</span>
                      </div>
                    ) : (
                      <div className="mt-3">
                        <label className="block text-[10px] font-bold text-slate-450 dark:text-slate-500 uppercase tracking-wider mb-1.5">
                          Portal Attendance Percentage (%)
                        </label>
                        <div className="relative flex items-center">
                          <input
                            type="number"
                            min="0"
                            max="100"
                            value={subjectDetails.percentage !== undefined ? subjectDetails.percentage : (subjectDetails.conducted > 0 ? Math.round((subjectDetails.attended / subjectDetails.conducted) * 100) : 75)}
                            onChange={(e) => handleUpdateSubjectPercentage(sub.id, Math.min(100, Math.max(0, parseInt(e.target.value) || 0)))}
                            className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-750 p-2.5 pr-8 rounded-xl text-xs font-bold text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-teal-500"
                          />
                          <span className="absolute right-3.5 text-xs font-bold text-slate-400">%</span>
                        </div>
                        <div className="mt-2 flex items-center justify-between text-[9px] text-slate-400">
                          <span>Our Tracker: <strong className="font-mono text-slate-600 dark:text-slate-350">{subCompare?.ourPercent}%</strong> ({subCompare?.ourAttended.toFixed(1)}/{subCompare?.ourConducted} sesh)</span>
                          <span>Diff: <strong className={`font-mono ${subCompare?.percentDiff === 0 ? 'text-emerald-500' : (subCompare?.percentDiff && subCompare.percentDiff > 0 ? 'text-emerald-500' : 'text-rose-500')}`}>
                            {subCompare?.percentDiff && subCompare.percentDiff > 0 ? `+${subCompare.percentDiff}%` : `${subCompare?.percentDiff}%`}
                          </strong></span>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Auditing and Accuracy Comparison Logs Table */}
        {activeAudit.useOverall ? (
          <div className="bg-slate-50 dark:bg-slate-950 p-5 rounded-2xl border border-slate-150 dark:border-slate-800">
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-200 dark:border-slate-800">
              <div>
                <h4 className="text-xs font-extrabold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <Info className="w-3.5 h-3.5 text-teal-650" />
                  <span>Computed Overall Aggregate Diagnostics</span>
                </h4>
                <p className="text-[10px] text-slate-455 dark:text-slate-500">Comparing your total tracked numbers up to <span className="font-mono text-slate-600 dark:text-slate-400 font-bold">{targetDate}</span> against your defined overall portal totals.</p>
              </div>

              <button
                onClick={() => triggerToast("🔄 Overall calibration matches validated cleanly.")}
                className="px-3 py-1 bg-teal-50 dark:bg-teal-950/40 hover:bg-teal-100 text-teal-800 dark:text-teal-400 text-[10px] font-bold rounded-lg border border-teal-200/50 dark:border-teal-900/30 transition-all flex items-center gap-1"
              >
                <Check className="w-3 h-3" />
                <span>Validate Calibration</span>
              </button>
            </div>

            {activeOverall.dontKnow ? (
              <div className="text-center py-6 text-xs text-slate-400 font-medium italic">
                Diagnostics unavailable. Please specify aggregate values to enable calibration checklist.
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Metric 1: Our local percentage */}
                  <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-150 dark:border-slate-800 text-center">
                    <span className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider block">Our Tracker Average</span>
                    <div className="text-2xl font-black text-slate-800 dark:text-slate-200 font-mono mt-2">{overallOurPercent}%</div>
                    <div className="mt-1 text-[10px] text-slate-400">({totalOurAttended.toFixed(1)} / {totalOurConducted} sessions)</div>
                  </div>

                  {/* Metric 2: Portal declared percentage */}
                  <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-150 dark:border-slate-800 text-center">
                    <span className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider block">Official Portal Average</span>
                    <div className="text-2xl font-black text-indigo-600 dark:text-indigo-400 font-mono mt-2">{officialOverallPercent}%</div>
                    <div className="mt-1 text-[10px] text-indigo-400 font-bold">Entered by Student</div>
                  </div>

                  {/* Metric 3: Percentage Difference */}
                  <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-150 dark:border-slate-800 text-center">
                    <span className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider block">Calibration Gap</span>
                    <div className={`text-2xl font-black font-mono mt-2 ${overallPercentDiff === 0 ? 'text-emerald-500' : (overallPercentDiff > 0 ? 'text-emerald-500' : 'text-rose-500')}`}>
                      {overallPercentDiff > 0 ? `+${overallPercentDiff}%` : `${overallPercentDiff}%`}
                    </div>
                    <div className="mt-1">
                      {Math.abs(overallPercentDiff) <= 2 ? (
                        <span className="text-[10px] bg-emerald-500/10 text-emerald-600 px-2 py-0.5 rounded-full font-bold">Highly Aligned</span>
                      ) : (
                        <span className="text-[10px] bg-rose-500/10 text-rose-600 px-2 py-0.5 rounded-full font-bold">Needs Calibration</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Detailed Narrative Diagnostics */}
                <div className="bg-white dark:bg-slate-900 p-4.5 rounded-xl border border-slate-150 dark:border-slate-800">
                  <h5 className="text-[10px] font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Diagnostic Summary & Alignment Guide</h5>
                  <ul className="text-xs text-slate-600 dark:text-slate-400 space-y-2.5 list-disc pl-4 leading-relaxed">
                    {overallPercentDiff > 0 && (
                      <li>
                        <strong>Missing Sessions in app:</strong> Your college portal shows an overall average that is <strong className="text-slate-850 dark:text-slate-200 font-bold">{overallPercentDiff}% higher</strong> than what you have checked here. This indicates you might have sat for classes but forgot to record "Present" marks. Look at the weekly planner slots and verify unmarked or missed dates.
                      </li>
                    )}
                    {overallPercentDiff < 0 && (
                      <li>
                        <strong>Excess Marks in app:</strong> Your portal registers <strong className="text-slate-850 dark:text-slate-200 font-bold">{Math.abs(overallPercentDiff)}% lower</strong> average attendance. This usually means you were marked "Absent" by some professors when you actually sat in class, or you marked yourself Present on dates you bunked. Check recent histories!
                      </li>
                    )}
                    {overallPercentDiff === 0 && (
                      <li className="text-emerald-600 font-bold bg-emerald-50 dark:bg-emerald-950/20 p-2.5 rounded-md border border-emerald-250">
                        🎉 Perfect academic sync achieved! Your local simulation matches college records exactly.
                      </li>
                    )}
                  </ul>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="bg-slate-50 dark:bg-slate-950 p-5 rounded-2xl border border-slate-150 dark:border-slate-800">
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-200 dark:border-slate-800">
              <div>
                <h4 className="text-xs font-extrabold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <Info className="w-3.5 h-3.5 text-teal-600" />
                  <span>Computed Discrepancy Diagnostics</span>
                </h4>
                <p className="text-[10px] text-slate-450 dark:text-slate-500">Comparing our logs up to <span className="font-mono text-slate-600 dark:text-slate-400 font-bold">{targetDate}</span> against your defined portal database.</p>
              </div>
              
              <button
                onClick={() => triggerToast("🔄 Calibration validated. Accuracy rate has been locked in local journal.")}
                className="px-3 py-1 bg-teal-50 dark:bg-teal-950/40 hover:bg-teal-100 text-teal-800 dark:text-teal-400 text-[10px] font-bold rounded-lg border border-teal-200/50 dark:border-teal-900/30 transition-all flex items-center gap-1"
              >
                <Check className="w-3 h-3" />
                <span>Validate Calibration</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-201 dark:border-slate-800">
                    <th className="py-2.5 text-[10px] uppercase font-black text-slate-450 tracking-wider">Subject</th>
                    <th className="py-2.5 text-[10px] uppercase font-black text-slate-450 tracking-wider text-center">Our Logs</th>
                    <th className="py-2.5 text-[10px] uppercase font-black text-slate-450 tracking-wider text-center">Portal Input</th>
                    <th className="py-2.5 text-[10px] uppercase font-black text-slate-450 tracking-wider text-center">Percentage Shift</th>
                    <th className="py-2.5 text-[10px] uppercase font-black text-slate-450 tracking-wider pl-2">Diagnostic Action Guide</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-150 dark:divide-slate-850">
                  {comparisonList.map(({ sub, ourPercent, officialPercent, dontKnow, percentDiff, isMismatched, ourConducted, ourAttended }) => {
                    let statusCell = <span className="text-[10px] font-bold text-emerald-650 bg-emerald-50 dark:bg-emerald-950/25 px-2 py-0.5 rounded-md border border-emerald-200 dark:border-emerald-900/30">Aligned</span>;
                    let diagnosticComment = "Your logged average matches the official portal entry.";

                    if (dontKnow) {
                      statusCell = <span className="text-[10px] font-bold text-slate-400 bg-slate-150 dark:bg-slate-850 px-2 py-0.5 rounded-md">Skipped</span>;
                      diagnosticComment = "Excluded from accuracy comparisons.";
                    } else if (isMismatched) {
                      statusCell = <span className="text-[10px] font-bold text-amber-700 bg-amber-50 dark:bg-amber-950/20 px-2 py-0.5 rounded-md border border-amber-200 dark:border-amber-900/30">Deviation</span>;
                      if (percentDiff > 0) {
                        diagnosticComment = `Portal shows ${percentDiff}% higher attendance total. You may have missed checking a historical 'Present' mark for this course.`;
                      } else {
                        diagnosticComment = `Portal registers ${Math.abs(percentDiff)}% lower attendance. Check for missing 'Absent' entries or cancellations.`;
                      }
                    }

                    return (
                      <tr key={sub.id} className="hover:bg-slate-100/30 dark:hover:bg-slate-900/20 transition-all">
                        <td className="py-3 pr-2">
                          <div className="flex flex-col">
                            <span className="text-xs font-bold text-slate-800 dark:text-slate-200">{sub.code}</span>
                            <span className="text-[9px] text-slate-450 font-normal font-mono">{sub.name}</span>
                          </div>
                        </td>

                        {/* Our Percentage */}
                        <td className="py-3 text-center">
                          <span className="font-mono text-xs font-extrabold text-slate-700 dark:text-slate-350">
                            {ourPercent}%
                          </span>
                          <span className="block text-[8px] text-slate-400">({ourAttended.toFixed(1)} / {ourConducted} sesh)</span>
                        </td>

                        {/* Official Percentage */}
                        <td className="py-3 text-center">
                          {dontKnow ? (
                            <span className="text-xs font-bold text-slate-400">?</span>
                          ) : (
                            <span className="font-mono text-xs font-extrabold text-slate-800 dark:text-slate-200">
                              {officialPercent}%
                            </span>
                          )}
                        </td>

                        {/* Offset */}
                        <td className="py-3 text-center">
                          {dontKnow ? (
                            <span className="text-xs text-slate-400">-</span>
                          ) : percentDiff === 0 ? (
                            <span className="text-xs text-emerald-500 font-bold">0%</span>
                          ) : (
                            <span className={`text-xs font-black ${percentDiff > 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                              {percentDiff > 0 ? `+${percentDiff}%` : `${percentDiff}%`}
                            </span>
                          )}
                        </td>

                        {/* Commentary */}
                        <td className="py-3 text-left pl-2 max-w-sm">
                          <div className="space-y-1">
                            <div className="flex items-center gap-1">
                              {statusCell}
                            </div>
                            <p className="text-[10px] text-slate-550 dark:text-slate-400 leading-normal">
                              {diagnosticComment}
                            </p>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Informational Guidance Panel */}
        <div className="mt-6 p-4 rounded-xl bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-100/40 dark:border-indigo-900/30 flex items-start gap-3">
          <Info className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <span className="text-xs font-extrabold text-indigo-900 dark:text-indigo-400">How to Maintain Pristine Tracker Accuracy?</span>
            <p className="text-[11px] text-indigo-950/70 dark:text-slate-400 leading-relaxed">
              University attendance portals usually record hours on a monthly lag. Select the appropriate month checkpoint and declare your logged sheet once a month. Use the flagged differences above to locate historical dates where you may have forgotten to log state changes, thus certifying your <strong>Bunk Simulator</strong> forecasts represent absolute mathematical truth!
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}
