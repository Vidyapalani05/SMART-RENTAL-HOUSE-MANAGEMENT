import React, { useState } from 'react';
import { House, User } from '../types';
import { StorageService } from '../services/storageService';
import { X, Calendar, Clock, MessageSquare, ShieldCheck, CheckCircle2 } from 'lucide-react';

interface RentalRequestModalProps {
  house: House;
  tenant: User;
  onClose: () => void;
  onRequestSubmitted: () => void;
}

export const RentalRequestModal: React.FC<RentalRequestModalProps> = ({
  house,
  tenant,
  onClose,
  onRequestSubmitted,
}) => {
  // Default move-in date 7 days from today
  const defaultDate = new Date();
  defaultDate.setDate(defaultDate.getDate() + 7);
  const minDateStr = defaultDate.toISOString().split('T')[0];

  const [moveInDate, setMoveInDate] = useState(minDateStr);
  const [durationMonths, setDurationMonths] = useState(11);
  const [message, setMessage] = useState(
    `Hello ${house.ownerName || 'Owner'}, I am interested in renting your property "${house.title}". I work in the nearby business hub and am looking for a peaceful long-term home.`
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) {
      setError('Please provide a short message to the owner.');
      return;
    }

    setLoading(true);
    setError(null);

    setTimeout(() => {
      const res = StorageService.createRentalRequest(
        {
          houseId: house.id,
          moveInDate,
          durationMonths: Number(durationMonths),
          message: message.trim(),
        },
        tenant
      );

      setLoading(false);

      if (res.success) {
        setSuccess(true);
        setTimeout(() => {
          onRequestSubmitted();
          onClose();
        }, 1500);
      } else {
        setError(res.message);
      }
    }, 400);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden border border-slate-200">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/70">
          <div>
            <h3 className="text-base font-bold text-slate-900">Send Rental Request</h3>
            <p className="text-xs text-slate-500">Apply to rent this property directly from the owner</p>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        {success ? (
          <div className="p-8 text-center space-y-3">
            <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto animate-bounce">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h4 className="text-lg font-bold text-slate-900">Request Sent Successfully!</h4>
            <p className="text-sm text-slate-600 max-w-sm mx-auto">
              Your rental application has been forwarded to <strong>{house.ownerName || 'the owner'}</strong>. You can track status updates in your Tenant Dashboard.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            
            {/* Property Summary Pill */}
            <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200/80">
              <img
                src={house.imageUrl}
                alt={house.title}
                className="w-14 h-14 rounded-lg object-cover flex-shrink-0"
              />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-slate-900 truncate">{house.title}</p>
                <p className="text-xs text-slate-500">{house.city}, {house.state}</p>
                <p className="text-xs font-semibold text-emerald-700 mt-0.5">
                  ₹{house.rent.toLocaleString('en-IN')}/month
                  <span className="text-slate-400 font-normal"> • {house.bedrooms} BHK</span>
                </p>
              </div>
            </div>

            {error && (
              <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                {error}
              </div>
            )}

            {/* Move-in Date & Lease Duration */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  Proposed Move-In Date
                </label>
                <input
                  type="date"
                  value={moveInDate}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={(e) => setMoveInDate(e.target.value)}
                  className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-emerald-500 bg-white"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  Lease Duration (Months)
                </label>
                <select
                  value={durationMonths}
                  onChange={(e) => setDurationMonths(Number(e.target.value))}
                  className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-emerald-500 bg-white"
                >
                  <option value={3}>3 Months</option>
                  <option value={6}>6 Months</option>
                  <option value={11}>11 Months (Standard)</option>
                  <option value={12}>12 Months (1 Year)</option>
                  <option value={24}>24 Months (2 Years)</option>
                </select>
              </div>
            </div>

            {/* Applicant Profile */}
            <div className="p-3 bg-emerald-50/50 rounded-xl border border-emerald-100 text-xs text-slate-600 flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-slate-800">Applying as: </span>
                <span>{tenant.name} ({tenant.phone}) • {tenant.email}</span>
                <p className="text-[11px] text-slate-500 mt-0.5">Your contact details will be shared with the owner upon request acceptance.</p>
              </div>
            </div>

            {/* Message to Owner */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5 text-slate-400" />
                Message to Property Owner
              </label>
              <textarea
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Describe your profession, family/roommates, move-in flexibility, etc."
                className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-emerald-500 resize-none"
                required
              />
            </div>

            {/* Form Actions */}
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-md shadow-emerald-600/20 transition-all disabled:opacity-50"
              >
                {loading ? 'Submitting Application...' : 'Send Request to Landlord'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
