import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  CheckCircle2,
  Copy,
  Crown,
  Flame,
  LogOut,
  Play,
  Trophy,
  Users,
  Zap,
} from 'lucide-react';

interface ArenaPlayerState {
  id: string;
  name: string;
  avatar: string;
  score: number;
  streak: number;
  lastPoints: number;
  answered: boolean;
}

interface ActiveQuestionPayload {
  id: number;
  subject: string;
  question: string;
  options: [string, string, string, string];
}

const SHAPE_BUTTONS = [
  { shape: '▲', letter: 'A', bg: 'bg-rose-600 hover:bg-rose-700', ring: 'ring-rose-300' },
  { shape: '◆', letter: 'B', bg: 'bg-blue-600 hover:bg-blue-700', ring: 'ring-blue-300' },
  { shape: '●', letter: 'C', bg: 'bg-amber-500 hover:bg-amber-600', ring: 'ring-amber-300' },
  { shape: '■', letter: 'D', bg: 'bg-emerald-600 hover:bg-emerald-700', ring: 'ring-emerald-300' },
] as const;

const PACK_LABELS: Record<string, string> = {
  karma: '5. Sınıf Karma Maarif',
  matematik: '5. Sınıf Matematik',
  fen: '5. Sınıf Fen Bilimleri',
  ingilizce: '5. Sınıf ÇYD İngilizce',
};

