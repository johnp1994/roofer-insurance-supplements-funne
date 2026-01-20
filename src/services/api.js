/**
 * API Service Layer
 * This file contains all API calls and webhook integrations with n8n.
 */

// n8n Webhook URLs
const N8N_WEBHOOKS = {
    CREATE_JOB: import.meta.env.VITE_N8N_CREATE_JOB_WEBHOOK,
    UPDATE_JOB: import.meta.env.VITE_N8N_UPDATE_JOB_WEBHOOK,
    GET_JOB_STATUS: import.meta.env.VITE_N8N_STATUS_WEBHOOK,
    UPLOAD_PHOTOS: import.meta.env.VITE_N8N_UPLOAD_PHOTOS_WEBHOOK,
    GENERATE_PACKET: import.meta.env.VITE_N8N_GENERATE_WEBHOOK,
};

/**
 * Send job creation data to n8n
 * @param {Object} jobData - { id, userId, userEmail, name, address, insurer, crewUploadLink, createdAt }
 * @returns {Promise<{success: boolean}>}
 */
export async function createJobInBackend(jobData) {
    console.log('[API] Sending job creation to n8n:', jobData);

    if (!N8N_WEBHOOKS.CREATE_JOB) {
        console.warn('[API] No CREATE_JOB webhook configured');
        return { success: true };
    }

    try {
        const response = await fetch(N8N_WEBHOOKS.CREATE_JOB, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(jobData),
        });

        if (!response.ok) {
            throw new Error(`Webhook error: ${response.status}`);
        }

        const data = await response.json();
        return { success: true, ...data };
    } catch (error) {
        console.error('[API] Failed to create job in backend:', error);
        return { success: false, error: error.message };
    }
}

/**
 * Send job update data to n8n
 * @param {string} jobId
 * @param {Object} updates - { status?, pdfUrl?, zipUrl?, etc }
 * @returns {Promise<{success: boolean}>}
 */
export async function updateJobInBackend(jobId, updates) {
    console.log('[API] Sending job update to n8n:', { jobId, updates });

    if (!N8N_WEBHOOKS.UPDATE_JOB) {
        console.warn('[API] No UPDATE_JOB webhook configured');
        return { success: true };
    }

    try {
        const response = await fetch(N8N_WEBHOOKS.UPDATE_JOB, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ jobId, ...updates }),
        });

        if (!response.ok) {
            throw new Error(`Webhook error: ${response.status}`);
        }

        const data = await response.json();
        return { success: true, ...data };
    } catch (error) {
        console.error('[API] Failed to update job in backend:', error);
        return { success: false, error: error.message };
    }
}

/**
 * Upload photos to n8n (which will handle GCS storage)
 * @param {string} jobId
 * @param {string} userEmail
 * @param {string} category
 * @param {File[]} files
 * @returns {Promise<{success: boolean, urls?: string[]}>}
 */
export async function uploadPhotos(jobId, userEmail, category, files) {
    console.log(`[API] Uploading ${files.length} photos for job ${jobId}, category: ${category}`);

    if (!N8N_WEBHOOKS.UPLOAD_PHOTOS) {
        console.warn('[API] No UPLOAD_PHOTOS webhook configured, using mock');
        await new Promise(resolve => setTimeout(resolve, 500 * files.length));
        const urls = files.map((file, i) =>
            `https://storage.googleapis.com/supplement-job-photos/jobs/${jobId}/${category}/${Date.now()}-${i}-${file.name}`
        );
        return { success: true, urls };
    }

    try {
        const formData = new FormData();
        formData.append('jobId', jobId);
        formData.append('userEmail', userEmail);
        formData.append('category', category);

        files.forEach((file, index) => {
            formData.append(`file${index}`, file);
        });

        const response = await fetch(N8N_WEBHOOKS.UPLOAD_PHOTOS, {
            method: 'POST',
            body: formData,
        });

        if (!response.ok) {
            throw new Error(`Webhook error: ${response.status}`);
        }

        const data = await response.json();
        return {
            success: true,
            urls: data.urls || [],
            status: data.status, // Include status from n8n response
            jobId: data.jobId
        };
    } catch (error) {
        console.error('[API] Failed to upload photos:', error);
        return { success: false, error: error.message };
    }
}

/**
 * Submit crew upload and trigger packet generation
 * @param {string} jobId
 * @param {string} userEmail
 * @param {Object} photosByCategory - { 'pre-damage': File[], 'tear-off': File[], ... }
 * @returns {Promise<{success: boolean}>}
 */
export async function submitCrewUpload(jobId, userEmail, photosByCategory) {
    console.log(`[API] Submitting crew upload for job ${jobId}`);

    // Upload all photos first
    const uploadPromises = [];
    for (const [category, files] of Object.entries(photosByCategory)) {
        if (files && files.length > 0) {
            uploadPromises.push(uploadPhotos(jobId, userEmail, category, files));
        }
    }

    try {
        const results = await Promise.all(uploadPromises);
        const allSuccessful = results.every(r => r.success);

        if (!allSuccessful) {
            throw new Error('Some photo uploads failed');
        }

        // Get status from last upload response (n8n returns it)
        const lastResult = results[results.length - 1];
        const newStatus = lastResult.status || 'submitted';

        console.log(`[API] Photos uploaded successfully, status: ${newStatus}`);

        return {
            success: true,
            status: newStatus
        };
    } catch (error) {
        console.error('[API] Failed to submit crew upload:', error);
        return { success: false, error: error.message };
    }
}

/**
 * Get job from BigQuery via n8n
 * @param {string} jobId
 * @returns {Promise<{id, status, pdfUrl, zipUrl, ...}>}
 */
export async function getJobStatus(jobId) {
    console.log(`[API] Fetching job ${jobId} from BigQuery`);

    if (!N8N_WEBHOOKS.GET_JOB_STATUS) {
        console.log('[API] No status webhook configured');
        return null;
    }

    try {
        const response = await fetch(N8N_WEBHOOKS.GET_JOB_STATUS, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ jobId }),
        });

        if (!response.ok) {
            throw new Error(`Webhook error: ${response.status}`);
        }

        const data = await response.json();
        console.log('[API] Job data from BigQuery:', data);

        // Return the full job object
        return data;
    } catch (error) {
        console.error('[API] Failed to fetch job:', error);
        return null;
    }
}

/**
 * Trigger PDF/ZIP generation for a job
 * @param {string} jobId - The job ID
 * @param {Object} jobData - { name, address, insurer, userEmail }
 * @returns {Promise<{success: boolean, pdfUrl?: string, zipUrl?: string}>}
 */
export async function generatePacket(jobId, jobData) {
    console.log('[API] Triggering packet generation for job:', jobId);

    if (!N8N_WEBHOOKS.GENERATE_PACKET) {
        console.warn('[API] No GENERATE_PACKET webhook configured');
        return { success: false, error: 'Webhook not configured' };
    }

    try {
        const response = await fetch(N8N_WEBHOOKS.GENERATE_PACKET, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                jobId,
                jobName: jobData.name,
                address: jobData.address,
                insurer: jobData.insurer,
                userEmail: jobData.userEmail,
            }),
        });

        if (!response.ok) {
            throw new Error(`Webhook error: ${response.status}`);
        }

        const data = await response.json();
        console.log('[API] Packet generation response:', data);

        return {
            success: true,
            pdfUrl: data.pdfUrl,
            zipUrl: data.zipUrl,
        };
    } catch (error) {
        console.error('[API] Failed to generate packet:', error);
        return { success: false, error: error.message };
    }
}
