import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Crosshair,
  PlusSquare,
  Share2,
  Search,
  MapPin,
  Check,
  Loader2,
  Trash2,
} from 'lucide-react';
import { useLocationContext } from '../context/LocationContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import './LocationModal.css';

export default function LocationModal({ isOpen, onClose }) {
  const { location, cities, selectCityArea, setCustomLocation, detectCurrentLocation } =
    useLocationContext();
  const { addresses, addAddress, removeAddress } = useAuth();
  const { addToast } = useToast();

  const [query, setQuery] = useState('');
  const [selectedCityId, setSelectedCityId] = useState(location?.cityId || cities[0].id);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newLabel, setNewLabel] = useState('Home');
  const [newAddress, setNewAddress] = useState('');
  const [newLandmark, setNewLandmark] = useState('');
  const [detecting, setDetecting] = useState(false);
  const [geoError, setGeoError] = useState('');

  const activeCity = useMemo(
    () => cities.find((c) => c.id === selectedCityId) || cities[0],
    [cities, selectedCityId]
  );

  const filteredAreas = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return activeCity.areas.map((a) => ({ ...a, city: activeCity }));
    const results = [];
    cities.forEach((city) => {
      city.areas.forEach((a) => {
        if (
          a.label.toLowerCase().includes(q) ||
          a.area.toLowerCase().includes(q) ||
          city.name.toLowerCase().includes(q)
        ) {
          results.push({ ...a, city });
        }
      });
    });
    return results;
  }, [query, activeCity, cities]);

  if (!isOpen) return null;

  async function handleUseCurrentLocation() {
    setGeoError('');
    setDetecting(true);
    try {
      const detected = await detectCurrentLocation();
      addToast(`Location set to ${detected.label}, ${detected.cityName}`, 'success');
      onClose();
    } catch (err) {
      setGeoError(err.message);
      addToast('Choose your city or area manually below.', 'info');
    } finally {
      setDetecting(false);
    }
  }

  function handleRequestAddress() {
    const msg = 'Hey! Please share your exact delivery address so I can order food on Swiggy Clone.';
    navigator.clipboard?.writeText(msg).catch(() => {});
    addToast('Address request message copied! Paste it in WhatsApp or SMS.', 'success');
  }

  function handleAddAddressSubmit(e) {
    e.preventDefault();
    if (!newAddress.trim()) return;
    addAddress({ label: newLabel, fullAddress: newAddress.trim(), landmark: newLandmark.trim() });
    setCustomLocation(newLabel, newAddress.trim());
    setNewAddress('');
    setNewLandmark('');
    setShowAddForm(false);
    addToast('Address saved & selected!', 'success');
    onClose();
  }

  function handlePickArea(cityId, areaId) {
    const chosen = selectCityArea(cityId, areaId);
    addToast(`Showing restaurants & offers in ${chosen.label}, ${chosen.cityName}`, 'success');
    onClose();
  }

  function handlePickSaved(addr) {
    setCustomLocation(addr.label, addr.fullAddress);
    addToast(`Delivering to ${addr.label}`, 'success');
    onClose();
  }

  return (
    <div
      className="modal-backdrop loc-modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Select Your Location"
    >
      <div className="modal-card loc-sheet" onClick={(e) => e.stopPropagation()}>
        {/* Header matching reference screenshot */}
        <div className="loc-sheet-header">
          <button type="button" className="loc-back-btn" onClick={onClose} aria-label="Go back">
            <ArrowLeft size={21} />
          </button>
          <h2>Select Your Location</h2>
        </div>

        {/* Search input */}
        <div className="loc-search-wrap">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search an area or address"
            aria-label="Search an area or address"
          />
          <Search size={19} className="loc-search-icon" />
        </div>

        {/* 3 Quick Action Tiles matching reference */}
        <div className="loc-action-tiles">
          <button
            type="button"
            className="loc-tile"
            onClick={handleUseCurrentLocation}
            disabled={detecting}
          >
            <span className="loc-tile-icon orange">
              {detecting ? <Loader2 size={20} className="spin" /> : <Crosshair size={20} />}
            </span>
            <span className="loc-tile-label">
              {detecting ? 'Locating...' : 'Use Current Location'}
            </span>
          </button>

          <button
            type="button"
            className="loc-tile"
            onClick={() => setShowAddForm((v) => !v)}
          >
            <span className="loc-tile-icon orange">
              <PlusSquare size={20} />
            </span>
            <span className="loc-tile-label">Add New Address</span>
          </button>

          <button type="button" className="loc-tile" onClick={handleRequestAddress}>
            <span className="loc-tile-icon green">
              <Share2 size={20} />
            </span>
            <span className="loc-tile-label">Request Address</span>
          </button>
        </div>

        {geoError && (
          <div className="loc-geo-alert" role="alert">
            {geoError}
          </div>
        )}

        {showAddForm && (
          <form className="loc-add-form" onSubmit={handleAddAddressSubmit}>
            <div className="label-pills">
              {['Home', 'Work', 'Other'].map((lbl) => (
                <button
                  key={lbl}
                  type="button"
                  className={`filter-chip ${newLabel === lbl ? 'active' : ''}`}
                  onClick={() => setNewLabel(lbl)}
                >
                  {lbl}
                </button>
              ))}
            </div>
            <input
              type="text"
              className="form-input"
              value={newAddress}
              onChange={(e) => setNewAddress(e.target.value)}
              placeholder="House / Flat, Street, Area, City"
              required
            />
            <input
              type="text"
              className="form-input"
              value={newLandmark}
              onChange={(e) => setNewLandmark(e.target.value)}
              placeholder="Landmark (optional)"
            />
            <button type="submit" className="btn btn-primary btn-full">
              Save & Use Address
            </button>
          </form>
        )}

        {/* City Tabs for regional customization */}
        <div className="loc-section-title">Select City</div>
        <div className="loc-city-pills no-scrollbar">
          {cities.map((city) => (
            <button
              key={city.id}
              type="button"
              className={`loc-city-pill ${selectedCityId === city.id ? 'active' : ''}`}
              onClick={() => {
                setSelectedCityId(city.id);
                setQuery('');
              }}
            >
              {city.name}
            </button>
          ))}
        </div>

        {/* Areas List */}
        <div className="loc-areas-list">
          {filteredAreas.map((item) => {
            const active = location.id === item.id;
            return (
              <button
                key={`${item.city.id}-${item.id}`}
                type="button"
                className={`loc-area-row ${active ? 'active' : ''}`}
                onClick={() => handlePickArea(item.city.id, item.id)}
              >
                <span className="loc-row-pin">
                  <MapPin size={16} />
                </span>
                <span className="loc-row-text">
                  <strong>
                    {item.label} <small>· {item.city.name}</small>
                  </strong>
                  <span>{item.area}</span>
                </span>
                <span className="loc-row-eta">
                  {item.city.instamartAvailable ? `${item.instamartEtaMins || item.city.instamartEtaMins}m IM` : 'No IM'}
                </span>
                {active && <Check size={17} className="loc-check" />}
              </button>
            );
          })}
          {filteredAreas.length === 0 && (
            <p className="loc-no-match">No matching area found. Use &ldquo;Add New Address&rdquo; above.</p>
          )}
        </div>

        {/* Saved Addresses section matching reference empty state */}
        <div className="loc-section-title" style={{ marginTop: 18 }}>Saved Addresses</div>
        {addresses.length === 0 ? (
          <div className="loc-empty-state">
            <div className="loc-empty-graphic" aria-hidden="true">
              <Search size={34} />
            </div>
            <p className="loc-empty-muted">You don&apos;t have any saved addresses</p>
            <strong>Add a new address and continue ordering</strong>
          </div>
        ) : (
          <div className="loc-saved-list">
            {addresses.map((addr) => (
              <div key={addr.id} className="loc-saved-item">
                <button
                  type="button"
                  className="loc-saved-btn"
                  onClick={() => handlePickSaved(addr)}
                >
                  <MapPin size={16} />
                  <div>
                    <strong>{addr.label}</strong>
                    <span>{addr.fullAddress}</span>
                  </div>
                </button>
                <button
                  type="button"
                  className="loc-saved-del"
                  onClick={() => removeAddress(addr.id)}
                  aria-label={`Delete ${addr.label} address`}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
