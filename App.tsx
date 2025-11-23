import React, { useState } from 'react';
import { CaseManager } from './components/CaseManager';
import { Dashboard } from './components/Dashboard';
import { CaseMetadata } from './types';

const App: React.FC = () => {
  const [activeCase, setActiveCase] = useState<CaseMetadata | null>(null);

  const handleSelectCase = (caseData: CaseMetadata) => {
    setActiveCase(caseData);
  };

  const handleBackToDashboard = () => {
    setActiveCase(null);
  };

  if (activeCase) {
    return (
      <CaseManager 
        caseData={activeCase} 
        onBack={handleBackToDashboard} 
      />
    );
  }

  return <Dashboard onSelectCase={handleSelectCase} />;
};

export default App;
