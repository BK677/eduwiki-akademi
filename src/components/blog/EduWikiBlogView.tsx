import React, { useEffect, useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { BLOG_POSTS, BlogPost, getBlogPostBySlug } from '../../data/blogData';
import { BlogCategory } from '../../data/blogMetadata';
import { parseBlogSlugPath } from '../../config/routes';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Copy,
  Moon,
  Search,
  Sun,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';

const CATEGORIES: ('Tümü' | BlogCategory)[] = [
  'Tümü',
  'Maarif Modeli',
  'Sınav Stratejileri',
  'Verimli Çalışma',
  'Matematik & Fen',
  'Dijital & Kodlama',
  'Rehberlik & Veli',
];

const CHECKLIST_STORAGE_KEY = 'eduwiki_blog_checklist_v1';

export const EduWikiBlogView: React.FC = () => {
  const { currentPathname, navigateToPath, setActiveTab, darkMode, toggleDarkMode, showToast } =
    useApp();

  const activeSlug = parseBlogSlugPath(currentPathname);
  const selectedPost = useMemo(
    () => (activeSlug ? getBlogPostBySlug(activeSlug) || null : null),
    [activeSlug]
  );

  const [activeCategory, setActiveCategory] = useState<'Tümü' | BlogCategory>('Tümü');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [fontScale, setFontScale] = useState<'normal' | 'large'>('normal');
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);
  const [scrollProgress, setScrollProgress] = useState<number>(0);

  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem(CHECKLIST_STORAGE_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // Track reading progress & sync dynamic SEO when viewing a specific article
  useEffect(() => {
    if (!selectedPost) {
      setScrollProgress(0);
      return;
    }

    const prevTitle = document.title;
    document.title = `${selectedPost.title} | EduWiki Blog`;

    const setMeta = (attr: 'name' | 'property', key: string, value: string) => {
      const el = document.querySelector(`meta[${attr}="${key}"]`);
      if (el) el.setAttribute('content', value);
    };
    setMeta('name', 'description', selectedPost.summary);
    setMeta('property', 'og:title', `${selectedPost.title} | EduWiki Blog`);
    setMeta('property', 'og:description', selectedPost.summary);

    const canonicalEl = document.querySelector('link[rel="canonical"]');
    if (canonicalEl) {
      canonicalEl.setAttribute('href', `${window.location.origin}/blog/${selectedPost.slug}`);
    }

    window.scrollTo({ top: 0, behavior: 'auto' });

    const handleScroll = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight =
        document.documentElement.scrollHeight - document.documentElement.clientHeight;
      if (docHeight <= 0) {
        setScrollProgress(0);
        return;
      }
      setScrollProgress(Math.min(100, Math.max(0, Math.round((scrollTop / docHeight) * 100))));
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        setIsSpeaking(false);
      }
      if (document.title.includes(selectedPost.title)) {
        document.title = prevTitle;
      }
    };
  }, [selectedPost]);

  const toggleChecklistItem = (slug: string, idx: number) => {
    const key = `${slug}:${idx}`;
    setCheckedItems((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      try {
        localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const openPost = (post: BlogPost) => {
    navigateToPath(`/blog/${post.slug}`, 'blog');
  };

  const goToBlogIndex = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
    navigateToPath('/blog', 'blog');
  };

  const copyPostLink = (slug?: string) => {
    const url = slug
      ? `${window.location.origin}/blog/${slug}`
      : `${window.location.origin}/blog`;
    navigator.clipboard
      ?.writeText(url)
      .then(() => {
        setCopiedSlug(slug || 'index');
        showToast('Yazı bağlantısı panoya kopyalandı.', 'success');
        setTimeout(() => setCopiedSlug(null), 2000);
      })
      .catch(() => {});
  };

  const toggleSpeakArticle = (post: BlogPost) => {
    if (!('speechSynthesis' in window)) {
      showToast('Tarayıcınız sesli okuma özelliğini desteklemiyor.', 'info');
      return;
    }
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }
    window.speechSynthesis.cancel();
    const spokenParts = [
      post.title,
      post.subtitle,
      ...post.sections.flatMap((s) => [s.heading, ...s.paragraphs, ...(s.bullets || [])]),
    ].join('. ');

    const utter = new SpeechSynthesisUtterance(spokenParts);
    utter.lang = 'tr-TR';
    utter.rate = 0.96;
    utter.onend = () => setIsSpeaking(false);
    utter.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utter);
    setIsSpeaking(true);
    showToast('Blog yazısı sesli okunuyor.', 'info');
  };

  const leadPost = useMemo(
    () => BLOG_POSTS.find((p) => p.featured) || BLOG_POSTS[0],
    []
  );

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLocaleLowerCase('tr-TR');
    return BLOG_POSTS.filter((post) => {
      if (activeCategory !== 'Tümü' && post.category !== activeCategory) {
        return false;
      }
      if (!q) return true;
      return (
        post.title.toLocaleLowerCase('tr-TR').includes(q) ||
        post.subtitle.toLocaleLowerCase('tr-TR').includes(q) ||
        post.summary.toLocaleLowerCase('tr-TR').includes(q) ||
        post.tags.some((t) => t.toLocaleLowerCase('tr-TR').includes(q))
      );
    });
  }, [activeCategory, searchQuery]);

  const showLeadHero = activeCategory === 'Tümü' && !searchQuery.trim();
  const gridPosts = showLeadHero
    ? filteredPosts.filter((p) => p.slug !== leadPost.slug)
    : filteredPosts;

  return (
    <div className="min-h-screen bg-[#faf8f5] text-[#14171a] dark:bg-slate-950 dark:text-slate-100 flex flex-col font-sans transition-colors">
      {/* Reading progress bar when viewing an article */}
      {selectedPost && (
        <div className="fixed top-0 left-0 right-0 z-50 h-0.5 bg-transparent pointer-events-none">
          <div
            className="h-full bg-[#e11d48] transition-[width] duration-150"
            style={{ width: `${scrollProgress}%` }}
          />
        </div>
      )}

      {/* 1. CLEAN 3-ZONE STANDALONE TOP BAR (No login/register buttons, no search bar overload) */}
      <header className="sticky top-0 z-40 border-b border-stone-200/90 bg-white/95 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Left: EduWiki Blog Editorial Wordmark */}
          <button
            type="button"
            onClick={goToBlogIndex}
            className="flex items-center gap-3 text-left group shrink-0"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#e11d48] text-white shadow-xs group-hover:bg-rose-700 transition">
              <BookOpen className="h-4.5 w-4.5" />
            </div>
            <div>
              <div className="text-base sm:text-lg font-black tracking-tight text-slate-900 dark:text-white leading-none">
                EduWiki Blog
              </div>
              <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mt-1">
                Eğitim Rehberleri · Maarif Modeli
              </div>
            </div>
          </button>

          {/* Center: Concise single-line navigation links */}
          <nav
            aria-label="Blog ve Açık Sayfalar"
            className="hidden md:flex items-center gap-6 text-xs font-bold text-slate-600 dark:text-slate-300"
          >
            <a
              href="/blog"
              onClick={(e) => {
                e.preventDefault();
                setActiveCategory('Tümü');
                setSearchQuery('');
                goToBlogIndex();
              }}
              className={`whitespace-nowrap shrink-0 transition hover:text-[#e11d48] ${
                !selectedPost ? 'text-[#e11d48] dark:text-rose-400' : ''
              }`}
            >
              Tüm Yazılar
            </a>
            <a
              href="/dersler"
              onClick={(e) => {
                e.preventDefault();
                setActiveTab('unit-explorer');
              }}
              className="whitespace-nowrap shrink-0 transition hover:text-[#e11d48]"
            >
              Dersler
            </a>
            <a
              href="/sozluk"
              onClick={(e) => {
                e.preventDefault();
                setActiveTab('dictionary');
              }}
              className="whitespace-nowrap shrink-0 transition hover:text-[#e11d48]"
            >
              Sözlük (TDK)
            </a>
            <a
              href="/destek"
              onClick={(e) => {
                e.preventDefault();
                setActiveTab('support');
              }}
              className="whitespace-nowrap shrink-0 transition hover:text-[#e11d48]"
            >
              Destek
            </a>
          </nav>

          {/* Right: Theme Toggle + Single Back CTA (No forced auth) */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleDarkMode}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-stone-200 bg-stone-50 text-slate-600 hover:bg-stone-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 transition"
              aria-label={darkMode ? 'Açık Tema' : 'Koyu Tema'}
              title={darkMode ? 'Açık Tema' : 'Koyu Tema'}
            >
              {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <a
              href="/anasayfa"
              onClick={(e) => {
                e.preventDefault();
                setActiveTab('dashboard');
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-800 hover:border-slate-300 hover:bg-stone-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 whitespace-nowrap shrink-0 transition"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">EduWiki Akademi</span>
              <span className="sm:hidden">Akademi</span>
            </a>
          </div>
        </div>
      </header>

      {/* ==================================================================== */}
      {/* VIEW A: SINGLE ARTICLE EDITORIAL READER (/blog/<slug>)              */}
      {/* ==================================================================== */}
      {selectedPost ? (
        <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 py-8 sm:py-12">
          {/* Breadcrumb + Reader Utility Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-6 mb-8 border-b border-stone-200 dark:border-slate-800">
            <button
              type="button"
              onClick={goToBlogIndex}
              className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-[#e11d48] dark:text-slate-300 dark:hover:text-rose-400 transition"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Tüm Blog Yazılarına Dön</span>
            </button>

            <div className="flex items-center gap-2">
              <div className="flex items-center rounded-lg border border-stone-200 bg-white p-0.5 dark:border-slate-700 dark:bg-slate-900 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setFontScale('normal')}
                  className={`px-2 py-1 rounded-md transition ${
                    fontScale === 'normal'
                      ? 'bg-stone-100 text-slate-900 dark:bg-slate-800 dark:text-white'
                      : 'text-slate-500'
                  }`}
                >
                  A
                </button>
                <button
                  type="button"
                  onClick={() => setFontScale('large')}
                  className={`px-2 py-1 rounded-md transition ${
                    fontScale === 'large'
                      ? 'bg-stone-100 text-slate-900 dark:bg-slate-800 dark:text-white'
                      : 'text-slate-500'
                  }`}
                >
                  A+
                </button>
              </div>

              <button
                type="button"
                onClick={() => toggleSpeakArticle(selectedPost)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition ${
                  isSpeaking
                    ? 'border-[#e11d48] bg-rose-50 text-[#e11d48] dark:bg-rose-950/50 dark:text-rose-300'
                    : 'border-stone-200 bg-white text-slate-700 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                }`}
              >
                {isSpeaking ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                <span>{isSpeaking ? 'Durdur' : 'Sesli Dinle'}</span>
              </button>

              <button
                type="button"
                onClick={() => copyPostLink(selectedPost.slug)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 transition"
              >
                {copiedSlug === selectedPost.slug ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                <span>{copiedSlug === selectedPost.slug ? 'Kopyalandı' : 'Bağlantı'}</span>
              </button>
            </div>
          </div>

          {/* 2-Column Editorial Reader Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Article Main Column */}
            <article className="lg:col-span-8 space-y-8 min-w-0">
              <header className="space-y-4">
                {/* Zero-Pill Typographic Metadata Line */}
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-bold text-slate-500 dark:text-slate-400">
                  <span className="uppercase tracking-wider text-[#e11d48] dark:text-rose-400">
                    {selectedPost.category}
                  </span>
                  <span>·</span>
                  <span>{selectedPost.readTime}</span>
                  <span>·</span>
                  <span>{selectedPost.publishedDate}</span>
                </div>

                <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-black tracking-tight text-slate-900 dark:text-white leading-[1.15]">
                  {selectedPost.title}
                </h1>

                <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-[68ch]">
                  {selectedPost.subtitle}
                </p>

                <div className="pt-2 text-xs font-semibold text-slate-600 dark:text-slate-400">
                  <span className="font-bold text-slate-900 dark:text-white">
                    {selectedPost.authorName}
                  </span>
                  <span className="mx-2">·</span>
                  <span>{selectedPost.authorRole}</span>
                </div>
              </header>

              {/* Editorial Cover Image */}
              <div className="aspect-video w-full overflow-hidden rounded-2xl border border-stone-200 dark:border-slate-800 bg-stone-100 dark:bg-slate-900">
                <img
                  src={selectedPost.coverImage}
                  alt={selectedPost.title}
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Lead Summary Box */}
              <div className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                  Kısa Özet
                </div>
                <p className="text-sm sm:text-base font-medium text-slate-800 dark:text-slate-200 leading-relaxed max-w-[68ch]">
                  {selectedPost.summary}
                </p>
              </div>

              {/* Structured Sections */}
              <div
                className={`space-y-9 max-w-[70ch] ${
                  fontScale === 'large'
                    ? 'text-base sm:text-lg leading-[1.8]'
                    : 'text-[15px] sm:text-base leading-[1.75]'
                }`}
              >
                {selectedPost.sections.map((section) => (
                  <section key={section.id} id={section.id} className="scroll-mt-24 space-y-4">
                    <h2 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900 dark:text-white pt-2">
                      {section.heading}
                    </h2>

                    {section.paragraphs.map((p, pIdx) => (
                      <p key={pIdx} className="text-slate-700 dark:text-slate-300">
                        {p}
                      </p>
                    ))}

                    {section.bullets && section.bullets.length > 0 && (
                      <ul className="space-y-2.5 pt-1">
                        {section.bullets.map((bullet, bIdx) => (
                          <li
                            key={bIdx}
                            className="flex items-start gap-3 text-slate-700 dark:text-slate-300"
                          >
                            <span className="mt-2.5 h-1.5 w-1.5 rounded-full bg-[#e11d48] shrink-0" />
                            <span>{bullet}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {section.tip && (
                      <div className="rounded-2xl border border-amber-200/80 bg-amber-50/70 p-4 sm:p-5 text-sm text-slate-800 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-100">
                        <div className="text-xs font-extrabold uppercase tracking-wider text-amber-800 dark:text-amber-300 mb-1">
                          Uygulama İpucu
                        </div>
                        <p className="leading-relaxed">{section.tip}</p>
                      </div>
                    )}
                  </section>
                ))}
              </div>

              {/* Key Takeaways */}
              <section className="rounded-2xl border border-stone-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 space-y-4">
                <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                  Bu Yazıdan Akılda Kalması Gerekenler
                </h3>
                <ol className="space-y-3">
                  {selectedPost.keyTakeaways.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-3 text-sm font-medium text-slate-700 dark:text-slate-300"
                    >
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-rose-50 text-xs font-black text-[#e11d48] tabular-nums dark:bg-rose-950/50 dark:text-rose-300">
                        {idx + 1}
                      </span>
                      <span className="leading-relaxed">{item}</span>
                    </li>
                  ))}
                </ol>
              </section>

              {/* Tags line (plain typographic links, zero pill bloat) */}
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-2 border-t border-stone-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-bold text-slate-700 dark:text-slate-300">Konular:</span>
                {selectedPost.tags.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => {
                      setSearchQuery(tag);
                      goToBlogIndex();
                    }}
                    className="font-semibold hover:text-[#e11d48] dark:hover:text-rose-400 transition"
                  >
                    #{tag}
                  </button>
                ))}
              </div>
            </article>

            {/* Right Rail: TOC + Interactive Self-Check Checklist + Practice CTA */}
            <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
              {/* Table of Contents */}
              <div className="rounded-2xl border border-stone-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 space-y-3">
                <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  İçindekiler
                </div>
                <nav className="space-y-2">
                  {selectedPost.sections.map((section, idx) => (
                    <a
                      key={section.id}
                      href={`#${section.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        document
                          .getElementById(section.id)
                          ?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="flex items-start gap-2.5 text-xs font-semibold text-slate-700 hover:text-[#e11d48] dark:text-slate-300 dark:hover:text-rose-400 transition"
                    >
                      <span className="text-slate-400 tabular-nums shrink-0">{idx + 1}.</span>
                      <span className="leading-snug">{section.heading}</span>
                    </a>
                  ))}
                </nav>
              </div>

              {/* Interactive Action Checklist (works locally without login) */}
              <div className="rounded-2xl border border-stone-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 space-y-3.5">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Uygulama Kontrol Listesi
                  </div>
                  <span className="text-xs font-bold text-[#e11d48] tabular-nums dark:text-rose-400">
                    {
                      selectedPost.actionChecklist.filter(
                        (_, i) => checkedItems[`${selectedPost.slug}:${i}`]
                      ).length
                    }
                    /{selectedPost.actionChecklist.length}
                  </span>
                </div>
                <div className="space-y-2">
                  {selectedPost.actionChecklist.map((task, idx) => {
                    const isChecked = !!checkedItems[`${selectedPost.slug}:${idx}`];
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => toggleChecklistItem(selectedPost.slug, idx)}
                        className={`w-full flex items-start gap-2.5 rounded-xl border p-2.5 text-left text-xs transition ${
                          isChecked
                            ? 'border-emerald-200 bg-emerald-50/70 text-emerald-900 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-200'
                            : 'border-stone-200 bg-[#faf8f5] text-slate-700 hover:border-stone-300 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-300'
                        }`}
                      >
                        <CheckCircle2
                          className={`h-4 w-4 shrink-0 mt-0.5 ${
                            isChecked ? 'text-emerald-600' : 'text-slate-400'
                          }`}
                        />
                        <span className={isChecked ? 'line-through opacity-80' : ''}>{task}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Direct Practice Link */}
              <div className="rounded-2xl border border-stone-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 space-y-3">
                <div className="text-xs font-extrabold uppercase tracking-wider text-[#e11d48] dark:text-rose-400">
                  Hemen Uygula
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  Okuduğun yöntemleri vakit kaybetmeden EduWiki Akademi araçları üzerinde test et.
                </p>
                <a
                  href={selectedPost.practiceLink.href}
                  onClick={(e) => {
                    e.preventDefault();
                    setActiveTab(selectedPost.practiceLink.tab);
                  }}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#e11d48] hover:bg-rose-700 px-4 py-2.5 text-xs font-extrabold text-white transition"
                >
                  <span>{selectedPost.practiceLink.label}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </aside>
          </div>

          {/* Related Reading Section */}
          <section className="mt-14 pt-10 border-t border-stone-200 dark:border-slate-800 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-black text-slate-900 dark:text-white">
                İlgili Eğitim Rehberleri
              </h2>
              <button
                type="button"
                onClick={goToBlogIndex}
                className="text-xs font-bold text-[#e11d48] hover:underline dark:text-rose-400"
              >
                Tüm Yazıları Gör →
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {selectedPost.relatedSlugs
                .map((sl) => getBlogPostBySlug(sl))
                .filter((p): p is BlogPost => Boolean(p))
                .map((rel) => (
                  <article
                    key={rel.id}
                    onClick={() => openPost(rel)}
                    className="group cursor-pointer rounded-2xl border border-stone-200 bg-white overflow-hidden hover:border-stone-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 transition flex flex-col"
                  >
                    <div className="aspect-video w-full overflow-hidden bg-stone-100 dark:bg-slate-800">
                      <img
                        src={rel.coverImage}
                        alt={rel.title}
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition duration-300"
                        loading="lazy"
                      />
                    </div>
                    <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                      <div className="space-y-2">
                        <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                          <span className="text-[#e11d48] dark:text-rose-400">{rel.category}</span>
                          <span className="mx-1.5">·</span>
                          <span>{rel.readTime}</span>
                        </div>
                        <h3 className="text-base font-black text-slate-900 dark:text-white group-hover:text-[#e11d48] transition leading-snug">
                          {rel.title}
                        </h3>
                        <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                          {rel.summary}
                        </p>
                      </div>
                      <div className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1 pt-1">
                        <span>Yazıyı Oku</span>
                        <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
                      </div>
                    </div>
                  </article>
                ))}
            </div>
          </section>
        </main>
      ) : (
        /* ================================================================== */
        /* VIEW B: BLOG INDEX PORTAL (/blog)                                  */
        /* ================================================================== */
        <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 py-8 sm:py-12 space-y-10">
          {/* Editorial Masthead */}
          <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-stone-200 dark:border-slate-800">
            <div className="space-y-3 max-w-2xl">
              <div className="text-xs font-extrabold uppercase tracking-widest text-[#e11d48] dark:text-rose-400">
                EduWiki Akademi Eğitim Yayını
              </div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-slate-900 dark:text-white leading-[1.1]">
                Daha Akıllı Çalışma ve Sınav Başarısı Rehberleri
              </h1>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                5. sınıf Maarif Modeli’nden İOKBS Bursluluk taktiklerine, aktif hatırlamadan sınav kaygısı yönetimine kadar öğrenciler ve veliler için açık erişimli rehberler.
              </p>
            </div>

            {/* Clean Search Field */}
            <div className="w-full lg:w-80 shrink-0">
              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Konu, başlık veya etiket ara..."
                  aria-label="Blog yazılarında ara"
                  className="w-full rounded-xl border border-stone-200 bg-white py-2.5 pl-10 pr-9 text-xs sm:text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-[#e11d48] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Aramayı temizle"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          </section>

          {/* Category Filter Bar */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {CATEGORIES.map((cat) => {
              const isActive = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`whitespace-nowrap rounded-xl px-4 py-2 text-xs font-bold transition shrink-0 ${
                    isActive
                      ? 'bg-[#e11d48] text-white'
                      : 'border border-stone-200 bg-white text-slate-700 hover:border-stone-300 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Tier 1: Lead Story Hero (shown on "Tümü" without active search) */}
          {showLeadHero && (
            <article
              onClick={() => openPost(leadPost)}
              className="group cursor-pointer grid grid-cols-1 lg:grid-cols-12 rounded-2xl border border-stone-200 bg-white overflow-hidden hover:border-stone-300 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900 transition"
            >
              <div className="lg:col-span-6 aspect-video lg:aspect-auto overflow-hidden bg-stone-100 dark:bg-slate-800">
                <img
                  src={leadPost.coverImage}
                  alt={leadPost.title}
                  className="w-full h-full object-cover group-hover:scale-[1.02] transition duration-300"
                />
              </div>

              <div className="lg:col-span-6 p-6 sm:p-9 flex flex-col justify-between space-y-6">
                <div className="space-y-3.5">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-bold text-slate-500 dark:text-slate-400">
                    <span className="uppercase tracking-wider text-[#e11d48] dark:text-rose-400">
                      Öne Çıkan · {leadPost.category}
                    </span>
                    <span>·</span>
                    <span>{leadPost.readTime}</span>
                    <span>·</span>
                    <span>{leadPost.publishedDate}</span>
                  </div>

                  <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 dark:text-white group-hover:text-[#e11d48] transition leading-tight">
                    {leadPost.title}
                  </h2>

                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {leadPost.summary}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-stone-100 dark:border-slate-800 text-xs">
                  <div>
                    <div className="font-bold text-slate-900 dark:text-white">
                      {leadPost.authorName}
                    </div>
                    <div className="text-slate-500 dark:text-slate-400">{leadPost.authorRole}</div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 font-extrabold text-[#e11d48] dark:text-rose-400">
                    <span>Rehberi Oku</span>
                    <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </span>
                </div>
              </div>
            </article>
          )}

          {/* Tier 2: Editorial Article Grid */}
          {gridPosts.length > 0 ? (
            <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {gridPosts.map((post) => (
                <article
                  key={post.id}
                  onClick={() => openPost(post)}
                  className="group cursor-pointer rounded-2xl border border-stone-200 bg-white overflow-hidden hover:border-stone-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 transition flex flex-col"
                >
                  <div className="aspect-video w-full overflow-hidden bg-stone-100 dark:bg-slate-800">
                    <img
                      src={post.coverImage}
                      alt={post.title}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition duration-300"
                      loading="lazy"
                    />
                  </div>

                  <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-center gap-x-2 text-[11px] font-bold text-slate-500 dark:text-slate-400">
                        <span className="text-[#e11d48] dark:text-rose-400">{post.category}</span>
                        <span>·</span>
                        <span>{post.readTime}</span>
                        <span>·</span>
                        <span>{post.publishedDate}</span>
                      </div>

                      <h3 className="text-lg font-black tracking-tight text-slate-900 dark:text-white group-hover:text-[#e11d48] transition leading-snug">
                        {post.title}
                      </h3>

                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 line-clamp-3 leading-relaxed">
                        {post.summary}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-stone-100 dark:border-slate-800 flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-600 dark:text-slate-400 truncate">
                        {post.authorName}
                      </span>
                      <span className="inline-flex items-center gap-1 font-extrabold text-slate-900 dark:text-slate-200 group-hover:text-[#e11d48] shrink-0">
                        <span>Oku</span>
                        <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </section>
          ) : (
            <div className="rounded-2xl border border-stone-200 bg-white p-12 text-center dark:border-slate-800 dark:bg-slate-900 space-y-3">
              <div className="text-base font-black text-slate-900 dark:text-white">
                Aradığınız kriterlere uygun blog yazısı bulunamadı
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Farklı bir anahtar kelime deneyebilir veya tüm kategorileri yeniden listeleyebilirsiniz.
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveCategory('Tümü');
                  setSearchQuery('');
                }}
                className="rounded-xl bg-[#e11d48] px-4 py-2 text-xs font-bold text-white hover:bg-rose-700 transition"
              >
                Tüm Yazıları Göster
              </button>
            </div>
          )}

          {/* Tier 3: Open Platform Directory Strip */}
          <section className="rounded-2xl border border-stone-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <div className="text-xs font-extrabold uppercase tracking-wider text-[#e11d48] dark:text-rose-400">
                Girişsiz Açık Araçlar
              </div>
              <h2 className="text-lg font-black text-slate-900 dark:text-white">
                Okuduklarını Hemen Pratiğe Dök
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                EduWiki Akademi’nin açık erişimli çalışma modüllerine kayıt zorunluluğu olmadan doğrudan geçebilirsiniz.
              </p>
            </div>

            <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                {
                  title: 'Türkçe Sözlük & Atasözleri (TDK)',
                  desc: 'Kelime anlamları, kökenler ve deyimler',
                  tab: 'dictionary',
                  href: '/sozluk',
                },
                {
                  title: '5. Sınıf Yazılı Provaları',
                  desc: 'Açık uçlu 1. ve 2. dönem örnek sınavlar',
                  tab: 'meb-exams',
                  href: '/yazililar',
                },
                {
                  title: 'Paylaşılan Ders Dosyaları',
                  desc: 'Konuşma metinleri ve çalışma kağıtları',
                  tab: 'files',
                  href: '/dosyalar',
                },
                {
                  title: 'Destek & Yardım Merkezi',
                  desc: 'SSS, şifre yardımı ve teknik destek talebi',
                  tab: 'support',
                  href: '/destek',
                },
              ].map((item) => (
                <a
                  key={item.tab}
                  href={item.href}
                  onClick={(e) => {
                    e.preventDefault();
                    setActiveTab(item.tab);
                  }}
                  className="group flex items-center justify-between gap-3 rounded-xl border border-stone-200 bg-[#faf8f5] p-4 hover:border-[#e11d48]/50 dark:border-slate-800 dark:bg-slate-800/50 transition"
                >
                  <div>
                    <div className="text-xs font-black text-slate-900 dark:text-white group-hover:text-[#e11d48] transition">
                      {item.title}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {item.desc}
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-[#e11d48] shrink-0 transition" />
                </a>
              ))}
            </div>
          </section>
        </main>
      )}

      {/* Standalone Footer */}
      <footer className="border-t border-stone-200 bg-white py-6 px-4 sm:px-6 dark:border-slate-800 dark:bg-slate-900 mt-auto">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <span className="font-bold text-slate-700 dark:text-slate-300">
            EduWiki Blog — Öğrenciler, Öğretmenler ve Veliler İçin Açık Eğitim Rehberleri
          </span>
          <div className="flex items-center gap-4 font-semibold">
            <a
              href="/sozluk"
              onClick={(e) => {
                e.preventDefault();
                setActiveTab('dictionary');
              }}
              className="hover:text-[#e11d48] transition"
            >
              Sözlük (TDK)
            </a>
            <a
              href="/destek"
              onClick={(e) => {
                e.preventDefault();
                setActiveTab('support');
              }}
              className="hover:text-[#e11d48] transition"
            >
              Destek
            </a>
            <a
              href="/anasayfa"
              onClick={(e) => {
                e.preventDefault();
                setActiveTab('dashboard');
              }}
              className="hover:text-[#e11d48] transition"
            >
              Anasayfa
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
};
