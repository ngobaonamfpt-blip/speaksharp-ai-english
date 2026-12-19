import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Building2,
  CheckCircle2,
  Cloud,
  Gavel,
  Globe,
  GraduationCap,
  HeartHandshake,
  Layers,
  Map as MapIcon,
  Mic,
  Play,
  RotateCcw,
  Sliders,
  Sparkles,
  Trophy,
  Users,
  Volume2,
  XCircle,
} from 'lucide-react';
import { DebateTopic, Persona, TopicCategory } from '../types';
import { Reveal } from './Reveal';

interface LandingPageProps {
  topics: DebateTopic[];
  onStartPractice: (persona?: Persona) => void;
  onSelectCategory: (cat: TopicCategory) => void;
  onOpenPricing: () => void;
  onOpenDashboard: () => void;
  onOpenWorld3D?: () => void;
  onOpenLearn?: () => void;
  onOpenAuth?: (mode: 'login' | 'register') => void;
}

const PHONE_SAMPLES = [
  {
    en: 'Do you think AI tutors make learning more personalized?',
    highlight: 'personalized',
    ipa: '/ˈpɜːrsənəlaɪzd/',
    vi: 'Bạn có nghĩ gia sư AI giúp việc học được cá nhân hóa hơn không?',
  },
  {
    en: 'From my perspective, speaking daily builds real confidence.',
    highlight: 'confidence',
    ipa: '/ˈkɒnfɪdəns/',
    vi: 'Theo quan điểm của tôi, luyện nói mỗi ngày tạo nên sự tự tin thật sự.',
  },
];

const HERO_FACTS = [
  { icon: <BookOpen size={15} />, label: '48 Unit SGK Global Success lớp 6–9' },
  { icon: <Mic size={15} />, label: 'Chấm phát âm IPA & sửa ngữ pháp tức thì' },
  { icon: <Globe size={15} />, label: '4 bản đồ Thế giới 3D Online' },
  { icon: <Cloud size={15} />, label: 'Tài khoản + đồng bộ tiến độ' },
];

const MINI_DEMO = [
  {
    tag: 'Từ vựng · B1',
    question: 'Từ "personalized" trong câu "AI tutors give personalized feedback" có nghĩa là gì?',
    options: ['Cá nhân hóa theo từng người học', 'Đồng bộ giống nhau cho mọi người', 'Thay thế hoàn toàn giáo viên', 'Bài tập viết tay truyền thống'],
    correct: 0,
    explain: '"Personalized" = được cá nhân hóa, điều chỉnh riêng cho từng học sinh.',
  },
  {
    tag: 'Ngữ pháp · B1–B2',
    question: 'Câu nào viết ĐÚNG ngữ pháp nhất?',
    options: [
      'I am agree that practice help students improve.',
      'She strongly believes that daily practice builds confidence.',
      'People is needing more better English skills.',
      'He suggest that we should practicing every day.',
    ],
    correct: 1,
    explain: 'Chủ ngữ số ít "She" đi với "believes"; "practice" là danh từ không đếm được nên động từ "builds" chia số ít.',
  },
];

