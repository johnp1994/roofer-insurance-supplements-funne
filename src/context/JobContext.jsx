import { createContext, useContext, useState, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { createJobInBackend, updateJobInBackend } from '../services/api';

const JobContext = createContext(null);

const STORAGE_KEY = 'supplement_jobs';

export function JobProvider({ children }) {
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Load jobs from localStorage for MVP
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
            try {
                const parsed = JSON.parse(stored);
                setJobs(parsed.map(j => ({ ...j, createdAt: new Date(j.createdAt) })));
            } catch (e) {
                localStorage.removeItem(STORAGE_KEY);
            }
        }
        setLoading(false);
    }, []);

    const saveJobs = (updatedJobs) => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedJobs));
        setJobs(updatedJobs);
    };

    const createJob = async (userId, userEmail, { name, address, insurer }) => {
        const newJob = {
            id: uuidv4(),
            userId,
            userEmail,
            name,
            address,
            insurer: insurer || '',
            crewUploadLink: uuidv4(),
            status: 'pending',
            pdfUrl: null,
            zipUrl: null,
            createdAt: new Date(),
        };
        const updated = [...jobs, newJob];
        saveJobs(updated);

        // Send to n8n backend
        createJobInBackend(newJob).catch(err =>
            console.error('Failed to sync job to backend:', err)
        );

        return newJob;
    };

    const getJobById = (jobId) => {
        return jobs.find(j => j.id === jobId);
    };

    const getJobByCrewLink = (crewLink) => {
        return jobs.find(j => j.crewUploadLink === crewLink);
    };

    const getUserJobs = (userId) => {
        return jobs.filter(j => j.userId === userId).sort((a, b) =>
            new Date(b.createdAt) - new Date(a.createdAt)
        );
    };

    const updateJobStatus = (jobId, status, { pdfUrl, zipUrl } = {}) => {
        const updated = jobs.map(j => {
            if (j.id === jobId) {
                return {
                    ...j,
                    status,
                    ...(pdfUrl && { pdfUrl }),
                    ...(zipUrl && { zipUrl }),
                };
            }
            return j;
        });
        saveJobs(updated);

        // Send update to n8n backend
        const updates = { status };
        if (pdfUrl) updates.pdfUrl = pdfUrl;
        if (zipUrl) updates.zipUrl = zipUrl;
        updateJobInBackend(jobId, updates).catch(err =>
            console.error('Failed to sync job update to backend:', err)
        );
    };

    const deleteJob = (jobId) => {
        const updated = jobs.filter(j => j.id !== jobId);
        saveJobs(updated);
    };

    const value = {
        jobs,
        loading,
        createJob,
        getJobById,
        getJobByCrewLink,
        getUserJobs,
        updateJobStatus,
        deleteJob,
    };

    return (
        <JobContext.Provider value={value}>
            {children}
        </JobContext.Provider>
    );
}

export function useJobs() {
    const context = useContext(JobContext);
    if (!context) {
        throw new Error('useJobs must be used within a JobProvider');
    }
    return context;
}
