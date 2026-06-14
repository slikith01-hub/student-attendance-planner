import React, { useState } from 'react';
import { Subject, AttendanceRecord } from '../types';
import { Flame, Compass, Calculator, TrendingUp, AlertOctagon, HelpCircle, UserCheck } from 'lucide-react';

interface BunkSimulatorProps {
  subjects: Subject[];
  records: AttendanceRecord[];
  lateWeight: number;
}

export default function BunkSimulator({
  subjects,
  records,
  lateWeight
}: BunkSimulatorProps) {
  const [selectedSubId, setSelectedSubId] = useState<string>(subjects[0]?.id || '');
  const [futureAttend, setFutureAttend] = useState<number>(3);
  const [futureBunk, setFutureBunk] = useState<number>(1);

  const selectedSubject = subjects.find(s => s.id === selectedSubId) || subjects[0];

  const getSimulationResult = () => {
    if (!selectedSubject) return null;

    const subRecords = records.filter(r => r.subjectId === selectedSubject.id);
    let present = 0;
    let absent = 0;
    let late = 0;

    subRecords.forEach(r => {
      if (r.status === 'Present') present++;
      else if (r.status === 'Absent') absent++;
      else if (r.status === 'Late') late++;
    });

    const currentConducted = present + absent + late;
    const currentAttended = present + (late * lateWeight);

    // Simulated additions
    const simulatedConducted = currentConducted + futureAttend + futureBunk;
    const simulatedAttended = currentAttended + futureAttend; // future bunk adds 0 to attended

    const currentRate = currentConducted > 0 ? (currentAttended / currentConducted) * 100 : 100;
    const simulatedRate = simulatedConducted > 0 ? (simulatedAttended / simulatedConducted) * 100 : 100;
    const difference = simulatedRate - currentRate;

    return {
      currentConducted,
      currentAttended,
      currentRate,
      simulatedConducted,
      simulatedAttended,
      simulatedRate,
      difference
    };
  };

  const simResult = getSimulationResult();

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-105 dark:border-slate-800 shadow-sm overflow-hidden" id="bunk-calculator-simulator">
      
      {/* Banner */}
      <div className="p-6 bg-gradient-to-r from-amber-50 to-orange-50/50 dark:from-slate-850 dark:to-orange-950/10 border-b border-slate-150 dark:border-slate-800">
        <div className="flex items-center gap-1.5 text-xs font-bold text-amber-700 dark:text-amber-400 tracking-wider uppercase mb-1">
          <Compass className="w-3.5 h-3.5" />
          <span>Interactive Oracle / Sandbox</span>
        </div>
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">Attendance Forecast Simulator</h3>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Play out "What-If" scenarios before skipping classes! Predict how your upcoming plans will impact compliance levels.
        </p>
      </div>

      <div className="p-6">
        {selectedSubject ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Left Controls: Swaps, inputs */}
            <div className="lg:col-span-5 space-y-5">
              
              {/* Dropdown chooser */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-550 dark:text-slate-405">Select Subject to Predict</label>
                <select
                  value={selectedSubId}
                  onChange={(e) => {
                    setSelectedSubId(e.target.value);
                  }}
                  className="w-full bg-slate-50 dark:bg-slate-850 border border-slate-200/80 dark:border-slate-750 px-3.5 py-2.5 rounded-xl text-xs font-bold text-slate-800 dark:text-slate-200 focus:outline-none"
                >
                  {subjects.map(sh => (
                    <option key={sh.id} value={sh.id}>{sh.code} — {sh.name}</option>
                  ))}
                </select>
              </div>

              {/* Sliders for predicted attendance */}
              <div className="space-y-4 pt-3 border-t border-slate-100 dark:border-slate-800">
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="font-bold text-slate-650 dark:text-slate-400 flex items-center gap-1 text-emerald-650 dark:text-emerald-400">
                      Attend next classes
                    </span>
                    <span className="font-bold text-slate-800 dark:text-white font-mono">{futureAttend} session(s)</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="15"
                    value={futureAttend}
                    onChange={(e) => setFutureAttend(parseInt(e.target.value))}
                    className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500 dark:accent-emerald-400"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 dark:text-slate-500">
                    <span>0 classes</span>
                    <span>15 classes</span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="font-bold text-slate-650 dark:text-slate-400 flex items-center gap-1 text-rose-550 dark:text-rose-450">
                      Bunk (Skip) next classes
                    </span>
                    <span className="font-bold text-slate-800 dark:text-white font-mono">{futureBunk} session(s)</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="15"
                    value={futureBunk}
                    onChange={(e) => setFutureBunk(parseInt(e.target.value))}
                    className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-rose-500 dark:accent-rose-400"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 dark:text-slate-500">
                    <span>0 classes</span>
                    <span>15 classes</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Dashboard visualization */}
            {simResult && (
              <div className="lg:col-span-7 flex flex-col justify-between bg-slate-50/50 dark:bg-slate-850/40 p-5 rounded-2xl border border-slate-150 dark:border-slate-800">
                
                {/* Visual meter */}
                <div>
                  <h4 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3">Simulation Report</h4>
                  
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div className="bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 p-4 rounded-xl">
                      <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 block uppercase">Current Standing</span>
                      <span className="text-xl font-bold font-mono text-slate-800 dark:text-slate-150 block mt-0.5">
                        {simResult.currentRate.toFixed(1)}%
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono italic">
                        {simResult.currentAttended} / {simResult.currentConducted} classes
                      </span>
                    </div>

                    <div className="bg-white dark:bg-slate-900 border border-slate-155 dark:border-slate-800 p-4 rounded-xl shadow-xs">
                      <span className="text-[10px] font-bold text-indigo-400 dark:text-indigo-400 block uppercase">Predicted Standing</span>
                      <span className={`text-xl font-black font-mono block mt-0.5 ${
                        simResult.simulatedRate >= selectedSubject.targetPct
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-rose-500'
                      }`}>
                        {simResult.simulatedRate.toFixed(1)}%
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono italic">
                        {simResult.simulatedAttended} / {simResult.simulatedConducted} classes
                      </span>
                    </div>
                  </div>

                  {/* Trajectory message */}
                  <div className="flex items-center gap-2 mb-4">
                    <span className="text-xs font-semibold text-slate-500">Predicted Change trajectory:</span>
                    <span className={`text-xs font-black px-2 py-0.5 rounded-lg ${
                      simResult.difference > 0
                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30'
                        : simResult.difference < 0
                        ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/30'
                        : 'bg-slate-100 text-slate-600'
                    }`}>
                      {simResult.difference > 0 ? '+' : ''}
                      {simResult.difference.toFixed(1)}% {simResult.difference > 0 ? 'Increase' : simResult.difference < 0 ? 'Drop' : 'No Change'}
                    </span>
                  </div>
                </div>

                {/* Simulated Outcome warning or success cards */}
                <div className={`p-4 rounded-xl border flex items-start gap-3 ${
                  simResult.simulatedRate >= selectedSubject.targetPct
                    ? 'bg-emerald-500/5 text-emerald-800 border-emerald-200/50 dark:bg-emerald-950/10 dark:text-emerald-300 dark:border-emerald-900/40'
                    : 'bg-rose-500/5 text-rose-850 border-rose-200/50 dark:bg-rose-950/10 dark:text-rose-300 dark:border-rose-900/40'
                }`}>
                  <div className="mt-0.5 shrink-0">
                    {simResult.simulatedRate >= selectedSubject.targetPct ? (
                      <Calculator className="w-5 h-5 text-emerald-500" />
                    ) : (
                      <AlertOctagon className="w-5 h-5 text-rose-500" />
                    )}
                  </div>

                  <div className="text-xs space-y-1">
                    <h5 className="font-bold">
                      {simResult.simulatedRate >= selectedSubject.targetPct 
                        ? 'Permissible Routine Predicted'
                        : 'Regulated Restriction Warning'
                      }
                    </h5>
                    <p className="leading-relaxed">
                      {simResult.simulatedRate >= selectedSubject.targetPct
                        ? `This simulation remains above the necessary regulations of ${selectedSubject.targetPct}%. You will have a buffering margin of ${
                          (simResult.simulatedRate - selectedSubject.targetPct).toFixed(1)
                        }% over your limit.`
                        : `CRITICAL: If you sleep on or skip ${futureBunk} sessions while only attending ${futureAttend}, your rate drops to ${simResult.simulatedRate.toFixed(1)}%, failing the minimum ${selectedSubject.targetPct}% threshold. Bunking aborted!`
                      }
                    </p>
                  </div>
                </div>

              </div>
            )}

          </div>
        ) : (
          <p className="text-slate-500 text-center text-xs">Configure subjects to access forecasting calculations.</p>
        )}
      </div>

    </div>
  );
}
