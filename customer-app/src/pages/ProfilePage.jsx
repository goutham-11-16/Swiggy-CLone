import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Phone, MapPin, Plus, Trash2, Package, LogOut, Save, Check } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useOrders } from '../context/OrdersContext';
import { useToast } from '../context/ToastContext';
import './ProfilePage.css';

export default function ProfilePage() {
  const { user, isAuthenticated, addresses, updateProfile, addAddress, removeAddress, logout, demoLogin } = useAuth();
  const { orders } = useOrders();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [showAddrForm, setShowAddrForm] = useState(false);
  const [addrLabel, setAddrLabel] = useState('Home');
  const [addrText, setAddrText] = useState('');
  const [addrLandmark, setAddrLandmark] = useState('');

  if (!isAuthenticated) {
    return (
      <div className="container section">
        <div className="state-card">
          <div className="state-card-icon">
            <User size={30} />
          </div>
          <h3>Sign in to view your profile</h3>
          <p>Manage your saved addresses, contact info, and past orders in one place.</p>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
            <Link to="/login" className="btn btn-primary">
              Sign In
            </Link>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                demoLogin();
                addToast('Signed in as demo customer.', 'success');
              }}
            >
              Try Demo Account
            </button>
          </div>
        </div>
      </div>
    );
  }

  function handleSaveProfile(e) {
    e.preventDefault();
    if (!name.trim()) return;
    updateProfile({ name: name.trim(), phone: phone.trim() });
    setEditing(false);
    addToast('Profile updated!', 'success');
  }

  function handleAddAddress(e) {
    e.preventDefault();
    if (!addrText.trim()) return;
    addAddress({ label: addrLabel, fullAddress: addrText.trim(), landmark: addrLandmark.trim() });
    setAddrText('');
    setAddrLandmark('');
    setShowAddrForm(false);
    addToast('Address added!', 'success');
  }

  function handleSignOut() {
    logout();
    addToast('Signed out successfully.', 'info');
    navigate('/');
  }

  return (
    <div className="profile-page">
      <div className="container">
        <div className="profile-hero">
          <div className="profile-avatar-lg">
            {user.name?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <div className="profile-hero-info">
            <h1>{user.name}</h1>
            <p>{user.email}</p>
            <div className="profile-quick-stats">
              <span><strong>{orders.length}</strong> Orders</span>
              <span>•</span>
              <span><strong>{addresses.length}</strong> Saved Addresses</span>
            </div>
          </div>
          <button type="button" className="btn btn-danger-outline btn-sm" onClick={handleSignOut}>
            <LogOut size={15} /> Sign Out
          </button>
        </div>

        <div className="profile-grid">
          {/* Account Details */}
          <section className="profile-card">
            <div className="profile-card-head">
              <h2>Account Details</h2>
              {!editing && (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    setName(user.name || '');
                    setPhone(user.phone || '');
                    setEditing(true);
                  }}
                >
                  Edit Profile
                </button>
              )}
            </div>

            {editing ? (
              <form className="profile-form" onSubmit={handleSaveProfile}>
                <div className="form-group">
                  <label className="form-label" htmlFor="prof-name">Full Name</label>
                  <input
                    id="prof-name"
                    type="text"
                    className="form-input"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="prof-phone">Phone Number</label>
                  <input
                    id="prof-phone"
                    type="tel"
                    className="form-input"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
                <div style={{ display: 'flex', gap: 10 }}>
                  <button type="submit" className="btn btn-primary btn-sm">
                    <Save size={15} /> Save Changes
                  </button>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => setEditing(false)}>
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <div className="profile-info-rows">
                <div className="profile-info-row">
                  <User size={17} />
                  <div>
                    <span>Full Name</span>
                    <strong>{user.name}</strong>
                  </div>
                </div>
                <div className="profile-info-row">
                  <Mail size={17} />
                  <div>
                    <span>Email Address</span>
                    <strong>{user.email}</strong>
                  </div>
                </div>
                <div className="profile-info-row">
                  <Phone size={17} />
                  <div>
                    <span>Phone Number</span>
                    <strong>{user.phone || 'Not added yet'}</strong>
                  </div>
                </div>
              </div>
            )}

            <div className="profile-shortcuts">
              <Link to="/orders" className="btn btn-secondary btn-full">
                <Package size={16} /> View Orders & Live Tracking
              </Link>
            </div>
          </section>

          {/* Saved Addresses */}
          <section className="profile-card">
            <div className="profile-card-head">
              <h2>Saved Addresses</h2>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => setShowAddrForm((v) => !v)}
              >
                <Plus size={15} /> Add Address
              </button>
            </div>

            {showAddrForm && (
              <form className="new-address-form" style={{ marginTop: 0, paddingTop: 0, borderTop: 'none', marginBottom: 18 }} onSubmit={handleAddAddress}>
                <div className="label-pills">
                  {['Home', 'Work', 'Other'].map((lbl) => (
                    <button
                      key={lbl}
                      type="button"
                      className={`filter-chip ${addrLabel === lbl ? 'active' : ''}`}
                      onClick={() => setAddrLabel(lbl)}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
                <textarea
                  className="form-textarea"
                  rows={2}
                  value={addrText}
                  onChange={(e) => setAddrText(e.target.value)}
                  placeholder="Enter full delivery address"
                  required
                />
                <input
                  type="text"
                  className="form-input"
                  value={addrLandmark}
                  onChange={(e) => setAddrLandmark(e.target.value)}
                  placeholder="Landmark (optional)"
                />
                <button type="submit" className="btn btn-primary btn-sm">
                  <Check size={15} /> Save Address
                </button>
              </form>
            )}

            <div className="saved-addresses-list">
              {addresses.map((addr) => (
                <div key={addr.id} className="saved-address-item">
                  <div className="saved-address-icon">
                    <MapPin size={17} />
                  </div>
                  <div className="saved-address-copy">
                    <strong>{addr.label}</strong>
                    <p>{addr.fullAddress}</p>
                    {addr.landmark && <span>Landmark: {addr.landmark}</span>}
                  </div>
                  <button
                    type="button"
                    className="btn-delete-addr"
                    onClick={() => {
                      removeAddress(addr.id);
                      addToast('Address removed.', 'info');
                    }}
                    aria-label="Remove address"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
