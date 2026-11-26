import React, { useState, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import { getModelStatus } from '../../services/api';

const pageTitles = {
  '/': {
    title: 'Financial Analytics Dashboard',
    description: 'Real-time overview of loan default evaluations and model performance metrics.'
  },
  '/predict': {
    title: 'Loan Default Risk Evaluation',
    description: 'Submit applicant financial parameters for ML-powered default risk scoring.'
  },
  '/history': {
    title: 'Prediction Records & Audit Trail',
    description: 'Comprehensive historical repository of all evaluated credit applications.'
  }
};

export default function Layout() {
  const location = useLocation();
  const [modelStatus, setModelStatus] = useState(null);

  useEffect(() => {
    getModelStatus()
      .then(setModelStatus)
      .catch((err) => console.error("Error fetching model status:", err));
  }, []);

  const currentMeta = pageTitles[location.pathname] || {
    title: 'DefaultGuard Platform',
    description: 'Enterprise Bank Loan Default Prediction Platform'
  };

  return (
    <div className="flex min-h-screen bg-[#F5F7FB]">
      <Sidebar modelStatus={modelStatus} />
      <div className="flex-1 flex flex-col min-w-0">
        <Header title={currentMeta.title} description={currentMeta.description} />
        <main className="flex-1 p-8 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
