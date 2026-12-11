import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import {
  BookOpen,
  Plus,
  Trash2,
  Save,
  Download,
  Printer,
  Sparkles,
  X,
  FileText,
  Bookmark
} from 'lucide-react';
import { sounds } from '../../utils/soundEffects';

interface NoteItem {
  id: string;
  title: string;
  content: string;
  subject: string;
  date: string;
}

interface StudyNotebookDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  defaultSubject?: string;
  defaultTopic?: string;
}

const STORAGE_KEY = 'eduwiki_student_notes';

export const StudyNotebookDrawer: React.FC<StudyNotebookDrawerProps> = ({
  isOpen,
  onClose,
  defaultSubject = 'Genel',
  defaultTopic = ''
}) => {
  const { showToast } = useApp();

  const [notes, setNotes] = useState<NoteItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [
        {
          id: 'note_demo_1',
          title: 'Doğal Sayılarda Basamak Değeri Kuralı',
          content: 'Sağdan sola üçerli gruplar bölüktür: Birler, Binler, Milyonlar. Birler bölüğünde sayının değeri aynı kalır, milyonlarda ise 10^6 ile çarpılır.',
          subject: 'Matematik',
          date: 'Bugün'
        },
        {
          id: 'note_demo_2',
          title: 'Ay’ın Evreleri Şifresi',
          content: 'İlk dördün düz D harfi gibi görünür (sağ taraf aydınlık). Son dördün ters D harfi gibi görünür (sol taraf aydınlık). Dolunayda hepsi aydınlıktır.',
          subject: 'Fen Bilimleri',
          date: 'Bugün'
        }
      ];
    } catch {
      return [];
    }
  });

  const [activeNoteId, setActiveNoteId] = useState<string>(notes[0]?.id || '');
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');

  // Save notes to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    } catch {
      // Ignore
    }
  }, [notes]);

  const activeNote = notes.find(n => n.id === activeNoteId) || notes[0];

  const handleCreateNote = () => {
    sounds.playClick();
    const newNote: NoteItem = {
      id: `note_${Date.now()}`,
      title: defaultTopic ? `${defaultTopic} Notu` : 'Yeni Ders Notu',
      content: '',
      subject: defaultSubject,
      date: new Date().toLocaleDateString('tr-TR')
    };

    setNotes(prev => [newNote, ...prev]);
    setActiveNoteId(newNote.id);
  };

  const handleUpdateActiveNote = (updates: Partial<NoteItem>) => {
    setNotes(prev => prev.map(n => n.id === activeNoteId ? { ...n, ...updates } : n));
  };

  const handleDeleteNote = (id: string) => {
    sounds.playClick();
    const next = notes.filter(n => n.id !== id);
    setNotes(next);
    if (activeNoteId === id && next.length > 0) {
      setActiveNoteId(next[0].id);
    }
    showToast('Not silindi.', 'info');
  };

  const handlePrint = () => {
    window.print();
  };

  if (!isOpen) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-end bg-slate-950/60 backdrop-blur-sm animate-fadeIn"
    >
      <div
        onClick={e => e.stopPropagation()}
        className="w-full sm:w-[500px] h-full bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col animate-slideLeft"
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-850 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500 text-white flex items-center justify-center text-lg font-bold shadow-sm">
              📒
            </div>
            <div>
              <h3 className="text-sm font-black text-slate-900 dark:text-slate-100">
                Akıllı Ders Not Defterim
              </h3>
              <p className="text-[11px] text-slate-500">
                Kişisel formüller ve önemli sınav notların
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={handleCreateNote}
              className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs shadow-sm transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Yeni Not</span>
            </button>

            <button
              onClick={onClose}
              className="p-1.5 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Note Tabs Bar */}
        <div className="flex items-center gap-1.5 p-2 bg-slate-100 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 overflow-x-auto text-xs">
          {notes.map(note => {
            const isSelected = note.id === activeNoteId;
            return (
              <button
                key={note.id}
                onClick={() => {
                  sounds.playClick();
                  setActiveNoteId(note.id);
                }}
                className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                  isSelected
                    ? 'bg-white dark:bg-slate-900 text-amber-700 dark:text-amber-300 shadow-sm border border-amber-300 dark:border-amber-700'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 hover:bg-slate-200'
                }`}
              >
                <span>{note.subject}</span>
                <span className="text-[10px] opacity-60 truncate max-w-[80px]">{note.title}</span>
              </button>
            );
          })}
        </div>

        {/* Active Note Editor */}
        {activeNote ? (
          <div className="p-4 sm:p-5 flex-1 flex flex-col space-y-3 overflow-y-auto">
            <div className="flex items-center justify-between gap-2">
              <input
                type="text"
                value={activeNote.title}
                onChange={e => handleUpdateActiveNote({ title: e.target.value })}
                placeholder="Not Başlığı..."
                className="flex-1 font-bold text-base sm:text-lg bg-transparent text-slate-900 dark:text-slate-100 focus:outline-none border-b border-transparent focus:border-amber-400 pb-1"
              />

              <button
                onClick={() => handleDeleteNote(activeNote.id)}
                className="p-1.5 text-slate-400 hover:text-rose-600 transition-colors"
                title="Notu Sil"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-2 text-[11px] text-slate-400">
              <span className="font-bold text-amber-600 dark:text-amber-400">{activeNote.subject}</span>
              <span>•</span>
              <span>Kayıt: {activeNote.date}</span>
            </div>

            <textarea
              value={activeNote.content}
              onChange={e => handleUpdateActiveNote({ content: e.target.value })}
              placeholder="Ders çalışırken aklında tutmak istediğin formülleri, kuralları ve taktikleri buraya yaz..."
              className="flex-1 w-full p-4 rounded-2xl bg-amber-50/40 dark:bg-slate-800/40 border border-amber-200/60 dark:border-slate-700 text-xs sm:text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500 font-mono leading-relaxed resize-none"
            />

            {/* Quick helper buttons */}
            <div className="flex flex-wrap items-center gap-1.5 pt-2">
              <button
                onClick={() => handleUpdateActiveNote({ content: activeNote.content + '\n📌 [ALTIN KURAL]: ' })}
                className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 transition-colors"
              >
                + Altın Kural Ekle
              </button>
              <button
                onClick={() => handleUpdateActiveNote({ content: activeNote.content + '\n📐 [FORMÜL]: ' })}
                className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 transition-colors"
              >
                + Formül Ekle
              </button>
              <button
                onClick={() => handleUpdateActiveNote({ content: activeNote.content + '\n⚠️ [SINAV UYARISI]: ' })}
                className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 transition-colors"
              >
                + Sınav Uyarısı
              </button>
            </div>
          </div>
        ) : (
          <div className="p-8 text-center text-slate-500 my-auto">
            <BookOpen className="w-12 h-12 mx-auto mb-3 opacity-40" />
            <p className="text-sm font-bold">Henüz ders notun bulunmuyor.</p>
            <button
              onClick={handleCreateNote}
              className="mt-3 px-4 py-2 rounded-xl bg-amber-500 text-white font-bold text-xs"
            >
              İlk Notunu Oluştur
            </button>
          </div>
        )}

        {/* Footer */}
        <div className="p-3 bg-slate-50 dark:bg-slate-850 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
          <span className="text-slate-400 text-[11px]">
            Tarayıcınızda otomatik kaydedilir
          </span>

          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold hover:bg-slate-300 transition-colors"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Yazdır / PDF</span>
          </button>
        </div>
      </div>
    </div>
  );
};
