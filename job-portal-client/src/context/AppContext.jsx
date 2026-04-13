import React, { createContext, useState, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';


export const AppContext = createContext();

const initialAdmin = [{
  id: 'admin_1',
  name: 'Super Admin',
  email: 'admin@test.com',
  password: 'admin',
  role: 'admin',
  status: 'accepted'
}];

export const AppProvider = ({ children }) => {
  const [users, setUsers] = useState(() => {
    const saved = localStorage.getItem('jb_users');
    return saved ? JSON.parse(saved) : initialAdmin;
  });

  const [jobs, setJobs] = useState(() => {
    const saved = localStorage.getItem('jb_jobs');
    return saved ? JSON.parse(saved) : [];
  });

  const [applications, setApplications] = useState(() => {
    const saved = localStorage.getItem('jb_applications');
    return saved ? JSON.parse(saved) : [];
  });

  const [session, setSession] = useState(() => {
    const saved = localStorage.getItem('jb_session');
    return saved ? JSON.parse(saved) : null;
  });

  // Global Location State
  const [userLocation, setUserLocation] = useState(null); // [lat, lng]
  const [locationStatus, setLocationStatus] = useState('idle'); // idle | loading | success | error
  const [locationError, setLocationError] = useState('');

  const requestLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by your browser.');
      setLocationStatus('error');
      toast.error('Geolocation is not supported by your browser.');
      return;
    }
    setLocationStatus('loading');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = [pos.coords.latitude, pos.coords.longitude];
        setUserLocation(coords);
        setLocationStatus('success');
        toast.success('📍 Location shared! Nearby jobs will be prioritized.');
      },
      (err) => {
        setLocationStatus('error');
        setLocationError(err.message || 'Unable to get location.');
        toast.error('Could not get your location: ' + err.message);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }, []);

  const clearLocation = () => {
    setUserLocation(null);
    setLocationStatus('idle');
    setLocationError('');
  };


  // Save to local storage on changes
  useEffect(() => {
    localStorage.setItem('jb_users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem('jb_jobs', JSON.stringify(jobs));
  }, [jobs]);

  useEffect(() => {
    localStorage.setItem('jb_applications', JSON.stringify(applications));
  }, [applications]);

  useEffect(() => {
    if (session) {
      localStorage.setItem('jb_session', JSON.stringify(session));
    } else {
      localStorage.removeItem('jb_session');
    }
  }, [session]);

  // Auth Helpers
  const login = (email, password) => {
    const user = users.find(u => u.email === email && u.password === password);
    if (!user) return { success: false, message: 'Invalid credentials' };
    if (user.status === 'pending') return { success: false, message: 'Your account is pending verification by an admin.' };
    if (user.status === 'rejected') return { success: false, message: 'Your account has been rejected.' };

    setSession(user);
    return { success: true, user };
  };

  const logout = () => {
    setSession(null);
  };

  const register = (userData) => {
    if (users.find(u => u.email === userData.email)) {
      return { success: false, message: 'Email already exists' };
    }
    const newUser = {
      ...userData,
      id: Date.now().toString(),
      status: userData.role === 'admin' ? 'accepted' : 'pending' // Only normal users/employers need verification
    };
    setUsers([...users, newUser]);
    return { success: true, message: 'Registration successful! Please wait for admin approval.' };
  };

  const updateProfile = (userId, profileData) => {
    setUsers(users.map(u => u.id === userId ? { ...u, ...profileData } : u));
    if (session && session.id === userId) {
      setSession({ ...session, ...profileData });
    }
  };

  return (
    <AppContext.Provider value={{
      users, setUsers,
      jobs, setJobs,
      applications, setApplications,
      session, setSession,
      login, logout, register,
      updateProfile,
      userLocation, locationStatus, locationError, requestLocation, clearLocation
    }}>

      {children}
    </AppContext.Provider>
  );
};
