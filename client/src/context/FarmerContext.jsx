import React, { createContext, useContext, useState, useEffect } from 'react';
import { fetchFarmerProfile, seedDemoFarmer, saveFarmerProfile } from '../services/api.js';

const DEFAULT_DEMO_FARMER = {
  id: '00000000-0000-0000-0000-000000000001',
  full_name: 'Ramesh Patil',
  phone: '9876543210',
  state: 'Karnataka',
  district: 'Belagavi',
  preferred_language: 'English',
  farm: {
    farm_name: 'Sannidhi Krishi Farm',
    location: 'Hukkeri, Belagavi, Karnataka',
    land_size: 3.5,
    land_unit: 'acres',
    crops: [
      { name: 'Sugarcane', season: 'Annual', variety: 'Co 86032' },
      { name: 'Maize', season: 'Kharif', variety: 'Hybrid 42' },
      { name: 'Gram (Chana)', season: 'Rabi', variety: 'JG 11' },
    ],
    irrigation_type: 'Borewell & Sprinkler',
  },
};

const FarmerContext = createContext(null);

export function FarmerProvider({ children }) {
  const [farmer, setFarmer] = useState(DEFAULT_DEMO_FARMER);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const loadProfile = async () => {
    try {
      const response = await fetchFarmerProfile();
      if (response?.success && response.exists && response.data) {
        setFarmer(response.data);
      } else {
        // If no farmer exists yet in DB, auto-seed the demo profile
        const demoRes = await seedDemoFarmer().catch(() => null);
        if (demoRes?.success && demoRes.data) {
          setFarmer(demoRes.data);
        }
      }
    } catch (err) {
      console.warn('Could not load farmer profile, keeping demo fallback:', err.message);
      setError(err.message);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const handleSeedDemo = async () => {
    setLoading(true);
    try {
      const res = await seedDemoFarmer();
      if (res?.success && res.data) {
        setFarmer(res.data);
      }
      return res;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (data) => {
    setLoading(true);
    try {
      const res = await saveFarmerProfile({
        ...data,
        id: farmer?.id || undefined,
      });
      if (res?.success && res.data) {
        setFarmer(res.data);
      }
      return res;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return (
    <FarmerContext.Provider
      value={{
        farmer,
        loading,
        error,
        refreshFarmer: loadProfile,
        loadDemoProfile: handleSeedDemo,
        updateProfile: handleUpdate,
      }}
    >
      {children}
    </FarmerContext.Provider>
  );
}

export function useFarmer() {
  const context = useContext(FarmerContext);
  if (!context) {
    throw new Error('useFarmer must be used within a FarmerProvider');
  }
  return context;
}
