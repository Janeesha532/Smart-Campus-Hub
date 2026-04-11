import React, { useState, useRef, useEffect } from 'react';
import { Upload, X } from 'lucide-react';

const MAX_FILES = 3;
const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const AttachmentUploader = ({ onFilesChange, initialFiles = [] }) => {
  const [files, setFiles] = useState(initialFiles);
  const [errors, setErrors] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const [previewUrls, setPreviewUrls] = useState([]);
  const fileInputRef = useRef(null);

  useEffect(() => {
    const urls = files.map((f) => URL.createObjectURL(f));
    setPreviewUrls(urls);
    return () => urls.forEach((u) => URL.revokeObjectURL(u));
  }, [files]);

  const validateFile = (file) => {
    if (!ALLOWED_TYPES.includes(file.type)) {
      return 'Only JPEG, PNG, or WebP images';
    }
    if (file.size > MAX_FILE_SIZE) {
      return 'File must be under 5MB';
    }
    return null;
  };

  const addFiles = (newFiles) => {
    setErrors([]);
    const newErrors = [];

    if (files.length + newFiles.length > MAX_FILES) {
      newErrors.push(`Maximum ${MAX_FILES} images allowed`);
      setErrors(newErrors);
      return;
    }

    const validFiles = [];
    for (const file of newFiles) {
      const err = validateFile(file);
      if (err) {
        newErrors.push(`${file.name}: ${err}`);
      } else {
        validFiles.push(file);
      }
    }

    if (newErrors.length > 0) {
      setErrors(newErrors);
    }

    if (validFiles.length > 0) {
      const updatedFiles = [...files, ...validFiles];
      setFiles(updatedFiles);
      onFilesChange?.(updatedFiles);
    }
  };

  const removeFile = (index, e) => {
    e?.stopPropagation();
    const updatedFiles = files.filter((_, i) => i !== index);
    setFiles(updatedFiles);
    setErrors([]);
    onFilesChange?.(updatedFiles);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    addFiles(Array.from(e.dataTransfer.files || []));
  };

  const handleFileInput = (e) => {
    addFiles(Array.from(e.target.files || []));
    e.target.value = '';
  };

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const dropZoneStyle = {
    border: `2px dashed ${isDragging ? '#6366f1' : '#cbd5e1'}`,
    borderRadius: '16px',
    padding: '28px 20px',
    textAlign: 'center',
    cursor: 'pointer',
    background: isDragging ? 'linear-gradient(135deg, #eef2ff 0%, #f5f3ff 100%)' : '#fafafa',
    transition: 'border-color 0.2s ease, background 0.2s ease',
  };

  return (
    <div style={{ width: '100%' }}>
      <div
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            fileInputRef.current?.click();
          }
        }}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        style={dropZoneStyle}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp"
          onChange={handleFileInput}
          style={{ display: 'none' }}
        />
        <div
          style={{
            width: '56px',
            height: '56px',
            margin: '0 auto 14px',
            borderRadius: '14px',
            background: 'linear-gradient(135deg, #eef2ff, #e0e7ff)',
            border: '1px solid #c7d2fe',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Upload size={26} color="#4f46e5" strokeWidth={2} />
        </div>
        <p style={{ margin: 0, fontSize: '0.9375rem', color: '#475569' }}>
          <span style={{ fontWeight: 700, color: '#4f46e5' }}>Click to upload</span>
          {' '}or drag images here
        </p>
        <p style={{ margin: '8px 0 0', fontSize: '0.75rem', color: '#94a3b8' }}>
          JPEG, PNG, WebP · up to 5MB each · max {MAX_FILES} files
        </p>
      </div>

      {errors.length > 0 && (
        <div style={{ marginTop: '12px' }}>
          {errors.map((err, index) => (
            <p key={index} style={{ margin: '4px 0', fontSize: '0.8125rem', color: '#dc2626' }}>
              {err}
            </p>
          ))}
        </div>
      )}

      {files.length > 0 && (
        <div
          style={{
            marginTop: '20px',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))',
            gap: '14px',
          }}
        >
          {files.map((file, index) => (
            <div key={`${file.name}-${index}`} style={{ position: 'relative' }}>
              <div
                style={{
                  aspectRatio: '1',
                  borderRadius: '12px',
                  overflow: 'hidden',
                  background: '#f1f5f9',
                  border: '1px solid #e2e8f0',
                }}
              >
                {previewUrls[index] ? (
                  <img
                    src={previewUrls[index]}
                    alt=""
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                ) : (
                  <div style={{ width: '100%', height: '100%', background: '#e2e8f0' }} />
                )}
              </div>
              <button
                type="button"
                onClick={(e) => removeFile(index, e)}
                style={{
                  position: 'absolute',
                  top: '-6px',
                  right: '-6px',
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  border: 'none',
                  background: 'linear-gradient(135deg, #ef4444, #dc2626)',
                  color: '#fff',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 4px 12px rgba(220, 38, 38, 0.4)',
                }}
                aria-label="Remove image"
              >
                <X size={16} strokeWidth={2.5} />
              </button>
              <p
                style={{
                  margin: '6px 0 0',
                  fontSize: '10px',
                  color: '#64748b',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {file.name}
              </p>
              <p style={{ margin: 0, fontSize: '10px', color: '#94a3b8' }}>{formatFileSize(file.size)}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AttachmentUploader;
