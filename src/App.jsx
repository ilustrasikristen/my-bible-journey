import React, { useState, useEffect, useMemo } from 'react';
import { createClient } from '@supabase/supabase-js';

// Inisialisasi Supabase dari Environment Variables Vercel
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
const supabase = supabaseUrl && supabaseAnonKey ? createClient(supabaseUrl, supabaseAnonKey) : null;

// Konfigurasi Admin Lokal
const DEFAULT_ADMIN_PIN = '1234';
const ADMIN_PIN_KEY = 'mbj_admin_pin';
const ADMIN_SESSION_KEY = 'mbj_is_admin';
const CUSTOM_IMAGES_KEY = 'mbj_custom_session_images';
const USER_STORAGE_KEY = 'mbj_user_profile';

// Path default gambar per sesi (tanpa label/nama file di layar)
const DEFAULT_SESSION_IMAGES = {
  beranda: '/illustrations/1.png',
  bacaan: '/illustrations/2.png',
  doa: '/illustrations/3.png',
  sertifikat: '/illustrations/4.png',
  admin: '/illustrations/5.png',
};

// Daftar opsi gambar bawaan di folder public/illustrations/
const AVAILABLE_GALLERY = [
  '/illustrations/1.png',
  '/illustrations/2.png',
  '/illustrations/3.png',
  '/illustrations/4.png',
  '/illustrations/5.png',
  '/illustrations/6.png',
];

// Navigasi khusus pengguna biasa (TIDAK ADA TAB ADMIN)
const USER_TABS = [
  { id: 'beranda', label: 'Beranda', icon: '🏠' },
  { id: 'bacaan', label: 'Bacaan', icon: '📖' },
  { id: 'doa', label: 'Doa', icon: '🙏' },
  { id: 'sertifikat', label: 'Sertifikat', icon: '🏅' },
];

// Rencana bacaan 365 hari berurutan (Kejadian - Wahyu)
const BIBLE_BOOKS = [
  { name: 'Kejadian', chapters: 50 }, { name: 'Keluaran', chapters: 40 }, { name: 'Imamat', chapters: 27 },
  { name: 'Bilangan', chapters: 36 }, { name: 'Ulangan', chapters: 34 }, { name: 'Yosua', chapters: 24 },
  { name: 'Hakim-hakim', chapters: 21 }, { name: 'Rut', chapters: 4 }, { name: '1 Samuel', chapters: 31 },
  { name: '2 Samuel', chapters: 24 }, { name: '1 Raja-raja', chapters: 22 }, { name: '2 Raja-raja', chapters: 25 },
  { name: '1 Tawarikh', chapters: 29 }, { name: '2 Tawarikh', chapters: 36 }, { name: 'Ezra', chapters: 10 },
  { name: 'Nehemia', chapters: 13 }, { name: 'Ester', chapters: 10 }, { name: 'Ayub', chapters: 42 },
  { name: 'Mazmur', chapters: 150 }, { name: 'Amsal', chapters: 31 }, { name: 'Pengkhotbah', chapters: 12 },
  { name: 'Kidung Agung', chapters: 8 }, { name: 'Yesaya', chapters: 66 }, { name: 'Yeremia', chapters: 52 },
  { name: 'Ratapan', chapters: 5 }, { name: 'Yehezkiel', chapters: 48 }, { name: 'Daniel', chapters: 12 },
  { name: 'Hosea', chapters: 14 }, { name: 'Yoel', chapters: 3 }, { name: 'Amos', chapters: 9 },
  { name: 'Obaja', chapters: 1 }, { name: 'Yunus', chapters: 4 }, { name: 'Mikha', chapters: 7 },
  { name: 'Nahum', chapters: 3 }, { name: 'Habakuk', chapters: 3 }, { name: 'Zefanya', chapters: 3 },
  { name: 'Hagai', chapters: 2 }, { name: 'Zakharia', chapters: 14 }, { name: 'Maleakhi', chapters: 4 },
  { name: 'Matius', chapters: 28 }, { name: 'Markus', chapters: 16 }, { name: 'Lukas', chapters: 24 },
  { name: 'Yohanes', chapters: 21 }, { name: 'Kisah Para Rasul', chapters: 28 }, { name: 'Roma', chapters: 16 },
  { name: '1 Korintus', chapters: 16 }, { name: '2 Korintus', chapters: 13 }, { name: 'Galatia', chapters: 6 },
  { name: 'Efesus', chapters: 6 }, { name: 'Filipi', chapters: 4 }, { name: 'Kolose', chapters: 4 },
  { name: '1 Tesalonika', chapters: 5 }, { name: '2 Tesalonika', chapters: 3 }, { name: '1 Timotius', chapters: 6 },
  { name: '2 Timotius', chapters: 4 }, { name: 'Titus', chapters: 3 }, { name: 'Filemon', chapters: 1 },
  { name: 'Ibrani', chapters: 13 }, { name: 'Yakobus', chapters: 5 }, { name: '1 Petrus', chapters: 5 },
  { name: '2 Petrus', chapters: 3 }, { name: '1 Yohanes', chapters: 5 }, { name: '2 Yohanes', chapters: 1 },
  { name: '3 Yohanes', chapters: 1 }, { name: 'Yudas', chapters: 1 }, { name: 'Wahyu', chapters: 22 },
];

