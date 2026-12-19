import { DebateTopic } from '../types';

export type QuestionType = 'mcq' | 'word_bank' | 'listening' | 'grammar_fix' | 'speaking';

export interface LessonQuestion {
  id: string;
  type: QuestionType;
  badge: string;
  promptVi: string;
  promptEn?: string;
  audioText?: string;
  options?: string[];
  correctAnswer: string;
  wordBank?: string[];
  explanationVi: string;
  ipaHighlight?: { word: string; ipa: string };
}

function shuffleOptions(opts: string[], seed: number): string[] {
  const arr = [...opts];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = (i * 5 + seed) % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function getQuestionsForTopic(topic: DebateTopic): LessonQuestion[] {
  const raw = buildRawQuestions(topic);
  return raw.map((q, idx) =>
    q.options ? { ...q, options: shuffleOptions(q.options, idx + topic.id.length) } : q
  );
}

/** Sentences used for word-bank listening tasks. */
function sentenceOf(topic: DebateTopic, index: number): string {
  const hints = (topic.sampleHints || []).filter((h) => typeof h === 'string' && h.trim().length > 8);
  const fallback = [
    'Practicing speaking every day builds real confidence.',
    'From my perspective, this issue matters to every student.',
    'Clear arguments and examples make your answer stronger.',
  ];
  return (hints[index] || fallback[index] || fallback[0]).trim();
}

function buildRawQuestions(topic: DebateTopic): LessonQuestion[] {
  const v0 = topic.keyVocab[0] ?? {
    word: 'perspective',
    ipa: '/pərˈspektɪv/',
    meaningVi: 'quan điểm, góc nhìn',
  };
  const v1 = topic.keyVocab[1] ?? {
    word: 'critical thinking',
    ipa: '/ˈkrɪtɪkəl ˈθɪŋkɪŋ/',
    meaningVi: 'tư duy phản biện',
  };
  const v2 = topic.keyVocab[2] ?? v1;

  const q1: LessonQuestion = {
    id: `${topic.id}-q1`,
    type: 'mcq',
    badge: 'Từ vựng trọng tâm',
    promptVi: `Chọn nghĩa tiếng Việt đúng cho từ khóa "${v0.word}":`,
    promptEn: `Key term in "${topic.title}"`,
    ipaHighlight: { word: v0.word, ipa: v0.ipa },
    options: [v0.meaningVi, 'Sự trì hoãn trong công việc', 'Kế hoạch tài chính dài hạn', 'Thói quen đọc sách buổi sáng'],
    correctAnswer: v0.meaningVi,
    explanationVi: `"${v0.word}" (${v0.ipa}) có nghĩa là "${v0.meaningVi}".`,
  };

  const q2: LessonQuestion = {
    id: `${topic.id}-q2`,
    type: 'word_bank',
    badge: 'Ghép câu Better Expression',
    promptVi: 'Ghép các thẻ từ thành câu mở đầu luận điểm chuẩn Band 7.5+:',
    wordBank: ['From', 'my', 'perspective,', 'this', 'issue', 'really', 'matters'],
    correctAnswer: 'From my perspective, this issue really matters',
    explanationVi: '"From my perspective, ..." là cách mở đầu tự nhiên và học thuật hơn nhiều so với "I think".',
  };

  const listening1 = sentenceOf(topic, 0);
  const q3: LessonQuestion = {
    id: `${topic.id}-q3`,
    type: 'listening',
    badge: 'Nghe & Phản xạ',
    promptVi: 'Nghe câu tiếng Anh sau và chọn câu khớp nội dung:',
    audioText: listening1,
    options: [
      listening1,
      'Traditional exams are the only way to measure speaking fluency.',
      'Students should never discuss controversial topics in class.',
      'Reading grammar rules silently is faster than speaking aloud.',
    ],
    correctAnswer: listening1,
    explanationVi: 'Hãy bấm loa nghe lại thêm 1 lần để ghi nhớ ngữ điệu và nối âm tự nhiên nhé!',
  };

  const q4: LessonQuestion = {
    id: `${topic.id}-q4`,
    type: 'grammar_fix',
    badge: 'Sửa lỗi ngữ pháp',
    promptVi: `Chọn câu sử dụng từ "${v1.word}" ĐÚNG ngữ pháp nhất:`,
    promptEn: `❌ "In my opinion, I think people is needing ${v1.word}."`,
    options: [
      `In my opinion, people truly need ${v1.word} in modern life.`,
      `In my opinion, I think people is needing ${v1.word}.`,
      `People is need ${v1.word} very much good.`,
      `I am agree that people needs ${v1.word}.`,
    ],
    correctAnswer: `In my opinion, people truly need ${v1.word} in modern life.`,
    explanationVi: 'Tránh lặp "In my opinion, I think", và "people" là danh từ số nhiều nên đi với "need".',
  };

  // ---- Extended practice set (questions 5–8) for deeper retrieval practice ----
  const q5: LessonQuestion = {
    id: `${topic.id}-q5`,
    type: 'mcq',
    badge: 'Từ vựng nâng cao',
    promptVi: `Từ "${v2.word}" trong chủ đề này có nghĩa là gì?`,
    promptEn: `Build your answer with "${v2.word}" to sound more natural.`,
    ipaHighlight: { word: v2.word, ipa: v2.ipa },
    options: [v2.meaningVi, 'Một loại hình giải trí truyền thống', 'Cách tính điểm thi đại học', 'Thiết bị điện tử gia dụng'],
    correctAnswer: v2.meaningVi,
    explanationVi: `"${v2.word}" (${v2.ipa}) = "${v2.meaningVi}". Hãy thử đặt một câu của riêng bạn với từ này!`,
  };

  const sentence2 = sentenceOf(topic, 1);
  const q6: LessonQuestion = {
    id: `${topic.id}-q6`,
    type: 'word_bank',
    badge: 'Ghép câu nâng cao',
    promptVi: 'Sắp xếp các từ sau thành câu hoàn chỉnh:',
    wordBank: sentence2.split(/\s+/),
    correctAnswer: sentence2,
    explanationVi: `Câu mẫu: "${sentence2}". Chú ý trật tự trạng ngữ và cách dùng dấu câu.`,
  };

  const listening2 = sentenceOf(topic, 2);
  const q7: LessonQuestion = {
    id: `${topic.id}-q7`,
    type: 'listening',
    badge: 'Nghe câu phản biện',
    promptVi: 'Nhấn nút loa và chọn câu bạn vừa nghe được:',
    audioText: listening2,
    options: [
      listening2,
      'I completely disagree because technology makes people lazy.',
      'Money is the most important factor in education.',
      'Nobody can learn a language without living abroad.',
    ],
    correctAnswer: listening2,
    explanationVi: 'Lắng nghe kỹ trọng âm câu và các từ nối (linking sounds) để nhận diện câu đúng nhanh hơn.',
  };

  const q8: LessonQuestion = {
    id: `${topic.id}-q8`,
    type: 'speaking',
    badge: 'Thử thách Luyện nói',
    promptVi: 'Nói quan điểm của bạn bằng tiếng Anh (nhấn Micro màu vàng hoặc gõ câu trả lời):',
    promptEn: topic.openingQuestionBuddy,
    correctAnswer: topic.sampleHints[0] || 'I firmly believe this topic deserves careful discussion.',
    explanationVi: 'Xuất sắc! Bạn đã hoàn thành phần nói phản xạ cho chủ đề này.',
  };

  // Special hand-written set for the education topic (still extended to 8 questions).
  if (topic.id === 'ai-in-classrooms') {
    return [
      {
        id: 'q1-mcq',
        type: 'mcq',
        badge: 'Từ vựng trọng tâm',
        promptVi: `Nghĩa chính xác của từ "${v0.word}" trong chủ đề giáo dục là gì?`,
        promptEn: `AI tutors provide ${v0.word} learning paths for every student.`,
        ipaHighlight: { word: v0.word, ipa: v0.ipa },
        options: ['Cá nhân hóa theo từng học sinh', 'Đồng bộ hóa giống nhau hoàn toàn', 'Thay thế hoàn toàn trường học', 'Bài tập viết tay truyền thống'],
        correctAnswer: 'Cá nhân hóa theo từng học sinh',
        explanationVi: `"Personalized" (${v0.ipa}) nghĩa là cá nhân hóa — rất hay dùng trong IELTS & tranh biện về EdTech.`,
      },
      {
        id: 'q2-wordbank',
        type: 'word_bank',
        badge: 'Ghép câu phản biện',
        promptVi: 'Sắp xếp các từ sau thành câu lập luận chuẩn tiếng Anh:',
        wordBank: ['AI', 'tutors', 'give', 'immediate', 'feedback', 'to', 'students'],
        correctAnswer: 'AI tutors give immediate feedback to students',
        explanationVi: 'Cấu trúc gọn, tự nhiên: "give immediate feedback to students" (đưa phản hồi tức thì cho học sinh).',
      },
      {
        id: 'q3-listening',
        type: 'listening',
        badge: 'Luyện nghe & hiểu',
        promptVi: 'Nhấn nút loa để nghe câu tiếng Anh và chọn ý nghĩa đúng nhất:',
        audioText: 'Over-reliance on artificial intelligence might reduce independent thinking.',
        options: [
          'Phụ thuộc quá mức vào AI có thể làm giảm tư duy độc lập.',
          'AI giúp học sinh không cần suy nghĩ độc lập nữa.',
          'Học sinh nên dùng AI để làm mọi bài kiểm tra trên lớp.',
          'Tư duy độc lập không còn quan trọng trong thời đại số.',
        ],
        correctAnswer: 'Phụ thuộc quá mức vào AI có thể làm giảm tư duy độc lập.',
        explanationVi: '"Over-reliance" = sự phụ thuộc quá mức; "independent thinking" = tư duy độc lập.',
      },
      {
        id: 'q4-grammar',
        type: 'grammar_fix',
        badge: 'Sửa lỗi ngữ pháp',
        promptVi: 'Chọn cách viết ĐÚNG ngữ pháp cho câu tranh biện sau:',
        promptEn: '❌ "I am agree that technology help students learn more better."',
        options: [
          'I strongly agree that technology helps students learn much better.',
          'I am agree that technology helps students learn better.',
          'I agree that technology help students learn more better.',
          'I strongly agree technology helping students learn more better.',
        ],
        correctAnswer: 'I strongly agree that technology helps students learn much better.',
        explanationVi: 'Không dùng "I am agree" (bỏ "am"); chủ ngữ số ít "technology" chia "helps"; không dùng so sánh kép "more better".',
      },
      q5,
      q6,
      {
        ...q7,
        id: 'q7-listening',
        promptVi: 'Nhấn nút loa và chọn câu bạn vừa nghe được:',
      },
      {
        ...q8,
        id: 'q8-speaking',
        promptVi: 'Nhấn Micro để nói câu trả lời của bạn bằng tiếng Anh (hoặc đọc câu gợi ý):',
      },
    ];
  }

  return [q1, q2, q3, q4, q5, q6, q7, q8];
}
