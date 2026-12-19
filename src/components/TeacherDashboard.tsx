import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertTriangle,
  Award,
  BarChart3,
  Bell,
  BookOpen,
  CheckCircle2,
  Clock,
  Download,
  Flame,
  GraduationCap,
  Plus,
  Search,
  Sparkles,
  Trash2,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import { DebateTopic, HomeworkAssignment, Persona, StudentRecord } from '../types';
import {
  COMMON_CLASS_INSIGHTS,
  INITIAL_HOMEWORKS,
  INITIAL_STUDENTS,
  WEEKLY_CLASS_PROGRESS,
} from '../data/b2bData';

interface TeacherDashboardProps {
  topics: DebateTopic[];
}

type DashboardTab = 'overview' | 'homeworks' | 'students';
type StatusFilter = 'all' | 'completed' | 'in_progress' | 'overdue';
type SortMode = 'default' | 'score_desc' | 'minutes_desc';

const HW_STORAGE_KEY = 'speaksharp_b2b_homeworks_v1';

function loadHomeworks(): HomeworkAssignment[] {
  try {
    const raw = localStorage.getItem(HW_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore
  }
  return INITIAL_HOMEWORKS;
}

export const TeacherDashboard: React.FC<TeacherDashboardProps> = ({ topics }) => {
  const [students] = useState<StudentRecord[]>(INITIAL_STUDENTS);
  const [homeworks, setHomeworks] = useState<HomeworkAssignment[]>(() => loadHomeworks());
  const [activeSubTab, setActiveSubTab] = useState<DashboardTab>('overview');
  const [classFilter, setClassFilter] = useState<string>('Tất cả');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [sortMode, setSortMode] = useState<SortMode>('default');
  const [searchQuery, setSearchQuery] = useState('');

  const [selectedStudent, setSelectedStudent] = useState<StudentRecord | null>(null);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [remindedIds, setRemindedIds] = useState<string[]>([]);
  const [toastMsg, setToastMsg] = useState('');

  // Assign Homework modal state
  const [hwTitle, setHwTitle] = useState('');
  const [hwClass, setHwClass] = useState('7A1 — Global Success');
  const [hwTopicFilter, setHwTopicFilter] = useState<'all' | '6' | '7' | '8' | '9' | 'ielts'>('all');
  const [hwTopicId, setHwTopicId] = useState(topics[0]?.id ?? '');
  const [hwPersona, setHwPersona] = useState<Persona>('buddy');
  const [hwMinutes, setHwMinutes] = useState(10);
  const [hwDueDate, setHwDueDate] = useState('12/12/2026');

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(''), 3200);
  };

  useEffect(() => {
    if (!selectedStudent && !showAssignModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedStudent(null);
        setShowAssignModal(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedStudent, showAssignModal]);

  const persistHomeworks = (next: HomeworkAssignment[]) => {
    setHomeworks(next);
    try {
      localStorage.setItem(HW_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const classes = useMemo(
    () => ['Tất cả', ...Array.from(new Set(students.map((s) => s.className)))],
    [students]
  );

  // Students matching selected class (for KPIs)
  const classStudents = useMemo(
    () => (classFilter === 'Tất cả' ? students : students.filter((s) => s.className === classFilter)),
    [students, classFilter]
  );

  // Students matching class + search + status + sort (for Roster table)
  const visibleStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = classStudents.filter((s) => {
      const statusOk = statusFilter === 'all' || s.homeworkStatus === statusFilter;
      const searchOk =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.className.toLowerCase().includes(q) ||
        s.cefr.toLowerCase().includes(q);
      return statusOk && searchOk;
    });
    if (sortMode === 'score_desc') {
      return [...list].sort((a, b) => b.avgScore - a.avgScore);
    }
    if (sortMode === 'minutes_desc') {
      return [...list].sort((a, b) => b.weeklyMinutes - a.weeklyMinutes);
    }
    return list;
  }, [classStudents, searchQuery, statusFilter, sortMode]);

  const modalTopics = useMemo(() => {
    if (hwTopicFilter === 'all') return topics;
    if (hwTopicFilter === 'ielts') return topics.filter((t) => !t.grade);
    const g = Number(hwTopicFilter);
    return topics.filter((t) => t.grade === g);
  }, [topics, hwTopicFilter]);

  const avgClassScore = Math.round(
    classStudents.reduce((acc, s) => acc + s.avgScore, 0) / Math.max(1, classStudents.length)
  );
  const totalMinutes = classStudents.reduce((acc, s) => acc + s.weeklyMinutes, 0);
  const completedCount = classStudents.filter((s) => s.homeworkStatus === 'completed').length;
  const completionPct = Math.round((completedCount / Math.max(1, classStudents.length)) * 100);
  const overdueCount = classStudents.filter((s) => s.homeworkStatus === 'overdue').length;

  const openAssignModalWithClass = (targetClass?: string) => {
    const cls = targetClass || (classFilter !== 'Tất cả' ? classFilter : '7A1 — Global Success');
    setHwClass(cls);
    const gradeMatch = cls.match(/^([6-9])/);
    if (gradeMatch) {
      const g = gradeMatch[1] as '6' | '7' | '8' | '9';
      setHwTopicFilter(g);
      const firstInGrade = topics.find((t) => t.grade === Number(g));
      if (firstInGrade) setHwTopicId(firstInGrade.id);
    }
    setHwTitle('');
    setShowAssignModal(true);
  };

  const handleCreateHomework = (e: React.FormEvent) => {
    e.preventDefault();
    const topic = topics.find((t) => t.id === hwTopicId) || modalTopics[0] || topics[0];
    const newHw: HomeworkAssignment = {
      id: `hw-${Date.now()}`,
      title: hwTitle.trim() || `${topic.title}`,
      topicId: topic.id,
      topicTitle: topic.title,
      className: hwClass,
      persona: hwPersona,
      targetMinutes: hwMinutes,
      dueDate: hwDueDate,
      submittedCount: 0,
      totalStudents: 30,
    };
    persistHomeworks([newHw, ...homeworks]);
    setHwTitle('');
    setShowAssignModal(false);
    showToast(`✅ Đã giao bài "${newHw.title}" cho lớp ${hwClass}!`);
  };

  const handleDeleteHomework = (id: string) => {
    persistHomeworks(homeworks.filter((h) => h.id !== id));
    showToast('🗑️ Đã xóa bài tập khỏi danh sách.');
  };

  const handleRemindStudent = (st: StudentRecord, e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (!remindedIds.includes(st.id)) {
      setRemindedIds((prev) => [...prev, st.id]);
    }
    showToast(`🔔 Đã gửi nhắc nhở luyện nói tới ${st.name} (${st.className})!`);
  };

  const handleOpenAssignForStudent = (st: StudentRecord) => {
    setSelectedStudent(null);
    setHwClass(st.className);
    const gradeMatch = st.className.match(/^([6-9])/);
    if (gradeMatch) {
      const g = gradeMatch[1] as '6' | '7' | '8' | '9';
      setHwTopicFilter(g);
      const firstInGrade = topics.find((t) => t.grade === Number(g));
      if (firstInGrade) setHwTopicId(firstInGrade.id);
    }
    setHwTitle(`Ôn luyện riêng cho ${st.name}`);
    setShowAssignModal(true);
  };

  const handleExportCsv = () => {
    const header = ['Học sinh', 'Lớp', 'CEFR', 'Điểm TB', 'Phát âm IPA', 'Ngữ pháp', 'Phút/Tuần', 'Streak', 'Trạng thái'];
    const rows = visibleStudents.map((s) => [
      `"${s.name}"`,
      `"${s.className}"`,
      s.cefr,
      s.avgScore,
      s.pronunciationAvg,
      s.grammarAvg,
      s.weeklyMinutes,
      `${s.streakDays} ngày`,
      s.homeworkStatus === 'completed' ? 'Hoàn thành' : s.homeworkStatus === 'in_progress' ? 'Đang làm' : 'Chưa nộp',
    ]);
    const csvContent = '\uFEFF' + [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bao-cao-noi-speaksharp-${classFilter === 'Tất cả' ? 'toan-truong' : classFilter.slice(0, 3)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`📥 Đã xuất báo cáo ${visibleStudents.length} học sinh ra file CSV!`);
  };

  const visibleHomeworks =
    classFilter === 'Tất cả' ? homeworks : homeworks.filter((h) => h.className === classFilter);

  return (
    <div>
      {/* Floating Toast */}
      {toastMsg && (
        <div
          style={{
            position: 'fixed',
            top: 20,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 9999,
            background: '#141517',
            color: '#f5bd33',
            border: '2px solid #f5bd33',
            borderRadius: 999,
            padding: '9px 20px',
            fontSize: 13.5,
            fontWeight: 800,
            boxShadow: '0 10px 28px rgba(0,0,0,0.28)',
          }}
        >
          {toastMsg}
        </div>
      )}

      {/* Header + School Identity + Actions */}
      <div className="page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
            <span className="badge badge-indigo" style={{ fontWeight: 700 }}>
              <GraduationCap size={13} /> Khối 6–9 · Global Success · Dữ liệu minh họa
            </span>
            {overdueCount > 0 && (
              <span className="badge badge-rose">
                <AlertTriangle size={12} /> {overdueCount} học sinh chưa nộp BTVN
              </span>
            )}
          </div>
          <h1 className="page-title">Dashboard Giáo Viên & Quản Lý Trường Học (B2B)</h1>
          <p className="page-sub">
            Theo dõi tiến độ luyện nói theo lớp, phát hiện lỗi phát âm IPA toàn khối, giao bài tập Global Success & xuất báo cáo AI.
          </p>
          <p style={{ fontSize: 12.5, color: '#92400e', background: '#fef6df', border: '1px solid #f5d78a', borderRadius: 9, padding: '7px 11px', marginTop: 8, display: 'inline-block' }}>
            <strong>Lưu ý:</strong> Đây là Dashboard B2B bản demo. Danh sách học sinh, điểm số & phân tích lớp là dữ liệu mẫu để minh họa giao diện; bài tập mới bạn giao được lưu lại trên thiết bị/tài khoản của bạn.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button className="btn-secondary" onClick={handleExportCsv}>
            <Download size={14} /> Xuất báo cáo CSV
          </button>
          <button
            type="button"
            className="duo-btn-3d gold"
            onClick={() => openAssignModalWithClass()}
          >
            <Plus size={15} /> Giao bài tập mới
          </button>
        </div>
      </div>

      {/* Sub-navigation Tabs + Class Quick Switcher */}
      <div
        className="card"
        style={{
          padding: '10px 14px',
          marginBottom: 18,
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 10,
        }}
      >
        <div className="segmented" style={{ flexWrap: 'wrap' }}>
          {(
            [
              ['overview', 'Tổng quan & Phân tích', <BarChart3 key="i1" size={14} />],
              ['homeworks', `Bài tập nói (${visibleHomeworks.length})`, <BookOpen key="i2" size={14} />],
              ['students', `Quản lý Học sinh (${visibleStudents.length})`, <Users key="i3" size={14} />],
            ] as Array<[DashboardTab, string, React.ReactNode]>
          ).map(([id, label, icon]) => (
            <button
              key={id}
              className={`seg-btn ${activeSubTab === id ? 'active' : ''}`}
              onClick={() => setActiveSubTab(id)}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
            >
              {icon}
              <span>{label}</span>
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', position: 'relative', zIndex: 2 }}>
          <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)' }}>Lớp:</span>
          {classes.map((cls) => (
            <button
              key={cls}
              type="button"
              aria-pressed={classFilter === cls}
              onClick={() => setClassFilter(cls)}
              style={{
                padding: '5px 11px',
                borderRadius: 999,
                border: classFilter === cls ? '1.5px solid #141517' : '1px solid var(--border)',
                background: classFilter === cls ? '#141517' : '#ffffff',
                color: classFilter === cls ? '#f5bd33' : 'var(--text-secondary)',
                fontSize: 12,
                fontWeight: 700,
                cursor: 'pointer',
                fontFamily: 'inherit',
              }}
            >
              {cls === 'Tất cả' ? 'Tất cả (4 lớp)' : cls.split(' — ')[0]}
            </button>
          ))}
        </div>
      </div>

      {/* KPIs */}
      <div className="kpi-grid">
        <div className="card kpi-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="section-label" style={{ marginBottom: 0 }}>Học sinh đang học</span>
            <Users size={15} color="#6b7280" />
          </div>
          <div className="tabular" style={{ fontSize: 26, fontWeight: 800, marginTop: 6 }}>
            {classStudents.length}
          </div>
          <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 2 }}>
            {classFilter === 'Tất cả' ? 'Khối 6, 7, 8, 9' : classFilter}
          </div>
        </div>

        <div className="card kpi-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="section-label" style={{ marginBottom: 0 }}>Điểm nói TB (AI)</span>
            <Award size={15} color="#b45309" />
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 6 }}>
            <span className="tabular" style={{ fontSize: 26, fontWeight: 800 }}>{avgClassScore}/100</span>
            <span className="badge badge-emerald" style={{ fontSize: 10.5 }}>+5 điểm</span>
          </div>
          <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 2 }}>So với tuần trước</div>
        </div>

        <div className="card kpi-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="section-label" style={{ marginBottom: 0 }}>Thời lượng / tuần</span>
            <Clock size={15} color="#6b7280" />
          </div>
          <div className="tabular" style={{ fontSize: 26, fontWeight: 800, marginTop: 6 }}>
            {totalMinutes} phút
          </div>
          <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 2 }}>
            TB {Math.round(totalMinutes / Math.max(1, classStudents.length))} phút / học sinh
          </div>
        </div>

        <div className="card kpi-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="section-label" style={{ marginBottom: 0 }}>Hoàn thành BTVN</span>
            <CheckCircle2 size={15} color="#16a34a" />
          </div>
          <div className="tabular" style={{ fontSize: 26, fontWeight: 800, marginTop: 6 }}>
            {completionPct}%
          </div>
          <div className="metric-track" style={{ marginTop: 6 }}>
            <div className="metric-fill" style={{ width: `${completionPct}%`, background: '#16a34a' }} />
          </div>
        </div>
      </div>

      {/* OVERVIEW: WEEKLY CHART + AI ERROR INSIGHTS + HOMEWORKS SUMMARY */}
      {activeSubTab === 'overview' && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
            gap: 16,
            marginBottom: 16,
          }}
        >
          {/* Weekly Progress Bar Chart */}
          <div className="card" style={{ padding: 18, height: '100%', display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <div className="section-label" style={{ marginBottom: 0 }}>Tiến bộ điểm nói toàn trường (5 tuần)</div>
                <span className="badge badge-indigo">
                  <TrendingUp size={12} /> +15 điểm
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: 14, flex: 1, minHeight: 190, paddingTop: 18 }}>
                {WEEKLY_CLASS_PROGRESS.map((w, idx) => {
                  const isLatest = idx === WEEKLY_CLASS_PROGRESS.length - 1;
                  return (
                    <div
                      key={w.week}
                      style={{
                        flex: 1,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: 6,
                        height: '100%',
                        justifyContent: 'flex-end',
                      }}
                    >
                      <span className="tabular" style={{ fontSize: 12, fontWeight: 800, color: isLatest ? '#b45309' : 'var(--text)' }}>
                        {w.avgScore}
                      </span>
                      <div style={{ flex: 1, width: '100%', display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
                        <div
                          style={{
                            width: '100%',
                            maxWidth: 48,
                            height: `${Math.max(18, ((w.avgScore - 50) / 50) * 100)}%`,
                            borderRadius: '8px 8px 3px 3px',
                            background: isLatest ? 'linear-gradient(180deg, #f5bd33, #d97706)' : '#141517',
                            opacity: isLatest ? 1 : 0.85,
                          }}
                        />
                      </div>
                      <span style={{ fontSize: 11.5, fontWeight: isLatest ? 700 : 500, color: 'var(--text-muted)' }}>
                        {w.week}
                      </span>
                    </div>
                  );
                })}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginTop: 14, paddingTop: 12, borderTop: '1px solid var(--border)' }}>
                {[
                  ['Điểm tuần đầu', `${WEEKLY_CLASS_PROGRESS[0].avgScore}`],
                  ['Điểm hiện tại', `${WEEKLY_CLASS_PROGRESS[WEEKLY_CLASS_PROGRESS.length - 1].avgScore}`],
                  ['Phút luyện tuần này', `${WEEKLY_CLASS_PROGRESS[WEEKLY_CLASS_PROGRESS.length - 1].minutes}`],
                ].map(([label, value]) => (
                  <div key={label} style={{ background: '#fcfbf8', border: '1px solid var(--border)', borderRadius: 10, padding: '8px 10px' }}>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600 }}>{label}</div>
                    <div className="tabular" style={{ fontSize: 17, fontWeight: 800 }}>{value}</div>
                  </div>
                ))}
              </div>
          </div>

          {/* AI Common Error Insights */}
          <div className="card" style={{ padding: 18, height: '100%' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <div className="section-label" style={{ marginBottom: 0 }}>Phân tích lỗi AI hay gặp trong khối</div>
                <Sparkles size={15} color="#b45309" />
              </div>
              <div style={{ display: 'grid', gap: 10 }}>
                {COMMON_CLASS_INSIGHTS.map((item) => (
                  <div
                    key={item.id}
                    style={{
                      border: '1px solid var(--border)',
                      borderRadius: 11,
                      padding: '9px 12px',
                      background: '#fcfbf8',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                      <span className="badge badge-amber" style={{ fontSize: 10.5 }}>{item.category}</span>
                      <span className="tabular" style={{ fontSize: 12, fontWeight: 800, color: '#b45309' }}>
                        {item.affectedPct}% học sinh
                      </span>
                    </div>
                    <div style={{ fontSize: 13, fontWeight: 700, marginTop: 4 }}>{item.issue}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 2 }}>
                      💡 {item.tipVi}
                    </div>
                  </div>
                ))}
              </div>
          </div>
        </div>
      )}

      {/* HOMEWORKS SECTION (Shown in Overview & Homeworks tabs) */}
      {(activeSubTab === 'overview' || activeSubTab === 'homeworks') && (
          <div className="card" style={{ padding: 18, marginBottom: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
              <div>
                <div className="section-label" style={{ marginBottom: 2 }}>Bài tập nói đang giao ({visibleHomeworks.length})</div>
                <p style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                  Học sinh làm trực tiếp trên SpeakSharp và được AI tự động chấm điểm IPA + Ngữ pháp.
                </p>
              </div>
              <button
                type="button"
                className="btn-secondary"
                style={{ fontSize: 12 }}
                onClick={() => {
                  const pending = classStudents.filter((s) => s.homeworkStatus !== 'completed');
                  if (pending.length === 0) {
                    showToast('✅ Tất cả học sinh trong lớp đang chọn đều đã hoàn thành bài tập!');
                    return;
                  }
                  setRemindedIds((prev) => Array.from(new Set([...prev, ...pending.map((s) => s.id)])));
                  showToast(`🔔 Đã gửi nhắc nộp bài tới ${pending.length} học sinh chưa hoàn thành!`);
                }}
              >
                <Bell size={13} /> Nhắc lớp chưa nộp
              </button>
            </div>

            {visibleHomeworks.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '24px 12px', color: 'var(--text-muted)', fontSize: 13 }}>
                Chưa có bài tập nào được giao cho lớp này. Bấm <strong>+ Giao bài tập mới</strong> để tạo bài tập.
              </div>
            ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: 12 }}>
              {visibleHomeworks.map((hw) => {
                const pct = Math.min(100, Math.round((hw.submittedCount / Math.max(1, hw.totalStudents)) * 100));
                return (
                  <div key={hw.id} className="list-item" style={{ padding: '12px 14px', gap: 6 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                      <strong style={{ fontSize: 13.5, lineHeight: 1.35 }}>{hw.title}</strong>
                      <button
                        type="button"
                        className="icon-btn"
                        style={{ height: 26, padding: '0 7px', color: '#dc2626' }}
                        title="Xóa bài tập"
                        onClick={() => handleDeleteHomework(hw.id)}
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                      <span className="badge badge-slate">{hw.className.split(' — ')[0]}</span>
                      <span className="badge badge-indigo">
                        {hw.persona === 'judge' ? 'Giám khảo AI' : 'Bạn đồng hành'}
                      </span>
                      <span className="badge badge-slate">Hạn: {hw.dueDate}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                      <span>Đã nộp: {hw.submittedCount}/{hw.totalStudents} học sinh</span>
                      <strong className="tabular" style={{ color: 'var(--text)' }}>{pct}%</strong>
                    </div>
                    <div className="metric-track">
                      <div className="metric-fill" style={{ width: `${pct}%`, background: pct >= 80 ? '#16a34a' : '#141517' }} />
                    </div>
                  </div>
                );
              })}
            </div>
            )}
          </div>
      )}

      {/* STUDENT ROSTER (Shown in Overview & Students tabs) */}
      {(activeSubTab === 'overview' || activeSubTab === 'students') && (
          <div className="card" style={{ overflow: 'hidden' }}>
            <div
              style={{
                padding: '14px 18px',
                borderBottom: '1px solid var(--border)',
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 10,
              }}
            >
              <div>
                <span style={{ fontSize: 14.5, fontWeight: 700 }}>Danh sách học sinh ({visibleStudents.length})</span>
                <span style={{ fontSize: 12, color: 'var(--text-muted)', marginLeft: 8 }}>
                  Bấm vào từng học sinh để xem báo cáo kỹ năng chi tiết
                </span>
              </div>

              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                <div style={{ position: 'relative' }}>
                  <Search
                    size={14}
                    style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
                  />
                  <input
                    className="composer-input"
                    style={{ padding: '0 12px 0 30px', minHeight: 36, height: 36, fontSize: 12.5, width: 195 }}
                    placeholder="Tìm tên học sinh..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>

                <select
                  className="composer-input"
                  style={{ minHeight: 36, height: 36, fontSize: 12.5, padding: '0 10px', width: 'auto', minWidth: 155, flex: 'none' }}
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
                >
                  <option value="all">Tất cả trạng thái</option>
                  <option value="completed">Hoàn thành</option>
                  <option value="in_progress">Đang làm</option>
                  <option value="overdue">Chưa nộp</option>
                </select>

                <select
                  className="composer-input"
                  style={{ minHeight: 36, height: 36, fontSize: 12.5, padding: '0 10px', width: 'auto', minWidth: 175, flex: 'none' }}
                  value={sortMode}
                  onChange={(e) => setSortMode(e.target.value as SortMode)}
                >
                  <option value="default">Sắp xếp: Mặc định</option>
                  <option value="score_desc">Điểm cao → thấp</option>
                  <option value="minutes_desc">Thời lượng nhiều nhất</option>
                </select>
              </div>
            </div>

            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Học sinh</th>
                    <th>Lớp</th>
                    <th>CEFR</th>
                    <th>Điểm TB</th>
                    <th>IPA / Ngữ pháp</th>
                    <th>Streak</th>
                    <th>Phút / Tuần</th>
                    <th>Trạng thái</th>
                    <th>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleStudents.length === 0 ? (
                    <tr>
                      <td colSpan={9} style={{ textAlign: 'center', padding: 28, color: 'var(--text-muted)' }}>
                        Không tìm thấy học sinh phù hợp với bộ lọc hiện tại.
                      </td>
                    </tr>
                  ) : (
                    visibleStudents.map((st) => {
                      const reminded = remindedIds.includes(st.id);
                      return (
                        <tr key={st.id} onClick={() => setSelectedStudent(st)} style={{ cursor: 'pointer' }}>
                          <td style={{ whiteSpace: 'nowrap' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                              <span
                                style={{
                                  width: 28,
                                  height: 28,
                                  borderRadius: 8,
                                  background: '#141517',
                                  color: '#f5bd33',
                                  fontSize: 11,
                                  fontWeight: 800,
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  flexShrink: 0,
                                }}
                              >
                                {st.avatarInitials}
                              </span>
                              <span style={{ fontWeight: 600 }}>{st.name}</span>
                            </div>
                          </td>
                          <td style={{ color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>{st.className}</td>
                          <td style={{ whiteSpace: 'nowrap' }}><span className="badge badge-slate">{st.cefr}</span></td>
                          <td className="tabular" style={{ fontWeight: 700, whiteSpace: 'nowrap' }}>{st.avgScore}/100</td>
                          <td className="tabular" style={{ color: 'var(--text-secondary)', fontSize: 12.5, whiteSpace: 'nowrap' }}>
                            {st.pronunciationAvg} / {st.grammarAvg}
                          </td>
                          <td className="tabular" style={{ fontSize: 12.5, whiteSpace: 'nowrap' }}>
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, color: '#b45309', fontWeight: 700 }}>
                              <Flame size={13} fill="#f59e0b" color="#f59e0b" /> {st.streakDays}
                            </span>
                          </td>
                          <td className="tabular" style={{ whiteSpace: 'nowrap' }}>{st.weeklyMinutes} phút</td>
                          <td style={{ whiteSpace: 'nowrap' }}>
                            {st.homeworkStatus === 'completed' && <span className="badge badge-emerald" style={{ whiteSpace: 'nowrap' }}>Hoàn thành</span>}
                            {st.homeworkStatus === 'in_progress' && <span className="badge badge-amber" style={{ whiteSpace: 'nowrap' }}>Đang làm</span>}
                            {st.homeworkStatus === 'overdue' && <span className="badge badge-rose" style={{ whiteSpace: 'nowrap' }}>Chưa nộp</span>}
                          </td>
                          <td style={{ whiteSpace: 'nowrap' }} onClick={(e) => e.stopPropagation()}>
                            {st.homeworkStatus !== 'completed' ? (
                              <button
                                type="button"
                                className="icon-btn"
                                style={{
                                  height: 28,
                                  fontSize: 11.5,
                                  whiteSpace: 'nowrap',
                                  background: reminded ? '#ecfdf5' : '#fef6df',
                                  color: reminded ? '#15803d' : '#9a6b00',
                                  borderColor: reminded ? '#a7f3d0' : '#fde68a',
                                }}
                                onClick={(e) => handleRemindStudent(st, e)}
                              >
                                <Bell size={12} /> {reminded ? 'Đã nhắc' : 'Nhắc nộp'}
                              </button>
                            ) : (
                              <button
                                type="button"
                                className="icon-btn"
                                style={{ height: 28, fontSize: 11.5, whiteSpace: 'nowrap' }}
                                onClick={() => setSelectedStudent(st)}
                              >
                                Chi tiết
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
      )}

      {/* Student Detail Modal */}
      {selectedStudent &&
        createPortal(
          <div className="modal-backdrop" style={{ position: 'fixed', inset: 0, zIndex: 9999 }} onClick={() => setSelectedStudent(null)}>
            <div className="modal-box" style={{ maxWidth: 500, maxHeight: '88vh', overflowY: 'auto' }} onClick={(e) => e.stopPropagation()}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
                  <div
                    style={{
                      width: 42,
                      height: 42,
                      borderRadius: 12,
                      background: '#141517',
                      color: '#f5bd33',
                      fontWeight: 800,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {selectedStudent.avatarInitials}
                  </div>
                  <div>
                    <h3 style={{ fontSize: 17, fontWeight: 800 }}>{selectedStudent.name}</h3>
                    <p style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                      {selectedStudent.className} · CEFR {selectedStudent.cefr} · 🔥 {selectedStudent.streakDays} ngày streak
                    </p>
                  </div>
                </div>
                <button type="button" aria-label="Đóng" className="icon-btn" onClick={() => setSelectedStudent(null)}>
                  <X size={14} />
                </button>
              </div>

              {/* 4-Skill Breakdown */}
              <div className="section-label">Điểm kỹ năng chấm bởi AI</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 14 }}>
                {[
                  ['Phát âm IPA', selectedStudent.pronunciationAvg],
                  ['Ngữ pháp', selectedStudent.grammarAvg],
                  ['Độ trôi chảy', Math.min(98, Math.round((selectedStudent.avgScore + selectedStudent.pronunciationAvg) / 2))],
                  ['Lập luận ý', Math.min(98, Math.round((selectedStudent.avgScore + selectedStudent.grammarAvg) / 2))],
                ].map(([label, score]) => (
                  <div key={String(label)} style={{ background: '#fcfbf8', border: '1px solid var(--border)', borderRadius: 10, padding: '8px 10px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontWeight: 700, marginBottom: 5 }}>
                      <span>{label}</span>
                      <span className="tabular">{score}/100</span>
                    </div>
                    <div className="metric-track">
                      <div className="metric-fill" style={{ width: `${score}%`, background: Number(score) >= 80 ? '#16a34a' : '#f59e0b' }} />
                    </div>
                  </div>
                ))}
              </div>

              <div className="section-label">Lỗi sai thường gặp</div>
              <ul style={{ paddingLeft: 18, fontSize: 13.5, color: 'var(--text-secondary)', marginBottom: 14, display: 'grid', gap: 4 }}>
                {selectedStudent.commonMistakes.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>

              <div className="section-label">Chủ đề đã luyện gần đây</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 16 }}>
                {selectedStudent.recentTopics.map((t) => (
                  <span key={t} className="badge badge-slate">{t}</span>
                ))}
              </div>

              <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                <button className="btn-secondary" onClick={() => handleRemindStudent(selectedStudent)}>
                  <Bell size={14} /> Gửi nhắc nhở / Khen ngợi
                </button>
                <button className="duo-btn-3d gold" onClick={() => handleOpenAssignForStudent(selectedStudent)}>
                  <Plus size={14} /> Giao bài ôn riêng
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* Assign Homework Modal */}
      {showAssignModal &&
        createPortal(
          <div className="modal-backdrop" style={{ position: 'fixed', inset: 0, zIndex: 9999 }} onClick={() => setShowAssignModal(false)}>
            <div className="modal-box" style={{ maxWidth: 480 }} onClick={(e) => e.stopPropagation()}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                <h3 style={{ fontSize: 17, fontWeight: 800 }}>Giao bài tập luyện nói mới</h3>
                <button type="button" aria-label="Đóng" className="icon-btn" onClick={() => setShowAssignModal(false)}>
                  <X size={14} />
                </button>
              </div>

              <form onSubmit={handleCreateHomework} style={{ display: 'grid', gap: 11 }}>
                <div>
                  <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 4 }}>Tên bài tập</label>
                  <input
                    className="composer-input"
                    style={{ width: '100%' }}
                    placeholder="VD: Global Success 7 · Unit 5 Luyện nói"
                    value={hwTitle}
                    onChange={(e) => setHwTitle(e.target.value)}
                  />
                </div>

                <div>
                  <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 4 }}>Lọc nhanh chủ đề SGK / IELTS</label>
                  <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginBottom: 7 }}>
                    {(
                      [
                        ['all', 'Tất cả'],
                        ['6', 'Lớp 6'],
                        ['7', 'Lớp 7'],
                        ['8', 'Lớp 8'],
                        ['9', 'Lớp 9'],
                        ['ielts', 'IELTS/WSDC'],
                      ] as const
                    ).map(([val, lbl]) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => {
                          setHwTopicFilter(val);
                          const filtered =
                            val === 'all'
                              ? topics
                              : val === 'ielts'
                              ? topics.filter((t) => !t.grade)
                              : topics.filter((t) => t.grade === Number(val));
                          if (filtered[0]) setHwTopicId(filtered[0].id);
                        }}
                        style={{
                          padding: '3px 9px',
                          borderRadius: 999,
                          border: hwTopicFilter === val ? '1.5px solid #141517' : '1px solid var(--border)',
                          background: hwTopicFilter === val ? '#141517' : '#ffffff',
                          color: hwTopicFilter === val ? '#f5bd33' : 'var(--text)',
                          fontSize: 11.5,
                          fontWeight: 700,
                          cursor: 'pointer',
                          fontFamily: 'inherit',
                        }}
                      >
                        {lbl}
                      </button>
                    ))}
                  </div>
                  <select
                    className="composer-input"
                    style={{ width: '100%' }}
                    value={hwTopicId}
                    onChange={(e) => setHwTopicId(e.target.value)}
                  >
                    {modalTopics.map((t) => (
                      <option key={t.id} value={t.id}>
                        [{t.level}] {t.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 4 }}>Lớp nhận bài</label>
                    <select
                      className="composer-input"
                      style={{ width: '100%' }}
                      value={hwClass}
                      onChange={(e) => setHwClass(e.target.value)}
                    >
                      <option>6A1 — Global Success</option>
                      <option>7A1 — Global Success</option>
                      <option>8A2 — Global Success</option>
                      <option>9A1 — Luyện thi vào 10</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 4 }}>Vai trò AI</label>
                    <select
                      className="composer-input"
                      style={{ width: '100%' }}
                      value={hwPersona}
                      onChange={(e) => setHwPersona(e.target.value as Persona)}
                    >
                      <option value="buddy">Bạn đồng hành</option>
                      <option value="judge">Giám khảo chấm thi</option>
                    </select>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 4 }}>Thời lượng (phút)</label>
                    <input
                      type="number"
                      min={5}
                      max={45}
                      className="composer-input"
                      style={{ width: '100%' }}
                      value={hwMinutes}
                      onChange={(e) => setHwMinutes(Number(e.target.value))}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 700, display: 'block', marginBottom: 4 }}>Hạn nộp</label>
                    <input
                      className="composer-input"
                      style={{ width: '100%' }}
                      value={hwDueDate}
                      onChange={(e) => setHwDueDate(e.target.value)}
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 6 }}>
                  <button type="button" className="btn-secondary" onClick={() => setShowAssignModal(false)}>
                    Hủy
                  </button>
                  <button type="submit" className="duo-btn-3d gold">
                    Giao bài ngay
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};
