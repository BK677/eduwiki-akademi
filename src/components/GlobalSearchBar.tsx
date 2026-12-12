import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useApp, GlobalSearchIntent } from '../context/AppContext';
import type { Maarif5Subject } from '../data/maarif5Data';
import type { MebExamPack } from '../data/mebExamsData';
import type { CydEnglishTheme, CydStoryBook } from '../data/cydEnglish5Data';
import type { BlogPostMeta } from '../data/blogMetadata';
import type { OxfordWord } from '../data/oxfordVocabData';
import type { VideoLesson, StoredFileRecord } from '../types';
import {
  Search,
  X,
  BookOpen,
  FileCheck,
  FolderOpen,
  BookOpenCheck,
  Compass,
  ArrowRight,
  Globe,
  FlaskConical,
  Languages,
  PlayCircle,
  Code2,
  Newspaper,
  Layers,
  GraduationCap,
} from 'lucide-react';

type SearchGroup =
  | 'Konu & Ünite'
  | 'Bölüm & Araç'
  | 'Yazılı & Sınav'
  | 'İngilizce'
  | 'Video & Lab'
  | 'Blog & Makale'
  | 'Dosya';

type CategoryFilter = 'Tümü' | SearchGroup;

const CATEGORY_FILTERS: CategoryFilter[] = [
  'Tümü',
  'Konu & Ünite',
  'Bölüm & Araç',
  'Yazılı & Sınav',
  'İngilizce',
  'Video & Lab',
  'Blog & Makale',
  'Dosya',
];

interface SearchResultItem {
  id: string;
  group: SearchGroup;
  title: string;
  subtitle: string;
  tab: string;
  path?: string;
  intent?: Omit<GlobalSearchIntent, 'timestamp'>;
  visibility?: 'public' | 'private';
  score?: number;
}

interface CodingStarterItem {
  title: string;
  desc?: string;
  code: string;
}

interface GlobalSearchBarProps {
  variant?: 'app' | 'landing';
  onLandingSelect?: (tab: string, intent?: Omit<GlobalSearchIntent, 'timestamp'>) => void;
  className?: string;
}

