// ITIL 4 kavramlarının eğitmen dilinde kısa Türkçe açıklamaları.
// Hem çevrimdışı yanıtlayıcı hem de dil modeli sistem talimatı aynı kaynağı kullanır;
// böylece modelin anlattığı tanımlar ile çevrimdışı yanıtlar birbirinden ayrışmaz.
export const ITIL_TOPICS = [
  {
    id: 'authority',
    keys: ['kim karar', 'karar verir', 'kim onaylar', 'yetkim', 'yetki kimde', 'kimin yetkisi'],
    title: 'Karar yetkisi',
    answer: 'Her rolün kartında neye karar verebileceği ve neye veremeyeceği yazıyor. Kaydın sorumlu rolü ekip kararını gerekçesiyle sunar; değişikliği değişiklik yetkilisi onaylar, sahayı saha ekibi doğrular, sonucu eğitmen kabul eder. Emin değilseniz rol kartına bakın ya da ilgili role sorun.',
  },
  {
    id: 'ownership',
    keys: ['ci sahibi', 'sahiplik', 'sahibi kim', 'kaydın sahibi', 'ci owner', 'owner'],
    title: 'CI sahipliği',
    answer: 'Her CI’nın bir sahibi vardır. Sahip, CMDB kaydının doğru kalmasından hesap verir; o CI’ya dokunan her değişiklikte görüşü alınır ve iş bitince ilişkiyi doğrular. Hizmet sahibi, CI sahibi ve CI’ya her gün bakan kişi aynı kişi olmak zorunda değildir. Sahibi olmayan bir kayıt, kimsenin bakmadığı bir haritaya benzer.',
  },
  {
    id: 'emergency',
    keys: ['acil değişiklik', 'ecab', 'emergency change', 'acil onay', 'hızlı onay'],
    title: 'Acil değişiklik',
    answer: 'Acil değişiklik, hizmeti korumak ya da büyük bir zararı önlemek için hızlandırılmış değişikliktir. Hızlanmak adım atlamak demek değildir: yetkili kişi ya da acil değişiklik kurulu kısa bir risk ve geri dönüş notuyla karar verir, karar kayda geçer ve uygulamadan sonra mutlaka incelenir. Bir papağanın ya da sponsorun “onaylandı” demesi yetkili onay sayılmaz.',
  },
  {
    id: 'workaround',
    keys: ['geçici çözüm', 'workaround', 'yeniden başlat', 'restart', 'kalıcı çözüm'],
    title: 'Geçici ve kalıcı çözüm',
    answer: 'Geçici çözüm hizmeti hızla geri getirir ama nedeni ortadan kaldırmaz. Olay geçici çözümle kapanabilir; arıza tekrar ediyorsa bir problem kaydına bağlanır, geçici çözüm de bilinen hata kaydında belgelenir. Kalıcı çözüm genellikle bir değişiklikle gelir. “Yeniden başlatıldı” bir çözüm notudur, kök neden değildir.',
  },
  {
    id: 'watermelon',
    keys: ['yeşil pano', 'karpuz', 'watermelon', 'pano yeşil', 'kullanıcı deneyimi'],
    title: 'Yeşil pano ve gerçek deneyim',
    answer: 'Yeşil pano her zaman iyi bir gün demek değildir; buna karpuz etkisi denir: dışı yeşil, içi kırmızı. Kayıtlar zamanında kapansa bile kullanıcı uzun beklemiş ya da belirsizlik yaşamış olabilir. Bu yüzden SLA sonuçlarını bekleme süresi, iletişim aralıkları ve kullanıcı geri bildirimiyle birlikte okuyun.',
  },
  {
    id: 'comms',
    keys: ['durum bildirimi', 'iletişim ritmi', 'bilgilendirme', 'status update', 'paydaş iletişimi', 'duyuru'],
    title: 'Olay iletişimi',
    answer: 'Büyük olayda iletişimin bir ritmi olmalı. İyi bir durum bildirimi kısa olur: ne oldu, kimler etkileniyor, şu an ne yapılıyor ve bir sonraki bildirim ne zaman. Söyleyecek yeni bir şey olmasa bile bir sonraki bildirimin zamanını vermek güven kurar. Teknik ekip onarırken iletişimi başka biri üstlenebilir.',
  },
  {
    id: 'incident',
    keys: ['olay yönetimi', 'incident', 'olay', 'arıza', 'kesinti', 'olay kaydı'],
    title: 'Olay yönetimi',
    answer: 'Olay, hizmette planlanmamış bir kesinti ya da kalitede düşüştür. Olay yönetiminin amacı hizmeti mümkün olan en kısa sürede normale döndürmektir; kök nedeni bulmak sonraki iştir. Önce etkiyi ve aciliyeti anlayın, önceliği verin, kaydı doğru kişiye atayın ve kullanıcıya ne zaman haber vereceğinizi söyleyin.',
  },
  {
    id: 'request',
    keys: ['hizmet talebi', 'talep', 'request', 'katalog', 'hizmet kataloğu'],
    title: 'Hizmet talebi',
    answer: 'Hizmet talebi bir şeyin bozulduğunu söylemez; kullanıcı önceden tanımlı bir hizmeti ister. Bilgi, erişim ya da standart bir değişiklik olabilir. Talepler katalogdan gelir, onay ve teslim adımları bellidir. Bir talebi olay gibi ele almak kuyruğu da önceliği de bozar.',
  },
  {
    id: 'major',
    keys: ['büyük olay', 'major incident', 'major', 'kriz', 'p1'],
    title: 'Büyük olay',
    answer: 'Büyük olay, iş üzerinde yüksek etkisi olan ve ayrı bir yönetim ritmi gerektiren olaydır. Bir büyük olay lideri atanır; teknik çözüm ekibi, iletişim ve karar ayrı tutulur. Düzenli aralıklarla durum bildirilir. Lider en iyi teknik uzman olmak zorunda değildir; işi koordine eder.',
  },
  {
    id: 'problem',
    keys: ['problem', 'kök neden', 'bilinen hata', 'known error', 'tekrar eden'],
    title: 'Problem yönetimi',
    answer: 'Problem, bir ya da daha fazla olayın gerçek ya da olası nedenidir. Problem yönetimi tekrar eden olayları azaltmak için kök nedeni arar. Kök neden bilinip kalıcı çözüm henüz yapılmadıysa bu bir bilinen hatadır; geçici çözüm kayda geçirilir ki bir sonraki vardiya aynı şeyi baştan keşfetmesin.',
  },
  {
    id: 'change',
    keys: ['değişiklik', 'change', 'cab', 'onay', 'geri dönüş', 'rollback', 'standart değişiklik', 'normal değişiklik'],
    title: 'Değişiklik etkinleştirme',
    answer: 'Değişikliğin amacı riskleri değerlendirip başarılı değişiklik sayısını artırmaktır. Standart değişiklik önceden onaylı ve düşük risklidir. Normal değişiklik etki analizi, yetkili onay, uygulama penceresi, deneme planı ve işler ters giderse geri alma yolu ister. Acil değişiklik hızlandırılır ama onay ve kayıt atlanmaz. Onayı, yetkisi tanımlı kişi verir; en yüksek ses değil.',
  },
  {
    id: 'cmdb',
    keys: ['cmdb', 'konfigürasyon', 'configuration', 'ci', 'bağımlılık', 'ilişki', 'yapılandırma'],
    title: 'Hizmet konfigürasyon yönetimi',
    answer: 'Konfigürasyon öğesi, yani CI, hizmeti sunmak için yönetilmesi gereken her bileşendir. CMDB bu öğeleri ve aralarındaki ilişkileri tutar. Asıl değer listede değil ilişkidedir: iki internet hattı yedekli görünse bile aynı kablo kanalından geçiyorsa tek bir kazı ikisini birden keser. Doğru ilişki, doğru etki analizi demektir.',
  },
  {
    id: 'sla',
    keys: ['sla', 'ola', 'uc', 'hizmet seviyesi', 'süre', 'hedef süre', 'ihlal'],
    title: 'Hizmet seviyesi yönetimi',
    answer: 'SLA, hizmet sağlayıcı ile müşteri arasındaki hedeflerdir; ilk müdahale ve çözüm süreleri ayrı ölçülür. OLA iç ekipler arasındaki, UC ise tedarikçiyle yapılan anlaşmadır. Tedarikçinin dört saatlik müdahale sözü, müşteriye verdiğiniz bir saatlik hedefi kendiliğinden kurtarmaz. Saat, siz toplantıdayken de işler.',
  },
  {
    id: 'knowledge',
    keys: ['bilgi yönetimi', 'knowledge', 'makale', 'bilgi makalesi', 'vardiya devri'],
    title: 'Bilgi yönetimi',
    answer: 'Bilgi yönetimi doğru bilginin doğru kişiye, doğru zamanda ulaşmasını sağlar. İyi bir bilgi kaydının sahibi, sürümü, geçerli olduğu koşullar ve gözden geçirme tarihi vardır. Güncelliği belli olmayan bir doküman, bazen hiç bilgi olmamasından daha tehlikelidir.',
  },
  {
    id: 'servicedesk',
    keys: ['hizmet masası', 'service desk', 'tek temas noktası', 'kullanıcı iletişimi'],
    title: 'Hizmet masası',
    answer: 'Hizmet masası kullanıcının tek temas noktasıdır. Olayları ve talepleri kaydeder, ilk çözümü dener, gerekirse doğru ekibe aktarır ve kullanıcıyı bilgilendirir. Kapanış, kullanıcı hizmetin döndüğünü teyit ettiğinde anlamlıdır; ekranın yeşile dönmesi tek başına yetmez.',
  },
  {
    id: 'principles',
    keys: ['yol gösterici', 'guiding principles', 'ilke', 'ilkeler'],
    title: 'Yedi yol gösterici ilke',
    answer: 'Yedi yol gösterici ilke şunlardır: değere odaklan; olduğun yerden başla; geri bildirimle yinelemeli ilerle; iş birliği yap ve görünür kıl; bütüncül düşün ve çalış; basit ve uygulanabilir tut; optimize et ve otomatikleştir. Bugün en çok değere odaklanmayı ve bütüncül düşünmeyi göreceğiz.',
  },
  {
    id: 'csi',
    keys: ['sürekli iyileştirme', 'continual improvement', 'iyileştirme', 'retrospektif'],
    title: 'Sürekli iyileştirme',
    answer: 'Sürekli iyileştirme küçük, ölçülebilir adımlarla ilerler: vizyon nedir, şu an neredeyiz, nereye varmak istiyoruz, oraya nasıl gideriz, harekete geç, vardık mı, ivmeyi nasıl koruruz. Gün sonu raporu suçlu aramak için değil, bir sonraki vardiyayı güçlendirmek için yazılır.',
  },
  {
    id: 'priority',
    keys: ['öncelik', 'etki', 'aciliyet', 'impact', 'urgency', 'priority'],
    title: 'Önceliklendirme',
    answer: 'Öncelik iki şeyden çıkar: etki, yani kaç kişi ya da ne kadar iş etkileniyor; aciliyet, yani ne kadar hızlı kötüleşiyor. Kalabalık bir grubun kapıda beklemesi yüksek etkidir. Sesini en çok yükselten kişi değil, iş üzerindeki gerçek etki önceliği belirler.',
  },
];

