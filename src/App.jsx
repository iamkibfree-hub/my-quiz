import React, { useState, useEffect, useRef, useMemo } from 'react';
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, signInAnonymously, onAuthStateChanged } from 'firebase/auth';
import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  updateDoc,
  onSnapshot,
  collection,
  getDocs,
  deleteDoc,
  serverTimestamp
} from 'firebase/firestore';
import {
  Shield,
  Play,
  Users,
  Clock,
  CheckCircle2,
  XCircle,
  Trophy,
  Copy,
  Check,
  QrCode,
  ArrowRight,
  RotateCcw,
  Edit3,
  Plus,
  Trash2,
  Save,
  Download,
  Upload,
  Monitor,
  Smartphone,
  ChevronRight,
  LogOut,
  Video,
  Image as ImageIcon,
  AlertCircle,
  Sparkles,
  X
} from 'lucide-react';

// Firebase 設定（已填入你的專案設定）
const firebaseConfig = {
  apiKey: "AIzaSyBt278IDlD39NW4mZ1jH7KPhTB4rU1gm2s",
  authDomain: "fire-safety-quiz-981fd.firebaseapp.com",
  projectId: "fire-safety-quiz-981fd",
  storageBucket: "fire-safety-quiz-981fd.firebasestorage.app",
  messagingSenderId: "28444568509",
  appId: "1:28444568509:web:ba4bf73876f3e25128c0d4",
  measurementId: "G-S44DGD4FT8"
};

// 避免重複初始化 Firebase
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// Firestore 集合名稱
const ROOMS_COL = 'quiz_rooms';
const BANK_DOC_ID = 'default_fire_safety_bank';
const BANK_COL = 'quiz_banks';

// 預設選項視覺樣式
const OPTION_STYLES = [
  {
    bg: 'bg-rose-600 hover:bg-rose-500 border-rose-400/50',
    badge: 'bg-rose-800/70 text-rose-100',
    label: 'A'
  },
  {
    bg: 'bg-blue-600 hover:bg-blue-500 border-blue-400/50',
    badge: 'bg-blue-800/70 text-blue-100',
    label: 'B'
  },
  {
    bg: 'bg-amber-600 hover:bg-amber-500 border-amber-400/50',
    badge: 'bg-amber-800/70 text-amber-100',
    label: 'C'
  },
  {
    bg: 'bg-emerald-600 hover:bg-emerald-500 border-emerald-400/50',
    badge: 'bg-emerald-800/70 text-emerald-100',
    label: 'D'
  }
];

// 預設 10 題專業消防安全訓練範本
const DEFAULT_QUESTIONS = [
  {
    id: 'q1',
    question: '使用手提滅火筒滅火時，正確的操作口訣（PASS 原則）第一步是什麼？',
    options: ['拉開安全插銷 (Pull)', '對準火源根部 (Aim)', '壓下手柄 (Squeeze)', '左右掃射 (Sweep)'],
    correctIndex: 0,
    timeLimit: 20,
    mediaType: 'none',
    mediaUrl: '',
    explanation: 'PASS 原則為：Pull（拉開插銷）、Aim（對準火源根部）、Squeeze（壓下手柄）、Sweep（左右掃射）。'
  },
  {
    id: 'q2',
    question: '發生油類火災（如廚房油鍋起火）時，絕對不可以使用哪一種滅火方式？',
    options: ['蓋上鍋蓋隔絕空氣', '使用滅火毯', '直接用水潑滅', '使用乾粉或二氧化碳滅火筒'],
    correctIndex: 2,
    timeLimit: 20,
    mediaType: 'none',
    mediaUrl: '',
    explanation: '油比水輕且沸點高，直接潑水會使熱油四濺並迅速汽化爆燃，導致火勢劇烈擴大。'
  },
  {
    id: 'q3',
    question: '火警逃生時，若室內充滿濃煙，應採取何種姿勢移動？',
    options: ['直立快跑', '低姿勢沿牆邊爬行或彎腰', '原地站立等待', '跳窗逃生'],
    correctIndex: 1,
    timeLimit: 20,
    mediaType: 'none',
    mediaUrl: '',
    explanation: '濃煙與有毒氣體會向上浮升，接近地面的空氣相對較清晰且溫度較低。'
  },
  {
    id: 'q4',
    question: '在火警疏散過程中，是否可以搭乘一般升降機（電梯）？',
    options: ['可以，速度較快', '視情況而定', '絕對不可以', '只有高層住戶可以'],
    correctIndex: 2,
    timeLimit: 15,
    mediaType: 'none',
    mediaUrl: '',
    explanation: '火警時可能隨時斷電導致困在電梯內，且電梯井容易形成煙囪效應吸入濃煙。'
  },
  {
    id: 'q5',
    question: '開啟逃生門前，應先用手背輕觸門板與門把，這是為了確認什麼？',
    options: ['門是否上鎖', '門後是否有高溫火勢', '門的材質', '是否有灰塵'],
    correctIndex: 1,
    timeLimit: 20,
    mediaType: 'none',
    mediaUrl: '',
    explanation: '若門板或門把發燙，代表門外可能已有猛烈火勢，此時不應貿然開門，應改走其他出口或就地避難求救。'
  },
  {
    id: 'q6',
    question: '燃燒三要素除了「可燃物」與「熱能（溫度）」之外，還需要哪一項？',
    options: ['水分', '二氧化碳', '助燃物（氧氣）', '氮氣'],
    correctIndex: 2,
    timeLimit: 20,
    mediaType: 'none',
    mediaUrl: '',
    explanation: '滅火的基本原理就是移除燃燒三要素（可燃物、氧氣、熱能）中的任何一項。'
  },
  {
    id: 'q7',
    question: '在香港遇有火警需要緊急救援時，應撥打哪一個緊急電話號碼？',
    options: ['119', '999', '110', '911'],
    correctIndex: 1,
    timeLimit: 15,
    mediaType: 'none',
    mediaUrl: '',
    explanation: '香港的統一緊急求助電話為 999，接通後請保持冷靜並清楚說明地點與火警情況。'
  },
  {
    id: 'q8',
    question: '電器設備起火且尚未切斷電源時，最適合使用哪一類滅火筒？',
    options: ['水型滅火筒', '泡沫滅火筒', '二氧化碳 (CO2) 滅火筒', '濕毛巾拍打'],
    correctIndex: 2,
    timeLimit: 20,
    mediaType: 'none',
    mediaUrl: '',
    explanation: '二氧化碳不導電且滅火後不留殘渣，適合用於帶電設備火災。'
  },
  {
    id: 'q9',
    question: '當衣物不幸著火時，應立即採取「停、躺、滾」動作，其主要目的是？',
    options: ['讓火勢變慢', '隔絕氧氣壓滅火焰', '方便他人拍照記錄', '避免弄髒衣服'],
    correctIndex: 1,
    timeLimit: 20,
    mediaType: 'none',
    mediaUrl: '',
    explanation: '切勿奔跑（會助長風勢與火勢），應立即停下、躺下並雙手掩面來回翻滾以隔絕氧氣。'
  },
  {
    id: 'q10',
    question: '室內自動灑水系統的玻璃感溫球在達到指定溫度時會如何運作？',
    options: ['發出警報聲但不會噴水', '玻璃球受熱破裂並自動噴水', '自動關閉電源', '通知管理處手動開啟'],
    correctIndex: 1,
    timeLimit: 20,
    mediaType: 'none',
    mediaUrl: '',
    explanation: '感溫玻璃球內的液體受熱膨脹使球體破裂，水壓隨即開啟灑水頭進行初期滅火。'
  }
];

