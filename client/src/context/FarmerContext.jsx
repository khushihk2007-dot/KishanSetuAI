import React, { createContext, useContext, useState, useEffect } from 'react';
import { fetchFarmerProfile, seedDemoFarmer, saveFarmerProfile } from '../services/api.js';

const FarmerContext = createContext(null);

export function FarmerProvider({ children }) {
  const [farmer, setFarmer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadProfile = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetchFarmerProfile();
      if (response?.success && response.exists && response.data) {
        setFarmer(response.data);
      } else {
        // If no farmer exists yet in DB, auto-seed the demo profile
        const demoRes = await seedDemoFarmer();
        if (demoRes?.success && demoRes.data) {
          setFarmer(demoRes.data);
        }
      }
    } catch (err) {
      console.warn('Could not load farmer profile:', err.message);
      setError(err.message);
    } finally {
      setLoading(false);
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
