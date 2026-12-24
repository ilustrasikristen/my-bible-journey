import React, { useState, useMemo, useRef } from 'react';

const getEnvVar = (key) => {
  try {
    if (typeof window !== 'undefined' && window.__ENV__ && window.__ENV__[key]) {
      return window.__ENV__[key];
    }
    if (typeof process !== 'undefined' && process.env && process.env[key]) {
      return process.env[key];
    }
  } catch (e) {
    // ignore
  }
  return '';
};

const SUPABASE_URL = getEnvVar('VITE_SUPABASE_URL');
const SUPABASE_ANON_KEY = getEnvVar('VITE_SUPABASE_ANON_KEY');
const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

// Daftar kitab & pasal untuk menyusun 365 hari bacaan berurutan (Kejadian - Wahyu)
const BIBLE_BOOKS = [
  ['Kejadian', 50], ['Keluaran', 40], ['Imamat', 27], ['Bilangan', 36], ['Ulangan', 34],
  ['Yosua', 24], ['Hakim-hakim', 21], ['Rut', 4], ['1 Samuel', 31], ['2 Samuel', 24],
  ['1 Raja-raja', 22], ['2 Raja-raja', 25], ['1 Tawarikh', 29], ['2 Tawarikh', 36],
  ['Ezra', 10], ['Nehemia', 13], ['Ester', 10], ['Ayub', 42], ['Mazmur', 150],
  ['Amsal', 31], ['Pengkhotbah', 12], ['Kidung Agung', 8], ['Yesaya', 66],
  ['Yeremia', 52], ['Ratapan', 5], ['Yehezkiel', 48], ['Daniel', 12], ['Hosea', 14],
  ['Yoel', 3], ['Amos', 9], ['Obaja', 1], ['Yunus', 4], ['Mikha', 7], ['Nahum', 3],
  ['Habakuk', 3], ['Zefanya', 3], ['Hagai', 2], ['Zakharia', 14], ['Maleakhi', 4],
  ['Matius', 28], ['Markus', 16], ['Lukas', 24], ['Yohanes', 21], ['Kisah Para Rasul', 28],
  ['Roma', 16], ['1 Korintus', 16], ['2 Korintus', 13], ['Galatia', 6], ['Efesus', 6],
  ['Filipi', 4], ['Kolose', 4], ['1 Tesalonika', 5], ['2 Tesalonika', 3], ['1 Timotius', 6],
  ['2 Timotius', 4], ['Titus', 3], ['Filemon', 1], ['Ibrani', 13], ['Yakobus', 5],
  ['1 Petrus', 5], ['2 Petrus', 3], ['1 Yohanes', 5], ['2 Yohanes', 1], ['3 Yohanes', 1],
  ['Yudas', 1], ['Wahyu', 22]
];

function generate365DayPlan() {
  const chapters = [];
  BIBLE_BOOKS.forEach(([book, count]) => {
    for (let i = 1; i <= count; i++) {
      chapters.push({ book, chapter: i });
    }
  });

  const plan = [];
  const totalChapters = chapters.length; // 1189 pasal
  const basePerDay = Math.floor(totalChapters / 365);
  let extra = totalChapters % 365;
  let index = 0;

  for (let day = 1; day <= 365; day++) {
    const count = basePerDay + (extra > 0 ? 1 : 0);
    if (extra > 0) extra--;
    const slice = chapters.slice(index, index + count);
    index += count;

    const first = slice[0];
    const last = slice[slice.length - 1];
    let label = '';
    if (first.book === last.book) {
      label = first.chapter === last.chapter
        ? `${first.book} ${first.chapter}`
        : `${first.book} ${first.chapter}–${last.chapter}`;
    } else {
      label = `${first.book} ${first.chapter} – ${last.book} ${last.chapter}`;
    }

    plan.push({
      day,
      passage: label,
      bookGroup: first.book,
      chaptersCount: slice.length,
    });
  }
  return plan;
}

