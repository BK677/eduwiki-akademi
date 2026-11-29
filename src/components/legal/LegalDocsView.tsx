import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  FileText,
  Lock,
  Cookie,
  X,
  Mail,
  CheckCircle2,
  BookOpen,
  Scale,
  ArrowLeft,
} from 'lucide-react';
import { BrandLogo } from '../BrandLogo';

export type LegalDocTab = 'privacy' | 'terms' | 'kvkk' | 'cookies';

interface LegalDocsContentProps {
  initialTab?: LegalDocTab;
  onBack?: () => void;
  compact?: boolean;
}

export const LegalDocsContent: React.FC<LegalDocsContentProps> = ({
  initialTab = 'privacy',
  onBack,
  compact = false,
}) => {
  const [activeDoc, setActiveDoc] = useState<LegalDocTab>(initialTab);

  useEffect(() => {
    setActiveDoc(initialTab);
  }, [initialTab]);

  const tabs: { id: LegalDocTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'privacy', label: 'Gizlilik Politikası', icon: Lock },
    { id: 'terms', label: 'Kullanım Şartları', icon: Scale },
    { id: 'kvkk', label: 'KVKK & Öğrenci Güvenliği', icon: ShieldCheck },
    { id: 'cookies', label: 'Çerez ve Depolama', icon: Cookie },
  ];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <BrandLogo variant="compact" />
          <div className="h-6 w-px bg-slate-200 dark:bg-slate-800 hidden sm:block" />
          <div>
            <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white tracking-tight">
              Yasal Metinler, Gizlilik ve Kullanım Şartları
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Son Güncelleme: 15 Kasım 2026 · EduWiki Eğitim Teknolojileri A.Ş.
            </p>
          </div>
        </div>

        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 transition self-start"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Geri Dön</span>
          </button>
        )}
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeDoc === tab.id;
          return (
            <button
              type="button"
              key={tab.id}
              onClick={() => setActiveDoc(tab.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition shrink-0 ${
                active
                  ? 'bg-[#e11d48] text-white shadow-xs'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Document Body */}
      <div
        className={`rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-7 dark:border-slate-800 dark:bg-slate-900 space-y-5 text-xs sm:text-[13px] leading-relaxed text-slate-700 dark:text-slate-300 ${
          compact ? 'max-h-[55vh] overflow-y-auto' : ''
        }`}
      >
        {activeDoc === 'privacy' && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-slate-900 dark:text-white">
              <Lock className="h-5 w-5 text-[#e11d48]" />
              <h3 className="text-base sm:text-lg font-black">EduWiki Akademi Gizlilik Politikası</h3>
            </div>
            <p>
              EduWiki Eğitim Teknolojileri A.Ş. olarak öğrencilerimizin, öğretmenlerimizin ve velilerimizin kişisel
              verilerinin gizliliğini korumayı temel sorumluluğumuz kabul ediyoruz. Bu politika, EduWiki Akademi
              platformunu kullanırken verilerinizin nasıl toplandığını, saklandığını ve korunduğunu açıklar.
            </p>

            <div className="space-y-2">
              <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                1. Toplanan Hesap ve Öğrenme Verileri
              </h4>
              <ul className="list-disc pl-5 space-y-1">
                <li>
                  <strong>Kimlik ve Profil Bilgileri:</strong> Ad, soyad, e-posta adresi, okul adı, sınıf düzeyi (ör. 5.
                  Sınıf Maarif Modeli) ve rol bilgisi (Öğrenci / Öğretmen).
                </li>
                <li>
                  <strong>Akademik İlerleme Kayıtları:</strong> XP puanları, seviye, çalışma serileri, tamamlanan
                  haftalık görevler, MEB 1. Dönem 1. ve 2. yazılı puanları ile kazanılan rozetler.
                </li>
                <li>
                  <strong>Kişisel Dosya Arşivi:</strong> Kullanıcının isteğe bağlı yüklediği PDF, Word (.doc/.docx),
                  görsel ve ses ders materyalleri yalnızca ilgili hesabın erişimine açık olacak şekilde saklanır.
                </li>
              </ul>
            </div>

            <div className="space-y-2">
              <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                2. Google Classroom & OAuth 2.0 Entegrasyonu
              </h4>
              <p>
                Google Classroom bağlantısını kendi onayınızla etkinleştirdiğinizde yalnızca seçtiğiniz sınıflara ait
                duyuru, ödev, konu başlığı ve materyal bilgileri okunur veya onayladığınız işlemler yürütülür. Google
                OAuth erişim anahtarları (access token) kesinlikle <code>localStorage</code> veya kalıcı çerezlerde
                depolanmaz; yalnızca aktif tarayıcı oturumu belleğinde tutulur ve çıkışta temizlenir.
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                3. Yapay Zeka (Google Gemini) Veri İşleme İlkeleri
              </h4>
              <p>
                Akıllı özet kartları, test üretimi ve canlı ders anlatımları güvenli sunucu tarafı API rotaları üzerinden
                işlenir. Öğrenci kimliğini ifşa eden özel veriler yapay zeka istemlerine dahil edilmez; reklam veya
                profilleme amaçlı veri satışı kesinlikle yapılmaz.
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                4. Veritabanı Güvenliği ve İletişim
              </h4>
              <p>
                Hesap şifreleri kriptografik olarak karma (hash) ve tuzlama uygulanarak saklanır; ilerleme kayıtları
                sunucu veritabanı ve Cloud Firestore senkronizasyonuyla yedeklenir. Gizlilik talepleriniz için{' '}
                <a
                  href="mailto:iletisim@eduwikiakademi.com"
                  className="font-bold text-[#e11d48] underline underline-offset-2"
                >
                  iletisim@eduwikiakademi.com
                </a>{' '}
                veya{' '}
                <a
                  href="mailto:duygukadirkara@gmail.com"
                  className="font-bold text-[#e11d48] underline underline-offset-2"
                >
                  duygukadirkara@gmail.com
                </a>{' '}
                adreslerinden bize ulaşabilirsiniz.
              </p>
            </div>
          </div>
        )}

        {activeDoc === 'terms' && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-slate-900 dark:text-white">
              <Scale className="h-5 w-5 text-[#e11d48]" />
              <h3 className="text-base sm:text-lg font-black">EduWiki Akademi Kullanım Şartları</h3>
            </div>
            <p>
              EduWiki Akademi platformuna üye olarak veya platformu ziyaret ederek aşağıdaki kullanım koşullarını kabul
              etmiş sayılırsınız.
            </p>

            <div className="space-y-2">
              <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                1. Hizmetin Amacı ve Kapsamı
              </h4>
              <p>
                Platform; 5. Sınıf Türkiye Yüzyılı Maarif Modeli başta olmak üzere ilkokul, ortaokul ve lise
                öğrencilerine konu anlatımı, MEB 1. Dönem 1. & 2. yazılı provası, dosya arşivi, haftalık planlama ve
                Google Classroom entegrasyonu sunan dijital bir eğitim ortamıdır.
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                2. Hesap Güvenliği ve Doğru Bilgi Sorumluluğu
              </h4>
              <p>
                Kullanıcılar kayıt sırasında doğru ve geçerli e-posta bilgileri sağlamaktan ve hesap şifrelerinin
                gizliliğini korumaktan sorumludur. Kurumsal veya sınıf katılım kodları yalnızca yetkili öğrenci ve
                öğretmenler tarafından kullanılmalıdır.
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                3. Akademik Dürüstlük ve Yapay Zeka Kullanımı
              </h4>
              <p>
                Yapay zeka öğretmen ve yazılı simülatörü araçları, öğrencinin konuları kavramasını ve açık uçlu soru
                çözüm basamaklarını öğrenmesini desteklemek için tasarlanmıştır. Resmî okul sınavlarında veya dış
                değerlendirmelerde kopya amacıyla kullanılamaz.
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                4. Dosya Yükleme Kuralları ve Fikri Mülkiyet
              </h4>
              <p>
                Kişisel Dosya Arşivine yalnızca eğitim amaçlı, yasalara uygun ve üçüncü kişilerin telif haklarını ihlal
                etmeyen dokümanlar yüklenebilir. EduWiki Akademi arayüzü, özgün içerikleri, sınav soruları ve marka
                varlıkları EduWiki Eğitim Teknolojileri A.Ş.’ye aittir.
              </p>
            </div>
          </div>
        )}

        {activeDoc === 'kvkk' && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-slate-900 dark:text-white">
              <ShieldCheck className="h-5 w-5 text-emerald-600" />
              <h3 className="text-base sm:text-lg font-black">
                KVKK Aydınlatma Metni & Çocuk Güvenliği Taahhüdü
              </h3>
            </div>
            <p>
              6698 sayılı Kişisel Verilerin Korunması Kanunu (“KVKK”) uyarınca kişisel verileriniz veri sorumlusu
              sıfatıyla EduWiki Eğitim Teknolojileri A.Ş. tarafından eğitim hizmetlerinin yürütülmesi amacıyla hukuka ve
              dürüstlük kurallarına uygun olarak işlenmektedir.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 dark:border-emerald-900/50 dark:bg-emerald-950/20 space-y-1">
                <div className="font-extrabold text-emerald-900 dark:text-emerald-200 flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>%100 Reklamsız Öğrenci Ortamı</span>
                </div>
                <p className="text-xs text-emerald-800 dark:text-emerald-300">
                  İlkokul ve ortaokul (5. Sınıf) öğrencilerine yönelik üçüncü taraf reklamları, pop-up yönlendirmeler
                  veya davranışsal reklam takibi kesinlikle bulunmaz.
                </p>
              </div>

              <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-3.5 dark:border-blue-900/50 dark:bg-blue-950/20 space-y-1">
                <div className="font-extrabold text-blue-900 dark:text-blue-200 flex items-center gap-1.5">
                  <BookOpen className="h-4 w-4" />
                  <span>18 Yaş Altı Veli Gözetimi</span>
                </div>
                <p className="text-xs text-blue-800 dark:text-blue-300">
                  18 yaşından küçük öğrencilerin platform kullanımı veli veya sınıf öğretmeni rehberliğinde
                  gerçekleştirilmelidir. Veli talebi üzerine tüm hesap ve dosyalar kalıcı olarak silinir.
                </p>
              </div>
            </div>

            <div className="space-y-2 pt-1">
              <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                KVKK Madde 11 Kapsamındaki Haklarınız
              </h4>
              <p>
                Veri sahipleri ve veliler; kişisel verilerinin işlenip işlenmediğini öğrenme, işlenmişse bilgi talep
                etme, eksik veya yanlış işlenen verilerin düzeltilmesini isteme ve verilerin silinmesini/yok edilmesini
                talep etme hakkına sahiptir. Başvurularınızı{' '}
                <a
                  href="mailto:iletisim@eduwikiakademi.com"
                  className="font-bold text-[#e11d48] underline underline-offset-2"
                >
                  iletisim@eduwikiakademi.com
                </a>{' '}
                adresine iletebilirsiniz.
              </p>
            </div>
          </div>
        )}

        {activeDoc === 'cookies' && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-slate-900 dark:text-white">
              <Cookie className="h-5 w-5 text-amber-600" />
              <h3 className="text-base sm:text-lg font-black">Çerez ve Yerel Depolama Politikası</h3>
            </div>
            <p>
              EduWiki Akademi, gereksiz reklam veya izleme çerezleri kullanmaz. Tarayıcınızda yalnızca platformun hızlı
              ve kesintisiz çalışması için zorunlu yerel anahtarlar saklanır:
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                    <th className="py-2 pr-4 font-bold">Anahtar / Tür</th>
                    <th className="py-2 pr-4 font-bold">Amaç</th>
                    <th className="py-2 font-bold">Saklama Süresi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  <tr>
                    <td className="py-2 pr-4 font-mono text-slate-900 dark:text-slate-100">eduwiki_auth_token</td>
                    <td className="py-2 pr-4">Oturum doğrulama ve hesap senkronizasyonu</td>
                    <td className="py-2">Çıkış yapana kadar</td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4 font-mono text-slate-900 dark:text-slate-100">eduwiki_theme_dark</td>
                    <td className="py-2 pr-4">Açık / Koyu tema tercihini hatırlama</td>
                    <td className="py-2">Kalıcı (kullanıcı tercihi)</td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4 font-mono text-slate-900 dark:text-slate-100">eduwiki_settings</td>
                    <td className="py-2 pr-4">Sesli asistan hız/perde ayarları</td>
                    <td className="py-2">Kalıcı (kullanıcı tercihi)</td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-4 font-mono text-slate-900 dark:text-slate-100">Google Classroom Token</td>
                    <td className="py-2 pr-4">Sınıf duyuru & ödev erişimi</td>
                    <td className="py-2 font-semibold text-emerald-600 dark:text-emerald-400">
                      Yalnızca bellek içi (kalıcı kaydedilmez)
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Contact Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-300">
        <div className="flex items-center gap-2">
          <FileText className="h-4 w-4 text-[#e11d48]" />
          <span>Veri koruma, veli onayı veya kurumsal sözleşmeler için destek ekibimize yazabilirsiniz.</span>
        </div>
        <a
          href="mailto:iletisim@eduwikiakademi.com"
          className="inline-flex items-center gap-1.5 font-bold text-[#e11d48] hover:underline"
        >
          <Mail className="h-3.5 w-3.5" />
          <span>iletisim@eduwikiakademi.com</span>
        </a>
      </div>
    </div>
  );
};

interface LegalDocsModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: LegalDocTab;
}

export const LegalDocsModal: React.FC<LegalDocsModalProps> = ({
  isOpen,
  onClose,
  initialTab = 'privacy',
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="relative w-full max-w-3xl rounded-3xl border border-slate-200 bg-slate-50 p-5 sm:p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-950">
        <button
          type="button"
          onClick={onClose}
          aria-label="Kapat"
          className="absolute right-4 top-4 z-10 rounded-full p-2 text-slate-400 hover:bg-slate-200/70 hover:text-slate-800 dark:hover:bg-slate-800 dark:hover:text-white transition"
        >
          <X className="h-5 w-5" />
        </button>

        <LegalDocsContent initialTab={initialTab} compact />

        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-[#e11d48] hover:bg-rose-700 px-5 py-2 text-xs font-bold text-white shadow-xs transition"
          >
            Okudum, Kapat
          </button>
        </div>
      </div>
    </div>
  );
};

export const LegalDocsView: React.FC<{ onBack?: () => void }> = ({ onBack }) => {
  return (
    <div className="max-w-5xl mx-auto py-2 pb-12">
      <LegalDocsContent initialTab="privacy" onBack={onBack} />
    </div>
  );
};
