import React, { useState } from 'react';
import { User, House, HouseType, FurnishingType, Role } from '../types';
import { StorageService } from '../services/storageService';
import { 
  X, 
  User as UserIcon, 
  Home, 
  Check, 
  Sparkles, 
  Plus, 
  Trash2, 
  Edit2, 
  Building2, 
  IndianRupee, 
  MapPin, 
  Save, 
  Image as ImageIcon,
  RotateCcw
} from 'lucide-react';

interface CustomizeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDataChanged: () => void;
  initialHouseToEdit?: House | null;
  initialTab?: 'users' | 'houses';
}

const PRESET_PHOTOS = [
  { label: 'Modern Urban Apartment', url: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800&auto=format&fit=crop&q=80' },
  { label: 'Luxury Gated Villa', url: 'https://images.unsplash.com/photo-1613977257363-707ba9348227?w=800&auto=format&fit=crop&q=80' },
  { label: 'Cozy Studio Suite', url: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&auto=format&fit=crop&q=80' },
  { label: 'Skyline Penthouse', url: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&auto=format&fit=crop&q=80' },
  { label: 'Independent Bungalow', url: 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=800&auto=format&fit=crop&q=80' },
];

export const CustomizeModal: React.FC<CustomizeModalProps> = ({
  isOpen,
  onClose,
  onDataChanged,
  initialHouseToEdit,
  initialTab = 'users',
}) => {
  const [activeTab, setActiveTab] = useState<'users' | 'houses'>(
    initialHouseToEdit ? 'houses' : initialTab
  );

  // Users state
  const [users, setUsers] = useState<User[]>(() => StorageService.getUsers());
  const [editingUserId, setEditingUserId] = useState<number | null>(null);
  const [userFormData, setUserFormData] = useState<{ name: string; email: string; phone: string; role: Role }>({
    name: '',
    email: '',
    phone: '',
    role: 'OWNER',
  });

  // Houses state
  const [houses, setHouses] = useState<House[]>(() => StorageService.getHouses());
  const [selectedHouseId, setSelectedHouseId] = useState<number>(() => {
    if (initialHouseToEdit) return initialHouseToEdit.id;
    const all = StorageService.getHouses();
    return all.length > 0 ? all[0].id : 0;
  });

  const selectedHouse = houses.find(h => h.id === selectedHouseId) || houses[0] || null;

  const [houseFormData, setHouseFormData] = useState<Partial<House>>(() => {
    return selectedHouse ? { ...selectedHouse } : {};
  });

  const [toast, setToast] = useState<string | null>(null);

  if (!isOpen) return null;

  const showNotification = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  // Switch house in dropdown
  const handleSelectHouseToEdit = (id: number) => {
    setSelectedHouseId(id);
    const target = houses.find(h => h.id === id);
    if (target) {
      setHouseFormData({ ...target });
    }
  };

  // Start editing a user
  const handleStartEditUser = (user: User) => {
    setEditingUserId(user.id);
    setUserFormData({
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
    });
  };

  // Save edited user
  const handleSaveUser = (userId: number) => {
    if (!userFormData.name.trim()) return;
    const updated = StorageService.updateUser(userId, {
      name: userFormData.name.trim(),
      email: userFormData.email.trim(),
      phone: userFormData.phone.trim(),
      role: userFormData.role,
    });
    if (updated) {
      setUsers(StorageService.getUsers());
      setHouses(StorageService.getHouses());
      setEditingUserId(null);
      showNotification(`Updated profile for "${updated.name}" successfully!`);
      onDataChanged();
    }
  };

  // Quick preset: set name
  const handleQuickRename = (userId: number, newName: string) => {
    const updated = StorageService.updateUser(userId, { name: newName });
    if (updated) {
      setUsers(StorageService.getUsers());
      setHouses(StorageService.getHouses());
      showNotification(`Name changed to "${newName}"!`);
      onDataChanged();
    }
  };

  // Save current house
  const handleSaveHouse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedHouseId || !houseFormData.title) return;

    const updated = StorageService.updateHouse(selectedHouseId, {
      title: houseFormData.title,
      rent: Number(houseFormData.rent) || 20000,
      securityDeposit: Number(houseFormData.securityDeposit) || 50000,
      city: houseFormData.city || 'Bengaluru',
      address: houseFormData.address || '',
      bedrooms: Number(houseFormData.bedrooms) || 2,
      bathrooms: Number(houseFormData.bathrooms) || 2,
      squareFeet: Number(houseFormData.squareFeet) || 1000,
      houseType: (houseFormData.houseType as HouseType) || 'APARTMENT',
      furnishing: (houseFormData.furnishing as FurnishingType) || 'SEMI_FURNISHED',
      isAvailable: houseFormData.isAvailable ?? true,
      imageUrl: houseFormData.imageUrl || PRESET_PHOTOS[0].url,
      description: houseFormData.description || '',
    });

    if (updated) {
      setHouses(StorageService.getHouses());
      showNotification(`Property "${updated.title}" updated successfully!`);
      onDataChanged();
    }
  };

  // Add a new house
  const handleAddNewHouse = () => {
    const currentOwner = users.find(u => u.role === 'OWNER') || users[0];
    const newHouse = StorageService.addHouse(
      {
        title: 'New Luxury 2 BHK Residence',
        description: 'Prime location, modern amenities, excellent ventilation and covered parking.',
        address: 'MG Road, Central Business District',
        city: 'Bengaluru',
        state: 'Karnataka',
        rent: 25000,
        securityDeposit: 75000,
        bedrooms: 2,
        bathrooms: 2,
        squareFeet: 1100,
        houseType: 'APARTMENT',
        furnishing: 'SEMI_FURNISHED',
        amenities: ['WiFi', 'Parking', 'Security 24x7', 'Power Backup', 'Balcony'],
        imageUrl: PRESET_PHOTOS[0].url,
        isAvailable: true,
        ownerId: currentOwner.id,
      },
      currentOwner
    );

    const updatedHouses = StorageService.getHouses();
    setHouses(updatedHouses);
    setSelectedHouseId(newHouse.id);
    setHouseFormData({ ...newHouse });
    showNotification(`New house "${newHouse.title}" created!`);
    onDataChanged();
  };

  // Delete current house
  const handleDeleteHouse = () => {
    if (!selectedHouseId) return;
    if (window.confirm('Are you sure you want to delete this property listing?')) {
      StorageService.deleteHouse(selectedHouseId);
      const remaining = StorageService.getHouses();
      setHouses(remaining);
      if (remaining.length > 0) {
        setSelectedHouseId(remaining[0].id);
        setHouseFormData({ ...remaining[0] });
      }
      showNotification('Property removed from database.');
      onDataChanged();
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="relative w-full max-w-4xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/80 dark:bg-slate-900/80">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">Customize System Names & Houses</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Personalize owner/tenant names, property titles, rents, and photos</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="px-6 pt-3 flex gap-2 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <button
            onClick={() => setActiveTab('users')}
            className={`pb-3 px-4 text-xs font-bold flex items-center gap-2 border-b-2 transition-all ${
              activeTab === 'users'
                ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <UserIcon className="w-4 h-4" />
            <span>Customize User Names ({users.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('houses')}
            className={`pb-3 px-4 text-xs font-bold flex items-center gap-2 border-b-2 transition-all ${
              activeTab === 'houses'
                ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Home className="w-4 h-4" />
            <span>Customize Houses & Properties ({houses.length})</span>
          </button>
        </div>

        {/* Notification Toast */}
        {toast && (
          <div className="mx-6 mt-3 p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-medium flex items-center gap-2 animate-in fade-in">
            <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>{toast}</span>
          </div>
        )}

        {/* Content Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          
          {/* TAB 1: USERS & NAMES */}
          {activeTab === 'users' && (
            <div className="space-y-4">
              <div className="bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/60 dark:border-emerald-800/40 p-4 rounded-2xl flex items-center justify-between flex-wrap gap-3">
                <div>
                  <h4 className="text-xs font-bold text-emerald-900 dark:text-emerald-300">Quick Persona Assignment</h4>
                  <p className="text-[11px] text-emerald-700 dark:text-emerald-400">One-click update of system accounts to your personal name:</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      if (users[0]) handleQuickRename(users[0].id, 'Vidyasri (Owner)');
                    }}
                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold shadow-xs transition-colors"
                  >
                    Set Owner: Vidyasri
                  </button>
                  <button
                    onClick={() => {
                      const tenant = users.find(u => u.role === 'TENANT') || users[1];
                      if (tenant) handleQuickRename(tenant.id, 'Vidyasri (Tenant)');
                    }}
                    className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold shadow-xs transition-colors"
                  >
                    Set Tenant: Vidyasri
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {users.map((user) => {
                  const isEditing = editingUserId === user.id;

                  return (
                    <div
                      key={user.id}
                      className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <img
                            src={user.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100'}
                            alt={user.name}
                            className="w-10 h-10 rounded-xl object-cover border border-slate-200 dark:border-slate-700"
                          />
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-xs text-slate-900 dark:text-white">{user.name}</span>
                              <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                                user.role === 'OWNER'
                                  ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300'
                                  : 'bg-indigo-100 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-300'
                              }`}>
                                {user.role}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400">{user.email}</p>
                          </div>
                        </div>

                        {!isEditing && (
                          <button
                            onClick={() => handleStartEditUser(user)}
                            className="p-1.5 text-slate-500 hover:text-emerald-600 dark:hover:text-emerald-400 rounded-lg hover:bg-white dark:hover:bg-slate-700 transition-colors"
                            title="Edit this user's name & details"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>

                      {isEditing ? (
                        <div className="space-y-2.5 pt-2 border-t border-slate-200 dark:border-slate-700">
                          <div>
                            <label className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">Full Name</label>
                            <input
                              type="text"
                              value={userFormData.name}
                              onChange={(e) => setUserFormData({ ...userFormData, name: e.target.value })}
                              placeholder="e.g. Vidyasri"
                              className="w-full px-3 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-emerald-500 text-slate-900 dark:text-white"
                            />
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">Email</label>
                              <input
                                type="email"
                                value={userFormData.email}
                                onChange={(e) => setUserFormData({ ...userFormData, email: e.target.value })}
                                className="w-full px-3 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                              />
                            </div>
                            <div>
                              <label className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">Phone</label>
                              <input
                                type="text"
                                value={userFormData.phone}
                                onChange={(e) => setUserFormData({ ...userFormData, phone: e.target.value })}
                                className="w-full px-3 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                              />
                            </div>
                          </div>

                          <div className="flex justify-end gap-2 pt-1">
                            <button
                              onClick={() => setEditingUserId(null)}
                              className="px-3 py-1 text-xs text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
                            >
                              Cancel
                            </button>
                            <button
                              onClick={() => handleSaveUser(user.id)}
                              className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold shadow-xs flex items-center gap-1"
                            >
                              <Save className="w-3.5 h-3.5" />
                              Save Name
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between text-[11px] text-slate-400">
                          <span>Phone: {user.phone}</span>
                          <span>Joined: {new Date(user.createdAt).toLocaleDateString()}</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 2: HOUSES & PROPERTIES */}
          {activeTab === 'houses' && (
            <div className="space-y-6">
              
              {/* Selector & Actions Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl border border-slate-200 dark:border-slate-700">
                <div className="flex-1 min-w-[260px]">
                  <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">
                    Select House to Customize:
                  </label>
                  <select
                    value={selectedHouseId}
                    onChange={(e) => handleSelectHouseToEdit(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                  >
                    {houses.map((h) => (
                      <option key={h.id} value={h.id}>
                        {h.title} (₹{h.rent.toLocaleString('en-IN')}/mo • {h.city})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleAddNewHouse}
                    className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add New House</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleDeleteHouse}
                    className="px-3.5 py-2 bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 hover:bg-rose-100 border border-rose-200 dark:border-rose-900/60 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
                    title="Delete current property"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>

              {/* Edit Form */}
              {selectedHouse && (
                <form onSubmit={handleSaveHouse} className="space-y-4">
                  
                  {/* Title / House Name */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      House Name / Title *
                    </label>
                    <input
                      type="text"
                      required
                      value={houseFormData.title || ''}
                      onChange={(e) => setHouseFormData({ ...houseFormData, title: e.target.value })}
                      placeholder="e.g. Modern 2 BHK Sunlit Haven with Balcony"
                      className="w-full px-3.5 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white focus:outline-emerald-500"
                    />
                  </div>

                  {/* Financials & Basic Specs */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                        Monthly Rent (₹) *
                      </label>
                      <input
                        type="number"
                        required
                        value={houseFormData.rent || ''}
                        onChange={(e) => setHouseFormData({ ...houseFormData, rent: Number(e.target.value) })}
                        className="w-full px-3 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                        Security Deposit (₹)
                      </label>
                      <input
                        type="number"
                        value={houseFormData.securityDeposit || ''}
                        onChange={(e) => setHouseFormData({ ...houseFormData, securityDeposit: Number(e.target.value) })}
                        className="w-full px-3 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                        City *
                      </label>
                      <input
                        type="text"
                        required
                        value={houseFormData.city || ''}
                        onChange={(e) => setHouseFormData({ ...houseFormData, city: e.target.value })}
                        className="w-full px-3 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                      />
                    </div>
                  </div>

                  {/* Address */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      Full Address
                    </label>
                    <input
                      type="text"
                      value={houseFormData.address || ''}
                      onChange={(e) => setHouseFormData({ ...houseFormData, address: e.target.value })}
                      placeholder="e.g. Flat 604, Prestige Boulevard, Whitefield"
                      className="w-full px-3 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                    />
                  </div>

                  {/* Configurations */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">Bedrooms</label>
                      <input
                        type="number"
                        min="1"
                        max="10"
                        value={houseFormData.bedrooms || 1}
                        onChange={(e) => setHouseFormData({ ...houseFormData, bedrooms: Number(e.target.value) })}
                        className="w-full px-3 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">Bathrooms</label>
                      <input
                        type="number"
                        min="1"
                        max="10"
                        value={houseFormData.bathrooms || 1}
                        onChange={(e) => setHouseFormData({ ...houseFormData, bathrooms: Number(e.target.value) })}
                        className="w-full px-3 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">Type</label>
                      <select
                        value={houseFormData.houseType || 'APARTMENT'}
                        onChange={(e) => setHouseFormData({ ...houseFormData, houseType: e.target.value as HouseType })}
                        className="w-full px-2 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                      >
                        <option value="APARTMENT">Apartment</option>
                        <option value="INDEPENDENT_HOUSE">Villa / House</option>
                        <option value="STUDIO">Studio</option>
                        <option value="PENTHOUSE">Penthouse</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">Furnishing</label>
                      <select
                        value={houseFormData.furnishing || 'SEMI_FURNISHED'}
                        onChange={(e) => setHouseFormData({ ...houseFormData, furnishing: e.target.value as FurnishingType })}
                        className="w-full px-2 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                      >
                        <option value="FULLY_FURNISHED">Fully Furnished</option>
                        <option value="SEMI_FURNISHED">Semi Furnished</option>
                        <option value="UNFURNISHED">Unfurnished</option>
                      </select>
                    </div>
                  </div>

                  {/* Image Selector */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      House Image URL or Quick Presets
                    </label>
                    <div className="flex gap-2 mb-2">
                      <input
                        type="url"
                        value={houseFormData.imageUrl || ''}
                        onChange={(e) => setHouseFormData({ ...houseFormData, imageUrl: e.target.value })}
                        placeholder="https://images.unsplash.com/..."
                        className="flex-1 px-3 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
                      />
                    </div>
                    <div className="flex flex-wrap gap-2 pt-1">
                      <span className="text-[10px] text-slate-400 font-medium py-1">Quick Photos:</span>
                      {PRESET_PHOTOS.map((p, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setHouseFormData({ ...houseFormData, imageUrl: p.url })}
                          className={`text-[11px] px-2.5 py-1 rounded-lg border transition-colors ${
                            houseFormData.imageUrl === p.url
                              ? 'bg-emerald-600 text-white border-emerald-600 font-bold'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-200'
                          }`}
                        >
                          {p.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Availability Toggle */}
                  <div className="pt-2 flex items-center gap-3">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={houseFormData.isAvailable ?? true}
                        onChange={(e) => setHouseFormData({ ...houseFormData, isAvailable: e.target.checked })}
                        className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500"
                      />
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                        Mark Property as Available for Renting
                      </span>
                    </label>
                  </div>

                  {/* Submit Button */}
                  <div className="pt-4 flex justify-end gap-3 border-t border-slate-200 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={onClose}
                      className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-md flex items-center gap-2 transition-all"
                    >
                      <Save className="w-4 h-4" />
                      <span>Save House Changes</span>
                    </button>
                  </div>

                </form>
              )}

            </div>
          )}

        </div>

      </div>
    </div>
  );
};
