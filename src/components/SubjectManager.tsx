import React, { useState } from 'react';
import { Subject } from '../types';
import { Plus, Edit2, Trash2, Check, X, Tag, ListPlus, Sliders, Info } from 'lucide-react';

const COLORS = ['indigo', 'teal', 'purple', 'amber', 'rose', 'sky'];

interface SubjectManagerProps {
  subjects: Subject[];
  onAddSubject: (code: string, name: string, color: string, targetPct: number) => void;
  onEditSubject: (subjectId: string, updated: Partial<Subject>) => void;
  onDeleteSubject: (subjectId: string) => void;
}

export default function SubjectManager({
  subjects,
  onAddSubject,
  onEditSubject,
  onDeleteSubject
}: SubjectManagerProps) {
  // Add values state
  const [newCode, setNewCode] = useState('');
  const [newName, setNewName] = useState('');
  const [newColor, setNewColor] = useState('teal');
  const [newTargetPct, setNewTargetPct] = useState(75);

  // Edit states values
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editCode, setEditCode] = useState('');
  const [editName, setEditName] = useState('');
  const [editColor, setEditColor] = useState('teal');
  const [editTargetPct, setEditTargetPct] = useState(75);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCode.trim() || !newName.trim()) return;
    onAddSubject(newCode.trim().toUpperCase(), newName.trim(), newColor, newTargetPct);
    
    // reset
    setNewCode('');
    setNewName('');
    setNewColor('teal');
    setNewTargetPct(75);
  };

  const startEditing = (sub: Subject) => {
    setEditingId(sub.id);
    setEditCode(sub.code);
    setEditName(sub.name);
    setEditColor(sub.color);
    setEditTargetPct(sub.targetPct);
  };

  const cancelEditing = () => {
    setEditingId(null);
  };

  const handleSaveEdit = (id: string) => {
    if (!editCode.trim() || !editName.trim()) return;
    onEditSubject(id, {
      code: editCode.toUpperCase(),
      name: editName,
      color: editColor,
      targetPct: editTargetPct
    });
    setEditingId(null);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="subject-manager-module">
      
      {/* List subjects layout - Left Column (7 cols) */}
      <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm p-6 space-y-4">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Active Tracked Subjects</h3>
          <p className="text-xs text-slate-500 dark:text-slate-450 mt-0.5">Edit or remove your college subjects. Removing a subject clears its calendar logs automatically.</p>
        </div>

        <div className="space-y-3">
          {subjects.map(sub => {
            const isEditing = editingId === sub.id;

            return (
              <div 
                key={sub.id}
                className="p-4 rounded-xl border border-slate-150 dark:border-slate-800/80 hover:border-slate-250 dark:hover:border-slate-750 transition-colors"
                id={`sub-item-${sub.id}`}
              >
                {isEditing ? (
                  /* Edit form inputs overlay */
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Subject Code</label>
                        <input
                          type="text"
                          value={editCode}
                          onChange={(e) => setEditCode(e.target.value)}
                          className="w-full bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 rounded-lg text-xs font-bold font-mono focus:outline-none"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Subject Title</label>
                        <input
                          type="text"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="w-full bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 rounded-lg text-xs font-bold focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-2">
                      {/* Color dots picker */}
                      <div>
                        <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Pill Color</label>
                        <div className="flex gap-1.5 mt-1.5">
                          {COLORS.map(c => (
                            <button
                              key={c}
                              type="button"
                              onClick={() => setEditColor(c)}
                              className={`w-5 h-5 rounded-full transition-all focus:outline-none border ${
                                editColor === c ? 'ring-2 ring-indigo-500 scale-110 border-white' : 'border-slate-200 dark:border-slate-700 opacity-60'
                              } ${
                                c === 'indigo' ? 'bg-indigo-550' :
                                c === 'teal' ? 'bg-teal-550' :
                                c === 'purple' ? 'bg-purple-550' :
                                c === 'amber' ? 'bg-amber-550' :
                                c === 'rose' ? 'bg-rose-550' : 'bg-sky-550'
                              }`}
                            />
                          ))}
                        </div>
                      </div>

                      {/* Target slider */}
                      <div>
                        <div className="flex justify-between items-center mb-1">
                          <label className="text-[10px] uppercase font-bold text-slate-400">Target Attendance</label>
                          <span className="text-xs font-bold font-mono text-indigo-600 dark:text-indigo-400">{editTargetPct}%</span>
                        </div>
                        <input
                          type="range"
                          min="50"
                          max="100"
                          step="5"
                          value={editTargetPct}
                          onChange={(e) => setEditTargetPct(parseInt(e.target.value))}
                          className="w-full h-1 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                      <button
                        onClick={cancelEditing}
                        className="px-2.5 py-1.5 text-xs text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 cursor-interactive"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => handleSaveEdit(sub.id)}
                        className="px-3 py-1.5 text-xs font-bold bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 flex items-center gap-1 cursor-interactive"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Save</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  /* Read only view with edits/trash buttons */
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      {/* Colored flag indicator */}
                      <span className={`w-3 h-10 rounded-full shrink-0 ${
                        sub.color === 'indigo' ? 'bg-indigo-500' :
                        sub.color === 'teal' ? 'bg-teal-500' :
                        sub.color === 'purple' ? 'bg-purple-500' :
                        sub.color === 'amber' ? 'bg-amber-500' :
                        sub.color === 'rose' ? 'bg-rose-500' : 'bg-sky-500'
                      }`} />

                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-black text-slate-400 dark:text-slate-500">
                            {sub.code}
                          </span>
                          <span className="text-xs font-bold bg-slate-50 dark:bg-slate-850 border border-slate-150 dark:border-slate-800 text-slate-500 dark:text-slate-400 px-1.5 py-0.5 rounded-md">
                            Min: {sub.targetPct}%
                          </span>
                        </div>
                        <h4 className="text-sm font-bold text-slate-800 dark:text-white mt-0.5">
                          {sub.name}
                        </h4>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => startEditing(sub)}
                        className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-interactive"
                        title="Edit details"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          if (window.confirm(`Are you sure you want to delete ${sub.name}? All marked attendance for this class will also be removed.`)) {
                            onDeleteSubject(sub.id);
                          }
                        }}
                        className="p-2 text-slate-404 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-interactive"
                        title="Delete Subject"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Add new subject layout - Right Column (5 cols) */}
      <div className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm p-6">
        <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-1.5 mb-1.5">
          <ListPlus className="w-4 h-4 text-indigo-600" />
          <span>Register New Subject</span>
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-450 mb-5">Expand your tracking list to register custom attendance constraints immediately.</p>

        <form onSubmit={handleCreate} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-650 dark:text-slate-400 block">Subject Code</label>
            <input
              type="text"
              required
              placeholder="e.g., PH-314, CS-409"
              value={newCode}
              onChange={(e) => setNewCode(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-850 border border-slate-200/80 dark:border-slate-750 px-3 py-2.5 rounded-xl text-xs font-bold font-mono text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-650 dark:text-slate-400 block">Class Name / Title</label>
            <input
              type="text"
              required
              placeholder="e.g., Statistical Physics, Cloud Computing"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-850 border border-slate-200/80 dark:border-slate-750 px-3 py-2.5 rounded-xl text-xs font-bold text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Color selector */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-650 dark:text-slate-400 block">Color Theme</label>
              <div className="flex flex-wrap gap-1.5 mt-1">
                {COLORS.map(c => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setNewColor(c)}
                    className={`w-6 h-6 rounded-full transition-all focus:outline-none border ${
                      newColor === c ? 'ring-2 ring-indigo-500 scale-110 border-white' : 'border-slate-200 dark:border-slate-700 opacity-60 hover:opacity-10 pointer-events-auto'
                    } ${
                      c === 'indigo' ? 'bg-indigo-500' :
                      c === 'teal' ? 'bg-teal-500' :
                      c === 'purple' ? 'bg-purple-500' :
                      c === 'amber' ? 'bg-amber-500' :
                      c === 'rose' ? 'bg-rose-500' : 'bg-sky-500'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Target Attendance percentage input */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="text-xs font-bold text-slate-650 dark:text-slate-400">Target %</label>
                <span className="text-xs font-bold font-mono text-indigo-650 dark:text-indigo-400">{newTargetPct}%</span>
              </div>
              <input
                type="range"
                min="50"
                max="100"
                step="5"
                value={newTargetPct}
                onChange={(e) => setNewTargetPct(parseInt(e.target.value))}
                className="w-full h-1 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full mt-2 py-3 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white font-bold text-xs rounded-xl shadow-md shadow-indigo-600/10 hover:shadow-indigo-600/20 active:scale-95 transition-all flex items-center justify-center gap-1.5 cursor-interactive"
          >
            <Plus className="w-4 h-4" />
            <span>Create Tracked Subject</span>
          </button>
        </form>

        <div className="mt-5 p-3.5 bg-slate-50 dark:bg-slate-850 rounded-xl border border-slate-150 dark:border-slate-800 text-[11px] text-slate-500 leading-normal flex items-start gap-1.5">
          <Info className="w-3.5 h-3.5 text-indigo-500 shrink-0 mt-0.5" />
          <span>New subjects will automatically register as default placeholders on any day of the timetable schedule.</span>
        </div>
      </div>

    </div>
  );
}
