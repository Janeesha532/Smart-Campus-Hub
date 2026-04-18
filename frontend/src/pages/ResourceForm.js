import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { resourceService } from '../services/api';
import { 
  School, 
  FlaskConical, 
  Users, 
  Cpu, 
  FolderOpen, 
  ClipboardList, 
  Building2, 
  Settings, 
  Clock,
  X,
  Loader2,
  Save,
  Sparkles,
  Pencil,
  Plus,
  CheckCircle2,
  XCircle,
  Projector,
  Snowflake,
  TrendingDown,
  DollarSign,
  Calendar
} from 'lucide-react';
import { useToast } from '../components/Toast';

const RESOURCE_TYPES = [
  { value: 'LECTURE_HALL', label: 'Lecture Hall', Icon: School, color: '#3b82f6', bgColor: '#dbeafe' },
  { value: 'LAB', label: 'Laboratory', Icon: FlaskConical, color: '#ec4899', bgColor: '#fce7f3' },
  { value: 'MEETING_ROOM', label: 'Meeting Room', Icon: Users, color: '#22c55e', bgColor: '#dcfce7' },
  { value: 'EQUIPMENT', label: 'Equipment', Icon: Cpu, color: '#f59e0b', bgColor: '#fef3c7' },
];

const ResourceForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { success, error: showError } = useToast();
  const isEdit = !!id;
  
  const [formData, setFormData] = useState({
    name: '',
    type: 'LECTURE_HALL',
    capacity: '',
    location: '',
    status: 'ACTIVE',
    availabilityStart: '08:00',
    availabilityEnd: '18:00',
    // Room fields
    building: '',
    floor: '',
    roomNumber: '',
    hasProjector: false,
    hasAC: false,
    // Equipment fields
    quantity: '',
    storageLocation: '',
    brand: '',
    model: '',
    // Depreciation fields
    purchaseCost: '',
    purchaseDate: '',
    usefulLifeYears: '',
    salvageValue: '',
    depreciationMethod: 'STRAIGHT_LINE',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [errors, setErrors] = useState({});

  const isRoomType = formData.type === 'LECTURE_HALL' || formData.type === 'LAB' || formData.type === 'MEETING_ROOM';
  const isEquipmentType = formData.type === 'EQUIPMENT';

  useEffect(() => {
    if (isEdit) {
      fetchResource();
    }
  }, [id]);

  // Reset fields when type changes
  useEffect(() => {
    const newType = formData.type;
    const isNowRoom = newType === 'LECTURE_HALL' || newType === 'LAB' || newType === 'MEETING_ROOM';
    const isNowEquipment = newType === 'EQUIPMENT';
    
    setFormData((prev) => ({
      ...prev,
      ...(isNowEquipment && {
        building: '',
        floor: '',
        roomNumber: '',
        hasProjector: false,
        hasAC: false,
        capacity: '',
      }),
      ...(isNowRoom && {
        quantity: '',
        storageLocation: '',
        brand: '',
        model: '',
      }),
    }));
  }, [formData.type]);

  const fetchResource = async () => {
    try {
      const response = await resourceService.getById(id);
      console.log('Fetch resource response:', response.data);
      // Backend returns ResourceResponseDTO directly, not wrapped
      const data = response.data.data || response.data;
      if (data) {
        setFormData({
          name: data.name || '',
          type: data.type || 'LECTURE_HALL',
          capacity: data.capacity || '',
          location: data.location || '',
          status: data.status || 'ACTIVE',
          availabilityStart: data.availabilityStart || '08:00',
          availabilityEnd: data.availabilityEnd || '18:00',
          building: data.building || '',
          floor: data.floor || '',
          roomNumber: data.roomNumber || '',
          hasProjector: data.hasProjector || false,
          hasAC: data.hasAC || false,
          quantity: data.quantity || '',
          storageLocation: data.storageLocation || '',
          brand: data.brand || '',
          model: data.model || '',
          // Depreciation fields
          purchaseCost: data.purchaseCost ? parseFloat(data.purchaseCost) : '',
          purchaseDate: data.purchaseDate || '',
          usefulLifeYears: data.usefulLifeYears || '',
          salvageValue: data.salvageValue ? parseFloat(data.salvageValue) : '',
          depreciationMethod: data.depreciationMethod || 'STRAIGHT_LINE',
        });
      }
    } catch (err) {
      console.error('Failed to load resource:', err);
      setError('Failed to load resource');
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    const newValue = type === 'checkbox' ? checked : value;
    setFormData({
      ...formData,
      [name]: newValue
    });
    if (errors[name]) {
      setErrors({ ...errors, [name]: undefined });
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.location.trim()) newErrors.location = 'Location is required';
    if (formData.availabilityStart >= formData.availabilityEnd) {
      newErrors.availabilityEnd = 'End time must be after start time';
    }
    if (isRoomType) {
      if (formData.capacity && (isNaN(formData.capacity) || formData.capacity < 1)) {
        newErrors.capacity = 'Capacity must be at least 1';
      }
    }
    if (isEquipmentType) {
      if (!formData.quantity || isNaN(formData.quantity) || formData.quantity < 1) {
        newErrors.quantity = 'Quantity is required and must be at least 1';
      }
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    
    setLoading(true);
    setError('');

    try {
      const dataToSubmit = {
        ...formData,
        capacity: formData.capacity ? parseInt(formData.capacity, 10) : null,
        floor: formData.floor ? parseInt(formData.floor, 10) : null,
        quantity: formData.quantity ? parseInt(formData.quantity, 10) : null,
        // Depreciation fields
        purchaseCost: formData.purchaseCost ? parseFloat(formData.purchaseCost) : null,
        usefulLifeYears: formData.usefulLifeYears ? parseInt(formData.usefulLifeYears, 10) : null,
        salvageValue: formData.salvageValue ? parseFloat(formData.salvageValue) : null,
      };
      
      if (isEdit) {
        await resourceService.update(id, dataToSubmit);
        success(`Resource "${formData.name}" updated successfully!`);
      } else {
        await resourceService.create(dataToSubmit);
        success(`Resource "${formData.name}" created successfully!`);
      }
      navigate('/resources');
    } catch (err) {
      const errorMsg = err.response?.data?.message || err.message || 'Failed to save resource';
      showError(errorMsg);
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const currentType = RESOURCE_TYPES.find(t => t.value === formData.type);

  const inputStyles = {
    padding: '14px 18px',
    borderRadius: '12px',
    border: '2px solid #e2e8f0',
    fontSize: '15px',
    width: '100%',
    outline: 'none',
    transition: 'all 0.2s',
    backgroundColor: 'white',
    color: '#1e293b'
  };

  const errorInputStyles = {
    ...inputStyles,
    borderColor: '#ef4444',
    backgroundColor: '#fef2f2'
  };

  const labelStyles = {
    fontSize: '13px',
    fontWeight: '600',
    color: '#475569',
    marginBottom: '8px',
    display: 'block',
    textTransform: 'uppercase',
    letterSpacing: '0.5px'
  };

  const sectionStyles = {
    background: 'white',
    borderRadius: '16px',
    padding: '28px',
    marginBottom: '24px',
    border: '1px solid #e2e8f0'
  };

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}>
      {/* Hero */}
      <div style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', padding: '50px 20px 70px', textAlign: 'center' }}>
        <h1 style={{ fontSize: '36px', fontWeight: '800', color: 'white', margin: '0 0 12px', textShadow: '0 2px 10px rgba(0,0,0,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '16px' }}>
          {isEdit ? <><Pencil size={40} /> Edit Resource</> : <><Plus size={40} /> Create New Resource</>}
        </h1>
        <p style={{ fontSize: '16px', color: 'rgba(255,255,255,0.9)', margin: 0 }}>
          {isEdit ? 'Update resource details and configuration' : 'Add a new facility or equipment to the catalogue'}
        </p>
      </div>

      {/* Form Container */}
      <div style={{ maxWidth: '900px', margin: '-40px auto 60px', padding: '0 20px', position: 'relative', zIndex: 10 }}>
        
        {error && (
          <div style={{ display: 'flex', alignItems: 'center', padding: '16px 20px', background: '#fee2e2', color: '#dc2626', borderRadius: '12px', marginBottom: '20px', fontSize: '14px', fontWeight: '500' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ marginRight: '10px' }}>
              <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
            {error}
            <button style={{ marginLeft: 'auto', background: 'none', border: 'none', color: '#dc2626', fontSize: '20px', cursor: 'pointer', display: 'flex', alignItems: 'center' }} onClick={() => setError('')}>
              <X size={20} />
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Resource Type Selector */}
          <div style={sectionStyles}>
            <h2 style={{ fontSize: '18px', fontWeight: '700', color: '#1e293b', margin: '0 0 20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <FolderOpen size={24} /> Resource Type
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
              {RESOURCE_TYPES.map((type) => (
                <div
                  key={type.value}
                  onClick={() => setFormData({ ...formData, type: type.value })}
                  style={{
                    padding: '20px',
                    borderRadius: '16px',
                    border: `3px solid ${formData.type === type.value ? type.color : 'transparent'}`,
                    backgroundColor: formData.type === type.value ? type.bgColor : '#f8fafc',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    boxShadow: formData.type === type.value ? `0 8px 25px ${type.color}30` : 'none'
                  }}
                  onMouseEnter={(e) => {
                    if (formData.type !== type.value) {
                      e.currentTarget.style.backgroundColor = '#f1f5f9';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (formData.type !== type.value) {
                      e.currentTarget.style.backgroundColor = '#f8fafc';
                    }
                  }}
                >
                  <div style={{ marginBottom: '12px' }}>
                    <type.Icon size={32} color={formData.type === type.value ? type.color : '#64748b'} />
                  </div>
                  <div style={{ fontSize: '16px', fontWeight: '700', color: formData.type === type.value ? type.color : '#475569' }}>
                    {type.label}
                  </div>
                  {formData.type === type.value && (
                    <div style={{ marginTop: '8px', fontSize: '12px', color: type.color, fontWeight: '600', display: 'flex', alignItems: 'center', gap: '4px', justifyContent: 'center' }}>
                      <CheckCircle2 size={14} /> Selected
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Basic Info */}
          <div style={sectionStyles}>
            <h2 style={{ fontSize: '18px', fontWeight: '700', color: '#1e293b', margin: '0 0 24px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <ClipboardList size={24} /> Basic Information
            </h2>
            
            <div style={{ marginBottom: '24px' }}>
              <label style={labelStyles}>Resource Name *</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="e.g., Conference Room A"
                style={errors.name ? errorInputStyles : inputStyles}
              />
              {errors.name && <span style={{ color: '#ef4444', fontSize: '13px', marginTop: '6px', display: 'block' }}>{errors.name}</span>}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '24px' }}>
              <div>
                <label style={labelStyles}>Status</label>
                <select name="status" value={formData.status} onChange={handleChange} style={inputStyles}>
                  <option value="ACTIVE">
                    Active
                  </option>
                  <option value="UNAVAILABLE">Unavailable</option>
                  <option value="MAINTENANCE">Maintenance</option>
                </select>
              </div>
              <div>
                <label style={labelStyles}>General Location *</label>
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  placeholder={isRoomType ? "e.g., Main Campus" : "e.g., Storage Room A"}
                  style={errors.location ? errorInputStyles : inputStyles}
                />
                {errors.location && <span style={{ color: '#ef4444', fontSize: '13px', marginTop: '6px', display: 'block' }}>{errors.location}</span>}
              </div>
            </div>
          </div>

          {/* Room Specific Fields */}
          {isRoomType && (
            <div style={{ ...sectionStyles, borderLeft: `4px solid ${currentType?.color || '#3b82f6'}` }}>
              <h2 style={{ fontSize: '18px', fontWeight: '700', color: '#1e293b', margin: '0 0 24px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Building2 size={24} /> Room Details
              </h2>
              
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '24px', marginBottom: '24px' }}>
                <div>
                  <label style={labelStyles}>Building</label>
                  <input type="text" name="building" value={formData.building} onChange={handleChange} placeholder="e.g., Building A" style={inputStyles} />
                </div>
                <div>
                  <label style={labelStyles}>Floor</label>
                  <input type="number" name="floor" value={formData.floor} onChange={handleChange} min="0" placeholder="e.g., 1" style={inputStyles} />
                </div>
                <div>
                  <label style={labelStyles}>Room Number</label>
                  <input type="text" name="roomNumber" value={formData.roomNumber} onChange={handleChange} placeholder="e.g., 101" style={inputStyles} />
                </div>
              </div>

              <div>
                <label style={labelStyles}>Capacity *</label>
                <input
                  type="number"
                  name="capacity"
                  value={formData.capacity}
                  onChange={handleChange}
                  min="1"
                  placeholder="e.g., 50"
                  style={errors.capacity ? errorInputStyles : inputStyles}
                />
                {errors.capacity && <span style={{ color: '#ef4444', fontSize: '13px', marginTop: '6px', display: 'block' }}>{errors.capacity}</span>}
              </div>

              <div style={{ display: 'flex', gap: '24px', marginTop: '24px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer', padding: '16px 20px', background: formData.hasProjector ? '#dbeafe' : '#f8fafc', borderRadius: '12px', border: `2px solid ${formData.hasProjector ? '#3b82f6' : '#e2e8f0'}`, transition: 'all 0.2s' }}>
                  <input type="checkbox" name="hasProjector" checked={formData.hasProjector} onChange={handleChange} style={{ width: '20px', height: '20px', accentColor: '#3b82f6' }} />
                  <span style={{ fontSize: '15px', fontWeight: '600', color: formData.hasProjector ? '#1e40af' : '#475569', display: 'flex', alignItems: 'center', gap: '6px' }}><Projector size={18} /> Has Projector</span>
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer', padding: '16px 20px', background: formData.hasAC ? '#dbeafe' : '#f8fafc', borderRadius: '12px', border: `2px solid ${formData.hasAC ? '#3b82f6' : '#e2e8f0'}`, transition: 'all 0.2s' }}>
                  <input type="checkbox" name="hasAC" checked={formData.hasAC} onChange={handleChange} style={{ width: '20px', height: '20px', accentColor: '#3b82f6' }} />
                  <span style={{ fontSize: '15px', fontWeight: '600', color: formData.hasAC ? '#1e40af' : '#475569', display: 'flex', alignItems: 'center', gap: '6px' }}><Snowflake size={18} /> Has AC</span>
                </label>
              </div>
            </div>
          )}

          {/* Equipment Specific Fields */}
          {isEquipmentType && (
            <div style={{ ...sectionStyles, borderLeft: '4px solid #f59e0b' }}>
              <h2 style={{ fontSize: '18px', fontWeight: '700', color: '#1e293b', margin: '0 0 24px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Settings size={24} /> Equipment Details
              </h2>
              
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '24px', marginBottom: '24px' }}>
                <div>
                  <label style={labelStyles}>Quantity *</label>
                  <input
                    type="number"
                    name="quantity"
                    value={formData.quantity}
                    onChange={handleChange}
                    min="1"
                    placeholder="e.g., 10"
                    style={errors.quantity ? errorInputStyles : inputStyles}
                  />
                  {errors.quantity && <span style={{ color: '#ef4444', fontSize: '13px', marginTop: '6px', display: 'block' }}>{errors.quantity}</span>}
                </div>
                <div>
                  <label style={labelStyles}>Brand</label>
                  <input type="text" name="brand" value={formData.brand} onChange={handleChange} placeholder="e.g., Dell" style={inputStyles} />
                </div>
                <div>
                  <label style={labelStyles}>Model</label>
                  <input type="text" name="model" value={formData.model} onChange={handleChange} placeholder="e.g., OptiPlex 7090" style={inputStyles} />
                </div>
              </div>

              <div>
                <label style={labelStyles}>Storage Location</label>
                <input type="text" name="storageLocation" value={formData.storageLocation} onChange={handleChange} placeholder="e.g., Cabinet B, Shelf 3" style={inputStyles} />
              </div>
            </div>
          )}

          {/* Depreciation Details Section */}
          <div style={{ ...sectionStyles, borderLeft: '4px solid #8b5cf6' }}>
            <h2 style={{ fontSize: '18px', fontWeight: '700', color: '#1e293b', margin: '0 0 24px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <TrendingDown size={24} /> Asset Depreciation (Optional)
            </h2>
            <p style={{ fontSize: '13px', color: '#64748b', marginBottom: '24px', fontStyle: 'italic' }}>
              📊 Track asset value over time using straight-line depreciation. The system will automatically calculate current value and flag resources needing maintenance if value drops below 20%.
            </p>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '24px' }}>
              <div>
                <label style={labelStyles}>
                  <DollarSign size={14} style={{ display: 'inline', marginRight: '4px' }} /> Purchase Cost
                </label>
                <input
                  type="number"
                  name="purchaseCost"
                  value={formData.purchaseCost}
                  onChange={handleChange}
                  step="0.01"
                  min="0"
                  placeholder="e.g., 5000.00"
                  style={inputStyles}
                />
              </div>

              <div>
                <label style={labelStyles}>
                  <Calendar size={14} style={{ display: 'inline', marginRight: '4px' }} /> Purchase Date
                </label>
                <input
                  type="date"
                  name="purchaseDate"
                  value={formData.purchaseDate}
                  onChange={handleChange}
                  style={inputStyles}
                />
              </div>

              <div>
                <label style={labelStyles}>Useful Life (Years)</label>
                <input
                  type="number"
                  name="usefulLifeYears"
                  value={formData.usefulLifeYears}
                  onChange={handleChange}
                  min="1"
                  placeholder="e.g., 5"
                  style={inputStyles}
                />
              </div>

              <div>
                <label style={labelStyles}>Salvage Value</label>
                <input
                  type="number"
                  name="salvageValue"
                  value={formData.salvageValue}
                  onChange={handleChange}
                  step="0.01"
                  min="0"
                  placeholder="e.g., 500.00"
                  style={inputStyles}
                />
              </div>

              <div>
                <label style={labelStyles}>Depreciation Method</label>
                <select
                  name="depreciationMethod"
                  value={formData.depreciationMethod}
                  onChange={handleChange}
                  style={inputStyles}
                >
                  <option value="STRAIGHT_LINE">Straight-Line</option>
                </select>
              </div>
            </div>

            {/* Depreciation Info Box */}
            {formData.purchaseCost && formData.purchaseDate && formData.usefulLifeYears && (
              <div style={{ marginTop: '20px', padding: '16px', background: '#f3e8ff', borderRadius: '12px', borderLeft: '4px solid #8b5cf6' }}>
                <p style={{ margin: '0 0 12px', fontSize: '13px', color: '#6d28d9', fontWeight: '600' }}>
                  💡 Depreciation Formula:
                </p>
                <code style={{ fontSize: '12px', color: '#5b21b6', lineHeight: '1.6', display: 'block' }}>
                  Annual Depreciation = (Purchase Cost - Salvage Value) / Useful Life Years<br />
                  Current Value = Purchase Cost - (Years Used × Annual Depreciation)
                </code>
              </div>
            )}
          </div>

          {/* Availability - Only for rooms */}
          {!isEquipmentType && (
            <div style={sectionStyles}>
              <h2 style={{ fontSize: '18px', fontWeight: '700', color: '#1e293b', margin: '0 0 24px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Clock size={24} /> Availability Hours
              </h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '24px' }}>
                <div>
                  <label style={labelStyles}>Available From *</label>
                  <input type="time" name="availabilityStart" value={formData.availabilityStart} onChange={handleChange} style={inputStyles} />
                </div>
                <div>
                  <label style={labelStyles}>Available To *</label>
                  <input type="time" name="availabilityEnd" value={formData.availabilityEnd} onChange={handleChange} style={errors.availabilityEnd ? errorInputStyles : inputStyles} />
                  {errors.availabilityEnd && <span style={{ color: '#ef4444', fontSize: '13px', marginTop: '6px', display: 'block' }}>{errors.availabilityEnd}</span>}
                </div>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', marginTop: '40px' }}>
            <button
              type="button"
              onClick={() => navigate('/resources')}
              style={{
                padding: '16px 32px',
                borderRadius: '14px',
                border: '2px solid #e2e8f0',
                backgroundColor: 'white',
                color: '#64748b',
                fontSize: '16px',
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'all 0.2s',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
              onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#cbd5e1'; e.currentTarget.style.color = '#475569'; }}
              onMouseLeave={(e) => { e.currentTarget.style.borderColor = '#e2e8f0'; e.currentTarget.style.color = '#64748b'; }}
            >
              <X size={18} /> Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              style={{
                padding: '16px 48px',
                borderRadius: '14px',
                border: 'none',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white',
                fontSize: '16px',
                fontWeight: '700',
                cursor: loading ? 'not-allowed' : 'pointer',
                opacity: loading ? 0.7 : 1,
                boxShadow: '0 8px 25px rgba(102, 126, 234, 0.35)',
                transition: 'all 0.2s',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
              onMouseEnter={(e) => { if (!loading) { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 12px 35px rgba(102, 126, 234, 0.45)'; }}}
              onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 8px 25px rgba(102, 126, 234, 0.35)'; }}
            >
              {loading ? <><Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} /> Saving...</> : (isEdit ? <><Save size={18} /> Update Resource</> : <><Sparkles size={18} /> Create Resource</>)}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ResourceForm;

// Add CSS animation for spinner
const styleSheet = document.createElement('style');
styleSheet.textContent = `
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`;
document.head.appendChild(styleSheet);
