import React, { useState, useMemo } from 'react';
import { House, HouseFilter, User, HouseType } from '../types';
import { POPULAR_AMENITIES } from '../data/initialData';
import { 
  Search, 
  SlidersHorizontal, 
  MapPin, 
  BedDouble, 
  Bath, 
  Maximize2, 
  Home, 
  IndianRupee, 
  CheckCircle2, 
  Clock, 
  X, 
  Sparkles,
  ArrowUpDown,
  Filter
} from 'lucide-react';

interface HouseSearchAndListProps {
  houses: House[];
  currentUser: User | null;
  onSelectHouse: (house: House) => void;
  onApplyHouse: (house: House) => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
}

export const HouseSearchAndList: React.FC<HouseSearchAndListProps> = ({
  houses,
  currentUser,
  onSelectHouse,
  onApplyHouse,
  onOpenAuth,
}) => {
  const [filter, setFilter] = useState<HouseFilter>({
    keyword: '',
    city: 'ALL',
    houseType: 'ALL',
    bedrooms: 'all',
    minRent: 0,
    maxRent: 100000,
    furnishing: 'ALL',
    onlyAvailable: false,
    amenities: [],
    sortBy: 'recommended',
  });

  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // Available cities from current house inventory
  const cities = useMemo(() => {
    const set = new Set(houses.map((h) => h.city));
    return ['ALL', ...Array.from(set)];
  }, [houses]);

  // Handle amenity toggle
  const toggleAmenity = (amenity: string) => {
    setFilter((prev) => {
      const exists = prev.amenities.includes(amenity);
      return {
        ...prev,
        amenities: exists
          ? prev.amenities.filter((a) => a !== amenity)
          : [...prev.amenities, amenity],
      };
    });
  };

  // Reset all filters
  const resetFilters = () => {
    setFilter({
      keyword: '',
      city: 'ALL',
      houseType: 'ALL',
      bedrooms: 'all',
      minRent: 0,
      maxRent: 100000,
      furnishing: 'ALL',
      onlyAvailable: false,
      amenities: [],
      sortBy: 'recommended',
    });
  };

  // Filtered & sorted houses
  const filteredHouses = useMemo(() => {
    let result = [...houses];

    if (filter.onlyAvailable) {
      result = result.filter((h) => h.isAvailable);
    }

    if (filter.keyword.trim()) {
      const q = filter.keyword.toLowerCase().trim();
      result = result.filter(
        (h) =>
          h.title.toLowerCase().includes(q) ||
          h.city.toLowerCase().includes(q) ||
          h.address.toLowerCase().includes(q) ||
          h.description.toLowerCase().includes(q)
      );
    }

    if (filter.city !== 'ALL') {
      result = result.filter((h) => h.city.toLowerCase() === filter.city.toLowerCase());
    }

    if (filter.houseType !== 'ALL') {
      result = result.filter((h) => h.houseType === filter.houseType);
    }

    if (filter.bedrooms !== 'all') {
      if (filter.bedrooms === '4+') {
        result = result.filter((h) => h.bedrooms >= 4);
      } else {
        const beds = parseInt(filter.bedrooms, 10);
        result = result.filter((h) => h.bedrooms === beds);
      }
    }

    if (filter.furnishing !== 'ALL') {
      result = result.filter((h) => h.furnishing === filter.furnishing);
    }

    if (filter.minRent > 0) {
      result = result.filter((h) => h.rent >= filter.minRent);
    }

    if (filter.maxRent < 100000) {
      result = result.filter((h) => h.rent <= filter.maxRent);
    }

    if (filter.amenities.length > 0) {
      result = result.filter((h) =>
        filter.amenities.every((a) => h.amenities.includes(a))
      );
    }

    // Sort
    switch (filter.sortBy) {
      case 'rent_asc':
        result.sort((a, b) => a.rent - b.rent);
        break;
      case 'rent_desc':
        result.sort((a, b) => b.rent - a.rent);
        break;
      case 'newest':
        result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        break;
      case 'recommended':
      default:
        result.sort((a, b) => {
          if (a.isAvailable === b.isAvailable) {
            return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
          }
          return a.isAvailable ? -1 : 1;
        });
        break;
    }

    return result;
  }, [houses, filter]);

  return (
    <div className="space-y-6">
      
      {/* Top Search & Filter Bar */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-xs space-y-4">
        
        {/* Main Search Input & Quick Controls */}
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by location, neighborhood, apartment name, or keyword..."
              value={filter.keyword}
              onChange={(e) => setFilter({ ...filter, keyword: e.target.value })}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-emerald-500 transition-all"
            />
            {filter.keyword && (
              <button
                onClick={() => setFilter({ ...filter, keyword: '' })}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            {/* Sort Dropdown */}
            <div className="relative flex-1 sm:flex-initial">
              <select
                value={filter.sortBy}
                onChange={(e) => setFilter({ ...filter, sortBy: e.target.value as any })}
                className="w-full appearance-none bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-semibold px-3 py-2.5 rounded-xl pr-8 focus:outline-hidden focus:ring-2 focus:ring-emerald-500 cursor-pointer"
              >
                <option value="recommended">Sort: Recommended</option>
                <option value="rent_asc">Rent: Low to High</option>
                <option value="rent_desc">Rent: High to Low</option>
                <option value="newest">Newest Listed</option>
              </select>
              <ArrowUpDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            {/* Mobile Filter Toggle */}
            <button
              onClick={() => setShowMobileFilters(!showMobileFilters)}
              className="sm:hidden px-3.5 py-2.5 bg-slate-100 text-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1.5"
            >
              <Filter className="w-3.5 h-3.5" />
              <span>Filters</span>
            </button>
          </div>
        </div>

        {/* Desktop Filter Pills */}
        <div className={`space-y-3 ${showMobileFilters ? 'block' : 'hidden sm:block'}`}>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 pt-2 border-t border-slate-100">
            
            {/* City Filter */}
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">City / Region</label>
              <select
                value={filter.city}
                onChange={(e) => setFilter({ ...filter, city: e.target.value })}
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 font-medium text-slate-800 focus:ring-2 focus:ring-emerald-500"
              >
                {cities.map((c) => (
                  <option key={c} value={c}>
                    {c === 'ALL' ? 'All Cities' : c}
                  </option>
                ))}
              </select>
            </div>

            {/* House Type */}
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">House Type</label>
              <select
                value={filter.houseType}
                onChange={(e) => setFilter({ ...filter, houseType: e.target.value })}
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 font-medium text-slate-800 focus:ring-2 focus:ring-emerald-500"
              >
                <option value="ALL">All Types</option>
                <option value="APARTMENT">Apartment</option>
                <option value="VILLA">Villa</option>
                <option value="INDEPENDENT_HOUSE">Independent House</option>
                <option value="STUDIO">Studio</option>
              </select>
            </div>

            {/* Bedrooms */}
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">Bedrooms (BHK)</label>
              <select
                value={filter.bedrooms}
                onChange={(e) => setFilter({ ...filter, bedrooms: e.target.value })}
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 font-medium text-slate-800 focus:ring-2 focus:ring-emerald-500"
              >
                <option value="all">Any BHK</option>
                <option value="1">1 BHK</option>
                <option value="2">2 BHK</option>
                <option value="3">3 BHK</option>
                <option value="4+">4+ BHK</option>
              </select>
            </div>

            {/* Furnishing */}
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">Furnishing</label>
              <select
                value={filter.furnishing}
                onChange={(e) => setFilter({ ...filter, furnishing: e.target.value })}
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 font-medium text-slate-800 focus:ring-2 focus:ring-emerald-500"
              >
                <option value="ALL">Any Furnishing</option>
                <option value="FURNISHED">Fully Furnished</option>
                <option value="SEMI_FURNISHED">Semi-Furnished</option>
                <option value="UNFURNISHED">Unfurnished</option>
              </select>
            </div>

            {/* Max Rent Slider */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-[11px] font-semibold text-slate-500">Max Rent</label>
                <span className="text-[11px] font-bold text-emerald-700">₹{filter.maxRent.toLocaleString('en-IN')}</span>
              </div>
              <input
                type="range"
                min="10000"
                max="100000"
                step="5000"
                value={filter.maxRent}
                onChange={(e) => setFilter({ ...filter, maxRent: Number(e.target.value) })}
                className="w-full accent-emerald-600 h-1.5 bg-slate-200 rounded-lg cursor-pointer"
              />
            </div>
          </div>

          {/* Amenities Filter Chips */}
          <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-semibold text-slate-500 mr-1">Amenities:</span>
            {POPULAR_AMENITIES.slice(0, 7).map((amenity) => {
              const isSelected = filter.amenities.includes(amenity);
              return (
                <button
                  key={amenity}
                  onClick={() => toggleAmenity(amenity)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                    isSelected
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {amenity}
                </button>
              );
            })}

            {/* Available Only Toggle */}
            <div className="ml-auto flex items-center gap-3">
              <label className="flex items-center gap-1.5 cursor-pointer select-none text-xs font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={filter.onlyAvailable}
                  onChange={(e) => setFilter({ ...filter, onlyAvailable: e.target.checked })}
                  className="rounded text-emerald-600 focus:ring-emerald-500 w-3.5 h-3.5"
                />
                <span>Available Units Only</span>
              </label>

              {(filter.city !== 'ALL' ||
                filter.houseType !== 'ALL' ||
                filter.bedrooms !== 'all' ||
                filter.furnishing !== 'ALL' ||
                filter.maxRent < 100000 ||
                filter.amenities.length > 0 ||
                filter.onlyAvailable ||
                filter.keyword) && (
                <button
                  onClick={resetFilters}
                  className="text-xs text-rose-600 hover:text-rose-700 font-semibold underline"
                >
                  Reset
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between px-1">
        <p className="text-xs sm:text-sm font-semibold text-slate-600">
          Showing <span className="text-slate-900 font-bold">{filteredHouses.length}</span> rental properties
          {filter.city !== 'ALL' && <span> in <strong>{filter.city}</strong></span>}
        </p>
        <span className="text-[11px] text-slate-400 font-medium">Updated real-time from database</span>
      </div>

      {/* House Grid */}
      {filteredHouses.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 shadow-xs space-y-3">
          <Home className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="text-base font-bold text-slate-800">No properties match your filter criteria</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Try broadening your budget range, clearing specific amenities, or searching across all cities.
          </p>
          <button
            onClick={resetFilters}
            className="mt-2 px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-semibold hover:bg-emerald-700"
          >
            Clear All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredHouses.map((house) => (
            <div
              key={house.id}
              className="bg-white rounded-2xl overflow-hidden border border-slate-200/90 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col group"
            >
              {/* Image & Badges */}
              <div 
                onClick={() => onSelectHouse(house)}
                className="relative h-52 bg-slate-900 cursor-pointer overflow-hidden"
              >
                <img
                  src={house.imageUrl}
                  alt={house.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                
                {/* Availability status badge */}
                <div className="absolute top-3 left-3">
                  <span className={`px-2.5 py-1 rounded-lg text-[11px] font-bold tracking-wide shadow-xs ${
                    house.isAvailable
                      ? 'bg-emerald-600 text-white'
                      : 'bg-amber-600 text-white'
                  }`}>
                    {house.isAvailable ? 'AVAILABLE' : 'RENTED'}
                  </span>
                </div>

                {/* Property Type Badge */}
                <div className="absolute top-3 right-3">
                  <span className="px-2 py-0.5 rounded bg-slate-900/80 backdrop-blur text-white text-[10px] font-semibold uppercase tracking-wider">
                    {house.houseType.replace('_', ' ')}
                  </span>
                </div>

                {/* Price Bar Overlay */}
                <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-slate-950/80 to-transparent p-3 pt-6 flex items-end justify-between text-white">
                  <div>
                    <span className="text-xl font-extrabold tracking-tight">₹{house.rent.toLocaleString('en-IN')}</span>
                    <span className="text-xs text-slate-200 font-normal"> /month</span>
                  </div>
                  <span className="text-[11px] text-slate-300 font-medium">
                    Dep: ₹{house.securityDeposit ? house.securityDeposit.toLocaleString('en-IN') : 'N/A'}
                  </span>
                </div>
              </div>

              {/* Card Body */}
              <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                
                <div>
                  {/* Title & Location */}
                  <h3 
                    onClick={() => onSelectHouse(house)}
                    className="font-bold text-sm text-slate-900 group-hover:text-emerald-600 transition-colors line-clamp-1 cursor-pointer"
                  >
                    {house.title}
                  </h3>
                  
                  <div className="flex items-center gap-1 text-slate-500 text-xs mt-1">
                    <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span className="truncate">{house.address}, {house.city}</span>
                  </div>

                  {/* Key Specs Row */}
                  <div className="grid grid-cols-3 gap-2 py-3 my-2 border-y border-slate-100 text-slate-600 text-xs font-medium">
                    <div className="flex items-center gap-1.5">
                      <BedDouble className="w-3.5 h-3.5 text-slate-400" />
                      <span>{house.bedrooms} BHK</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Bath className="w-3.5 h-3.5 text-slate-400" />
                      <span>{house.bathrooms} Baths</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Maximize2 className="w-3.5 h-3.5 text-slate-400" />
                      <span>{house.squareFeet} sqft</span>
                    </div>
                  </div>

                  {/* Amenities Preview */}
                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    {house.amenities.slice(0, 3).map((amenity) => (
                      <span
                        key={amenity}
                        className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded text-[11px] font-medium"
                      >
                        {amenity}
                      </span>
                    ))}
                    {house.amenities.length > 3 && (
                      <span className="px-1.5 py-0.5 text-slate-400 text-[10px] font-semibold self-center">
                        +{house.amenities.length - 3} more
                      </span>
                    )}
                  </div>
                </div>

                {/* Card Action CTAs */}
                <div className="pt-2 flex items-center gap-2">
                  <button
                    onClick={() => onSelectHouse(house)}
                    className="flex-1 py-2 px-3 text-xs font-semibold text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200/80 rounded-xl transition-colors text-center"
                  >
                    View Details
                  </button>

                  {house.isAvailable ? (
                    <button
                      onClick={() => onApplyHouse(house)}
                      className="flex-1 py-2 px-3 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-xs transition-colors text-center"
                    >
                      Apply / Rent
                    </button>
                  ) : (
                    <button
                      disabled
                      className="flex-1 py-2 px-3 text-xs font-medium text-slate-400 bg-slate-100 rounded-xl cursor-not-allowed text-center"
                    >
                      Occupied
                    </button>
                  )}
                </div>

              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
