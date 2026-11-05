import React, { useState } from 'react';
import { Droplet, Info, Check, X, ShieldAlert } from 'lucide-react';
import { BloodGroup } from '../types';
import { 
  ALL_BLOOD_GROUPS, 
  COMPATIBLE_DONORS_FOR_RECIPIENT, 
  COMPATIBLE_RECIPIENTS_FOR_DONOR 
} from '../utils/bloodLogic';
import { getBloodGroupStyle } from '../utils/bloodBadgeColors';

export const CompatibilityChart: React.FC = () => {
  const [activeGroup, setActiveGroup] = useState<BloodGroup>('O+');

  const canDonateTo = COMPATIBLE_RECIPIENTS_FOR_DONOR[activeGroup];
  const canReceiveFrom = COMPATIBLE_DONORS_FOR_RECIPIENT[activeGroup];

  return (
    <section className="py-16 bg-stone-50 dark:bg-stone-950 border-b border-stone-200 dark:border-stone-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Title */}
        <div className="max-w-2xl mx-auto text-center space-y-3 mb-10">
          <p className="text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
            Medical Compatibility Guide
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-stone-900 dark:text-white tracking-tight">
            Blood Group Compatibility Chart
          </h2>
          <p className="text-sm text-stone-600 dark:text-stone-300">
            Red blood cell compatibility is determined by antigens (A, B) and Rh factor (+, -). Select your blood group to see safe transfusion pathways.
          </p>
        </div>

        {/* Interactive Group Selector */}
        <div className="backdrop-blur-xl bg-white/95 dark:bg-[#1B2340]/95 rounded-3xl p-6 sm:p-8 shadow-xl shadow-rose-950/5 border border-stone-200 dark:border-stone-800 mb-10 bdf-card-lift">
          <div className="text-center mb-6">
            <span className="text-xs font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400">
              Select a Blood Type to Inspect
            </span>
            <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 mt-3">
              {ALL_BLOOD_GROUPS.map((bg) => {
                const style = getBloodGroupStyle(bg);
                const isSelected = activeGroup === bg;
                return (
                  <button
                    key={bg}
                    onClick={() => setActiveGroup(bg)}
                    className={`px-4 py-2 rounded-xl text-sm font-black transition-all cursor-pointer ${
                      isSelected
                        ? `${style.badgeClass} scale-105 ring-2 ring-white/60 dark:ring-white/40 shadow-md`
                        : 'bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 hover:bg-stone-200 dark:hover:bg-stone-750'
                    }`}
                    aria-pressed={isSelected}
                  >
                    {bg}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Interactive Inspection Breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-stone-100 dark:border-stone-800">
            
            {/* Can Donate To */}
            <div className="p-5 rounded-xl bg-rose-50/60 dark:bg-rose-950/20 border border-rose-200/60 dark:border-rose-900/40">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 rounded-lg bg-rose-700 text-white flex items-center justify-center">
                  <Droplet className="w-4 h-4 fill-white" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-stone-900 dark:text-white">
                    {activeGroup} Donors Can Give To:
                  </h4>
                  <p className="text-xs text-stone-500 dark:text-stone-400">
                    Recipients who can safely receive {activeGroup} red blood cells
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 mt-4">
                {ALL_BLOOD_GROUPS.map((target) => {
                  const isMatch = canDonateTo.includes(target);
                  return (
                    <div
                      key={target}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 ${
                        isMatch
                          ? 'bg-emerald-600 text-white shadow-sm'
                          : 'bg-stone-200/60 dark:bg-stone-800/60 text-stone-400 dark:text-stone-600'
                      }`}
                    >
                      {isMatch ? <Check className="w-3.5 h-3.5" /> : <X className="w-3.5 h-3.5" />}
                      <span>{target}</span>
                    </div>
                  );
                })}
              </div>

              {activeGroup === 'O-' && (
                <p className="mt-3 text-xs text-rose-700 dark:text-rose-400 font-semibold flex items-center gap-1.5">
                  <Info className="w-4 h-4 shrink-0" />
                  <span>Universal Red Blood Cell Donor: Safe for almost all emergency transfusions.</span>
                </p>
              )}
            </div>

            {/* Can Receive From */}
            <div className="p-5 rounded-xl bg-stone-100/70 dark:bg-stone-800/40 border border-stone-200 dark:border-stone-700/60">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 rounded-lg bg-stone-800 dark:bg-stone-700 text-white flex items-center justify-center">
                  <Droplet className="w-4 h-4 text-rose-400" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-stone-900 dark:text-white">
                    {activeGroup} Patients Can Receive From:
                  </h4>
                  <p className="text-xs text-stone-500 dark:text-stone-400">
                    Donor blood types suitable for {activeGroup} patients
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 mt-4">
                {ALL_BLOOD_GROUPS.map((source) => {
                  const isMatch = canReceiveFrom.includes(source);
                  return (
                    <div
                      key={source}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 ${
                        isMatch
                          ? 'bg-emerald-600 text-white shadow-sm'
                          : 'bg-stone-200/60 dark:bg-stone-800/60 text-stone-400 dark:text-stone-600'
                      }`}
                    >
                      {isMatch ? <Check className="w-3.5 h-3.5" /> : <X className="w-3.5 h-3.5" />}
                      <span>{source}</span>
                    </div>
                  );
                })}
              </div>

              {activeGroup === 'AB+' && (
                <p className="mt-3 text-xs text-emerald-700 dark:text-emerald-400 font-semibold flex items-center gap-1.5">
                  <Info className="w-4 h-4 shrink-0" />
                  <span>Universal Recipient: Can receive red blood cells from any blood type.</span>
                </p>
              )}
            </div>

          </div>
        </div>

        {/* Full Comprehensive 8x8 Matrix Table */}
        <div className="bg-white dark:bg-stone-900 rounded-2xl p-6 sm:p-8 shadow-sm border border-stone-200 dark:border-stone-800 overflow-x-auto">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-stone-900 dark:text-white flex items-center gap-2">
              <span>Full Cross-Match Compatibility Matrix</span>
            </h3>
            <span className="text-xs text-stone-500 dark:text-stone-400">
              Rows = Donor Blood Group · Columns = Recipient
            </span>
          </div>

          <table className="w-full text-center text-xs border-collapse">
            <thead>
              <tr className="border-b border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800/60">
                <th className="py-2.5 px-3 text-left font-bold text-stone-700 dark:text-stone-300">
                  Donor \ Recipient
                </th>
                {ALL_BLOOD_GROUPS.map((recipient) => (
                  <th key={recipient} className="py-2.5 px-3 font-bold text-stone-900 dark:text-white">
                    {recipient}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ALL_BLOOD_GROUPS.map((donor) => {
                const isSelected = donor === activeGroup;
                return (
                  <tr 
                    key={donor} 
                    className={`border-b border-stone-100 dark:border-stone-800 transition-colors ${
                      isSelected ? 'bg-rose-50/50 dark:bg-rose-950/20 font-semibold' : 'hover:bg-stone-50/50 dark:hover:bg-stone-800/30'
                    }`}
                  >
                    <td className="py-2.5 px-3 text-left font-bold text-stone-900 dark:text-white flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-rose-600 inline-block" />
                      <span>{donor}</span>
                      {donor === 'O-' && (
                        <span className="text-[10px] text-rose-600 dark:text-rose-400 font-normal">
                          (Universal)
                        </span>
                      )}
                    </td>
                    {ALL_BLOOD_GROUPS.map((recipient) => {
                      const compatible = COMPATIBLE_RECIPIENTS_FOR_DONOR[donor].includes(recipient);
                      return (
                        <td key={recipient} className="py-2.5 px-3">
                          {compatible ? (
                            <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 font-bold">
                              ✓
                            </span>
                          ) : (
                            <span className="inline-flex items-center justify-center w-6 h-6 rounded-md text-stone-300 dark:text-stone-700">
                              –
                            </span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>

          {/* Table disclaimer */}
          <div className="mt-4 pt-3 border-t border-stone-100 dark:border-stone-800 flex items-start gap-2 text-xs text-stone-500 dark:text-stone-400">
            <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <p>
              Note: This table reflects standard red blood cell compatibility. In clinical practice, full serological cross-matching and testing for irregular antibodies (C, c, E, e, Kell, Duffy, Kidd) must be performed by certified hospital pathology teams prior to transfusion.
            </p>
          </div>
        </div>

      </div>
    </section>
  );
};
