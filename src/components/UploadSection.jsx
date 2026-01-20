import { useState, useRef, useCallback } from 'react';
import {
    Upload,
    Camera,
    X,
    Image as ImageIcon,
    ChevronDown,
    ChevronUp,
    Check
} from 'lucide-react';
import './UploadSection.css';

export default function UploadSection({
    category,
    files,
    onFilesChange,
    disabled = false
}) {
    const [isExpanded, setIsExpanded] = useState(true);
    const [isDragging, setIsDragging] = useState(false);
    const fileInputRef = useRef(null);
    const cameraInputRef = useRef(null);

    const handleDragEnter = useCallback((e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!disabled) setIsDragging(true);
    }, [disabled]);

    const handleDragLeave = useCallback((e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
    }, []);

    const handleDragOver = useCallback((e) => {
        e.preventDefault();
        e.stopPropagation();
    }, []);

    const handleDrop = useCallback((e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);

        if (disabled) return;

        const droppedFiles = Array.from(e.dataTransfer.files).filter(
            file => file.type.startsWith('image/')
        );

        if (droppedFiles.length > 0) {
            onFilesChange([...files, ...droppedFiles]);
        }
    }, [disabled, files, onFilesChange]);

    const handleFileSelect = (e) => {
        const selectedFiles = Array.from(e.target.files);
        if (selectedFiles.length > 0) {
            onFilesChange([...files, ...selectedFiles]);
        }
        e.target.value = '';
    };

    const removeFile = (index) => {
        const updated = files.filter((_, i) => i !== index);
        onFilesChange(updated);
    };

    const getPreviewUrl = (file) => {
        return URL.createObjectURL(file);
    };

    return (
        <div className={`upload-section ${isExpanded ? 'expanded' : ''}`}>
            <button
                type="button"
                className="section-header"
                onClick={() => setIsExpanded(!isExpanded)}
            >
                <div className="section-title">
                    <div className={`section-icon ${files.length > 0 ? 'has-files' : ''}`}>
                        {files.length > 0 ? <Check size={18} /> : <ImageIcon size={18} />}
                    </div>
                    <div>
                        <h3>{category.label}</h3>
                        <p>{category.description}</p>
                    </div>
                </div>
                <div className="section-meta">
                    {files.length > 0 && (
                        <span className="file-count">{files.length} photo{files.length !== 1 ? 's' : ''}</span>
                    )}
                    {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                </div>
            </button>

            {isExpanded && (
                <div className="section-content">
                    {/* Drop Zone */}
                    <div
                        className={`drop-zone ${isDragging ? 'dragging' : ''} ${disabled ? 'disabled' : ''}`}
                        onDragEnter={handleDragEnter}
                        onDragLeave={handleDragLeave}
                        onDragOver={handleDragOver}
                        onDrop={handleDrop}
                    >
                        <div className="drop-zone-content">
                            <Upload size={32} className="drop-icon" />
                            <p className="drop-text">Drag photos here or</p>
                            <div className="upload-buttons">
                                <button
                                    type="button"
                                    className="btn btn-secondary"
                                    onClick={() => fileInputRef.current?.click()}
                                    disabled={disabled}
                                >
                                    <Upload size={18} />
                                    Choose Files
                                </button>
                                <button
                                    type="button"
                                    className="btn btn-secondary camera-btn"
                                    onClick={() => cameraInputRef.current?.click()}
                                    disabled={disabled}
                                >
                                    <Camera size={18} />
                                    Take Photo
                                </button>
                            </div>
                        </div>

                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            multiple
                            onChange={handleFileSelect}
                            className="hidden-input"
                            disabled={disabled}
                        />
                        <input
                            ref={cameraInputRef}
                            type="file"
                            accept="image/*"
                            capture="environment"
                            onChange={handleFileSelect}
                            className="hidden-input"
                            disabled={disabled}
                        />
                    </div>

                    {/* File Previews */}
                    {files.length > 0 && (
                        <div className="file-previews">
                            {files.map((file, index) => (
                                <div key={`${file.name}-${index}`} className="preview-item">
                                    <img
                                        src={getPreviewUrl(file)}
                                        alt={file.name}
                                        className="preview-image"
                                    />
                                    <button
                                        type="button"
                                        className="remove-btn"
                                        onClick={() => removeFile(index)}
                                        disabled={disabled}
                                        aria-label="Remove photo"
                                    >
                                        <X size={16} />
                                    </button>
                                    <span className="preview-name">{file.name}</span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
