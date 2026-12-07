import React, { useMemo, useRef, useState } from 'react';
import {
  Award,
  CheckCircle2,
  ClipboardCheck,
  Globe,
  Minus,
  Network,
  Plus,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { QUIZ_QUESTIONS, REAL_WORLD_TOPICS } from '../chemistry/data';
import { CollapsibleIconRail, IconRailItem } from '../components/CollapsibleIconRail';
import { FormulaGraphView, FormulaGraphViewHandle } from '../components/FormulaGraphView';
import { SciText } from '../components/SciNotation';

export const Module4LearnQuiz: React.FC = () => {
  const [activePanelId, setActivePanelId] = useState<string | null>(null);
  const graphRef = useRef<FormulaGraphViewHandle | null>(null);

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

  const railItems: IconRailItem[] = useMemo(
    () => [
      {
        id: 'graph',
        label: 'แผนผังสูตร (Obsidian 2D Graph View)',
        icon: Network,
        opensPanel: false,
      },
      {
        id: 'realworld',
        label: 'เคมีกรด-เบสในชีวิตจริง',
        icon: Globe,
      },
      {
        id: 'quiz',
        label: 'แบบทดสอบ ม.5 (10 ข้อ)',
        icon: ClipboardCheck,
        badge: `${answeredCount}/10`,
      },
      {
        id: 'graph-zoom-in',
        label: 'ซูมเข้า (Mind Map)',
        icon: Plus,
        dividerBefore: true,
        onAction: () => graphRef.current?.zoomIn(),
      },
      {
        id: 'graph-zoom-out',
        label: 'ซูมออก (Mind Map)',
        icon: Minus,
        onAction: () => graphRef.current?.zoomOut(),
      },
      {
        id: 'graph-reset',
        label: 'รีเซ็ตมุมมอง Mind Map',
        icon: RotateCcw,
        onAction: () => graphRef.current?.reset(),
      },
    ],
    [answeredCount]
  );

  const renderPanelContent = (panelId: string) => {
    if (panelId === 'realworld') {
      return (
        <div className="space-y-3.5">
          {/* Compact Single-Column Topic Selector */}
          <div className="space-y-1.5">
            {REAL_WORLD_TOPICS.map((topic) => {
              const active = topic.id === selectedTopicId;
              return (
                <button
                  key={topic.id}
                  type="button"
                  onClick={() => setSelectedTopicId(topic.id)}
                  className={`w-full text-left p-2.5 rounded-xl border transition-all ${
                    active
                      ? 'shadow-sm text-[#1C1917]'
                      : 'bg-[#F4F3EE]/70 border-[#E2DFD5] hover:bg-[#ECEAE2]'
                  }`}
                  style={
                    active
                      ? {
                          backgroundColor: 'var(--accent-soft)',
                          borderColor: 'var(--accent-color)',
                        }
                      : undefined
                  }
                >
                  <div className="flex items-center justify-between gap-2 mb-0.5">
                    <span className="shrink-0 whitespace-nowrap text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#CCFBF1] text-teal-900 border border-teal-200">
                      {topic.badge}
                    </span>
                    <span className="shrink-0 whitespace-nowrap font-mono text-[10px] font-bold text-[#57534E]">
                      {topic.phRange}
                    </span>
                  </div>
                  <h3 className="text-xs font-bold text-[#1C1917] leading-snug">{topic.title}</h3>
                  <p className="text-[11px] text-[#57534E] mt-0.5 leading-snug">{topic.subtitle}</p>
                </button>
              );
            })}
          </div>

          {/* Active Topic Detail Card */}
          <div className="pt-3 border-t border-[#E2DFD5] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#CCFBF1] text-teal-900">
                {activeTopic.badge}
              </span>
              <span className="px-2.5 py-0.5 rounded-lg bg-[#ECEAE2] border border-[#E2DFD5] font-mono text-[11px] font-bold text-[#1C1917]">
                ช่วงควบคุม: {activeTopic.phRange}
              </span>
            </div>

            <div>
              <h3 className="text-sm font-bold text-[#1C1917] leading-snug">{activeTopic.title}</h3>
              <p className="text-xs text-[#57534E] mt-1 leading-relaxed">{activeTopic.summary}</p>
            </div>

            <div className="p-2.5 rounded-xl bg-[#ECEAE2] border border-[#E2DFD5] text-[#1C1917] font-mono text-[11px] font-semibold break-words leading-relaxed">
              สมการหลัก: {activeTopic.equation}
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-bold text-[#1C1917]">
                กลไกทางเคมีและการประยุกต์ใช้:
              </h4>
              {activeTopic.mechanismSteps.map((step, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-2.5 p-2.5 rounded-xl bg-[#F4F3EE]/80 border border-[#E2DFD5]"
                >
                  <span
                    className="w-5 h-5 rounded-full text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5"
                    style={{ backgroundColor: 'var(--accent-color)' }}
                  >
                    {idx + 1}
                  </span>
                  <p className="text-xs text-[#1C1917] leading-relaxed">{step}</p>
                </div>
              ))}
            </div>

            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-2">
              <Sparkles className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div className="text-xs text-amber-950 leading-relaxed">
                <strong>เกร็ดความรู้เชื่อมโยงข้อสอบ: </strong>
                {activeTopic.highlightFact}
              </div>
            </div>
          </div>
        </div>
      );
    }

    // panelId === 'quiz'
    return (
      <div className="space-y-3.5">
        {/* Compact Score & Reset Header */}
        <div className="bg-[#F4F3EE] rounded-xl border border-[#E2DFD5] p-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#CCFBF1] text-[#0D9488] flex items-center justify-center shrink-0">
              <Award className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] text-[#57534E] font-semibold">คะแนนปัจจุบัน</div>
              <div className="font-mono text-sm font-bold text-[#0D9488]">
                {correctCount} / {QUIZ_QUESTIONS.length}{' '}
                <span className="text-[11px] text-[#57534E] font-normal">
                  (ตอบแล้ว {answeredCount})
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleResetQuiz}
            className="shrink-0 flex items-center gap-1 px-2.5 py-2 rounded-xl text-xs font-bold bg-white hover:bg-[#ECEAE2] text-[#1C1917] border border-[#E2DFD5] transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>เริ่มทำใหม่</span>
          </button>
        </div>

        {/* Completion Summary Banner when all 10 answered */}
        {answeredCount === QUIZ_QUESTIONS.length && (
          <div className="bg-gradient-to-r from-[#1C1917] to-[#292524] rounded-xl p-3.5 text-white shadow-sm space-y-2">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-teal-300">
              สรุปผลการทำแบบทดสอบครบ 10 ข้อ
            </div>
            <div className="text-base font-bold">
              คุณทำได้ {correctCount} เต็ม {QUIZ_QUESTIONS.length} คะแนน (
              {Math.round((correctCount / QUIZ_QUESTIONS.length) * 100)}%)
            </div>
            <p className="text-xs text-stone-200 leading-relaxed">
              {correctCount >= 8
                ? 'ยอดเยี่ยมมาก! เข้าใจแนวคิดสมดุลกรด-เบส ไฮโดรลิซิส บัฟเฟอร์ และการไทเทรตอย่างแม่นยำ'
                : correctCount >= 5
                ? 'ทำได้ดี! ลองทบทวนเฉลยด้านล่างและฝึกทดลองในแล็บ 3D เพิ่มเติมจะช่วยให้แม่นยำยิ่งขึ้น'
                : 'ไม่เป็นไรนะ! ลองอ่านคำอธิบายทีละขั้นตอนและกลับไปทดลองปรับค่าในโมดูล 1–3 แล้วกลับมาทำใหม่อีกครั้ง'}
            </p>
            <button
              type="button"
              onClick={handleResetQuiz}
              className="w-full py-2 px-3 rounded-lg bg-[#0D9488] text-white font-bold text-xs shadow hover:bg-teal-700 transition-colors"
            >
              ทำแบบทดสอบใหม่อีกครั้ง
            </button>
          </div>
        )}

        {/* Single-Column Stacked 10-Question Cards */}
        <div className="space-y-3">
          {QUIZ_QUESTIONS.map((q) => {
            const userChoice = selectedAnswers[q.id];
            const isAnswered = userChoice !== undefined;
            const isCorrect = userChoice === q.correctIndex;
            const thaiLabels = ['ก', 'ข', 'ค', 'ง'];

            return (
              <div
                key={q.id}
                className="bg-white rounded-xl border border-[#E2DFD5] p-3 shadow-sm space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <span className="shrink-0 whitespace-nowrap inline-flex items-center gap-1 text-[10px] font-bold text-teal-900 bg-[#CCFBF1] border border-teal-200 px-2 py-0.5 rounded-full">
                    ข้อที่ {q.id} · {q.topicBadge}
                  </span>
                  {isAnswered && (
                    <span
                      className={`shrink-0 whitespace-nowrap inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        isCorrect
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-rose-50 text-rose-700 border border-rose-200'
                      }`}
                    >
                      {isCorrect ? (
                        <>
                          <CheckCircle2 className="w-3 h-3" />
                          <span>ตอบถูก</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-3 h-3" />
                          <span>ตอบผิด</span>
                        </>
                      )}
                    </span>
                  )}
                </div>

                <p className="text-xs font-bold text-[#1C1917] leading-relaxed">
                  <SciText text={q.question} />
                </p>

                <div className="grid grid-cols-1 gap-1.5">
                  {q.options.map((opt, idx) => {
                    const isThisSelected = userChoice === idx;
                    const isThisRight = idx === q.correctIndex;

                    let btnStyle =
                      'bg-[#F4F3EE]/70 border-[#E2DFD5] text-[#1C1917] hover:bg-[#CCFBF1]/40 hover:border-[#0D9488]';
                    if (isAnswered) {
                      if (isThisRight) {
                        btnStyle =
                          'bg-emerald-50 border-emerald-400 text-emerald-950 font-semibold';
                      } else if (isThisSelected && !isThisRight) {
                        btnStyle = 'bg-rose-50 border-rose-400 text-rose-950';
                      } else {
                        btnStyle = 'bg-[#F4F3EE]/40 border-[#E2DFD5] text-[#57534E]/60';
                      }
                    }

                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={isAnswered}
                        onClick={() => handleSelectOption(q.id, idx)}
                        className={`text-left px-2.5 py-2 rounded-lg border text-xs transition-all flex items-start gap-2 ${btnStyle}`}
                      >
                        <span className="font-bold shrink-0">{thaiLabels[idx]}.</span>
                        <span className="leading-snug">{opt}</span>
                      </button>
                    );
                  })}
                </div>

                {isAnswered && (
                  <div className="p-2.5 rounded-lg bg-[#ECEAE2]/75 border border-[#E2DFD5] text-xs text-[#1C1917] leading-relaxed">
                    <strong className="text-[#0D9488]">เฉลยละเอียด: </strong>
                    <SciText text={q.explanation} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="w-full px-3 sm:px-4 py-2">
      <div className="relative w-full h-[calc(100vh-16px)] min-h-[360px] md:min-h-[520px] rounded-2xl border border-[#D6D2C4] shadow-md overflow-hidden">
        {/* Full-bleed Obsidian 2D Graph View — never unmounted */}
        <div className="w-full h-full">
          <FormulaGraphView ref={graphRef} />
        </div>

        {/* Right-Center Floating Collapsible Icon Rail */}
        <CollapsibleIconRail
          items={railItems}
          activePanelId={activePanelId}
          onChangePanel={setActivePanelId}
          defaultActiveItemId="graph"
          renderPanelContent={renderPanelContent}
        />
      </div>
    </div>
  );
};
