import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useJobs } from '../context/JobContext';
import { JOB_STATUS_LABELS } from '../types';
import {
    PlusCircle,
    FileText,
    Clock,
    CheckCircle2,
    Loader2,
    ArrowRight,
    Briefcase,
    Search,
    Calendar,
    ArrowUpDown,
    Trash2
} from 'lucide-react';
import './Dashboard.css';

export default function Dashboard() {
    const { user } = useAuth();
    const { getUserJobs, deleteJob, loading } = useJobs();
    const [statusFilter, setStatusFilter] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [dateFilter, setDateFilter] = useState('all'); // all, today, week, month
    const [sortOrder, setSortOrder] = useState('oldest'); // 'oldest' or 'newest'

    const allJobs = getUserJobs(user?.id);

    // Apply all filters
    let jobs = allJobs.filter(job => {
        // Status filter
        if (statusFilter !== 'all' && job.status !== statusFilter) {
            return false;
        }

        // Search filter (name, address, or job ID)
        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            const matchesName = job.name.toLowerCase().includes(query);
            const matchesAddress = job.address.toLowerCase().includes(query);
            const matchesId = job.id.toLowerCase().includes(query);
            if (!matchesName && !matchesAddress && !matchesId) {
                return false;
            }
        }

        // Date filter
        if (dateFilter !== 'all') {
            const jobDate = new Date(job.createdAt);
            const now = new Date();
            const dayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());

            if (dateFilter === 'today') {
                if (jobDate < dayStart) return false;
            } else if (dateFilter === 'week') {
                const weekAgo = new Date(dayStart);
                weekAgo.setDate(weekAgo.getDate() - 7);
                if (jobDate < weekAgo) return false;
            } else if (dateFilter === 'month') {
                const monthAgo = new Date(dayStart);
                monthAgo.setMonth(monthAgo.getMonth() - 1);
                if (jobDate < monthAgo) return false;
            }
        }

        return true;
    });

    // Apply sorting
    jobs = [...jobs].sort((a, b) => {
        const dateA = new Date(a.createdAt).getTime();
        const dateB = new Date(b.createdAt).getTime();
        return sortOrder === 'oldest' ? dateA - dateB : dateB - dateA;
    });

    // Count jobs by status (from all jobs, not filtered)
    const statusCounts = {
        all: allJobs.length,
        pending: allJobs.filter(j => j.status === 'pending').length,
        submitted: allJobs.filter(j => j.status === 'submitted').length,
        completed: allJobs.filter(j => j.status === 'completed').length,
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'pending':
                return <Clock size={16} />;
            case 'submitted':
                return <Loader2 size={16} className="spinning" />;
            case 'completed':
                return <CheckCircle2 size={16} />;
            default:
                return null;
        }
    };

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    };

    const handleDelete = async (jobId, jobName, e) => {
        e.preventDefault();
        e.stopPropagation();

        if (!confirm(`Are you sure you want to delete "${jobName}"? This action cannot be undone.`)) {
            return;
        }

        try {
            // Send to n8n webhook
            const deleteWebhook = import.meta.env.VITE_N8N_DELETE_JOB_WEBHOOK;
            if (deleteWebhook) {
                await fetch(deleteWebhook, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ jobId, action: 'delete' }),
                });
            }

            // Delete from local state
            deleteJob(jobId);
        } catch (error) {
            console.error('Failed to delete job:', error);
            alert('Failed to delete job. Please try again.');
        }
    };

    if (loading) {
        return (
            <div className="dashboard-loading">
                <div className="spinner" />
            </div>
        );
    }

    return (
        <div className="dashboard animate-fade-in">
            <header className="dashboard-header">
                <div>
                    <h1>Dashboard</h1>
                    <p>Manage your supplement packet jobs</p>
                </div>
                <Link to="/jobs/new" className="btn btn-primary">
                    <PlusCircle size={20} />
                    Create Job
                </Link>
            </header>

            {allJobs.length === 0 ? (
                <div className="dashboard-empty card">
                    <div className="empty-icon">
                        <Briefcase size={48} />
                    </div>
                    <h2>No Jobs Yet</h2>
                    <p>Create your first job to get started with supplement packets</p>
                    <Link to="/jobs/new" className="btn btn-primary btn-lg">
                        <PlusCircle size={20} />
                        Create Your First Job
                    </Link>
                </div>
            ) : (
                <>
                    {/* Search and Date Filters */}
                    <div className="filter-controls">
                        <div className="search-box">
                            <Search size={18} />
                            <input
                                type="text"
                                placeholder="Search by name, address, or job ID..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="search-input"
                            />
                        </div>
                        <div className="date-filter">
                            <Calendar size={18} />
                            <select
                                value={dateFilter}
                                onChange={(e) => setDateFilter(e.target.value)}
                                className="date-select"
                            >
                                <option value="all">All Time</option>
                                <option value="today">Today</option>
                                <option value="week">Last 7 Days</option>
                                <option value="month">Last 30 Days</option>
                            </select>
                        </div>
                        <button
                            className="sort-button"
                            onClick={() => setSortOrder(sortOrder === 'oldest' ? 'newest' : 'oldest')}
                            title={sortOrder === 'oldest' ? 'Oldest First' : 'Newest First'}
                        >
                            <ArrowUpDown size={18} />
                            {sortOrder === 'oldest' ? 'Oldest' : 'Newest'}
                        </button>
                    </div>

                    {/* Status Filter Tabs */}
                    <div className="status-filters">
                        <button
                            className={`filter-tab ${statusFilter === 'all' ? 'active' : ''}`}
                            onClick={() => setStatusFilter('all')}
                        >
                            All Jobs
                            <span className="count">{statusCounts.all}</span>
                        </button>
                        <button
                            className={`filter-tab ${statusFilter === 'pending' ? 'active' : ''}`}
                            onClick={() => setStatusFilter('pending')}
                        >
                            <Clock size={16} />
                            Pending
                            <span className="count">{statusCounts.pending}</span>
                        </button>
                        <button
                            className={`filter-tab ${statusFilter === 'submitted' ? 'active' : ''}`}
                            onClick={() => setStatusFilter('submitted')}
                        >
                            <Loader2 size={16} />
                            Processing
                            <span className="count">{statusCounts.submitted}</span>
                        </button>
                        <button
                            className={`filter-tab ${statusFilter === 'completed' ? 'active' : ''}`}
                            onClick={() => setStatusFilter('completed')}
                        >
                            <CheckCircle2 size={16} />
                            Completed
                            <span className="count">{statusCounts.completed}</span>
                        </button>
                    </div>


                    {jobs.length === 0 ? (
                        <div className="no-results card">
                            <p>No jobs match your filters</p>
                        </div>
                    ) : (
                        <div className="job-table-container card">
                            <table className="job-table">
                                <thead>
                                    <tr>
                                        <th className="delete-col"></th>
                                        <th>Name</th>
                                        <th>Address</th>
                                        <th>Insurer</th>
                                        <th>Status</th>
                                        <th>Created</th>
                                        <th></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {jobs.map((job) => (
                                        <tr key={job.id} className="job-row">
                                            <td className="delete-cell">
                                                <button
                                                    onClick={(e) => handleDelete(job.id, job.name, e)}
                                                    className="delete-button"
                                                    title="Delete job"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </td>
                                            <td className="job-name-cell">
                                                <div className="job-icon-small">
                                                    <FileText size={18} />
                                                </div>
                                                <span>{job.name}</span>
                                            </td>
                                            <td className="job-address-cell">{job.address}</td>
                                            <td className="job-insurer-cell">{job.insurer || '—'}</td>
                                            <td className="job-status-cell">
                                                <span className={`badge badge-${job.status}`}>
                                                    {getStatusIcon(job.status)}
                                                    {JOB_STATUS_LABELS[job.status]}
                                                </span>
                                            </td>
                                            <td className="job-date-cell">{formatDate(job.createdAt)}</td>
                                            <td className="job-action-cell">
                                                <Link to={`/jobs/${job.id}`} className="view-link">
                                                    View <ArrowRight size={16} />
                                                </Link>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
