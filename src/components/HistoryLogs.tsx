import React, { useState } from 'react';
import { Subject, AttendanceRecord, SelfAttendanceStatus } from '../types';
import { Search, Eye, Filter, Calendar, Trash2, Tag, BookOpen, AlertCircle } from 'lucide-react';
import { getColorClasses } from './DailySessionsLog';

interface HistoryLogsProps {
  subjects: Subject[];
  records: AttendanceRecord[];
  onDeleteRecord: (recordId: string) => void;
  holidays?: string[];
}

export default function HistoryLogs({
  subjects,
  records,
  onDeleteRecord,
  holidays = []
}: HistoryLogsProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterSubject, setFilterSubject] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  // Sort logs by date descending and then slot descending
  const sortedRecords = [...records].sort((a, b) => {
    if (a.date !== b.date) {
      return b.date.localeCompare(a.date);
    }
    return b.slot - a.slot;
  });

  // Filter logs
  const filteredRecords = sortedRecords.filter(rec => {
    // Subject filter
    if (filterSubject !== 'all' && rec.subjectId !== filterSubject) {
      return false;
    }
    // Status filter
    if (filterStatus !== 'all' && rec.status !== filterStatus) {
      return false;
    }
    // Notes / date search
    if (searchTerm.trim() !== '') {
      const searchLower = searchTerm.toLowerCase();
      const subject = subjects.find(s => s.id === rec.subjectId);
      const matchSubjectCode = subject?.code.toLowerCase().includes(searchLower);
      const matchSubjectName = subject?.name.toLowerCase().includes(searchLower);
      const matchNotes = rec.notes?.toLowerCase().includes(searchLower);
      const matchDate = rec.date.includes(searchLower);

      if (!matchSubjectCode && !matchSubjectName && !matchNotes && !matchDate) {
        return false;
      }
    }
    return true;
  });

  const getStatusBadgeStyle = (status: SelfAttendanceStatus) => {
    switch (status) {
      case 'Present':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-900/60';
      case 'Absent':
        return 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/30 dark:text-rose-400 dark:border-rose-900/60';
      case 'Late':
        return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400 dark:border-amber-900/60';
      case 'No Class':
      default:
        return 'bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-850 dark:text-slate-400 dark:border-slate-800';
    }
  };

  const getFormattedDateHeading = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden" id="historical-audit-logs">
      {/* Search Header and filters toolbar */}
      <div className="p-6 bg-slate-50/50 dark:bg-slate-850/30 border-b border-slate-100 dark:border-slate-800 space-y-4">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Attendance Audit History</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">Review, filter, and purge historical log details across entire semesters.</p>
        </div>

        {/* Toolbar filter layout */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          {/* Keyword search filter */}
          <div className="sm:col-span-4 relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none">
              <Search className="h-4 w-4 text-slate-400" />
            </span>
            <input
              type="text"
              placeholder="Search subjects, notes, date..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-750 rounded-xl text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-teal-500 text-slate-800 dark:text-slate-200 placeholder-slate-400"
            />
          </div>

          {/* Subject filter */}
          <div className="sm:col-span-4 flex items-center gap-1">
            <span className="text-[10px] uppercase font-bold text-slate-400 hidden lg:inline whitespace-nowrap">Class:</span>
            <select
              value={filterSubject}
              onChange={(e) => setFilterSubject(e.target.value)}
              className="w-full p-2 py-2 bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-750 rounded-xl text-xs font-bold text-slate-750 dark:text-slate-250 cursor-pointer focus:outline-none focus:ring-1 focus:ring-teal-500"
            >
              <option value="all">All Subjects</option>
              {subjects.map(s => (
                <option key={s.id} value={s.id}>{s.code} — {s.name}</option>
              ))}
            </select>
          </div>

          {/* Status filter */}
          <div className="sm:col-span-4 flex items-center gap-1">
            <span className="text-[10px] uppercase font-bold text-slate-400 hidden lg:inline whitespace-nowrap">Status:</span>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full p-2 py-2 bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-750 rounded-xl text-xs font-bold text-slate-750 dark:text-slate-250 cursor-pointer focus:outline-none"
            >
              <option value="all">All Statuses</option>
              <option value="Present">Present Only</option>
              <option value="Absent">Absent Only</option>
              <option value="Late">Late Only</option>
              <option value="No Class">No Class Only</option>
            </select>
          </div>
        </div>
      </div>

      {/* Database log list */}
      <div className="max-h-[500px] overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
        {filteredRecords.length > 0 ? (
          filteredRecords.map((rec) => {
            const matchedSubject = subjects.find(s => s.id === rec.subjectId);
            const classes = matchedSubject ? getColorClasses(matchedSubject.color) : null;

            return (
              <div 
                key={rec.id} 
                className="p-4 hover:bg-slate-50/40 dark:hover:bg-slate-850/20 transition-all flex items-center justify-between gap-4"
                id={`history-row-${rec.id}`}
              >
                
                {/* Left side details */}
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-100/70 dark:bg-slate-850/60 flex flex-col items-center justify-center shrink-0 border border-slate-200/50 dark:border-slate-800">
                    <span className="text-[9px] font-black uppercase text-slate-400 dark:text-slate-500">Slot</span>
                    <span className="text-sm font-extrabold text-slate-700 dark:text-slate-350">{rec.slot}</span>
                  </div>

                  <div className="space-y-0.5">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="text-xs font-bold font-sans text-slate-800 dark:text-slate-200">
                        {getFormattedDateHeading(rec.date)}
                      </span>
                      {holidays.includes(rec.date) && (
                        <span className="text-[10px] font-bold bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400 px-1.5 py-0.5 rounded-md shrink-0 border border-amber-200/40 dark:border-amber-900/40" title="This date is marked as an academic holiday. Logging here does not impact Cumulative Rates.">
                          🏖️ Holiday (Muted)
                        </span>
                      )}
                      {rec.timestamp && (
                        <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500">
                          Log: {rec.timestamp}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold text-slate-550 dark:text-slate-405">
                        {matchedSubject ? matchedSubject.name : 'Unassigned / Free Period'}
                      </span>
                      {matchedSubject && (
                        <span className={`text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-md ${classes?.pill}`}>
                          {matchedSubject.code}
                        </span>
                      )}
                    </div>

                    {rec.notes && (
                      <p className="text-[11px] italic text-amber-600 dark:text-amber-400 font-medium">
                        Notes: "{rec.notes}"
                      </p>
                    )}
                  </div>
                </div>

                {/* Right side actions and status badge */}
                <div className="flex items-center gap-2.5 shrink-0">
                  <span className={`px-2.5 py-1 text-xs font-bold rounded-lg border uppercase tracking-wide text-center min-w-[75px] ${getStatusBadgeStyle(rec.status)}`}>
                    {rec.status}
                  </span>

                  <button
                    onClick={() => {
                      if (window.confirm('Delete this historical marked session record? This could affect percentages.')) {
                        onDeleteRecord(rec.id);
                      }
                    }}
                    className="p-1.5 text-slate-350 hover:text-rose-600 dark:hover:text-rose-450 hover:bg-rose-50 dark:hover:bg-slate-850 rounded-lg transition-colors cursor-interactive"
                    title="Purge record"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

              </div>
            );
          })
        ) : (
          <div className="p-12 text-center" id="empty-history-indicator">
            <AlertCircle className="w-8 h-8 text-slate-300 dark:text-slate-650 mx-auto mb-3" />
            <p className="text-sm font-bold text-slate-700 dark:text-slate-300">No records matched the filter criteria</p>
            <p className="text-xs text-slate-450 dark:text-slate-500 mt-1%">Try adjusting your search keyword or drop the Subject filter selection.</p>
          </div>
        )}
      </div>

    </div>
  );
}