export const LandingPage: React.FC<LandingPageProps> = ({
  topics,
  onStartPractice,
  onSelectCategory,
  onOpenPricing,
  onOpenDashboard,
  onOpenWorld3D,
  onOpenLearn,
  onOpenAuth,
}) => {
  const [sampleIdx, setSampleIdx] = useState(0);
  const [scrollY, setScrollY] = useState(0);
  const [demoIdx, setDemoIdx] = useState(0);
  const [demoPick, setDemoPick] = useState<number | null>(null);
  const current = PHONE_SAMPLES[sampleIdx];
  const demo = MINI_DEMO[demoIdx];

  useEffect(() => {
    const onScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const speakSample = (text: string) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-US';
    u.rate = 0.93;
    window.speechSynthesis.speak(u);
  };

  const startFree = () => {
    if (onOpenAuth) onOpenAuth('register');
    else onStartPractice('buddy');
  };

  const heroTopicCount = topics.length;

  // Subtle GPU parallax for Hero phone mockup
  const phoneParallaxY = Math.min(48, scrollY * 0.11);
  const heroParallaxStyle: React.CSSProperties =
    typeof window !== 'undefined' && window.innerWidth <= 900
      ? {}
      : { transform: `translateY(${phoneParallaxY}px)`, transition: 'transform 0.1s ease-out' };

  return (
    <div>
      {/* 1. MANGO-STYLE DARK HERO + TILTED INTERACTIVE PHONE MOCKUP */}
      <section className="mango-hero">
        <div className="mango-hero-grid">
          <div className="hero-copy">
            <div
              className="hero-enter"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 7,
                padding: '5px 13px',
                borderRadius: 999,
                background: 'rgba(245, 189, 51, 0.14)',
                border: '1px solid rgba(245, 189, 51, 0.35)',
                color: '#fde68a',
                fontSize: 12.5,
                fontWeight: 700,
                marginBottom: 16,
                flexWrap: 'wrap',
              }}
            >
              <Sparkles size={13} />
              <span>Cố Đô Cyber 75 · FPT NextGen Startup 2026 · AI Luyện Nói Tiếng Anh</span>
            </div>

            <h1 className="mango-hero-title hero-enter">
              Hãy nói <span className="gold">tiếng Anh</span> một cách tự nhiên.
            </h1>

            <p className="mango-hero-sub hero-enter hero-enter-d1">
              Luyện nói & phản biện 1-1 cùng AI 24/7, kết hợp 4 bản đồ Thế giới 3D Anime Online (Thị trấn biển, Hành tinh mở, Sân bay Quốc tế & Siêu thị Fresh Mart). Giúp học sinh THCS & THPT vượt qua nỗi sợ nói tiếng Anh qua nhập vai tình huống thực tế, bài luyện từ vựng – ngữ pháp và chấm phát âm IPA tức thì.
            </p>

            <div className="mango-hero-cta hero-enter hero-enter-d2">
              <button
                className="btn-gold"
                style={{
                  padding: '13px 24px',
                  fontSize: 15,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                }}
                onClick={() => onStartPractice('buddy')}
              >
                <Mic size={17} />
                Luyện nói AI 1-1 miễn phí
              </button>

              {onOpenWorld3D && (
                <button
                  className="hero-secondary-btn"
                  onClick={onOpenWorld3D}
                >
                  <Globe size={17} />
                  Vào Thế giới 3D Online
                </button>
              )}

              <button className="hero-text-btn" onClick={() => onStartPractice('judge')}>
                <span className="hero-play-circle">
                  <Play size={13} fill="white" color="white" />
                </span>
                Phản biện Giám khảo AI
              </button>
            </div>

            <div className="hero-enter hero-enter-d2" style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 18 }}>
              {onOpenLearn && (
                <button className="hero-quiet-link" onClick={onOpenLearn}>
                  <MapIcon size={14} /> Xem lộ trình học theo khối lớp
                </button>
              )}
              {onOpenAuth && (
                <button className="hero-quiet-link" onClick={() => onOpenAuth('login')}>
                  Đã có tài khoản? Đăng nhập để đồng bộ tiến độ
                </button>
              )}
            </div>

            <div className="hero-fact-row hero-enter hero-enter-d3">
              {HERO_FACTS.map((fact) => (
                <div className="hero-fact" key={fact.label}>
                  <span className="hero-fact-icon">{fact.icon}</span>
                  <span>{fact.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Tilted Phone Mockup with real lifestyle photo in circle */}
          <div className="phone-stage hero-enter hero-enter-d3" style={heroParallaxStyle}>
            <div className="phone-circle-bg">
              <img
                src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=900&q=80"
                alt="Học sinh luyện nói tiếng Anh tự tin"
              />
            </div>
            <div className="phone-frame">
              <div className="phone-notch" />
              <div className="phone-body">
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10.5, color: '#6b7280', marginBottom: 6 }}>
                  <span>SpeakSharp · B2</span>
                  <span>IPA 92%</span>
                </div>
                <div className="phone-progress">
                  <div className="phone-progress-fill" />
                </div>

                <div className="phone-sentence">
                  {current.en.split(current.highlight)[0]}
                  <span style={{ background: '#fce7f3', color: '#be185d', padding: '1px 5px', borderRadius: 5 }}>
                    {current.highlight}
                  </span>
                  {current.en.split(current.highlight)[1]}
                </div>

                <div className="ipa-pill-pink mono">{current.ipa}</div>

                <div style={{ fontSize: 12.5, color: '#4b5563', lineHeight: 1.5 }}>
                  {current.vi}
                </div>

                <div className="phone-actions">
                  <button
                    className="phone-circle-btn"
                    style={{ background: '#16a34a' }}
                    onClick={() => speakSample(current.en)}
                    title="Nghe phát âm mẫu"
                  >
                    <Volume2 size={16} />
                  </button>
                  <button
                    className="phone-circle-btn"
                    style={{ background: '#f97316' }}
                    onClick={() => onStartPractice('buddy')}
                    title="Vào phòng luyện nói ngay"
                  >
                    <Mic size={16} />
                  </button>
                  <button
                    className="phone-circle-btn"
                    style={{ background: '#2563eb' }}
                    onClick={() => setSampleIdx((i) => (i + 1) % PHONE_SAMPLES.length)}
                    title="Xem câu mẫu khác"
                  >
                    <RotateCcw size={15} />
                  </button>
                </div>

                <div className="phone-footer">
                  <button
                    className="btn-secondary"
                    style={{ flex: 0.45, padding: '7px 0', fontSize: 11.5 }}
                    onClick={() => setSampleIdx((i) => (i + 1) % PHONE_SAMPLES.length)}
                  >
                    Đổi câu
                  </button>
                  <button
                    className="btn-primary"
                    style={{ flex: 1, padding: '7px 0', fontSize: 11.5 }}
                    onClick={() => onStartPractice('buddy')}
                  >
                    Luyện ngay
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. DẢI GIÁ TRỊ NỔI BẬT */}
      <section
        id="speaksharp-highlights"
        style={{ background: 'var(--bg-warm)', borderBottom: '1px solid var(--border)', padding: '30px 24px' }}
      >
        <div
          style={{
            maxWidth: 1160,
            margin: '0 auto',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))',
            gap: 20,
            textAlign: 'center',
          }}
        >
          {[
            { num: '24/7', label: 'Luyện phản xạ nói mọi lúc, không áp lực' },
            { num: 'Chuẩn IPA', label: 'Chấm phát âm & sửa lỗi ngữ pháp tức thì' },
            { num: 'A2 → C1', label: 'Tự động điều chỉnh tốc độ & độ khó từ vựng' },
            { num: `${heroTopicCount}+ chủ đề`, label: 'SGK Global Success 6–9, IELTS, WSDC, Du học & đời sống' },
          ].map((stat, idx) => (
            <Reveal key={stat.num} variant="fade-up" delay={idx * 90}>
              <div className="display-font" style={{ fontSize: 22, fontWeight: 800, color: 'var(--text)' }}>
                {stat.num}
              </div>
              <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2 }}>
                {stat.label}
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* 3. DÙNG THỬ TƯƠNG TÁC NGAY TRÊN TRANG CHỦ */}
      <section className="landing-section">
        <div className="landing-inner">
          <div className="landing-demo-grid">
            <Reveal variant="fade-left">
              <div>
                <div className="section-label" style={{ color: '#b45309' }}>
                  <Sparkles size={13} style={{ verticalAlign: '-2px', marginRight: 5 }} />
                  TRẢI NGHIỆM NHANH
                </div>
                <h2 className="display-font" style={{ fontSize: 30, fontWeight: 800, lineHeight: 1.2, marginTop: 6 }}>
                  Thử một câu hỏi thật từ Phòng Luyện Nói
                </h2>
                <p style={{ fontSize: 15, color: 'var(--text-secondary)', marginTop: 10, lineHeight: 1.65 }}>
                  Mỗi bài luyện gồm 8 câu kết hợp 5 dạng bài: từ vựng, ghép câu, luyện nghe, sửa ngữ pháp và thử thách nói có chấm IPA. Trả lời xong, bạn nhận giải thích tiếng Việt và XP ngay lập tức.
                </p>
                <ul style={{ listStyle: 'none', display: 'grid', gap: 9, marginTop: 16, fontSize: 14, color: 'var(--text-secondary)' }}>
                  {[
                    '5 dạng bài luân phiên, tổng kết & xem lại từng câu sau khi hoàn thành',
                    'Tự chấm phát âm theo từng từ bằng IPA và gợi ý Better Expressions',
                    'Hỏi trực tiếp Chatbot AI khi gặp câu khó (không cần cài đặt gì)',
                  ].map((line) => (
                    <li key={line} style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                      <CheckCircle2 size={16} color="#16a34a" style={{ flexShrink: 0, marginTop: 2 }} />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>

            <Reveal variant="fade-right" delay={100}>
              <div className="demo-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                  <span className="badge badge-indigo">{demo.tag}</span>
                  <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)' }} className="tabular">
                    Câu {demoIdx + 1}/{MINI_DEMO.length}
                  </span>
                </div>
                <div className="display-font" style={{ fontSize: 18, fontWeight: 800, lineHeight: 1.4 }}>
                  {demo.question}
                </div>
                <div style={{ display: 'grid', gap: 9, marginTop: 14 }}>
                  {demo.options.map((opt, idx) => {
                    const picked = demoPick === idx;
                    const isCorrect = idx === demo.correct;
                    const showCorrect = demoPick !== null && isCorrect;
                    const showWrong = demoPick !== null && picked && !isCorrect;
                    return (
                      <button
                        key={opt}
                        type="button"
                        className={`demo-option ${picked && demoPick === null ? 'picked' : ''}`}
                        style={{
                          borderColor: showCorrect ? '#16a34a' : showWrong ? '#dc2626' : undefined,
                          background: showCorrect ? '#dcfce7' : showWrong ? '#fee2e2' : undefined,
                          color: showCorrect ? '#14532d' : showWrong ? '#991b1b' : undefined,
                        }}
                        disabled={demoPick !== null}
                        onClick={() => setDemoPick(idx)}
                      >
                        <span className="demo-option-key">{String.fromCharCode(65 + idx)}</span>
                        <span style={{ flex: 1 }}>{opt}</span>
                        {showCorrect && <CheckCircle2 size={17} color="#16a34a" />}
                        {showWrong && <XCircle size={17} color="#dc2626" />}
                      </button>
                    );
                  })}
                </div>

                {demoPick !== null && (
                  <div className="demo-result">
                    <div style={{ fontWeight: 800, color: demoPick === demo.correct ? '#15803d' : '#b91c1c', fontSize: 14 }}>
                      {demoPick === demo.correct ? 'Chính xác! +25 XP' : 'Chưa đúng — xem giải thích nhé:'}
                    </div>
                    <div style={{ fontSize: 13, color: '#374151', marginTop: 3, lineHeight: 1.55 }}>{demo.explain}</div>
                    <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
                      {demoIdx + 1 < MINI_DEMO.length ? (
                        <button
                          className="btn-primary"
                          style={{ padding: '9px 16px' }}
                          onClick={() => {
                            setDemoIdx((i) => i + 1);
                            setDemoPick(null);
                          }}
                        >
                          Câu tiếp theo <ArrowRight size={14} />
                        </button>
                      ) : (
                        <button className="btn-primary" style={{ padding: '9px 16px' }} onClick={() => onStartPractice('buddy')}>
                          Luyện trọn bộ 8 câu <ArrowRight size={14} />
                        </button>
                      )}
                      <button
                        className="btn-secondary"
                        style={{ padding: '9px 14px' }}
                        onClick={() => {
                          setDemoIdx(0);
                          setDemoPick(null);
                        }}
                      >
                        <RotateCcw size={14} /> Làm lại
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 4. VẤN ĐỀ THỰC TRẠNG & GIẢI PHÁP ĐỘT PHÁ */}
      <section className="landing-section warm">
        <div className="landing-inner">
          <Reveal variant="fade-up">
            <div className="section-heading">
              <h2>Vì sao học sinh cần SpeakSharp?</h2>
              <p>
                SpeakSharp được xây dựng để giải quyết trực diện 3 rào cản lớn nhất khiến người học tiếng Anh ngại giao tiếp.
              </p>
            </div>
          </Reveal>

          <div className="landing-two-col">
            <Reveal variant="fade-left" delay={80}>
              <div className="clean-card" style={{ background: '#fffaf9', borderColor: '#fecaca', height: '100%' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--rose)', fontWeight: 700, fontSize: 13, marginBottom: 14 }}>
                  <AlertCircle size={17} /> VẤN ĐỀ THỰC TRẠNG
                </div>
                <ul style={{ listStyle: 'none', display: 'grid', gap: 13, fontSize: 14.5, color: 'var(--text-secondary)' }}>
                  <li>
                    <strong style={{ color: 'var(--text)' }}>Nỗi sợ sai & thiếu tự tin:</strong> Ngại mở lời nói tiếng Anh vì sợ sai ngữ pháp, sợ bị bạn bè đánh giá hoặc phát âm chưa chuẩn.
                  </li>
                  <li>
                    <strong style={{ color: 'var(--text)' }}>Thiếu môi trường tương tác:</strong> Ở trường chỉ có 45 phút/tiết với 30–40 học sinh, giáo viên không thể sửa phản xạ cho từng bạn.
                  </li>
                  <li>
                    <strong style={{ color: 'var(--text)' }}>Chi phí luyện 1-1 đắt đỏ:</strong> Thuê gia sư bản xứ tốn từ 300.000 – 600.000đ/giờ, khó duy trì hằng ngày.
                  </li>
                </ul>
              </div>
            </Reveal>

            <Reveal variant="fade-right" delay={160}>
              <div className="clean-card" style={{ background: '#f8fffc', borderColor: '#a7f3d0', height: '100%' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--teal)', fontWeight: 700, fontSize: 13, marginBottom: 14 }}>
                  <Sparkles size={17} /> GIẢI PHÁP TỪ SPEAKSHARP
                </div>
                <ul style={{ listStyle: 'none', display: 'grid', gap: 13, fontSize: 14.5, color: 'var(--text-secondary)' }}>
                  <li>
                    <strong style={{ color: 'var(--text)' }}>Đa vai trò Dual-Persona AI:</strong> Chuyển đổi linh hoạt giữa Giám khảo tranh biện sắc bén và Bạn đồng hành thân thiện.
                  </li>
                  <li>
                    <strong style={{ color: 'var(--text)' }}>Tự động điều chỉnh độ khó:</strong> Nhận diện năng lực qua từng câu nói để tăng/giảm tốc độ nói và từ vựng phù hợp.
                  </li>
                  <li>
                    <strong style={{ color: 'var(--text)' }}>Phản hồi thời gian thực:</strong> Chấm điểm IPA, sửa ngữ pháp tức thì và gợi ý <em>Better Expressions</em> ngay sau mỗi lượt nói.
                  </li>
                </ul>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 5. CÁCH THỨC HOẠT ĐỘNG — 4 BƯỚC */}
      <section className="landing-section">
        <div className="landing-inner">
          <Reveal variant="fade-up">
            <div className="section-heading">
              <h2>Một buổi luyện 15 phút cùng SpeakSharp</h2>
              <p>Trải nghiệm luyện nói trực quan, giúp bạn tiến bộ rõ rệt sau mỗi phiên học.</p>
            </div>
          </Reveal>

          <div className="landing-four-col">
            {[
              {
                icon: <GraduationCap size={22} />,
                step: 'Bước 1',
                title: 'Khảo sát mục tiêu',
                desc: 'Chọn mục tiêu (IELTS, WSDC, giao tiếp, phỏng vấn du học), trình độ CEFR và thời gian học mỗi ngày để cá nhân hóa lộ trình.',
              },
              {
                icon: <Gavel size={22} />,
                step: 'Bước 2',
                title: 'Chọn vai trò AI',
                desc: 'Luyện cùng Bạn đồng hành để khởi động tự tin hoặc đối đầu Giám khảo tranh biện để rèn lập luận chặt chẽ.',
              },
              {
                icon: <Sliders size={22} />,
                step: 'Bước 3',
                title: 'Luyện thích ứng A2–C1',
                desc: 'Hệ thống điều chỉnh tốc độ nói, độ khó câu hỏi và từ vựng theo năng lực thực tế của bạn.',
              },
              {
                icon: <Trophy size={22} />,
                step: 'Bước 4',
                title: 'Nhận phản hồi & XP',
                desc: 'Xem điểm phát âm từng từ IPA, lỗi ngữ pháp bằng tiếng Việt, lưu mẫu câu hay và đồng bộ tiến độ vào hồ sơ.',
              },
            ].map((item, idx) => (
              <Reveal key={item.step} variant="fade-up" delay={idx * 90}>
                <div className="clean-card landing-step-card">
                  <div className="step-icon">{item.icon}</div>
                  <div className="section-label" style={{ marginBottom: 4 }}>{item.step}</div>
                  <h3 className="display-font" style={{ fontSize: 17, fontWeight: 800, marginBottom: 6 }}>
                    {item.title}
                  </h3>
                  <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{item.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 6. KHÁM PHÁ KHO CHỦ ĐỀ THỰC CHIẾN */}
      <section className="landing-section warm">
        <div className="landing-inner">
          <Reveal variant="fade-up">
            <div className="section-heading">
              <h2>Kho chủ đề đa dạng theo mục tiêu</h2>
              <p>Từ giao tiếp hằng ngày đến luyện thi IELTS, hùng biện WSDC và phỏng vấn học bổng — cộng thêm 48 Unit SGK Global Success lớp 6–9.</p>
            </div>
          </Reveal>

          <div className="category-grid-4">
            {(
              [
                {
                  cat: 'IELTS Speaking' as TopicCategory,
                  sub: 'Part 2 & 3 chuẩn tiêu chí Band 7.5+',
                  level: 'B1 – C1',
                  img: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=800&q=80',
                },
                {
                  cat: 'Hùng biện WSDC' as TopicCategory,
                  sub: 'Tư duy phản biện & Point of Information',
                  level: 'B2 – C1',
                  img: 'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fit=crop&w=800&q=80',
                },
                {
                  cat: 'Phỏng vấn Du học' as TopicCategory,
                  sub: 'Học bổng, lãnh đạo & câu chuyện cá nhân',
                  level: 'B2 – C1',
                  img: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=800&q=80',
                },
                {
                  cat: 'Giao tiếp hằng ngày' as TopicCategory,
                  sub: 'Xây phản xạ & xóa nỗi sợ nói tiếng Anh',
                  level: 'A2 – B1',
                  img: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=800&q=80',
                },
              ]
            ).map((item, idx) => (
              <Reveal key={item.cat} variant="zoom-in" delay={idx * 90}>
                <button
                  className="cat-tile"
                  style={{ width: '100%', height: '100%', padding: 14 }}
                  onClick={() => onSelectCategory(item.cat)}
                >
                  <div className="img-cover-wrap">
                    <img src={item.img} alt={item.cat} loading="lazy" />
                  </div>
                  <span className="badge badge-slate" style={{ alignSelf: 'flex-start' }}>
                    {item.level}
                  </span>
                  <div className="display-font" style={{ fontSize: 16.5, fontWeight: 700, marginTop: 2 }}>
                    {item.cat}
                  </div>
                  <div style={{ fontSize: 13.5, color: 'var(--text-muted)' }}>{item.sub}</div>
                  <div style={{ marginTop: 'auto', paddingTop: 10, fontSize: 13, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    Khám phá chủ đề <ArrowRight size={13} />
                  </div>
                </button>
              </Reveal>
            ))}
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center', marginTop: 22 }}>
            {[
              { label: 'THCS & Đời sống', icon: <Layers size={13} /> },
              { label: 'Global Success 6–9', icon: <BookOpen size={13} /> },
              { label: 'Thế giới 3D nhập vai', icon: <Globe size={13} /> },
            ].map((chip) => (
              <button
                key={chip.label}
                className="landing-chip"
                onClick={() => {
                  if (chip.label === 'THCS & Đời sống') onSelectCategory('THCS & Đời sống');
                  else if (chip.label === 'Thế giới 3D nhập vai') onOpenWorld3D?.();
                  else onOpenLearn?.();
                }}
              >
                {chip.icon} {chip.label} <ArrowRight size={13} />
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 7. DÀNH CHO HỌC SINH & NHÀ TRƯỜNG */}
      <section className="landing-section">
        <div className="landing-inner">
          <Reveal variant="fade-up">
            <div className="section-heading">
              <h2>Giải pháp cho cả Học sinh & Trường học</h2>
              <p>Linh hoạt từ gói miễn phí hằng ngày đến hệ thống quản lý bài tập nói cho cả lớp.</p>
            </div>
          </Reveal>

          <div className="feature-grid-3">
            <Reveal variant="fade-up" delay={0}>
              <div className="clean-card landing-plan-card">
                <div className="img-cover-wrap" style={{ height: 155 }}>
                  <img
                    src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=900&q=80"
                    alt="Học sinh tự luyện nói trực tuyến"
                    loading="lazy"
                  />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <HeartHandshake size={19} color="#141517" />
                    <h3 className="display-font" style={{ fontSize: 18, fontWeight: 800 }}>Freemium (B2C)</h3>
                  </div>
                  <span className="badge badge-slate">0đ</span>
                </div>
                <p style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
                  Miễn phí <strong>15 phút mỗi ngày</strong> giúp học sinh làm quen, vượt qua rào cản tâm lý và xây dựng thói quen nói tiếng Anh. Tạo tài khoản miễn phí để đồng bộ tiến độ.
                </p>
                <div style={{ marginTop: 'auto', paddingTop: 10, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button className="btn-secondary" onClick={() => onStartPractice('buddy')}>
                    Dùng thử miễn phí
                  </button>
                  {onOpenAuth && (
                    <button className="btn-secondary" onClick={() => onOpenAuth('register')}>
                      Tạo tài khoản
                    </button>
                  )}
                </div>
              </div>
            </Reveal>

            <Reveal variant="fade-up" delay={110}>
              <div className="clean-card landing-plan-card" style={{ borderColor: 'var(--gold)', borderWidth: 2 }}>
                <div className="img-cover-wrap" style={{ height: 155 }}>
                  <img
                    src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=900&q=80"
                    alt="Luyện thi IELTS và Hùng biện chuyên sâu"
                    loading="lazy"
                  />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <GraduationCap size={19} color="#b45309" />
                    <h3 className="display-font" style={{ fontSize: 18, fontWeight: 800 }}>Pro Học sinh</h3>
                  </div>
                  <span className="badge badge-amber">Phổ biến</span>
                </div>
                <p style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
                  Chỉ <strong>99.000đ/tháng</strong> (còn <strong>69.000đ/tháng</strong> khi đăng ký theo quý — 207.000đ/quý): không giới hạn thời lượng luyện nói, mở toàn bộ kho IELTS, WSDC, Du học, 48 Unit Global Success & báo cáo lỗi sai chi tiết.
                </p>
                <div style={{ marginTop: 'auto', paddingTop: 10, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button className="btn-gold" onClick={onOpenPricing}>
                    Xem chi tiết gói Pro
                  </button>
                </div>
              </div>
            </Reveal>

            <Reveal variant="fade-up" delay={220}>
              <div className="clean-card landing-plan-card">
                <div className="img-cover-wrap" style={{ height: 155 }}>
                  <img
                    src="https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=900&q=80"
                    alt="Lớp học THPT và Trung tâm Ngoại ngữ"
                    loading="lazy"
                  />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Building2 size={19} color="var(--teal)" />
                  <h3 className="display-font" style={{ fontSize: 18, fontWeight: 800 }}>Trường THCS – THPT & Trung tâm</h3>
                </div>
                <p style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
                  Bản quyền theo lớp/trường: giao bài tập nói về nhà, theo dõi tiến độ trên Dashboard và để AI chấm điểm tự động cho lớp 30–40 học sinh.
                </p>
                <div style={{ marginTop: 'auto', paddingTop: 10, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button className="btn-secondary" onClick={onOpenDashboard}>
                    Xem Dashboard B2B (demo)
                  </button>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 8. CÂU CHUYỆN DỰ ÁN */}
      <section className="landing-section warm">
        <div className="landing-inner">
          <Reveal variant="zoom-in">
            <div className="landing-story">
              <div style={{ maxWidth: 620 }}>
                <div className="section-label" style={{ color: '#f5bd33' }}>
                  <Users size={13} style={{ verticalAlign: '-2px', marginRight: 5 }} />
                  DỰ ÁN KHỞI NGHIỆP HỌC SINH
                </div>
                <h2 className="display-font" style={{ fontSize: 26, fontWeight: 800, lineHeight: 1.3, marginTop: 8 }}>
                  Đội Cố Đô Cyber 75 — FPT School Huế
                </h2>
                <p style={{ fontSize: 14.5, color: '#cbd5e1', marginTop: 10, lineHeight: 1.7 }}>
                  SpeakSharp được phát triển bởi nhóm học sinh trong cuộc thi <strong style={{ color: 'white' }}>FPT NextGen Startup 2026</strong>, với mong muốn giúp mọi học sinh Việt Nam có một môi trường luyện nói tiếng Anh an toàn, vui vẻ và chi phí thấp. Sản phẩm đang ở giai đoạn hoàn thiện sản phẩm thử nghiệm (MVP) và liên tục cải tiến từ phản hồi người dùng.
                </p>
              </div>
              <div className="landing-story-stats">
                {[
                  { num: '48', label: 'Unit SGK Global Success lớp 6–9' },
                  { num: '4', label: 'Bản đồ Thế giới 3D Online' },
                  { num: '13', label: 'Nhiệm vụ nhập vai 3D' },
                  { num: '5', label: 'Dạng bài luyện tập trong mỗi chủ đề' },
                ].map((s) => (
                  <div key={s.label} className="landing-story-stat">
                    <div className="display-font" style={{ fontSize: 26, fontWeight: 800, color: '#f5bd33' }}>{s.num}</div>
                    <div style={{ fontSize: 12.5, color: '#cbd5e1', lineHeight: 1.45 }}>{s.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>

          {/* 9. BANNER CTA CUỐI TRANG */}
          <Reveal variant="zoom-in" delay={100}>
            <div className="landing-final-cta">
              <div style={{ maxWidth: 600 }}>
                <h2 className="display-font" style={{ fontSize: 28, fontWeight: 800, lineHeight: 1.25 }}>
                  Bắt đầu hành trình nói tiếng Anh tự tin cùng SpeakSharp
                </h2>
                <p style={{ fontSize: 15, color: '#a1a7b3', marginTop: 8, lineHeight: 1.6 }}>
                  Trải nghiệm ngay 15 phút luyện nói & phản biện 1-1 miễn phí mỗi ngày ngay trên trình duyệt. Tạo tài khoản để lưu XP, chuỗi streak và không bỏ lỡ tiến độ khi đổi thiết bị.
                </p>
              </div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button
                  className="btn-gold"
                  style={{ padding: '14px 26px', fontSize: 15 }}
                  onClick={() => onStartPractice('buddy')}
                >
                  Luyện ngay miễn phí <ArrowRight size={16} />
                </button>
                {onOpenAuth && (
                  <button className="hero-secondary-btn" onClick={() => onOpenAuth('register')}>
                    Tạo tài khoản để đồng bộ
                  </button>
                )}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="site-footer">
        <div
          style={{
            maxWidth: 1160,
            margin: '0 auto',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 16,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: 'white', flexWrap: 'wrap' }}>
            <div className="brand-mark" style={{ width: 30, height: 30 }}>
              <Mic size={15} />
            </div>
            <strong style={{ fontSize: 15 }}>SpeakSharp</strong>
            <span style={{ color: '#9ca3af' }}>— Trợ lý Luyện nói & Phản biện Tiếng Anh AI 24/7</span>
          </div>
          <div className="footer-links" style={{ display: 'flex', gap: 16, fontSize: 13, flexWrap: 'wrap' }}>
            <button className="footer-link-btn" onClick={() => onStartPractice('buddy')}>Phòng luyện nói</button>
            <button className="footer-link-btn" onClick={onOpenPricing}>Bảng giá</button>
            {onOpenWorld3D && <button className="footer-link-btn" onClick={onOpenWorld3D}>Thế giới 3D</button>}
            <button className="footer-link-btn" onClick={onOpenDashboard}>Trường học</button>
          </div>
        </div>
        <div style={{ maxWidth: 1160, margin: '18px auto 8px', fontSize: 12.5, color: '#6b7280', textAlign: 'center' }}>
          Freemium · Pro B2C · Trường học B2B — Dự án FPT NextGen Startup 2026 · Đội Cố Đô Cyber 75 · FPT School Huế
        </div>
      </footer>
    </div>
  );
};
