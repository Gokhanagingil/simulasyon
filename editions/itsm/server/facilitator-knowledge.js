// ITIL 4 kavramlarının eğitmen dilinde kısa Türkçe açıklamaları.
// Hem çevrimdışı yanıtlayıcı hem de dil modeli sistem talimatı aynı kaynağı kullanır;
// böylece modelin anlattığı tanımlar ile çevrimdışı yanıtlar birbirinden ayrışmaz.
export const ITIL_TOPICS = [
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
    keys: ['değişiklik', 'change', 'cab', 'onay', 'geri dönüş', 'rollback', 'acil değişiklik', 'standart değişiklik', 'normal değişiklik'],
    title: 'Değişiklik etkinleştirme',
    answer: 'Değişikliğin amacı riskleri değerlendirip başarılı değişiklik sayısını artırmaktır. Standart değişiklik önceden onaylı ve düşük risklidir. Normal değişiklik etki analizi, yetkili onay, uygulama penceresi, test ve geri dönüş planı ister. Acil değişiklik hızlandırılır ama onay ve kayıt atlanmaz. Onayı, yetkisi tanımlı kişi verir; en yüksek ses değil.',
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

const normalize = text => String(text || '').toLocaleLowerCase('tr').normalize('NFC');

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
