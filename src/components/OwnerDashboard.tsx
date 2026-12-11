import React, { useState } from 'react';
import { House, RentalRequest, User, HouseType, FurnishingType } from '../types';
import { StorageService } from '../services/storageService';
import { POPULAR_AMENITIES } from '../data/initialData';
import { 
  Plus, 
  Edit3, 
  Trash2, 
  Check, 
  X, 
  Building, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  DollarSign, 
  Eye, 
  ToggleLeft, 
  ToggleRight, 
  MapPin, 
  BedDouble, 
  Bath, 
  Calendar, 
  MessageSquare, 
  Phone, 
  Mail,
  AlertTriangle
} from 'lucide-react';

interface OwnerDashboardProps {
  currentUser: User;
  onRefreshData: () => void;
  onSelectHouse: (house: House) => void;
}

export const OwnerDashboard: React.FC<OwnerDashboardProps> = ({
  currentUser,
  onRefreshData,
  onSelectHouse,
}) => {
  const [activeTab, setActiveTab] = useState<'properties' | 'requests'>('properties');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingHouse, setEditingHouse] = useState<House | null>(null);

  // Remarks state for accept/reject
  const [selectedRequest, setSelectedRequest] = useState<RentalRequest | null>(null);
  const [actionType, setActionType] = useState<'ACCEPTED' | 'REJECTED' | null>(null);
  const [ownerRemarks, setOwnerRemarks] = useState('');

  // Form state for Add/Edit
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    address: '',
    city: 'Bengaluru',
    state: 'Karnataka',
    rent: 25000,
    securityDeposit: 60000,
    bedrooms: 2,
    bathrooms: 2,
    squareFeet: 1100,
    houseType: 'APARTMENT' as HouseType,
    furnishing: 'SEMI_FURNISHED' as FurnishingType,
    amenities: ['WiFi', 'Parking', 'Security 24x7', 'Power Backup'],
    imageUrl: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800',
  });

  const houses = StorageService.getHousesByOwner(currentUser.id);
  const requests = StorageService.getRequestsByOwner(currentUser.id);

  // Metrics
  const totalHouses = houses.length;
  const availableHouses = houses.filter((h) => h.isAvailable).length;
  const rentedHouses = totalHouses - availableHouses;
  const pendingRequests = requests.filter((r) => r.status === 'PENDING').length;
  const monthlyRevenue = houses.reduce((acc, h) => acc + h.rent, 0);

  // Open add modal
  const handleOpenAddModal = () => {
    setEditingHouse(null);
    setFormData({
      title: '',
      description: '',
      address: '',
      city: 'Bengaluru',
      state: 'Karnataka',
      rent: 25000,
      securityDeposit: 60000,
      bedrooms: 2,
      bathrooms: 2,
      squareFeet: 1100,
      houseType: 'APARTMENT',
      furnishing: 'SEMI_FURNISHED',
      amenities: ['WiFi', 'Parking', 'Security 24x7', 'Power Backup'],
      imageUrl: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800',
    });
    setIsAddModalOpen(true);
  };

  // Open edit modal
  const handleOpenEditModal = (house: House) => {
    setEditingHouse(house);
    setFormData({
      title: house.title,
      description: house.description,
      address: house.address,
      city: house.city,
      state: house.state,
      rent: house.rent,
      securityDeposit: house.securityDeposit || 0,
      bedrooms: house.bedrooms,
      bathrooms: house.bathrooms,
      squareFeet: house.squareFeet,
      houseType: house.houseType,
      furnishing: house.furnishing,
      amenities: [...house.amenities],
      imageUrl: house.imageUrl,
    });
    setIsAddModalOpen(true);
  };

  // Toggle amenity in form
  const handleToggleAmenity = (amenity: string) => {
    setFormData((prev) => {
      const exists = prev.amenities.includes(amenity);
      return {
        ...prev,
        amenities: exists
          ? prev.amenities.filter((a) => a !== amenity)
          : [...prev.amenities, amenity],
      };
    });
  };

  // Submit Add or Edit
  const handleSubmitHouse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.address || !formData.rent) {
      alert('Please complete all required fields.');
      return;
    }

    if (editingHouse) {
      StorageService.updateHouse(editingHouse.id, {
        ...formData,
        rent: Number(formData.rent),
        securityDeposit: Number(formData.securityDeposit),
        bedrooms: Number(formData.bedrooms),
        bathrooms: Number(formData.bathrooms),
        squareFeet: Number(formData.squareFeet),
      });
    } else {
      StorageService.addHouse(
        {
          ...formData,
          rent: Number(formData.rent),
          securityDeposit: Number(formData.securityDeposit),
          bedrooms: Number(formData.bedrooms),
          bathrooms: Number(formData.bathrooms),
          squareFeet: Number(formData.squareFeet),
          isAvailable: true,
          ownerId: currentUser.id,
        },
        currentUser
      );
    }

    setIsAddModalOpen(false);
    onRefreshData();
  };

  // Delete house
  const handleDeleteHouse = (houseId: number) => {
    if (window.confirm('Are you sure you want to delete this property? This will also remove associated rental requests.')) {
      StorageService.deleteHouse(houseId);
      onRefreshData();
    }
  };

  // Toggle availability
  const handleToggleAvailability = (house: House) => {
    const nextState = !house.isAvailable;
    StorageService.toggleHouseAvailability(house.id, nextState);
    onRefreshData();
  };

  // Open accept/reject modal
  const handleOpenActionModal = (request: RentalRequest, type: 'ACCEPTED' | 'REJECTED') => {
    setSelectedRequest(request);
    setActionType(type);
    setOwnerRemarks(
      type === 'ACCEPTED'
        ? 'Tenant verification complete. Looking forward to welcoming you.'
        : 'Unfortunately, this property has been assigned or requirements do not align.'
    );
  };

  // Confirm accept/reject
  const handleConfirmAction = () => {
    if (!selectedRequest || !actionType) return;
    StorageService.updateRequestStatus(selectedRequest.id, actionType, ownerRemarks);
    setSelectedRequest(null);
    setActionType(null);
    onRefreshData();
  };

  return (
    <div className="space-y-6">
      
      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <p className="text-[11px] font-semibold text-slate-500">Total Listed</p>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-2xl font-extrabold text-slate-900">{totalHouses}</span>
            <Building className="w-5 h-5 text-slate-400" />
          </div>
          <span className="text-[10px] text-slate-400">Properties in portfolio</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <p className="text-[11px] font-semibold text-slate-500">Available Vacancies</p>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-2xl font-extrabold text-emerald-600">{availableHouses}</span>
            <CheckCircle2 className="w-5 h-5 text-emerald-500" />
          </div>
          <span className="text-[10px] text-emerald-600 font-medium">Ready for tenants</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <p className="text-[11px] font-semibold text-slate-500">Currently Occupied</p>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-2xl font-extrabold text-amber-600">{rentedHouses}</span>
            <Clock className="w-5 h-5 text-amber-500" />
          </div>
          <span className="text-[10px] text-amber-600 font-medium">Under active lease</span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <p className="text-[11px] font-semibold text-slate-500">Pending Requests</p>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-2xl font-extrabold text-indigo-600">{pendingRequests}</span>
            <MessageSquare className="w-5 h-5 text-indigo-500" />
          </div>
          <span className="text-[10px] text-indigo-600 font-medium">Requires your review</span>
        </div>

        <div className="col-span-2 lg:col-span-1 bg-gradient-to-br from-emerald-600 to-teal-700 p-4 rounded-2xl text-white shadow-xs">
          <p className="text-[11px] font-semibold text-emerald-100">Monthly Rental Value</p>
          <div className="flex items-baseline justify-between mt-1">
            <span className="text-xl font-extrabold tracking-tight">₹{monthlyRevenue.toLocaleString('en-IN')}</span>
          </div>
          <span className="text-[10px] text-emerald-100/80">From {totalHouses} listings</span>
        </div>
      </div>

      {/* Main Tabs Header */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('properties')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                activeTab === 'properties'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              <Building className="w-4 h-4" />
              <span>My Properties ({houses.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('requests')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 relative ${
                activeTab === 'requests'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              <MessageSquare className="w-4 h-4" />
              <span>Tenant Applications ({requests.length})</span>
              {pendingRequests > 0 && (
                <span className="w-2 h-2 rounded-full bg-rose-500 absolute -top-0.5 -right-0.5 animate-pulse" />
              )}
            </button>
          </div>

          {activeTab === 'properties' && (
            <button
              onClick={handleOpenAddModal}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-sm shadow-emerald-600/20 flex items-center gap-2 transition-all self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Property</span>
            </button>
          )}
        </div>

        {/* Tab 1: Properties List / Management */}
        {activeTab === 'properties' && (
          <div className="space-y-4">
            {houses.length === 0 ? (
              <div className="text-center py-12 space-y-3">
                <Building className="w-12 h-12 text-slate-300 mx-auto" />
                <h4 className="text-sm font-bold text-slate-800">No properties listed yet</h4>
                <p className="text-xs text-slate-500">List your apartments, houses, or villas to start receiving verified tenant applications.</p>
                <button
                  onClick={handleOpenAddModal}
                  className="px-4 py-2 bg-emerald-600 text-white text-xs font-bold rounded-xl"
                >
                  List First Property
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {houses.map((house) => (
                  <div
                    key={house.id}
                    className="border border-slate-200 rounded-2xl overflow-hidden bg-white hover:border-slate-300 transition-all flex flex-col justify-between"
                  >
                    <div>
                      {/* Image Header */}
                      <div className="relative h-44 bg-slate-900">
                        <img
                          src={house.imageUrl}
                          alt={house.title}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute top-2 left-2 flex items-center gap-1.5">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold shadow-xs ${
                            house.isAvailable ? 'bg-emerald-600 text-white' : 'bg-amber-600 text-white'
                          }`}>
                            {house.isAvailable ? 'AVAILABLE' : 'OCCUPIED'}
                          </span>
                        </div>
                        <div className="absolute bottom-2 right-2 bg-slate-950/80 px-2 py-1 rounded text-xs font-extrabold text-white">
                          ₹{house.rent.toLocaleString('en-IN')}/mo
                        </div>
                      </div>

                      {/* Content */}
                      <div className="p-4 space-y-2">
                        <h4 className="font-bold text-xs text-slate-900 line-clamp-1">{house.title}</h4>
                        <p className="text-[11px] text-slate-500 flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-emerald-600 shrink-0" />
                          <span className="truncate">{house.address}, {house.city}</span>
                        </p>

                        <div className="flex items-center gap-3 text-[11px] text-slate-600 font-medium py-2 border-y border-slate-100">
                          <span>{house.bedrooms} BHK</span>
                          <span>•</span>
                          <span>{house.bathrooms} Baths</span>
                          <span>•</span>
                          <span>{house.squareFeet} sqft</span>
                          <span>•</span>
                          <span>{house.furnishing.replace('_', ' ')}</span>
                        </div>

                        {/* Availability Toggle Switch */}
                        <div className="flex items-center justify-between pt-1">
                          <span className="text-[11px] font-semibold text-slate-600">Listing Status:</span>
                          <button
                            onClick={() => handleToggleAvailability(house)}
                            className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                              house.isAvailable
                                ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                : 'bg-amber-50 text-amber-700 hover:bg-amber-100'
                            }`}
                            title="Click to toggle Available vs Rented"
                          >
                            {house.isAvailable ? (
                              <>
                                <ToggleRight className="w-4 h-4 text-emerald-600" />
                                <span>Available</span>
                              </>
                            ) : (
                              <>
                                <ToggleLeft className="w-4 h-4 text-amber-600" />
                                <span>Rented Out</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Actions Bar */}
                    <div className="p-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-xs">
                      <button
                        onClick={() => onSelectHouse(house)}
                        className="text-slate-600 hover:text-slate-900 font-semibold flex items-center gap-1"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Preview</span>
                      </button>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleOpenEditModal(house)}
                          className="px-2.5 py-1 bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 rounded-lg font-medium flex items-center gap-1"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          onClick={() => handleDeleteHouse(house.id)}
                          className="px-2.5 py-1 bg-white border border-rose-200 text-rose-600 hover:bg-rose-50 rounded-lg font-medium flex items-center gap-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Rental Requests List */}
        {activeTab === 'requests' && (
          <div className="space-y-4">
            {requests.length === 0 ? (
              <div className="text-center py-12 space-y-2">
                <MessageSquare className="w-12 h-12 text-slate-300 mx-auto" />
                <h4 className="text-sm font-bold text-slate-800">No rental requests received yet</h4>
                <p className="text-xs text-slate-500">When prospective tenants apply for your properties, their applications will appear here.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {requests.map((req) => (
                  <div
                    key={req.id}
                    className="p-4 sm:p-5 rounded-2xl border border-slate-200 bg-white hover:border-slate-300 transition-all flex flex-col md:flex-row gap-4 justify-between"
                  >
                    {/* Left: House & Tenant Info */}
                    <div className="space-y-2 max-w-xl">
                      <div className="flex items-center gap-2">
                        <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                          req.status === 'ACCEPTED'
                            ? 'bg-emerald-100 text-emerald-800'
                            : req.status === 'REJECTED'
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}>
                          {req.status}
                        </span>
                        <span className="text-xs font-semibold text-slate-400">
                          Applied: {new Date(req.createdAt).toLocaleDateString()}
                        </span>
                      </div>

                      <div>
                        <h4 className="font-bold text-sm text-slate-900">
                          Property: <span className="text-emerald-700">{req.houseTitle}</span>
                        </h4>
                        <div className="flex items-center gap-3 text-xs text-slate-600 mt-1">
                          <span className="font-medium">Tenant: <strong>{req.tenantName}</strong></span>
                          <span>•</span>
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-slate-400" />
                            Move-in: {req.moveInDate}
                          </span>
                          <span>•</span>
                          <span>Duration: {req.durationMonths} Months</span>
                        </div>
                      </div>

                      {/* Message from Tenant */}
                      <div className="p-3 bg-slate-50 rounded-xl text-xs text-slate-700 border border-slate-100">
                        <p className="font-semibold text-slate-500 text-[10px] uppercase mb-0.5">Tenant Note:</p>
                        <p className="italic">"{req.message}"</p>
                      </div>

                      {/* Landlord remarks if responded */}
                      {req.ownerRemarks && (
                        <div className="text-xs text-slate-600">
                          <span className="font-semibold text-slate-700">Your Remarks: </span>
                          <span>{req.ownerRemarks}</span>
                        </div>
                      )}

                      {/* Contact Info (if accepted) */}
                      {req.status === 'ACCEPTED' && (
                        <div className="flex items-center gap-4 text-xs text-emerald-800 bg-emerald-50 p-2.5 rounded-lg">
                          <span className="font-semibold">Tenant Contact:</span>
                          <span className="flex items-center gap-1"><Phone className="w-3.5 h-3.5" /> {req.tenantPhone}</span>
                          <span className="flex items-center gap-1"><Mail className="w-3.5 h-3.5" /> {req.tenantEmail}</span>
                        </div>
                      )}
                    </div>

                    {/* Right: Actions */}
                    <div className="flex flex-col justify-center items-end shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-slate-100">
                      {req.status === 'PENDING' ? (
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleOpenActionModal(req, 'ACCEPTED')}
                            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs flex items-center gap-1.5 transition-colors"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Accept Request</span>
                          </button>
                          <button
                            onClick={() => handleOpenActionModal(req, 'REJECTED')}
                            className="px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold rounded-xl flex items-center gap-1.5 transition-colors"
                          >
                            <X className="w-3.5 h-3.5" />
                            <span>Decline</span>
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400 font-medium italic">
                          Action completed ({req.status.toLowerCase()})
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Add / Edit House Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl overflow-hidden border border-slate-200 my-8">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50">
              <h3 className="text-base font-bold text-slate-900">
                {editingHouse ? 'Edit Property Details' : 'List New Rental Property'}
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitHouse} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
              
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Property Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Spacious 2 BHK Luxury Flat in HSR Layout"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">House Type</label>
                  <select
                    value={formData.houseType}
                    onChange={(e) => setFormData({ ...formData, houseType: e.target.value as any })}
                    className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg bg-white"
                  >
                    <option value="APARTMENT">Apartment</option>
                    <option value="VILLA">Duplex Villa</option>
                    <option value="INDEPENDENT_HOUSE">Independent House</option>
                    <option value="STUDIO">Studio Flat</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Furnishing Status</label>
                  <select
                    value={formData.furnishing}
                    onChange={(e) => setFormData({ ...formData, furnishing: e.target.value as any })}
                    className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg bg-white"
                  >
                    <option value="SEMI_FURNISHED">Semi-Furnished</option>
                    <option value="FURNISHED">Fully Furnished</option>
                    <option value="UNFURNISHED">Unfurnished</option>
                  </select>
                </div>
              </div>

              {/* Rent & Deposit */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Monthly Rent (₹) *</label>
                  <input
                    type="number"
                    required
                    min={1000}
                    value={formData.rent}
                    onChange={(e) => setFormData({ ...formData, rent: Number(e.target.value) })}
                    className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Security Deposit (₹)</label>
                  <input
                    type="number"
                    min={0}
                    value={formData.securityDeposit}
                    onChange={(e) => setFormData({ ...formData, securityDeposit: Number(e.target.value) })}
                    className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              {/* Specs: Bedrooms, Bathrooms, Sqft */}
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Bedrooms</label>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={formData.bedrooms}
                    onChange={(e) => setFormData({ ...formData, bedrooms: Number(e.target.value) })}
                    className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Bathrooms</label>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={formData.bathrooms}
                    onChange={(e) => setFormData({ ...formData, bathrooms: Number(e.target.value) })}
                    className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Area (sq.ft)</label>
                  <input
                    type="number"
                    min={100}
                    value={formData.squareFeet}
                    onChange={(e) => setFormData({ ...formData, squareFeet: Number(e.target.value) })}
                    className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg"
                  />
                </div>
              </div>

              {/* Address, City, State */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Street Address *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Flat 302, Green Avenue, Indiranagar 100ft Road"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">City *</label>
                  <input
                    type="text"
                    required
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">State *</label>
                  <input
                    type="text"
                    required
                    value={formData.state}
                    onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                    className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg"
                  />
                </div>
              </div>

              {/* Image URL */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Property Image URL</label>
                <input
                  type="url"
                  required
                  value={formData.imageUrl}
                  onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                  className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Property Description</label>
                <textarea
                  rows={3}
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Highlight key features, connectivity, natural ventilation, society rules, etc."
                  className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg resize-none"
                />
              </div>

              {/* Amenities */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-2">Amenities</label>
                <div className="flex flex-wrap gap-2">
                  {POPULAR_AMENITIES.map((amenity) => {
                    const checked = formData.amenities.includes(amenity);
                    return (
                      <button
                        type="button"
                        key={amenity}
                        onClick={() => handleToggleAmenity(amenity)}
                        className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                          checked
                            ? 'bg-emerald-600 text-white'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {amenity}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-sm"
                >
                  {editingHouse ? 'Save Changes' : 'Publish Listing'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Accept / Reject Request Remarks Modal */}
      {selectedRequest && actionType && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center gap-2">
              {actionType === 'ACCEPTED' ? (
                <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                  <Check className="w-4 h-4" />
                </div>
              ) : (
                <div className="w-8 h-8 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center">
                  <X className="w-4 h-4" />
                </div>
              )}
              <h3 className="text-base font-bold text-slate-900">
                {actionType === 'ACCEPTED' ? 'Accept Rental Application' : 'Decline Rental Application'}
              </h3>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              {actionType === 'ACCEPTED' ? (
                <span>
                  Accepting this request will automatically mark <strong>"{selectedRequest.houseTitle}"</strong> as <strong>OCCUPIED/RENTED</strong>, and share your contact details with <strong>{selectedRequest.tenantName}</strong>.
                </span>
              ) : (
                <span>
                  Declining this application will notify the tenant. Please include an optional note.
                </span>
              )}
            </p>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Remarks / Message to Tenant
              </label>
              <textarea
                rows={3}
                value={ownerRemarks}
                onChange={(e) => setOwnerRemarks(e.target.value)}
                className="w-full text-xs px-3 py-2 border border-slate-200 rounded-lg resize-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => { setSelectedRequest(null); setActionType(null); }}
                className="px-3.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmAction}
                className={`px-4 py-1.5 text-xs font-bold text-white rounded-lg shadow-sm ${
                  actionType === 'ACCEPTED'
                    ? 'bg-emerald-600 hover:bg-emerald-700'
                    : 'bg-rose-600 hover:bg-rose-700'
                }`}
              >
                {actionType === 'ACCEPTED' ? 'Confirm Acceptance' : 'Confirm Decline'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
