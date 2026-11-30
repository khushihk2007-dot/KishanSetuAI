/**
 * Local Application Storage & Sync Helper
 * Ensures all applications created via Voice Workflow or Prefilled Form
 * immediately and permanently reflect in the Applications section.
 */

const STORAGE_KEY = 'kisansetu_saved_applications';

export function getStoredApplications() {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.warn('Could not read stored applications:', err.message);
    return [];
  }
}

export function saveStoredApplication(application) {
  if (typeof window === 'undefined' || !application) return;
  try {
    const current = getStoredApplications();
    const existingIndex = current.findIndex(
      (a) => (a.id && a.id === application.id) || 
             (a.reference_number && a.reference_number === application.reference_number)
    );

    let updatedList;
    if (existingIndex >= 0) {
      updatedList = [...current];
      updatedList[existingIndex] = {
        ...updatedList[existingIndex],
        ...application,
        updated_at: new Date().toISOString(),
      };
    } else {
      updatedList = [
        {
          ...application,
          created_at: application.created_at || new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
        ...current,
      ];
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedList));
  } catch (err) {
    console.warn('Could not save application to localStorage:', err.message);
  }
}

export function updateStoredApplicationStatus(id, newStatus) {
  if (typeof window === 'undefined' || !id) return;
  try {
    const current = getStoredApplications();
    const index = current.findIndex((a) => a.id === id || a.reference_number === id);
    if (index >= 0) {
      current[index] = {
        ...current[index],
        application_status: newStatus,
        status: newStatus.toLowerCase().includes('submitted') ? 'submitted' : newStatus.toLowerCase(),
        updated_at: new Date().toISOString(),
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
    }
  } catch (err) {
    console.warn('Could not update stored application status:', err.message);
  }
}
