import React, { useState, useMemo } from 'react';
import { House, RecommendationPreferences, RecommendedHouse, User } from '../types';
import { StorageService } from '../services/storageService';
import { POPULAR_AMENITIES } from '../data/initialData';
import { 
  Sparkles, 
  Sliders, 
  MapPin, 
  BedDouble, 
  Bath, 
  Maximize2, 
  CheckCircle, 
  ShieldCheck, 
  Info,
  ArrowRight,
  TrendingUp,
  Cpu
} from 'lucide-react';

interface SmartRecommendationViewProps {
  currentUser: User | null;
  onSelectHouse: (house: House) => void;
  onApplyHouse: (house: House) => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
}

export const SmartRecommendationView: React.FC<SmartRecommendationViewProps> = ({
  currentUser,
  onSelectHouse,
  onApplyHouse,
  onOpenAuth,
}) => {
  const [preferences, setPreferences] = useState<RecommendationPreferences>({
    maxBudget: 35000,
    preferredLocation: 'Bengaluru',
    preferredBedrooms: 2,
    preferredType: 'APARTMENT',
    requiredAmenities: ['WiFi', 'Parking', 'Gym', 'Security 24x7'],
  });

  const [showAlgorithmInfo, setShowAlgorithmInfo] = useState(false);

  // Compute recommendations
  const recommendations: RecommendedHouse[] = useMemo(() => {
    return StorageService.getRecommendations(preferences);
  }, [preferences]);

  const toggleAmenity = (amenity: string) => {
    setPreferences((prev) => {
      const exists = prev.requiredAmenities.includes(amenity);
      return {
        ...prev,
        requiredAmenities: exists
          ? prev.requiredAmenities.filter((a) => a !== amenity)
          : [...prev.requiredAmenities, amenity],
      };
    });
  };

  return (
    <div className="space-y-6">
      
      {/* Top Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden border border-indigo-900/40">
        <div className="relative z-10 max-w-2xl space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-xs font-semibold">
            <Cpu className="w-3.5 h-3.5 text-indigo-400" />
            <span>Algorithmic Multi-Criteria Recommendation Engine</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Find Your Ideal Rental Match
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Our recommendation engine dynamically scores available houses against your rent budget, bedroom requirements, preferred location, and essential amenities.
          </p>
          <div className="pt-1 flex items-center gap-3">
            <button
              onClick={() => setShowAlgorithmInfo(!showAlgorithmInfo)}
              className="text-xs font-semibold text-indigo-300 hover:text-white flex items-center gap-1 underline underline-offset-4"
            >
              <Info className="w-3.5 h-3.5" />
              <span>{showAlgorithmInfo ? 'Hide Scoring Logic' : 'View Scoring Weights (For Viva/Interview)'}</span>
            </button>
          </div>
        </div>

        <div className="absolute right-0 top-0 bottom-0 w-1/3 opacity-15 pointer-events-none flex items-center justify-center">
          <Sparkles className="w-64 h-64 text-indigo-400" />
        </div>
      </div>

      {/* Algorithm Explainer Box (Interview Ready) */}
      {showAlgorithmInfo && (
        <div className="bg-white rounded-2xl p-5 border border-indigo-100 shadow-sm animate-in fade-in space-y-3">
          <div className="flex items-center gap-2 text-indigo-900 font-bold text-sm">
            <TrendingUp className="w-4 h-4 text-indigo-600" />
            <span>Recommendation Algorithm Mathematical Weights</span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            The candidate properties are filtered to active vacancies (<code>is_available = TRUE</code>) and evaluated across 5 weighted vectors normalized to a 100-point index:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 pt-1 text-xs">
            <div className="p-3 bg-indigo-50/50 rounded-xl border border-indigo-100">
              <span className="font-extrabold text-indigo-700 text-sm">35%</span>
              <p className="font-bold text-slate-800 mt-1">Budget Fitness</p>
              <p className="text-[11px] text-slate-500">Rewards listings comfortably under or exactly at target budget.</p>
            </div>
            <div className="p-3 bg-emerald-50/50 rounded-xl border border-emerald-100">
              <span className="font-extrabold text-emerald-700 text-sm">25%</span>
              <p className="font-bold text-slate-800 mt-1">BHK Match</p>
              <p className="text-[11px] text-slate-500">Exact bedroom match scores 25 pts, ±1 BHK scores 12 pts.</p>
            </div>
            <div className="p-3 bg-amber-50/50 rounded-xl border border-amber-100">
              <span className="font-extrabold text-amber-700 text-sm">20%</span>
              <p className="font-bold text-slate-800 mt-1">Location Match</p>
              <p className="text-[11px] text-slate-500">Full match when address or city contains target locality.</p>
            </div>
            <div className="p-3 bg-rose-50/50 rounded-xl border border-rose-100">
              <span className="font-extrabold text-rose-700 text-sm">10%</span>
              <p className="font-bold text-slate-800 mt-1">House Type</p>
              <p className="text-[11px] text-slate-500">Apartment, Villa, Independent, or Studio preference.</p>
            </div>
            <div className="p-3 bg-sky-50/50 rounded-xl border border-sky-100">
              <span className="font-extrabold text-sky-700 text-sm">10%</span>
              <p className="font-bold text-slate-800 mt-1">Amenities Overlap</p>
              <p className="text-[11px] text-slate-500">Calculates Jaccard/set overlap against must-have list.</p>
            </div>
          </div>
        </div>
      )}

      {/* Preferences Interactive Configurator */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-emerald-600" />
            <h3 className="text-sm font-bold text-slate-900">Your Rental Preferences</h3>
          </div>
          <span className="text-xs text-slate-500">Recommendations update instantly</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Budget Slider */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label className="font-semibold text-slate-600">Max Monthly Budget</label>
              <span className="font-extrabold text-emerald-700">₹{preferences.maxBudget.toLocaleString('en-IN')}</span>
            </div>
            <input
              type="range"
              min="15000"
              max="90000"
              step="2500"
              value={preferences.maxBudget}
              onChange={(e) => setPreferences({ ...preferences, maxBudget: Number(e.target.value) })}
              className="w-full accent-emerald-600 h-2 bg-slate-100 rounded-lg cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-400">
              <span>₹15,000</span>
              <span>₹90,000+</span>
            </div>
          </div>

          {/* Preferred Location */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-600">Target City</label>
            <select
              value={preferences.preferredLocation}
              onChange={(e) => setPreferences({ ...preferences, preferredLocation: e.target.value })}
              className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 font-medium text-slate-800 focus:ring-2 focus:ring-emerald-500"
            >
              <option value="ALL">Any City</option>
              <option value="Bengaluru">Bengaluru</option>
              <option value="Mumbai">Mumbai</option>
              <option value="Pune">Pune</option>
              <option value="Gurugram">Gurugram</option>
            </select>
          </div>

          {/* Preferred Bedrooms */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-600">Bedrooms (BHK)</label>
            <select
              value={preferences.preferredBedrooms}
              onChange={(e) => setPreferences({ ...preferences, preferredBedrooms: Number(e.target.value) })}
              className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 font-medium text-slate-800 focus:ring-2 focus:ring-emerald-500"
            >
              <option value={1}>1 BHK</option>
              <option value={2}>2 BHK</option>
              <option value={3}>3 BHK</option>
              <option value={4}>4+ BHK</option>
            </select>
          </div>

          {/* Preferred House Type */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-600">Property Type</label>
            <select
              value={preferences.preferredType}
              onChange={(e) => setPreferences({ ...preferences, preferredType: e.target.value as any })}
              className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 font-medium text-slate-800 focus:ring-2 focus:ring-emerald-500"
            >
              <option value="ANY">Any Type</option>
              <option value="APARTMENT">Apartment</option>
              <option value="VILLA">Villa</option>
              <option value="INDEPENDENT_HOUSE">Independent House</option>
              <option value="STUDIO">Studio</option>
            </select>
          </div>
        </div>

        {/* Required Amenities Chips */}
        <div className="pt-2 border-t border-slate-100">
          <label className="block text-xs font-semibold text-slate-600 mb-1.5">Must-Have Amenities</label>
          <div className="flex flex-wrap gap-1.5">
            {POPULAR_AMENITIES.map((amenity) => {
              const active = preferences.requiredAmenities.includes(amenity);
              return (
                <button
                  key={amenity}
                  onClick={() => toggleAmenity(amenity)}
                  className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                    active
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {amenity}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recommended Output List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-amber-500" />
            <span>Top Recommended Properties ({recommendations.length})</span>
          </h2>
          <span className="text-xs text-slate-500">Sorted by algorithmic suitability score</span>
        </div>

        <div className="space-y-4">
          {recommendations.map((house, idx) => (
            <div
              key={house.id}
              className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-xs hover:shadow-md transition-all flex flex-col md:flex-row gap-5"
            >
              {/* House Photo & Match Pill */}
              <div 
                onClick={() => onSelectHouse(house)}
                className="relative w-full md:w-64 h-48 rounded-xl overflow-hidden bg-slate-900 cursor-pointer shrink-0"
              >
                <img
                  src={house.imageUrl}
                  alt={house.title}
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                />
                
                {/* Score Pill */}
                <div className="absolute top-3 left-3 bg-slate-950/90 backdrop-blur px-3 py-1.5 rounded-xl text-white shadow-md flex items-center gap-1.5 border border-white/20">
                  <span className={`w-2.5 h-2.5 rounded-full ${
                    house.matchScore >= 80 ? 'bg-emerald-400' : house.matchScore >= 60 ? 'bg-amber-400' : 'bg-slate-400'
                  }`} />
                  <span className="text-xs font-black">{house.matchScore}% Match</span>
                </div>

                <div className="absolute bottom-2 right-2 bg-slate-900/80 px-2 py-0.5 rounded text-[10px] text-white font-semibold uppercase">
                  #{idx + 1} Best Fit
                </div>
              </div>

              {/* Details & Match Reasons */}
              <div className="flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 
                        onClick={() => onSelectHouse(house)}
                        className="font-bold text-base text-slate-900 hover:text-indigo-600 transition-colors cursor-pointer"
                      >
                        {house.title}
                      </h3>
                      <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3.5 h-3.5 text-indigo-600" />
                        <span>{house.address}, {house.city}</span>
                      </p>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="text-lg font-extrabold text-slate-900">
                        ₹{house.rent.toLocaleString('en-IN')}
                        <span className="text-xs font-normal text-slate-500">/mo</span>
                      </div>
                      <span className="text-[11px] text-slate-400 font-medium">
                        Dep: ₹{house.securityDeposit?.toLocaleString('en-IN') || 'N/A'}
                      </span>
                    </div>
                  </div>

                  {/* Specs */}
                  <div className="flex items-center gap-4 text-xs text-slate-600 font-medium my-2">
                    <span className="flex items-center gap-1">
                      <BedDouble className="w-3.5 h-3.5 text-slate-400" />
                      {house.bedrooms} BHK
                    </span>
                    <span className="flex items-center gap-1">
                      <Bath className="w-3.5 h-3.5 text-slate-400" />
                      {house.bathrooms} Baths
                    </span>
                    <span className="flex items-center gap-1">
                      <Maximize2 className="w-3.5 h-3.5 text-slate-400" />
                      {house.squareFeet} sqft
                    </span>
                    <span className="px-2 py-0.5 bg-slate-100 rounded text-[11px]">
                      {house.furnishing.replace('_', ' ')}
                    </span>
                  </div>

                  {/* Algorithmic Match Reasons Badges */}
                  <div className="space-y-1 pt-1">
                    <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                      Match Highlights:
                    </span>
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {house.matchReasons.map((reason, rIdx) => (
                        <span
                          key={rIdx}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-emerald-50 text-emerald-800 border border-emerald-200/80"
                        >
                          <CheckCircle className="w-3 h-3 text-emerald-600" />
                          <span>{reason}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* CTAs */}
                <div className="pt-2 border-t border-slate-100 flex items-center justify-end gap-3">
                  <button
                    onClick={() => onSelectHouse(house)}
                    className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
                  >
                    View Details
                  </button>
                  <button
                    onClick={() => onApplyHouse(house)}
                    className="px-5 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-xs shadow-indigo-600/20 flex items-center gap-1.5 transition-all"
                  >
                    <span>Request Rental</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