const APP_MODULES: { id: string; title: string; subtitle: string; keywords: string }[] = [
  { id: 'dashboard', title: 'Genel Bakış', subtitle: 'Özet paneli, ilerleme, sınav geri sayımı ve çalışma rotası', keywords: 'özet ana sayfa panel dashboard geri sayım karne' },
  { id: 'unit-explorer', title: '5. Sınıf Maarif Üniteleri', subtitle: 'Tüm dersler, ünite özetleri, konular, videolar ve testler', keywords: 'maarif ünite konu ders matematik fen türkçe sosyal ingilizce din bilişim kazanım' },
  { id: 'meb-exams', title: '1. & 2. Dönem MEB Yazılıları', subtitle: '28 paket açık uçlu yazılı & sözlü provası', keywords: 'yazılı sınav sözlü açık uçlu meb senaryo rubrik 1. dönem 2. dönem' },
  { id: 'bursluluk', title: 'Bursluluk (İOKBS) Denemesi', subtitle: 'Gerçek optik formlu, süreli ve 3 yanlış 1 doğru net hesaplamalı deneme', keywords: 'bursluluk iokbs deneme sınavı optik form puan hesaplama' },
  { id: 'mistakes', title: 'Akıllı Hata Defterim', subtitle: 'Yanlış sorular & aralıklı tekrar sistemi', keywords: 'hata defteri yanlış soru tekrar spaced repetition' },
  { id: 'simulations', title: 'Fen & Matematik 3D Laboratuvarı', subtitle: 'Güneş-Dünya-Ay, 3D Geometri, Kesir, Açı Ölçer, Devre ve Dinamometre', keywords: 'laboratuvar deney simülasyon 3d kesir ondalık açı iletki dinamometre kuvvet devre sürtünme geometri' },
  { id: 'turkey-spelling', title: 'Türkiye Haritası & Yazım Dedektifi', subtitle: '7 Coğrafi Bölge harita keşfi ve TDK yazım kuralları oyunu', keywords: 'türkiye haritası bölge şehir coğrafya sosyal yazım kuralları imla tdk dedektif' },
  { id: 'dictionary', title: 'Türkçe Sözlük, Atasözleri ve Deyimler (TDK)', subtitle: 'TDK kelime anlamları, köken bilgisi, deyimler ve atasözleri', keywords: 'tdk sözlük kelime anlam atasözü deyim türkçe eş anlamlı zıt anlamlı' },
  { id: 'english-portal', title: 'İngilizce Portalı (5. Sınıf ÇYD)', subtitle: 'Çoklu Yabancı Dil Okulları 8 tema, kelime kartları, diyaloglar, hikâyeler ve oyunlar', keywords: 'ingilizce çoklu yabancı dil cyd 5. sınıf theme tema oyun video kazanım almanca dictation' },
  { id: 'files', title: 'Dosya Arşivi', subtitle: 'Özel ve herkese açık çalışma dosyaları, özetleme & test çıkarma', keywords: 'dosya pdf word görsel ses paylaşım arşiv çalışma kağıdı' },
  { id: 'google-classroom', title: 'Google Classroom', subtitle: 'Sınıflar, ödevler ve öğretmen duyuruları', keywords: 'google classroom ödev duyuru sınıf materyal' },
  { id: 'classrooms', title: 'Sınıflar, Ödev & 5 Soruluk Düello', subtitle: 'Sınıf kodu ile katılım, ödev paylaşımı ve haftalık lig', keywords: 'sınıf kodu ödev lig düello yarışma sıralama' },
  { id: 'live-arena', title: 'Canlı Bilgi Arenası', subtitle: 'Oda kodu ile çok oyunculu canlı bilgi yarışması', keywords: 'canlı bilgi arenası kahoot yarışma oda kodu çok oyunculu' },
  { id: 'blog', title: 'EduWiki Blog & Rehberler', subtitle: 'Maarif Modeli, sınav stratejileri, verimli çalışma ve veli rehberleri', keywords: 'blog yazı rehber maarif modeli iokbs lgs pomodoro sınav kaygısı okuma' },
  { id: 'articles', title: 'EduWiki Kütüphane / Makaleler', subtitle: 'Sınav taktikleri, verimli çalışma ve akademik okuma arşivi', keywords: 'makale rehberlik taktik okuma kütüphane' },
  { id: 'voice-mode', title: 'Sesli Ders Asistanı', subtitle: 'Mikrofon ile sesli soru sorma ve sözlü anlatım', keywords: 'ses mikrofon konuşma sesli rehber asistan' },
  { id: 'live-classroom', title: 'Birebir Canlı Derslik & Akıllı Tahta', subtitle: 'Adım adım ders anlatımı ve interaktif tahta sohbeti', keywords: 'canlı ders sanal derslik öğretmen tahta sohbet soru çözümü' },
  { id: 'schedule', title: 'Haftalık Ders Planı', subtitle: 'Sürükle-bırak haftalık çalışma takvimi ve akıllı planlayıcı', keywords: 'program plan takvim görev hafta ders programı' },
  { id: 'videos', title: 'Video Ders Kütüphanesi', subtitle: 'Konu anlatım videoları, interaktif tahta ve video notları', keywords: 'video youtube ders izle konu anlatımı' },
  { id: 'coding', title: 'Kodlama Laboratuvarı', subtitle: 'Gerçek Python 3.11, JavaScript ve canlı HTML/CSS editörü', keywords: 'kodlama python javascript html css algoritma yazılım programlama' },
  { id: 'data-lab', title: 'Veri, SQL & Grafik Laboratuvarı', subtitle: 'Gerçek SQLite 3 sorguları, ortalama, ranj ve matematik grafikleri', keywords: 'sql sqlite veritabanı grafik sütun daire çizgi ortalama ranj medyan veri analizi' },
  { id: 'quiz', title: 'Soru Bankası, Test & Fotoğraftan Çözüm', subtitle: 'Konuya özel test oluşturucu ve fotoğraf yükleyerek çözüm', keywords: 'test soru quiz çöz fotoğraf soru çözümü' },
  { id: 'games', title: 'Eğitici Oyunlar & Oxford 3000', subtitle: 'Oxford kelime testi, matematik hız yarışı, kesir pastası ve hafıza oyunu', keywords: 'oyun oxford ingilizce kelime eşleştirme matematik açı terazi' },
  { id: 'badges', title: 'Dinamik Başarı Paneli & Rozetler', subtitle: 'XP, çalışma serisi, rozetler ve sınıf sıralaması', keywords: 'rozet xp puan başarı seviye liderlik tablosu' },
  { id: 'goals-cert', title: 'Hedefler, Çalışma Günlüğü & A4 Sertifika', subtitle: 'Günlük çalışma hedefleri, istatistik grafiği ve yazdırılabilir A4 başarı belgesi', keywords: 'hedef günlük sertifika a4 başarı belgesi takdir' },
  { id: 'study-tools', title: 'Çalışma Araçları (Pomodoro & Ambiyans)', subtitle: 'Pomodoro odak sayacı, yağmur/kütüphane sesleri ve bilgi kartları', keywords: 'pomodoro zamanlayıcı sayaç ambiyans yağmur şömine flashcard bilgi kartı çalışma aracı' },
  { id: 'whiteboard', title: 'Sanal Çizim Tahtası', subtitle: 'Serbest çizim, geometri ve formül tahtası', keywords: 'çizim tahta beyaz tahta kalem geometri' },
  { id: 'speech-studio', title: 'Konuşma & Dinleme Stüdyosu', subtitle: 'Türkçe konuşma sınavı, İngilizce dinleme ve telaffuz ölçümü', keywords: 'konuşma dinleme telaffuz sözlü türkçe ingilizce mikrofon diksiyon' },
  { id: 'mind-map', title: 'Zihin Haritası & Kazanım Ağacı', subtitle: 'Sürüklenebilir kavram haritaları ve ünite şemaları', keywords: 'zihin haritası mind map kavram ağacı şema görsel' },
  { id: 'parent-teacher', title: 'Veli & Öğretmen Analitik Paneli + A/B Yazılı', subtitle: 'Kazanım gelişim raporu ve yazdırılabilir A/B grubu yazılı oluşturucu', keywords: 'veli öğretmen analiz rapor a b grubu yazılı sınav kağıdı' },
  { id: 'support', title: 'Destek & Yardım Merkezi', subtitle: 'Sık sorulan sorular, rehberler ve destek talebi oluşturma', keywords: 'destek yardım sss iletişim talep sorun' },
  { id: 'about-us', title: 'Hakkımızda & Akademik Yaklaşım', subtitle: 'EduWiki Akademi vizyonu, Türkiye Yüzyılı Maarif Modeli ve pedagojik yapı', keywords: 'hakkımızda vizyon misyon maarif kurumsal' },
  { id: 'legal', title: 'Gizlilik, KVKK & Kullanım Şartları', subtitle: 'Veri güvenliği, öğrenci gizliliği ve kullanım koşulları', keywords: 'gizlilik kvkk şartlar sözleşme güvenlik' },
];

