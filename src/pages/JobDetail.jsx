import { useParams, useNavigate, Link } from 'react-router-dom';
import { useJobs } from '../context/JobContext';
import { JOB_STATUS_LABELS } from '../types';
import { getJobStatus, generatePacket } from '../services/api';
import {
    ArrowLeft,
    FileText,
    MapPin,
    Shield,
    Calendar,
    Link as LinkIcon,
    Download,
    Copy,
    Check,
    Clock,
    Loader2,
    CheckCircle2,
    Archive,
    ExternalLink,
    RefreshCw,
    FileCheck
} from 'lucide-react';
import { useState, useEffect } from 'react';
import './JobDetail.css';

export default function JobDetail() {
    const { jobId } = useParams();
    const navigate = useNavigate();
    const { getJobById, updateJobStatus, loading: contextLoading } = useJobs();
    const [copied, setCopied] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const [generating, setGenerating] = useState(false);
    const [remoteJob, setRemoteJob] = useState(null);

    // Combine context data (fast/offline) with remote data (fresh)
    const contextJob = getJobById(jobId);
    const job = remoteJob || contextJob;

    // Fetch fresh data from BigQuery on mount
    useEffect(() => {
        const fetchJob = async () => {
            try {
                const result = await getJobStatus(jobId);
                console.log('[JobDetail] Job from BigQuery:', result);

                if (result && result.id) {
                    setRemoteJob(result);
                    // Also update context so other components see fresh status
                    updateJobStatus(jobId, result.status, {
                        pdfUrl: result.pdfUrl,
                        zipUrl: result.zipUrl
                    });
                }
            } catch (error) {
                console.error('Failed to fetch job:', error);
            }
        };

        fetchJob();
    }, [jobId]);

    const handleRefreshStatus = async () => {
        setRefreshing(true);
        try {
            const result = await getJobStatus(jobId);
            console.log('[JobDetail] Job from BigQuery:', result);

            if (result && result.id) {
                // Update local context with fresh data from BigQuery
                updateJobStatus(jobId, result.status, {
                    pdfUrl: result.pdfUrl,
                    zipUrl: result.zipUrl,
                });

                setRemoteJob(result);
                console.log('[JobDetail] State updated with:', result);
            } else {
                console.error('Failed to fetch job from database');
            }
        } catch (error) {
            console.error('Failed to refresh status:', error);
            alert('Failed to refresh - check console');
        } finally {
            setRefreshing(false);
        }
    };

    if (contextLoading && !job) {
        return <div className="loading">Loading...</div>;
    }

    if (!job) {
        return (
            <div className="job-not-found card">
                <h2>Job Not Found</h2>
                <p>The job you're looking for doesn't exist or has been removed.</p>
                <Link to="/dashboard" className="btn btn-primary">
                    Back to Dashboard
                </Link>
            </div>
        );
    }

    const crewLink = `${window.location.origin}/upload/${job.crewUploadLink}`;

    const copyToClipboard = async () => {
        try {
            await navigator.clipboard.writeText(crewLink);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            console.error('Failed to copy:', err);
        }
    };

    const handleGeneratePacket = async () => {
        if (!confirm('Generate supplement packet? This will create a PDF and ZIP file with all job photos.')) {
            return;
        }

        setGenerating(true);
        try {
            const result = await generatePacket(job.id, {
                name: job.name,
                address: job.address,
                insurer: job.insurer,
                userEmail: job.userEmail,
            });

            if (result.success) {
                // Update context
                updateJobStatus(job.id, 'completed', {
                    pdfUrl: result.pdfUrl,
                    zipUrl: result.zipUrl,
                });

                // Update local state for immediate UI refresh
                setRemoteJob({
                    ...job,
                    status: 'completed',
                    pdfUrl: result.pdfUrl,
                    zipUrl: result.zipUrl
                });

                console.log('[JobDetail] Packet generated successfully:', result);
            } else {
                alert(`Failed to generate packet: ${result.error}`);
            }
        } catch (error) {
            console.error('Failed to generate packet:', error);
            alert('Failed to generate packet - check console');
        } finally {
            setGenerating(false);
        }
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'pending':
                return <Clock size={20} />;
            case 'submitted':
                return <CheckCircle2 size={20} />;
            case 'completed':
                return <CheckCircle2 size={20} />;
            default:
                return null;
        }
    };

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString('en-US', {
            weekday: 'long',
            month: 'long',
            day: 'numeric',
            year: 'numeric'
        });
    };

    return (
        <div className="job-detail animate-fade-in">
            <button
                className="btn btn-ghost back-btn"
                onClick={() => navigate('/dashboard')}
            >
                <ArrowLeft size={20} />
                Back to Dashboard
            </button>

            <div className="job-detail-header">
                <div className="job-detail-icon">
                    <FileText size={32} />
                </div>
                <div className="job-detail-title">
                    <h1>{job.name}</h1>
                    <div className="status-row">
                        <span className={`badge badge-lg badge-${job.status}`}>
                            {getStatusIcon(job.status)}
                            {JOB_STATUS_LABELS[job.status]}
                        </span>
                        <button
                            className="btn btn-secondary btn-sm"
                            onClick={handleRefreshStatus}
                            disabled={refreshing}
                        >
                            <RefreshCw size={16} className={refreshing ? 'spinning' : ''} />
                            {refreshing ? 'Refreshing...' : 'Refresh Status'}
                        </button>
                    </div>
                </div>
            </div>

            <div className="job-detail-grid">
                {/* Job Info Card */}
                <div className="card job-info-card">
                    <h3>Job Information</h3>

                    <div className="info-list">
                        <div className="info-item">
                            <MapPin size={18} className="info-icon" />
                            <div>
                                <span className="info-label">Address</span>
                                <span className="info-value">{job.address}</span>
                            </div>
                        </div>

                        {job.insurer && (
                            <div className="info-item">
                                <Shield size={18} className="info-icon" />
                                <div>
                                    <span className="info-label">Insurance Company</span>
                                    <span className="info-value">{job.insurer}</span>
                                </div>
                            </div>
                        )}

                        <div className="info-item">
                            <Calendar size={18} className="info-icon" />
                            <div>
                                <span className="info-label">Created</span>
                                <span className="info-value">{formatDate(job.createdAt)}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Crew Link Card */}
                <div className="card crew-link-card">
                    <h3>
                        <LinkIcon size={18} />
                        Crew Upload Link
                    </h3>
                    <p className="text-muted">Share this link with your crew to upload photos</p>

                    <div className="link-container">
                        <input
                            type="text"
                            className="input-field link-input"
                            value={crewLink}
                            readOnly
                        />
                        <button
                            className="btn btn-secondary copy-btn"
                            onClick={copyToClipboard}
                        >
                            {copied ? <Check size={18} /> : <Copy size={18} />}
                            {copied ? 'Copied!' : 'Copy'}
                        </button>
                    </div>

                    <a
                        href={crewLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-ghost open-link-btn"
                    >
                        <ExternalLink size={18} />
                        Open Upload Page
                    </a>
                </div>

                {/* Downloads Card */}
                <div className="card downloads-card">
                    <h3>
                        <Download size={18} />
                        Downloads
                    </h3>


                    {job.status === 'submitted' && !job.pdfUrl ? (
                        <div className="generate-section">
                            <p className="generate-hint">
                                Photos have been uploaded. Generate the supplement packet to create PDF and ZIP files.
                            </p>
                            <button
                                onClick={handleGeneratePacket}
                                disabled={generating}
                                className="btn btn-primary generate-btn"
                            >
                                {generating ? (
                                    <>
                                        <Loader2 size={20} className="spinning" />
                                        Generating...
                                    </>
                                ) : (
                                    <>
                                        <FileCheck size={20} />
                                        Generate Packet
                                    </>
                                )}
                            </button>
                        </div>
                    ) : job.status === 'completed' && (job.pdfUrl || job.zipUrl) ? (
                        <div className="download-actions">
                            {job.pdfUrl && (
                                <a
                                    href={job.pdfUrl}
                                    className="btn btn-primary download-btn"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    <FileText size={20} />
                                    <div className="download-info">
                                        <span>Supplement Packet</span>
                                        <span className="download-type">PDF Document</span>
                                    </div>
                                </a>
                            )}
                            {job.zipUrl && (
                                <a
                                    href={job.zipUrl}
                                    className="btn btn-secondary download-btn"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    <Archive size={20} />
                                    <div className="download-info">
                                        <span>Photo Archive</span>
                                        <span className="download-type">ZIP File</span>
                                    </div>
                                </a>
                            )}
                        </div>
                    ) : (
                        <div className="downloads-pending">
                            <div className="pending-icon">
                                {job.status === 'pending' ? (
                                    <Clock size={32} />
                                ) : (
                                    <Loader2 size={32} className="spinning" />
                                )}
                            </div>
                            <p>
                                {job.status === 'pending'
                                    ? 'Waiting for crew to upload photos'
                                    : 'Processing photos and generating packet...'
                                }
                            </p>
                        </div>
                    )}

                </div>
            </div>
        </div>
    );
}
