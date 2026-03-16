import React, { createContext, useContext, useState } from 'react';

const AuraContext = createContext();

export const useAura = () => useContext(AuraContext);

const carAuras = {
  'Mercedes': { primary: '#2563eb', secondary: '#94a3b8', glow: 'rgba(37, 99, 235, 0.4)', name: 'Executive Blue' },
  'BMW': { primary: '#1e40af', secondary: '#64748b', glow: 'rgba(30, 64, 175, 0.4)', name: 'Performance Indigo' },
  'Porsche': { primary: '#dc2626', secondary: '#450a0a', glow: 'rgba(220, 38, 38, 0.4)', name: 'Racing Crimson' },
  'Lamborghini': { primary: '#f59e0b', secondary: '#78350f', glow: 'rgba(245, 158, 11, 0.4)', name: 'Ignis Gold' },
  'Default': { primary: '#2563eb', secondary: '#64748b', glow: 'rgba(37, 99, 235, 0.4)', name: 'ByLian Standard' }
};

export const AuraProvider = ({ children }) => {
  const [aura, setAura] = useState(carAuras.Default);

  const applyAura = (carName) => {
    const brand = Object.keys(carAuras).find(b => carName?.includes(b)) || 'Default';
    setAura(carAuras[brand]);
    
    // Update CSS variables for global use
    document.documentElement.style.setProperty('--primary', carAuras[brand].primary);
    document.documentElement.style.setProperty('--aura-glow', carAuras[brand].glow);
  };

  return (
    <AuraContext.Provider value={{ aura, applyAura }}>
      <div style={{ '--primary': aura.primary, '--aura-glow': aura.glow }}>
        {children}
      </div>
    </AuraContext.Provider>
  );
};