// 工具函式：產生 6 位數隨機 PIN 碼
function generateRoomPin() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// 工具函式：解析 YouTube 嵌入式網址
function getYouTubeEmbedUrl(url) {
  if (!url) return null;
  try {
    const regExp = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/;
    const match = url.match(regExp);
    if (match && match[1]) {
      return `https://www.youtube.com/embed/${match[1]}?rel=0&modestbranding=1`;
    }
  } catch {
    return null;
  }
  return null;
}

// 工具函式：同步從網址讀取 ?pin=XXXXXX 或 #?pin=XXXXXX
function readPinFromUrl() {
  if (typeof window === 'undefined') return '';
  try {
    const searchParams = new URLSearchParams(window.location.search);
    const pinFromSearch = searchParams.get('pin');
    if (pinFromSearch && /^\d{6}$/.test(pinFromSearch)) {
      return pinFromSearch;
    }
    const hash = window.location.hash || '';
    const queryIndex = hash.indexOf('?');
    if (queryIndex !== -1) {
      const hashParams = new URLSearchParams(hash.slice(queryIndex + 1));
      const pinFromHash = hashParams.get('pin');
      if (pinFromHash && /^\d{6}$/.test(pinFromHash)) {
        return pinFromHash;
      }
    }
  } catch (err) {
    console.error('解析網址 PIN 參數失敗:', err);
  }
  return '';
}

