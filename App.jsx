// ... existing code ...
  // 學員輸入狀態（同步從網址讀取 ?pin= 避免閃爍顯示主持人選項）
  const [joinPinInput, setJoinPinInput] = useState(() => {
    if (typeof window === 'undefined') return '';
    try {
      const searchParams = new URLSearchParams(window.location.search);
      let urlPin = searchParams.get('pin');
      if (!urlPin && window.location.hash.includes('pin=')) {
        const hashQuery = window.location.hash.split('?')[1] || '';
        urlPin = new URLSearchParams(hashQuery).get('pin');
      }
      return urlPin && /^\d{6}$/.test(urlPin) ? urlPin : '';
    } catch {
      return '';
    }
  });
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
  const [isJoinedViaQr, setIsJoinedViaQr] = useState(() => {
    if (typeof window === 'undefined') return false;
    try {
      const searchParams = new URLSearchParams(window.location.search);
      let urlPin = searchParams.get('pin');
      if (!urlPin && window.location.hash.includes('pin=')) {
        const hashQuery = window.location.hash.split('?')[1] || '';
        urlPin = new URLSearchParams(hashQuery).get('pin');
      }
      return Boolean(urlPin && /^\d{6}$/.test(urlPin));
    } catch {
      return false;
    }
  });
  const nicknameRef = useRef(null);
  const fileInputRef = useRef(null);
  const jsonImportRef = useRef(null);

  // 自動聚焦到學員暱稱輸入框
  useEffect(() => {
    if (isJoinedViaQr) {
      setTimeout(() => nicknameRef.current?.focus(), 300);
    }
  }, [isJoinedViaQr]);
// ... existing code ...