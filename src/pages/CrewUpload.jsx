import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useJobs } from '../context/JobContext';
import { PHOTO_CATEGORIES } from '../types';
import { submitCrewUpload } from '../services/api';
import UploadSection from '../components/UploadSection';
import {
    MapPin,
    Building2,
    Send,
    CheckCircle2,
    AlertTriangle,
    Loader2
} from 'lucide-react';
import './CrewUpload.css';

export default function CrewUpload() {
    const { crewLink } = useParams();
    const { getJobByCrewLink, updateJobStatus } = useJobs();
    const [photosByCategory, setPhotosByCategory] = useState({});
    const [submitting, setSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [error, setError] = useState(null);

    const job = getJobByCrewLink(crewLink);

    // Initialize categories
    useEffect(() => {
        const initial = {};
        PHOTO_CATEGORIES.forEach(cat => {
            initial[cat.id] = [];
        });
        setPhotosByCategory(initial);
    }, []);

    const handleFilesChange = (categoryId, files) => {
        setPhotosByCategory(prev => ({
            ...prev,
            [categoryId]: files
        }));
    };

    const getTotalPhotos = () => {
        return Object.values(photosByCategory).reduce(
            (sum, files) => sum + files.length,
            0
        );
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const totalPhotos = getTotalPhotos();
        if (totalPhotos === 0) {
            setError('Please upload at least one photo before submitting');
            return;
        }

        setSubmitting(true);
        setError(null);

        try {
            const result = await submitCrewUpload(job.id, job.userEmail, photosByCategory);

            if (result.success) {
                // Use status from n8n response
                const newStatus = result.status || 'submitted';
                updateJobStatus(job.id, newStatus);
                setSubmitted(true);
            } else {
                throw new Error(result.error || 'Upload failed');
            }
        } catch (err) {
            setError('Failed to submit photos. Please try again.');
            console.error('Upload error:', err);
        } finally {
            setSubmitting(false);
        }
    };

    // Job not found
    if (!job) {
        return (
            <div className="crew-upload-error">
                <div className="error-card card">
                    <AlertTriangle size={48} className="error-icon" />
                    <h2>Invalid Upload Link</h2>
                    <p>
                        This upload link is invalid or has expired. Please contact your office
                        to get a new link.
                    </p>
                </div>
            </div>
        );
    }

    // Already submitted
    if (job.status !== 'pending' && !submitted) {
        return (
            <div className="crew-upload-complete">
                <div className="complete-card card">
                    <CheckCircle2 size={48} className="success-icon" />
                    <h2>Photos Already Submitted</h2>
                    <p>
                        Photos for this job have already been uploaded. If you need to make changes,
                        please contact your office.
                    </p>
                </div>
            </div>
        );
    }

    // Success screen
    if (submitted) {
        return (
            <div className="crew-upload-success animate-fade-in">
                <div className="success-card card">
                    <div className="success-animation">
                        <CheckCircle2 size={64} />
                    </div>
                    <h2>Photos Submitted Successfully!</h2>
                    <p>
                        Your photos have been received and are being processed.
                        The office will be notified when the supplement packet is ready.
                    </p>
                    <div className="success-summary">
                        <span className="summary-count">{getTotalPhotos()}</span>
                        <span>photos uploaded</span>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="crew-upload animate-fade-in">
            {/* Job Info Header */}
            <div className="job-info card">
                <h2>Upload Photos</h2>
                <div className="job-details">
                    <div className="detail-item">
                        <Building2 size={18} />
                        <span>{job.name}</span>
                    </div>
                    <div className="detail-item">
                        <MapPin size={18} />
                        <span>{job.address}</span>
                    </div>
                </div>
            </div>

            {/* Instructions */}
            <div className="upload-instructions">
                <p>
                    Upload photos for each category below. You can drag and drop files or
                    use your camera to take photos directly.
                </p>
            </div>

            {/* Upload Form */}
            <form onSubmit={handleSubmit} className="upload-form">
                <div className="upload-sections">
                    {PHOTO_CATEGORIES.map(category => (
                        <UploadSection
                            key={category.id}
                            category={category}
                            files={photosByCategory[category.id] || []}
                            onFilesChange={(files) => handleFilesChange(category.id, files)}
                            disabled={submitting}
                        />
                    ))}
                </div>

                {error && (
                    <div className="upload-error">
                        <AlertTriangle size={18} />
                        <span>{error}</span>
                    </div>
                )}

                {/* Submit Section */}
                <div className="submit-section card">
                    <div className="submit-info">
                        <span className="photo-count">
                            {getTotalPhotos()} photo{getTotalPhotos() !== 1 ? 's' : ''} selected
                        </span>
                    </div>
                    <button
                        type="submit"
                        className="btn btn-primary btn-lg submit-btn"
                        disabled={submitting || getTotalPhotos() === 0}
                    >
                        {submitting ? (
                            <>
                                <Loader2 size={20} className="spinning" />
                                Uploading...
                            </>
                        ) : (
                            <>
                                <Send size={20} />
                                Submit Photos
                            </>
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
}