// 媒體渲染元件
function QuestionMedia({ mediaType, mediaUrl }) {
  if (!mediaUrl || mediaType === 'none') return null;

  if (mediaType === 'image') {
    return (
      <div className="w-full max-w-2xl mx-auto my-4 rounded-xl overflow-hidden border border-slate-700 bg-slate-950/60">
        <img
          src={mediaUrl}
          alt="題目配圖"
          className="w-full max-h-72 object-contain mx-auto"
        />
      </div>
    );
  }

  if (mediaType === 'youtube') {
    const embedUrl = getYouTubeEmbedUrl(mediaUrl);
    if (!embedUrl) return null;
    return (
      <div className="w-full max-w-2xl mx-auto my-4 aspect-video rounded-xl overflow-hidden border border-slate-700 bg-black">
        <iframe
          src={embedUrl}
          title="題目影片"
          className="w-full h-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    );
  }

  if (mediaType === 'mp4') {
    return (
      <div className="w-full max-w-2xl mx-auto my-4 rounded-xl overflow-hidden border border-slate-700 bg-black">
        <video src={mediaUrl} controls className="w-full max-h-72 mx-auto" />
      </div>
    );
  }

  return null;
}

export default function App() {
  // 同步判斷是否從 QR Code 掃描進入（第一幀即生效，絕不閃爍顯示主持人選項）
  const [initialPin] = useState(() => readPinFromUrl());
  const [isJoinedViaQr] = useState(() => Boolean(readPinFromUrl()));

  // 核心模式：'home' | 'editor' | 'host' | 'player'
  const [mode, setMode] = useState('home');
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);

  // 全域提示訊息（取代 alert）
  const [toast, setToast] = useState(null);
  const showToast = (message, type = 'info') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3200);
  };

  // 題庫狀態
  const [questions, setQuestions] = useState(DEFAULT_QUESTIONS);
  const [isSavingBank, setIsSavingBank] = useState(false);

  // 房間與連線狀態
  const [roomPin, setRoomPin] = useState('');
  const [roomData, setRoomData] = useState(null);
  const [players, setPlayers] = useState([]);
  const [isBusy, setIsBusy] = useState(false);

  // 學員輸入狀態
  const [joinPinInput, setJoinPinInput] = useState(initialPin);
  const [nicknameInput, setNicknameInput] = useState('');
  const [playerDocId, setPlayerDocId] = useState(null);
  const [playerSelectedIndex, setPlayerSelectedIndex] = useState(null);
  const [playerAnsweredAt, setPlayerAnsweredAt] = useState(null);
  const [playerLastEarned, setPlayerLastEarned] = useState(0);

  // 主持人輔助狀態
  const [timeLeft, setTimeLeft] = useState(0);
  const [copiedPin, setCopiedPin] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [showQrModal, setShowQrModal] = useState(false);

  const nicknameRef = useRef(null);
  const jsonImportRef = useRef(null);

  // 1. 初始化匿名登入
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        setAuthReady(true);
      } else {
        try {
          const cred = await signInAnonymously(auth);
          setUser(cred.user);
        } catch (err) {
          console.error('匿名登入失敗:', err);
          showToast('Firebase 匿名登入失敗，請確認後台已啟用 Anonymous 登入', 'error');
        } finally {
          setAuthReady(true);
        }
      }
    });
    return () => unsub();
  }, []);

  // 2. 從雲端載入已儲存的題庫（若存在）
  useEffect(() => {
    if (!authReady || !user) return;
    const loadBank = async () => {
      try {
        const snap = await getDoc(doc(db, BANK_COL, BANK_DOC_ID));
        if (snap.exists() && Array.isArray(snap.data().questions) && snap.data().questions.length > 0) {
          setQuestions(snap.data().questions);
        }
      } catch (err) {
        console.error('讀取題庫失敗（將使用預設範本）:', err);
      }
    };
    loadBank();
  }, [authReady, user]);

  // 3. 若由 QR Code 進入，自動聚焦暱稱輸入框
  useEffect(() => {
    if (isJoinedViaQr && mode === 'home') {
      const timer = setTimeout(() => {
        nicknameRef.current?.focus();
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [isJoinedViaQr, mode]);

  // 4. 監聽房間資料與學員清單
  useEffect(() => {
    if (!roomPin || (mode !== 'host' && mode !== 'player')) return;

    const roomRef = doc(db, ROOMS_COL, roomPin);
    const unsubRoom = onSnapshot(
      roomRef,
      (snap) => {
        if (!snap.exists()) {
          showToast('房間已關閉或不存在', 'error');
          setRoomData(null);
          setMode('home');
          return;
        }
        setRoomData(snap.data());
      },
      (err) => {
        console.error('監聽房間失敗:', err);
      }
    );

    const playersRef = collection(db, ROOMS_COL, roomPin, 'players');
    const unsubPlayers = onSnapshot(
      playersRef,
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

  // 5. 當題號切換時重置學員端作答狀態
  const currentQuestionIndex = roomData?.currentQuestionIndex ?? 0;
  useEffect(() => {
    if (mode === 'player') {
      setPlayerSelectedIndex(null);
      setPlayerAnsweredAt(null);
      setPlayerLastEarned(0);
    }
  }, [currentQuestionIndex, roomData?.status, mode]);

  // 6. 倒數計時器
  useEffect(() => {
    if (roomData?.status !== 'question' || !roomData?.questionStartedAt) {
      setTimeLeft(0);
      return;
    }

    const currentQ = roomData.questions?.[roomData.currentQuestionIndex];
    const limit = currentQ?.timeLimit || 20;

    const tick = () => {
      const elapsedSec = (Date.now() - roomData.questionStartedAt) / 1000;
      const remain = Math.max(0, Math.ceil(limit - elapsedSec));
      setTimeLeft(remain);
    };

    tick();
    const timer = setInterval(tick, 250);
    return () => clearInterval(timer);
  }, [roomData?.status, roomData?.questionStartedAt, roomData?.currentQuestionIndex, roomData?.questions]);

  // 計算當前題目物件
  const currentQuestion = useMemo(() => {
    if (!roomData?.questions?.length) return null;
    return roomData.questions[roomData.currentQuestionIndex] || null;
  }, [roomData]);

  // 產生加入網址與 QR Code 圖片網址
  const joinUrl = useMemo(() => {
    if (typeof window === 'undefined' || !roomPin) return '';
    return `${window.location.origin}${window.location.pathname}?pin=${roomPin}`;
  }, [roomPin]);

  const qrImageUrl = useMemo(() => {
    if (!joinUrl) return '';
    return `https://api.qrserver.com/v1/create-qr-code/?size=320x320&data=${encodeURIComponent(joinUrl)}`;
  }, [joinUrl]);

  // 統計當前題目作答分佈
  const answerStats = useMemo(() => {
    const counts = [0, 0, 0, 0];
    let answeredCount = 0;
    players.forEach((p) => {
      if (p.lastAnswerQuestionIndex === currentQuestionIndex && typeof p.lastAnswerIndex === 'number') {
        if (p.lastAnswerIndex >= 0 && p.lastAnswerIndex < 4) {
          counts[p.lastAnswerIndex] += 1;
          answeredCount += 1;
        }
      }
    });
    return { counts, answeredCount };
  }, [players, currentQuestionIndex]);

  // 取得自己這位學員的即時資料
  const me = useMemo(() => {
    if (!playerDocId) return null;
    return players.find((p) => p.id === playerDocId) || null;
  }, [players, playerDocId]);

  const myRank = useMemo(() => {
    if (!playerDocId) return null;
    const idx = players.findIndex((p) => p.id === playerDocId);
    return idx >= 0 ? idx + 1 : null;
  }, [players, playerDocId]);

  // ========== 主持人操作函式 ==========
  const handleCreateRoom = async () => {
    if (!authReady || !user) {
      showToast('正在連線 Firebase，請稍候再試', 'info');
      return;
    }
    if (!questions.length) {
      showToast('題庫為空，請先新增題目', 'error');
      return;
    }

    setIsBusy(true);
    try {
      const pin = generateRoomPin();
      await setDoc(doc(db, ROOMS_COL, pin), {
        pin,
        hostUid: user.uid,
        status: 'lobby',
        currentQuestionIndex: 0,
        questionStartedAt: null,
        questions,
        createdAt: serverTimestamp()
      });
      setRoomPin(pin);
      setMode('host');
      showToast(`已成功建立房間：${pin}`, 'success');
    } catch (err) {
      console.error('建立房間失敗:', err);
      showToast('建立房間失敗，請檢查 Firebase Firestore 規則與網路連線', 'error');
    } finally {
      setIsBusy(false);
    }
  };

  const handleStartQuiz = async () => {
    if (!roomPin) return;
    try {
      await updateDoc(doc(db, ROOMS_COL, roomPin), {
        status: 'question',
        currentQuestionIndex: 0,
        questionStartedAt: Date.now()
      });
    } catch (err) {
      console.error('開始測驗失敗:', err);
      showToast('無法開始測驗，請重試', 'error');
    }
  };

  const handleRevealAnswer = async () => {
    if (!roomPin) return;
    try {
      await updateDoc(doc(db, ROOMS_COL, roomPin), {
        status: 'reveal'
      });
    } catch (err) {
      console.error('公布答案失敗:', err);
    }
  };

  const handleNextQuestion = async () => {
    if (!roomPin || !roomData) return;
    const nextIdx = roomData.currentQuestionIndex + 1;
    try {
      if (nextIdx >= (roomData.questions?.length || 0)) {
        await updateDoc(doc(db, ROOMS_COL, roomPin), {
          status: 'finished'
        });
      } else {
        await updateDoc(doc(db, ROOMS_COL, roomPin), {
          status: 'question',
          currentQuestionIndex: nextIdx,
          questionStartedAt: Date.now()
        });
      }
    } catch (err) {
      console.error('切換下一題失敗:', err);
    }
  };

  const handleCloseRoom = async () => {
    if (!roomPin) {
      setMode('home');
      return;
    }
    try {
      const pSnap = await getDocs(collection(db, ROOMS_COL, roomPin, 'players'));
      await Promise.all(pSnap.docs.map((d) => deleteDoc(d.ref)));
      await deleteDoc(doc(db, ROOMS_COL, roomPin));
    } catch (err) {
      console.error('刪除房間時發生錯誤:', err);
    } finally {
      setRoomPin('');
      setRoomData(null);
      setPlayers([]);
      setShowQrModal(false);
      setMode('home');
    }
  };

  const handleCopyText = async (text, target) => {
    try {
      await navigator.clipboard.writeText(text);
      if (target === 'pin') {
        setCopiedPin(true);
        setTimeout(() => setCopiedPin(false), 1800);
      } else {
        setCopiedLink(true);
        setTimeout(() => setCopiedLink(false), 1800);
      }
      showToast('已複製到剪貼簿', 'success');
    } catch {
      showToast('複製失敗，請手動選取複製', 'error');
    }
  };

  // ========== 學員操作函式 ==========
  const handleJoinRoom = async (e) => {
    e.preventDefault();
    const cleanPin = joinPinInput.replace(/\D/g, '').slice(0, 6);
    const cleanName = nicknameInput.trim();

    if (cleanPin.length !== 6) {
      showToast('請輸入正確的 6 位數房間代碼 (PIN)', 'error');
      return;
    }
    if (!cleanName) {
      showToast('請輸入你的暱稱或編號', 'error');
      nicknameRef.current?.focus();
      return;
    }
    if (!authReady || !user) {
      showToast('正在連線 Firebase，請稍候再試', 'info');
      return;
    }

    setIsBusy(true);
    try {
      const roomRef = doc(db, ROOMS_COL, cleanPin);
      const roomSnap = await getDoc(roomRef);
      if (!roomSnap.exists()) {
        showToast('找不到此房間代碼，請確認是否輸入正確', 'error');
        setIsBusy(false);
        return;
      }

      const pId = user.uid;
      await setDoc(
        doc(db, ROOMS_COL, cleanPin, 'players', pId),
        {
          nickname: cleanName,
          score: 0,
          correctCount: 0,
          lastAnswerQuestionIndex: -1,
          lastAnswerIndex: null,
          joinedAt: serverTimestamp()
        },
        { merge: true }
      );

      setRoomPin(cleanPin);
      setPlayerDocId(pId);
      setMode('player');
      showToast(`歡迎加入！${cleanName}`, 'success');
    } catch (err) {
      console.error('加入房間失敗:', err);
      showToast('加入房間失敗，請檢查網路連線', 'error');
    } finally {
      setIsBusy(false);
    }
  };

  const handleSubmitAnswer = async (optionIdx) => {
    if (
      mode !== 'player' ||
      roomData?.status !== 'question' ||
      !currentQuestion ||
      playerSelectedIndex !== null ||
      !playerDocId
    ) {
      return;
    }

    const now = Date.now();
    setPlayerSelectedIndex(optionIdx);
    setPlayerAnsweredAt(now);

    const isCorrect = optionIdx === currentQuestion.correctIndex;
    const limit = currentQuestion.timeLimit || 20;
    const elapsedSec = Math.max(0, (now - (roomData.questionStartedAt || now)) / 1000);
    const speedRatio = Math.max(0, Math.min(1, 1 - elapsedSec / limit));
    const earned = isCorrect ? Math.round(500 + 500 * speedRatio) : 0;
    setPlayerLastEarned(earned);

    try {
      const currentScore = me?.score || 0;
      const currentCorrect = me?.correctCount || 0;
      await updateDoc(doc(db, ROOMS_COL, roomPin, 'players', playerDocId), {
        score: currentScore + earned,
        correctCount: currentCorrect + (isCorrect ? 1 : 0),
        lastAnswerQuestionIndex: currentQuestionIndex,
        lastAnswerIndex: optionIdx,
        lastAnswerCorrect: isCorrect,
        lastAnsweredAt: now
      });
    } catch (err) {
      console.error('送出答案失敗:', err);
      showToast('作答送出失敗，請檢查網路', 'error');
    }
  };

  const handleLeavePlayer = () => {
    setRoomPin('');
    setRoomData(null);
    setPlayers([]);
    setPlayerDocId(null);
    setPlayerSelectedIndex(null);
    setMode('home');
  };

  // ========== 題庫編輯器操作函式 ==========
  const handleSaveBankToCloud = async () => {
    if (!authReady || !user) {
      showToast('尚未完成雲端連線', 'error');
      return;
    }
    setIsSavingBank(true);
    try {
      await setDoc(doc(db, BANK_COL, BANK_DOC_ID), {
        questions,
        updatedAt: serverTimestamp(),
        updatedBy: user.uid
      });
      showToast('題庫已成功儲存至雲端！', 'success');
    } catch (err) {
      console.error('儲存題庫失敗:', err);
      showToast('儲存失敗，請檢查 Firebase 權限', 'error');
    } finally {
      setIsSavingBank(false);
    }
  };

  const handleUpdateQuestion = (index, field, value) => {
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
      question: '請輸入新的題目內容',
      options: ['選項 A', '選項 B', '選項 C', '選項 D'],
      correctIndex: 0,
      timeLimit: 20,
      mediaType: 'none',
      mediaUrl: '',
      explanation: ''
    };
    setQuestions((prev) => [...prev, newQ]);
  };

  const handleDeleteQuestion = (index) => {
    if (questions.length <= 1) {
      showToast('題庫至少需要保留 1 題', 'error');
      return;
    }
    setQuestions((prev) => prev.filter((_, i) => i !== index));
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(questions, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'quiz_questions.json';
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
        if (Array.isArray(parsed) && parsed.length > 0 && parsed[0].question && Array.isArray(parsed[0].options)) {
          setQuestions(parsed);
          showToast(`成功匯入 ${parsed.length} 題，記得按「儲存至雲端」`, 'success');
        } else {
          showToast('JSON 格式不正確', 'error');
        }
      } catch {
        showToast('無法解析 JSON 檔案', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // ========== 畫面渲染 ==========
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-blue-500/30">
      {/* 頂部導覽列 */}
      <header className="sticky top-0 z-30 bg-slate-900/90 backdrop-blur border-b border-slate-800 px-4 py-3">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-blue-600/20 border border-blue-500/40 flex items-center justify-center shrink-0">
              <Shield className="w-6 h-6 text-blue-400" />
            </div>
            <h1 className="text-lg sm:text-xl font-bold tracking-tight truncate">
              專業訓練互動答題系統
            </h1>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {mode === 'host' && roomPin && (
              <button
                onClick={handleCloseRoom}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-600/20 hover:bg-rose-600/30 border border-rose-500/40 text-rose-300 text-sm font-medium transition"
              >
                <LogOut className="w-4 h-4" />
                結束房間
              </button>
            )}
            {mode === 'player' && (
              <button
                onClick={handleLeavePlayer}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-sm font-medium transition"
              >
                <LogOut className="w-4 h-4" />
                離開
              </button>
            )}
            {mode === 'editor' && (
              <button
                onClick={() => setMode('home')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-sm font-medium transition"
              >
                返回首頁
              </button>
            )}
          </div>
        </div>
      </header>

      {/* 全域 Toast 提示 */}
      {toast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 px-4 w-full max-w-md pointer-events-none">
          <div
            className={`px-4 py-3 rounded-xl shadow-2xl border flex items-center gap-2.5 text-sm font-medium backdrop-blur ${
              toast.type === 'error'
                ? 'bg-rose-950/90 border-rose-500/60 text-rose-100'
                : toast.type === 'success'
                ? 'bg-emerald-950/90 border-emerald-500/60 text-emerald-100'
                : 'bg-slate-900/95 border-slate-600 text-slate-100'
            }`}
          >
            {toast.type === 'error' ? (
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            ) : toast.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : (
              <Sparkles className="w-4 h-4 text-blue-400 shrink-0" />
            )}
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      {/* 主要內容區 */}
      <main className="flex-1 flex flex-col">
        {/* ==================== 1. 首頁 ==================== */}
        {mode === 'home' && (
          <div
            className={
              isJoinedViaQr
                ? 'flex-1 flex items-center justify-center px-4 py-8'
                : 'flex-1 max-w-5xl w-full mx-auto px-4 py-8 flex items-center'
            }
          >
            <div
              className={
                isJoinedViaQr
                  ? 'w-full max-w-md'
                  : 'w-full grid grid-cols-1 md:grid-cols-2 gap-6'
              }
            >
              {/* 主持人控制台：僅在非 QR Code 掃描進入時顯示 */}
              {!isJoinedViaQr && (
                <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col justify-between gap-6">
                  <div className="space-y-4">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/15 border border-blue-500/30 text-blue-300 text-xs font-semibold">
                      <Monitor className="w-3.5 h-3.5" />
                      主持人控制台（投影端）
                    </div>
                    <h2 className="text-2xl font-bold text-white">發起即時連線訓練測驗</h2>
                    <p className="text-slate-400 text-sm leading-relaxed">
                      建立專屬訓練房間並產生 6 位數 PIN 碼與 QR Code，讓現場學員用手機掃描即可即時加入作答。支援圖片、YouTube／MP4 影片嵌入與即時排行榜。
                    </p>
                    <div className="bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-3 flex items-center justify-between">
                      <span className="text-sm text-slate-400">目前題庫數量</span>
                      <span className="text-base font-bold text-white">{questions.length} 題</span>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <button
                      onClick={handleCreateRoom}
                      disabled={isBusy}
                      className="w-full py-3.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white font-semibold flex items-center justify-center gap-2 transition shadow-lg shadow-blue-900/30"
                    >
                      <Play className="w-5 h-5" />
                      {isBusy ? '正在建立房間...' : '建立房間並開始（Host）'}
                    </button>
                    <button
                      onClick={() => setMode('editor')}
                      className="w-full py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-medium flex items-center justify-center gap-2 transition"
                    >
                      <Edit3 className="w-4 h-4" />
                      編輯 {questions.length} 題範本與媒體（題庫管理）
                    </button>
                  </div>
                </div>
              )}

              {/* 學員作答端 */}
              <form
                onSubmit={handleJoinRoom}
                className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col justify-between gap-5"
              >
                <div className="space-y-4">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-semibold">
                    <Smartphone className="w-3.5 h-3.5" />
                    學員作答端（手機／平板）
                  </div>
                  <h2 className="text-2xl font-bold text-white">加入訓練房間</h2>
                  <p className="text-slate-400 text-sm leading-relaxed">
                    {isJoinedViaQr
                      ? '已自動填入房間代碼！請輸入你的暱稱或編號，即可同步連線進入大廳等待開考。'
                      : '請輸入主螢幕上顯示的 6 位數房間代碼 (PIN) 及你的暱稱或編號，即可同步連線進入大廳等待開考。'}
                  </p>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-slate-400">
                      房間代碼（6 位數 PIN）
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={joinPinInput}
                      onChange={(e) => setJoinPinInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      placeholder="例如：123456"
                      className="w-full py-3.5 px-4 rounded-xl bg-slate-950 border border-slate-700 focus:border-blue-500 focus:outline-none text-center text-2xl font-bold tracking-[0.35em] text-white placeholder:text-slate-600 placeholder:tracking-normal placeholder:text-base"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-slate-400">
                      學員暱稱 / 編號
                    </label>
                    <input
                      ref={nicknameRef}
                      type="text"
                      maxLength={20}
                      value={nicknameInput}
                      onChange={(e) => setNicknameInput(e.target.value)}
                      placeholder="例如：陳大文 / A隊-01"
                      className="w-full py-3 px-4 rounded-xl bg-slate-950 border border-slate-700 focus:border-blue-500 focus:outline-none text-base text-white placeholder:text-slate-600"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isBusy}
                  className="w-full py-3.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white font-semibold flex items-center justify-center gap-2 transition shadow-lg shadow-blue-900/30"
                >
                  {isBusy ? '連線中...' : '加入大廳'}
                  <ArrowRight className="w-5 h-5" />
                </button>
              </form>
            </div>
          </div>
        )}

        {/* ==================== 2. 題庫管理編輯器 ==================== */}
        {mode === 'editor' && (
          <div className="max-w-4xl w-full mx-auto px-4 py-6 space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-white">題庫管理（共 {questions.length} 題）</h2>
                <p className="text-sm text-slate-400">修改完成後請點擊「儲存至雲端」，之後建立房間會自動套用最新題庫。</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={handleExportJson}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-sm text-slate-200 transition"
                >
                  <Download className="w-4 h-4" />
                  匯出 JSON
                </button>
                <button
                  onClick={() => jsonImportRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-sm text-slate-200 transition"
                >
                  <Upload className="w-4 h-4" />
                  匯入 JSON
                </button>
                <input
                  ref={jsonImportRef}
                  type="file"
                  accept="application/json"
                  onChange={handleImportJson}
                  className="hidden"
                />
                <button
                  onClick={handleAddQuestion}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-sm text-emerald-300 font-medium transition"
                >
                  <Plus className="w-4 h-4" />
                  新增題目
                </button>
                <button
                  onClick={handleSaveBankToCloud}
                  disabled={isSavingBank}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-sm text-white font-semibold transition"
                >
                  <Save className="w-4 h-4" />
                  {isSavingBank ? '儲存中...' : '儲存至雲端'}
                </button>
              </div>
            </div>

            <div className="space-y-4">
              {questions.map((q, qIdx) => (
                <div
                  key={q.id || qIdx}
                  className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-3 py-1 rounded-full bg-blue-600/20 border border-blue-500/30 text-blue-300 text-xs font-bold">
                      第 {qIdx + 1} 題
                    </span>
                    <div className="flex items-center gap-3">
                      <label className="text-xs text-slate-400 flex items-center gap-1.5">
                        作答秒數
                        <input
                          type="number"
                          min={5}
                          max={120}
                          value={q.timeLimit || 20}
                          onChange={(e) =>
                            handleUpdateQuestion(qIdx, 'timeLimit', Number(e.target.value) || 20)
                          }
                          className="w-16 px-2 py-1 rounded bg-slate-950 border border-slate-700 text-white text-center text-xs"
                        />
                      </label>
                      <button
                        onClick={() => handleDeleteQuestion(qIdx)}
                        className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-500/15 transition"
                        title="刪除題目"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <textarea
                    rows={2}
                    value={q.question}
                    onChange={(e) => handleUpdateQuestion(qIdx, 'question', e.target.value)}
                    placeholder="輸入題目內容..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-blue-500 focus:outline-none text-white text-sm"
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {q.options.map((opt, optIdx) => (
                      <div
                        key={optIdx}
                        className={`flex items-center gap-2 px-3 py-2 rounded-xl border ${
                          q.correctIndex === optIdx
                            ? 'bg-emerald-950/40 border-emerald-500/60'
                            : 'bg-slate-950 border-slate-800'
                        }`}
                      >
                        <input
                          type="radio"
                          name={`correct_${qIdx}`}
                          checked={q.correctIndex === optIdx}
                          onChange={() => handleUpdateQuestion(qIdx, 'correctIndex', optIdx)}
                          className="accent-emerald-500 w-4 h-4 shrink-0"
                        />
                        <span className="text-xs font-bold text-slate-400 w-4">
                          {OPTION_STYLES[optIdx].label}
                        </span>
                        <input
                          type="text"
                          value={opt}
                          onChange={(e) => handleUpdateOption(qIdx, optIdx, e.target.value)}
                          className="flex-1 bg-transparent text-sm text-white focus:outline-none"
                        />
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                    <div className="flex items-center gap-2">
                      {q.mediaType === 'youtube' || q.mediaType === 'mp4' ? (
                        <Video className="w-4 h-4 text-slate-400 shrink-0" />
                      ) : (
                        <ImageIcon className="w-4 h-4 text-slate-400 shrink-0" />
                      )}
                      <select
                        value={q.mediaType || 'none'}
                        onChange={(e) => handleUpdateQuestion(qIdx, 'mediaType', e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm text-white"
                      >
                        <option value="none">無附帶媒體</option>
                        <option value="image">圖片網址 (Image)</option>
                        <option value="youtube">YouTube 影片網址</option>
                        <option value="mp4">MP4 影片直連網址</option>
                      </select>
                    </div>
                    <input
                      type="text"
                      value={q.mediaUrl || ''}
                      disabled={!q.mediaType || q.mediaType === 'none'}
                      onChange={(e) => handleUpdateQuestion(qIdx, 'mediaUrl', e.target.value)}
                      placeholder="貼上圖片或影片網址..."
                      className="sm:col-span-2 px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 disabled:opacity-40 text-sm text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <input
                    type="text"
                    value={q.explanation || ''}
                    onChange={(e) => handleUpdateQuestion(qIdx, 'explanation', e.target.value)}
                    placeholder="選填：公布答案時顯示的簡短解析"
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-300 focus:outline-none focus:border-blue-500"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ==================== 3. 主持人畫面 ==================== */}
        {mode === 'host' && roomData && (
          <div className="flex-1 max-w-6xl w-full mx-auto px-4 py-6 flex flex-col">
            {/* 大廳等待中 */}
            {roomData.status === 'lobby' && (
              <div className="flex-1 grid grid-cols-1 lg:grid-cols-5 gap-6 items-start">
                <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6 text-center space-y-5 shadow-xl">
                  <div className="space-y-1">
                    <p className="text-xs font-semibold uppercase tracking-widest text-blue-400">
                      房間代碼 (PIN)
                    </p>
                    <div className="text-5xl font-black tracking-[0.2em] text-white font-mono">
                      {roomPin}
                    </div>
                  </div>

                  <div className="bg-white p-3 rounded-2xl inline-block shadow-lg">
                    <img src={qrImageUrl} alt="加入房間 QR Code" className="w-56 h-56 mx-auto" />
                  </div>

                  <p className="text-xs text-slate-400">
                    請學員用手機相機掃描 QR Code，或打開網址輸入 6 位數 PIN 碼加入
                  </p>

                  <div className="flex items-center justify-center gap-2">
                    <button
                      onClick={() => handleCopyText(roomPin, 'pin')}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium transition"
                    >
                      {copiedPin ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      複製 PIN
                    </button>
                    <button
                      onClick={() => handleCopyText(joinUrl, 'link')}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium transition"
                    >
                      {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      複製連結
                    </button>
                    <button
                      onClick={() => setShowQrModal(true)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium transition"
                    >
                      <QrCode className="w-3.5 h-3.5" />
                      放大
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-3 bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col gap-5 shadow-xl min-h-[420px]">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
                    <div className="flex items-center gap-2.5">
                      <Users className="w-6 h-6 text-emerald-400" />
                      <h2 className="text-xl font-bold text-white">
                        已加入學員（{players.length} 人）
                      </h2>
                    </div>
                    <button
                      onClick={handleStartQuiz}
                      disabled={players.length === 0}
                      className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-bold flex items-center gap-2 transition shadow-lg shadow-emerald-900/30"
                    >
                      <Play className="w-5 h-5" />
                      開始測驗（共 {roomData.questions?.length || 0} 題）
                    </button>
                  </div>

                  {players.length === 0 ? (
                    <div className="flex-1 flex flex-col items-center justify-center text-slate-500 gap-2 py-16">
                      <Users className="w-12 h-12 opacity-30" />
                      <p>等待學員掃描 QR Code 加入中...</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                      {players.map((p) => (
                        <div
                          key={p.id}
                          className="px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-center font-semibold text-slate-100 truncate"
                        >
                          {p.nickname}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* 進行中 / 公布答案 */}
            {(roomData.status === 'question' || roomData.status === 'reveal') && currentQuestion && (
              <div className="flex-1 flex flex-col gap-6">
                <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-900 border border-slate-800 rounded-2xl px-5 py-3">
                  <div className="flex items-center gap-3">
                    <span className="px-3 py-1 rounded-full bg-blue-600/20 border border-blue-500/40 text-blue-300 text-sm font-bold">
                      第 {currentQuestionIndex + 1} / {roomData.questions.length} 題
                    </span>
                    <span className="text-sm text-slate-400">
                      PIN：<span className="font-mono font-bold text-white">{roomPin}</span>
                    </span>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1.5 text-sm text-slate-300">
                      <Users className="w-4 h-4 text-emerald-400" />
                      <span>
                        已作答 <b className="text-white">{answerStats.answeredCount}</b> / {players.length}
                      </span>
                    </div>
                    {roomData.status === 'question' && (
                      <div
                        className={`flex items-center gap-1.5 px-3 py-1 rounded-full font-mono font-bold text-lg ${
                          timeLeft <= 5
                            ? 'bg-rose-600/25 text-rose-300 border border-rose-500/50'
                            : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                        }`}
                      >
                        <Clock className="w-5 h-5" />
                        {timeLeft}s
                      </div>
                    )}
                  </div>
                </div>

                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-center shadow-xl">
                  <h2 className="text-2xl sm:text-3xl font-bold text-white leading-snug">
                    {currentQuestion.question}
                  </h2>
                  <QuestionMedia
                    mediaType={currentQuestion.mediaType}
                    mediaUrl={currentQuestion.mediaUrl}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {currentQuestion.options.map((opt, idx) => {
                    const isCorrect = idx === currentQuestion.correctIndex;
                    const count = answerStats.counts[idx];
                    const pct =
                      answerStats.answeredCount > 0
                        ? Math.round((count / answerStats.answeredCount) * 100)
                        : 0;
                    const isRevealed = roomData.status === 'reveal';
                    return (
                      <div
                        key={idx}
                        className={`relative rounded-2xl border p-5 overflow-hidden transition ${
                          isRevealed
                            ? isCorrect
                              ? 'bg-emerald-950/60 border-emerald-400 ring-2 ring-emerald-400/50'
                              : 'bg-slate-900/50 border-slate-800 opacity-50'
                            : `${OPTION_STYLES[idx].bg}`
                        }`}
                      >
                        {isRevealed && (
                          <div
                            className={`absolute inset-y-0 left-0 opacity-20 ${
                              isCorrect ? 'bg-emerald-400' : 'bg-slate-400'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        )}
                        <div className="relative flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="w-9 h-9 rounded-xl bg-black/25 flex items-center justify-center font-bold text-white shrink-0">
                              {OPTION_STYLES[idx].label}
                            </span>
                            <span className="text-lg font-semibold text-white">{opt}</span>
                          </div>
                          {isRevealed && (
                            <div className="flex items-center gap-2 shrink-0">
                              <span className="text-sm font-bold text-white">
                                {count} 人 ({pct}%)
                              </span>
                              {isCorrect && <CheckCircle2 className="w-6 h-6 text-emerald-400" />}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {roomData.status === 'reveal' && currentQuestion.explanation && (
                  <div className="bg-blue-950/40 border border-blue-500/40 rounded-2xl px-5 py-4 text-blue-100 text-sm">
                    <span className="font-bold text-blue-300 mr-2">解析：</span>
                    {currentQuestion.explanation}
                  </div>
                )}

                <div className="flex justify-end gap-3">
                  {roomData.status === 'question' ? (
                    <button
                      onClick={handleRevealAnswer}
                      className="px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold flex items-center gap-2 transition"
                    >
                      公布答案與統計
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  ) : (
                    <button
                      onClick={handleNextQuestion}
                      className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold flex items-center gap-2 transition"
                    >
                      {currentQuestionIndex + 1 >= roomData.questions.length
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
              <div className="max-w-3xl w-full mx-auto bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-2xl space-y-6">
                <div className="text-center space-y-2">
                  <Trophy className="w-14 h-14 text-amber-400 mx-auto" />
                  <h2 className="text-3xl font-black text-white">測驗結束・最終排行榜</h2>
                  <p className="text-slate-400 text-sm">感謝所有學員參與本次專業訓練互動答題</p>
                </div>

                <div className="space-y-3">
                  {players.map((p, idx) => (
                    <div
                      key={p.id}
                      className={`flex items-center justify-between px-4 py-3.5 rounded-xl border ${
                        idx === 0
                          ? 'bg-amber-500/15 border-amber-400/50'
                          : idx === 1
                          ? 'bg-slate-300/10 border-slate-400/40'
                          : idx === 2
                          ? 'bg-orange-600/15 border-orange-500/40'
                          : 'bg-slate-950 border-slate-800'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center font-bold text-sm text-white shrink-0">
                          {idx + 1}
                        </span>
                        <span className="font-bold text-lg text-white truncate">{p.nickname}</span>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="font-mono font-black text-xl text-blue-300">
                          {p.score || 0} 分
                        </div>
                        <div className="text-xs text-slate-400">
                          答對 {p.correctCount || 0} / {roomData.questions?.length || 0} 題
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex justify-center pt-2">
                  <button
                    onClick={handleCloseRoom}
                    className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold flex items-center gap-2 transition"
                  >
                    <RotateCcw className="w-4 h-4" />
                    結束並返回首頁
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ==================== 4. 學員作答畫面 ==================== */}
        {mode === 'player' && roomData && (
          <div className="flex-1 max-w-lg w-full mx-auto px-4 py-6 flex flex-col justify-center">
            {roomData.status === 'lobby' && (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center space-y-4 shadow-xl">
                <CheckCircle2 className="w-14 h-14 text-emerald-400 mx-auto" />
                <h2 className="text-2xl font-bold text-white">已成功進入大廳！</h2>
                <p className="text-slate-400 text-sm">
                  你的暱稱：<b className="text-white">{me?.nickname || nicknameInput}</b>
                </p>
                <div className="inline-block px-4 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-400">
                  請看投影大螢幕，等待主持人開始測驗...
                </div>
              </div>
            )}

            {roomData.status === 'question' && currentQuestion && (
              <div className="space-y-5">
                <div className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-sm">
                  <span className="font-bold text-blue-300">
                    第 {currentQuestionIndex + 1} / {roomData.questions.length} 題
                  </span>
                  <span className="font-mono font-bold text-amber-300 flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    {timeLeft}s
                  </span>
                </div>

                {playerSelectedIndex !== null ? (
                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center space-y-4">
                    <CheckCircle2 className="w-12 h-12 text-blue-400 mx-auto" />
                    <h3 className="text-xl font-bold text-white">已送出作答！</h3>
                    <p className="text-slate-400 text-sm">
                      你選擇了選項{' '}
                      <b className="text-white">{OPTION_STYLES[playerSelectedIndex].label}</b>
                      ，請等待主持人公布答案。
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 text-center">
                      <p className="text-base font-bold text-white leading-snug">
                        {currentQuestion.question}
                      </p>
                    </div>
                    <div className="grid grid-cols-1 gap-3">
                      {currentQuestion.options.map((opt, idx) => (
                        <button
                          key={idx}
                          onClick={() => handleSubmitAnswer(idx)}
                          className={`${OPTION_STYLES[idx].bg} border rounded-2xl p-4 text-left flex items-center gap-3 active:scale-[0.98] transition shadow-lg`}
                        >
                          <span className="w-9 h-9 rounded-xl bg-black/25 flex items-center justify-center font-bold text-white shrink-0">
                            {OPTION_STYLES[idx].label}
                          </span>
                          <span className="font-semibold text-white text-base">{opt}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {roomData.status === 'reveal' && currentQuestion && (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center space-y-4 shadow-xl">
                {playerSelectedIndex === currentQuestion.correctIndex ? (
                  <>
                    <CheckCircle2 className="w-16 h-16 text-emerald-400 mx-auto" />
                    <h2 className="text-2xl font-black text-emerald-300">答對了！</h2>
                    <p className="text-lg font-mono font-bold text-white">+{playerLastEarned} 分</p>
                  </>
                ) : (
                  <>
                    <XCircle className="w-16 h-16 text-rose-400 mx-auto" />
                    <h2 className="text-2xl font-black text-rose-300">
                      {playerSelectedIndex === null ? '時間到未作答' : '答錯了'}
                    </h2>
                    <p className="text-sm text-slate-300">
                      正確答案是：
                      <b className="text-emerald-300">
                        {OPTION_STYLES[currentQuestion.correctIndex].label}.{' '}
                        {currentQuestion.options[currentQuestion.correctIndex]}
                      </b>
                    </p>
                  </>
                )}

                <div className="pt-2 border-t border-slate-800 flex items-center justify-center gap-6 text-sm">
                  <div>
                    <span className="text-slate-400">目前總分</span>
                    <div className="font-mono font-bold text-lg text-white">{me?.score || 0}</div>
                  </div>
                  <div>
                    <span className="text-slate-400">目前排名</span>
                    <div className="font-mono font-bold text-lg text-amber-300">
                      第 {myRank || '-'} 名
                    </div>
                  </div>
                </div>
              </div>
            )}

            {roomData.status === 'finished' && (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center space-y-5 shadow-xl">
                <Trophy className="w-16 h-16 text-amber-400 mx-auto" />
                <h2 className="text-2xl font-black text-white">測驗結束！</h2>
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2">
                  <div className="text-sm text-slate-400">你的最終成績</div>
                  <div className="text-4xl font-mono font-black text-blue-300">
                    {me?.score || 0} 分
                  </div>
                  <div className="text-sm text-amber-300 font-bold">
                    最終排名：第 {myRank || '-'} 名
                  </div>
                </div>
                <button
                  onClick={handleLeavePlayer}
                  className="w-full py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold transition"
                >
                  返回首頁
                </button>
              </div>
            )}
          </div>
        )}
      </main>

      {/* QR Code 放大視窗 */}
      {showQrModal && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowQrModal(false)}
        >
          <div
            className="bg-slate-900 border border-slate-700 rounded-3xl p-6 max-w-sm w-full text-center space-y-4 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setShowQrModal(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-lg font-bold text-white">掃描 QR Code 加入房間</h3>
            <div className="text-4xl font-mono font-black tracking-[0.2em] text-blue-400">
              {roomPin}
            </div>
            <div className="bg-white p-4 rounded-2xl inline-block">
              <img src={qrImageUrl} alt="放大 QR Code" className="w-64 h-64 mx-auto" />
            </div>
            <p className="text-xs text-slate-400 break-all">{joinUrl}</p>
          </div>
        </div>
      )}
    </div>
  );
}