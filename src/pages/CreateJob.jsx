import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useJobs } from '../context/JobContext';
import {
    ArrowLeft,
    Building2,
    MapPin,
    Shield,
    PlusCircle,
    AlertCircle
} from 'lucide-react';
import './CreateJob.css';

export default function CreateJob() {
    const [name, setName] = useState('');
    const [address, setAddress] = useState('');
    const [insurer, setInsurer] = useState('');
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);

    const { user } = useAuth();
    const { createJob } = useJobs();
    const navigate = useNavigate();

    const validate = () => {
        const newErrors = {};

        if (!name.trim()) {
            newErrors.name = 'Job name is required';
        }

        if (!address.trim()) {
            newErrors.address = 'Address is required';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validate()) return;

        setLoading(true);
        try {
            const job = await createJob(user.id, user.email, {
                name: name.trim(),
                address: address.trim(),
                insurer: insurer.trim(),
            });

            navigate(`/jobs/${job.id}`);
        } catch (err) {
            setErrors({ submit: 'Failed to create job. Please try again.' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="create-job animate-fade-in">
            <button
                className="btn btn-ghost back-btn"
                onClick={() => navigate('/dashboard')}
            >
                <ArrowLeft size={20} />
                Back to Dashboard
            </button>

            <div className="create-job-container">
                <header className="create-job-header">
                    <div className="header-icon">
                        <PlusCircle size={32} />
                    </div>
                    <h1>Create New Job</h1>
                    <p>Enter the job details to generate a crew upload link</p>
                </header>

                <form onSubmit={handleSubmit} className="create-job-form card">
                    {errors.submit && (
                        <div className="form-error">
                            <AlertCircle size={18} />
                            <span>{errors.submit}</span>
                        </div>
                    )}

                    <div className="input-group">
                        <label className="input-label" htmlFor="name">
                            Job Name <span className="required">*</span>
                        </label>
                        <div className="input-with-icon">
                            <Building2 size={18} className="input-icon" />
                            <input
                                id="name"
                                type="text"
                                className={`input-field input-field-icon ${errors.name ? 'input-error' : ''}`}
                                placeholder="e.g., Smith Residence Roof"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                            />
                        </div>
                        {errors.name && (
                            <span className="input-error-message">{errors.name}</span>
                        )}
                    </div>

                    <div className="input-group">
                        <label className="input-label" htmlFor="address">
                            Property Address <span className="required">*</span>
                        </label>
                        <div className="input-with-icon">
                            <MapPin size={18} className="input-icon" />
                            <input
                                id="address"
                                type="text"
                                className={`input-field input-field-icon ${errors.address ? 'input-error' : ''}`}
                                placeholder="e.g., 123 Main St, Anytown, ST 12345"
                                value={address}
                                onChange={(e) => setAddress(e.target.value)}
                            />
                        </div>
                        {errors.address && (
                            <span className="input-error-message">{errors.address}</span>
                        )}
                    </div>

                    <div className="input-group">
                        <label className="input-label" htmlFor="insurer">
                            Insurance Company <span className="optional">(optional)</span>
                        </label>
                        <div className="input-with-icon">
                            <Shield size={18} className="input-icon" />
                            <input
                                id="insurer"
                                type="text"
                                className="input-field input-field-icon"
                                placeholder="e.g., State Farm, Allstate"
                                value={insurer}
                                onChange={(e) => setInsurer(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="form-actions">
                        <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={() => navigate('/dashboard')}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={loading}
                        >
                            {loading ? (
                                <span className="spinner" />
                            ) : (
                                <>
                                    <PlusCircle size={20} />
                                    Create Job
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
