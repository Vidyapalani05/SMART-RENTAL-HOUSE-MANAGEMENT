import React, { useState } from 'react';
import { House, User } from '../types';
import { 
  X, 
  MapPin, 
  BedDouble, 
  Bath, 
  Maximize2, 
  Check, 
  Shield, 
  Phone, 
  Mail, 
  Calendar, 
  Home, 
  IndianRupee,
  Send,
  AlertCircle
} from 'lucide-react';

interface HouseDetailModalProps {
  house: House;
  currentUser: User | null;
  onClose: () => void;
  onOpenRentalRequest: (house: House) => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
  onEditHouse?: (house: House) => void;
}

export const HouseDetailModal: React.FC<HouseDetailModalProps> = ({
  house,
  currentUser,
  onClose,
  onOpenRentalRequest,
  onOpenAuth,
  onEditHouse,
}) => {
  const images = [house.imageUrl, ...(house.additionalImages || [])];
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const handleApplyClick = () => {
    if (!currentUser) {
      onOpenAuth('login');
      return;
    }
    if (currentUser.role === 'OWNER') {
      alert('You are currently signed in as an Owner. Please switch to or register a Tenant account to send rental requests.');
      return;
    }
    onOpenRentalRequest(house);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-900/60 backdrop-blur-xs overflow-y-auto animate-in fade-in">
      <div className="bg-white rounded-2xl max-w-3xl w-full shadow-2xl overflow-hidden border border-slate-200 my-8">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/80">
          <div className="flex items-center gap-2">
            <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold tracking-wide ${
              house.isAvailable 
                ? 'bg-emerald-100 text-emerald-800' 
                : 'bg-amber-100 text-amber-800'
            }`}>
              {house.isAvailable ? 'AVAILABLE NOW' : 'RENTED / OCCUPIED'}
            </span>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              {house.houseType.replace('_', ' ')}
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Gallery Section */}
        <div className="relative bg-slate-950">
          <img
            src={images[activeImageIndex]}
            alt={house.title}
            className="w-full h-72 sm:h-96 object-cover"
          />
          {images.length > 1 && (
            <div className="absolute bottom-3 left-4 right-4 flex items-center gap-2 overflow-x-auto pb-1">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImageIndex(idx)}
                  className={`w-14 h-14 rounded-lg overflow-hidden border-2 transition-all shrink-0 ${
                    activeImageIndex === idx ? 'border-emerald-500 scale-105 shadow-md' : 'border-white/50 opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt="Thumbnail" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Main Details Body */}
        <div className="p-6 space-y-6 max-h-[60vh] overflow-y-auto">
          
          {/* Title & Pricing */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-slate-900">{house.title}</h2>
              <div className="flex items-center gap-1.5 text-slate-500 text-xs mt-1">
                <MapPin className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{house.address}, {house.city}, {house.state}</span>
              </div>
            </div>

            <div className="bg-emerald-50/80 px-4 py-3 rounded-xl border border-emerald-100 sm:text-right shrink-0">
              <p className="text-xs text-slate-500 font-medium">Monthly Rent</p>
              <div className="flex items-baseline gap-1 text-2xl font-extrabold text-emerald-800">
                <span>₹{house.rent.toLocaleString('en-IN')}</span>
                <span className="text-xs font-normal text-slate-500">/month</span>
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Deposit: ₹{house.securityDeposit ? house.securityDeposit.toLocaleString('en-IN') : 'Negotiable'}
              </p>
            </div>
          </div>

          {/* Key Specifications Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 bg-slate-50 rounded-xl border border-slate-200/80">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-700">
                <BedDouble className="w-4 h-4 text-emerald-600" />
              </div>
              <div>
                <p className="text-[11px] text-slate-500 font-medium">Bedrooms</p>
                <p className="text-xs font-bold text-slate-900">{house.bedrooms} BHK</p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-700">
                <Bath className="w-4 h-4 text-emerald-600" />
              </div>
              <div>
                <p className="text-[11px] text-slate-500 font-medium">Bathrooms</p>
                <p className="text-xs font-bold text-slate-900">{house.bathrooms} Baths</p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-700">
                <Maximize2 className="w-4 h-4 text-emerald-600" />
              </div>
              <div>
                <p className="text-[11px] text-slate-500 font-medium">Carpet Area</p>
                <p className="text-xs font-bold text-slate-900">{house.squareFeet} sq.ft</p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-700">
                <Home className="w-4 h-4 text-emerald-600" />
              </div>
              <div>
                <p className="text-[11px] text-slate-500 font-medium">Furnishing</p>
                <p className="text-xs font-bold text-slate-900">{house.furnishing.replace('_', ' ')}</p>
              </div>
            </div>
          </div>

          {/* Description */}
          <div>
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">Property Description</h4>
            <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line bg-white p-3 rounded-lg border border-slate-100">
              {house.description}
            </p>
          </div>

          {/* Amenities Badges */}
          <div>
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2.5">Amenities & Facilities</h4>
            <div className="flex flex-wrap gap-2">
              {house.amenities.map((amenity) => (
                <span
                  key={amenity}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200/80"
                >
                  <Check className="w-3.5 h-3.5 text-emerald-600 font-bold" />
                  {amenity}
                </span>
              ))}
            </div>
          </div>

          {/* Owner Details Card */}
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-sm border border-emerald-200">
                {house.ownerName ? house.ownerName.charAt(0) : 'O'}
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <p className="text-xs font-bold text-slate-900">{house.ownerName || 'Verified Property Owner'}</p>
                  <Shield className="w-3.5 h-3.5 text-emerald-600" />
                </div>
                <p className="text-[11px] text-slate-500">Property Owner & Host</p>
              </div>
            </div>

            <div className="flex items-center gap-4 text-xs text-slate-600">
              {house.ownerPhone && (
                <div className="flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                  <span>{house.ownerPhone}</span>
                </div>
              )}
              {house.ownerEmail && (
                <div className="flex items-center gap-1">
                  <Mail className="w-3.5 h-3.5 text-slate-400" />
                  <span>{house.ownerEmail}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Modal Footer / Action CTA */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          <div className="text-xs text-slate-500">
            {house.isAvailable ? (
              <span className="text-emerald-700 font-medium">Ready for immediate move-in</span>
            ) : (
              <span className="text-amber-700 font-medium">Currently occupied - Inquire for upcoming vacancies</span>
            )}
          </div>

          <div className="flex items-center gap-3">
            {onEditHouse && (
              <button
                type="button"
                onClick={() => onEditHouse(house)}
                className="px-3.5 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors border border-slate-300 dark:border-slate-700"
              >
                Customize / Edit House
              </button>
            )}

            <button
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 hover:bg-slate-200/60 rounded-lg transition-colors"
            >
              Close
            </button>
            
            {house.isAvailable ? (
              <button
                onClick={handleApplyClick}
                className="px-5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-md shadow-emerald-600/20 flex items-center gap-2 transition-all active:scale-98"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Send Rental Request</span>
              </button>
            ) : (
              <button
                disabled
                className="px-4 py-2 text-xs font-medium text-slate-400 bg-slate-200 rounded-lg cursor-not-allowed"
              >
                House Currently Rented
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
