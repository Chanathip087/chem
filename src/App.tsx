import React, { useState } from 'react';
import { ModuleId } from './chemistry/types';
import { Navbar } from './components/Navbar';
import { PhThemeProvider } from './context/PhThemeContext';
import { Module1Theory } from './modules/Module1Theory';
import { Module2Sandbox } from './modules/Module2Sandbox';
import { Module3Titration } from './modules/Module3Titration';
import { Module4LearnQuiz } from './modules/Module4LearnQuiz';

export const App: React.FC = () => {
  const [activeModule, setActiveModule] = useState<ModuleId>('theory');

  return (
    <PhThemeProvider activeModule={activeModule}>
      <div className="min-h-screen flex flex-col bg-[#F4F3EE] text-[#1C1917]">
        <Navbar
          activeModule={activeModule}
          onSelectModule={setActiveModule}
        />

        <main className="flex-1">
          {activeModule === 'theory' && <Module1Theory />}
          {activeModule === 'sandbox' && <Module2Sandbox />}
          {activeModule === 'titration' && <Module3Titration />}
          {activeModule === 'learn' && <Module4LearnQuiz />}
        </main>
      </div>
    </PhThemeProvider>
  );
};

export default App;