const DEFAULT_ILLUSTRATIONS = [
  { id: 1, title: 'Ilustrasi 1', subtitle: 'Kasih & Pengharapan', src: '/illustrations/ilustrasi-1.jpg' },
  { id: 2, title: 'Ilustrasi 2', subtitle: 'Damai Sejahtera', src: '/illustrations/ilustrasi-2.jpg' },
  { id: 3, title: 'Ilustrasi 3', subtitle: 'Doa Harian', src: '/illustrations/ilustrasi-3.jpg' },
  { id: 4, title: 'Ilustrasi 4', subtitle: 'Terang Dunia', src: '/illustrations/ilustrasi-4.jpg' },
  { id: 5, title: 'Ilustrasi 5', subtitle: 'Iman yang Bertumbuh', src: '/illustrations/ilustrasi-5.jpg' },
  { id: 6, title: 'Ilustrasi 6', subtitle: 'Bersyukur Selalu', src: '/illustrations/ilustrasi-6.jpg' },
];

const INITIAL_PERSONAL_PRAYERS = [
  {
    id: 1,
    content: 'Tuhan Yesus, berikan aku hati yang konsisten untuk membaca Firman-Mu setiap hari sepanjang tahun ini.',
    isAnswered: false,
    date: 'Hari ini',
  },
];

const INITIAL_COMMUNITY_PRAYERS = [
  {
    id: 101,
    author: 'Rina',
    content: 'Mohon dukungan doa untuk kesembuhan orang tua saya dan kekuatan bagi keluarga kami.',
    amenCount: 12,
    hasPrayed: false,
    date: '2 jam lalu',
  },
  {
    id: 102,
    author: 'Daniel',
    content: 'Doakan proses wawancara kerja minggu depan agar berjalan sesuai kehendak Tuhan.',
    amenCount: 8,
    hasPrayed: false,
    date: '5 jam lalu',
  },
];

// Komponen Ikon SVG Inline (ringan & bebas konflik React 18)
function IconBase({ children, className = 'w-5 h-5' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {children}
    </svg>
  );
}

const IconBook = ({ className }) => (
  <IconBase className={className}>
    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
  </IconBase>
);

const IconFlame = ({ className }) => (
  <IconBase className={className}>
    <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
  </IconBase>
);

const IconHeart = ({ className }) => (
  <IconBase className={className}>
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
  </IconBase>
);

const IconAward = ({ className }) => (
  <IconBase className={className}>
    <circle cx="12" cy="8" r="7" />
    <polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88" />
  </IconBase>
);

const IconCheck = ({ className }) => (
  <IconBase className={className}>
    <polyline points="20 6 9 17 4 12" />
  </IconBase>
);

const IconShield = ({ className }) => (
  <IconBase className={className}>
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
  </IconBase>
);

const IconUpload = ({ className }) => (
  <IconBase className={className}>
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="17 8 12 3 7 8" />
    <line x1="12" y1="3" x2="12" y2="15" />
  </IconBase>
);

const IconTrash = ({ className }) => (
  <IconBase className={className}>
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
    <path d="M10 11v6" />
    <path d="M14 11v6" />
    <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
  </IconBase>
);

