/**
 * @typedef {Object} User
 * @property {string} id
 * @property {string} email
 */

/**
 * @typedef {'pending' | 'submitted' | 'completed'} JobStatus
 */

/**
 * @typedef {Object} Job
 * @property {string} id
 * @property {string} userId
 * @property {string} name
 * @property {string} address
 * @property {string} [insurer]
 * @property {string} crewUploadLink - UUID for crew access
 * @property {JobStatus} status
 * @property {string} [pdfUrl]
 * @property {string} [zipUrl]
 * @property {Date} createdAt
 */

/**
 * @typedef {'pre-damage' | 'tear-off' | 'code-items' | 'completion'} PhotoCategory
 */

/**
 * @typedef {Object} Photo
 * @property {string} id
 * @property {string} jobId
 * @property {PhotoCategory} category
 * @property {string} url
 * @property {Date} createdAt
 */

export const PHOTO_CATEGORIES = [
    { id: 'pre-damage', label: 'Pre-Damage', description: 'Photos showing existing damage before work begins' },
    { id: 'tear-off', label: 'Tear-Off / Hidden Damage', description: 'Photos of damage discovered during tear-off' },
    { id: 'code-items', label: 'Code Items', description: 'Photos of code-required items and upgrades' },
    { id: 'completion', label: 'Completion', description: 'Final photos showing completed work' },
];

export const JOB_STATUS_LABELS = {
    pending: 'Pending Crew Upload',
    submitted: 'Submitted',
    completed: 'Packet Generated',
};
