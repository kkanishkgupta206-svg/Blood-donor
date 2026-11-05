import React, { useState, useEffect } from 'react';
import { 
  Donor, 
  BloodRequest, 
  BloodGroup, 
  SearchFilters, 
  ReportTicket, 
  RequestStatus,
  UserAuth,
  DonorDetails,
  UserLocation,
  HospitalBloodBank,
  DonationCamp
} from './types';
import { 
  INITIAL_HOSPITALS 
} from './data/sampleDonors';
import { Step1Auth } from './components/onboarding/Step1Auth';
import { Step2DonorDetails } from './components/onboarding/Step2DonorDetails';
import { Step3Location } from './components/onboarding/Step3Location';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { HowItWorks } from './components/HowItWorks';
import { CompatibilityChart } from './components/CompatibilityChart';
import { DonorList } from './components/DonorList';
import { NearbyHospitalsAndCamps } from './components/NearbyHospitalsAndCamps';
import { DonorRegistrationForm } from './components/DonorRegistrationForm';
import { DonorDashboard } from './components/DonorDashboard';
import { AdminPanel } from './components/AdminPanel';
import { RequestModal } from './components/RequestModal';
import { ReportModal } from './components/ReportModal';
import { PrivacyNoticeModal } from './components/PrivacyNoticeModal';
import { Footer } from './components/Footer';
import { Building2, Calendar, MapPin, ArrowRight, HeartHandshake } from 'lucide-react';
import { formatDistance, calculateDistanceKm } from './utils/geoUtils';
import { 
  auth, 
  signOut, 
  onAuthStateChanged, 
  db, 
  doc, 
  getDoc, 
  setDoc,
  updateDoc,
  deleteDoc,
  collection,
  onSnapshot,
  getDocs
} from './firebase';