export default function App() {
  const readingPlan = useMemo(() => generate365DayPlan(), []);
  const fileInputRef = useRef(null);
  const [uploadSlotId, setUploadSlotId] = useState(null);

  // State User & Onboarding
  const [user, setUser] = useState(null);
  const [nicknameInput, setNicknameInput] = useState('');
  const [emailInput, setEmailInput] = useState('');

  // Navigasi
  const [activeTab, setActiveTab] = useState('dashboard'); // dashboard | reading | prayer | certificate | admin

  // Ilustrasi (6 slot)
  const [illustrations, setIllustrations] = useState(DEFAULT_ILLUSTRATIONS);

  // Progres Bacaan & Streak
  const [completedDays, setCompletedDays] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');

  // Ruang Doa
  const [prayerSubTab, setPrayerSubTab] = useState('private'); // private | community
  const [personalPrayers, setPersonalPrayers] = useState(INITIAL_PERSONAL_PRAYERS);
  const [communityPrayers, setCommunityPrayers] = useState(INITIAL_COMMUNITY_PRAYERS);
  const [newPrayerText, setNewPrayerText] = useState('');

  // Devotional / Ayat Admin
  const [devotional, setDevotional] = useState({
    reference: 'Mazmur 119:105',
    verse: 'Firman-Mu itu pelita bagi kakiku dan terang bagi jalanku.',
    message: 'Tetap semangat melangkah hari ini! Tuhan berjalan bersamamu.',
  });

  // Admin
  const [isAdminUnlocked, setIsAdminUnlocked] = useState(false);
  const [adminPin, setAdminPin] = useState('');
  const [adminRefInput, setAdminRefInput] = useState(devotional.reference);
  const [adminVerseInput, setAdminVerseInput] = useState(devotional.verse);
  const [adminMsgInput, setAdminMsgInput] = useState(devotional.message);

  // Hitung Streak sederhana
  const streakCount = useMemo(() => {
    if (completedDays.length === 0) return 0;
    const sorted = [...completedDays].sort((a, b) => a - b);
    let maxStreak = 1;
    let current = 1;
    for (let i = 1; i < sorted.length; i++) {
      if (sorted[i] === sorted[i - 1] + 1) {
        current++;
        maxStreak = Math.max(maxStreak, current);
      } else if (sorted[i] !== sorted[i - 1]) {
        current = 1;
      }
    }
    return maxStreak;
  }, [completedDays]);

  const progressPercent = Math.round((completedDays.length / 365) * 100);

  const handleLogin = (e) => {
    e.preventDefault();
    if (!nicknameInput.trim() || !emailInput.trim()) return;
    setUser({
      nickname: nicknameInput.trim(),
      email: emailInput.trim().toLowerCase(),
    });
  };

  const toggleDayComplete = (dayNum) => {
    setCompletedDays((prev) =>
      prev.includes(dayNum) ? prev.filter((d) => d !== dayNum) : [...prev, dayNum]
    );
  };

  const filteredPlan = useMemo(() => {
    if (!searchQuery.trim()) return readingPlan.slice(0, 60);
    const q = searchQuery.toLowerCase();
    return readingPlan.filter(
      (item) =>
        item.passage.toLowerCase().includes(q) ||
        String(item.day).includes(q)
    );
  }, [readingPlan, searchQuery]);

  const handleAddPersonalPrayer = (e) => {
    e.preventDefault();
    if (!newPrayerText.trim()) return;
    setPersonalPrayers((prev) => [
      { id: Date.now(), content: newPrayerText.trim(), isAnswered: false, date: 'Baru saja' },
      ...prev,
    ]);
    setNewPrayerText('');
  };

  const togglePrayerAnswered = (id) => {
    setPersonalPrayers((prev) =>
      prev.map((p) => (p.id === id ? { ...p, isAnswered: !p.isAnswered } : p))
    );
  };

  const deletePersonalPrayer = (id) => {
    setPersonalPrayers((prev) => prev.filter((p) => p.id !== id));
  };

  const handleAddCommunityPrayer = (e) => {
    e.preventDefault();
    if (!newPrayerText.trim()) return;
    setCommunityPrayers((prev) => [
      {
        id: Date.now(),
        author: user ? user.nickname : 'Sahabat',
        content: newPrayerText.trim(),
        amenCount: 0,
        hasPrayed: false,
        date: 'Baru saja',
      },
      ...prev,
    ]);
    setNewPrayerText('');
  };

  const toggleAmenCommunity = (id) => {
    setCommunityPrayers((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        const nextPrayed = !p.hasPrayed;
        return {
          ...p,
          hasPrayed: nextPrayed,
          amenCount: nextPrayed ? p.amenCount + 1 : Math.max(0, p.amenCount - 1),
        };
      })
    );
  };

  const handleIllustrationUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file || !uploadSlotId) return;
    const reader = new FileReader();
    reader.onload = () => {
      setIllustrations((prev) =>
        prev.map((item) => (item.id === uploadSlotId ? { ...item, src: reader.result } : item))
      );
      setUploadSlotId(null);
    };
    reader.readAsDataURL(file);
  };

  const handleUnlockAdmin = (e) => {
    e.preventDefault();
    if (adminPin === '1234') {
      setIsAdminUnlocked(true);
    } else {
      alert('PIN salah! PIN default adalah 1234.');
    }
  };

  const handleSaveDevotional = (e) => {
    e.preventDefault();
    setDevotional({
      reference: adminRefInput.trim() || 'Mazmur 119:105',
      verse: adminVerseInput.trim() || 'Firman-Mu itu pelita bagi kakiku dan terang bagi jalanku.',
      message: adminMsgInput.trim() || 'Tetap semangat melangkah hari ini!',
    });
    alert('Ayat & kata penyemangat berhasil diperbarui!');
  };

  // Halaman Onboarding / Login
  if (!user) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] text-[#2F3A34] flex items-center justify-center p-4 font-sans">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-sm border border-[#E6E0D6] overflow-hidden">
          <div className="bg-[#5A7D6C] text-white px-6 py-8 text-center">
            <span className="inline-block text-[11px] tracking-[0.2em] uppercase bg-white/15 px-3 py-1 rounded-full mb-3">
              ILUSTRASI KRISTEN
            </span>
            <h1 className="text-2xl font-bold tracking-wide">MY BIBLE JOURNEY</h1>
            <p className="text-xs text-white/85 mt-1">Rencana Bacaan Alkitab 365 Hari</p>
          </div>

          <div className="p-6">
            <div className="bg-[#FAF8F5] border border-[#EAE4DA] rounded-2xl p-4 mb-5 text-sm leading-relaxed text-[#46524B]">
              Shalom sahabat! Senang kamu ada disini, mari bertumbuh bersama Tuhan dalam firmanNYA setiap hari dan saling menguatkan dalam doa. Apapun situasimu hari ini kamu tidak sendiri. Tuhan Yesus selalu menyertai.
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#5A7D6C] mb-1">
                  Nama Panggilan
                </label>
                <input
                  type="text"
                  required
                  value={nicknameInput}
                  onChange={(e) => setNicknameInput(e.target.value)}
                  placeholder="Contoh: Dina"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#D8D1C5] focus:outline-none focus:ring-2 focus:ring-[#5A7D6C] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#5A7D6C] mb-1">
                  Email
                </label>
                <input
                  type="email"
                  required
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="nama@email.com"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#D8D1C5] focus:outline-none focus:ring-2 focus:ring-[#5A7D6C] text-sm"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-[#5A7D6C] hover:bg-[#496758] text-white font-semibold py-3 rounded-xl transition text-sm"
              >
                Mulai Perjalanan
              </button>
            </form>

            <div className="mt-6">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8C8476] mb-2 text-center">
                Galeri Tema Ilustrasi Kristen
              </p>
              <div className="grid grid-cols-3 gap-2">
                {illustrations.map((item) => (
                  <div
                    key={item.id}
                    className="aspect-square rounded-xl overflow-hidden border border-[#EAE4DA] bg-[#F3EFE9] flex items-center justify-center relative"
                  >
                    <img
                      src={item.src}
                      alt={item.title}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                    <span className="text-[10px] text-[#8C8476] px-1 text-center">
                      {String(item.title)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#2F3A34] font-sans pb-24">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleIllustrationUpload}
      />

      {/* Header */}
      <header className="bg-white border-b border-[#EAE4DA] sticky top-0 z-20">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between">
          <div>
            <h1 className="font-bold text-base text-[#5A7D6C] tracking-wide">MY BIBLE JOURNEY</h1>
            <p className="text-xs text-[#7D776C]">
              Shalom, <span className="font-semibold text-[#2F3A34]">{user.nickname}</span>
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 bg-[#FDF3E3] text-[#B8862F] px-3 py-1 rounded-full text-xs font-bold">
              <IconFlame className="w-4 h-4" />
              <span>{streakCount} Hari</span>
            </div>
            {isSupabaseConfigured && (
              <span className="hidden sm:inline-block text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full">
                Supabase Aktif
              </span>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 pt-5 space-y-5">
        {/* TAB: DASHBOARD */}
        {activeTab === 'dashboard' && (
          <>
            {/* Kartu Ayat Admin */}
            <div className="bg-[#5A7D6C] text-white rounded-3xl p-5 shadow-sm">
              <span className="text-[10px] uppercase tracking-[0.18em] bg-white/15 px-2.5 py-1 rounded-full">
                Ayat & Penyemangat Hari Ini
              </span>
              <p className="text-base sm:text-lg font-medium mt-3 leading-relaxed">
                "{devotional.verse}"
              </p>
              <p className="text-xs font-semibold text-[#F4E3C1] mt-1">{devotional.reference}</p>
              <p className="text-xs text-white/85 mt-3 pt-3 border-t border-white/15">
                {devotional.message}
              </p>
            </div>

            {/* Ringkasan Progres */}
            <div className="bg-white rounded-3xl p-5 border border-[#EAE4DA]">
              <div className="flex items-center justify-between mb-2">
                <h2 className="font-bold text-sm">Progres Bacaan 365 Hari</h2>
                <span className="text-xs font-bold text-[#5A7D6C]">
                  {completedDays.length} / 365 ({progressPercent}%)
                </span>
              </div>
              <div className="w-full h-3 bg-[#EFEAE2] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#C89F5B] transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <p className="text-xs text-[#7D776C] mt-2">
                Urutan bacaan lengkap dari Kejadian hingga Wahyu.
              </p>
            </div>

            {/* Galeri 6 Ilustrasi Kristen */}
            <div className="bg-white rounded-3xl p-5 border border-[#EAE4DA]">
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-bold text-sm">Galeri Ilustrasi Kristen</h2>
                <span className="text-[11px] text-[#7D776C]">Ketuk untuk ganti gambar</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {illustrations.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setUploadSlotId(item.id);
                      fileInputRef.current?.click();
                    }}
                    className="group relative aspect-square rounded-2xl overflow-hidden border border-[#EAE4DA] bg-[#F5F1EB] text-left"
                  >
                    <img
                      src={item.src}
                      alt={item.title}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/65 to-transparent p-2 text-white">
                      <p className="text-xs font-semibold leading-tight">{String(item.title)}</p>
                      <p className="text-[10px] text-white/80">{String(item.subtitle)}</p>
                    </div>
                    <div className="absolute top-2 right-2 bg-white/85 text-[#5A7D6C] p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition">
                      <IconUpload className="w-3.5 h-3.5" />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        {/* TAB: BACAAN ALKITAB */}
        {activeTab === 'reading' && (
          <div className="bg-white rounded-3xl p-5 border border-[#EAE4DA]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="font-bold text-base">Bacaan Alkitab (Kejadian – Wahyu)</h2>
                <p className="text-xs text-[#7D776C]">Centang hari yang sudah selesai dibaca</p>
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari hari / kitab..."
                className="px-3 py-2 rounded-xl border border-[#D8D1C5] text-xs focus:outline-none focus:ring-2 focus:ring-[#5A7D6C]"
              />
            </div>

            <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-1">
              {filteredPlan.map((item) => {
                const isDone = completedDays.includes(item.day);
                return (
                  <button
                    key={item.day}
                    type="button"
                    onClick={() => toggleDayComplete(item.day)}
                    className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl border text-left transition ${
                      isDone
                        ? 'bg-[#EEF4F0] border-[#5A7D6C]/40'
                        : 'bg-[#FAF8F5] border-[#EAE4DA] hover:bg-[#F3EFE8]'
                    }`}
                  >
                    <div>
                      <span className="text-[11px] font-bold text-[#5A7D6C] uppercase">
                        Hari {item.day}
                      </span>
                      <p className={`text-sm font-medium ${isDone ? 'line-through text-[#6D7B73]' : ''}`}>
                        {item.passage}
                      </p>
                    </div>
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center border ${
                        isDone
                          ? 'bg-[#5A7D6C] border-[#5A7D6C] text-white'
                          : 'border-[#C9C1B4] bg-white'
                      }`}
                    >
                      {isDone && <IconCheck className="w-4 h-4" />}
                    </div>
                  </button>
                );
              })}
            </div>
            {!searchQuery && (
              <p className="text-[11px] text-[#8C8476] mt-3 text-center">
                Menampilkan Hari 1–60. Gunakan kolom pencarian untuk melihat Hari 61–365.
              </p>
            )}
          </div>
        )}

        {/* TAB: RUANG DOA */}
        {activeTab === 'prayer' && (
          <div className="space-y-4">
            <div className="flex gap-2 bg-white p-1.5 rounded-2xl border border-[#EAE4DA]">
              <button
                type="button"
                onClick={() => setPrayerSubTab('private')}
                className={`flex-1 py-2 rounded-xl text-xs font-semibold transition ${
                  prayerSubTab === 'private'
                    ? 'bg-[#5A7D6C] text-white'
                    : 'text-[#5A7D6C] hover:bg-[#FAF8F5]'
                }`}
              >
                Jurnal Doaku & Terjawab
              </button>
              <button
                type="button"
                onClick={() => setPrayerSubTab('community')}
                className={`flex-1 py-2 rounded-xl text-xs font-semibold transition ${
                  prayerSubTab === 'community'
                    ? 'bg-[#5A7D6C] text-white'
                    : 'text-[#5A7D6C] hover:bg-[#FAF8F5]'
                }`}
              >
                Doakan Sesama
              </button>
            </div>

            {prayerSubTab === 'private' ? (
              <div className="bg-white rounded-3xl p-5 border border-[#EAE4DA] space-y-4">
                <h2 className="font-bold text-sm">Jurnal Doaku & Doa yang Terjawab</h2>
                <form onSubmit={handleAddPersonalPrayer} className="space-y-2">
                  <textarea
                    rows={3}
                    value={newPrayerText}
                    onChange={(e) => setNewPrayerText(e.target.value)}
                    placeholder="Tulis pokok doa pribadimu di sini..."
                    className="w-full p-3 rounded-2xl border border-[#D8D1C5] text-sm focus:outline-none focus:ring-2 focus:ring-[#5A7D6C]"
                  />
                  <button
                    type="submit"
                    className="bg-[#5A7D6C] text-white px-4 py-2 rounded-xl text-xs font-semibold"
                  >
                    Simpan ke Jurnal Doa
                  </button>
                </form>

                <div className="space-y-2">
                  {personalPrayers.map((p) => (
                    <div
                      key={p.id}
                      className={`p-4 rounded-2xl border ${
                        p.isAnswered
                          ? 'bg-[#EEF4F0] border-[#5A7D6C]/30'
                          : 'bg-[#FAF8F5] border-[#EAE4DA]'
                      }`}
                    >
                      <p className="text-sm">{p.content}</p>
                      <div className="flex items-center justify-between mt-3 pt-2 border-t border-black/5">
                        <span className="text-[11px] text-[#7D776C]">{p.date}</span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => togglePrayerAnswered(p.id)}
                            className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${
                              p.isAnswered
                                ? 'bg-[#5A7D6C] text-white'
                                : 'bg-white border border-[#5A7D6C] text-[#5A7D6C]'
                            }`}
                          >
                            {p.isAnswered ? 'Sudah Terjawab' : 'Tandai Terjawab'}
                          </button>
                          <button
                            type="button"
                            onClick={() => deletePersonalPrayer(p.id)}
                            className="text-red-500 p-1"
                            aria-label="Hapus doa"
                          >
                            <IconTrash className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-3xl p-5 border border-[#EAE4DA] space-y-4">
                <h2 className="font-bold text-sm">Doakan Sesama</h2>
                <form onSubmit={handleAddCommunityPrayer} className="space-y-2">
                  <textarea
                    rows={3}
                    value={newPrayerText}
                    onChange={(e) => setNewPrayerText(e.target.value)}
                    placeholder="Bagikan pokok doa agar sahabat lain bisa ikut mendoakan..."
                    className="w-full p-3 rounded-2xl border border-[#D8D1C5] text-sm focus:outline-none focus:ring-2 focus:ring-[#5A7D6C]"
                  />
                  <button
                    type="submit"
                    className="bg-[#C89F5B] text-white px-4 py-2 rounded-xl text-xs font-semibold"
                  >
                    Kirim Pokok Doa
                  </button>
                </form>

                <div className="space-y-2">
                  {communityPrayers.map((p) => (
                    <div key={p.id} className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#EAE4DA]">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-bold text-[#5A7D6C]">{p.author}</span>
                        <span className="text-[11px] text-[#7D776C]">{p.date}</span>
                      </div>
                      <p className="text-sm">{p.content}</p>
                      <button
                        type="button"
                        onClick={() => toggleAmenCommunity(p.id)}
                        className={`mt-3 inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full border transition ${
                          p.hasPrayed
                            ? 'bg-[#5A7D6C] border-[#5A7D6C] text-white'
                            : 'bg-white border-[#D8D1C5] text-[#5A7D6C]'
                        }`}
                      >
                        <IconHeart className="w-3.5 h-3.5" />
                        <span>Amin, saya doakan ({p.amenCount})</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB: SERTIFIKAT */}
        {activeTab === 'certificate' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border-4 border-double border-[#C89F5B] text-center shadow-sm">
            <p className="text-[11px] uppercase tracking-[0.25em] text-[#C89F5B] font-bold">
              Sertifikat Penyelesaian
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#5A7D6C] mt-2 tracking-wide">
              MY BIBLE JOURNEY
            </h2>
            <p className="text-xs sm:text-sm font-medium text-[#7D776C] mt-1">
              Perjalanan Iman 365 Hari Bersama Tuhan
            </p>

            <div className="my-6">
              <p className="text-xs text-[#7D776C]">Diberikan kepada sahabat:</p>
              <p className="text-2xl font-serif font-bold text-[#2F3A34] mt-1 border-b border-[#C89F5B] inline-block px-6 pb-1">
                {user.nickname}
              </p>
            </div>

            <p className="text-xs sm:text-sm text-[#46524B] leading-relaxed max-w-lg mx-auto">
              Sebagai apresiasi atas ketekunan menyelesaikan perjalanan membaca Alkitab selama 365 hari, setiap halaman yang dibaca adalah kesempatan untuk semakin mengenal Dia, setiap firman yang direnungkan adalah benih yang dapat bertumbuh dalam kehidupan.
            </p>

            <blockquote className="mt-5 text-xs sm:text-sm italic text-[#5A7D6C] font-medium">
              Mazmur 119:105 "Firman-Mu itu pelita bagi kakiku dan terang bagi jalanku."
            </blockquote>

            <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
              <span className="text-[11px] text-[#8C8476]">
                Status: {completedDays.length} / 365 hari selesai
              </span>
              <button
                type="button"
                onClick={() => window.print()}
                className="bg-[#5A7D6C] text-white px-5 py-2 rounded-xl text-xs font-semibold"
              >
                Cetak / Simpan PDF
              </button>
            </div>
          </div>
        )}

        {/* TAB: ADMIN */}
        {activeTab === 'admin' && (
          <div className="bg-white rounded-3xl p-5 border border-[#EAE4DA]">
            <h2 className="font-bold text-base mb-1">Dashboard Khusus Admin</h2>
            <p className="text-xs text-[#7D776C] mb-4">
              Perbarui ayat Alkitab & kata-kata penyemangat harian untuk dashboard.
            </p>

            {!isAdminUnlocked ? (
              <form onSubmit={handleUnlockAdmin} className="max-w-xs space-y-3">
                <input
                  type="password"
                  value={adminPin}
                  onChange={(e) => setAdminPin(e.target.value)}
                  placeholder="Masukkan PIN Admin (default: 1234)"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#D8D1C5] text-sm"
                />
                <button
                  type="submit"
                  className="bg-[#5A7D6C] text-white px-4 py-2 rounded-xl text-xs font-semibold"
                >
                  Buka Panel Admin
                </button>
              </form>
            ) : (
              <form onSubmit={handleSaveDevotional} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Referensi Ayat</label>
                  <input
                    type="text"
                    value={adminRefInput}
                    onChange={(e) => setAdminRefInput(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#D8D1C5] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Isi Ayat Alkitab</label>
                  <textarea
                    rows={2}
                    value={adminVerseInput}
                    onChange={(e) => setAdminVerseInput(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#D8D1C5] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Kata-kata Penyemangat</label>
                  <textarea
                    rows={2}
                    value={adminMsgInput}
                    onChange={(e) => setAdminMsgInput(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#D8D1C5] text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="bg-[#5A7D6C] text-white px-5 py-2.5 rounded-xl text-xs font-semibold"
                >
                  Simpan & Tayangkan
                </button>
              </form>
            )}
          </div>
        )}
      </main>

      {/* Navigasi Bawah */}
      <nav className="fixed bottom-0 inset-x-0 bg-white border-t border-[#EAE4DA] z-30">
        <div className="max-w-3xl mx-auto grid grid-cols-5">
          {[
            { id: 'dashboard', label: 'Beranda', Icon: IconFlame },
            { id: 'reading', label: 'Bacaan', Icon: IconBook },
            { id: 'prayer', label: 'Doa', Icon: IconHeart },
            { id: 'certificate', label: 'Sertifikat', Icon: IconAward },
            { id: 'admin', label: 'Admin', Icon: IconShield },
          ].map((nav) => {
            const active = activeTab === nav.id;
            const NavIcon = nav.Icon;
            return (
              <button
                key={nav.id}
                type="button"
                onClick={() => setActiveTab(nav.id)}
                className={`flex flex-col items-center justify-center py-2.5 text-[11px] font-medium transition ${
                  active ? 'text-[#5A7D6C] font-bold' : 'text-[#8C8476]'
                }`}
              >
                <NavIcon className="w-5 h-5 mb-0.5" />
                <span>{nav.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
