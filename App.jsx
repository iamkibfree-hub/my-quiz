import React, { useState, useEffect, useRef, useMemo } from 'react';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInAnonymously,
  signInWithCustomToken,
  onAuthStateChanged,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  updateDoc,
  onSnapshot,
  collection,
  addDoc,
} from 'firebase/firestore';
import {
  Shield,
  Users,
  Play,
  Plus,
  Trash2,
  Edit3,
  CheckCircle2,
  XCircle,
  Clock,
  Image as ImageIcon,
  Video,
  FileText,
  Trophy,
  ArrowRight,
  RotateCcw,
  Download,
  Upload,
  LogOut,
  Monitor,
  Smartphone,
  AlertCircle,
  Copy,
  Check,
  BarChart3,
  ChevronRight,
  Sparkles,
  Award,
  Save,
  QrCode,
  Maximize2,
  X,
  Link2,
} from 'lucide-react';

// ==========================================
// Firebase 初始化（已填入你的專案設定）
// ==========================================
const firebaseConfig = {
  apiKey: "AIzaSyBt278IDlD39NW4mZ1jH7KPhTB4rU1gm2s",
  authDomain: "fire-safety-quiz-981fd.firebaseapp.com",
  projectId: "fire-safety-quiz-981fd",
  storageBucket: "fire-safety-quiz-981fd.firebasestorage.app",
  messagingSenderId: "28444568509",
  appId: "1:28444568509:web:ba4bf73876f3e25128c0d4",
  measurementId: "G-S44DGD4FT8"
};
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = typeof __app_id !== 'undefined' ? __app_id : 'fire-safety-quiz';

// 專業訓練沉穩四色配置
const OPTION_STYLES = [
  {
    key: 'A',
    bg: 'bg-[#b91c1c] hover:bg-[#991b1b]',
    bar: 'bg-[#b91c1c]',
    border: 'border-[#dc2626]',
    light: 'bg-red-50 text-red-900 border-red-200',
    label: 'A',
    shape: 'triangle',
  },
  {
    key: 'B',
    bg: 'bg-[#1d4ed8] hover:bg-[#1e40af]',
    bar: 'bg-[#1d4ed8]',
    border: 'border-[#2563eb]',
    light: 'bg-blue-50 text-blue-900 border-blue-200',
    label: 'B',
    shape: 'diamond',
  },
  {
    key: 'C',
    bg: 'bg-[#b45309] hover:bg-[#92400e]',
    bar: 'bg-[#b45309]',
    border: 'border-[#d97706]',
    light: 'bg-amber-50 text-amber-900 border-amber-200',
    label: 'C',
    shape: 'circle',
  },
  {
    key: 'D',
    bg: 'bg-[#047857] hover:bg-[#065f46]',
    bar: 'bg-[#047857]',
    border: 'border-[#059669]',
    light: 'bg-emerald-50 text-emerald-900 border-emerald-200',
    label: 'D',
    shape: 'square',
  },
];

// 幾何符號元件
const ShapeIcon = ({ shape, className = 'w-5 h-5' }) => {
  switch (shape) {
    case 'triangle':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
          <path d="M12 4L3 20h18L12 4z" />
        </svg>
      );
    case 'diamond':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
          <path d="M12 2L22 12L12 22L2 12Z" />
        </svg>
      );
    case 'circle':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
          <circle cx="12" cy="12" r="9" />
        </svg>
      );
    case 'square':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
          <rect x="4" y="4" width="16" height="16" rx="2" />
        </svg>
      );
    default:
      return null;
  }
};

// ==========================================
// 預設 10 條消防執法實務訓練範本題目
// ==========================================
const DEFAULT_QUESTIONS = [
  {
    id: 'q1',
    text: '在巡查公共走廊時發現大量紙箱堆放，執法人員現場取證的首要關鍵步驟是什麼？',
    options: [
      '即時量度剩餘逃生通道淨闊度及拍攝多角度相片',
      '立即自行將紙箱搬往垃圾房處理',
      '先通知傳媒到場記錄違規情況',
      '等待住戶主動承認責任後才拍照',
    ],
    correctIndex: 0,
    timeLimit: 20,
    mediaType: 'none',
    mediaUrl: '',
    explanation: '客觀量度剩餘通道闊度並留存清晰多角度照片，是日後發出通知書或票控的核心證據鏈。',
  },
  {
    id: 'q2',
    text: '根據防火安全實務原則，後樓梯轉角平台及梯級堆積雜物最主要的即時危險為何？',
    options: [
      '影響大廈外觀及物業估值',
      '阻礙緊急疏散並增加人員踩踏跌倒風險',
      '導致樓梯間採光不足',
      '容易引起清潔人員抱怨',
    ],
    correctIndex: 1,
    timeLimit: 20,
    mediaType: 'none',
    mediaUrl: '',
    explanation: '逃生樓梯必須時刻保持暢通，任何梯級或平台雜物均會在濃煙環境下造成致命阻礙。',
  },
  {
    id: 'q3',
    text: '防護門廊（Protected Lobby）內堆放商業布草及層架並頂住防煙門，會造成什麼後果？',
    options: [
      '只要門鎖無上鎖即屬合規',
      '僅屬輕微環境衛生問題',
      '破壞防煙門自動關閉及阻隔濃煙功能，並堵死逃生出口',
      '只須貼上警告字條，無須要求即時清除',
    ],
    correctIndex: 2,
    timeLimit: 25,
    mediaType: 'none',
    mediaUrl: '',
    explanation: '防護門廊是防火阻煙的關鍵緩衝區，雜物堵塞門扇開啟路徑會直接危及逃生安全。',
  },
  {
    id: 'q4',
    text: '面對情緒激動且正在用手機錄影的受查方，執法人員應採取哪種應對方式？',
    options: [
      '強行要求對方刪除影片否則拒絕溝通',
      '提高聲量與對方爭辯以維持威嚴',
      '保持冷靜專業、語氣平穩，清楚說明巡查目的及法理依據',
      '立即轉身離開並中止所有執法紀錄',
    ],
    correctIndex: 2,
    timeLimit: 20,
    mediaType: 'none',
    mediaUrl: '',
    explanation: '保持專業克制及清晰陳述法理依據，既能降溫衝突，也能確保執法行為經得起覆檢。',
  },
  {
    id: 'q5',
    text: '升降機大堂通往逃生出口的通道被大型圓桌板阻擋，剩餘闊度僅約 0.45m，應如何界定風險？',
    options: [
      '屬於可接受的臨時擺放範圍',
      '嚴重阻塞逃生途徑，構成即時火警危險',
      '只須在桌板上貼上「小心碰撞」告示',
      '待大型宴會結束後一星期再覆查',
    ],
    correctIndex: 1,
    timeLimit: 20,
    mediaType: 'none',
    mediaUrl: '',
    explanation: '剩餘淨闊度遠低於法定標準，在人群疏散時極易造成嚴重擠塞。',
  },
  {
    id: 'q6',
    text: '在拍攝違規雜物阻塞證據時，以下哪項補拍角度最能補強執法紀錄的完整性？',
    options: [
      '只拍攝一張超近距離的紙箱標籤特寫',
      '加上環境全景、尺規讀數對照、出口指示牌及防煙門狀態',
      '只拍攝現場管理處職員的正面樣貌',
      '使用濾鏡美化相片亮度與對比度',
    ],
    correctIndex: 1,
    timeLimit: 25,
    mediaType: 'none',
    mediaUrl: '',
    explanation: '完整的證據鏈應涵蓋遠景定位、中景阻礙狀態、量尺讀數及相關消防設施受阻情況。',
  },
  {
    id: 'q7',
    text: '若物業管理公司推卸責任稱「雜物是某商戶擺放，與我們無關」，執法人員應如何處理？',
    options: [
      '直接相信其說法並終止針對公用地方的調查',
      '在無證據下即時對隨機住戶發出通知書',
      '客觀記錄公用地方管理權責，核實涉事單位及負責人資料以作跟進',
      '要求商戶與管理處自行投票決定誰負責',
    ],
    correctIndex: 2,
    timeLimit: 25,
    mediaType: 'none',
    mediaUrl: '',
    explanation: '執法人員須依據客觀事實核實業權、管理責任及實際佔用／擺放人資料，避免口頭推卸。',
  },
  {
    id: 'q8',
    text: '以下哪項紀錄內容，在日後面對投訴覆檢或法律程序時最為關鍵？',
    options: [
      '執法人員對當事人態度是否友善的主觀感受',
      '準確日期、時間、樓層位置、阻塞尺寸、在場人士及跟進時限',
      '當日的天氣狀況與交通情況',
      '同事之間的私下聊天截圖',
    ],
    correctIndex: 1,
    timeLimit: 20,
    mediaType: 'none',
    mediaUrl: '',
    explanation: '精確、客觀且可追溯的時間、地點、尺寸與人員紀錄，是程序公義的基石。',
  },
  {
    id: 'q9',
    text: '當發現投訴個案同時涉及跨部門職權（如結構改動或公共街道阻塞），較妥善的做法是？',
    options: [
      '向投訴人承諾所有問題均可由自己部門即時解決',
      '直接回覆投訴人「唔關我哋事」並結案',
      '先處理本部門法定權限內的即時風險，並按程序轉介相關部門及作書面記錄',
      '將檔案暫存抽屜等待對方再次投訴',
    ],
    correctIndex: 2,
    timeLimit: 25,
    mediaType: 'none',
    mediaUrl: '',
    explanation: '釐清法定權限邊界、不作越權承諾，同時落實跨部門轉介與紀錄留痕。',
  },
  {
    id: 'q10',
    text: '完成現場執法口頭說明與收尾時，哪一個動作能有效減少後續誤會與投訴？',
    options: [
      '迅速離開現場不作任何總結',
      '清楚重申違規事項、須改善內容、跟進時限及下一步聯絡方式',
      '私下留給對方個人手提電話號碼作非正式協調',
      '答應對方若肯配合即保證日後不再巡查',
    ],
    correctIndex: 1,
    timeLimit: 20,
    mediaType: 'none',
    mediaUrl: '',
    explanation: '清晰的收尾確認能讓受查方明確理解合規要求與時限，降低執法爭議。',
  },
];

