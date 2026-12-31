import React, { useState, useEffect, useRef, useMemo } from 'react';
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, onAuthStateChanged } from 'firebase/auth';
import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  collection,
  addDoc,
  serverTimestamp,
} from 'firebase/firestore';
import {
  Shield,
  Play,
  Edit3,
  Users,
  QrCode,
  Copy,
  Check,
  X,
  Clock,
  Trophy,
  RotateCcw,
  Plus,
  Trash2,
  Save,
  Download,
  Upload,
  LogOut,
  ChevronRight,
  CheckCircle2,
  XCircle,
  Sparkles,
  Image as ImageIcon,
  Video,
  Link2,
} from 'lucide-react';

// ==========================================
// 1. Firebase 初始化（已填入你的專案設定）
// ==========================================
const firebaseConfig = {
  apiKey: 'AIzaSyBt278IDlD39NW4mZ1jH7KPhTB4rU1gm2s',
  authDomain: 'fire-safety-quiz-981fd.firebaseapp.com',
  projectId: 'fire-safety-quiz-981fd',
  storageBucket: 'fire-safety-quiz-981fd.firebasestorage.app',
  messagingSenderId: '28444568509',
  appId: '1:28444568509:web:ba4bf73876f3e25128c0d4',
  measurementId: 'G-S44DGD4FT8',
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// ==========================================
// 2. 常數、選項配色（LIFIPS 柔和狀態色 + 高對比黑字）
// ==========================================
const OPTION_LABELS = ['A', 'B', 'C', 'D'];

const OPTION_STYLES = [
  {
    bg: 'bg-[#E6A4A6]',
    hover: 'hover:bg-[#DDA0A3]',
    border: 'border-[#B86A6D]',
    badge: 'bg-[#7A2023] text-white',
    text: 'text-[#1A1A1A]',
    bar: 'bg-[#C96B6E]',
  },
  {
    bg: 'bg-[#8299A5]',
    hover: 'hover:bg-[#738B98]',
    border: 'border-[#4E6470]',
    badge: 'bg-[#2C424E] text-white',
    text: 'text-[#111827]',
    bar: 'bg-[#5A7583]',
  },
  {
    bg: 'bg-[#F5D69E]',
    hover: 'hover:bg-[#ECCA8B]',
    border: 'border-[#C49D52]',
    badge: 'bg-[#7D570F] text-white',
    text: 'text-[#1A1A1A]',
    bar: 'bg-[#D9A94E]',
  },
  {
    bg: 'bg-[#77A384]',
    hover: 'hover:bg-[#699476]',
    border: 'border-[#456D51]',
    badge: 'bg-[#214D2F] text-white',
    text: 'text-[#111827]',
    bar: 'bg-[#4E805D]',
  },
];

// 預設 10 題範本
const DEFAULT_QUESTIONS = [
  {
    id: 'q1',
    text: '使用手提滅火筒滅火時，正確的操作口訣（PASS 原則）第一步是什麼？',
    options: [
      '拉開安全插銷 (Pull)',
      '對準火源根部 (Aim)',
      '壓下手柄 (Squeeze)',
      '左右掃射 (Sweep)',
    ],
    correctIndex: 0,
    timeLimit: 20,
    imageUrl: '',
    videoUrl: '',
  },
  {
    id: 'q2',
    text: '發生火警需要逃生時，以下哪一項做法是正確的？',
    options: [
      '乘搭升降機盡快到達地面',
      '沿逃生樓梯離開並順手關上防煙門',
      '留在原地整理貴重物品',
      '躲進沒有窗戶的儲物室',
    ],
    correctIndex: 1,
    timeLimit: 20,
    imageUrl: '',
    videoUrl: '',
  },
  {
    id: 'q3',
    text: '防煙門在平日應保持什麼狀態，才能有效阻隔濃煙與高溫？',
    options: [
      '常開，方便人員出入',
      '用木楔頂住保持通風',
      '常關，且不得上鎖或阻塞',
      '上鎖以防閒人進入',
    ],
    correctIndex: 2,
    timeLimit: 20,
    imageUrl: '',
    videoUrl: '',
  },
  {
    id: 'q4',
    text: '面對涉及電器的火警（在未切斷電源前），應避免使用哪一種滅火劑？',
    options: [
      '二氧化碳 (CO2) 滅火筒',
      '乾粉滅火筒',
      '清水或泡沫滅火劑',
      '滅火氈',
    ],
    correctIndex: 2,
    timeLimit: 20,
    imageUrl: '',
    videoUrl: '',
  },
  {
    id: 'q5',
    text: '在香港遇有火警或其他緊急事故，應致電以下哪個緊急求助熱線？',
    options: ['999', '1823', '911', '1122'],
    correctIndex: 0,
    timeLimit: 15,
    imageUrl: '',
    videoUrl: '',
  },
  {
    id: 'q6',
    text: '逃生通道或樓梯間放置雜物（如紙皮、單車），主要會造成什麼風險？',
    options: [
      '影響大廈外觀',
      '阻塞逃生路線及助長火勢蔓延',
      '降低物業管理費',
      '增加冷氣耗電量',
    ],
    correctIndex: 1,
    timeLimit: 20,
    imageUrl: '',
    videoUrl: '',
  },
  {
    id: 'q7',
    text: '在濃煙密佈的走廊逃生時，應該採取什麼姿勢？',
    options: [
      '直立奔跑以加快速度',
      '低姿勢靠近地面匍匐前進',
      '雙手舉高慢慢行走',
      '倒退行走觀察後方',
    ],
    correctIndex: 1,
    timeLimit: 20,
    imageUrl: '',
    videoUrl: '',
  },
  {
    id: 'q8',
    text: '煮食時油鑊突然起火，以下哪一種處理方法最安全有效？',
    options: [
      '立即向油鑊潑冷水',
      '端起油鑊衝向水龍頭',
      '蓋上鑊蓋或滅火氈並關掉爐火',
      '開啟抽氣扇把火焰抽走',
    ],
    correctIndex: 2,
    timeLimit: 20,
    imageUrl: '',
    videoUrl: '',
  },
  {
    id: 'q9',
    text: '手提滅火筒的壓力錶指針指向哪個區域時，代表壓力正常？',
    options: ['紅色區域（過低）', '綠色區域（正常）', '黃色區域（過高）', '白色區域'],
    correctIndex: 1,
    timeLimit: 20,
    imageUrl: '',
    videoUrl: '',
  },
  {
    id: 'q10',
    text: '檢查消防設備或進行巡查時，發現問題應如何處理？',
    options: [
      '假裝沒看見',
      '自行拆卸修理',
      '即時記錄並按程序向上級或負責人員呈報',
      '等到明年例行檢查再說',
    ],
    correctIndex: 2,
    timeLimit: 20,
    imageUrl: '',
    videoUrl: '',
  },
];

// ==========================================
// 3. 工具函式
// ==========================================
function generatePin() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function getPinFromCurrentUrl() {
  if (typeof window === 'undefined') return '';
  try {
    const searchParams = new URLSearchParams(window.location.search);
    const pinFromSearch = searchParams.get('pin');
    if (pinFromSearch && /^\d{6}$/.test(pinFromSearch)) return pinFromSearch;

    const hash = window.location.hash || '';
    const qIdx = hash.indexOf('?');
    if (qIdx !== -1) {
      const hashParams = new URLSearchParams(hash.slice(qIdx + 1));
      const pinFromHash = hashParams.get('pin');
      if (pinFromHash && /^\d{6}$/.test(pinFromHash)) return pinFromHash;
    }
  } catch (err) {
    console.error('解析網址 PIN 參數失敗:', err);
  }
  return '';
}

function getYouTubeEmbedUrl(url) {
  if (!url) return null;
  try {
    const u = new URL(url);
    if (u.hostname.includes('youtu.be')) {
      const id = u.pathname.slice(1);
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }
    if (u.hostname.includes('youtube.com')) {
      if (u.pathname.startsWith('/embed/')) return url;
      const id = u.searchParams.get('v');
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }
  } catch {
    return null;
  }
  return null;
}

function isDirectVideoUrl(url) {
  if (!url) return false;
  return /\.(mp4|webm|ogg)(\?.*)?$/i.test(url);
}

// ==========================================
// 4. 主元件
// ==========================================
export default function App() {
  // 同步讀取 QR Code 參數，確保第一幀就決定是否隱藏主持人選項
  const initialUrlPin = useMemo(() => getPinFromCurrentUrl(), []);
  const [isJoinedViaQr] = useState(() => Boolean(initialUrlPin));
  const [joinPinInput, setJoinPinInput] = useState(initialUrlPin);

  // 認證與核心畫面狀態
  const [user, setUser] = useState(null);
  const [mode, setMode] = useState('home'); // 'home' | 'editor' | 'host' | 'player'
  const [errorMsg, setErrorMsg] = useState('');
  const [toastMsg, setToastMsg] = useState('');

  // 題庫狀態
  const [questions, setQuestions] = useState(DEFAULT_QUESTIONS);
  const [editingQuestions, setEditingQuestions] = useState(DEFAULT_QUESTIONS);
  const [savingBank, setSavingBank] = useState(false);

  // 房間與玩家即時狀態
  const [roomPin, setRoomPin] = useState('');
  const [roomData, setRoomData] = useState(null);
  const [players, setPlayers] = useState([]);

  // 學員端狀態
  const [nicknameInput, setNicknameInput] = useState('');
  const [playerDocId, setPlayerDocId] = useState(null);
  const [playerSelectedIndex, setPlayerSelectedIndex] = useState(null);
  const [joining, setJoining] = useState(false);

  // 主持人輔助狀態
  const [timeLeft, setTimeLeft] = useState(0);
  const [copiedPin, setCopiedPin] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [showQrModal, setShowQrModal] = useState(false);
  const [creatingRoom, setCreatingRoom] = useState(false);

  const nicknameRef = useRef(null);
  const jsonImportRef = useRef(null);

  // 顯示短暫提示訊息
  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3000);
  };

  // 1) 匿名登入並監聽 Auth 狀態
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
      } else {
        signInAnonymously(auth).catch((err) => {
          console.error('匿名登入失敗:', err);
          setErrorMsg('無法連線至認證服務，請確認 Firebase Authentication 已啟用匿名登入。');
        });
      }
    });
    return () => unsub();
  }, []);

  // 2) 若透過 QR Code 進入，自動聚焦暱稱輸入框
  useEffect(() => {
    if (isJoinedViaQr && mode === 'home') {
      const timer = setTimeout(() => nicknameRef.current?.focus(), 250);
      return () => clearTimeout(timer);
    }
  }, [isJoinedViaQr, mode]);

  // 3) 載入雲端題庫
  useEffect(() => {
    if (!user) return;
    const bankRef = doc(db, 'questionBanks', 'default');
    const unsub = onSnapshot(
      bankRef,
      (snap) => {
        if (snap.exists() && Array.isArray(snap.data().questions) && snap.data().questions.length > 0) {
          setQuestions(snap.data().questions);
        }
      },
      (err) => {
        console.warn('讀取雲端題庫失敗（將使用內建範本）:', err);
      }
    );
    return () => unsub();
  }, [user]);

  // 4) 監聽房間資料與學員清單
  useEffect(() => {
    if (!roomPin || (mode !== 'host' && mode !== 'player')) return;

    const roomRef = doc(db, 'rooms', roomPin);
    const unsubRoom = onSnapshot(
      roomRef,
      (snap) => {
        if (snap.exists()) {
          setRoomData(snap.data());
        } else if (mode === 'player') {
          setErrorMsg('主持人已結束或關閉此房間。');
          setRoomData(null);
          setMode('home');
          setRoomPin('');
          setPlayerDocId(null);
        }
      },
      (err) => {
        console.error('監聽房間失敗:', err);
      }
    );

    const playersCol = collection(db, 'rooms', roomPin, 'players');
    const unsubPlayers = onSnapshot(
      playersCol,
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        list.sort((a, b) => (b.score || 0) - (a.score || 0));
        setPlayers(list);
      },
      (err) => {
        console.error('監聽學員失敗:', err);
      }
    );

    return () => {
      unsubRoom();
      unsubPlayers();
    };
  }, [roomPin, mode]);

  // 5) 換題時重設學員作答狀態
  useEffect(() => {
    if (roomData?.status === 'question') {
      setPlayerSelectedIndex(null);
    }
  }, [roomData?.currentQuestionIndex, roomData?.status]);

  // 6) 倒數計時器
  useEffect(() => {
    if (roomData?.status !== 'question' || !roomData?.questionStartedAt) {
      setTimeLeft(0);
      return;
    }

    const q = roomData.questions?.[roomData.currentQuestionIndex];
    const limit = Number(q?.timeLimit) || 20;

    const tick = () => {
      const startedMs =
        typeof roomData.questionStartedAt === 'number'
          ? roomData.questionStartedAt
          : Date.now();
      const elapsed = Math.floor((Date.now() - startedMs) / 1000);
      const remain = Math.max(0, limit - elapsed);
      setTimeLeft(remain);
    };

    tick();
    const interval = setInterval(tick, 500);
    return () => clearInterval(interval);
  }, [roomData?.status, roomData?.questionStartedAt, roomData?.currentQuestionIndex, roomData?.questions]);

  // 目前題目
  const currentQuestion =
    roomData?.questions && roomData.currentQuestionIndex >= 0
      ? roomData.questions[roomData.currentQuestionIndex]
      : null;

  // 目前題目已作答人數與各選項分布
  const answerStats = useMemo(() => {
    const counts = [0, 0, 0, 0];
    let totalAnswered = 0;
    const qIdx = roomData?.currentQuestionIndex ?? -1;

    players.forEach((p) => {
      const ans = p.answers?.[String(qIdx)];
      if (ans !== undefined && ans !== null && ans.selectedIndex >= 0 && ans.selectedIndex < 4) {
        counts[ans.selectedIndex] += 1;
        totalAnswered += 1;
      }
    });
    return { counts, totalAnswered };
  }, [players, roomData?.currentQuestionIndex]);

  // QR Code 連結
  const joinUrl = useMemo(() => {
    if (typeof window === 'undefined' || !roomPin) return '';
    const base = `${window.location.origin}${window.location.pathname}`;
    return `${base}?pin=${roomPin}`;
  }, [roomPin]);

  const qrImageUrl = useMemo(() => {
    if (!joinUrl) return '';
    return `https://api.qrserver.com/v1/create-qr-code/?size=360x360&margin=10&data=${encodeURIComponent(joinUrl)}`;
  }, [joinUrl]);

  // ==========================================
  // 5. 主持人操作函式
  // ==========================================
  const handleCreateRoom = async () => {
    setErrorMsg('');
    if (!user) {
      setErrorMsg('正在連線至伺服器，請稍候再試。');
      return;
    }
    setCreatingRoom(true);
    try {
      const newPin = generatePin();
      const roomRef = doc(db, 'rooms', newPin);
      await setDoc(roomRef, {
        pin: newPin,
        hostUid: user.uid,
        status: 'lobby',
        currentQuestionIndex: 0,
        questionStartedAt: null,
        questions,
        createdAt: serverTimestamp(),
      });
      setRoomPin(newPin);
      setMode('host');
    } catch (err) {
      console.error('建立房間失敗:', err);
      setErrorMsg('建立房間失敗：請檢查 Firebase Firestore 規則與匿名登入設定。');
    } finally {
      setCreatingRoom(false);
    }
  };

  const handleStartQuiz = async () => {
    if (!roomPin || !roomData?.questions?.length) return;
    try {
      await updateDoc(doc(db, 'rooms', roomPin), {
        status: 'question',
        currentQuestionIndex: 0,
        questionStartedAt: Date.now(),
      });
    } catch (err) {
      console.error('開始測驗失敗:', err);
      setErrorMsg('無法開始測驗，請再試一次。');
    }
  };

  const handleRevealAnswer = async () => {
    if (!roomPin) return;
    try {
      await updateDoc(doc(db, 'rooms', roomPin), {
        status: 'reveal',
      });
    } catch (err) {
      console.error('公布答案失敗:', err);
    }
  };

  const handleNextQuestion = async () => {
    if (!roomPin || !roomData) return;
    const nextIdx = (roomData.currentQuestionIndex || 0) + 1;
    try {
      if (nextIdx >= roomData.questions.length) {
        await updateDoc(doc(db, 'rooms', roomPin), {
          status: 'finished',
        });
      } else {
        await updateDoc(doc(db, 'rooms', roomPin), {
          status: 'question',
          currentQuestionIndex: nextIdx,
          questionStartedAt: Date.now(),
        });
      }
    } catch (err) {
      console.error('切換下一題失敗:', err);
    }
  };

  const handleCloseRoom = async () => {
    try {
      if (roomPin) {
        await deleteDoc(doc(db, 'rooms', roomPin));
      }
    } catch (err) {
      console.warn('刪除房間失敗:', err);
    } finally {
      setRoomPin('');
      setRoomData(null);
      setPlayers([]);
      setShowQrModal(false);
      setMode('home');
    }
  };

  const copyText = async (text, type) => {
    try {
      await navigator.clipboard.writeText(text);
      if (type === 'pin') {
        setCopiedPin(true);
        setTimeout(() => setCopiedPin(false), 1800);
      } else {
        setCopiedLink(true);
        setTimeout(() => setCopiedLink(false), 1800);
      }
      showToast('已複製到剪貼簿');
    } catch {
      showToast('複製失敗，請手動選取複製');
    }
  };

  // ==========================================
  // 6. 學員操作函式
  // ==========================================
  const handleJoinRoom = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    const pin = joinPinInput.trim();
    const nickname = nicknameInput.trim();

    if (!/^\d{6}$/.test(pin)) {
      setErrorMsg('請輸入正確的 6 位數房間代碼（PIN）。');
      return;
    }
    if (!nickname) {
      setErrorMsg('請輸入你的暱稱或編號。');
      return;
    }
    if (!user) {
      setErrorMsg('正在連線至伺服器，請稍候再試。');
      return;
    }

    setJoining(true);
    try {
      const roomSnap = await getDoc(doc(db, 'rooms', pin));
      if (!roomSnap.exists()) {
        setErrorMsg('找不到此房間代碼，請確認 PIN 碼是否正確。');
        setJoining(false);
        return;
      }

      const playerRef = await addDoc(collection(db, 'rooms', pin, 'players'), {
        uid: user.uid,
        nickname,
        score: 0,
        answers: {},
        joinedAt: serverTimestamp(),
      });

      setPlayerDocId(playerRef.id);
      setRoomPin(pin);
      setMode('player');
    } catch (err) {
      console.error('加入房間失敗:', err);
      setErrorMsg('加入房間失敗，請檢查網路連線或稍後再試。');
    } finally {
      setJoining(false);
    }
  };

  const handleSubmitAnswer = async (optionIndex) => {
    if (
      !roomPin ||
      !playerDocId ||
      !roomData ||
      roomData.status !== 'question' ||
      playerSelectedIndex !== null
    ) {
      return;
    }

    setPlayerSelectedIndex(optionIndex);
    const qIdx = roomData.currentQuestionIndex;
    const q = roomData.questions?.[qIdx];
    const isCorrect = optionIndex === q?.correctIndex;

    const limit = Number(q?.timeLimit) || 20;
    const startedMs =
      typeof roomData.questionStartedAt === 'number'
        ? roomData.questionStartedAt
        : Date.now();
    const elapsedSec = Math.max(0, (Date.now() - startedMs) / 1000);
    const timeBonus = Math.round(Math.max(0, (limit - elapsedSec) / limit) * 500);
    const points = isCorrect ? 500 + timeBonus : 0;

    const me = players.find((p) => p.id === playerDocId);
    const newScore = (me?.score || 0) + points;

    try {
      await updateDoc(doc(db, 'rooms', roomPin, 'players', playerDocId), {
        score: newScore,
        [`answers.${qIdx}`]: {
          selectedIndex: optionIndex,
          isCorrect,
          points,
          answeredAt: Date.now(),
        },
      });
    } catch (err) {
      console.error('提交答案失敗:', err);
      setErrorMsg('提交答案失敗，請檢查網路連線。');
    }
  };

  const handleLeaveAsPlayer = () => {
    setRoomPin('');
    setRoomData(null);
    setPlayerDocId(null);
    setPlayerSelectedIndex(null);
    setMode('home');
  };

  // ==========================================
  // 7. 題庫編輯器操作
  // ==========================================
  const openEditor = () => {
    setEditingQuestions(JSON.parse(JSON.stringify(questions)));
    setMode('editor');
  };

  const updateEditQuestion = (idx, field, value) => {
    setEditingQuestions((prev) => {
      const next = [...prev];
      next[idx] = { ...next[idx], [field]: value };
      return next;
    });
  };

  const updateEditOption = (qIdx, optIdx, value) => {
    setEditingQuestions((prev) => {
      const next = [...prev];
      const opts = [...next[qIdx].options];
      opts[optIdx] = value;
      next[qIdx] = { ...next[qIdx], options: opts };
      return next;
    });
  };

  const addEditQuestion = () => {
    setEditingQuestions((prev) => [
      ...prev,
      {
        id: `q_${Date.now()}`,
        text: '請輸入題目內容',
        options: ['選項 A', '選項 B', '選項 C', '選項 D'],
        correctIndex: 0,
        timeLimit: 20,
        imageUrl: '',
        videoUrl: '',
      },
    ]);
  };

  const removeEditQuestion = (idx) => {
    if (editingQuestions.length <= 1) {
      showToast('至少需要保留 1 題');
      return;
    }
    setEditingQuestions((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSaveBank = async () => {
    setSavingBank(true);
    try {
      await setDoc(doc(db, 'questionBanks', 'default'), {
        questions: editingQuestions,
        updatedAt: serverTimestamp(),
      });
      setQuestions(editingQuestions);
      showToast('題庫已儲存至雲端！');
      setMode('home');
    } catch (err) {
      console.error('儲存題庫失敗:', err);
      setErrorMsg('儲存題庫失敗，請檢查 Firebase 權限設定。');
    } finally {
      setSavingBank(false);
    }
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(editingQuestions, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'workshop-questions.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (Array.isArray(parsed) && parsed.length > 0) {
          setEditingQuestions(parsed);
          showToast(`已匯入 ${parsed.length} 題`);
        } else {
          setErrorMsg('JSON 格式錯誤，必須為題目陣列。');
        }
      } catch {
        setErrorMsg('無法解析 JSON 檔案。');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // 輔助元件：題目媒體（圖片 / YouTube / MP4）
  const renderMedia = (q) => {
    if (!q?.imageUrl && !q?.videoUrl) return null;
    const ytEmbed = getYouTubeEmbedUrl(q.videoUrl);
    return (
      <div className="flex flex-wrap items-center justify-center gap-4 my-2">
        {q.imageUrl && (
          <img
            src={q.imageUrl}
            alt="題目圖片"
            className="max-h-52 rounded-lg border border-[#C9A8A4] object-contain bg-white shadow-sm"
          />
        )}
        {ytEmbed && (
          <iframe
            src={ytEmbed}
            title="題目影片"
            className="w-full max-w-md aspect-video rounded-lg border border-[#C9A8A4] shadow-sm"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        )}
        {!ytEmbed && isDirectVideoUrl(q.videoUrl) && (
          <video
            src={q.videoUrl}
            controls
            className="max-h-52 rounded-lg border border-[#C9A8A4] bg-black shadow-sm"
          />
        )}
      </div>
    );
  };

  // 我的學員資料
  const myPlayer = players.find((p) => p.id === playerDocId);
  const myRank = myPlayer ? players.findIndex((p) => p.id === playerDocId) + 1 : 0;
  const myCurrentAnswer =
    roomData && myPlayer ? myPlayer.answers?.[String(roomData.currentQuestionIndex)] : null;

  // ==========================================
  // 8. 畫面渲染
  // ==========================================
  return (
    <div className="min-h-screen bg-[#F5F6F8] text-[#1E293B] flex flex-col font-sans">
      {/* 頂部導覽列（LIFIPS 磚紅高對比主題） */}
      <header className="sticky top-0 z-30 bg-[#8B261D] text-white shadow-md px-4 py-3">
        <div className="max-w-[1600px] w-full mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-white/15 border border-white/30 flex items-center justify-center shrink-0">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div className="truncate">
              <h1 className="text-lg sm:text-xl font-bold tracking-wide text-white truncate">
                溫故知新工作坊
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {mode === 'host' && roomData && (
              <button
                onClick={handleCloseRoom}
                className="px-3.5 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 border border-white/30 text-white text-sm font-semibold flex items-center gap-1.5 transition"
              >
                <LogOut className="w-4 h-4" />
                結束房間
              </button>
            )}
            {mode === 'player' && (
              <button
                onClick={handleLeaveAsPlayer}
                className="px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 border border-white/30 text-white text-sm font-semibold flex items-center gap-1.5 transition"
              >
                <LogOut className="w-4 h-4" />
                離開
              </button>
            )}
            {mode === 'editor' && (
              <button
                onClick={() => setMode('home')}
                className="px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 border border-white/30 text-white text-sm font-semibold transition"
              >
                返回首頁
              </button>
            )}
          </div>
        </div>
      </header>

      {/* 錯誤訊息橫幅 */}
      {errorMsg && (
        <div className="max-w-5xl w-full mx-auto px-4 pt-4">
          <div className="bg-[#FDF2F2] border border-[#D9888A] text-[#7A2023] px-4 py-3 rounded-lg flex items-center justify-between gap-3 text-sm font-medium shadow-sm">
            <span>{errorMsg}</span>
            <button onClick={() => setErrorMsg('')} className="hover:opacity-70">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* 短暫提示 Toast */}
      {toastMsg && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-[#1E293B] text-white px-5 py-2.5 rounded-full shadow-lg text-sm font-medium">
          {toastMsg}
        </div>
      )}

      {/* ==================== 1. 首頁 ==================== */}
      {mode === 'home' && (
        <main className="flex-1 flex items-center justify-center px-4 py-10">
          <div
            className={
              isJoinedViaQr
                ? 'w-full max-w-md mx-auto'
                : 'w-full max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6'
            }
          >
            {/* 主持人控制台：僅在非 QR Code 掃描進入時顯示 */}
            {!isJoinedViaQr && (
              <div className="bg-white border border-[#C9A8A4] rounded-xl p-6 sm:p-8 shadow-sm flex flex-col justify-between gap-6">
                <div className="space-y-4">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F5E8E7] border border-[#D4B0AC] text-[#8B261D] text-xs font-bold">
                    主持人控制台（投影端）
                  </span>
                  <h2 className="text-2xl font-bold text-[#1E293B]">
                    發起即時連線訓練測驗
                  </h2>
                  <p className="text-[#475569] text-sm leading-relaxed">
                    建立專屬訓練房間並產生 6 位數 PIN 碼與 QR Code，讓現場學員用手機即時掃碼加入作答。支援圖片、YouTube／MP4 影片嵌入與即時排行榜。
                  </p>
                  <div className="flex items-center justify-between bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg px-4 py-3 text-sm">
                    <span className="text-[#475569] font-medium">目前題庫數量</span>
                    <span className="font-bold text-[#8B261D] text-base">
                      {questions.length} 題
                    </span>
                  </div>
                </div>

                <div className="space-y-3">
                  <button
                    onClick={handleCreateRoom}
                    disabled={creatingRoom}
                    className="w-full py-3.5 px-5 rounded-lg bg-[#8B261D] hover:bg-[#701E17] disabled:opacity-60 text-white font-bold flex items-center justify-center gap-2 transition shadow-sm"
                  >
                    <Play className="w-5 h-5" />
                    {creatingRoom ? '正在建立房間...' : '建立房間並開始（Host）'}
                  </button>
                  <button
                    onClick={openEditor}
                    className="w-full py-3 px-5 rounded-lg bg-white hover:bg-[#F5E8E7] border border-[#C9A8A4] text-[#8B261D] font-semibold flex items-center justify-center gap-2 transition"
                  >
                    <Edit3 className="w-4 h-4" />
                    編輯題庫範本與媒體（題庫管理）
                  </button>
                </div>
              </div>
            )}

            {/* 學員作答端 */}
            <form
              onSubmit={handleJoinRoom}
              className="bg-white border border-[#C9A8A4] rounded-xl p-6 sm:p-8 shadow-sm flex flex-col justify-between gap-5"
            >
              <div className="space-y-4">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EBF1F4] border border-[#B0C4CF] text-[#2C424E] text-xs font-bold">
                  學員作答端（手機／平板）
                </span>
                <h2 className="text-2xl font-bold text-[#1E293B]">加入訓練房間</h2>
                <p className="text-[#475569] text-sm leading-relaxed">
                  {isJoinedViaQr
                    ? '已為你自動帶入房間代碼，只需輸入你的暱稱或編號即可加入大廳等待開考。'
                    : '請輸入主螢幕上顯示的 6 位數房間代碼（PIN）及你的暱稱或編號，即可同步連線進入大廳。'}
                </p>

                <div className="space-y-1.5">
                  <label className="block text-sm font-semibold text-[#334155]">
                    房間代碼（6 位數 PIN）
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={joinPinInput}
                    onChange={(e) => setJoinPinInput(e.target.value.replace(/\D/g, ''))}
                    placeholder="例如：123456"
                    className="w-full px-4 py-3 rounded-lg bg-[#F8FAFC] border border-[#94A3B8] focus:border-[#8B261D] focus:ring-2 focus:ring-[#8B261D]/20 outline-none text-center text-2xl font-mono font-bold tracking-[0.3em] text-[#1E293B]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-sm font-semibold text-[#334155]">
                    學員暱稱 / 編號
                  </label>
                  <input
                    ref={nicknameRef}
                    type="text"
                    maxLength={24}
                    value={nicknameInput}
                    onChange={(e) => setNicknameInput(e.target.value)}
                    placeholder="例如：陳大文 / A隊-01"
                    className="w-full px-4 py-3 rounded-lg bg-[#F8FAFC] border border-[#94A3B8] focus:border-[#8B261D] focus:ring-2 focus:ring-[#8B261D]/20 outline-none text-base font-medium text-[#1E293B]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={joining}
                className="w-full py-3.5 px-5 rounded-lg bg-[#2C424E] hover:bg-[#1E313B] disabled:opacity-60 text-white font-bold flex items-center justify-center gap-2 transition shadow-sm"
              >
                {joining ? '正在加入...' : '加入大廳'}
                <ChevronRight className="w-5 h-5" />
              </button>
            </form>
          </div>
        </main>
      )}

      {/* ==================== 2. 題庫編輯器 ==================== */}
      {mode === 'editor' && (
        <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-6 space-y-5">
          <div className="bg-white border border-[#C9A8A4] rounded-xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 shadow-sm">
            <div>
              <h2 className="text-xl font-bold text-[#1E293B]">題庫管理與編輯</h2>
              <p className="text-xs text-[#64748B]">共 {editingQuestions.length} 題，儲存後會同步至雲端資料庫</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={jsonImportRef}
                type="file"
                accept="application/json"
                onChange={handleImportJson}
                className="hidden"
              />
              <button
                onClick={() => jsonImportRef.current?.click()}
                className="px-3 py-2 rounded-lg bg-white hover:bg-[#F1F5F9] border border-[#CBD5E1] text-[#334155] text-sm font-semibold flex items-center gap-1.5"
              >
                <Upload className="w-4 h-4" />
                匯入 JSON
              </button>
              <button
                onClick={handleExportJson}
                className="px-3 py-2 rounded-lg bg-white hover:bg-[#F1F5F9] border border-[#CBD5E1] text-[#334155] text-sm font-semibold flex items-center gap-1.5"
              >
                <Download className="w-4 h-4" />
                匯出 JSON
              </button>
              <button
                onClick={addEditQuestion}
                className="px-3 py-2 rounded-lg bg-[#2C424E] hover:bg-[#1E313B] text-white text-sm font-semibold flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                新增題目
              </button>
              <button
                onClick={handleSaveBank}
                disabled={savingBank}
                className="px-4 py-2 rounded-lg bg-[#8B261D] hover:bg-[#701E17] disabled:opacity-60 text-white text-sm font-bold flex items-center gap-1.5"
              >
                <Save className="w-4 h-4" />
                {savingBank ? '儲存中...' : '儲存至雲端'}
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {editingQuestions.map((q, qIdx) => (
              <div
                key={q.id || qIdx}
                className="bg-white border border-[#C9A8A4] rounded-xl p-5 shadow-sm space-y-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="px-3 py-1 rounded bg-[#F5E8E7] text-[#8B261D] text-sm font-bold">
                    第 {qIdx + 1} 題
                  </span>
                  <div className="flex items-center gap-3">
                    <label className="flex items-center gap-1.5 text-sm text-[#475569] font-medium">
                      <Clock className="w-4 h-4 text-[#8B261D]" />
                      限時
                      <input
                        type="number"
                        min={5}
                        max={180}
                        value={q.timeLimit || 20}
                        onChange={(e) =>
                          updateEditQuestion(qIdx, 'timeLimit', Number(e.target.value) || 20)
                        }
                        className="w-16 px-2 py-1 border border-[#CBD5E1] rounded text-center text-[#1E293B]"
                      />
                      秒
                    </label>
                    <button
                      onClick={() => removeEditQuestion(qIdx)}
                      className="p-1.5 rounded text-[#B91C1C] hover:bg-[#FEE2E2]"
                      title="刪除此題"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <textarea
                  rows={2}
                  value={q.text}
                  onChange={(e) => updateEditQuestion(qIdx, 'text', e.target.value)}
                  placeholder="輸入題目內容..."
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#F8FAFC] border border-[#CBD5E1] focus:border-[#8B261D] outline-none text-[#1E293B] font-medium"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {q.options.map((opt, optIdx) => {
                    const isAns = q.correctIndex === optIdx;
                    return (
                      <div
                        key={optIdx}
                        className={`flex items-center gap-2 p-2 rounded-lg border ${
                          isAns
                            ? 'bg-[#EEF5F0] border-[#456D51]'
                            : 'bg-[#F8FAFC] border-[#CBD5E1]'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => updateEditQuestion(qIdx, 'correctIndex', optIdx)}
                          className={`w-8 h-8 rounded-md font-bold text-sm shrink-0 flex items-center justify-center transition ${
                            isAns
                              ? 'bg-[#214D2F] text-white'
                              : 'bg-[#E2E8F0] text-[#334155] hover:bg-[#CBD5E1]'
                          }`}
                          title="設為正確答案"
                        >
                          {OPTION_LABELS[optIdx]}
                        </button>
                        <input
                          type="text"
                          value={opt}
                          onChange={(e) => updateEditOption(qIdx, optIdx, e.target.value)}
                          className="flex-1 bg-transparent outline-none text-sm font-medium text-[#1E293B]"
                        />
                        {isAns && (
                          <CheckCircle2 className="w-4 h-4 text-[#214D2F] shrink-0" />
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div className="flex items-center gap-2 bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg px-3 py-2">
                    <ImageIcon className="w-4 h-4 text-[#64748B] shrink-0" />
                    <input
                      type="url"
                      value={q.imageUrl || ''}
                      onChange={(e) => updateEditQuestion(qIdx, 'imageUrl', e.target.value)}
                      placeholder="圖片網址（選填）"
                      className="flex-1 bg-transparent outline-none text-xs text-[#1E293B]"
                    />
                  </div>
                  <div className="flex items-center gap-2 bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg px-3 py-2">
                    <Video className="w-4 h-4 text-[#64748B] shrink-0" />
                    <input
                      type="url"
                      value={q.videoUrl || ''}
                      onChange={(e) => updateEditQuestion(qIdx, 'videoUrl', e.target.value)}
                      placeholder="YouTube 或 MP4 影片網址（選填）"
                      className="flex-1 bg-transparent outline-none text-xs text-[#1E293B]"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </main>
      )}

      {/* ==================== 3. 主持人投影端（16:9 寬螢幕比例） ==================== */}
      {mode === 'host' && roomData && (
        <main className="flex-1 w-full max-w-[1600px] mx-auto px-4 sm:px-6 py-4 flex flex-col justify-center">
          <div className="w-full aspect-video max-h-[calc(100vh-100px)] flex flex-col justify-between gap-4">
            {/* 大廳等待中 */}
            {roomData.status === 'lobby' && (
              <div className="flex-1 grid grid-cols-1 lg:grid-cols-5 gap-6 items-stretch min-h-0">
                <div className="lg:col-span-2 bg-white border border-[#C9A8A4] rounded-xl p-6 text-center shadow-sm flex flex-col justify-center gap-4">
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-[#8B261D]">掃描 QR Code 或輸入 PIN 加入</p>
                    <div className="flex items-center justify-center gap-3">
                      <span className="text-5xl font-mono font-extrabold tracking-[0.15em] text-[#1E293B]">
                        {roomPin}
                      </span>
                      <button
                        onClick={() => copyText(roomPin, 'pin')}
                        className="p-2 rounded-lg bg-[#F5E8E7] hover:bg-[#EAD4D2] text-[#8B261D]"
                        title="複製 PIN 碼"
                      >
                        {copiedPin ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
                      </button>
                    </div>
                  </div>

                  {qrImageUrl && (
                    <div className="flex flex-col items-center gap-2">
                      <button
                        onClick={() => setShowQrModal(true)}
                        className="p-2 bg-white border-2 border-[#8B261D]/30 rounded-xl hover:border-[#8B261D] transition shadow-sm"
                        title="點擊放大 QR Code"
                      >
                        <img src={qrImageUrl} alt="房間 QR Code" className="w-48 h-48 object-contain" />
                      </button>
                      <button
                        onClick={() => copyText(joinUrl, 'link')}
                        className="text-xs font-semibold text-[#2C424E] hover:underline flex items-center gap-1"
                      >
                        <Link2 className="w-3.5 h-3.5" />
                        {copiedLink ? '已複製加入連結' : '複製學員加入連結'}
                      </button>
                    </div>
                  )}
                </div>

                <div className="lg:col-span-3 bg-white border border-[#C9A8A4] rounded-xl p-6 shadow-sm flex flex-col justify-between min-h-0">
                  <div className="space-y-4 overflow-hidden flex flex-col flex-1">
                    <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
                      <h2 className="text-xl font-bold text-[#1E293B] flex items-center gap-2">
                        <Users className="w-5 h-5 text-[#8B261D]" />
                        已加入學員（{players.length} 人）
                      </h2>
                      <span className="text-sm font-medium text-[#64748B]">
                        共 {roomData.questions?.length || 0} 題
                      </span>
                    </div>

                    {players.length === 0 ? (
                      <div className="flex-1 flex items-center justify-center text-[#64748B] text-base">
                        等待學員掃碼加入大廳中...
                      </div>
                    ) : (
                      <div className="flex flex-wrap gap-2.5 overflow-y-auto content-start py-1">
                        {players.map((p) => (
                          <span
                            key={p.id}
                            className="px-4 py-2 rounded-lg bg-[#F5E8E7] border border-[#D4B0AC] text-[#1E293B] font-bold text-base shadow-sm"
                          >
                            {p.nickname}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="pt-4 border-t border-[#E2E8F0] flex justify-end">
                    <button
                      onClick={handleStartQuiz}
                      className="px-8 py-3.5 rounded-xl bg-[#8B261D] hover:bg-[#701E17] text-white text-lg font-bold flex items-center gap-2 shadow-md transition"
                    >
                      <Play className="w-5 h-5" />
                      開始作答
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* 進行中 / 公布答案 */}
            {(roomData.status === 'question' || roomData.status === 'reveal') && currentQuestion && (
              <div className="flex-1 flex flex-col justify-between gap-4 min-h-0">
                {/* 狀態列 */}
                <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-[#C9A8A4] rounded-xl px-5 py-3 shadow-sm">
                  <div className="flex items-center gap-3">
                    <span className="px-3 py-1 rounded bg-[#F5E8E7] border border-[#D4B0AC] text-[#8B261D] text-sm font-bold">
                      第 {(roomData.currentQuestionIndex || 0) + 1} / {roomData.questions.length} 題
                    </span>
                    <span className="font-mono font-bold text-[#334155] text-sm">
                      PIN：{roomPin}
                    </span>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1.5 text-sm font-bold text-[#2C424E]">
                      <Users className="w-4 h-4" />
                      已作答 {answerStats.totalAnswered} / {players.length}
                    </div>
                    {roomData.status === 'question' && (
                      <div
                        className={`px-3.5 py-1 rounded-full font-mono font-bold text-base flex items-center gap-1.5 ${
                          timeLeft <= 5
                            ? 'bg-[#FEE2E2] text-[#991B1B] border border-[#F87171]'
                            : 'bg-[#FEF3C7] text-[#92400E] border border-[#F59E0B]'
                        }`}
                      >
                        <Clock className="w-4 h-4" />
                        {timeLeft}s
                      </div>
                    )}
                  </div>
                </div>

                {/* 題目卡片 */}
                <div className="bg-white border border-[#C9A8A4] rounded-xl px-6 py-5 shadow-sm flex flex-col justify-center items-center text-center gap-2">
                  <h2 className="text-2xl sm:text-3xl font-bold text-[#1E293B] leading-snug">
                    {currentQuestion.text}
                  </h2>
                  {renderMedia(currentQuestion)}
                </div>

                {/* A / B / C / D 選項（高對比 LIFIPS 色系） */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1 min-h-0">
                  {currentQuestion.options.map((opt, idx) => {
                    const style = OPTION_STYLES[idx];
                    const isCorrect = idx === currentQuestion.correctIndex;
                    const count = answerStats.counts[idx] || 0;
                    const pct =
                      answerStats.totalAnswered > 0
                        ? Math.round((count / answerStats.totalAnswered) * 100)
                        : 0;
                    const dimmed = roomData.status === 'reveal' && !isCorrect;

                    return (
                      <div
                        key={idx}
                        className={`relative rounded-xl border-2 px-5 py-4 flex items-center justify-between gap-4 shadow-sm transition overflow-hidden ${style.bg} ${style.border} ${
                          dimmed ? 'opacity-45' : 'opacity-100'
                        }`}
                      >
                        {roomData.status === 'reveal' && (
                          <div
                            className={`absolute left-0 top-0 bottom-0 opacity-30 ${style.bar}`}
                            style={{ width: `${pct}%` }}
                          />
                        )}
                        <div className="relative z-10 flex items-center gap-4 min-w-0">
                          <span
                            className={`w-11 h-11 rounded-lg font-extrabold text-xl flex items-center justify-center shrink-0 shadow-sm ${style.badge}`}
                          >
                            {OPTION_LABELS[idx]}
                          </span>
                          <span className={`text-lg sm:text-xl font-bold leading-snug ${style.text}`}>
                            {opt}
                          </span>
                        </div>

                        {roomData.status === 'reveal' && (
                          <div className="relative z-10 flex items-center gap-2 shrink-0">
                            <span className="px-2.5 py-1 rounded bg-white/85 text-[#1E293B] font-bold text-sm shadow-sm">
                              {count} 人 ({pct}%)
                            </span>
                            {isCorrect && (
                              <CheckCircle2 className="w-7 h-7 text-[#14532D] fill-white" />
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* 底部操作列 */}
                <div className="flex items-center justify-end gap-3">
                  {roomData.status === 'question' ? (
                    <button
                      onClick={handleRevealAnswer}
                      className="px-6 py-3 rounded-xl bg-[#9A6B12] hover:bg-[#7D570F] text-white font-bold flex items-center gap-2 shadow-sm transition"
                    >
                      公布答案與統計
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  ) : (
                    <button
                      onClick={handleNextQuestion}
                      className="px-6 py-3 rounded-xl bg-[#8B261D] hover:bg-[#701E17] text-white font-bold flex items-center gap-2 shadow-sm transition"
                    >
                      {(roomData.currentQuestionIndex || 0) + 1 >= roomData.questions.length
                        ? '查看最終排行榜'
                        : '下一題'}
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* 最終排行榜 */}
            {roomData.status === 'finished' && (
              <div className="flex-1 w-full bg-white border border-[#C9A8A4] rounded-xl p-6 sm:p-8 shadow-sm flex flex-col justify-between gap-6 overflow-y-auto">
                <div className="text-center space-y-2">
                  <Trophy className="w-14 h-14 text-[#9A6B12] mx-auto" />
                  <h2 className="text-3xl font-extrabold text-[#1E293B]">最終排行榜</h2>
                  <p className="text-[#475569] font-medium">
                    感謝所有學員參與本次溫故知新工作坊
                  </p>
                </div>

                <div className="max-w-3xl w-full mx-auto space-y-2.5 flex-1">
                  {players.length === 0 ? (
                    <p className="text-center text-[#64748B]">尚無學員紀錄</p>
                  ) : (
                    players.slice(0, 10).map((p, idx) => (
                      <div
                        key={p.id}
                        className={`flex items-center justify-between px-5 py-3 rounded-xl border ${
                          idx === 0
                            ? 'bg-[#FDF4DC] border-[#D9A94E]'
                            : idx === 1
                            ? 'bg-[#EBF1F4] border-[#8299A5]'
                            : idx === 2
                            ? 'bg-[#F5E8E7] border-[#C9A8A4]'
                            : 'bg-[#F8FAFC] border-[#CBD5E1]'
                        }`}
                      >
                        <div className="flex items-center gap-4">
                          <span className="w-8 h-8 rounded-full bg-[#1E293B] text-white font-bold text-sm flex items-center justify-center">
                            {idx + 1}
                          </span>
                          <span className="text-lg font-bold text-[#1E293B]">
                            {p.nickname}
                          </span>
                        </div>
                        <span className="text-xl font-mono font-extrabold text-[#8B261D]">
                          {p.score || 0} 分
                        </span>
                      </div>
                    ))
                  )}
                </div>

                <div className="flex justify-center">
                  <button
                    onClick={handleCloseRoom}
                    className="px-6 py-3 rounded-lg bg-[#8B261D] hover:bg-[#701E17] text-white font-semibold flex items-center gap-2 transition shadow-sm"
                  >
                    <RotateCcw className="w-4 h-4" />
                    結束並返回首頁
                  </button>
                </div>
              </div>
            )}
          </div>
        </main>
      )}

      {/* ==================== 4. 學員作答畫面 ==================== */}
      {mode === 'player' && roomData && (
        <main className="flex-1 max-w-xl w-full mx-auto px-4 py-6 flex flex-col justify-center gap-5">
          {/* 學員狀態條 */}
          <div className="bg-white border border-[#C9A8A4] rounded-xl px-4 py-3 flex items-center justify-between shadow-sm">
            <div>
              <p className="text-xs font-bold text-[#64748B]">學員</p>
              <p className="text-base font-bold text-[#1E293B]">{myPlayer?.nickname || nicknameInput}</p>
            </div>
            <div className="text-right">
              <p className="text-xs font-bold text-[#64748B]">目前得分</p>
              <p className="text-lg font-mono font-extrabold text-[#8B261D]">
                {myPlayer?.score || 0} 分
              </p>
            </div>
          </div>

          {/* 大廳等待中 */}
          {roomData.status === 'lobby' && (
            <div className="bg-white border border-[#C9A8A4] rounded-xl p-8 text-center shadow-sm space-y-4">
              <Sparkles className="w-12 h-12 text-[#8B261D] mx-auto" />
              <h2 className="text-2xl font-bold text-[#1E293B]">已成功加入大廳！</h2>
              <p className="text-[#475569] text-sm">
                請留意投影螢幕，等待主持人開始測驗。
              </p>
              <div className="inline-block px-4 py-2 rounded-lg bg-[#F5E8E7] text-[#8B261D] font-mono font-bold text-lg">
                PIN：{roomPin}
              </div>
            </div>
          )}

          {/* 作答中（顯示 A/B/C/D + 文字答案） */}
          {roomData.status === 'question' && currentQuestion && (
            <div className="space-y-4">
              <div className="bg-white border border-[#C9A8A4] rounded-xl p-5 shadow-sm space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold px-2.5 py-1 rounded bg-[#F5E8E7] text-[#8B261D]">
                    第 {(roomData.currentQuestionIndex || 0) + 1} / {roomData.questions.length} 題
                  </span>
                  <span className="text-sm font-mono font-bold text-[#92400E] flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    {timeLeft}s
                  </span>
                </div>
                <h2 className="text-lg font-bold text-[#1E293B] leading-snug pt-1">
                  {currentQuestion.text}
                </h2>
              </div>

              {playerSelectedIndex !== null ? (
                <div className="bg-white border border-[#C9A8A4] rounded-xl p-8 text-center shadow-sm space-y-3">
                  <CheckCircle2 className="w-12 h-12 text-[#214D2F] mx-auto" />
                  <h3 className="text-xl font-bold text-[#1E293B]">
                    已提交選項 {OPTION_LABELS[playerSelectedIndex]}
                  </h3>
                  <p className="text-sm text-[#475569] font-medium">
                    {currentQuestion.options[playerSelectedIndex]}
                  </p>
                  <p className="text-xs text-[#64748B] pt-2">
                    請等待主持人公布答案...
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {currentQuestion.options.map((opt, idx) => {
                    const style = OPTION_STYLES[idx];
                    return (
                      <button
                        key={idx}
                        onClick={() => handleSubmitAnswer(idx)}
                        className={`w-full text-left rounded-xl border-2 px-4 py-4 flex items-center gap-3.5 shadow-sm active:scale-[0.99] transition ${style.bg} ${style.hover} ${style.border}`}
                      >
                        <span
                          className={`w-10 h-10 rounded-lg font-extrabold text-lg flex items-center justify-center shrink-0 shadow-sm ${style.badge}`}
                        >
                          {OPTION_LABELS[idx]}
                        </span>
                        <span className={`text-base font-bold leading-snug ${style.text}`}>
                          {opt}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* 公布答案 */}
          {roomData.status === 'reveal' && currentQuestion && (
            <div className="bg-white border border-[#C9A8A4] rounded-xl p-7 text-center shadow-sm space-y-4">
              {myCurrentAnswer?.isCorrect ? (
                <>
                  <CheckCircle2 className="w-14 h-14 text-[#214D2F] mx-auto" />
                  <h2 className="text-2xl font-extrabold text-[#214D2F]">答對了！</h2>
                  <p className="text-lg font-bold text-[#8B261D]">
                    +{myCurrentAnswer.points} 分
                  </p>
                </>
              ) : (
                <>
                  <XCircle className="w-14 h-14 text-[#991B1B] mx-auto" />
                  <h2 className="text-2xl font-extrabold text-[#991B1B]">
                    {myCurrentAnswer ? '答錯了' : '本題未作答'}
                  </h2>
                </>
              )}
              <div className="bg-[#EEF5F0] border border-[#77A384] rounded-lg px-4 py-3 text-left">
                <p className="text-xs font-bold text-[#214D2F]">正確答案</p>
                <p className="text-base font-bold text-[#1E293B] mt-0.5">
                  {OPTION_LABELS[currentQuestion.correctIndex]}.{' '}
                  {currentQuestion.options[currentQuestion.correctIndex]}
                </p>
              </div>
              <p className="text-xs text-[#64748B]">目前排名：第 {myRank || '-'} 名</p>
            </div>
          )}

          {/* 測驗結束 */}
          {roomData.status === 'finished' && (
            <div className="bg-white border border-[#C9A8A4] rounded-xl p-8 text-center shadow-sm space-y-4">
              <Trophy className="w-14 h-14 text-[#9A6B12] mx-auto" />
              <h2 className="text-2xl font-extrabold text-[#1E293B]">測驗結束</h2>
              <p className="text-[#475569] text-sm">
                感謝參與溫故知新工作坊！
              </p>
              <div className="bg-[#F5E8E7] border border-[#D4B0AC] rounded-xl p-4 space-y-1">
                <p className="text-sm font-bold text-[#8B261D]">最終排名</p>
                <p className="text-3xl font-extrabold text-[#1E293B]">
                  第 {myRank || '-'} 名
                </p>
                <p className="text-lg font-mono font-bold text-[#8B261D]">
                  總分：{myPlayer?.score || 0} 分
                </p>
              </div>
              <button
                onClick={handleLeaveAsPlayer}
                className="w-full py-3 rounded-lg bg-[#8B261D] hover:bg-[#701E17] text-white font-bold transition"
              >
                返回首頁
              </button>
            </div>
          )}
        </main>
      )}

      {/* QR Code 放大視窗 */}
      {showQrModal && qrImageUrl && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          onClick={() => setShowQrModal(false)}
        >
          <div
            className="bg-white rounded-2xl p-6 max-w-md w-full text-center space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#1E293B] flex items-center gap-2">
                <QrCode className="w-5 h-5 text-[#8B261D]" />
                掃描加入房間
              </h3>
              <button
                onClick={() => setShowQrModal(false)}
                className="p-1 rounded hover:bg-[#F1F5F9]"
              >
                <X className="w-5 h-5 text-[#475569]" />
              </button>
            </div>
            <img src={qrImageUrl} alt="放大 QR Code" className="w-72 h-72 mx-auto object-contain" />
            <p className="text-3xl font-mono font-extrabold tracking-[0.2em] text-[#8B261D]">
              {roomPin}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}