const LAB_EXPERIMENTS: {
  labTab: NonNullable<GlobalSearchIntent['labTab']>;
  title: string;
  subtitle: string;
  keywords: string;
}[] = [
  {
    labTab: 'fractions',
    title: 'Kesir, Ondalık & Yüzde Görselleştirici',
    subtitle: 'Fen & Matematik Lab · Pay/payda ve ondalık gösterim deneyi',
    keywords: 'kesir ondalık yüzde basit bileşik kesirler pasta modeli',
  },
  {
    labTab: 'angles',
    title: 'Açı Ölçer (İletki) & Açı Türleri Laboratuvarı',
    subtitle: 'Fen & Matematik Lab · Dar, dik, geniş ve doğru açı ölçümü',
    keywords: 'açı iletki açı ölçer dar açı dik açı geniş açı derece',
  },
  {
    labTab: 'dynamometer',
    title: 'Dinamometre, Kütle & Gezegen Ağırlık Deneyi',
    subtitle: 'Fen & Matematik Lab · Dünya, Ay, Mars ve Jüpiter’de kuvvet ölçümü',
    keywords: 'dinamometre kuvvet newton kütle ağırlık yerçekimi ay mars jüpiter yay',
  },
  {
    labTab: 'solar3d',
    title: '3D Güneş, Dünya ve Ay Hareketleri Simülasyonu',
    subtitle: 'Fen & Matematik Lab · Ay’ın evreleri, dönme ve dolanma hareketleri',
    keywords: 'güneş dünya ay 3d yörünge ayın evreleri dolunay yeniay ilk dördün',
  },
  {
    labTab: 'circuit_friction',
    title: 'Elektrik Devresi & Sürtünme Kuvveti Deneyi',
    subtitle: 'Fen & Matematik Lab · Ampul parlaklığı ve yüzey sürtünmesi testi',
    keywords: 'elektrik devresi ampul pil anahtar sürtünme kuvveti buz cam ahşap zımpara',
  },
  {
    labTab: 'geometry3d',
    title: '3D Geometri & Maddenin Halleri Laboratuvarı',
    subtitle: 'Fen & Matematik Lab · Katı-sıvı-gaz tanecik modeli ve 3B cisimler',
    keywords: 'geometri 3d küp prizma piramit madde katı sıvı gaz tanecik hal değişimi',
  },
];

