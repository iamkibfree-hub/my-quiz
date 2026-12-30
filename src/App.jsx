// ... existing code ...
export default function App() {
  // 同步讀取網址參數 (?pin=XXXXXX 或 #?pin=XXXXXX)，確保第一幀就判斷是否由 QR Code 掃描進入
  const getInitialPinFromUrl = () => {
    try {
      const searchParams = new URLSearchParams(window.location.search);
      const pinFromSearch = searchParams.get('pin');
      if (pinFromSearch && /^\d{6}$/.test(pinFromSearch)) return pinFromSearch;

      const hash = window.location.hash || '';
      const queryIndex = hash.indexOf('?');
      if (queryIndex !== -1) {
        const hashParams = new URLSearchParams(hash.slice(queryIndex + 1));
        const pinFromHash = hashParams.get('pin');
        if (pinFromHash && /^\d{6}$/.test(pinFromHash)) return pinFromHash;
      }
    } catch (e) {
      console.error('讀取網址 PIN 參數失敗:', e);
    }
    return '';
  };

  const initialPin = getInitialPinFromUrl();

  // 核心頁面狀態與 QR Code 進入標記（修正 ReferenceError: mode is not defined）
  const [mode, setMode] = useState('home');
  const [isJoinedViaQr, setIsJoinedViaQr] = useState(Boolean(initialPin));
  const [joinPinInput, setJoinPinInput] = useState(initialPin);
// ... existing code ...
      {/* 首頁：主持人控制台 & 學員加入房間 */}
      {mode === 'home' && (
        <div
          className={
            isJoinedViaQr
              ? 'max-w-lg mx-auto w-full px-4 py-8'
              : 'max-w-5xl mx-auto w-full grid grid-cols-1 md:grid-cols-2 gap-6 px-4 py-8'
          }
        >
          {/* 主持人控制台：僅在非 QR Code 掃描進入時顯示 */}
          {!isJoinedViaQr && (
            <div className="bg-slate-800/80 border border-slate-700 rounded-2xl p-6 shadow-xl flex flex-col">
              {/* ... existing code ... */}
              {/* 主持人控制台內部既有內容（標題、題庫數量、建立房間按鈕、編輯題庫按鈕）維持不變 */}
              {/* ... existing code ... */}
            </div>
          )}

          {/* 學員作答端 */}
          <div className="bg-slate-800/80 border border-slate-700 rounded-2xl p-6 shadow-xl flex flex-col">
            {/* ... existing code ... */}
          </div>
        </div>
      )}
// ... existing code ...