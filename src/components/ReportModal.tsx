import React, { useState } from 'react';
import { X, Flag, CheckCircle2, ShieldAlert } from 'lucide-react';
import { Donor, ReportTicket } from '../types';

interface ReportModalProps {
  donor: Donor | null;
  onClose: () => void;
  onSubmitReport: (ticket: Omit<ReportTicket, 'id' | 'createdAt'>) => void;
}

export const ReportModal: React.FC<ReportModalProps> = ({
  donor,
  onClose,
  onSubmitReport,
}) => {
  if (!donor) return null;

  const [reason, setReason] = useState<ReportTicket['reason']>('wrong_number');
  const [description, setDescription] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmitReport({
      donorId: donor.id,
      donorName: donor.name,
      reason,
      description: description.trim(),
    });
    setSubmitted(true);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-stone-950/70 backdrop-blur-md flex items-center justify-center p-4">
      <div 
        className="relative bg-white/95 dark:bg-[#151C33]/95 backdrop-blur-md rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-stone-200/80 dark:border-stone-800 animate-in fade-in zoom-in-95 duration-200"
        role="dialog"
      >
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-stone-400 hover:text-stone-600 dark:hover:text-stone-300 p-2 rounded-full hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
          aria-label="Close report modal"
        >
          <X className="w-5 h-5" />
        </button>

        {submitted ? (
          <div className="text-center py-6 space-y-4">
            <div className="w-14 h-14 bg-teal-100 dark:bg-teal-950/80 text-[#1FA89A] rounded-2xl flex items-center justify-center mx-auto shadow-sm animate-float-gentle">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <h3 className="text-lg font-bold text-stone-900 dark:text-white">
              Report Submitted for Review
            </h3>

            <p className="text-xs text-stone-600 dark:text-stone-300 leading-relaxed">
              Thank you for keeping our Punjab blood community safe. Our administrative team will verify the contact credentials for <strong>{donor.name}</strong>.
            </p>

            <button
              onClick={onClose}
              className="w-full py-2.5 bg-gradient-to-r from-[#B3202F] to-[#FF6B6B] hover:opacity-95 text-white font-bold text-xs rounded-xl shadow-md transition-all cursor-pointer"
            >
              Close
            </button>
          </div>
        ) : (
          <div>
            <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400 text-xs font-bold uppercase tracking-wider mb-1">
              <Flag className="w-4 h-4" />
              <span>Community Safety Check</span>
            </div>

            <h3 className="text-xl font-bold text-stone-900 dark:text-white">
              Report Donor: {donor.name}
            </h3>

            <p className="text-xs text-stone-500 dark:text-stone-400 mt-1 mb-5">
              Help us maintain an accurate, high-trust registry of voluntary blood donors.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1.5">
                  Select Reason
                </label>
                <select
                  value={reason}
                  onChange={(e) => setReason(e.target.value as ReportTicket['reason'])}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-white"
                >
                  <option value="wrong_number">Incorrect or Disconnected Phone Number</option>
                  <option value="commercial_solicitation">Demanding Money or Commercial Solicitations</option>
                  <option value="unresponsive">Consistently Unresponsive</option>
                  <option value="ineligible">Donor Stated Medical Ineligibility</option>
                  <option value="other">Other Issue</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1">
                  Additional Details (Optional)
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Provide context (e.g. number went to an unrelated shop, donor relocated outside Punjab)..."
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>

              <div className="p-3 bg-rose-50 dark:bg-rose-950/40 rounded-xl text-[11px] text-rose-800 dark:text-rose-300 flex items-start gap-2 border border-rose-200 dark:border-rose-900/40">
                <ShieldAlert className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
                <span>
                  Selling blood or demanding payment is illegal in India under the Drugs and Cosmetics Act. Violators are immediately removed from the registry.
                </span>
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-semibold text-stone-600 dark:text-stone-400"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-gradient-to-r from-[#B3202F] to-[#FF6B6B] hover:opacity-95 text-white font-bold text-xs rounded-xl shadow-md shadow-rose-900/20 active:scale-[0.98] transition-all cursor-pointer"
                >
                  Submit Report
                </button>
              </div>
            </form>
          </div>
        )}

      </div>
    </div>
  );
};