export const OFF_TOPIC_REPLY = 'Bu soru bugünkü simülasyonun dışında kalıyor. Hadi parka dönelim: elimizdeki kayda, hizmet etkisine ya da rolünüzün bir sonraki adımına dair sorunuzu memnuniyetle yanıtlarım.';
export const HANDOFF_REPLY = 'Bu konuyu eğitmenimize bırakıyorum; birazdan size dönecek.';
export const SECRET_REPLY = 'Bu bilgi bir rolün zarfında duruyor ve oyunun keyfi de onu ekip içinde keşfetmekte. İlgili rolden kanıt isteyin; çalışma notuyla paylaşabilirsiniz.';
export const DECISION_REPLY = 'Kararı ben veremem, onay da veremem; bu yetki ekibinizde. Size yardımcı olabileceğim şey şu: kararı kim verir, hangi kanıta ihtiyacı var? Bunu birlikte netleştirelim.';

// "CI" Türkçe küçük harfte "cı" olur; eşleştirmede ı/i farkı yok sayılır (soru ve anahtar aynı biçimde normalleşir).
const normalize = text => String(text || '').toLocaleLowerCase('tr').normalize('NFC').replace(/ı/g, 'i');

// Çevrimdışı eşleştirme: en çok anahtar sözcükle eşleşen konu seçilir.
export function matchTopic(question) {
  const q = normalize(question);
  let best = null, bestScore = 0;
  for (const topic of ITIL_TOPICS) {
    const score = topic.keys.reduce((n, key) => n + (q.includes(normalize(key)) ? key.length : 0), 0);
    if (score > bestScore) { best = topic; bestScore = score; }
  }
  return best;
}

