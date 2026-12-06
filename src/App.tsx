import React, { useState } from 'react';
import { ModuleId } from './chemistry/types';
import { FormulaDrawer } from './components/FormulaDrawer';
import { Navbar } from './components/Navbar';
import { Module1Theory } from './modules/Module1Theory';
import { Module2Sandbox } from './modules/Module2Sandbox';
import { Module3Titration } from './modules/Module3Titration';
import { Module4LearnQuiz } from './modules/Module4LearnQuiz';

export const App: React.FC = () => {
  const [activeModule, setActiveModule] = useState<ModuleId>('theory');
  const [isFormulaOpen, setIsFormulaOpen] = useState<boolean>(false);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900">
      <Navbar
        activeModule={activeModule}
        onSelectModule={setActiveModule}
        onToggleFormulaDrawer={() => setIsFormulaOpen((o) => !o)}
      />

      <main className="flex-1">
        {activeModule === 'theory' && <Module1Theory />}
        {activeModule === 'sandbox' && <Module2Sandbox />}
        {activeModule === 'titration' && <Module3Titration />}
        {activeModule === 'learn' && <Module4LearnQuiz />}
      </main>

      <FormulaDrawer
        isOpen={isFormulaOpen}
        onClose={() => setIsFormulaOpen(false)}
      />
    </div>
  );
};

export default App;