export default function App() {
  // Theme state: dark / light mode
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('bdf_theme');
      if (saved) return saved === 'dark';
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });

  // Sync theme with HTML document element
  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('bdf_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('bdf_theme', 'light');
    }
  }, [isDark]);

  // ==========================================
  // MANDATORY ONBOARDING & ACCESS CONTROL RULE
  // ==========================================
  // When the app opens, show Login page first.
  // Returning users with completed onboarding go straight to the app.
  const [userAuth, setUserAuth] = useState<UserAuth | null>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('bdf_user_auth');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch {
          // fallback
        }
      }
    }
    return null;
  });

  const [donorDetails, setDonorDetails] = useState<DonorDetails | null>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('bdf_donor_details');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch {
          // fallback
        }
      }
    }
    return null;
  });

  const [userLocation, setUserLocation] = useState<UserLocation | null>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('bdf_user_location');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch {
          // fallback
        }
      }
    }
    return null;
  });

  // Active navigation tab for main app
  const [activeTab, setActiveTab] = useState<'search' | 'nearby' | 'compatibility' | 'how-it-works' | 'register' | 'dashboard' | 'admin'>('search');

  // Scroll to top on tab change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [activeTab]);

  // Keep Firebase Auth session active and restore Firestore profile
  // Keep Firebase Auth session active and restore Firestore profile
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const isTargetAdmin = firebaseUser.email?.toLowerCase() === 'kkkanishkgupta24206@gmail.com';
        let isAdmin = false;
        try {
          const userRef = doc(db, 'users', firebaseUser.uid);
          const snap = await getDoc(userRef);
          if (snap.exists()) {
            const data = snap.data();
            isAdmin = isTargetAdmin && (data.role === 'admin' || firebaseUser.emailVerified);
            if (isTargetAdmin && data.role !== 'admin') {
              try {
                await setDoc(userRef, { role: 'admin' }, { merge: true });
                isAdmin = true;
              } catch (e) {
                console.warn('Error setting admin role:', e);
              }
            }

            if (data.onboardingCompleted || data.onboardingStep === 'completed') {
              const restoredUser: UserAuth = {
                id: firebaseUser.uid,
                email: firebaseUser.email || '',
                name: data.fullName || data.displayName || firebaseUser.displayName || 'Volunteer',
                provider: firebaseUser.providerData?.[0]?.providerId === 'google.com' ? 'google' : 'email',
                onboardingStep: 'completed',
                createdAt: data.createdAt || new Date().toISOString(),
                isAdmin,
                role: isAdmin ? 'super_admin' : 'donor',
              };
              setUserAuth(restoredUser);
              localStorage.setItem('bdf_user_auth', JSON.stringify(restoredUser));

              if (data.donorDetails) {
                setDonorDetails(data.donorDetails);
                localStorage.setItem('bdf_donor_details', JSON.stringify(data.donorDetails));
              }
              if (data.location) {
                setUserLocation(data.location);
                localStorage.setItem('bdf_user_location', JSON.stringify(data.location));
              }
              return;
            } else if (data.onboardingStep) {
              const inProgressUser: UserAuth = {
                id: firebaseUser.uid,
                email: firebaseUser.email || '',
                name: data.displayName || firebaseUser.displayName || 'Volunteer',
                provider: firebaseUser.providerData?.[0]?.providerId === 'google.com' ? 'google' : 'email',
                onboardingStep: data.onboardingStep as (2 | 3),
                createdAt: data.createdAt || new Date().toISOString(),
                isAdmin,
                role: isAdmin ? 'super_admin' : 'donor',
              };
              setUserAuth(inProgressUser);
              localStorage.setItem('bdf_user_auth', JSON.stringify(inProgressUser));
              return;
            }
          }
        } catch (err) {
          console.warn('Error fetching Firestore user document:', err);
        }

        // Fallback if document not yet written
        setUserAuth((prev) => {
          if (prev && prev.id === firebaseUser.uid) return prev;
          const freshUser: UserAuth = {
            id: firebaseUser.uid,
            email: firebaseUser.email || '',
            name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Volunteer',
            provider: firebaseUser.providerData?.[0]?.providerId === 'google.com' ? 'google' : 'email',
            onboardingStep: 2,
            createdAt: new Date().toISOString(),
            isAdmin: isTargetAdmin,
            role: isTargetAdmin ? 'super_admin' : 'donor',
          };
          localStorage.setItem('bdf_user_auth', JSON.stringify(freshUser));
          return freshUser;
        });
      } else {
        // No authenticated Firebase user
        setUserAuth(null);
        localStorage.removeItem('bdf_user_auth');
      }
    });

    return () => unsubscribe();
  }, []);

  // Access control: redirect anyone who is not admin away from admin area
  useEffect(() => {
    if (activeTab === 'admin' && !userAuth?.isAdmin) {
      setActiveTab('search');
    }
  }, [activeTab, userAuth]);

  // Donors state — purely real Firestore data (no fake/sample initializers)
  const [donors, setDonors] = useState<Donor[]>([]);

  // Requests state — purely real Firestore data
  const [requests, setRequests] = useState<BloodRequest[]>([]);

  // Hospitals state (Certified Punjab Blood Banks)
  const [hospitals, setHospitals] = useState<HospitalBloodBank[]>(INITIAL_HOSPITALS);

  // Camps state — purely real Firestore data
  const [camps, setCamps] = useState<DonationCamp[]>([]);

  // Moderation Reports — purely real Firestore data
  const [reportTickets, setReportTickets] = useState<ReportTicket[]>([]);

  // Real-time synchronization with Firestore collections
  useEffect(() => {
    if (!userAuth) return;

    // Listen to real registered donors
    const unsubDonors = onSnapshot(collection(db, 'donors'), (snapshot) => {
      const realDonors: Donor[] = [];
      snapshot.forEach((docSnap) => {
        const d = docSnap.data() as any;
        // Filter out any legacy mock docs with donor-1...donor-15 format if present
        if (!docSnap.id.startsWith('donor-') || docSnap.id.length > 15) {
          realDonors.push({ id: docSnap.id, ...d } as Donor);
        }
      });
      setDonors(realDonors);
    }, (err) => {
      console.warn('Firestore donors stream notice:', err);
    });

    // Listen to real emergency requests
    const unsubRequests = onSnapshot(collection(db, 'requests'), (snapshot) => {
      const realRequests: BloodRequest[] = [];
      snapshot.forEach((docSnap) => {
        const r = docSnap.data() as any;
        if (!docSnap.id.startsWith('req-') || docSnap.id.length > 15) {
          realRequests.push({ id: docSnap.id, ...r } as BloodRequest);
        }
      });
      setRequests(realRequests);
    }, (err) => {
      console.warn('Firestore requests stream notice:', err);
    });

    // Listen to real camps
    const unsubCamps = onSnapshot(collection(db, 'camps'), (snapshot) => {
      const realCamps: DonationCamp[] = [];
      snapshot.forEach((docSnap) => {
        const c = docSnap.data() as any;
        if (!docSnap.id.startsWith('camp-') || docSnap.id.length > 15) {
          realCamps.push({ id: docSnap.id, ...c } as DonationCamp);
        }
      });
      setCamps(realCamps);
    }, (err) => {
      console.warn('Firestore camps stream notice:', err);
    });

    // Listen to reports (for admin)
    let unsubReports: (() => void) | undefined;
    if (userAuth.isAdmin) {
      unsubReports = onSnapshot(collection(db, 'reports'), (snapshot) => {
        const realReports: ReportTicket[] = [];
        snapshot.forEach((docSnap) => {
          const rep = docSnap.data() as any;
          if (!docSnap.id.startsWith('rep-') || docSnap.id.length > 15) {
            realReports.push({ id: docSnap.id, ...rep } as ReportTicket);
          }
        });
        setReportTickets(realReports);
      }, (err) => {
        console.warn('Firestore reports stream notice:', err);
      });
    }

    return () => {
      unsubDonors();
      unsubRequests();
      unsubCamps();
      if (unsubReports) unsubReports();
    };
  }, [userAuth]);

  // Search filters
  const [filters, setFilters] = useState<SearchFilters>({
    bloodGroup: '',
    city: '',
    maxDistanceKm: 25,
    availabilityOnly: true,
    hideIneligible: true,
  });

  // Hero quick search inputs
  const [heroBloodGroup, setHeroBloodGroup] = useState<BloodGroup | ''>('');
  const [heroCity, setHeroCity] = useState<string>('');
  const [heroRadiusKm, setHeroRadiusKm] = useState<number>(25);

  // Modals state
  const [requestTargetDonor, setRequestTargetDonor] = useState<Donor | null>(null);
  const [reportTargetDonor, setReportTargetDonor] = useState<Donor | null>(null);
  const [privacyModalOpen, setPrivacyModalOpen] = useState<boolean>(false);

  // Calculate accepted donors to unmask phone numbers
  const acceptedDonorIds = requests
    .filter((r) => r.status === 'Accepted' || r.status === 'Completed')
    .map((r) => r.donorId);

  // Incoming pending requests for current user
  const pendingRequestsForCurrentUser = requests.filter(
    (r) => userAuth && r.donorId === userAuth.id && r.status === 'Pending'
  ).length;

  // ==========================================
  // ONBOARDING HANDLERS
  // ==========================================
  const handleAuthSuccess = (user: UserAuth, isNewUser: boolean) => {
    if (!isNewUser && user.onboardingStep === 'completed') {
      // Returning user directly to Home or Admin Panel
      setUserAuth(user);
      localStorage.setItem('bdf_user_auth', JSON.stringify(user));
      if (user.isAdmin) {
        setActiveTab('admin');
      }
      // Set default location if not existing
      if (!userLocation) {
        const defaultLoc: UserLocation = {
          latitude: 30.9010,
          longitude: 75.8573,
          state: 'Punjab',
          city: 'Ludhiana',
          area: 'Model Town',
          pincode: '141002',
          travelRadiusKm: 20,
          isApproximate: true,
        };
        setUserLocation(defaultLoc);
        localStorage.setItem('bdf_user_location', JSON.stringify(defaultLoc));
      }
    } else {
      // New user goes to Step 2
      const updatedUser: UserAuth = { ...user, onboardingStep: 2 };
      setUserAuth(updatedUser);
      localStorage.setItem('bdf_user_auth', JSON.stringify(updatedUser));
    }
  };

  const handleSaveStep2Details = async (details: DonorDetails) => {
    setDonorDetails(details);
    localStorage.setItem('bdf_donor_details', JSON.stringify(details));

    // Save to Firestore under users/{uid}
    if (userAuth) {
      try {
        const userRef = doc(db, 'users', userAuth.id);
        await setDoc(userRef, {
          donorDetails: details,
          fullName: details.fullName,
          phone: details.phone,
          bloodGroup: details.bloodGroup,
          age: details.age,
          gender: details.gender,
          weightKg: details.weightKg,
          onboardingStep: 3,
          updatedAt: new Date().toISOString()
        }, { merge: true });
      } catch (err) {
        console.warn('Could not save step 2 details to Firestore:', err);
      }

      const updatedUser: UserAuth = { ...userAuth, onboardingStep: 3 };
      setUserAuth(updatedUser);
      localStorage.setItem('bdf_user_auth', JSON.stringify(updatedUser));
    }
  };

  const handleFinishStep3Location = async (location: UserLocation) => {
    setUserLocation(location);
    localStorage.setItem('bdf_user_location', JSON.stringify(location));

    // Complete onboarding in Firestore users/{uid}
    if (userAuth) {
      try {
        const userRef = doc(db, 'users', userAuth.id);
        await setDoc(userRef, {
          location,
          city: location.city,
          area: location.area,
          latitude: location.latitude,
          longitude: location.longitude,
          onboardingStep: 'completed',
          onboardingCompleted: true,
          updatedAt: new Date().toISOString()
        }, { merge: true });
      } catch (err) {
        console.warn('Could not save step 3 location to Firestore:', err);
      }

      const completedUser: UserAuth = { ...userAuth, onboardingStep: 'completed' };
      setUserAuth(completedUser);
      localStorage.setItem('bdf_user_auth', JSON.stringify(completedUser));

      // Also register this user into donors list if eligible/consented
      if (donorDetails) {
        const newRegisteredDonor: Donor = {
          id: userAuth.id,
          name: donorDetails.fullName || userAuth.name,
          age: donorDetails.age,
          gender: donorDetails.gender,
          bloodGroup: donorDetails.bloodGroup,
          city: location.city,
          area: location.area,
          latitude: location.latitude,
          longitude: location.longitude,
          phone: donorDetails.phone,
          email: userAuth.email,
          lastDonationDate: donorDetails.lastDonationDate,
          isAvailable: donorDetails.isAvailable,
          totalDonations: donorDetails.lastDonationDate ? 1 : 0,
          verified: true,
          registeredDate: new Date().toISOString().split('T')[0],
          weightKg: donorDetails.weightKg,
          preferredContact: donorDetails.preferredContact,
          eligibilityStatus: donorDetails.eligibilityStatus,
          eligibilityReason: donorDetails.eligibilityReason,
          notes: 'Newly enrolled voluntary donor through Punjab community portal.',
        };

        try {
          await setDoc(doc(db, 'donors', userAuth.id), newRegisteredDonor);
        } catch (saveErr) {
          console.warn('Could not save donor to Firestore:', saveErr);
        }

        setDonors((prev) => {
          const filtered = prev.filter((d) => d.id !== userAuth.id);
          return [newRegisteredDonor, ...filtered];
        });
      }
    }
  };

  // Log Out handler: clears all user state and local storage
  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (e) {
      console.warn('Sign out error:', e);
    }
    setUserAuth(null);
    setDonorDetails(null);
    setUserLocation(null);
    setDonors([]);
    setRequests([]);
    setCamps([]);
    setReportTickets([]);
    localStorage.clear();
    setActiveTab('search');
  };

  // Hero search submit
  const handleHeroSearch = () => {
    setFilters((prev) => ({
      ...prev,
      bloodGroup: heroBloodGroup,
      city: heroCity,
      maxDistanceKm: heroRadiusKm,
    }));
    setActiveTab('search');
    const el = document.getElementById('find-donors');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // One-time Admin mock data purge from Firestore
  const handlePurgeAllMockData = async () => {
    const collectionsToClean = ['donors', 'requests', 'camps', 'reports'];
    for (const colName of collectionsToClean) {
      try {
        const colRef = collection(db, colName);
        const snapshot = await getDocs(colRef);
        for (const docSnap of snapshot.docs) {
          const id = docSnap.id;
          if (
            id.startsWith('donor-') || 
            id.startsWith('req-') || 
            id.startsWith('camp-') || 
            id.startsWith('rep-') || 
            id.startsWith('usr-demo')
          ) {
            await deleteDoc(doc(db, colName, id));
          }
        }
      } catch (e) {
        console.warn(`Purge error on ${colName}:`, e);
      }
    }
    localStorage.removeItem('bdf_donors');
    localStorage.removeItem('bdf_requests');
    localStorage.removeItem('bdf_camps');
    localStorage.removeItem('bdf_reports');
    setDonors((prev) => prev.filter(d => !d.id.startsWith('donor-') && !d.id.startsWith('usr-demo')));
    setRequests((prev) => prev.filter(r => !r.id.startsWith('req-')));
    setCamps((prev) => prev.filter(c => !c.id.startsWith('camp-')));
    setReportTickets((prev) => prev.filter(t => !t.id.startsWith('rep-')));
  };

  // Emergency Requests handlers
  const handleCreateRequest = async (newRequestData: Omit<BloodRequest, 'id' | 'createdAt' | 'status'>) => {
    if (!userAuth) return;
    const newReq: BloodRequest = {
      ...newRequestData,
      id: `request-${Date.now()}-${userAuth.id.slice(0, 5)}`,
      requesterId: userAuth.id,
      status: 'Pending',
      createdAt: new Date().toISOString(),
    };
    try {
      await setDoc(doc(db, 'requests', newReq.id), newReq);
    } catch (err) {
      console.warn('Error saving request to Firestore:', err);
    }
    setRequests((prev) => [newReq, ...prev.filter(r => r.id !== newReq.id)]);
  };

  const handleUpdateRequestStatus = async (requestId: string, newStatus: RequestStatus) => {
    const resolvedAt = newStatus !== 'Pending' ? new Date().toISOString() : undefined;
    const donorPhone = newStatus === 'Accepted' && currentDonor ? currentDonor.phone : undefined;
    try {
      await updateDoc(doc(db, 'requests', requestId), {
        status: newStatus,
        resolvedAt: resolvedAt || null,
        ...(donorPhone ? { donorPhone } : {}),
      });
    } catch (err) {
      console.warn('Error updating request status in Firestore:', err);
    }
    setRequests((prev) =>
      prev.map((r) =>
        r.id === requestId
          ? {
              ...r,
              status: newStatus,
              resolvedAt,
              ...(donorPhone ? { donorPhone } : {}),
            }
          : r
      )
    );
  };

  // Donor registration & management
  const handleRegisterDonor = async (newDonor: Donor) => {
    const donorToSave: Donor = {
      ...newDonor,
      id: userAuth ? userAuth.id : newDonor.id,
      email: userAuth ? userAuth.email : newDonor.email,
    };
    try {
      await setDoc(doc(db, 'donors', donorToSave.id), donorToSave);
      if (userAuth) {
        await setDoc(doc(db, 'users', userAuth.id), {
          donorDetails: donorToSave,
          onboardingCompleted: true,
        }, { merge: true });
      }
    } catch (err) {
      console.warn('Error saving donor to Firestore:', err);
    }
    setDonors((prev) => [donorToSave, ...prev.filter(d => d.id !== donorToSave.id)]);
  };

  const handleUpdateDonor = async (updatedDonor: Donor) => {
    try {
      await setDoc(doc(db, 'donors', updatedDonor.id), updatedDonor, { merge: true });
      if (userAuth && userAuth.id === updatedDonor.id) {
        await setDoc(doc(db, 'users', userAuth.id), {
          donorDetails: updatedDonor,
          isAvailable: updatedDonor.isAvailable,
        }, { merge: true });
      }
    } catch (err) {
      console.warn('Error updating donor in Firestore:', err);
    }
    setDonors((prev) => prev.map((d) => (d.id === updatedDonor.id ? updatedDonor : d)));
  };

  const handleDeleteDonor = async (donorId: string) => {
    try {
      await deleteDoc(doc(db, 'donors', donorId));
    } catch (err) {
      console.warn('Error deleting donor from Firestore:', err);
    }
    setDonors((prev) => prev.filter((d) => d.id !== donorId));
  };

  const handleAddDonor = async (newDonor: Donor) => {
    try {
      await setDoc(doc(db, 'donors', newDonor.id), newDonor);
    } catch (err) {
      console.warn('Error adding donor to Firestore:', err);
    }
    setDonors((prev) => [newDonor, ...prev]);
  };

  const handleReportDonor = async (ticket: Omit<ReportTicket, 'id' | 'createdAt'>) => {
    const newTicket: ReportTicket = {
      ...ticket,
      id: `report-${Date.now()}`,
      createdAt: new Date().toISOString(),
      status: 'open',
    };
    try {
      await setDoc(doc(db, 'reports', newTicket.id), newTicket);
    } catch (err) {
      console.warn('Error creating report in Firestore:', err);
    }
    setReportTickets((prev) => [...prev, newTicket]);
  };

  const handleUpdateReport = async (updatedReport: ReportTicket) => {
    try {
      await setDoc(doc(db, 'reports', updatedReport.id), updatedReport, { merge: true });
    } catch (err) {
      console.warn('Error updating report in Firestore:', err);
    }
    setReportTickets((prev) => prev.map((r) => (r.id === updatedReport.id ? updatedReport : r)));
  };

  const handleAddCamp = async (newCamp: DonationCamp) => {
    try {
      await setDoc(doc(db, 'camps', newCamp.id), newCamp);
    } catch (err) {
      console.warn('Error saving camp to Firestore:', err);
    }
    setCamps((prev) => [newCamp, ...prev]);
  };

  const handleDeleteCamp = async (campId: string) => {
    try {
      await deleteDoc(doc(db, 'camps', campId));
    } catch (err) {
      console.warn('Error deleting camp from Firestore:', err);
    }
    setCamps((prev) => prev.filter((c) => c.id !== campId));
  };

  const handleRegisterForCamp = (campId: string) => {
    setCamps((prev) =>
      prev.map((c) =>
        c.id === campId
          ? {
              ...c,
              registeredCount: c.isUserRegistered ? c.registeredCount - 1 : c.registeredCount + 1,
              isUserRegistered: !c.isUserRegistered,
            }
          : c
      )
    );
  };

  // ======================================================================
  // ACCESS RULE GATEKEEPER:
  // If not logged in -> STEP 1
  // If at step 2 -> STEP 2
  // If at step 3 -> STEP 3
  // ======================================================================
  if (!userAuth) {
    return <Step1Auth onAuthSuccess={handleAuthSuccess} />;
  }

  if (userAuth.onboardingStep === 2) {
    return (
      <Step2DonorDetails
        userAuth={userAuth}
        initialData={donorDetails}
        onSaveAndNext={handleSaveStep2Details}
        onBack={() => {
          // Go back to Step 1
          setUserAuth(null);
          localStorage.removeItem('bdf_user_auth');
        }}
      />
    );
  }

  if (userAuth.onboardingStep === 3) {
    return (
      <Step3Location
        initialLocation={userLocation}
        onFinishSetup={handleFinishStep3Location}
        onBack={() => {
          // Go back to Step 2
          const backUser: UserAuth = { ...userAuth, onboardingStep: 2 };
          setUserAuth(backUser);
          localStorage.setItem('bdf_user_auth', JSON.stringify(backUser));
        }}
      />
    );
  }

  // Derive current user's donor profile strictly from userAuth and donors registry
  const currentDonor: Donor | null = donors.find((d) => d.id === userAuth.id) || (donorDetails ? {
    id: userAuth.id,
    name: donorDetails.fullName || userAuth.name,
    age: donorDetails.age,
    gender: donorDetails.gender,
    bloodGroup: donorDetails.bloodGroup,
    city: userLocation?.city || 'Ludhiana',
    area: userLocation?.area || 'Model Town',
    latitude: userLocation?.latitude || 30.9010,
    longitude: userLocation?.longitude || 75.8573,
    phone: donorDetails.phone,
    email: userAuth.email,
    lastDonationDate: donorDetails.lastDonationDate,
    isAvailable: donorDetails.isAvailable,
    totalDonations: 0,
    verified: true,
    registeredDate: new Date().toISOString().split('T')[0],
    weightKg: donorDetails.weightKg,
    preferredContact: donorDetails.preferredContact,
    eligibilityStatus: donorDetails.eligibilityStatus,
    eligibilityReason: donorDetails.eligibilityReason,
    notes: 'Voluntary community donor registered in Punjab network.'
  } : null);

  return (
    <div className="min-h-screen flex flex-col bg-stone-50 text-stone-900 dark:bg-[#0F1424] dark:text-stone-100 transition-colors">
      
      {/* Sticky Top Bar Contract with Nearby & Logout */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isDark={isDark}
        setIsDark={setIsDark}
        pendingRequestCount={pendingRequestsForCurrentUser}
        onOpenPrivacy={() => setPrivacyModalOpen(true)}
        userAuth={userAuth}
        userLocation={userLocation}
        onLogout={handleLogout}
      />

      {/* Main App Content */}
      <main className="flex-1">
        
        {/* TAB 1: HOME / SEARCH */}
        {activeTab === 'search' && (
          <div>
            <HeroSection
              selectedGroup={heroBloodGroup}
              setSelectedGroup={setHeroBloodGroup}
              selectedCity={heroCity}
              setSelectedCity={setHeroCity}
              selectedRadiusKm={heroRadiusKm}
              setSelectedRadiusKm={setHeroRadiusKm}
              onSearchSubmit={handleHeroSearch}
              totalDonors={donors.length}
              totalRequests={requests.length}
            />

            {/* Quick Preview of Nearest Certified Hospitals */}
            <div className="bg-white/80 dark:bg-[#13192F]/80 backdrop-blur-sm border-b border-stone-200/80 dark:border-stone-850 py-8">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#B3202F] dark:text-rose-400">
                      Emergency Facilities Near You
                    </span>
                    <h3 className="text-xl font-bold text-stone-900 dark:text-white font-serif-heading">
                      Nearest Certified Blood Banks & Camps
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveTab('nearby')}
                    className="text-xs font-bold text-[#B3202F] dark:text-rose-400 hover:underline flex items-center gap-1 self-start sm:self-auto cursor-pointer"
                  >
                    <span>View all facilities & map</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {hospitals.slice(0, 2).map((h) => {
                    const dist = userLocation
                      ? calculateDistanceKm(userLocation.latitude, userLocation.longitude, h.latitude, h.longitude)
                      : undefined;
                    return (
                      <div
                        key={h.id}
                        className="bdf-card-lift p-5 rounded-3xl bg-white/90 dark:bg-[#182038]/90 backdrop-blur-md border border-stone-200/80 dark:border-stone-800 shadow-sm flex flex-col justify-between"
                      >
                        <div className="space-y-1">
                          <div className="flex justify-between items-start gap-2">
                            <h4 className="font-bold text-xs text-stone-900 dark:text-white line-clamp-1">
                              {h.name}
                            </h4>
                            {dist !== undefined && (
                              <span className="text-[11px] font-extrabold text-[#B3202F] dark:text-rose-400 font-mono shrink-0">
                                {formatDistance(dist)}
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-stone-500 dark:text-stone-400 line-clamp-1">{h.address}</p>
                          <span className="inline-block text-[10px] font-semibold text-[#1FA89A]">
                            24/7 Emergency Blood Bank
                          </span>
                        </div>
                        <div className="mt-3 pt-2.5 border-t border-stone-100 dark:border-stone-800/80 flex justify-between items-center text-xs">
                          <span className="text-stone-400 font-mono text-[11px]">{h.phone}</span>
                          <button
                            onClick={() => setActiveTab('nearby')}
                            className="text-[#B3202F] dark:text-rose-400 font-bold text-[11px] hover:underline cursor-pointer"
                          >
                            Details
                          </button>
                        </div>
                      </div>
                    );
                  })}

                  {/* 1 Highlight Camp if any */}
                  {camps[0] ? (
                    <div className="bdf-card-lift p-5 rounded-3xl bg-sky-50/70 dark:bg-[#15233D]/90 backdrop-blur-md border border-sky-200/80 dark:border-sky-900/60 shadow-sm flex flex-col justify-between">
                      <div className="space-y-1">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-sky-700 dark:text-sky-400">
                          Upcoming Drive · {camps[0].date}
                        </span>
                        <h4 className="font-bold text-xs text-stone-900 dark:text-white line-clamp-1">
                          {camps[0].title}
                        </h4>
                        <p className="text-[11px] text-stone-500 dark:text-stone-400 line-clamp-1">{camps[0].venue}</p>
                      </div>
                      <div className="mt-3 pt-2.5 border-t border-sky-200/60 dark:border-sky-900/60 flex justify-between items-center text-xs">
                        <span className="text-stone-600 dark:text-stone-300 text-[11px]">
                          <strong>{camps[0].registeredCount}</strong> volunteers
                        </span>
                        <button
                          onClick={() => setActiveTab('nearby')}
                          className="text-sky-700 dark:text-sky-400 font-bold text-[11px] hover:underline cursor-pointer"
                        >
                          Register / Remind
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="p-5 rounded-3xl bg-stone-50 dark:bg-[#182038]/60 border border-dashed border-stone-200 dark:border-stone-800 flex flex-col justify-center items-center text-center">
                      <Calendar className="w-5 h-5 text-stone-400 mb-1" />
                      <p className="text-xs text-stone-500">No scheduled donation camps today</p>
                      <button
                        onClick={() => setActiveTab('nearby')}
                        className="text-[#B3202F] dark:text-rose-400 font-bold text-[11px] hover:underline mt-1 cursor-pointer"
                      >
                        Explore all facilities
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Main Donor Directory */}
            <DonorList
              donors={donors}
              filters={filters}
              setFilters={setFilters}
              onRequestBlood={(donor) => setRequestTargetDonor(donor)}
              onReportDonor={(donor) => setReportTargetDonor(donor)}
              currentDonorId={userAuth.id}
              acceptedDonorIds={acceptedDonorIds}
              userLocation={userLocation}
              onUpdateLocation={(loc) => setUserLocation(loc)}
              onNavigateToRegister={() => setActiveTab('register')}
            />

            <HowItWorks
              onRegisterClick={() => setActiveTab('register')}
              onSearchClick={() => {
                const el = document.getElementById('find-donors');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
            />

            <CompatibilityChart />
          </div>
        )}

        {/* TAB 2: NEARBY FACILITIES (Hospitals, Blood Banks & Donation Camps) */}
        {activeTab === 'nearby' && (
          <NearbyHospitalsAndCamps
            userLocation={userLocation}
            hospitals={hospitals}
            camps={camps}
            onAddCamp={handleAddCamp}
            onRegisterForCamp={handleRegisterForCamp}
          />
        )}

        {/* TAB 3: COMPATIBILITY MATRIX */}
        {activeTab === 'compatibility' && (
          <div>
            <CompatibilityChart />
          </div>
        )}

        {/* TAB 4: HOW IT WORKS */}
        {activeTab === 'how-it-works' && (
          <div>
            <HowItWorks
              onRegisterClick={() => setActiveTab('register')}
              onSearchClick={() => setActiveTab('search')}
            />
          </div>
        )}

        {/* TAB 5: REGISTER DONOR */}
        {activeTab === 'register' && (
          <DonorRegistrationForm
            onRegisterSuccess={handleRegisterDonor}
            onNavigateToSearch={() => setActiveTab('search')}
          />
        )}

        {/* TAB 6: DONOR DASHBOARD */}
        {activeTab === 'dashboard' && (
          currentDonor ? (
            <DonorDashboard
              currentDonor={currentDonor}
              onUpdateDonor={handleUpdateDonor}
              requests={requests}
              onUpdateRequestStatus={handleUpdateRequestStatus}
              onNavigateToRegister={() => setActiveTab('register')}
            />
          ) : (
            <div className="max-w-2xl mx-auto py-16 px-4 text-center space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 mx-auto flex items-center justify-center shadow-xs animate-float-gentle">
                <HeartHandshake className="w-8 h-8" />
              </div>
              <h2 className="text-2xl font-bold font-serif-heading text-stone-900 dark:text-white">
                Join the Punjab Donor Registry
              </h2>
              <p className="text-sm text-stone-600 dark:text-stone-400 max-w-md mx-auto leading-relaxed">
                You haven't completed your voluntary blood donor registration yet. Complete your profile to appear in searches and receive direct emergency requests.
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('register')}
                className="px-7 py-3.5 bg-gradient-to-r from-[#B3202F] to-[#FF6B6B] hover:opacity-95 active:scale-[0.98] text-white rounded-2xl font-bold text-sm shadow-lg shadow-rose-900/25 cursor-pointer transition-all"
              >
                Complete Donor Registration
              </button>
            </div>
          )
        )}

        {/* TAB 7: STATE ADMIN OPERATIONS PORTAL (Verified Admin Only) */}
        {activeTab === 'admin' && userAuth?.isAdmin && (
          <AdminPanel
            donors={donors}
            onUpdateDonor={handleUpdateDonor}
            onDeleteDonor={handleDeleteDonor}
            onAddDonor={handleAddDonor}
            requests={requests}
            onUpdateRequestStatus={handleUpdateRequestStatus}
            reports={reportTickets}
            onUpdateReport={handleUpdateReport}
            camps={camps}
            onAddCamp={handleAddCamp}
            onDeleteCamp={handleDeleteCamp}
            hospitals={hospitals}
            onExitAdminView={() => setActiveTab('search')}
            adminEmail={userAuth?.email || 'kkkanishkgupta24206@gmail.com'}
            onPurgeMockData={handlePurgeAllMockData}
          />
        )}

      </main>

      {/* Modals */}
      <RequestModal
        donor={requestTargetDonor}
        onClose={() => setRequestTargetDonor(null)}
        onSubmitRequest={handleCreateRequest}
      />

      <ReportModal
        donor={reportTargetDonor}
        onClose={() => setReportTargetDonor(null)}
        onSubmitReport={handleReportDonor}
      />

      <PrivacyNoticeModal
        isOpen={privacyModalOpen}
        onClose={() => setPrivacyModalOpen(false)}
      />

      {/* Footer */}
      <Footer
        onOpenPrivacy={() => setPrivacyModalOpen(true)}
        onNavigateTab={(tab) => setActiveTab(tab)}
        isAdmin={!!userAuth?.isAdmin}
      />

    </div>
  );
}
