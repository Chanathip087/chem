import React, { useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Globe2,
  HelpCircle,
  Lightbulb,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import {
  FORMULA_CARDS,
  INDICATORS,
  QUIZ_QUESTIONS,
  REAL_WORLD_TOPICS,
} from '../chemistry/data';
import { SciText } from '../components/SciNotation';

type SubTabId = 'formulas' | 'realworld' | 'quiz';

export const Module4LearnQuiz: React.FC = () => {
  const [subTab, setSubTab] = useState<SubTabId>('formulas');

  // Real-World Interactive Topic Selection
  const [selectedTopicId, setSelectedTopicId] = useState<string>(REAL_WORLD_TOPICS[0].id);

  // Quiz State: map of questionId -> selectedOptionIndex
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});

  // Quiz Stats
  const answeredCount = Object.keys(selectedAnswers).length;
  const correctCount = QUIZ_QUESTIONS.reduce((acc, q) => {
    return acc + (selectedAnswers[q.id] === q.correctIndex ? 1 : 0);
  }, 0);

  const handleSelectOption = (questionId: number, optionIndex: number) => {
    if (selectedAnswers[questionId] !== undefined) return; // lock once answered for instant fair checking
    setSelectedAnswers((prev) => ({ ...prev, [questionId]: optionIndex }));
  };

  const handleResetQuiz = () => {
    setSelectedAnswers({});
  };

  const activeTopic =
    REAL_WORLD_TOPICS.find((t) => t.id === selectedTopicId) || REAL_WORLD_TOPICS[0];

  return (
    <div className="max-w-[1400px] mx-auto px-4 py-5 space-y-5">
      {/* Sub-navigation Tabs */}
      <div className="bg-white rounded-2xl border border-slate-200 p-2 shadow-sm flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSubTab('formulas')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
              subTab === 'formulas'
                ? 'bg-[#0284C7] text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>1. คลังสูตรกรด-เบส</span>
          </button>

          <button
            type="button"
            onClick={() => setSubTab('realworld')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
              subTab === 'realworld'
                ? 'bg-[#0284C7] text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Globe2 className="w-4 h-4" />
            <span>2. เคมีกรด-เบสในชีวิตจริง</span>
          </button>

          <button
            type="button"
            onClick={() => setSubTab('quiz')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
              subTab === 'quiz'
                ? 'bg-[#0284C7] text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <HelpCircle className="w-4 h-4" />
            <span>3. แบบทดสอบ (10 ข้อ)</span>
            <span
              className={`px-2 py-0.5 rounded-full text-[11px] font-mono ${
                subTab === 'quiz'
                  ? 'bg-white/20 text-white'
                  : 'bg-sky-100 text-sky-800'
              }`}
            >
              {answeredCount}/10
            </span>
          </button>
        </div>

        <div className="text-xs text-slate-500 px-2 hidden md:block">
          เนื้อหาครอบคลุมหลักการและทฤษฎีเคมีเรื่องกรด-เบส
        </div>
      </div>

      {/* ===================================================================== */}
      {/* SUB-TAB 1: FORMULA BANK                                               */}
      {/* ===================================================================== */}
      {subTab === 'formulas' && (
        <div className="space-y-6">
          {/* Complete Formula Cards Grid */}
          <div>
            <h3 className="text-base font-bold text-slate-900 mb-3">
              สรุปสูตรสำคัญบทกรด-เบส
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {FORMULA_CARDS.map((card) => (
                <div
                  key={card.id}
                  className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col justify-between"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                      <h4 className="text-sm font-bold text-slate-900 leading-snug">{card.title}</h4>
                      <span className="shrink-0 whitespace-nowrap text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200">
                        {card.category}
                      </span>
                    </div>
                    <div className="px-3.5 py-2.5 rounded-xl bg-slate-900 text-sky-300 font-mono text-xs sm:text-sm font-semibold mb-2.5 break-words overflow-x-auto leading-relaxed">
                      <SciText text={card.formulaDisplay} />
                    </div>
                    <ul className="space-y-1 text-xs text-slate-600 list-disc list-inside">
                      {card.variablesThai.map((v, i) => (
                        <li key={i}>
                          <SciText text={v} />
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="mt-3 pt-2.5 border-t border-slate-100 text-xs text-amber-800 flex items-start gap-1.5">
                    <Lightbulb className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                    <span>{card.noteThai}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Indicator Transition Ranges (merged from Formula Drawer) */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <h3 className="text-base font-bold text-slate-900 mb-3">
              ช่วงการเปลี่ยนสีของอินดิเคเตอร์สำคัญ
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {INDICATORS.map((ind) => (
                <div
                  key={ind.id}
                  className="bg-slate-50 rounded-xl p-3.5 border border-slate-200 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-slate-800">{ind.thaiName}</div>
                    <div className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                      {ind.rangeDescription}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span
                      className="w-5 h-5 rounded-full border border-slate-300 shadow-sm"
                      style={{ backgroundColor: ind.lowColorHex }}
                    />
                    <span className="text-xs text-slate-400">→</span>
                    <span
                      className="w-5 h-5 rounded-full border border-slate-300 shadow-sm"
                      style={{ backgroundColor: ind.highColorHex }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* SUB-TAB 2: REAL-WORLD ACID-BASE APPLICATIONS                          */}
      {/* ===================================================================== */}
      {subTab === 'realworld' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left Selector Cards */}
          <div className="lg:col-span-5 space-y-2.5">
            {REAL_WORLD_TOPICS.map((topic) => {
              const active = topic.id === selectedTopicId;
              return (
                <button
                  key={topic.id}
                  type="button"
                  onClick={() => setSelectedTopicId(topic.id)}
                  className={`w-full text-left p-4 rounded-2xl border transition-all ${
                    active
                      ? 'bg-white border-sky-500 ring-2 ring-sky-500/20 shadow-md'
                      : 'bg-white/80 border-slate-200 hover:bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                    <span className="shrink-0 whitespace-nowrap text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200">
                      {topic.badge}
                    </span>
                    <span className="shrink-0 whitespace-nowrap font-mono text-xs font-bold text-slate-600">
                      {topic.phRange}
                    </span>
                  </div>
                  <h3 className="text-sm sm:text-base font-bold text-slate-900 mt-1">
                    {topic.title}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">{topic.subtitle}</p>
                </button>
              );
            })}
          </div>

          {/* Right Detailed Interactive Panel */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-sky-100 text-sky-800">
                {activeTopic.badge}
              </span>
              <span className="px-3 py-1 rounded-lg bg-emerald-50 border border-emerald-200 font-mono text-xs font-bold text-emerald-800">
                ช่วงควบคุม: {activeTopic.phRange}
              </span>
            </div>

            <div>
              <h2 className="text-xl font-bold text-slate-900">{activeTopic.title}</h2>
              <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                {activeTopic.summary}
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-900 text-sky-300 font-mono text-xs sm:text-sm font-semibold break-words overflow-x-auto leading-relaxed">
              สมการหลัก: {activeTopic.equation}
            </div>

            <div className="space-y-2.5">
              <h4 className="text-sm font-bold text-slate-800">
                กลไกทางเคมีและการประยุกต์ใช้:
              </h4>
              {activeTopic.mechanismSteps.map((step, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200"
                >
                  <span className="w-6 h-6 rounded-full bg-[#0284C7] text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">{step}</p>
                </div>
              ))}
            </div>

            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-2.5">
              <Sparkles className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="text-xs sm:text-sm text-amber-950 leading-relaxed">
                <strong>เกร็ดความรู้เชื่อมโยงข้อสอบ: </strong>
                {activeTopic.highlightFact}
              </div>
            </div>
          </div>

          {/* Indicator Transition Ranges (merged from Formula Drawer) */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <h3 className="text-base font-bold text-slate-900 mb-3">
              ช่วงการเปลี่ยนสีของอินดิเคเตอร์สำคัญ
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {INDICATORS.map((ind) => (
                <div
                  key={ind.id}
                  className="bg-slate-50 rounded-xl p-3.5 border border-slate-200 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-slate-800">{ind.thaiName}</div>
                    <div className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                      {ind.rangeDescription}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span
                      className="w-5 h-5 rounded-full border border-slate-300 shadow-sm"
                      style={{ backgroundColor: ind.lowColorHex }}
                    />
                    <span className="text-xs text-slate-400">→</span>
                    <span
                      className="w-5 h-5 rounded-full border border-slate-300 shadow-sm"
                      style={{ backgroundColor: ind.highColorHex }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* SUB-TAB 3: 10-QUESTION ACID-BASE QUIZ                               */}
      {/* ===================================================================== */}
      {subTab === 'quiz' && (
        <div className="space-y-5">
          {/* Score & Progress Header Card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-sky-100 text-sky-700 flex items-center justify-center">
                <Award className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-bold text-slate-900">
                  แบบทดสอบวัดความเข้าใจ เรื่อง กรด-เบส (10 ข้อ)
                </h2>
                <p className="text-xs text-slate-500">
                  คลิกเลือกคำตอบเพื่อตรวจทันที พร้อมคำอธิบายวิธีคิดละเอียดทุกข้อ
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="px-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-right">
                <div className="text-[11px] text-slate-500 font-semibold">คะแนนปัจจุบัน</div>
                <div className="font-mono text-lg font-bold text-sky-700">
                  {correctCount} / {QUIZ_QUESTIONS.length}{' '}
                  <span className="text-xs text-slate-400 font-normal">
                    (ตอบแล้ว {answeredCount} ข้อ)
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleResetQuiz}
                className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                <span>เริ่มทำใหม่</span>
              </button>
            </div>
          </div>

          {/* Completion Summary Banner when all 10 answered */}
          {answeredCount === QUIZ_QUESTIONS.length && (
            <div className="bg-gradient-to-r from-sky-600 to-blue-700 rounded-2xl p-5 text-white shadow-md flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-sky-100">
                  สรุปผลการทำแบบทดสอบครบ 10 ข้อ
                </div>
                <div className="text-xl sm:text-2xl font-bold mt-1">
                  คุณทำได้ {correctCount} เต็ม {QUIZ_QUESTIONS.length} คะแนน (
                  {Math.round((correctCount / QUIZ_QUESTIONS.length) * 100)}%)
                </div>
                <p className="text-xs sm:text-sm text-sky-100 mt-1">
                  {correctCount >= 8
                    ? 'ยอดเยี่ยมมาก! เข้าใจแนวคิดสมดุลกรด-เบส ไฮโดรลิซิส บัฟเฟอร์ และการไทเทรตอย่างแม่นยำ'
                    : correctCount >= 5
                    ? 'ทำได้ดี! ลองทบทวนเฉลยด้านล่างและฝึกทดลองในแล็บ 3D เพิ่มเติมจะช่วยให้แม่นยำยิ่งขึ้น'
                    : 'ไม่เป็นไรนะ! ลองอ่านคำอธิบายทีละขั้นตอนและกลับไปทดลองปรับค่าในโมดูล 1–3 แล้วกลับมาทำใหม่อีกครั้ง'}
                </p>
              </div>
              <button
                type="button"
                onClick={handleResetQuiz}
                className="px-4 py-2.5 rounded-xl bg-white text-sky-800 font-bold text-xs sm:text-sm shadow hover:bg-sky-50 transition-colors"
              >
                ทำแบบทดสอบใหม่อีกครั้ง
              </button>
            </div>
          )}

          {/* Questions List */}
          <div className="space-y-4">
            {QUIZ_QUESTIONS.map((q) => {
              const userChoice = selectedAnswers[q.id];
              const isAnswered = userChoice !== undefined;
              const isCorrect = userChoice === q.correctIndex;

              return (
                <div
                  key={q.id}
                  className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 text-xs font-bold text-sky-800 bg-sky-50 border border-sky-200 px-2.5 py-0.5 rounded-full">
                      ข้อที่ {q.id} · {q.topicBadge}
                    </span>
                    {isAnswered && (
                      <span
                        className={`shrink-0 whitespace-nowrap inline-flex items-center gap-1 text-xs font-bold px-2.5 py-0.5 rounded-full ${
                          isCorrect
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-rose-50 text-rose-700 border border-rose-200'
                        }`}
                      >
                        {isCorrect ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>ตอบถูก</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="w-3.5 h-3.5" />
                            <span>ตอบผิด</span>
                          </>
                        )}
                      </span>
                    )}
                  </div>

                  <p className="text-sm sm:text-base font-bold text-slate-900 leading-relaxed">
                    <SciText text={q.question} />
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    {q.options.map((opt, idx) => {
                      const isThisSelected = userChoice === idx;
                      const isThisRight = idx === q.correctIndex;

                      let btnStyle =
                        'bg-slate-50 border-slate-200 text-slate-800 hover:bg-sky-50 hover:border-sky-300';
                      if (isAnswered) {
                        if (isThisRight) {
                          btnStyle =
                            'bg-emerald-50 border-emerald-400 text-emerald-950 font-semibold';
                        } else if (isThisSelected && !isThisRight) {
                          btnStyle = 'bg-rose-50 border-rose-400 text-rose-950';
                        } else {
                          btnStyle = 'bg-slate-50/50 border-slate-200 text-slate-400';
                        }
                      }

                      const thaiLabels = ['ก', 'ข', 'ค', 'ง'];

                      return (
                        <button
                          key={idx}
                          type="button"
                          disabled={isAnswered}
                          onClick={() => handleSelectOption(q.id, idx)}
                          className={`text-left px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm transition-all flex items-start gap-2.5 ${btnStyle}`}
                        >
                          <span className="font-bold shrink-0">{thaiLabels[idx]}.</span>
                          <span>{opt}</span>
                        </button>
                      );
                    })}
                  </div>

                  {isAnswered && (
                    <div className="p-3.5 rounded-xl bg-sky-50/80 border border-sky-200 text-xs sm:text-sm text-slate-800 leading-relaxed">
                      <strong className="text-sky-900">เฉลยละเอียด: </strong>
                      <SciText text={q.explanation} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