export function knowledgeDigest() {
  return ITIL_TOPICS.map(t => `- ${t.title}: ${t.answer}`).join('\n');
}

const words = text => normalize(text).replace(/[^\p{L}\p{N}\s]/gu, ' ').split(/\s+/).filter(w => w.length >= 4);
const STOP = new Set(['nedir', 'neden', 'nasıl', 'bunu', 'şunu', 'olan', 'olarak', 'için', 'gibi', 'daha', 'kadar', 'sonra', 'önce', 'hangi', 'ne zaman', 'bana', 'bize', 'biraz']);

// Paketin herkese açık oyun rehberi kartlarından en ilgili olanı bulur (kısa kurallar, perdeye özel bilgiler).
export function matchGuide(question, guides = []) {
  const q = words(question).filter(w => !STOP.has(w));
  if (!q.length) return null;
  let best = null, bestScore = 0;
  for (const guide of guides) {
    const title = normalize(guide.title), content = normalize(guide.content);
    const score = q.reduce((n, w) => n + (title.includes(w) ? 3 : 0) + (content.includes(w) ? 1 : 0), 0);
    if (score > bestScore) { best = guide; bestScore = score; }
  }
  return bestScore >= 3 ? best : null;
}

// Sesli okunacak kısa özet: ilk iki cümle.
export function shortSpoken(text, sentences = 2) {
  const parts = String(text || '').match(/[^.!?]+[.!?]+/g) || [String(text || '')];
  return parts.slice(0, sentences).join(' ').replace(/\s+/g, ' ').trim();
}