function generate365Plan() {
  const allChapters = [];
  for (const book of BIBLE_BOOKS) {
    for (let ch = 1; ch <= book.chapters; ch++) {
      allChapters.push(`${book.name} ${ch}`);
    }
  }
  const plan = [];
  const totalChapters = allChapters.length;
  const perDayBase = Math.floor(totalChapters / 365);
  let remainder = totalChapters % 365;
  let index = 0;

  for (let day = 1; day <= 365; day++) {
    const count = perDayBase + (remainder > 0 ? 1 : 0);
    if (remainder > 0) remainder--;
    const slice = allChapters.slice(index, index + count);
    index += count;
    const label = slice.length > 1 ? `${slice[0]} – ${slice[slice.length - 1]}` : slice[0];
    plan.push({ day, passage: label });
  }
  return plan;
}

const READING_PLAN = generate365Plan();

// Komponen Banner Gambar Murni (tanpa teks/label/nama file)
function SessionBanner({ activeTab, customImages }) {
  const src = customImages?.[activeTab] || DEFAULT_SESSION_IMAGES[activeTab] || DEFAULT_SESSION_IMAGES.beranda;

  return (
    <div className="overflow-hidden rounded-2xl border border-amber-900/10 mb-4 bg-stone-100 shadow-sm">
      <img
        src={src}
        alt=""
        aria-hidden="true"
        className="w-full h-44 object-cover block"
      />
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [nameInput, setNameInput] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [loadingLogin, setLoadingLogin] = useState(false);

  const [activeTab, setActiveTab] = useState('beranda');
  const [completedDays, setCompletedDays] = useState([]);
  const [prayers, setPrayers] = useState([]);
  const [newPrayer, setNewPrayer] = useState('');
  const [isPrivatePrayer, setIsPrivatePrayer] = useState(false);
  const [prayerSubTab, setPrayerSubTab] = useState('bersama');

  const [devotional, setDevotional] = useState({
    verse: 'Mazmur 119:105 — Firman-Mu itu pelita bagi kakiku dan terang bagi jalanku.',
    message: 'Tetap semangat bertumbuh bersama Tuhan hari ini. Kamu tidak sendiri!',
  });

  // State khusus Admin tersembunyi
  const [isAdmin, setIsAdmin] = useState(false);
  const [secretClicks, setSecretClicks] = useState(0);
  const [showAdminPinModal, setShowAdminPinModal] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [newPinInput, setNewPinInput] = useState('');
  const [pinSavedMsg, setPinSavedMsg] = useState('');

  const [customImages, setCustomImages] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(CUSTOM_IMAGES_KEY)) || {};
    } catch {
      return {};
    }
  });

  // Load sesi user & devotional saat pertama dibuka
  useEffect(() => {
    try {
      const savedUser = localStorage.getItem(USER_STORAGE_KEY);
      if (savedUser) {
        const parsed = JSON.parse(savedUser);
        setUser(parsed);
        loadUserData(parsed.email);
      }
      if (localStorage.getItem(ADMIN_SESSION_KEY) === 'true') {
        setIsAdmin(true);
      }
    } catch {
      // Abaikan error localStorage
    }
    loadDevotional();
    loadPrayers();
  }, []);

  const getSavedPin = () => localStorage.getItem(ADMIN_PIN_KEY) || DEFAULT_ADMIN_PIN;

  async function loadDevotional() {
    if (!supabase) return;
    const { data } = await supabase
      .from('devotionals')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();
    if (data) {
      setDevotional({
        verse: data.verse || devotional.verse,
        message: data.message || devotional.message,
      });
    }
  }

  async function loadUserData(email) {
    if (!supabase || !email) return;
    const { data } = await supabase
      .from('reading_progress')
      .select('day_number')
      .eq('user_email', email);
    if (data) {
      setCompletedDays(data.map((item) => item.day_number));
    }
  }

  async function loadPrayers() {
    if (!supabase) return;
    const { data } = await supabase
      .from('prayers')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50);
    if (data) {
      setPrayers(data);
    }
  }

  // Login Pengguna Baru
  async function handleLogin(e) {
    e.preventDefault();
    if (!nameInput.trim() || !emailInput.trim()) return;
    setLoadingLogin(true);

    const profile = {
      name: nameInput.trim(),
      email: emailInput.trim().toLowerCase(),
    };

    try {
if (supabase) {
          const { data: existingProfile } = await supabase
            .from('profiles')
            .select('email')
            .eq('email', profile.email)
            .limit(1);

          if (!existingProfile || existingProfile.length === 0) {
            await supabase
              .from('profiles')
              .insert({ email: profile.email, name: profile.name });
          }
        }
    } catch {
      // Lanjutkan ke lokal jika jaringan/policy bermasalah
    }

    // Pastikan setiap akun baru login selalu mode user biasa (tanpa admin)
    localStorage.removeItem(ADMIN_SESSION_KEY);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(profile));
    setIsAdmin(false);
    setUser(profile);
    setActiveTab('beranda');
    await loadUserData(profile.email);
    setLoadingLogin(false);
  }

  function handleLogout() {
    localStorage.removeItem(USER_STORAGE_KEY);
    localStorage.removeItem(ADMIN_SESSION_KEY);
    setUser(null);
    setIsAdmin(false);
    setCompletedDays([]);
    setActiveTab('beranda');
  }

  async function toggleDay(day) {
    if (!user) return;
    const isDone = completedDays.includes(day);
    const updated = isDone
      ? completedDays.filter((d) => d !== day)
      : [...completedDays, day].sort((a, b) => a - b);

    setCompletedDays(updated);

 if (!supabase) return;
    const normalizedEmail = (user.email || '').trim().toLowerCase();

    if (isDone) {
      const { error } = await supabase
        .from('reading_progress')
        .delete()
        .eq('user_email', normalizedEmail)
        .eq('day_number', day);

      if (error) {
        console.error('Gagal hapus progress:', error);
        await loadUserData(normalizedEmail);
      }
    } else {
      const { data: existing, error: selectError } = await supabase
        .from('reading_progress')
        .select('id')
        .eq('user_email', normalizedEmail)
        .eq('day_number', day)
        .limit(1);

      if (selectError) {
        console.error('Gagal cek progress:', selectError);
        return;
      }

      if (!existing || existing.length === 0) {
        const { error: insertError } = await supabase
          .from('reading_progress')
          .insert({ user_email: normalizedEmail, day_number: day });

        if (insertError && insertError.code !== '23505') {
          console.error('Gagal simpan progress:', insertError);
          await loadUserData(normalizedEmail);
        }
      }
    }
 }

  async function handleSubmitPrayer(e) {
    e.preventDefault();
    if (!newPrayer.trim() || !user) return;

    const payload = {
      user_name: user.name,
      user_email: user.email,
      content: newPrayer.trim(),
      is_private: prayerSubTab === 'pribadi' ? true : isPrivatePrayer,
      is_answered: prayerSubTab === 'terjawab',
      pray_count: 0,
    };

    if (supabase) {
      const { data } = await supabase.from('prayers').insert(payload).select().single();
      if (data) setPrayers((prev) => [data, ...prev]);
    } else {
      setPrayers((prev) => [{ id: Date.now(), ...payload }, ...prev]);
    }
    setNewPrayer('');
  }

  async function handlePrayForSomeone(prayer) {
    const nextCount = (prayer.pray_count || 0) + 1;
    setPrayers((prev) =>
      prev.map((p) => (p.id === prayer.id ? { ...p, pray_count: nextCount } : p))
    );
    if (supabase && prayer.id) {
      await supabase.from('prayers').update({ pray_count: nextCount }).eq('id', prayer.id);
    }
  }

  async function handleToggleAnswered(prayer) {
    const nextVal = !prayer.is_answered;
    setPrayers((prev) =>
      prev.map((p) => (p.id === prayer.id ? { ...p, is_answered: nextVal } : p))
    );
    if (supabase && prayer.id) {
      await supabase.from('prayers').update({ is_answered: nextVal }).eq('id', prayer.id);
    }
  }

  async function handleDeletePrayer(prayer) {
    if (!window.confirm('Yakin ingin menghapus pokok doa ini?')) return;
    if (supabase) {
      await supabase.from('prayers').delete().eq('id', prayer.id);
    }
    setPrayers((prev) => prev.filter((p) => p.id !== prayer.id));
  }
  // Pemicu tersembunyi Admin: klik judul 5x
  function handleSecretAdminTrigger() {
    const next = secretClicks + 1;
    if (next >= 5) {
      setSecretClicks(0);
      setPinError('');
      setPinInput('');
      setShowAdminPinModal(true);
    } else {
      setSecretClicks(next);
    }
  }

  function handleVerifyPin(e) {
    e.preventDefault();
    if (pinInput.trim() === getSavedPin()) {
      localStorage.setItem(ADMIN_SESSION_KEY, 'true');
      setIsAdmin(true);
      setShowAdminPinModal(false);
      setActiveTab('admin');
    } else {
      setPinError('PIN salah. Coba lagi.');
    }
  }

  function handleChangePin(e) {
    e.preventDefault();
    if (newPinInput.trim().length < 4) {
      setPinSavedMsg('PIN minimal 4 karakter.');
      return;
    }
    localStorage.setItem(ADMIN_PIN_KEY, newPinInput.trim());
    setNewPinInput('');
    setPinSavedMsg('PIN admin berhasil diperbarui!');
    setTimeout(() => setPinSavedMsg(''), 3000);
  }

  async function handleSaveDevotional(e) {
    e.preventDefault();
    if (supabase) {
      await supabase.from('devotionals').insert({
        verse: devotional.verse,
        message: devotional.message,
      });
    }
    alert('Ayat harian dan kata penyemangat berhasil diperbarui!');
  }

  function handleSelectSessionImage(tabKey, imageUrl) {
    const next = { ...customImages, [tabKey]: imageUrl };
    setCustomImages(next);
    localStorage.setItem(CUSTOM_IMAGES_KEY, JSON.stringify(next));
  }

  const streakCount = useMemo(() => completedDays.length, [completedDays]);
  const progressPercent = Math.round((completedDays.length / 365) * 100);

  // =========================================================
  // 1. HALAMAN DEPAN (SEBELUM LOGIN) — BERSIH TANPA GALERI
  // =========================================================
  if (!user) {
    return (
      <div className="min-h-screen bg-[#FAF7F2] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-lg border border-amber-900/10 p-6 sm:p-8">
          <p className="text-xs font-semibold tracking-widest text-amber-700 uppercase">
            ILUSTRASI KRISTEN
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-stone-800 mt-1">
            MY BIBLE JOURNEY
          </h1>
          <p className="text-sm text-stone-500 mt-1">Rencana Bacaan Alkitab 365 Hari</p>

          <p className="text-sm text-stone-600 mt-4 leading-relaxed">
            Shalom sahabat! Senang kamu ada di sini, mari bertumbuh bersama Tuhan dalam firman-Nya
            setiap hari dan saling menguatkan dalam doa. Apapun situasimu hari ini kamu tidak sendiri.
            Tuhan Yesus selalu menyertai.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">
                Nama Panggilan
              </label>
              <input
                type="text"
                required
                placeholder="Contoh: Dina"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">
                Email
              </label>
              <input
                type="email"
                required
                placeholder="nama@email.com"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <button
              type="submit"
              disabled={loadingLogin}
              className="w-full bg-amber-700 hover:bg-amber-800 text-white font-semibold py-2.5 rounded-xl text-sm transition"
            >
              {loadingLogin ? 'Memproses...' : 'Mulai Perjalanan'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // =========================================================
  // 2. DASHBOARD SETELAH LOGIN
  // =========================================================
  return (
    <div className="min-h-screen bg-[#FAF7F2] pb-24">
      {/* Header */}
      <header className="sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-stone-200">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between">
          <div>
            <h1
              onClick={handleSecretAdminTrigger}
              className="text-sm font-bold tracking-wide text-stone-800 select-none cursor-default"
            >
              MY BIBLE JOURNEY
            </h1>
            <p className="text-xs text-stone-500">Shalom, {user.name}</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold">
              🔥 {streakCount} Hari
            </span>
            <button
              onClick={handleLogout}
              className="text-xs text-stone-400 hover:text-stone-700 px-2 py-1"
            >
              Keluar
            </button>
          </div>
        </div>
      </header>

      {/* Konten Utama */}
      <main className="max-w-2xl mx-auto px-4 pt-4">
        {/* Banner Gambar Murni per Sesi (tanpa teks/label/nama file) */}
        <SessionBanner activeTab={activeTab} customImages={customImages} />

        {/* TAB: BERANDA */}
        {activeTab === 'beranda' && (
          <div className="space-y-4">
            <div className="bg-white rounded-2xl border border-stone-200 p-4 shadow-sm">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-700 mb-1">
                Ayat Hari Ini
              </p>
              <p className="text-sm font-medium text-stone-800 leading-relaxed">
                {devotional.verse}
              </p>
              <p className="text-xs text-stone-500 mt-3 pt-3 border-t border-stone-100 leading-relaxed">
                {devotional.message}
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-stone-200 p-4 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-stone-700">Progres 365 Hari</span>
                <span className="text-xs font-bold text-amber-700">{progressPercent}%</span>
              </div>
              <div className="w-full h-2.5 bg-stone-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-amber-600 rounded-full transition-all"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <p className="text-xs text-stone-500 mt-2">
                {completedDays.length} dari 365 hari telah dibaca.
              </p>
            </div>
          </div>
        )}

        {/* TAB: BACAAN 365 HARI */}
        {activeTab === 'bacaan' && (
          <div className="bg-white rounded-2xl border border-stone-200 p-4 shadow-sm">
            <h2 className="text-sm font-bold text-stone-800 mb-3">
              Rencana Bacaan 365 Hari (Kejadian – Wahyu)
            </h2>
            <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-1">
              {READING_PLAN.map((item) => {
                const done = completedDays.includes(item.day);
                return (
                  <button
                    key={item.day}
                    onClick={() => toggleDay(item.day)}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl border text-left transition ${
                      done
                        ? 'bg-amber-50 border-amber-300 text-amber-900'
                        : 'bg-stone-50 border-stone-200 text-stone-700 hover:bg-stone-100'
                    }`}
                  >
                    <div>
                      <span className="text-xs font-bold mr-2">Hari {item.day}</span>
                      <span className="text-xs">{item.passage}</span>
                    </div>
                    <span className="text-sm">{done ? '✅' : '⬜'}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

       {/* TAB: DOA */}
        {activeTab === 'doa' && (
          <div className="space-y-4">
            <form
              onSubmit={handleSubmitPrayer}
              className="bg-white rounded-2xl border border-stone-200 p-4 shadow-sm space-y-3"
            >
             <h2 className="text-sm font-bold text-stone-800">
                {prayerSubTab === 'terjawab'
                  ? 'Tulis Kesaksian / Doa Terjawab'
                  : 'Tulis Pokok Doa'}
              </h2>
              <textarea
                rows={3}
                value={newPrayer}
                onChange={(e) => setNewPrayer(e.target.value)}
                placeholder={
                  prayerSubTab === 'terjawab'
                    ? 'Bagikan doa yang sudah dijawab Tuhan untuk menguatkan sesama...'
                    : 'Tuliskan doa pribadi atau permohonan doa bersama...'
                }
                className="w-full rounded-xl border border-stone-200 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 text-xs text-stone-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isPrivatePrayer}
                    onChange={(e) => setIsPrivatePrayer(e.target.checked)}
                    className="rounded"
                  />
                  Simpan sebagai doa pribadi
                </label>
                <button
                  type="submit"
                  className="bg-amber-700 hover:bg-amber-800 text-white text-xs font-semibold px-4 py-2 rounded-xl"
                >
                  Kirim Doa
                </button>
              </div>
            </form>

            {/* Sub-tab Doa Bersama / Doa Pribadi / Doa Terjawab */}
            {(() => {
              const visiblePrayers = prayers.filter(
                (p) => !p.is_private || p.user_email === user.email
              );
              const sharedPrayers = visiblePrayers.filter(
                (p) => !p.is_private && !p.is_answered
              );
              const privatePrayers = visiblePrayers.filter(
                (p) => p.is_private && p.user_email === user.email
              );
              const answeredPrayers = visiblePrayers.filter((p) => p.is_answered);

              const activeList =
                prayerSubTab === 'pribadi'
                  ? privatePrayers
                  : prayerSubTab === 'terjawab'
                  ? answeredPrayers
                  : sharedPrayers;

              return (
                <>
                  <div className="flex items-center gap-2 overflow-x-auto pb-1">
                    <button
                      type="button"
                      onClick={() => setPrayerSubTab('bersama')}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border transition ${
                        prayerSubTab === 'bersama'
                          ? 'bg-amber-700 text-white border-amber-700'
                          : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-50'
                      }`}
                    >
                      Doa Bersama ({sharedPrayers.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setPrayerSubTab('pribadi')}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border transition ${
                        prayerSubTab === 'pribadi'
                          ? 'bg-amber-700 text-white border-amber-700'
                          : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-50'
                      }`}
                    >
                      Doa Pribadi ({privatePrayers.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setPrayerSubTab('terjawab')}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border transition ${
                        prayerSubTab === 'terjawab'
                          ? 'bg-emerald-700 text-white border-emerald-700'
                          : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-50'
                      }`}
                    >
                      Doa Terjawab ({answeredPrayers.length})
                    </button>
                  </div>

                  <div className="space-y-3">
                    {activeList.length === 0 ? (
                      <div className="bg-white rounded-2xl border border-stone-200 p-6 text-center text-xs text-stone-500">
                        Belum ada pokok doa di bagian ini.
                      </div>
                    ) : (
                      activeList.map((prayer) => (
                        <div
                          key={prayer.id}
                          className="bg-white rounded-2xl border border-stone-200 p-4 shadow-sm"
                        >
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-xs font-bold text-stone-800">
                              {prayer.user_name || prayer.author_name || 'Sahabat'}{' '}
                              {prayer.is_private ? '(Pribadi)' : ''}
                            </span>
                            {prayer.is_answered && (
                              <span className="text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full">
                                Doa Terjawab
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-stone-700 leading-relaxed">
                            {prayer.content}
                          </p>
                          <div className="flex items-center gap-3 mt-3 pt-2 border-t border-stone-100">
                            <button
                              type="button"
                              onClick={() => handlePrayForSomeone(prayer)}
                              className="text-xs font-semibold text-amber-700 hover:underline"
                            >
                              🙏 Amin / Didoakan ({prayer.pray_count || 0})
                            </button>
{prayer.user_email === user.email && (
                              <button
                                type="button"
                                onClick={() => handleToggleAnswered(prayer)}
                                className="text-xs text-stone-500 hover:text-emerald-700"
                              >
                                {prayer.is_answered ? 'Batal terjawab' : 'Tandai terjawab'}
                              </button>
                            )}
                            {isAdmin && (
                              <button
                                type="button"
                                onClick={() => handleDeletePrayer(prayer)}
                                className="text-xs font-semibold text-red-600 hover:underline ml-auto"
                              >
                                Hapus
                              </button>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </>
              );
            })()}
          </div>
        )}
        {/* TAB: SERTIFIKAT */}
        {activeTab === 'sertifikat' && (
          <div className="bg-white rounded-3xl border-2 border-amber-200 p-6 text-center shadow-sm">
            <p className="text-[11px] tracking-widest uppercase text-amber-700 font-semibold">
              DIBERIKAN KEPADA SAHABAT
            </p>
            <h2 className="text-xl font-bold text-stone-800 mt-2">
              {user.name}
            </h2>
            <p className="text-xs text-stone-500 mt-1">
              Sebagai apresiasi atas ketekunan menyelesaikan perjalanan membaca Alkitab 365 hari.Setiap halaman yang dibaca adalah kesempatan untuk semakin mengenal Dia.Setiap firman yang direnungkan adalah benih yang dapat bertumbuh dalam kehidupan. <span className="font-bold text-amber-700">{completedDays.length}</span> dari 365 hari bacaan Alkitab.
            </p>
            <div className="my-4 h-px bg-amber-100" />
            <p className="text-xs italic text-stone-600 leading-relaxed">
              "Firman-Mu itu pelita bagi kakiku dan terang bagi jalanku."
              <br />
              <span className="font-semibold not-italic text-stone-800">— Mazmur 119:105</span>
            </p>
          </div>
        )}

        {/* TAB: KHUSUS ADMIN (Hanya terbuka lewat klik judul 5x + PIN) */}
        {activeTab === 'admin' && isAdmin && (
          <div className="space-y-4">
            <div className="bg-white rounded-2xl border border-stone-200 p-4 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-bold text-stone-800">Panel Admin</h2>
                <button
                  onClick={() => setActiveTab('beranda')}
                  className="text-xs text-amber-700 font-semibold"
                >
                  Kembali ke Beranda
                </button>
              </div>

              <form onSubmit={handleSaveDevotional} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1">
                    Ayat Harian
                  </label>
                  <textarea
                    rows={2}
                    value={devotional.verse}
                    onChange={(e) => setDevotional({ ...devotional, verse: e.target.value })}
                    className="w-full rounded-xl border border-stone-200 p-2.5 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-600 mb-1">
                    Kata Penyemangat
                  </label>
                  <textarea
                    rows={2}
                    value={devotional.message}
                    onChange={(e) => setDevotional({ ...devotional, message: e.target.value })}
                    className="w-full rounded-xl border border-stone-200 p-2.5 text-xs"
                  />
                </div>
                <button
                  type="submit"
                  className="bg-amber-700 text-white text-xs font-semibold px-4 py-2 rounded-xl"
                >
                  Simpan Ayat & Pesan
                </button>
              </form>
            </div>

            {/* Pengatur Gambar per Sesi */}
            <div className="bg-white rounded-2xl border border-stone-200 p-4 shadow-sm space-y-3">
              <h3 className="text-xs font-bold text-stone-800 uppercase tracking-wider">
                Atur Gambar per Sesi
              </h3>
              {['beranda', 'bacaan', 'doa', 'sertifikat', 'admin'].map((tabKey) => {
                const activeSrc = customImages[tabKey] || DEFAULT_SESSION_IMAGES[tabKey];
                return (
                  <div key={tabKey} className="pt-2 border-t border-stone-100 first:border-0 first:pt-0">
                    <p className="text-xs font-semibold text-stone-700 capitalize mb-2">{tabKey}</p>
                    <div className="grid grid-cols-6 gap-2">
                      {AVAILABLE_GALLERY.map((imgSrc) => (
                        <button
                          key={imgSrc}
                          type="button"
                          onClick={() => handleSelectSessionImage(tabKey, imgSrc)}
                          className={`rounded-lg overflow-hidden border-2 ${
                            activeSrc === imgSrc ? 'border-amber-600' : 'border-transparent'
                          }`}
                        >
                          <img src={imgSrc} alt="" className="w-full h-10 object-cover block" />
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Ganti PIN Admin (Lokal) */}
            <form
              onSubmit={handleChangePin}
              className="bg-white rounded-2xl border border-stone-200 p-4 shadow-sm space-y-2"
            >
              <h3 className="text-xs font-bold text-stone-800 uppercase tracking-wider">
                Ganti PIN Admin
              </h3>
              <div className="flex gap-2">
                <input
                  type="password"
                  placeholder="PIN baru (min. 4 digit)"
                  value={newPinInput}
                  onChange={(e) => setNewPinInput(e.target.value)}
                  className="flex-1 rounded-xl border border-stone-200 px-3 py-2 text-xs"
                />
                <button
                  type="submit"
                  className="bg-stone-800 text-white text-xs font-semibold px-4 py-2 rounded-xl"
                >
                  Ubah
                </button>
              </div>
              {pinSavedMsg && <p className="text-xs text-emerald-700">{pinSavedMsg}</p>}
            </form>
          </div>
        )}
      </main>

      {/* Bottom Navigation — HANYA 4 TAB PENGGUNA (TIDAK ADA ADMIN) */}
      <nav className="fixed bottom-0 inset-x-0 z-20 bg-white border-t border-stone-200">
        <div className="max-w-2xl mx-auto grid grid-cols-4">
          {USER_TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-2.5 flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition ${
                  active ? 'text-amber-700 font-bold' : 'text-stone-400 hover:text-stone-700'
                }`}
              >
                <span className="text-base">{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Modal PIN Admin Tersembunyi */}
      {showAdminPinModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <form
            onSubmit={handleVerifyPin}
            className="w-full max-w-xs bg-white rounded-2xl p-5 shadow-xl space-y-3"
          >
            <h3 className="text-sm font-bold text-stone-800">Masukkan PIN Admin</h3>
            <input
              type="password"
              autoFocus
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="PIN"
              className="w-full rounded-xl border border-stone-200 px-3 py-2 text-sm"
            />
            {pinError && <p className="text-xs text-red-600">{pinError}</p>}
            <div className="flex gap-2 justify-end">
              <button
                type="button"
                onClick={() => setShowAdminPinModal(false)}
                className="text-xs text-stone-500 px-3 py-2"
              >
                Batal
              </button>
              <button
                type="submit"
                className="bg-amber-700 text-white text-xs font-semibold px-4 py-2 rounded-xl"
              >
                Masuk
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
}
