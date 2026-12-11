import React, { useState } from 'react';
import { House, RentalRequest, User } from '../types';
import { StorageService } from '../services/storageService';
import { 
  CheckCircle2, 
  Clock, 
  XCircle, 
  FileText, 
  MapPin, 
  Calendar, 
  Building2, 
  Phone, 
  Mail, 
  ArrowRight,
  Eye,
  ShieldCheck,
  AlertCircle
} from 'lucide-react';

interface TenantDashboardProps {
  currentUser: User;
  onRefreshData: () => void;
  onSelectHouse: (house: House) => void;
  onExploreHouses: () => void;
}

export const TenantDashboard: React.FC<TenantDashboardProps> = ({
  currentUser,
  onRefreshData,
  onSelectHouse,
  onExploreHouses,
}) => {
  const requests = StorageService.getRequestsByTenant(currentUser.id);
  const houses = StorageService.getHouses();

  // Metrics
  const totalRequests = requests.length;
  const acceptedRequests = requests.filter((r) => r.status === 'ACCEPTED').length;
  const pendingRequests = requests.filter((r) => r.status === 'PENDING').length;
  const rejectedRequests = requests.filter((r) => r.status === 'REJECTED').length;

  const handleCancelRequest = (requestId: number) => {
    if (window.confirm('Are you sure you want to cancel this rental application?')) {
      StorageService.updateRequestStatus(requestId, 'CANCELLED', 'Cancelled by tenant.');
      onRefreshData();
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <p className="text-[11px] font-semibold text-slate-500">My Applications</p>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-2xl font-extrabold text-slate-900">{totalRequests}</span>
            <FileText className="w-5 h-5 text-slate-400" />
          </div>
          <span className="text-[10px] text-slate-400">Total submitted</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <p className="text-[11px] font-semibold text-slate-500">Approved Rentals</p>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-2xl font-extrabold text-emerald-600">{acceptedRequests}</span>
            <CheckCircle2 className="w-5 h-5 text-emerald-500" />
          </div>
          <span className="text-[10px] text-emerald-600 font-medium">Ready for lease agreement</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <p className="text-[11px] font-semibold text-slate-500">Under Review</p>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-2xl font-extrabold text-amber-600">{pendingRequests}</span>
            <Clock className="w-5 h-5 text-amber-500" />
          </div>
          <span className="text-[10px] text-amber-600 font-medium">Pending owner decision</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <p className="text-[11px] font-semibold text-slate-500">Declined / Closed</p>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-2xl font-extrabold text-slate-600">{rejectedRequests}</span>
            <XCircle className="w-5 h-5 text-slate-400" />
          </div>
          <span className="text-[10px] text-slate-400">Archived applications</span>
        </div>
      </div>

      {/* Main Applications Section */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-4 sm:p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-base font-bold text-slate-900">Rental Application Status Tracker</h3>
            <p className="text-xs text-slate-500">Monitor owner review, feedback remarks, and unlocked landlord contact details.</p>
          </div>

          <button
            onClick={onExploreHouses}
            className="px-3.5 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 rounded-lg flex items-center gap-1 border border-emerald-200"
          >
            <span>Explore More Homes</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {requests.length === 0 ? (
          <div className="text-center py-12 space-y-3">
            <Building2 className="w-12 h-12 text-slate-300 mx-auto" />
            <h4 className="text-sm font-bold text-slate-800">No active rental applications</h4>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Browse available listings in Bengaluru, Mumbai, Pune, or Gurugram and send a rental request with your proposed move-in date.
            </p>
            <button
              onClick={onExploreHouses}
              className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold hover:bg-emerald-700"
            >
              Browse Available Houses
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {requests.map((req) => {
              const matchedHouse = houses.find((h) => h.id === req.houseId);

              return (
                <div
                  key={req.id}
                  className="border border-slate-200 rounded-2xl p-4 sm:p-5 bg-white hover:border-slate-300 transition-all flex flex-col md:flex-row gap-4 justify-between"
                >
                  {/* Left Column: House summary & Application details */}
                  <div className="flex gap-4 flex-1">
                    <img
                      src={req.houseImageUrl || matchedHouse?.imageUrl || 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=300'}
                      alt={req.houseTitle}
                      className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl object-cover shrink-0 border border-slate-100"
                    />

                    <div className="space-y-1.5 flex-1">
                      <div className="flex items-center gap-2">
                        <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                          req.status === 'ACCEPTED'
                            ? 'bg-emerald-100 text-emerald-800'
                            : req.status === 'REJECTED'
                            ? 'bg-rose-100 text-rose-800'
                            : req.status === 'CANCELLED'
                            ? 'bg-slate-100 text-slate-600'
                            : 'bg-amber-100 text-amber-800'
                        }`}>
                          {req.status === 'ACCEPTED' && 'APPROVED & ACCEPTED'}
                          {req.status === 'PENDING' && 'PENDING OWNER REVIEW'}
                          {req.status === 'REJECTED' && 'APPLICATION DECLINED'}
                          {req.status === 'CANCELLED' && 'CANCELLED'}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          Applied on {new Date(req.createdAt).toLocaleDateString()}
                        </span>
                      </div>

                      <h4 className="font-bold text-sm text-slate-900 line-clamp-1">
                        {req.houseTitle}
                      </h4>

                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                        <span>{req.houseCity}</span>
                        <span>•</span>
                        <span className="font-semibold text-emerald-700">₹{req.houseRent?.toLocaleString('en-IN')}/mo</span>
                      </div>

                      <div className="flex items-center gap-3 text-xs text-slate-600 font-medium">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          Requested Move-In: <strong>{req.moveInDate}</strong>
                        </span>
                        <span>•</span>
                        <span>Duration: <strong>{req.durationMonths} Months</strong></span>
                      </div>

                      {/* Message from Tenant */}
                      <p className="text-xs text-slate-500 italic bg-slate-50 p-2 rounded-lg border border-slate-100">
                        "Your note: {req.message}"
                      </p>

                      {/* Owner Remarks if provided */}
                      {req.ownerRemarks && (
                        <div className="text-xs p-2.5 rounded-lg bg-indigo-50/50 border border-indigo-100 text-indigo-950">
                          <span className="font-bold text-indigo-900">Owner Feedback: </span>
                          <span>{req.ownerRemarks}</span>
                        </div>
                      )}

                      {/* Unlocked Owner Contact Details upon ACCEPTED */}
                      {req.status === 'ACCEPTED' && matchedHouse && (
                        <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-xs text-emerald-950 space-y-1 mt-2">
                          <div className="flex items-center gap-1.5 font-bold text-emerald-800">
                            <ShieldCheck className="w-4 h-4 text-emerald-600" />
                            <span>Application Approved! Landlord Contact Details Unlocked:</span>
                          </div>
                          <div className="flex flex-wrap items-center gap-4 text-xs pt-1">
                            <span>Owner: <strong>{matchedHouse.ownerName}</strong></span>
                            {matchedHouse.ownerPhone && (
                              <span className="flex items-center gap-1">
                                <Phone className="w-3.5 h-3.5 text-emerald-600" />
                                <strong>{matchedHouse.ownerPhone}</strong>
                              </span>
                            )}
                            {matchedHouse.ownerEmail && (
                              <span className="flex items-center gap-1">
                                <Mail className="w-3.5 h-3.5 text-emerald-600" />
                                <strong>{matchedHouse.ownerEmail}</strong>
                              </span>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right Column: Actions */}
                  <div className="flex md:flex-col justify-between items-end shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-slate-100 gap-2">
                    {matchedHouse && (
                      <button
                        onClick={() => onSelectHouse(matchedHouse)}
                        className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg flex items-center gap-1"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>View House</span>
                      </button>
                    )}

                    {req.status === 'PENDING' && (
                      <button
                        onClick={() => handleCancelRequest(req.id)}
                        className="px-3.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 text-xs font-semibold rounded-lg transition-colors"
                      >
                        Withdraw Request
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
