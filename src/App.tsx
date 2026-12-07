import React, { startTransition, useCallback, useState } from 'react';
import { ModuleId } from './chemistry/types';
import { Navbar } from './components/Navbar';
import { PhThemeProvider } from './context/PhThemeContext';
import { Module1Theory } from './modules/Module1Theory';
import { Module2Sandbox } from './modules/Module2Sandbox';
import { Module3Titration } from './modules/Module3Titration';
import { Module4LearnQuiz } from './modules/Module4LearnQuiz';

export const App: React.FC = () => {
  const [activeModule, setActiveModule] = useState<ModuleId>('theory');
  const [renderedModule, setRenderedModule] = useState<ModuleId>('theory');

  const handleSelectModule = useCallback((mod: ModuleId) => {
    setActiveModule(mod);
    startTransition(() => {
      setRenderedModule(mod);
    });
  }, []);

  return (
    <PhThemeProvider activeModule={renderedModule}>
      <div className="min-h-screen flex flex-col bg-[#F4F3EE] text-[#1C1917]">
        <Navbar
          activeModule={activeModule}
          onSelectModule={handleSelectModule}
        />

        <main className="flex-1">
          {renderedModule === 'theory' && <Module1Theory />}
          {renderedModule === 'sandbox' && <Module2Sandbox />}
          {renderedModule === 'titration' && <Module3Titration />}
          {renderedModule === 'learn' && <Module4LearnQuiz />}
        </main>
      </div>
    </PhThemeProvider>
  );
};

export default App;
