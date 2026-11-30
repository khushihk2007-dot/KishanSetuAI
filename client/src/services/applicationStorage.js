/**
 * Local Application Storage & Sync Helper
 * Ensures all applications created via Voice Workflow or Prefilled Form
 * immediately and permanently reflect at the starting of the Applications section.
 */

const STORAGE_KEY = 'kisansetu_saved_applications';

/**
 * Infer accurate scheme name from application fields if generic or missing
 */
function repairSchemeDetails(app) {
  if (!app) return app;
  const gs = app.government_schemes || {};
  const appData = app.application_data || {};

  let resolvedTitle = gs.scheme_name || gs.title || appData.schemeName;
  let resolvedCategory = gs.category || 'Agricultural Scheme';

  if (!resolvedTitle || resolvedTitle === 'Government Scheme Application' || resolvedTitle === 'Verified Agricultural Scheme') {
    if (appData.microIrrigationType || appData.waterSource || appData.proposedIrrigationAcreage) {
      resolvedTitle = 'PMKSY — Per Drop More Crop';
      resolvedCategory = 'Irrigation & Water';
    } else if (appData.khataNumber || appData.nonExclusionConfirmed !== undefined || appData.aadhaarMobileLinked !== undefined) {
      resolvedTitle = 'PM-KISAN Samman Nidhi';
      resolvedCategory = 'Central Scheme';
    } else if (appData.insuredCrop || appData.sowingSeason || appData.farmerCategory) {
      resolvedTitle = 'PM Fasal Bima Yojana (PMFBY)';
      resolvedCategory = 'Crop Insurance';
    } else if (appData.equipmentType || appData.dealerQuotationReady !== undefined) {
      resolvedTitle = 'Sub-Mission on Agricultural Mechanization (SMAM)';
      resolvedCategory = 'Farm Mechanization';
    } else {
      resolvedTitle = 'PMKSY — Per Drop More Crop';
      resolvedCategory = 'Irrigation & Water';
    }
  }

  return {
    ...app,
    government_schemes: {
      ...gs,
      scheme_name: resolvedTitle,
      category: resolvedCategory,
      department: gs.department || 'Department of Agriculture & Farmers Welfare',
    },
    application_data: {
      ...appData,
      schemeName: resolvedTitle,
    },
  };
}

export function getStoredApplications() {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map(repairSchemeDetails);
  } catch (err) {
    console.warn('Could not read stored applications:', err.message);
    return [];
  }
}

export function saveStoredApplication(application) {
  if (typeof window === 'undefined' || !application) return;
  try {
    const repaired = repairSchemeDetails(application);
    const current = getStoredApplications();
    const existingIndex = current.findIndex(
      (a) => (a.id && a.id === repaired.id) || 
             (a.reference_number && a.reference_number === repaired.reference_number)
    );

    let updatedList;
    if (existingIndex >= 0) {
      const merged = {
        ...current[existingIndex],
        ...repaired,
        updated_at: new Date().toISOString(),
      };
      // Remove from old position and place at the starting (newest first)
      updatedList = [merged, ...current.filter((_, idx) => idx !== existingIndex)];
    } else {
      updatedList = [
        {
          ...repaired,
          created_at: repaired.created_at || new Date().toISOString(),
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
      const updated = {
        ...current[index],
        application_status: newStatus,
        status: newStatus.toLowerCase().includes('submitted') ? 'submitted' : newStatus.toLowerCase(),
        updated_at: new Date().toISOString(),
      };
      // Place at the starting of the list
      const updatedList = [updated, ...current.filter((_, idx) => idx !== index)];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedList));
    }
  } catch (err) {
    console.warn('Could not update stored application status:', err.message);
  }
}