// 工具函式：解析 YouTube 連結轉為嵌入網址
const getYouTubeEmbedUrl = (url) => {
  if (!url) return null;
  try {
    const regExp =
      /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    if (match && match[2].length === 11) {
      return `https://www.youtube.com/embed/${match[2]}?autoplay=0&rel=0`;
    }
    return null;
  } catch {
    return null;
  }
};

// 工具函式：產生 6 位數房間 PIN
const generatePin = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// 媒體預覽元件
const MediaViewer = ({ mediaType, mediaUrl, className = 'max-h-72' }) => {
  if (!mediaType || mediaType === 'none' || !mediaUrl) return null;

  if (mediaType === 'image') {
    return (
      <div className="w-full flex justify-center items-center bg-slate-900/5 rounded-xl overflow-hidden border border-slate-200 p-2">
        <img
          src={mediaUrl}
          alt="題目媒體圖片"
          className={`${className} w-auto max-w-full object-contain rounded-lg shadow-sm`}
        />
      </div>
    );
  }

  if (mediaType === 'video') {
    const ytEmbed = getYouTubeEmbedUrl(mediaUrl);
    if (ytEmbed) {
      return (
        <div className="w-full aspect-video max-h-80 rounded-xl overflow-hidden border border-slate-200 bg-black shadow-sm">
          <iframe
            src={ytEmbed}
            title="題目影片"
            className="w-full h-full"
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      );
    }
    return (
      <div className="w-full flex justify-center bg-black rounded-xl overflow-hidden border border-slate-200 shadow-sm">
        <video
          src={mediaUrl}
          controls
          className={`${className} w-full object-contain`}
        />
      </div>
    );
  }

  return null;
};