function normalizeTR(text: string): string {
  return (text || '')
    .toLocaleLowerCase('tr-TR')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .replace(/[’'`"]/g, '')
    .trim();
}

function scoreMatch(
  qNorm: string,
  tokens: string[],
  title: string,
  subtitle: string,
  extraKeywords: string = '',
  baseBoost: number = 0
): number {
  const titleNorm = normalizeTR(title);
  const subNorm = normalizeTR(subtitle);
  const extraNorm = normalizeTR(extraKeywords);
  const combined = `${titleNorm} ${subNorm} ${extraNorm}`;

  for (const tok of tokens) {
    if (!combined.includes(tok)) return 0;
  }

  let score = 20 + baseBoost;
  if (titleNorm === qNorm) score += 140;
  else if (titleNorm.startsWith(qNorm)) score += 95;
  else if (titleNorm.includes(qNorm)) score += 70;
  else if (tokens.every((tok) => titleNorm.includes(tok))) score += 55;
  else if (subNorm.includes(qNorm)) score += 35;

  return score;
}

export const GlobalSearchBar: React.FC<GlobalSearchBarProps> = ({
  variant = 'app',
  onLandingSelect,
  className = '',
}) => {
  const { isAuthenticated, authToken, articles, triggerSearchNavigation, navigateToPath } = useApp();

  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState<CategoryFilter>('Tümü');
  const [mobileExpanded, setMobileExpanded] = useState(false);
  const [highlightedIdx, setHighlightedIdx] = useState(0);
  const [cachedFiles, setCachedFiles] = useState<StoredFileRecord[]>([]);
  const [filesFetched, setFilesFetched] = useState(false);

  // Lazy-loaded platform datasets
  const [maarifSubjects, setMaarifSubjects] = useState<Maarif5Subject[]>([]);
  const [mebExamPacks, setMebExamPacks] = useState<MebExamPack[]>([]);
  const [cydThemes, setCydThemes] = useState<CydEnglishTheme[]>([]);
  const [cydStories, setCydStories] = useState<CydStoryBook[]>([]);
  const [maarifVocab, setMaarifVocab] = useState<Record<string, { word: string; turkish: string }[]>>({});
  const [blogPosts, setBlogPosts] = useState<BlogPostMeta[]>([]);
  const [oxfordWords, setOxfordWords] = useState<OxfordWord[]>([]);
  const [curatedVideos, setCuratedVideos] = useState<VideoLesson[]>([]);
  const [codingStarters, setCodingStarters] = useState<{
    python: CodingStarterItem[];
    javascript: CodingStarterItem[];
    html: CodingStarterItem[];
  } | null>(null);

  const searchDatasetsLoadedRef = useRef(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  // Global Ctrl+K / Cmd+K shortcut to focus search
  useEffect(() => {
    const onGlobalKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsOpen(true);
        if (window.innerWidth < 640) {
          setMobileExpanded(true);
        }
        requestAnimationFrame(() => inputRef.current?.focus());
      }
    };
    window.addEventListener('keydown', onGlobalKey);
    return () => window.removeEventListener('keydown', onGlobalKey);
  }, []);

  // Lazy-load all curriculum, exam, English, blog, Oxford & video indexes on focus or input
  useEffect(() => {
    if ((!isOpen && !query.trim()) || searchDatasetsLoadedRef.current) return;
    searchDatasetsLoadedRef.current = true;
    let cancelled = false;

    Promise.all([
      import('../data/maarif5Data'),
      import('../data/mebExamsData'),
      import('../data/cydEnglish5Data'),
      import('../data/blogMetadata'),
      import('../data/oxfordVocabData'),
      import('../data/mockData'),
    ])
      .then(([maarifMod, mebMod, cydMod, blogMod, oxfordMod, mockMod]) => {
        if (cancelled) return;
        setMaarifSubjects(maarifMod.MAARIF_5_SUBJECTS || []);
        setMebExamPacks(mebMod.MEB_OFFICIAL_EXAM_PACKS || []);
        setCydThemes(cydMod.CYD_ENGLISH_5_THEMES || []);
        setCydStories(cydMod.CYD_STORY_BOOKS || []);
        setMaarifVocab(cydMod.MAARIF_UNIT_VOCAB || {});
        setBlogPosts(blogMod.BLOG_POSTS_METADATA || []);
        setOxfordWords(oxfordMod.OXFORD_3000_CORE_VOCABULARY || []);
        setCuratedVideos(mockMod.CURATED_VIDEOS || []);
        if (mockMod.CODING_STARTERS) {
          setCodingStarters(mockMod.CODING_STARTERS);
        }
      })
      .catch(() => {
        searchDatasetsLoadedRef.current = false;
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, query]);

  // Lazy-fetch user + public files once when authenticated user opens search
  useEffect(() => {
    if (!isOpen || !isAuthenticated || !authToken || filesFetched) return;
    let cancelled = false;
    fetch('/api/files', {
      headers: { Authorization: `Bearer ${authToken}`, Accept: 'application/json' },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && Array.isArray(data?.files)) {
          setCachedFiles(data.files);
          setFilesFetched(true);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [isOpen, isAuthenticated, authToken, filesFetched]);

  useEffect(() => {
    setFilesFetched(false);
    setCachedFiles([]);
  }, [authToken]);

  // Close on outside click
  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
        setMobileExpanded(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const allMatches = useMemo<SearchResultItem[]>(() => {
    const qNorm = normalizeTR(query);
    if (!qNorm) {
      return [
        {
          id: 'quick_units',
          group: 'Konu & Ünite',
          title: '5. Sınıf Maarif Üniteleri & Konular',
          subtitle: 'Matematik, Fen Bilimleri, Türkçe, Sosyal, Din ve İngilizce',
          tab: 'unit-explorer',
        },
        {
          id: 'quick_exams',
          group: 'Yazılı & Sınav',
          title: '1. & 2. Dönem MEB Yazılı Provaları',
          subtitle: '28 paket açık uçlu yazılı, rubrik & sözlü provası',
          tab: 'meb-exams',
        },
        {
          id: 'quick_english',
          group: 'İngilizce',
          title: 'İngilizce Portalı (5. Sınıf ÇYD)',
          subtitle: '8 tema, kelime kartları, diyaloglar, hikâyeler ve oyunlar',
          tab: 'english-portal',
        },
        {
          id: 'quick_labs',
          group: 'Video & Lab',
          title: 'Fen & Matematik 3D Laboratuvarı',
          subtitle: '3D Güneş-Dünya-Ay, Geometri, Kesir, Açı ve Dinamometre',
          tab: 'simulations',
        },
        {
          id: 'quick_dictionary',
          group: 'Blog & Makale',
          title: 'Türkçe Sözlük & Atasözleri (TDK)',
          subtitle: 'TDK kelime anlamları, deyimler ve atasözleri arama',
          tab: 'dictionary',
        },
        {
          id: 'quick_blog',
          group: 'Blog & Makale',
          title: 'EduWiki Blog & Sınav Rehberleri',
          subtitle: 'Maarif Modeli, İOKBS taktikleri ve çalışma yöntemleri',
          tab: 'blog',
        },
      ];
    }

    const tokens = qNorm.split(/\s+/).filter(Boolean);
    const items: SearchResultItem[] = [];

    // 1. Platform modules & tools
    for (const mod of APP_MODULES) {
      const score = scoreMatch(qNorm, tokens, mod.title, mod.subtitle, mod.keywords, 12);
      if (score > 0) {
        items.push({
          id: `mod_${mod.id}`,
          group: 'Bölüm & Araç',
          title: mod.title,
          subtitle: mod.subtitle,
          tab: mod.id,
          score,
        });
      }
    }

    // 2. Subjects, Units, Individual Topics, Flashcards & Kazanımlar (Maarif 5)
    for (const subj of maarifSubjects) {
      const subjScore = scoreMatch(
        qNorm,
        tokens,
        subj.name,
        `5. Sınıf · ${subj.units.length} Ünite`,
        `${subj.description || ''} ${subj.units.map((u) => u.title).join(' ')}`,
        16
      );
      if (subjScore > 0) {
        items.push({
          id: `subj_${subj.id}`,
          group: 'Konu & Ünite',
          title: `${subj.name} (Tüm Üniteler)`,
          subtitle: `${subj.units.length} ünite · 5. Sınıf Maarif Modeli`,
          tab: 'unit-explorer',
          intent: { subjectId: subj.id },
          score: subjScore,
        });
      }

      for (const unit of subj.units) {
        const topicText = unit.topics
          .map((t) => `${t.title} ${t.subtopics.join(' ')}`)
          .join(' ');
        const unitScore = scoreMatch(
          qNorm,
          tokens,
          unit.title,
          `${subj.name} · ${unit.semester}. Dönem · ${unit.topics.length} konu`,
          `${subj.name} ${unit.description} ${topicText} ${unit.kazanimlar.join(' ')}`,
          10
        );
        if (unitScore > 0) {
          items.push({
            id: `unit_${subj.id}_${unit.id}`,
            group: 'Konu & Ünite',
            title: unit.title,
            subtitle: `${subj.name} · ${unit.semester}. Dönem · ${unit.topics.length} konu`,
            tab: 'unit-explorer',
            intent: {
              subjectId: subj.id,
              unitId: unit.id,
              query: query.trim(),
            },
            score: unitScore,
          });
        }

        // Individual Topics & Subtopics -> deep link directly into Study Modal at topicIndex!
        unit.topics.forEach((topic, topicIdx) => {
          const tScore = scoreMatch(
            qNorm,
            tokens,
            topic.title,
            `${subj.name} · ${unit.title}`,
            `${topic.subtopics.join(' ')} ${subj.name} ${unit.title}`,
            14
          );
          if (tScore > 0) {
            items.push({
              id: `topic_${subj.id}_${unit.id}_${topicIdx}`,
              group: 'Konu & Ünite',
              title: topic.title,
              subtitle: `${subj.name} · ${unit.title}${topic.subtopics.length ? ` · ${topic.subtopics[0]}` : ''}`,
              tab: 'unit-explorer',
              intent: {
                subjectId: subj.id,
                unitId: unit.id,
                topicIndex: topicIdx,
                openStudy: true,
                studyTab: 'summary',
              },
              score: tScore,
            });
          } else {
            // Check individual subtopics for granular match
            for (const subtopic of topic.subtopics) {
              const stScore = scoreMatch(
                qNorm,
                tokens,
                subtopic,
                `${subj.name} · ${topic.title}`,
                `${unit.title} ${subj.name}`,
                8
              );
              if (stScore > 0) {
                items.push({
                  id: `subtopic_${subj.id}_${unit.id}_${topicIdx}_${subtopic.slice(0, 12)}`,
                  group: 'Konu & Ünite',
                  title: subtopic,
                  subtitle: `${subj.name} · ${topic.title} (${unit.title})`,
                  tab: 'unit-explorer',
                  intent: {
                    subjectId: subj.id,
                    unitId: unit.id,
                    topicIndex: topicIdx,
                    openStudy: true,
                    studyTab: 'summary',
                  },
                  score: stScore,
                });
                break;
              }
            }
          }
        });

        // Flashcard concepts -> open flashcards tab
        if (Array.isArray(unit.flashcards)) {
          for (let fIdx = 0; fIdx < unit.flashcards.length; fIdx++) {
            const fc = unit.flashcards[fIdx];
            const fScore = scoreMatch(
              qNorm,
              tokens,
              fc.term,
              `${subj.name} · Kavram Kartı · ${unit.title}`,
              `${fc.definition} ${subj.name}`,
              4
            );
            if (fScore > 0) {
              items.push({
                id: `fc_${subj.id}_${unit.id}_${fIdx}`,
                group: 'Konu & Ünite',
                title: fc.term,
                subtitle: `Kavram Kartı · ${subj.name} · ${fc.definition.slice(0, 70)}`,
                tab: 'unit-explorer',
                intent: {
                  subjectId: subj.id,
                  unitId: unit.id,
                  openStudy: true,
                  studyTab: 'flashcards',
                },
                score: fScore,
              });
            }
          }
        }

        // Kazanımlar
        if (Array.isArray(unit.kazanimlar)) {
          unit.kazanimlar.forEach((kaz, kIdx) => {
            const kScore = scoreMatch(
              qNorm,
              tokens,
              kaz,
              `${subj.name} · Kazanım · ${unit.title}`,
              `${subj.name} ${unit.title}`,
              2
            );
            if (kScore > 0) {
              items.push({
                id: `kaz_${subj.id}_${unit.id}_${kIdx}`,
                group: 'Konu & Ünite',
                title: kaz.length > 82 ? `${kaz.slice(0, 82)}...` : kaz,
                subtitle: `MEB Kazanımı · ${subj.name} · ${unit.title}`,
                tab: 'unit-explorer',
                intent: {
                  subjectId: subj.id,
                  unitId: unit.id,
                  openStudy: true,
                  studyTab: 'summary',
                },
                score: kScore,
              });
            }
          });
        }

        // Unit Videos
        if (unit.video?.title) {
          const vScore = scoreMatch(
            qNorm,
            tokens,
            unit.video.title,
            `Video Ders · ${subj.name} · ${unit.video.duration}`,
            `${subj.name} ${unit.title} ${unit.video.instructor}`,
            6
          );
          if (vScore > 0) {
            items.push({
              id: `uvideo_${subj.id}_${unit.id}`,
              group: 'Video & Lab',
              title: unit.video.title,
              subtitle: `${subj.name} · ${unit.video.duration} · ${unit.video.instructor}`,
              tab: 'videos',
              intent: { videoId: `maarif5_${subj.id}_${unit.id}` },
              score: vScore,
            });
          }
        }
      }
    }

    // 3. MEB Exam Packs + Individual Questions & Learning Outcomes
    for (const pack of mebExamPacks) {
      const qBankText = [
        ...(pack.learningOutcomes || []),
        ...pack.writtenQuestions.map((q) => q.question),
      ].join(' ');
      const pScore = scoreMatch(
        qNorm,
        tokens,
        `${pack.subject} — ${pack.examTerm}`,
        `${pack.gradeLevel} · ${pack.mebScenario} · ${pack.writtenQuestions.length} yazılı sorusu`,
        qBankText,
        10
      );
      if (pScore > 0) {
        items.push({
          id: `meb_${pack.id}`,
          group: 'Yazılı & Sınav',
          title: `${pack.subject} — ${pack.examTerm}`,
          subtitle: `${pack.mebScenario} · ${pack.writtenQuestions.length} yazılı sorusu`,
          tab: 'meb-exams',
          intent: { examPackId: pack.id, query: pack.subject },
          score: pScore,
        });
      }
    }

    // 4. İngilizce Portalı (ÇYD 8 Themes, Grammar, Vocabulary, Story Books, Oxford 3000)
    for (const theme of cydThemes) {
      const vocabStr = theme.vocabulary.map((v) => `${v.word} ${v.turkish}`).join(' ');
      const grammarStr = theme.grammarNotes.map((g) => `${g.title} ${g.ruleTurkish}`).join(' ');
      const tScore = scoreMatch(
        qNorm,
        tokens,
        `${theme.title} — ${theme.turkishTitle}`,
        `5. Sınıf ÇYD · ${theme.cefrLevel} · ${theme.vocabulary.length} kelime`,
        `${theme.overview} ${vocabStr} ${grammarStr}`,
        11
      );
      if (tScore > 0) {
        items.push({
          id: `cyd_theme_${theme.id}`,
          group: 'İngilizce',
          title: `${theme.title} (${theme.turkishTitle})`,
          subtitle: `5. Sınıf ÇYD · ${theme.semester}. Dönem · ${theme.vocabulary.length} kelime`,
          tab: 'english-portal',
          intent: { englishSection: 'cyd5', englishThemeId: theme.id },
          score: tScore,
        });
      }

      // Grammar notes
      theme.grammarNotes.forEach((gram, gIdx) => {
        const gScore = scoreMatch(
          qNorm,
          tokens,
          gram.title,
          `Dil Bilgisi · ${theme.title}`,
          `${gram.ruleTurkish} ${gram.formula}`,
          7
        );
        if (gScore > 0) {
          items.push({
            id: `cyd_gram_${theme.id}_${gIdx}`,
            group: 'İngilizce',
            title: gram.title,
            subtitle: `Dil Bilgisi · ${theme.title} (${theme.turkishTitle})`,
            tab: 'english-portal',
            intent: { englishSection: 'cyd5', englishThemeId: theme.id },
            score: gScore,
          });
        }
      });

      // Theme Vocabulary
      theme.vocabulary.forEach((v, vIdx) => {
        const vScore = scoreMatch(
          qNorm,
          tokens,
          `${v.word} (${v.turkish})`,
          `İngilizce Kelime · ${theme.title}`,
          `${v.example} ${v.exampleTr}`,
          3
        );
        if (vScore > 0) {
          items.push({
            id: `cyd_vocab_${theme.id}_${vIdx}`,
            group: 'İngilizce',
            title: `${v.word} — ${v.turkish}`,
            subtitle: `${theme.title} · ${v.partOfSpeech} · ${v.phonetic}`,
            tab: 'english-portal',
            intent: { englishSection: 'cyd5', englishThemeId: theme.id },
            score: vScore,
          });
        }
      });
    }

    // Maarif English Unit Vocab
    Object.entries(maarifVocab).forEach(([unitId, vocabList]) => {
      vocabList.forEach((v, idx) => {
        const mvScore = scoreMatch(
          qNorm,
          tokens,
          `${v.word} — ${v.turkish}`,
          `Maarif İngilizce Kelime · ${unitId}`,
          'ingilizce kelime',
          1
        );
        if (mvScore > 0) {
          items.push({
            id: `mv_${unitId}_${idx}`,
            group: 'İngilizce',
            title: `${v.word} — ${v.turkish}`,
            subtitle: `Maarif 5. Sınıf İngilizce Kelimesi`,
            tab: 'english-portal',
            intent: { englishSection: 'maarif5' },
            score: mvScore,
          });
        }
      });
    });

    // Story Books
    for (const st of cydStories) {
      const sScore = scoreMatch(
        qNorm,
        tokens,
        `${st.title} (${st.turkishTitle})`,
        `İngilizce Hikâye Kitabı · ${st.level}`,
        'story hikaye okuma ingilizce',
        8
      );
      if (sScore > 0) {
        items.push({
          id: `cyd_story_${st.id}`,
          group: 'İngilizce',
          title: `${st.title} (${st.turkishTitle})`,
          subtitle: `İngilizce Hikâye · ${st.level}`,
          tab: 'english-portal',
          intent: { englishSection: 'stories' },
          score: sScore,
        });
      }
    }

    // Oxford 3000 Core Vocabulary
    for (const ow of oxfordWords) {
      const oScore = scoreMatch(
        qNorm,
        tokens,
        `${ow.word} — ${ow.turkishMeaning}`,
        `Oxford 3000™ · ${ow.level} · ${ow.partOfSpeech}`,
        `${ow.definition} ${(ow.synonyms || []).join(' ')}`,
        4
      );
      if (oScore > 0) {
        items.push({
          id: `ox_${ow.id}`,
          group: 'İngilizce',
          title: `${ow.word} — ${ow.turkishMeaning}`,
          subtitle: `Oxford 3000™ (${ow.level}) · ${ow.phonetic}`,
          tab: 'games',
          intent: { gameTab: 'oxford', query: ow.word },
          score: oScore,
        });
      }
    }

    // 5. Individual Lab Experiments
    for (const lab of LAB_EXPERIMENTS) {
      const lScore = scoreMatch(qNorm, tokens, lab.title, lab.subtitle, lab.keywords, 12);
      if (lScore > 0) {
        items.push({
          id: `lab_${lab.labTab}`,
          group: 'Video & Lab',
          title: lab.title,
          subtitle: lab.subtitle,
          tab: 'simulations',
          intent: { labTab: lab.labTab },
          score: lScore,
        });
      }
    }

    // 6. Curated Videos
    for (const vid of curatedVideos) {
      const vScore = scoreMatch(
        qNorm,
        tokens,
        vid.title,
        `Video Ders · ${vid.subject} · ${vid.duration}`,
        `${vid.description} ${vid.instructor} ${(vid.keyPoints || []).join(' ')}`,
        6
      );
      if (vScore > 0) {
        items.push({
          id: `vid_${vid.id}`,
          group: 'Video & Lab',
          title: vid.title,
          subtitle: `${vid.subject} · ${vid.duration} · ${vid.instructor}`,
          tab: 'videos',
          intent: { videoId: vid.id },
          score: vScore,
        });
      }
    }

    // 7. Coding Starters
    if (codingStarters) {
      (['python', 'javascript', 'html'] as const).forEach((lang) => {
        (codingStarters[lang] || []).forEach((starter, idx) => {
          const cScore = scoreMatch(
            qNorm,
            tokens,
            starter.title,
            `Kodlama Lab · ${lang.toUpperCase()} Örneği`,
            `${starter.desc || ''} ${lang} kod`,
            6
          );
          if (cScore > 0) {
            items.push({
              id: `code_${lang}_${idx}`,
              group: 'Video & Lab',
              title: starter.title,
              subtitle: `Kodlama Laboratuvarı · ${lang.toUpperCase()}`,
              tab: 'coding',
              intent: { codingLang: lang, codingPresetIdx: idx },
              score: cScore,
            });
          }
        });
      });
    }

    // 8. EduWiki Blog Posts
    for (const post of blogPosts) {
      const bScore = scoreMatch(
        qNorm,
        tokens,
        post.title,
        `EduWiki Blog · ${post.category} · ${post.readTime}`,
        `${post.subtitle} ${post.summary} ${(post.tags || []).join(' ')}`,
        9
      );
      if (bScore > 0) {
        items.push({
          id: `blog_${post.id}`,
          group: 'Blog & Makale',
          title: post.title,
          subtitle: `${post.category} · ${post.readTime} · ${post.authorName}`,
          tab: 'blog',
          path: `/blog/${post.slug}`,
          score: bScore,
        });
      }
    }

    // 9. Articles
    for (const art of articles) {
      const aScore = scoreMatch(
        qNorm,
        tokens,
        art.title,
        `${art.category} · ${art.readTime} okuma`,
        `${art.subtitle} ${(art.tags || []).join(' ')}`,
        7
      );
      if (aScore > 0) {
        items.push({
          id: `art_${art.id}`,
          group: 'Blog & Makale',
          title: art.title,
          subtitle: `${art.category} · ${art.readTime} okuma`,
          tab: 'articles',
          intent: { articleId: art.id, query: query.trim() },
          score: aScore,
        });
      }
    }

    // 10. Files (User's own + public shared files)
    for (const file of cachedFiles) {
      const fScore = scoreMatch(
        qNorm,
        tokens,
        file.fileName,
        `${file.subject} · ${file.visibility === 'public' ? `Herkese Açık (${file.ownerName})` : 'Özel Dosya'}`,
        `${file.unitTitle} ${file.description}`,
        8
      );
      if (fScore > 0) {
        items.push({
          id: `file_${file.id}`,
          group: 'Dosya',
          title: file.fileName,
          subtitle: `${file.subject} · ${
            file.visibility === 'public' ? `Herkese Açık (${file.ownerName})` : 'Özel Dosya'
          }`,
          tab: 'files',
          visibility: file.visibility,
          intent: { fileQuery: file.fileName },
          score: fScore,
        });
      }
    }

    // Sort descending by relevance score
    items.sort((a, b) => (b.score || 0) - (a.score || 0));

    // Direct TDK Sözlük action for >= 2 char queries
    if (query.trim().length >= 2) {
      items.push({
        id: 'tdk_direct_lookup',
        group: 'Blog & Makale',
        title: `TDK Sözlükte “${query.trim()}” kelimesini ara`,
        subtitle: 'Türkçe Sözlük · Anlam, atasözü ve deyim taraması',
        tab: 'dictionary',
        path: `/sozluk/${encodeURIComponent(query.trim())}`,
        score: 1,
      });
    }

    return items;
  }, [
    query,
    articles,
    cachedFiles,
    maarifSubjects,
    mebExamPacks,
    cydThemes,
    cydStories,
    maarifVocab,
    blogPosts,
    oxfordWords,
    curatedVideos,
    codingStarters,
  ]);

  const filteredResults = useMemo(() => {
    const list =
      activeFilter === 'Tümü'
        ? allMatches
        : allMatches.filter((item) => item.group === activeFilter);
    return list.slice(0, 24);
  }, [allMatches, activeFilter]);

  useEffect(() => {
    setHighlightedIdx(0);
  }, [query, isOpen, activeFilter]);

  const handleSelectItem = (item: SearchResultItem) => {
    setIsOpen(false);
    setMobileExpanded(false);
    setQuery('');
    setActiveFilter('Tümü');
    if (variant === 'landing' && onLandingSelect) {
      onLandingSelect(item.tab, item.intent);
    } else if (item.path) {
      navigateToPath(item.path, item.tab);
    } else {
      triggerSearchNavigation(item.tab, item.intent);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      setIsOpen(false);
      setMobileExpanded(false);
      inputRef.current?.blur();
      return;
    }
    if (!isOpen || filteredResults.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIdx((prev) => (prev + 1) % filteredResults.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIdx((prev) => (prev - 1 + filteredResults.length) % filteredResults.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = filteredResults[highlightedIdx] || filteredResults[0];
      if (target) handleSelectItem(target);
    }
  };

  const renderGroupIcon = (item: SearchResultItem) => {
    switch (item.group) {
      case 'Bölüm & Araç':
        return <Compass className="h-4 w-4 text-slate-500 dark:text-slate-400 shrink-0" />;
      case 'Konu & Ünite':
        return <BookOpen className="h-4 w-4 text-blue-600 dark:text-blue-400 shrink-0" />;
      case 'Yazılı & Sınav':
        return <FileCheck className="h-4 w-4 text-rose-600 dark:text-rose-400 shrink-0" />;
      case 'İngilizce':
        return <Languages className="h-4 w-4 text-violet-600 dark:text-violet-400 shrink-0" />;
      case 'Video & Lab':
        if (item.tab === 'coding') return <Code2 className="h-4 w-4 text-indigo-600 dark:text-indigo-400 shrink-0" />;
        if (item.tab === 'simulations') return <FlaskConical className="h-4 w-4 text-cyan-600 dark:text-cyan-400 shrink-0" />;
        return <PlayCircle className="h-4 w-4 text-rose-600 dark:text-rose-400 shrink-0" />;
      case 'Blog & Makale':
        if (item.tab === 'blog') return <Newspaper className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0" />;
        return <BookOpenCheck className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0" />;
      case 'Dosya':
        return item.visibility === 'public' ? (
          <Globe className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
        ) : (
          <FolderOpen className="h-4 w-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
        );
      default:
        return <Layers className="h-4 w-4 text-slate-500 shrink-0" />;
    }
  };

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      {/* Mobile Compact Search Trigger (< sm) */}
      {!mobileExpanded && (
        <button
          type="button"
          onClick={() => {
            setMobileExpanded(true);
            setIsOpen(true);
            requestAnimationFrame(() => inputRef.current?.focus());
          }}
          className="sm:hidden flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-300 transition"
          aria-label="Ara"
          title="Konu, ünite, yazılı, kelime veya araç ara"
        >
          <Search className="h-4 w-4" />
        </button>
      )}

      {/* Search Input */}
      <div
        className={`${
          mobileExpanded
            ? 'fixed inset-x-3 top-3 z-50 flex items-center bg-white dark:bg-slate-900 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700 px-3 py-2'
            : 'hidden sm:flex items-center relative w-full'
        }`}
      >
        <Search className="h-4 w-4 text-slate-400 shrink-0 sm:absolute sm:left-3 sm:pointer-events-none" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onFocus={() => setIsOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder="Ders, konu, kazanım, yazılı, İngilizce tema, blog veya araç ara..."
          aria-label="Platform genelinde ara"
          className={`w-full text-xs sm:text-[13px] font-medium text-slate-800 placeholder:text-slate-400 outline-none dark:text-slate-100 dark:placeholder:text-slate-500 ${
            mobileExpanded
              ? 'bg-transparent pl-2.5 pr-7 py-0.5'
              : 'h-9 rounded-xl border border-slate-200 bg-slate-50/90 pl-9 pr-14 transition focus:border-rose-500 focus:bg-white dark:border-slate-800 dark:bg-slate-800/80 dark:focus:border-rose-500 dark:focus:bg-slate-900'
          }`}
        />

        {!query && !mobileExpanded && (
          <kbd className="hidden md:inline-flex items-center gap-0.5 sm:absolute sm:right-2.5 rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-500 pointer-events-none">
            Ctrl K
          </kbd>
        )}

        {(query || mobileExpanded) && (
          <button
            type="button"
            onClick={() => {
              if (query) {
                setQuery('');
                inputRef.current?.focus();
              } else {
                setIsOpen(false);
                setMobileExpanded(false);
              }
            }}
            className="sm:absolute sm:right-2 rounded-md p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            aria-label="Aramayı temizle"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Results Dropdown */}
      {isOpen && (
        <div
          className={`${
            mobileExpanded
              ? 'fixed inset-x-3 top-14 z-50'
              : 'absolute left-0 right-0 sm:min-w-[440px] mt-2 z-50'
          } rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900 overflow-hidden`}
        >
          <div className="px-3.5 py-2 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] font-semibold text-slate-400 dark:text-slate-500">
            <span className="flex items-center gap-1.5">
              <GraduationCap className="h-3.5 w-3.5 text-rose-600" />
              <span>{query.trim() ? 'Platform Geneli Arama Sonuçları' : 'Hızlı Erişim'}</span>
            </span>
            <span className="tabular-nums">
              {filteredResults.length} / {allMatches.length} sonuç
            </span>
          </div>

          {/* Category Filter Chips when user typed a query */}
          {query.trim() && allMatches.length > 0 && (
            <div className="px-3 py-1.5 border-b border-slate-100 dark:border-slate-800 flex items-center gap-1 overflow-x-auto scrollbar-none bg-slate-50/70 dark:bg-slate-950/50">
              {CATEGORY_FILTERS.map((cat) => {
                const count =
                  cat === 'Tümü'
                    ? allMatches.length
                    : allMatches.filter((m) => m.group === cat).length;
                if (cat !== 'Tümü' && count === 0) return null;
                const isSelected = activeFilter === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveFilter(cat)}
                    className={`shrink-0 rounded-lg px-2 py-1 text-[11px] font-semibold transition ${
                      isSelected
                        ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                        : 'text-slate-600 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                  >
                    {cat} ({count})
                  </button>
                );
              })}
            </div>
          )}

          {filteredResults.length === 0 ? (
            <div className="px-4 py-6 text-center text-xs text-slate-500 dark:text-slate-400">
              “{query}” için eşleşen ders, konu, yazılı, kelime veya içerik bulunamadı.
            </div>
          ) : (
            <div className="max-h-96 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/70">
              {filteredResults.map((item, idx) => {
                const isActive = idx === highlightedIdx;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onMouseEnter={() => setHighlightedIdx(idx)}
                    onClick={() => handleSelectItem(item)}
                    className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 text-left transition ${
                      isActive
                        ? 'bg-slate-50 dark:bg-slate-800/80'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <div className="mt-0.5">{renderGroupIcon(item)}</div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                          {item.title}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {item.group} · {item.subtitle}
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