export const LiveQuizArenaView: React.FC = () => {
  const { user, addXP, showToast } = useApp();
  const wsRef = useRef<WebSocket | null>(null);

  const [connected, setConnected] = useState(false);
  const [clientId, setClientId] = useState<string>('');
  const [playerName, setPlayerName] = useState(user?.name || 'Öğrenci');
  const [selectedPack, setSelectedPack] = useState('karma');
  const [joinCode, setJoinCode] = useState('');

  const [roomCode, setRoomCode] = useState<string | null>(null);
  const [hostId, setHostId] = useState<string>('');
  const [roomPack, setRoomPack] = useState<string>('karma');
  const [status, setStatus] = useState<'idle' | 'lobby' | 'question' | 'reveal' | 'finished'>('idle');
  const [players, setPlayers] = useState<ArenaPlayerState[]>([]);

  const [questionIndex, setQuestionIndex] = useState(0);
  const [totalQuestions, setTotalQuestions] = useState(5);
  const [activeQuestion, setActiveQuestion] = useState<ActiveQuestionPayload | null>(null);
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [correctAnswer, setCorrectAnswer] = useState<number | null>(null);
  const [explanation, setExplanation] = useState('');
  const [timeLeftMs, setTimeLeftMs] = useState(15000);
  const [xpAwardedForGame, setXpAwardedForGame] = useState(false);

  const connectSocket = () => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      return wsRef.current;
    }
    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const ws = new WebSocket(`${proto}//${window.location.host}/ws/arena`);

    ws.onopen = () => setConnected(true);
    ws.onclose = () => {
      setConnected(false);
    };
    ws.onerror = () => {
      setConnected(false);
    };

    ws.onmessage = (event) => {
      let msg: any;
      try {
        msg = JSON.parse(event.data);
      } catch {
        return;
      }

      if (msg.type === 'welcome') {
        setClientId(msg.clientId);
      } else if (msg.type === 'error') {
        showToast(msg.message || 'Oda hatası oluştu.', 'info');
      } else if (msg.type === 'room:state') {
        setRoomCode(msg.code);
        setHostId(msg.hostId);
        setRoomPack(msg.pack);
        setStatus(msg.status || 'lobby');
        setPlayers(msg.players || []);
        setTotalQuestions(msg.totalQuestions || 5);
      } else if (msg.type === 'players:update') {
        setPlayers(msg.players || []);
      } else if (msg.type === 'answer:ack') {
        setSelectedChoice(msg.choiceIndex);
      } else if (msg.type === 'question:show') {
        setStatus('question');
        setQuestionIndex(msg.questionIndex);
        setTotalQuestions(msg.totalQuestions);
        setActiveQuestion(msg.question);
        setSelectedChoice(null);
        setCorrectAnswer(null);
        setExplanation('');
        setTimeLeftMs(msg.durationMs || 15000);
        setPlayers(msg.players || []);
        setXpAwardedForGame(false);
      } else if (msg.type === 'question:reveal') {
        setStatus('reveal');
        setCorrectAnswer(msg.correctAnswer);
        setExplanation(msg.explanation || '');
        setPlayers(msg.players || []);
      } else if (msg.type === 'game:finished') {
        setStatus('finished');
        setPlayers(msg.players || []);
      }
    };

    wsRef.current = ws;
    return ws;
  };

  useEffect(() => {
    connectSocket();
    return () => {
      wsRef.current?.close();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Smooth local countdown synced to question state
  useEffect(() => {
    if (status !== 'question') return;
    const interval = setInterval(() => {
      setTimeLeftMs((prev) => Math.max(0, prev - 100));
    }, 100);
    return () => clearInterval(interval);
  }, [status, questionIndex]);

  // Award XP once when game finishes
  useEffect(() => {
    if (status === 'finished' && !xpAwardedForGame) {
      const me = players.find((p) => p.id === clientId);
      if (me) {
        const xp = Math.max(20, Math.round(me.score / 50));
        addXP(xp, `Canlı Bilgi Arenası (${me.score} puan)`);
        setXpAwardedForGame(true);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, xpAwardedForGame]);

  const sendMsg = (payload: Record<string, unknown>) => {
    const ws = connectSocket();
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(payload));
    } else {
      ws.addEventListener(
        'open',
        () => {
          ws.send(JSON.stringify(payload));
        },
        { once: true }
      );
    }
  };

  const handleCreateRoom = () => {
    sendMsg({
      type: 'room:create',
      name: playerName.trim() || 'Öğrenci',
      avatar: user?.avatar || '🎓',
      pack: selectedPack,
    });
  };

  const handleJoinRoom = () => {
    const clean = joinCode.trim().toUpperCase();
    if (clean.length < 4) {
      showToast('Lütfen geçerli oda kodunu gir.', 'info');
      return;
    }
    sendMsg({
      type: 'room:join',
      code: clean,
      name: playerName.trim() || 'Misafir',
      avatar: user?.avatar || '🦊',
    });
  };

  const leaveRoom = () => {
    wsRef.current?.close();
    wsRef.current = null;
    setRoomCode(null);
    setStatus('idle');
    setPlayers([]);
    connectSocket();
  };

  const isHost = clientId && clientId === hostId;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-violet-600 text-white">
              <Zap className="h-6 w-6" />
            </div>
            <div>
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-violet-600 dark:text-violet-400">
                Gerçek Zamanlı WebSocket Arena · Oda Kodu ile Çok Oyunculu
              </div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                Canlı Bilgi Yarışması Arenası
              </h1>
              <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
                6 haneli oda kodu oluşturup sınıf arkadaşlarını davet et veya kodu girerek canlı yarışmaya katıl. Hızlı doğru yanıt ve seri ekstra puan kazandırır!
              </p>
            </div>
          </div>

          {roomCode && (
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(roomCode).catch(() => {});
                  showToast(`Oda kodu kopyalandı: ${roomCode}`, 'success');
                }}
                className="inline-flex items-center gap-2 rounded-2xl border border-violet-200 bg-violet-50 px-4 py-2 text-xs font-black text-violet-800 dark:border-violet-800 dark:bg-violet-950/50 dark:text-violet-200 tabular-nums"
              >
                <span>Oda: {roomCode}</span>
                <Copy className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={leaveRoom}
                className="rounded-2xl border border-slate-200 p-2 text-slate-500 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
                title="Odadan Çık"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* IDLE: CREATE OR JOIN */}
      {status === 'idle' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Create Room */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 space-y-4">
            <h2 className="text-lg font-black text-slate-900 dark:text-white">Yeni Yarışma Odası Kur</h2>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">
                  Yarışmacı Adın
                </label>
                <input
                  type="text"
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold outline-none focus:border-violet-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">
                  Soru Paketi Seç
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {Object.entries(PACK_LABELS).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setSelectedPack(key)}
                      className={`rounded-xl border p-2.5 text-left text-xs font-bold transition ${
                        selectedPack === key
                          ? 'border-violet-500 bg-violet-50 text-violet-900 dark:bg-violet-950/50 dark:text-violet-200'
                          : 'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCreateRoom}
              className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-violet-600 hover:bg-violet-700 py-3 text-xs font-black text-white transition"
            >
              <Play className="h-4 w-4" />
              <span>Oda Oluştur & Kodu Al</span>
            </button>
          </div>

          {/* Join Room */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 flex flex-col justify-between space-y-4">
            <div className="space-y-4">
              <h2 className="text-lg font-black text-slate-900 dark:text-white">Oda Koduyla Katıl</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Öğretmeninin veya arkadaşının paylaştığı 6 haneli oda kodunu girerek aynı yarışmaya bağlanabilirsin.
              </p>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">
                  6 Haneli Oda Kodu
                </label>
                <input
                  type="text"
                  maxLength={6}
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                  placeholder="ÖRN: A7K9M2"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-center font-mono text-xl font-black tracking-widest uppercase outline-none focus:border-violet-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={handleJoinRoom}
              className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-slate-900 hover:bg-slate-800 dark:bg-emerald-600 dark:hover:bg-emerald-700 py-3 text-xs font-black text-white transition"
            >
              <Users className="h-4 w-4" />
              <span>Arenaya Bağlan</span>
            </button>
          </div>
        </div>
      )}

      {/* LOBBY */}
      {status === 'lobby' && (
        <div className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4 dark:border-slate-800">
            <div>
              <div className="text-xs font-bold text-violet-600 dark:text-violet-400">
                Paket: {PACK_LABELS[roomPack] || roomPack} · {totalQuestions} Soru
              </div>
              <h2 className="text-xl font-black text-slate-900 dark:text-white tabular-nums">
                Katılım Kodu: <span className="font-mono tracking-widest text-violet-600">{roomCode}</span>
              </h2>
            </div>

            {isHost ? (
              <button
                type="button"
                onClick={() => sendMsg({ type: 'game:start' })}
                className="inline-flex items-center gap-2 rounded-2xl bg-emerald-600 hover:bg-emerald-700 px-6 py-3 text-xs font-black text-white transition"
              >
                <Play className="h-4 w-4" />
                <span>Yarışmayı Başlat ({players.length} Oyuncu)</span>
              </button>
            ) : (
              <div className="text-xs font-bold text-slate-500">
                Oda kurucusunun yarışmayı başlatması bekleniyor...
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {players.map((p) => (
              <div
                key={p.id}
                className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/60"
              >
                <span className="text-2xl">{p.avatar}</span>
                <div className="min-w-0">
                  <div className="text-xs font-black text-slate-900 dark:text-white truncate">{p.name}</div>
                  <div className="text-[10px] font-semibold text-slate-500">
                    {p.id === hostId ? 'Oda Kurucusu' : 'Hazır'}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ACTIVE QUESTION OR REVEAL */}
      {(status === 'question' || status === 'reveal') && activeQuestion && (
        <div className="space-y-5">
          {/* Timer & Question Card */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 space-y-5">
            <div className="flex items-center justify-between text-xs font-bold tabular-nums">
              <span className="text-violet-600 dark:text-violet-400">
                Soru {questionIndex + 1} / {totalQuestions} · {activeQuestion.subject}
              </span>
              <span className="font-mono text-sm font-black text-slate-900 dark:text-white">
                {status === 'question' ? `${Math.ceil(timeLeftMs / 1000)} sn` : 'Sonuçlar'}
              </span>
            </div>

            {status === 'question' && (
              <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden dark:bg-slate-800">
                <div
                  className="h-full bg-violet-600 transition-all duration-100"
                  style={{ width: `${Math.max(0, (timeLeftMs / 15000) * 100)}%` }}
                />
              </div>
            )}

            <h2 className="text-lg sm:text-2xl font-black text-slate-900 dark:text-white text-center py-2">
              {activeQuestion.question}
            </h2>

            {/* 4 Geometric Shape + Color Answer Tiles */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {activeQuestion.options.map((opt, idx) => {
                const cfg = SHAPE_BUTTONS[idx];
                const isChosen = selectedChoice === idx;
                const isCorrect = status === 'reveal' && correctAnswer === idx;
                const isDimmed = status === 'reveal' && correctAnswer !== idx;

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={status !== 'question' || selectedChoice !== null}
                    onClick={() => sendMsg({ type: 'answer:submit', choiceIndex: idx })}
                    className={`flex items-center justify-between gap-3 rounded-2xl p-4 sm:p-5 text-left text-white font-black transition ${
                      cfg.bg
                    } ${isChosen ? `ring-4 ${cfg.ring}` : ''} ${isDimmed ? 'opacity-35' : ''} ${
                      isCorrect ? 'ring-4 ring-emerald-300 scale-[1.01]' : ''
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-black/20 text-base">
                        {cfg.shape}
                      </span>
                      <span className="text-sm sm:text-base">{opt}</span>
                    </div>
                    {isCorrect && <CheckCircle2 className="h-6 w-6 shrink-0" />}
                  </button>
                );
              })}
            </div>

            {status === 'reveal' && (
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="text-xs sm:text-sm text-slate-700 dark:text-slate-200">
                  <strong>Açıklama:</strong> {explanation}
                </div>
                {isHost && (
                  <button
                    type="button"
                    onClick={() => sendMsg({ type: 'game:next' })}
                    className="shrink-0 rounded-xl bg-violet-600 hover:bg-violet-700 px-5 py-2.5 text-xs font-black text-white"
                  >
                    {questionIndex + 1 < totalQuestions ? 'Sonraki Soru →' : 'Final Podyumunu Aç'}
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Live Standings */}
          <div className="rounded-3xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="text-xs font-black uppercase tracking-wider text-slate-500 mb-3">
              Canlı Skor Tablosu
            </div>
            <div className="space-y-2 tabular-nums">
              {players.map((p, idx) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-800/40"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-5 text-xs font-black text-slate-400">#{idx + 1}</span>
                    <span className="text-lg">{p.avatar}</span>
                    <span className="text-xs font-black text-slate-900 dark:text-white">{p.name}</span>
                    {p.streak >= 2 && (
                      <span className="inline-flex items-center gap-0.5 text-[11px] font-black text-amber-600">
                        <Flame className="h-3.5 w-3.5" /> {p.streak}x
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 text-xs font-black">
                    {status === 'question' && (
                      <span className="text-[11px] text-slate-400">
                        {p.answered ? 'Yanıtladı' : 'Düşünüyor...'}
                      </span>
                    )}
                    {status === 'reveal' && p.lastPoints > 0 && (
                      <span className="text-emerald-600">+{p.lastPoints}</span>
                    )}
                    <span className="text-violet-700 dark:text-violet-300">{p.score} puan</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* PODIUM */}
      {status === 'finished' && (
        <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900 text-center space-y-6">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-500 text-slate-950">
            <Trophy className="h-8 w-8" />
          </div>
          <div>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white">Yarışma Tamamlandı!</h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              {connected ? 'Bağlantı aktif · Kazandığın skor XP puanına dönüştürüldü.' : 'Final Sıralaması'}
            </p>
          </div>

          <div className="max-w-lg mx-auto space-y-2.5 tabular-nums text-left">
            {players.map((p, idx) => (
              <div
                key={p.id}
                className={`flex items-center justify-between rounded-2xl border p-4 ${
                  idx === 0
                    ? 'border-amber-300 bg-amber-50/70 dark:border-amber-700 dark:bg-amber-950/30'
                    : 'border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-800/40'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-lg font-black text-amber-600 w-6">
                    {idx === 0 ? <Crown className="h-5 w-5" /> : `#${idx + 1}`}
                  </span>
                  <span className="text-2xl">{p.avatar}</span>
                  <span className="text-sm font-black text-slate-900 dark:text-white">{p.name}</span>
                </div>
                <span className="text-base font-black text-violet-700 dark:text-violet-300">
                  {p.score} puan
                </span>
              </div>
            ))}
          </div>

          <div className="flex justify-center gap-3">
            {isHost && (
              <button
                type="button"
                onClick={() => sendMsg({ type: 'game:start' })}
                className="rounded-2xl bg-violet-600 hover:bg-violet-700 px-6 py-3 text-xs font-black text-white"
              >
                Aynı Odada Tekrar Oyna
              </button>
            )}
            <button
              type="button"
              onClick={leaveRoom}
              className="rounded-2xl border border-slate-200 px-5 py-3 text-xs font-bold text-slate-700 dark:border-slate-700 dark:text-slate-200"
            >
              Ana Lobiye Dön
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
