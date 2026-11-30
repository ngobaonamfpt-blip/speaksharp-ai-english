import React, { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Clock,
  Compass,
  Crown,
  Globe,
  GraduationCap,
  Landmark,
  MapPin,
  RotateCcw,
  ScrollText,
  Search,
  Sparkles,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import {
  GRADE_HISTORY_LESSONS,
  HISTORICAL_FIGURES,
  HISTORY_ERAS,
  HISTORY_NPC_QUESTS,
  HISTORY_QUIZ_QUESTIONS,
  HistoryEraId,
  TIMELINE_EVENTS,
  TimelineEvent,
} from '../data/historyCurriculum';
import { MessengerProWorld } from './MessengerProWorld';

type HistoryTab = 'home' | 'world3d' | 'timeline' | 'figures' | 'grades' | 'quiz';

export const HistoryTempSite: React.FC = () => {
  const [activeTab, setActiveTab] = useState<HistoryTab>('home');
  const [selectedEra, setSelectedEra] = useState<HistoryEraId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEvent, setSelectedEvent] = useState<TimelineEvent | null>(null);
  const [selectedGrade, setSelectedGrade] = useState<6 | 7 | 8 | 9>(7);

  // Interactive Quiz State
  const [quizIdx, setQuizIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [quizDone, setQuizDone] = useState(false);
  const [worldXp, setWorldXp] = useState(0);
  const [worldNotice, setWorldNotice] = useState('');

  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return TIMELINE_EVENTS.filter((ev) => {
      const eraOk = selectedEra === 'all' || ev.era === selectedEra;
      const queryOk =
        !q ||
        ev.title.toLowerCase().includes(q) ||
        ev.year.toLowerCase().includes(q) ||
        ev.summary.toLowerCase().includes(q) ||
        ev.location.toLowerCase().includes(q) ||
        ev.keyFigures.some((f) => f.toLowerCase().includes(q));
      return eraOk && queryOk;
    });
  }, [selectedEra, searchQuery]);

  const currentGradeData = useMemo(
    () => GRADE_HISTORY_LESSONS.find((g) => g.grade === selectedGrade) || GRADE_HISTORY_LESSONS[1],
    [selectedGrade]
  );

  const curQ = HISTORY_QUIZ_QUESTIONS[quizIdx];

  const handleSelectAnswer = (idx: number) => {
    if (selectedOpt !== null) return;
    setSelectedOpt(idx);
    if (idx === curQ.answerIndex) {
      setScore((s) => s + 1);
    }
  };

  const handleNextQuestion = () => {
    if (quizIdx + 1 >= HISTORY_QUIZ_QUESTIONS.length) {
      setQuizDone(true);
    } else {
      setQuizIdx((i) => i + 1);
      setSelectedOpt(null);
    }
  };

  const handleResetQuiz = () => {
    setQuizIdx(0);
    setSelectedOpt(null);
    setScore(0);
    setQuizDone(false);
  };

  const navItems: Array<{ id: HistoryTab; label: string; icon: React.ReactNode }> = [
    { id: 'home', label: 'Trang chủ', icon: <Landmark size={16} /> },
    { id: 'world3d', label: 'Thế giới 3D', icon: <Globe size={16} /> },
    { id: 'timeline', label: 'Dòng thời gian', icon: <Clock size={16} /> },
    { id: 'figures', label: 'Nhân vật Lịch sử', icon: <Crown size={16} /> },
    { id: 'grades', label: 'Bài học Lớp 6–9', icon: <GraduationCap size={16} /> },
    { id: 'quiz', label: 'Trắc nghiệm', icon: <Award size={16} /> },
  ];

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#f8f5ee',
        color: '#1c1917',
        fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      }}
    >
      {/* STICKY HEADER */}
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 40,
          background: 'rgba(248, 245, 238, 0.94)',
          backdropFilter: 'blur(12px)',
          borderBottom: '1.5px solid #e7dfd1',
        }}
      >
        <div
          style={{
            maxWidth: 1160,
            margin: '0 auto',
            padding: '12px 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 14,
            flexWrap: 'wrap',
          }}
        >
          <button
            type="button"
            onClick={() => setActiveTab('home')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 10,
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              padding: 0,
              fontFamily: 'inherit',
            }}
          >
            <span
              style={{
                width: 38,
                height: 38,
                borderRadius: 11,
                background: 'linear-gradient(135deg, #991b1b, #b45309)',
                color: '#fef3c7',
                display: 'grid',
                placeItems: 'center',
                boxShadow: '0 4px 12px rgba(153, 27, 27, 0.25)',
              }}
            >
              <Landmark size={20} />
            </span>
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontSize: 17, fontWeight: 900, color: '#1c1917', letterSpacing: '-0.02em' }}>
                SửViệt Studio
              </div>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#78716c' }}>
                Hành trình Lịch sử Việt Nam Tương tác
              </div>
            </div>
          </button>

          <nav style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '8px 14px',
                    borderRadius: 10,
                    border: active ? '1.5px solid #991b1b' : '1.5px solid transparent',
                    background: active ? '#991b1b' : 'transparent',
                    color: active ? '#ffffff' : '#44403c',
                    fontSize: 13.5,
                    fontWeight: 700,
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                    transition: 'all 0.15s ease',
                  }}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* MAIN CONTAINER */}
      <main style={{ maxWidth: 1160, margin: '0 auto', padding: '26px 20px 64px' }}>
        {/* ================= TAB 1: HOME ================= */}
        {activeTab === 'home' && (
          <div style={{ display: 'grid', gap: 24 }}>
            {/* Hero Banner */}
            <section
              style={{
                borderRadius: 24,
                padding: '38px 34px',
                background: 'linear-gradient(135deg, #1c1917 0%, #451a03 55%, #7f1d1d 100%)',
                color: '#ffffff',
                border: '1.5px solid #d97706',
                boxShadow: '0 18px 40px rgba(28, 25, 23, 0.18)',
                display: 'grid',
                gap: 18,
              }}
            >
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, width: 'fit-content', padding: '5px 12px', borderRadius: 999, background: 'rgba(245, 189, 51, 0.18)', border: '1px solid rgba(245, 189, 51, 0.45)', color: '#fde68a', fontSize: 12, fontWeight: 800 }}>
                <Sparkles size={14} /> Dự án Web Lịch sử THCS · Dựng nước, Giữ nước & Hội nhập
              </div>
              <h1 style={{ fontSize: 'clamp(28px, 4vw, 42px)', fontWeight: 900, lineHeight: 1.15, margin: 0, maxWidth: 780 }}>
                Khám phá 4.000 Năm Lịch sử Việt Nam qua Dòng thời gian & Trắc nghiệm Tương tác
              </h1>
              <p style={{ fontSize: 15.5, color: '#e7e5e4', lineHeight: 1.65, maxWidth: 720, margin: 0 }}>
                Tổng hợp hệ thống các mốc son chói lọi từ thời đại Hùng Vương, chiến thắng Bạch Đằng, hào khí Đông A thời Trần, Quang Trung – Cố đô Huế đến Việt Nam hiện đại, kèm trọng tâm bài học SGK Lịch sử Lớp 6–9 và bài kiểm tra chấm điểm tức thì.
              </p>

              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 4 }}>
                <button
                  type="button"
                  onClick={() => setActiveTab('world3d')}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '12px 22px',
                    borderRadius: 12,
                    border: 'none',
                    background: '#f5bd33',
                    color: '#141517',
                    fontSize: 14.5,
                    fontWeight: 800,
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                    boxShadow: '0 5px 0 #b45309',
                  }}
                >
                  <Globe size={17} /> Vào Thế giới 3D Lịch sử (Anime)
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('timeline')}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '12px 22px',
                    borderRadius: 12,
                    border: '1.5px solid rgba(255,255,255,0.35)',
                    background: 'rgba(255,255,255,0.1)',
                    color: '#ffffff',
                    fontSize: 14.5,
                    fontWeight: 800,
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                  }}
                >
                  <Compass size={17} /> Xem Dòng thời gian
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('quiz')}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '12px 22px',
                    borderRadius: 12,
                    border: '1.5px solid rgba(255,255,255,0.35)',
                    background: 'rgba(255,255,255,0.1)',
                    color: '#ffffff',
                    fontSize: 14.5,
                    fontWeight: 800,
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                  }}
                >
                  <Award size={17} /> Trắc nghiệm (10 câu)
                </button>
              </div>
            </section>

            {/* Quick Stats */}
            <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 14 }}>
              {[
                { label: 'Mốc son Lịch sử', value: `${TIMELINE_EVENTS.length} sự kiện`, sub: 'Từ Văn Lang đến 30/4/1975', icon: <Calendar size={20} color="#991b1b" /> },
                { label: 'Danh nhân tiêu biểu', value: `${HISTORICAL_FIGURES.length} nhân vật`, sub: 'Tiểu sử & câu nói bất hủ', icon: <Users size={20} color="#b45309" /> },
                { label: 'Trọng tâm SGK THCS', value: 'Lớp 6 – 9', sub: 'Hệ thống kiến thức theo khối', icon: <BookOpen size={20} color="#065f46" /> },
                { label: 'Trắc nghiệm chấm ngay', value: `${HISTORY_QUIZ_QUESTIONS.length} câu hỏi`, sub: 'Có giải thích chi tiết từng câu', icon: <Award size={20} color="#1e3a8a" /> },
              ].map((st) => (
                <div
                  key={st.label}
                  style={{
                    background: '#ffffff',
                    borderRadius: 16,
                    border: '1.5px solid #e7dfd1',
                    padding: '18px 20px',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 12,
                  }}
                >
                  <div style={{ width: 40, height: 40, borderRadius: 10, background: '#fef3c7', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                    {st.icon}
                  </div>
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 700, color: '#78716c' }}>{st.label}</div>
                    <div style={{ fontSize: 20, fontWeight: 900, color: '#1c1917', marginTop: 2 }}>{st.value}</div>
                    <div style={{ fontSize: 12, color: '#57534e', marginTop: 2 }}>{st.sub}</div>
                  </div>
                </div>
              ))}
            </section>

            {/* Featured Milestones Preview */}
            <section>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 10 }}>
                <div>
                  <h2 style={{ fontSize: 21, fontWeight: 900, margin: 0 }}>Các mốc son tiêu biểu</h2>
                  <p style={{ fontSize: 13.5, color: '#57534e', margin: '4px 0 0' }}>Nhấn vào từng sự kiện để đọc bối cảnh, diễn biến và ý nghĩa lịch sử chi tiết.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('timeline')}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 4, background: 'transparent', border: 'none', color: '#991b1b', fontWeight: 800, fontSize: 13.5, cursor: 'pointer', fontFamily: 'inherit' }}
                >
                  Xem toàn bộ dòng thời gian <ChevronRight size={16} />
                </button>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))', gap: 14 }}>
                {TIMELINE_EVENTS.slice(0, 6).map((ev) => (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={() => setSelectedEvent(ev)}
                    style={{
                      textAlign: 'left',
                      background: '#ffffff',
                      borderRadius: 16,
                      border: '1.5px solid #e7dfd1',
                      padding: 18,
                      cursor: 'pointer',
                      fontFamily: 'inherit',
                      display: 'grid',
                      gap: 8,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                      <span style={{ padding: '4px 10px', borderRadius: 999, background: '#991b1b', color: '#ffffff', fontSize: 11.5, fontWeight: 800 }}>
                        {ev.year}
                      </span>
                      <span style={{ fontSize: 11.5, fontWeight: 700, color: '#b45309' }}>{ev.eraLabel}</span>
                    </div>
                    <h3 style={{ fontSize: 16, fontWeight: 800, color: '#1c1917', margin: 0 }}>{ev.title}</h3>
                    <p style={{ fontSize: 13, color: '#57534e', lineHeight: 1.55, margin: 0 }}>{ev.summary}</p>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, fontWeight: 700, color: '#78716c', marginTop: 2 }}>
                      <MapPin size={13} color="#991b1b" /> {ev.location}
                    </div>
                  </button>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* ================= TAB 2: 3D ANIME HISTORY WORLD ================= */}
        {activeTab === 'world3d' && (
          <div style={{ display: 'grid', gap: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
              <div>
                <h1 style={{ fontSize: 24, fontWeight: 900, margin: 0 }}>
                  🌍 Thế giới 3D Anime — Hành trình Lịch sử Việt Nam
                </h1>
                <p style={{ fontSize: 13.5, color: '#57534e', margin: '4px 0 0' }}>
                  Di chuyển bằng phím <strong>WASD / Mũi tên</strong> và bấm <strong>E</strong> khi gặp 5 NPC dấu chấm than (!) để trả lời câu hỏi Lịch sử!
                </p>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                {worldNotice && (
                  <span style={{ padding: '6px 12px', borderRadius: 999, background: '#dcfce7', color: '#166534', fontSize: 12.5, fontWeight: 800 }}>
                    {worldNotice}
                  </span>
                )}
                <span style={{ padding: '6px 14px', borderRadius: 999, background: '#1c1917', color: '#f5bd33', fontSize: 13, fontWeight: 800 }}>
                  ⚡ +{worldXp} XP Sử học
                </span>
              </div>
            </div>

            <div
              style={{
                width: '100%',
                height: 'calc(100vh - 210px)',
                minHeight: 560,
                borderRadius: 20,
                overflow: 'hidden',
                position: 'relative',
                border: '2px solid #d6cdc0',
                boxShadow: '0 14px 36px rgba(28, 25, 23, 0.14)',
                background: '#cfe8f3',
              }}
            >
              <MessengerProWorld
                userName="Sử gia trẻ"
                customQuests={HISTORY_NPC_QUESTS}
                questStorageKey="suviet_3d_history_quests_v1"
                speechLang="vi-VN"
                onEarnXp={(xp, reason) => {
                  setWorldXp((prev) => prev + xp);
                  setWorldNotice(`+${xp} XP · ${reason}`);
                  window.setTimeout(() => setWorldNotice(''), 3500);
                }}
                onEnterDebateArena={() => setActiveTab('quiz')}
              />
            </div>
          </div>
        )}

        {/* ================= TAB 3: TIMELINE ================= */}
        {activeTab === 'timeline' && (
          <div style={{ display: 'grid', gap: 18 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 12 }}>
              <div>
                <h1 style={{ fontSize: 26, fontWeight: 900, margin: 0 }}>📜 Dòng thời gian Lịch sử Việt Nam</h1>
                <p style={{ fontSize: 14, color: '#57534e', margin: '4px 0 0' }}>
                  Lọc theo thời kỳ hoặc tìm kiếm sự kiện, địa danh, nhân vật lịch sử.
                </p>
              </div>
              <div style={{ position: 'relative', minWidth: 260 }}>
                <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#78716c' }} />
                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm Bạch Đằng, Huế, Quang Trung..."
                  style={{
                    width: '100%',
                    padding: '9px 12px 9px 36px',
                    borderRadius: 10,
                    border: '1.5px solid #d6cdc0',
                    background: '#ffffff',
                    fontSize: 13.5,
                    fontFamily: 'inherit',
                  }}
                />
              </div>
            </div>

            {/* Era Filter Pills */}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {HISTORY_ERAS.map((era) => {
                const active = selectedEra === era.id;
                return (
                  <button
                    key={era.id}
                    type="button"
                    onClick={() => setSelectedEra(era.id)}
                    style={{
                      padding: '7px 14px',
                      borderRadius: 999,
                      border: active ? '1.5px solid #1c1917' : '1.5px solid #d6cdc0',
                      background: active ? '#1c1917' : '#ffffff',
                      color: active ? '#f5bd33' : '#44403c',
                      fontSize: 12.5,
                      fontWeight: 800,
                      cursor: 'pointer',
                      fontFamily: 'inherit',
                    }}
                  >
                    {era.label}
                  </button>
                );
              })}
            </div>

            {/* Timeline Vertical Cards */}
            <div style={{ display: 'grid', gap: 14, borderLeft: '3px solid #d97706', paddingLeft: 20, marginLeft: 8 }}>
              {filteredEvents.map((ev) => (
                <div
                  key={ev.id}
                  onClick={() => setSelectedEvent(ev)}
                  style={{
                    position: 'relative',
                    background: '#ffffff',
                    borderRadius: 16,
                    border: '1.5px solid #e7dfd1',
                    padding: '18px 22px',
                    cursor: 'pointer',
                    display: 'grid',
                    gap: 8,
                  }}
                >
                  <span
                    style={{
                      position: 'absolute',
                      left: -30,
                      top: 22,
                      width: 16,
                      height: 16,
                      borderRadius: '50%',
                      background: '#991b1b',
                      border: '3px solid #f8f5ee',
                    }}
                  />
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ padding: '4px 10px', borderRadius: 8, background: '#fef3c7', color: '#92400e', fontSize: 12.5, fontWeight: 900 }}>
                        {ev.year}
                      </span>
                      <span style={{ fontSize: 12, fontWeight: 700, color: '#991b1b' }}>{ev.eraLabel}</span>
                    </div>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 12, color: '#78716c', fontWeight: 600 }}>
                      <MapPin size={13} /> {ev.location}
                    </span>
                  </div>
                  <h3 style={{ fontSize: 18, fontWeight: 800, margin: 0, color: '#1c1917' }}>{ev.title}</h3>
                  <p style={{ fontSize: 13.5, color: '#44403c', lineHeight: 1.6, margin: 0 }}>{ev.summary}</p>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginTop: 4 }}>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      {ev.keyFigures.map((f) => (
                        <span key={f} style={{ padding: '3px 9px', borderRadius: 999, background: '#f5f2ea', color: '#44403c', fontSize: 11.5, fontWeight: 700 }}>
                          {f}
                        </span>
                      ))}
                    </div>
                    <span style={{ fontSize: 12.5, fontWeight: 800, color: '#991b1b' }}>Xem chi tiết →</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= TAB 3: HISTORICAL FIGURES ================= */}
        {activeTab === 'figures' && (
          <div style={{ display: 'grid', gap: 18 }}>
            <div>
              <h1 style={{ fontSize: 26, fontWeight: 900, margin: 0 }}>👑 Danh nhân & Anh hùng Dân tộc</h1>
              <p style={{ fontSize: 14, color: '#57534e', margin: '4px 0 0' }}>
                Những vị anh hùng kiệt xuất đã viết nên trang sử vàng dựng nước và giữ nước của dân tộc Việt Nam.
              </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(330px, 1fr))', gap: 16 }}>
              {HISTORICAL_FIGURES.map((fig) => (
                <article
                  key={fig.id}
                  style={{
                    background: '#ffffff',
                    borderRadius: 18,
                    border: '1.5px solid #e7dfd1',
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                >
                  <div style={{ background: fig.accent, color: '#ffffff', padding: '18px 20px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 11.5, fontWeight: 700, opacity: 0.9 }}>
                      <span>{fig.era}</span>
                      <span>{fig.lifespan}</span>
                    </div>
                    <h2 style={{ fontSize: 20, fontWeight: 900, margin: '6px 0 2px' }}>{fig.name}</h2>
                    <div style={{ fontSize: 13, opacity: 0.92 }}>{fig.title}</div>
                  </div>
                  <div style={{ padding: '16px 20px', display: 'grid', gap: 12, flex: 1 }}>
                    <blockquote
                      style={{
                        margin: 0,
                        padding: '10px 12px',
                        borderLeft: `3.5px solid ${fig.accent}`,
                        background: '#faf7f0',
                        borderRadius: '0 10px 10px 0',
                        fontSize: 13,
                        fontStyle: 'italic',
                        color: '#292524',
                        lineHeight: 1.5,
                      }}
                    >
                      {fig.quote}
                    </blockquote>
                    <ul style={{ margin: 0, paddingLeft: 18, display: 'grid', gap: 6, fontSize: 13.5, color: '#44403c', lineHeight: 1.5 }}>
                      {fig.achievements.map((a) => (
                        <li key={a}>{a}</li>
                      ))}
                    </ul>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* ================= TAB 4: GRADES 6-9 LESSONS ================= */}
        {activeTab === 'grades' && (
          <div style={{ display: 'grid', gap: 18 }}>
            <div>
              <h1 style={{ fontSize: 26, fontWeight: 900, margin: 0 }}>📚 Trọng tâm Bài học Lịch sử THCS (Lớp 6 – 9)</h1>
              <p style={{ fontSize: 14, color: '#57534e', margin: '4px 0 0' }}>
                Hệ thống hóa kiến thức trọng tâm theo chương trình SGK Lịch sử và Địa lí cấp THCS.
              </p>
            </div>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {([6, 7, 8, 9] as const).map((g) => {
                const active = selectedGrade === g;
                return (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setSelectedGrade(g)}
                    style={{
                      padding: '9px 18px',
                      borderRadius: 12,
                      border: active ? '2px solid #1c1917' : '1.5px solid #d6cdc0',
                      background: active ? '#1c1917' : '#ffffff',
                      color: active ? '#f5bd33' : '#292524',
                      fontSize: 13.5,
                      fontWeight: 800,
                      cursor: 'pointer',
                      fontFamily: 'inherit',
                    }}
                  >
                    Lịch sử Lớp {g}
                  </button>
                );
              })}
            </div>

            <div
              style={{
                background: '#1c1917',
                color: '#ffffff',
                borderRadius: 18,
                padding: '20px 24px',
                border: '1.5px solid #d97706',
              }}
            >
              <div style={{ fontSize: 12, fontWeight: 800, color: '#fde68a', textTransform: 'uppercase' }}>
                Chương trình trọng tâm
              </div>
              <h2 style={{ fontSize: 22, fontWeight: 900, margin: '4px 0' }}>{currentGradeData.label}</h2>
              <p style={{ fontSize: 14, color: '#d6d3d1', margin: 0 }}>{currentGradeData.focus}</p>
            </div>

            <div style={{ display: 'grid', gap: 14 }}>
              {currentGradeData.lessons.map((lesson) => (
                <div
                  key={lesson.title}
                  style={{
                    background: '#ffffff',
                    borderRadius: 16,
                    border: '1.5px solid #e7dfd1',
                    padding: '20px 22px',
                  }}
                >
                  <span style={{ padding: '4px 10px', borderRadius: 999, background: '#fef3c7', color: '#92400e', fontSize: 11.5, fontWeight: 800 }}>
                    {lesson.unit}
                  </span>
                  <h3 style={{ fontSize: 18, fontWeight: 800, margin: '10px 0 10px', color: '#1c1917' }}>{lesson.title}</h3>
                  <ul style={{ margin: 0, paddingLeft: 18, display: 'grid', gap: 7, fontSize: 14, color: '#44403c', lineHeight: 1.55 }}>
                    {lesson.keyPoints.map((pt) => (
                      <li key={pt}>{pt}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= TAB 5: INTERACTIVE QUIZ ================= */}
        {activeTab === 'quiz' && (
          <div style={{ maxWidth: 760, margin: '0 auto', display: 'grid', gap: 18 }}>
            <div>
              <h1 style={{ fontSize: 26, fontWeight: 900, margin: 0 }}>🎯 Trắc nghiệm Ôn tập Lịch sử Việt Nam</h1>
              <p style={{ fontSize: 14, color: '#57534e', margin: '4px 0 0' }}>
                Kiểm tra nhanh kiến thức với 10 câu hỏi chọn lọc — chấm điểm và giải thích ngay sau mỗi câu!
              </p>
            </div>

            {quizDone ? (
              <div
                style={{
                  background: '#ffffff',
                  borderRadius: 20,
                  border: '2px solid #d97706',
                  padding: '32px 26px',
                  textAlign: 'center',
                  display: 'grid',
                  gap: 14,
                  justifyItems: 'center',
                }}
              >
                <div style={{ width: 64, height: 64, borderRadius: '50%', background: '#fef3c7', display: 'grid', placeItems: 'center' }}>
                  <Award size={34} color="#b45309" />
                </div>
                <h2 style={{ fontSize: 24, fontWeight: 900, margin: 0 }}>
                  Hoàn thành! Bạn đạt {score}/{HISTORY_QUIZ_QUESTIONS.length} điểm
                </h2>
                <p style={{ fontSize: 14.5, color: '#57534e', margin: 0, maxWidth: 480 }}>
                  {score >= 8
                    ? 'Xuất sắc! Bạn nắm rất vững các mốc son lịch sử Việt Nam — xứng danh “Sử gia trẻ”!'
                    : score >= 5
                    ? 'Khá tốt! Hãy xem lại Dòng thời gian và thử lại để chinh phục điểm tuyệt đối 10/10 nhé.'
                    : 'Cố lên nhé! Hãy đọc qua mục Dòng thời gian rồi làm lại bài trắc nghiệm này.'}
                </p>
                <button
                  type="button"
                  onClick={handleResetQuiz}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '11px 22px',
                    borderRadius: 12,
                    border: 'none',
                    background: '#991b1b',
                    color: '#ffffff',
                    fontSize: 14,
                    fontWeight: 800,
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                  }}
                >
                  <RotateCcw size={16} /> Làm lại bài trắc nghiệm
                </button>
              </div>
            ) : (
              <div
                style={{
                  background: '#ffffff',
                  borderRadius: 20,
                  border: '1.5px solid #e7dfd1',
                  padding: '24px 26px',
                  display: 'grid',
                  gap: 16,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ padding: '4px 11px', borderRadius: 999, background: '#fef3c7', color: '#92400e', fontSize: 12, fontWeight: 800 }}>
                    Câu {quizIdx + 1}/{HISTORY_QUIZ_QUESTIONS.length} · {curQ.era}
                  </span>
                  <span style={{ fontSize: 13.5, fontWeight: 800, color: '#991b1b' }}>
                    Điểm hiện tại: {score}
                  </span>
                </div>

                {/* Progress Bar */}
                <div style={{ height: 8, borderRadius: 999, background: '#f5f2ea', overflow: 'hidden' }}>
                  <div
                    style={{
                      height: '100%',
                      width: `${((quizIdx + (selectedOpt !== null ? 1 : 0)) / HISTORY_QUIZ_QUESTIONS.length) * 100}%`,
                      background: 'linear-gradient(90deg, #991b1b, #d97706)',
                      transition: 'width 0.25s ease',
                    }}
                  />
                </div>

                <h2 style={{ fontSize: 18.5, fontWeight: 800, lineHeight: 1.45, margin: 0, color: '#1c1917' }}>
                  {curQ.question}
                </h2>

                <div style={{ display: 'grid', gap: 10 }}>
                  {curQ.options.map((opt, idx) => {
                    const isPicked = selectedOpt === idx;
                    const isCorrect = idx === curQ.answerIndex;
                    let bg = '#ffffff';
                    let border = '#e7dfd1';
                    if (selectedOpt !== null) {
                      if (isCorrect) {
                        bg = '#dcfce7';
                        border = '#16a34a';
                      } else if (isPicked) {
                        bg = '#fee2e2';
                        border = '#dc2626';
                      }
                    }
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => handleSelectAnswer(idx)}
                        style={{
                          textAlign: 'left',
                          padding: '13px 16px',
                          borderRadius: 12,
                          border: `2px solid ${border}`,
                          background: bg,
                          color: '#1c1917',
                          fontSize: 14.5,
                          fontWeight: 700,
                          cursor: selectedOpt !== null ? 'default' : 'pointer',
                          fontFamily: 'inherit',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: 10,
                        }}
                      >
                        <span>
                          {String.fromCharCode(65 + idx)}. {opt}
                        </span>
                        {selectedOpt !== null && isCorrect && <CheckCircle2 size={18} color="#16a34a" />}
                        {selectedOpt !== null && isPicked && !isCorrect && <XCircle size={18} color="#dc2626" />}
                      </button>
                    );
                  })}
                </div>

                {selectedOpt !== null && (
                  <div style={{ display: 'grid', gap: 12 }}>
                    <div
                      style={{
                        padding: '12px 14px',
                        borderRadius: 12,
                        background: '#faf7f0',
                        border: '1.5px solid #fde68a',
                        fontSize: 13.5,
                        color: '#44403c',
                        lineHeight: 1.55,
                      }}
                    >
                      <strong>💡 Giải thích:</strong> {curQ.explanation}
                    </div>
                    <button
                      type="button"
                      onClick={handleNextQuestion}
                      style={{
                        padding: '12px 20px',
                        borderRadius: 12,
                        border: 'none',
                        background: '#1c1917',
                        color: '#f5bd33',
                        fontSize: 14.5,
                        fontWeight: 800,
                        cursor: 'pointer',
                        fontFamily: 'inherit',
                      }}
                    >
                      {quizIdx + 1 >= HISTORY_QUIZ_QUESTIONS.length ? 'Xem kết quả cuối cùng →' : 'Câu tiếp theo →'}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </main>

      {/* FOOTER */}
      <footer style={{ borderTop: '1.5px solid #e7dfd1', padding: '20px', textAlign: 'center', fontSize: 12.5, color: '#78716c' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 700 }}>
          <ScrollText size={14} color="#991b1b" /> SửViệt Studio — Trang web học tập Lịch sử Việt Nam Tương tác (THCS Lớp 6–9)
        </div>
      </footer>

      {/* EVENT DETAIL MODAL (PORTAL TO BODY) */}
      {selectedEvent &&
        createPortal(
          <div
            onClick={() => setSelectedEvent(null)}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 9999,
              background: 'rgba(28, 25, 23, 0.62)',
              display: 'grid',
              placeItems: 'center',
              padding: 16,
            }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                background: '#ffffff',
                borderRadius: 20,
                maxWidth: 620,
                width: '94vw',
                maxHeight: '88vh',
                overflowY: 'auto',
                padding: '24px 26px',
                border: '2px solid #d97706',
                boxShadow: '0 24px 60px rgba(0,0,0,0.28)',
                display: 'grid',
                gap: 14,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                <div>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                    <span style={{ padding: '4px 10px', borderRadius: 999, background: '#991b1b', color: '#ffffff', fontSize: 12, fontWeight: 800 }}>
                      {selectedEvent.year}
                    </span>
                    <span style={{ fontSize: 12.5, fontWeight: 700, color: '#b45309' }}>{selectedEvent.eraLabel}</span>
                  </div>
                  <h3 style={{ fontSize: 21, fontWeight: 900, margin: '8px 0 4px', color: '#1c1917' }}>
                    {selectedEvent.title}
                  </h3>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 12.5, color: '#78716c', fontWeight: 600 }}>
                    <MapPin size={13} color="#991b1b" /> {selectedEvent.location}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedEvent(null)}
                  style={{ width: 34, height: 34, borderRadius: 10, border: '1.5px solid #e7dfd1', background: '#faf7f0', cursor: 'pointer', display: 'grid', placeItems: 'center' }}
                >
                  <X size={16} />
                </button>
              </div>

              <div style={{ padding: '12px 14px', borderRadius: 12, background: '#faf7f0', fontSize: 13.5, color: '#292524', lineHeight: 1.6 }}>
                <strong>Bối cảnh lịch sử:</strong> {selectedEvent.context}
              </div>

              <div>
                <div style={{ fontSize: 12.5, fontWeight: 800, color: '#991b1b', textTransform: 'uppercase', marginBottom: 6 }}>
                  Diễn biến nổi bật
                </div>
                <ul style={{ margin: 0, paddingLeft: 18, display: 'grid', gap: 6, fontSize: 13.5, color: '#44403c', lineHeight: 1.55 }}>
                  {selectedEvent.highlights.map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
              </div>

              <div style={{ padding: '12px 14px', borderRadius: 12, background: '#fef3c7', border: '1.5px solid #fcd34d', fontSize: 13.5, color: '#78350f', lineHeight: 1.55 }}>
                <strong>⭐ Ý nghĩa lịch sử:</strong> {selectedEvent.significance}
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {selectedEvent.keyFigures.map((f) => (
                    <span key={f} style={{ padding: '4px 10px', borderRadius: 999, background: '#f5f2ea', fontSize: 12, fontWeight: 700, color: '#1c1917' }}>
                      {f}
                    </span>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedEvent(null)}
                  style={{ padding: '9px 18px', borderRadius: 10, border: 'none', background: '#1c1917', color: '#f5bd33', fontSize: 13.5, fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit' }}
                >
                  Đóng
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};