// ==========================================
// 主應用程式元件
// ==========================================
export default function App() {
  // 認證與使用者狀態
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);

  // 全域導航視圖：'home' | 'editor' | 'host' | 'player'
  const [view, setView] = useState('home');

  // 提示訊息（取代 alert）
  const [toast, setToast] = useState(null);
  const showToast = (message, type = 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3200);
  };

  // 題庫狀態（預設 10 題範本，可儲存至 Firestore）
  const [questions, setQuestions] = useState(DEFAULT_QUESTIONS);
  const [activeEditIndex, setActiveEditIndex] = useState(0);
  const [isSavingBank, setIsSavingBank] = useState(false);

  // 房間與連線狀態
  const [roomPin, setRoomPin] = useState('');
  const [roomData, setRoomData] = useState(null);
  const [players, setPlayers] = useState([]);
  const [currentAnswers, setCurrentAnswers] = useState([]);

  // 學員輸入狀態
  const [joinPinInput, setJoinPinInput] = useState('');
  const [nicknameInput, setNicknameInput] = useState('');
  const [playerDocId, setPlayerDocId] = useState(null);
  const [playerSelectedIndex, setPlayerSelectedIndex] = useState(null);
  const [playerAnsweredAt, setPlayerAnsweredAt] = useState(null);

  // 主持人輔助狀態
  const [timeLeft, setTimeLeft] = useState(0);
  const [copiedPin, setCopiedPin] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [showQrModal, setShowQrModal] = useState(false);
  const [customBaseUrl, setCustomBaseUrl] = useState('');
  const [showUrlConfig, setShowUrlConfig] = useState(false);
  const [isJoinedViaQr, setIsJoinedViaQr] = useState(false);
  const nicknameRef = useRef(null);
  const fileInputRef = useRef(null);
  const jsonImportRef = useRef(null);

  // 自動偵測網址參數 ?pin=XXXXXX（同時支援 query 與 hash）
  useEffect(() => {
    try {
      const searchParams = new URLSearchParams(window.location.search);
      let urlPin = searchParams.get('pin');

      if (!urlPin && window.location.hash.includes('pin=')) {
        const hashQuery = window.location.hash.split('?')[1] || '';
        const hashParams = new URLSearchParams(hashQuery);
        urlPin = hashParams.get('pin');
      }

      if (urlPin && /^\d{6}$/.test(urlPin)) {
        setJoinPinInput(urlPin);
        setIsJoinedViaQr(true);
        setTimeout(() => nicknameRef.current?.focus(), 300);
      }
    } catch (err) {
      console.error('解析網址參數失敗:', err);
    }
  }, []);

  // 產生供 QR Code 與分享連結使用的加入網址（支援自訂部署網址並防止重複拼接）
  const joinUrl = useMemo(() => {
    if (!roomPin || typeof window === 'undefined') return '';
    try {
      const rawBase = customBaseUrl.trim();
      const targetUrl = rawBase
        ? new URL(rawBase)
        : new URL(window.location.href);
      targetUrl.searchParams.set('pin', roomPin);
      return targetUrl.toString();
    } catch {
      const cleanBase = customBaseUrl.trim();
      if (!cleanBase) return '';
      const separator = cleanBase.includes('?') ? '&' : '?';
      return `${cleanBase}${separator}pin=${roomPin}`;
    }
  }, [roomPin, customBaseUrl]);

  // 偵測是否處於預覽沙盒網域（外部手機無法直接掃描開啟）
  const isSandboxPreview = useMemo(() => {
    if (typeof window === 'undefined' || customBaseUrl.trim()) return false;
    return window.location.hostname.includes('scf.usercontent.goog');
  }, [customBaseUrl]);

  const qrImageUrl = useMemo(() => {
    if (!joinUrl) return '';
    return `https://api.qrserver.com/v1/create-qr-code/?size=320x320&margin=8&data=${encodeURIComponent(
      joinUrl
    )}`;
  }, [joinUrl]);

  // 1. 初始化 Firebase 認證（RULE 3）
  useEffect(() => {
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.error('認證失敗:', err);
        showToast('系統連線驗證失敗，請重新整理頁面', 'error');
      } finally {
        setAuthReady(true);
      }
    };
    initAuth();

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  // 2. 讀取使用者的自訂題庫（若有）
  useEffect(() => {
    if (!user) return;
    const bankDocRef = doc(
      db,
      'artifacts',
      appId,
      'users',
      user.uid,
      'quiz_banks',
      'default_bank'
    );
    const unsub = onSnapshot(
      bankDocRef,
      (snap) => {
        if (snap.exists() && Array.isArray(snap.data()?.questions)) {
          setQuestions(snap.data().questions);
        }
      },
      (err) => {
        console.error('讀取題庫錯誤:', err);
      }
    );
    return () => unsub();
  }, [user]);

  // 3. 監聽房間即時狀態（當主持人或學員已進入房間）
  useEffect(() => {
    if (!user || !roomPin) return;

    const roomRef = doc(db, 'artifacts', appId, 'public', 'data', 'rooms', roomPin);
    const unsubRoom = onSnapshot(
      roomRef,
      (snap) => {
        if (snap.exists()) {
          setRoomData(snap.data());
        } else {
          setRoomData(null);
        }
      },
      (err) => console.error('監聽房間失敗:', err)
    );

    const playersCol = collection(
      db,
      'artifacts',
      appId,
      'public',
      'data',
      'rooms',
      roomPin,
      'players'
    );
    const unsubPlayers = onSnapshot(
      playersCol,
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        list.sort((a, b) => (b.score || 0) - (a.score || 0));
        setPlayers(list);
      },
      (err) => console.error('監聽學員失敗:', err)
    );

    return () => {
      unsubRoom();
      unsubPlayers();
    };
  }, [user, roomPin]);

  // 4. 監聽當前題目的所有作答紀錄
  useEffect(() => {
    if (!user || !roomPin || !roomData) return;
    const qIndex = roomData.currentQuestionIndex;
    if (qIndex === undefined || qIndex < 0) return;

    const ansCol = collection(
      db,
      'artifacts',
      appId,
      'public',
      'data',
      'rooms',
      roomPin,
      'answers'
    );
    const unsubAns = onSnapshot(
      ansCol,
      (snap) => {
        const all = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        const filtered = all.filter((a) => a.questionIndex === qIndex);
        setCurrentAnswers(filtered);
      },
      (err) => console.error('監聽作答失敗:', err)
    );
    return () => unsubAns();
  }, [user, roomPin, roomData?.currentQuestionIndex]);

  // 5. 當題目切換時重設學員作答狀態
  useEffect(() => {
    if (!roomData) return;
    setPlayerSelectedIndex(null);
    setPlayerAnsweredAt(null);
  }, [roomData?.currentQuestionIndex, roomData?.status]);

  // 6. 同步倒數計時器（依據 questionStartedAt 計算）
  useEffect(() => {
    if (!roomData || roomData.status !== 'question') {
      setTimeLeft(0);
      return;
    }
    const currentQ = roomData.questions?.[roomData.currentQuestionIndex];
    const limit = currentQ?.timeLimit || 20;
    const startedAt = roomData.questionStartedAt || Date.now();

    const updateTimer = () => {
      const elapsed = Math.floor((Date.now() - startedAt) / 1000);
      const remaining = Math.max(0, limit - elapsed);
      setTimeLeft(remaining);
    };

    updateTimer();
    const interval = setInterval(updateTimer, 250);
    return () => clearInterval(interval);
  }, [roomData?.status, roomData?.questionStartedAt, roomData?.currentQuestionIndex]);

  // 當前題目物件
  const currentQuestion = useMemo(() => {
    if (!roomData || !Array.isArray(roomData.questions)) return null;
    return roomData.questions[roomData.currentQuestionIndex] || null;
  }, [roomData]);

  // ==========================================
  // 題庫編輯功能
  // ==========================================
  const handleSaveBankToCloud = async () => {
    if (!user) return;
    setIsSavingBank(true);
    try {
      const bankDocRef = doc(
        db,
        'artifacts',
        appId,
        'users',
        user.uid,
        'quiz_banks',
        'default_bank'
      );
      await setDoc(bankDocRef, {
        questions,
        updatedAt: Date.now(),
      });
      showToast('題庫已成功儲存至雲端！', 'success');
    } catch (err) {
      console.error(err);
      showToast('儲存題庫失敗，請稍後再試', 'error');
    } finally {
      setIsSavingBank(false);
    }
  };

  const handleUpdateQuestionField = (index, field, value) => {
    setQuestions((prev) =>
      prev.map((q, i) => (i === index ? { ...q, [field]: value } : q))
    );
  };

  const handleUpdateOption = (qIndex, optIndex, value) => {
    setQuestions((prev) =>
      prev.map((q, i) => {
        if (i !== qIndex) return q;
        const newOpts = [...q.options];
        newOpts[optIndex] = value;
        return { ...q, options: newOpts };
      })
    );
  };

  const handleAddQuestion = () => {
    const newQ = {
      id: `q_${Date.now()}`,
      text: '新訓練題目（請輸入內容）',
      options: ['選項 A', '選項 B', '選項 C', '選項 D'],
      correctIndex: 0,
      timeLimit: 20,
      mediaType: 'none',
      mediaUrl: '',
      explanation: '請在此輸入正確答案解析。',
    };
    setQuestions((prev) => [...prev, newQ]);
    setActiveEditIndex(questions.length);
  };

  const handleDeleteQuestion = (index) => {
    if (questions.length <= 1) {
      showToast('題庫至少需要保留 1 條題目', 'error');
      return;
    }
    setQuestions((prev) => prev.filter((_, i) => i !== index));
    setActiveEditIndex((prev) => Math.max(0, Math.min(prev, questions.length - 2)));
  };

  const handleImageUpload = (e, qIndex) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 600 * 1024) {
      showToast('建議圖片小於 600KB，以確保即時同步流暢', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      handleUpdateQuestionField(qIndex, 'mediaType', 'image');
      handleUpdateQuestionField(qIndex, 'mediaUrl', event.target.result);
      showToast('圖片已成功載入', 'success');
    };
    reader.readAsDataURL(file);
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(questions, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `training-quiz-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('已匯出 JSON 題庫檔', 'success');
  };

  const handleImportJson = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target.result);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setQuestions(parsed);
          setActiveEditIndex(0);
          showToast(`已成功匯入 ${parsed.length} 條題目`, 'success');
        } else {
          showToast('JSON 格式不正確', 'error');
        }
      } catch {
        showToast('無法解析 JSON 檔案', 'error');
      }
    };
    reader.readAsText(file);
  };

  // ==========================================
  // 主持人房間控制功能
  // ==========================================
  const handleCreateRoom = async () => {
    if (!user) return;
    const pin = generatePin();
    try {
      const roomRef = doc(db, 'artifacts', appId, 'public', 'data', 'rooms', pin);
      await setDoc(roomRef, {
        pin,
        hostId: user.uid,
        status: 'lobby', // lobby | question | reveal | leaderboard | finished
        currentQuestionIndex: 0,
        questionStartedAt: null,
        questions,
        createdAt: Date.now(),
      });
      setRoomPin(pin);
      setView('host');
      showToast(`房間 ${pin} 已建立！`, 'success');
    } catch (err) {
      console.error('建立房間失敗:', err);
      showToast('建立房間失敗，請檢查連線', 'error');
    }
  };

  const handleStartQuestion = async (index = 0) => {
    if (!roomPin) return;
    try {
      const roomRef = doc(db, 'artifacts', appId, 'public', 'data', 'rooms', roomPin);
      await updateDoc(roomRef, {
        status: 'question',
        currentQuestionIndex: index,
        questionStartedAt: Date.now(),
      });
    } catch (err) {
      console.error(err);
      showToast('切換題目失敗', 'error');
    }
  };

  const handleRevealAnswer = async () => {
    if (!roomPin || !roomData || !currentQuestion) return;
    try {
      // 結算本題得分並更新各學員總分
      const limit = currentQuestion.timeLimit || 20;
      const startedAt = roomData.questionStartedAt || Date.now();
      const correctIdx = currentQuestion.correctIndex;

      for (const ans of currentAnswers) {
        if (ans.selectedIndex === correctIdx && !ans.scored) {
          const elapsedSec = Math.min(limit, Math.max(0, ((ans.answeredAt || startedAt) - startedAt) / 1000));
          const remainingRatio = (limit - elapsedSec) / limit;
          const points = Math.round(500 + 500 * remainingRatio);

          const pRef = doc(
            db,
            'artifacts',
            appId,
            'public',
            'data',
            'rooms',
            roomPin,
            'players',
            ans.playerDocId
          );
          const pData = players.find((p) => p.id === ans.playerDocId);
          const newScore = (pData?.score || 0) + points;
          const newCorrectCount = (pData?.correctCount || 0) + 1;

          await updateDoc(pRef, {
            score: newScore,
            correctCount: newCorrectCount,
            lastEarned: points,
            lastCorrect: true,
          });
        } else if (ans.selectedIndex !== correctIdx) {
          const pRef = doc(
            db,
            'artifacts',
            appId,
            'public',
            'data',
            'rooms',
            roomPin,
            'players',
            ans.playerDocId
          );
          await updateDoc(pRef, {
            lastEarned: 0,
            lastCorrect: false,
          });
        }
      }

      const roomRef = doc(db, 'artifacts', appId, 'public', 'data', 'rooms', roomPin);
      await updateDoc(roomRef, {
        status: 'reveal',
      });
    } catch (err) {
      console.error(err);
      showToast('結算分數失敗', 'error');
    }
  };

  const handleShowLeaderboard = async () => {
    if (!roomPin) return;
    const roomRef = doc(db, 'artifacts', appId, 'public', 'data', 'rooms', roomPin);
    await updateDoc(roomRef, { status: 'leaderboard' });
  };

  const handleNextOrFinish = async () => {
    if (!roomPin || !roomData) return;
    const nextIdx = roomData.currentQuestionIndex + 1;
    if (nextIdx < roomData.questions.length) {
      await handleStartQuestion(nextIdx);
    } else {
      const roomRef = doc(db, 'artifacts', appId, 'public', 'data', 'rooms', roomPin);
      await updateDoc(roomRef, { status: 'finished' });
    }
  };

  const handleCopyPin = () => {
    navigator.clipboard?.writeText(roomPin);
    setCopiedPin(true);
    showToast('已複製房間 PIN 碼', 'success');
    setTimeout(() => setCopiedPin(false), 2000);
  };

  const handleCopyJoinLink = () => {
    if (!joinUrl) return;
    navigator.clipboard?.writeText(joinUrl);
    setCopiedLink(true);
    showToast('已複製加入連結，可貼到 WhatsApp / Teams 群組', 'success');
    setTimeout(() => setCopiedLink(false), 2000);
  };

  // ==========================================
  // 學員加入與作答功能
  // ==========================================
  const handleJoinRoom = async (e) => {
    e.preventDefault();
    const pin = joinPinInput.trim();
    const nick = nicknameInput.trim();

    if (!pin || pin.length !== 6) {
      showToast('請輸入正確的 6 位數房間代碼', 'error');
      return;
    }
    if (!nick) {
      showToast('請輸入你的學員暱稱或編號', 'error');
      return;
    }

    try {
      const roomRef = doc(db, 'artifacts', appId, 'public', 'data', 'rooms', pin);
      const snap = await getDoc(roomRef);
      if (!snap.exists()) {
        showToast('找不到此房間代碼，請確認 PIN 碼是否正確', 'error');
        return;
      }

      const playersCol = collection(
        db,
        'artifacts',
        appId,
        'public',
        'data',
        'rooms',
        pin,
        'players'
      );
      const playerRef = await addDoc(playersCol, {
        nickname: nick,
        score: 0,
        correctCount: 0,
        lastEarned: 0,
        lastCorrect: false,
        joinedAt: Date.now(),
      });

      setRoomPin(pin);
      setPlayerDocId(playerRef.id);
      setView('player');
      showToast(`歡迎 ${nick} 加入房間 ${pin}！`, 'success');
    } catch (err) {
      console.error('加入房間失敗:', err);
      showToast('加入房間失敗，請檢查網路連線', 'error');
    }
  };

  const handleSubmitAnswer = async (optIndex) => {
    if (
      !roomPin ||
      !roomData ||
      roomData.status !== 'question' ||
      playerSelectedIndex !== null ||
      !playerDocId
    ) {
      return;
    }

    const now = Date.now();
    setPlayerSelectedIndex(optIndex);
    setPlayerAnsweredAt(now);

    try {
      const ansCol = collection(
        db,
        'artifacts',
        appId,
        'public',
        'data',
        'rooms',
        roomPin,
        'answers'
      );
      await addDoc(ansCol, {
        playerDocId,
        questionIndex: roomData.currentQuestionIndex,
        selectedIndex: optIndex,
        answeredAt: now,
        scored: false,
      });
    } catch (err) {
      console.error('送出答案失敗:', err);
      showToast('送出答案失敗，請確認網路連線', 'error');
    }
  };

  const handleLeaveRoom = () => {
    setRoomPin('');
    setRoomData(null);
    setPlayers([]);
    setCurrentAnswers([]);
    setPlayerDocId(null);
    setPlayerSelectedIndex(null);
    setView('home');
  };

  // ==========================================
  // 渲染共用元件
  // ==========================================
  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#0f172a] text-white flex flex-col items-center justify-center p-6">
        <Shield className="w-12 h-12 text-blue-400 animate-pulse mb-4" />
        <p className="text-lg font-medium tracking-wide">正在初始化訓練系統...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 font-sans flex flex-col">
      {/* 全域 Toast 提示 */}
      {toast && (
        <div className="fixed top-4 right-4 z-50 animate-bounce">
          <div
            className={`px-4 py-3 rounded-xl shadow-lg border text-sm font-medium flex items-center gap-2 ${
              toast.type === 'success'
                ? 'bg-emerald-900 text-emerald-50 border-emerald-700'
                : toast.type === 'error'
                ? 'bg-red-900 text-red-50 border-red-700'
                : 'bg-slate-900 text-white border-slate-700'
            }`}
          >
            {toast.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            ) : toast.type === 'error' ? (
              <AlertCircle className="w-4 h-4 text-red-400" />
            ) : (
              <Shield className="w-4 h-4 text-blue-400" />
            )}
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      {/* 頂部專業導覽列 */}
      <header className="bg-[#0f172a] text-white shadow-md border-b border-slate-800 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <button
            onClick={() => (roomPin ? null : setView('home'))}
            className="flex items-center gap-3 text-left"
          >
            <div className="w-9 h-9 rounded-lg bg-blue-600/20 border border-blue-500/40 flex items-center justify-center">
              <Shield className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-bold tracking-wide leading-tight">
                專業訓練互動答題系統
              </h1>
              <p className="text-[11px] text-slate-400 tracking-wider uppercase hidden sm:block">
                Interactive Tactical Assessment Platform
              </p>
            </div>
          </button>

          <div className="flex items-center gap-2 sm:gap-3">
            {roomPin && (
              <div className="hidden md:flex items-center gap-2 bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-700">
                <span className="text-xs text-slate-400">房間 PIN：</span>
                <span className="font-mono font-bold text-amber-400 tracking-widest">
                  {roomPin}
                </span>
              </div>
            )}
            {view !== 'home' && (
              <button
                onClick={handleLeaveRoom}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium border border-slate-700 transition"
              >
                <LogOut className="w-4 h-4" />
                <span>返回首頁</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* 主要內容區 */}
      <main className="flex-1 flex flex-col">
        {/* ==========================================
            視圖 1：首頁（Home）
            ========================================== */}
        {view === 'home' && (
          <div className="flex-1 flex items-center justify-center p-4 sm:p-8 bg-gradient-to-b from-[#0f172a] via-[#1e293b] to-slate-900">
            <div
              className={`w-full ${
                isJoinedViaQr
                  ? 'max-w-md'
                  : 'max-w-5xl grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8'
              }`}
            >
              {/* 左卡：主持人 / 導師（透過 QR Code 進入時隱藏） */}
              {!isJoinedViaQr && (
                <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-6 sm:p-8 flex flex-col justify-between">
                  <div>
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold mb-4">
                      <Monitor className="w-3.5 h-3.5 text-blue-700" />
                      主持人控制台（投影端）
                    </div>
                    <h2 className="text-2xl font-bold text-slate-900 mb-2">
                      發起即時連線訓練測驗
                    </h2>
                    <p className="text-slate-600 text-sm leading-relaxed mb-6">
                      建立專屬訓練房間並產生 6 位數 PIN 碼，讓現場學員用手機即時加入作答。支援圖片、YouTube／MP4 影片嵌入與即時排行榜。
                    </p>
                    <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 mb-6">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-slate-600 font-medium">目前題庫數量</span>
                        <span className="font-bold text-slate-900">{questions.length} 題</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <button
                      onClick={handleCreateRoom}
                      className="w-full py-3.5 px-5 rounded-xl bg-[#0f172a] hover:bg-slate-800 text-white font-semibold flex items-center justify-center gap-2 shadow-md transition cursor-pointer"
                    >
                      <Play className="w-5 h-5 text-blue-400" />
                      <span>建立房間並開始（Host）</span>
                    </button>
                    <button
                      onClick={() => setView('editor')}
                      className="w-full py-3 px-5 rounded-xl bg-white hover:bg-slate-50 text-slate-800 border-2 border-slate-200 font-semibold flex items-center justify-center gap-2 transition cursor-pointer"
                    >
                      <Edit3 className="w-4 h-4 text-slate-600" />
                      <span>編輯 10 題範本與媒體（題庫管理）</span>
                    </button>
                  </div>
                </div>
              )}

              {/* 右卡：學員（手機端） */}
              <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-6 sm:p-8 flex flex-col justify-between">
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-blue-800 text-xs font-semibold mb-4">
                    <Smartphone className="w-3.5 h-3.5 text-blue-600" />
                    學員作答端（手機／平板）
                  </div>
                  <h2 className="text-2xl font-bold text-slate-900 mb-2">
                    加入訓練房間
                  </h2>
                  <p className="text-slate-600 text-sm leading-relaxed mb-6">
                    請輸入主螢幕上顯示的 6 位數房間代碼（PIN）及你的暱稱或編號，即可同步連線進入大廳等待開考。
                  </p>
                </div>

                <form onSubmit={handleJoinRoom} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      房間代碼（6 位數 PIN）
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      placeholder="例如：123456"
                      value={joinPinInput}
                      onChange={(e) => setJoinPinInput(e.target.value.replace(/\D/g, ''))}
                      className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-blue-600 focus:outline-none text-center text-2xl font-mono font-bold tracking-[0.25em] text-slate-900 bg-slate-50"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      學員暱稱 / 編號
                    </label>
                    <input
                      ref={nicknameRef}
                      type="text"
                      maxLength={20}
                      placeholder="例如：陳大文 / A隊-01"
                      value={nicknameInput}
                      onChange={(e) => setNicknameInput(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-blue-600 focus:outline-none text-base font-medium text-slate-900 bg-slate-50"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-3.5 px-5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-semibold flex items-center justify-center gap-2 shadow-md transition cursor-pointer"
                  >
                    <span>加入大廳</span>
                    <ArrowRight className="w-5 h-5" />
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* ==========================================
            視圖 2：題庫編輯器 / 範本管理
            ========================================== */}
        {view === 'editor' && (
          <div className="max-w-7xl w-full mx-auto p-4 sm:p-6 flex-1 flex flex-col gap-6">
            {/* 頂部工具列 */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-blue-700" />
                  題庫範本編輯器（共 {questions.length} 題）
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  可自由修改題目文字、選項、正確答案、時限，並加入現場圖片或影片。
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={handleExportJson}
                  className="px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs sm:text-sm font-medium flex items-center gap-1.5 border border-slate-200"
                >
                  <Download className="w-4 h-4" />
                  匯出 JSON
                </button>
                <button
                  onClick={() => jsonImportRef.current?.click()}
                  className="px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs sm:text-sm font-medium flex items-center gap-1.5 border border-slate-200"
                >
                  <Upload className="w-4 h-4" />
                  匯入 JSON
                </button>
                <input
                  type="file"
                  accept=".json"
                  ref={jsonImportRef}
                  onChange={handleImportJson}
                  className="hidden"
                />
                <button
                  onClick={handleSaveBankToCloud}
                  disabled={isSavingBank}
                  className="px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs sm:text-sm font-semibold flex items-center gap-1.5 shadow-sm disabled:opacity-60"
                >
                  <Save className="w-4 h-4" />
                  {isSavingBank ? '儲存中...' : '儲存至雲端'}
                </button>
                <button
                  onClick={handleCreateRoom}
                  className="px-4 py-2 rounded-lg bg-[#0f172a] hover:bg-slate-800 text-white text-xs sm:text-sm font-semibold flex items-center gap-1.5 shadow-sm"
                >
                  <Play className="w-4 h-4 text-blue-400" />
                  以此題庫開房
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1">
              {/* 左側：題目清單 */}
              <div className="lg:col-span-4 bg-white rounded-2xl shadow-sm border border-slate-200 p-4 flex flex-col max-h-[75vh]">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-bold text-slate-700">題目列表</span>
                  <button
                    onClick={handleAddQuestion}
                    className="px-2.5 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    新增題目
                  </button>
                </div>

                <div className="space-y-2 overflow-y-auto pr-1 flex-1">
                  {questions.map((q, idx) => (
                    <div
                      key={q.id || idx}
                      onClick={() => setActiveEditIndex(idx)}
                      className={`p-3 rounded-xl border-2 cursor-pointer transition flex items-start justify-between gap-2 ${
                        activeEditIndex === idx
                          ? 'border-blue-600 bg-blue-50/50'
                          : 'border-slate-100 hover:border-slate-300 bg-slate-50/50'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs font-bold px-2 py-0.5 rounded bg-slate-800 text-white">
                            Q{idx + 1}
                          </span>
                          <span className="text-[11px] text-slate-500 flex items-center gap-1">
                            <Clock className="w-3 h-3" /> {q.timeLimit}秒
                          </span>
                          {q.mediaType === 'image' && (
                            <ImageIcon className="w-3.5 h-3.5 text-emerald-600" />
                          )}
                          {q.mediaType === 'video' && (
                            <Video className="w-3.5 h-3.5 text-red-600" />
                          )}
                        </div>
                        <p className="text-xs font-medium text-slate-800 truncate">
                          {q.text}
                        </p>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteQuestion(idx);
                        }}
                        className="p-1 text-slate-400 hover:text-red-600 rounded"
                        title="刪除題目"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* 右側：編輯表單 */}
              {questions[activeEditIndex] && (
                <div className="lg:col-span-8 bg-white rounded-2xl shadow-sm border border-slate-200 p-5 sm:p-6 space-y-6 overflow-y-auto max-h-[75vh]">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                    <h3 className="text-lg font-bold text-slate-900">
                      正在編輯：第 {activeEditIndex + 1} 題
                    </h3>
                    <div className="flex items-center gap-2">
                      <label className="text-xs font-bold text-slate-600">答題限時：</label>
                      <select
                        value={questions[activeEditIndex].timeLimit}
                        onChange={(e) =>
                          handleUpdateQuestionField(
                            activeEditIndex,
                            'timeLimit',
                            Number(e.target.value)
                          )
                        }
                        className="px-3 py-1.5 rounded-lg border border-slate-300 text-sm font-semibold bg-white"
                      >
                        <option value={15}>15 秒</option>
                        <option value={20}>20 秒</option>
                        <option value={30}>30 秒</option>
                        <option value={60}>60 秒</option>
                      </select>
                    </div>
                  </div>

                  {/* 題目文字 */}
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">
                      題目內容
                    </label>
                    <textarea
                      rows={3}
                      value={questions[activeEditIndex].text}
                      onChange={(e) =>
                        handleUpdateQuestionField(activeEditIndex, 'text', e.target.value)
                      }
                      className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:border-blue-600 focus:outline-none text-slate-900 font-medium"
                      placeholder="輸入題目文字..."
                    />
                  </div>

                  {/* 媒體設定（無 / 圖片 / 影片） */}
                  <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label className="text-sm font-bold text-slate-700">
                        題目媒體素材（選填）
                      </label>
                      <div className="flex bg-white p-1 rounded-lg border border-slate-200">
                        {[
                          { id: 'none', label: '無媒體' },
                          { id: 'image', label: '圖片', icon: ImageIcon },
                          { id: 'video', label: '影片', icon: Video },
                        ].map((tab) => (
                          <button
                            key={tab.id}
                            onClick={() => {
                              handleUpdateQuestionField(activeEditIndex, 'mediaType', tab.id);
                              if (tab.id === 'none') {
                                handleUpdateQuestionField(activeEditIndex, 'mediaUrl', '');
                              }
                            }}
                            className={`px-3 py-1 rounded-md text-xs font-bold flex items-center gap-1.5 transition ${
                              questions[activeEditIndex].mediaType === tab.id
                                ? 'bg-slate-900 text-white'
                                : 'text-slate-600 hover:bg-slate-100'
                            }`}
                          >
                            {tab.icon && <tab.icon className="w-3.5 h-3.5" />}
                            {tab.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {questions[activeEditIndex].mediaType === 'image' && (
                      <div className="space-y-3">
                        <div className="flex flex-col sm:flex-row gap-2">
                          <input
                            type="text"
                            placeholder="貼上圖片網址 (https://...)"
                            value={questions[activeEditIndex].mediaUrl}
                            onChange={(e) =>
                              handleUpdateQuestionField(
                                activeEditIndex,
                                'mediaUrl',
                                e.target.value
                              )
                            }
                            className="flex-1 px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                          />
                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 shrink-0"
                          >
                            <Upload className="w-4 h-4" />
                            上傳本機圖片
                          </button>
                          <input
                            type="file"
                            accept="image/*"
                            ref={fileInputRef}
                            onChange={(e) => handleImageUpload(e, activeEditIndex)}
                            className="hidden"
                          />
                        </div>
                        <p className="text-[11px] text-slate-500">
                          提示：支援直接上載本機現場相片（建議 600KB 以內以利同步）。
                        </p>
                      </div>
                    )}

                    {questions[activeEditIndex].mediaType === 'video' && (
                      <div className="space-y-2">
                        <input
                          type="text"
                          placeholder="貼上 YouTube 連結或 MP4 影片直連網址"
                          value={questions[activeEditIndex].mediaUrl}
                          onChange={(e) =>
                            handleUpdateQuestionField(
                              activeEditIndex,
                              'mediaUrl',
                              e.target.value
                            )
                          }
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                        />
                        <p className="text-[11px] text-slate-500">
                          提示：系統會自動將 YouTube 網址轉換為嵌入式播放器。
                        </p>
                      </div>
                    )}

                    <MediaViewer
                      mediaType={questions[activeEditIndex].mediaType}
                      mediaUrl={questions[activeEditIndex].mediaUrl}
                      className="max-h-56"
                    />
                  </div>

                  {/* 四個選項與正確答案 */}
                  <div className="space-y-3">
                    <label className="block text-sm font-bold text-slate-700">
                      四個選項（點擊左側圓圈設定正確答案）
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {OPTION_STYLES.map((style, optIdx) => {
                        const isCorrect = questions[activeEditIndex].correctIndex === optIdx;
                        return (
                          <div
                            key={style.key}
                            className={`flex items-center gap-2 p-2.5 rounded-xl border-2 transition ${
                              isCorrect ? 'border-emerald-600 bg-emerald-50/40' : 'border-slate-200 bg-white'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() =>
                                handleUpdateQuestionField(
                                  activeEditIndex,
                                  'correctIndex',
                                  optIdx
                                )
                              }
                              className={`w-9 h-9 rounded-lg flex items-center justify-center text-white shrink-0 transition ${style.bg} ${
                                isCorrect ? 'ring-2 ring-emerald-500 ring-offset-1' : 'opacity-80'
                              }`}
                              title="設為正確答案"
                            >
                              {isCorrect ? (
                                <Check className="w-5 h-5" />
                              ) : (
                                <ShapeIcon shape={style.shape} className="w-4 h-4" />
                              )}
                            </button>
                            <input
                              type="text"
                              value={questions[activeEditIndex].options[optIdx]}
                              onChange={(e) =>
                                handleUpdateOption(activeEditIndex, optIdx, e.target.value)
                              }
                              className="flex-1 min-w-0 px-2 py-1 text-sm font-medium text-slate-900 bg-transparent focus:outline-none"
                              placeholder={`選項 ${style.label}`}
                            />
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* 解析文字 */}
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">
                      正確答案解析（揭曉答案時顯示）
                    </label>
                    <textarea
                      rows={2}
                      value={questions[activeEditIndex].explanation || ''}
                      onChange={(e) =>
                        handleUpdateQuestionField(
                          activeEditIndex,
                          'explanation',
                          e.target.value
                        )
                      }
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:border-blue-600 focus:outline-none text-sm text-slate-800"
                      placeholder="輸入給學員的教學重點說明..."
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ==========================================
            視圖 3：主持人控制台（Host）
            ========================================== */}
        {view === 'host' && roomData && (
          <div className="flex-1 flex flex-col max-w-7xl w-full mx-auto p-4 sm:p-6">
            {/* 大廳 Lobby */}
            {roomData.status === 'lobby' && (
              <div className="flex-1 flex flex-col items-center justify-center gap-6">
                <div className="w-full max-w-4xl bg-[#0f172a] text-white rounded-3xl p-6 sm:p-10 shadow-2xl border border-slate-800">
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
                    {/* 左側：PIN 碼與資訊 */}
                    <div className="md:col-span-7 text-center md:text-left">
                      <p className="text-blue-400 font-semibold tracking-widest uppercase text-xs mb-2">
                        請學員掃描 QR Code 或輸入以下房間代碼
                      </p>
                      <div className="flex items-center justify-center md:justify-start gap-4 my-3">
                        <span className="text-5xl sm:text-7xl font-mono font-extrabold tracking-[0.2em] text-amber-400">
                          {roomPin}
                        </span>
                        <button
                          onClick={handleCopyPin}
                          className="p-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 transition"
                          title="複製 PIN 碼"
                        >
                          {copiedPin ? (
                            <Check className="w-6 h-6 text-emerald-400" />
                          ) : (
                            <Copy className="w-6 h-6 text-slate-300" />
                          )}
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 mt-5 text-sm text-slate-300">
                        <span className="flex items-center gap-2">
                          <Users className="w-4 h-4 text-blue-400" />
                          已加入：<strong className="text-white text-lg">{players.length}</strong> 人
                        </span>
                        <span className="flex items-center gap-2">
                          <FileText className="w-4 h-4 text-emerald-400" />
                          題目總數：<strong className="text-white text-lg">{roomData.questions?.length}</strong> 題
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 mt-6">
                        <button
                          onClick={handleCopyJoinLink}
                          className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 text-sm font-semibold flex items-center gap-2 transition"
                        >
                          {copiedLink ? (
                            <Check className="w-4 h-4 text-emerald-400" />
                          ) : (
                            <Link2 className="w-4 h-4 text-blue-400" />
                          )}
                          <span>{copiedLink ? '已複製加入連結' : '複製加入連結'}</span>
                        </button>
                        <button
                          onClick={() => setShowQrModal(true)}
                          className="px-4 py-2.5 rounded-xl bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/40 text-blue-200 text-sm font-semibold flex items-center gap-2 transition"
                        >
                          <Maximize2 className="w-4 h-4" />
                          <span>放大 QR Code</span>
                        </button>
                      </div>
                    </div>

                    {/* 右側：高對比 QR Code 卡片 */}
                    <div className="md:col-span-5 flex flex-col items-center">
                      <button
                        type="button"
                        onClick={() => setShowQrModal(true)}
                        className="group bg-white p-4 rounded-2xl shadow-xl border-4 border-slate-200 hover:border-blue-400 transition cursor-pointer"
                        title="點擊放大 QR Code"
                      >
                        <img
                          src={qrImageUrl}
                          alt={`房間 ${roomPin} 的加入 QR Code`}
                          className="w-48 h-48 sm:w-52 sm:h-52 object-contain"
                        />
                      </button>
                      <p className="text-xs text-slate-300 mt-3 flex items-center gap-1.5">
                        <QrCode className="w-3.5 h-3.5 text-amber-400" />
                        手機相機掃描即自動帶入房間代碼
                      </p>
                      {isSandboxPreview && (
                        <div className="mt-2 max-w-[280px] rounded-lg bg-amber-500/15 border border-amber-400/40 px-2.5 py-1.5 text-[11px] text-amber-200 leading-snug text-center">
                          目前為內部預覽環境，外部手機無法直接開啟。正式上課前請先將程式部署至公開網址，並在下方填入部署網址。
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={() => setShowUrlConfig((v) => !v)}
                        className="mt-2 text-[11px] text-slate-400 hover:text-amber-300 underline transition"
                      >
                        {showUrlConfig ? '隱藏網址設定' : '掃描唔到？設定部署網址'}
                      </button>
                      {showUrlConfig && (
                        <div className="mt-2 w-full max-w-[260px]">
                          <input
                            type="text"
                            value={customBaseUrl}
                            onChange={(e) => setCustomBaseUrl(e.target.value)}
                            placeholder="貼上已發布的網頁網址"
                            className="w-full px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-600 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-blue-400"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* 全螢幕放大 QR Code 視窗 */}
                {showQrModal && (
                  <div
                    className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4"
                    onClick={() => setShowQrModal(false)}
                  >
                    <div
                      className="bg-white rounded-3xl p-6 sm:p-10 max-w-md w-full text-center shadow-2xl relative"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        onClick={() => setShowQrModal(false)}
                        className="absolute top-4 right-4 p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 transition"
                        aria-label="關閉"
                      >
                        <X className="w-5 h-5" />
                      </button>
                      <p className="text-xs font-bold uppercase tracking-widest text-blue-700 mb-1">
                        掃描加入房間
                      </p>
                      <p className="text-3xl font-mono font-extrabold text-slate-900 tracking-[0.2em] mb-5">
                        {roomPin}
                      </p>
                      <div className="bg-white p-3 rounded-2xl border-2 border-slate-200 inline-block shadow-inner">
                        <img
                          src={qrImageUrl}
                          alt={`放大版 QR Code ${roomPin}`}
                          className="w-64 h-64 sm:w-72 sm:h-72 object-contain"
                        />
                      </div>
                      <p className="text-xs text-slate-500 mt-4">
                        掃描後只需輸入暱稱或編號即可進入大廳
                      </p>
                    </div>
                  </div>
                )}

                {/* 學員名單 */}
                <div className="w-full max-w-4xl bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-slate-800 flex items-center gap-2">
                      <Users className="w-5 h-5 text-blue-700" />
                      即時連線學員名單
                    </h3>
                    <button
                      onClick={() => handleStartQuestion(0)}
                      className="px-6 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold flex items-center gap-2 shadow-md transition"
                    >
                      <Play className="w-4 h-4" />
                      <span>開始遊戲</span>
                    </button>
                  </div>

                  {players.length === 0 ? (
                    <div className="py-12 text-center text-slate-400 border-2 border-dashed border-slate-200 rounded-xl">
                      正在等待學員輸入 PIN 碼加入...
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-2.5">
                      {players.map((p) => (
                        <div
                          key={p.id}
                          className="px-4 py-2 rounded-xl bg-slate-100 border border-slate-200 text-slate-800 font-bold text-sm flex items-center gap-2"
                        >
                          <div className="w-2 h-2 rounded-full bg-emerald-500" />
                          {p.nickname}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* 答題進行中 Question */}
            {roomData.status === 'question' && currentQuestion && (
              <div className="flex-1 flex flex-col gap-5">
                {/* 進度與計時 */}
                <div className="flex items-center justify-between bg-white rounded-2xl p-4 shadow-sm border border-slate-200">
                  <div className="flex items-center gap-3">
                    <span className="px-3 py-1 rounded-lg bg-[#0f172a] text-white font-bold text-sm">
                      第 {roomData.currentQuestionIndex + 1} / {roomData.questions.length} 題
                    </span>
                    <span className="text-sm text-slate-600 font-medium hidden sm:inline">
                      即時作答中
                    </span>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2 bg-slate-100 px-3.5 py-1.5 rounded-xl border border-slate-200">
                      <Users className="w-4 h-4 text-blue-700" />
                      <span className="font-bold text-slate-900">
                        {currentAnswers.length} / {players.length}
                      </span>
                      <span className="text-xs text-slate-500">已作答</span>
                    </div>

                    <div
                      className={`flex items-center gap-1.5 px-4 py-1.5 rounded-xl font-mono font-extrabold text-xl ${
                        timeLeft <= 5
                          ? 'bg-red-100 text-red-700 animate-pulse'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      <Clock className="w-5 h-5" />
                      {timeLeft}s
                    </div>

                    <button
                      onClick={handleRevealAnswer}
                      className="px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-bold shadow-sm transition"
                    >
                      停止並揭曉答案
                    </button>
                  </div>
                </div>

                {/* 題目與媒體卡片 */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sm:p-8 flex flex-col items-center gap-5">
                  <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 text-center leading-snug max-w-4xl">
                    {currentQuestion.text}
                  </h2>
                  <MediaViewer
                    mediaType={currentQuestion.mediaType}
                    mediaUrl={currentQuestion.mediaUrl}
                    className="max-h-72"
                  />
                </div>

                {/* 四個選項展示 */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {OPTION_STYLES.map((style, idx) => (
                    <div
                      key={style.key}
                      className={`${style.bg} text-white rounded-2xl p-5 sm:p-6 shadow-md flex items-center gap-4`}
                    >
                      <div className="w-12 h-12 rounded-xl bg-black/20 flex items-center justify-center shrink-0">
                        <ShapeIcon shape={style.shape} className="w-6 h-6" />
                      </div>
                      <span className="text-lg sm:text-xl font-bold leading-snug">
                        {currentQuestion.options[idx]}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 揭曉答案與長條圖統計 Reveal */}
            {roomData.status === 'reveal' && currentQuestion && (
              <div className="flex-1 flex flex-col gap-5">
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col gap-6">
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
                    <div>
                      <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
                        正確答案揭曉
                      </span>
                      <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mt-2">
                        {currentQuestion.text}
                      </h2>
                    </div>
                    <button
                      onClick={handleShowLeaderboard}
                      className="px-5 py-2.5 rounded-xl bg-[#0f172a] hover:bg-slate-800 text-white font-bold flex items-center gap-2 shadow-sm"
                    >
                      <Trophy className="w-4 h-4 text-amber-400" />
                      顯示即時排行榜
                    </button>
                  </div>

                  {/* 作答分佈長條圖 */}
                  <div className="grid grid-cols-4 gap-4 items-end h-56 pt-4 px-2 sm:px-8 border-b border-slate-200">
                    {OPTION_STYLES.map((style, idx) => {
                      const count = currentAnswers.filter(
                        (a) => a.selectedIndex === idx
                      ).length;
                      const maxCount = Math.max(
                        1,
                        ...OPTION_STYLES.map(
                          (_, i) =>
                            currentAnswers.filter((a) => a.selectedIndex === i).length
                        )
                      );
                      const heightPct = Math.round((count / maxCount) * 100);
                      const isCorrect = currentQuestion.correctIndex === idx;

                      return (
                        <div
                          key={style.key}
                          className="flex flex-col items-center h-full justify-end gap-2"
                        >
                          <div className="flex items-center gap-1 font-bold text-slate-800">
                            {isCorrect && (
                              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                            )}
                            <span>{count}</span>
                          </div>
                          <div
                            style={{ height: `${Math.max(10, heightPct)}%` }}
                            className={`w-full max-w-[100px] ${style.bar} rounded-t-xl transition-all duration-500 ${
                              isCorrect ? 'ring-4 ring-emerald-400/50' : 'opacity-65'
                            }`}
                          />
                          <div className="pb-2 flex items-center gap-1.5 font-bold text-sm text-slate-700">
                            <ShapeIcon shape={style.shape} className="w-3.5 h-3.5" />
                            {style.label}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* 正確答案與教學解析 */}
                  <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 sm:p-5">
                    <div className="flex items-center gap-2 font-bold text-emerald-900 mb-1">
                      <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                      正確答案：{OPTION_STYLES[currentQuestion.correctIndex].label} —{' '}
                      {currentQuestion.options[currentQuestion.correctIndex]}
                    </div>
                    {currentQuestion.explanation && (
                      <p className="text-sm text-emerald-800 mt-2 leading-relaxed">
                        <strong>教學解析：</strong>
                        {currentQuestion.explanation}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* 即時排行榜 Leaderboard */}
            {roomData.status === 'leaderboard' && (
              <div className="flex-1 flex flex-col items-center justify-center max-w-3xl w-full mx-auto gap-6">
                <div className="w-full bg-white rounded-3xl shadow-xl border border-slate-200 p-6 sm:p-8">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2.5">
                      <BarChart3 className="w-6 h-6 text-blue-700" />
                      即時排行榜（Top 5）
                    </h2>
                    <button
                      onClick={handleNextOrFinish}
                      className="px-5 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold flex items-center gap-1.5 shadow-sm"
                    >
                      <span>
                        {roomData.currentQuestionIndex + 1 < roomData.questions.length
                          ? '進入下一題'
                          : '查看最終頒獎台'}
                      </span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="space-y-3">
                    {players.slice(0, 5).map((p, idx) => (
                      <div
                        key={p.id}
                        className={`flex items-center justify-between p-4 rounded-2xl border ${
                          idx === 0
                            ? 'bg-amber-50 border-amber-300'
                            : 'bg-slate-50 border-slate-200'
                        }`}
                      >
                        <div className="flex items-center gap-4">
                          <span
                            className={`w-8 h-8 rounded-lg flex items-center justify-center font-extrabold text-sm ${
                              idx === 0
                                ? 'bg-amber-500 text-white'
                                : idx === 1
                                ? 'bg-slate-400 text-white'
                                : idx === 2
                                ? 'bg-amber-700 text-white'
                                : 'bg-slate-200 text-slate-700'
                            }`}
                          >
                            {idx + 1}
                          </span>
                          <span className="font-bold text-slate-900 text-lg">
                            {p.nickname}
                          </span>
                        </div>
                        <div className="text-right">
                          <span className="font-mono font-extrabold text-xl text-blue-800">
                            {p.score || 0}
                          </span>
                          <span className="text-xs text-slate-500 ml-1">分</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 最終頒獎台 Finished */}
            {roomData.status === 'finished' && (
              <div className="flex-1 flex flex-col items-center justify-center gap-6">
                <div className="w-full max-w-4xl bg-[#0f172a] text-white rounded-3xl p-8 sm:p-10 shadow-2xl border border-slate-800 text-center">
                  <Award className="w-12 h-12 text-amber-400 mx-auto mb-3" />
                  <h2 className="text-3xl font-extrabold mb-2">訓練測驗圓滿結束</h2>
                  <p className="text-slate-400 text-sm mb-10">
                    最終榮譽榜（Top 3 最高分學員）
                  </p>

                  <div className="grid grid-cols-3 gap-4 items-end max-w-2xl mx-auto">
                    {/* 第 2 名 */}
                    <div className="bg-slate-800 rounded-t-2xl p-4 h-40 flex flex-col justify-between border border-slate-700">
                      <span className="text-2xl font-bold text-slate-300">2</span>
                      <div>
                        <p className="font-bold text-white truncate">
                          {players[1]?.nickname || '—'}
                        </p>
                        <p className="text-sm font-mono text-blue-400">
                          {players[1]?.score || 0} 分
                        </p>
                      </div>
                    </div>
                    {/* 第 1 名 */}
                    <div className="bg-amber-600 rounded-t-2xl p-4 h-52 flex flex-col justify-between border border-amber-400 shadow-lg">
                      <Trophy className="w-8 h-8 text-amber-200 mx-auto" />
                      <div>
                        <p className="font-extrabold text-lg text-white truncate">
                          {players[0]?.nickname || '—'}
                        </p>
                        <p className="text-base font-mono font-bold text-amber-100">
                          {players[0]?.score || 0} 分
                        </p>
                      </div>
                    </div>
                    {/* 第 3 名 */}
                    <div className="bg-slate-800/80 rounded-t-2xl p-4 h-32 flex flex-col justify-between border border-slate-700">
                      <span className="text-2xl font-bold text-amber-600">3</span>
                      <div>
                        <p className="font-bold text-white truncate">
                          {players[2]?.nickname || '—'}
                        </p>
                        <p className="text-sm font-mono text-blue-400">
                          {players[2]?.score || 0} 分
                        </p>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={handleLeaveRoom}
                    className="mt-10 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold inline-flex items-center gap-2 transition"
                  >
                    <RotateCcw className="w-4 h-4" />
                    返回首頁建立新房間
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ==========================================
            視圖 4：學員手機端（Player）
            ========================================== */}
        {view === 'player' && roomData && (
          <div className="flex-1 flex flex-col p-4 max-w-lg w-full mx-auto">
            {(() => {
              const myPlayer = players.find((p) => p.id === playerDocId);
              const myRank = players.findIndex((p) => p.id === playerDocId) + 1;

              // 1. 等待開考
              if (roomData.status === 'lobby') {
                return (
                  <div className="flex-1 flex flex-col items-center justify-center text-center gap-4">
                    <div className="w-16 h-16 rounded-2xl bg-blue-100 flex items-center justify-center">
                      <CheckCircle2 className="w-9 h-9 text-blue-700" />
                    </div>
                    <h2 className="text-2xl font-bold text-slate-900">
                      你已成功加入房間！
                    </h2>
                    <div className="bg-white px-6 py-3 rounded-xl border border-slate-200 shadow-sm">
                      <span className="text-xs text-slate-500 block">你的學員名稱</span>
                      <span className="text-xl font-bold text-slate-900">
                        {myPlayer?.nickname || nicknameInput}
                      </span>
                    </div>
                    <p className="text-slate-500 text-sm animate-pulse mt-4">
                      請留意大螢幕，等待主持人開始測驗...
                    </p>
                  </div>
                );
              }

              // 2. 答題介面
              if (roomData.status === 'question') {
                if (playerSelectedIndex !== null) {
                  return (
                    <div className="flex-1 flex flex-col items-center justify-center text-center gap-4">
                      <div className="w-16 h-16 rounded-full bg-slate-900 text-white flex items-center justify-center">
                        <Check className="w-8 h-8 text-emerald-400" />
                      </div>
                      <h2 className="text-2xl font-bold text-slate-900">答案已送出！</h2>
                      <p className="text-slate-600 text-sm">
                        你選擇了選項{' '}
                        <strong className="text-slate-900">
                          {OPTION_STYLES[playerSelectedIndex].label}
                        </strong>
                        ，等待主持人揭曉結果...
                      </p>
                    </div>
                  );
                }

                return (
                  <div className="flex-1 flex flex-col gap-4">
                    <div className="flex items-center justify-between bg-white px-4 py-3 rounded-xl border border-slate-200 shadow-sm">
                      <span className="font-bold text-sm text-slate-800">
                        第 {roomData.currentQuestionIndex + 1} / {roomData.questions.length} 題
                      </span>
                      <span className="font-mono font-bold text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-lg">
                        {timeLeft}s
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 flex-1 min-h-[360px]">
                      {OPTION_STYLES.map((style, idx) => (
                        <button
                          key={style.key}
                          onClick={() => handleSubmitAnswer(idx)}
                          className={`${style.bg} text-white rounded-2xl shadow-lg flex flex-col items-center justify-center gap-3 p-4 active:scale-95 transition cursor-pointer`}
                        >
                          <ShapeIcon shape={style.shape} className="w-12 h-12" />
                          <span className="text-2xl font-extrabold">{style.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                );
              }

              // 3. 揭曉答案回饋
              if (roomData.status === 'reveal') {
                const isCorrect = myPlayer?.lastCorrect;
                return (
                  <div
                    className={`flex-1 rounded-3xl p-8 flex flex-col items-center justify-center text-center text-white shadow-xl ${
                      isCorrect ? 'bg-emerald-700' : 'bg-red-800'
                    }`}
                  >
                    {isCorrect ? (
                      <CheckCircle2 className="w-20 h-20 mb-4 text-emerald-200" />
                    ) : (
                      <XCircle className="w-20 h-20 mb-4 text-red-200" />
                    )}
                    <h2 className="text-3xl font-extrabold mb-2">
                      {isCorrect ? '答對了！' : '答錯或未作答'}
                    </h2>
                    <p className="text-lg font-mono font-bold opacity-90 mb-6">
                      +{myPlayer?.lastEarned || 0} 分
                    </p>
                    <div className="bg-black/20 rounded-2xl px-6 py-4 w-full">
                      <p className="text-xs uppercase tracking-wider opacity-80">目前總分</p>
                      <p className="text-3xl font-mono font-extrabold">
                        {myPlayer?.score || 0} 分
                      </p>
                    </div>
                  </div>
                );
              }

              // 4. 排行榜與結束畫面
              return (
                <div className="flex-1 flex flex-col items-center justify-center text-center gap-5 bg-white rounded-3xl p-8 shadow-sm border border-slate-200">
                  <Trophy className="w-14 h-14 text-amber-500" />
                  <div>
                    <p className="text-sm text-slate-500 font-medium">目前排名</p>
                    <p className="text-4xl font-extrabold text-slate-900 mt-1">
                      第 {myRank || '-'} 名
                    </p>
                  </div>
                  <div className="bg-slate-50 border border-slate-200 rounded-2xl px-8 py-4 w-full">
                    <p className="text-xs text-slate-500">累積總分</p>
                    <p className="text-3xl font-mono font-extrabold text-blue-800">
                      {myPlayer?.score || 0} 分
                    </p>
                  </div>
                  <p className="text-sm text-slate-500">
                    {roomData.status === 'finished'
                      ? '測驗已結束，感謝參與！'
                      : '請留意主畫面，準備進入下一題...'}
                  </p>
                </div>
              );
            })()}
          </div>
        )}
      </main>
    </div>
  );
}