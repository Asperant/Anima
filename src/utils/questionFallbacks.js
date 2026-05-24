// ─────────────────────────────────────────────────────
// Anima — Fallback Question Bank
// AI başarısız olduğunda kullanılan önceden yazılmış
// yüksek kaliteli Türkçe sorular.
// ─────────────────────────────────────────────────────

/**
 * Pool1 fallback soruları — scenarioPatternId bazlı.
 * Her pattern için brief yapısına uygun, doğrudan kullanılabilir soru.
 */
export const POOL1_FALLBACKS = {
  belirsizlikte_ilk_hamle: {
    id: 1,
    format: 'zorla_secim',
    soru: 'Yeni başladığın bir projede gerekli bilgiler henüz netleşmemişken ilk adımını nasıl atarsın?',
    secenekler: [
      'Elimdeki bilgiyle küçük bir deneme yaparım',
      'Eksik bilgileri listeleyip araştırmaya başlarım',
      'Daha deneyimli birine danışırım',
      'Bilgiler netleşene kadar gözlem yaparım',
    ],
    olunan_eksenler: ['risk_alma_egilimi', 'dusunme_tarzi'],
    brief_id: 1,
    scenario_pattern: 'Belirsizlikte İlk Hamle',
    _source: 'fallback',
  },

  gozlemci_kalma_mi_katilim_mi: {
    id: 2,
    format: 'zorla_secim',
    soru: 'Yeni tanıştığın bir grubun sohbetinde ilginç ama tartışmalı bir konu açıldığında nasıl konumlanırsın?',
    secenekler: [
      'Dinleyerek ortamın tonunu anlamaya çalışırım',
      'Kısa bir yorum yaparak sohbete dahil olurum',
      'Tanıdığım birinin yanına yaklaşıp onunla konuşurum',
      'Fikrimi açıkça paylaşıp tartışmaya katılırım',
    ],
    olunan_eksenler: ['iletisim_tarzi', 'risk_alma_egilimi'],
    brief_id: 2,
    scenario_pattern: 'Gözlemci Kalma mı Katılım mı',
    _source: 'fallback',
  },

  beklenmeyen_geri_bildirim: {
    id: 3,
    format: 'zorla_secim',
    soru: 'Üzerinde çok çalıştığın bir sunumu yaptıktan sonra beklemediğin bir eleştiri aldığında ilk tepkin ne olur?',
    secenekler: [
      'Eleştirinin hangi noktaya yönelik olduğunu anlamaya çalışırım',
      'Somut bir örnek isteyerek detaylandırmasını beklerim',
      'Kendi gerekçelerimi kısaca açıklarım',
      'Bir süre düşünüp sonra değerlendiririm',
    ],
    olunan_eksenler: ['oz_algi', 'duygusal_durum'],
    brief_id: 3,
    scenario_pattern: 'Beklenmeyen Geri Bildirim',
    _source: 'fallback',
  },

  hizli_karar_baskisi: {
    id: 4,
    format: 'anlik_tepki',
    soru: 'Toplantıda herkes senden hemen bir karar vermeni beklerken tam emin olamadığın bir anda neye yönelirsin?',
    secenekler: [
      'En güvenli seçeneği hızlıca belirlerim',
      'Kısa bir süre isteyip düşünürüm',
      'Yanımdakine sessizce görüşünü sorarım',
    ],
    olunan_eksenler: ['dusunme_tarzi', 'baski_altindaki_davranis'],
    brief_id: 4,
    scenario_pattern: 'Hızlı Karar Baskısı',
    _source: 'fallback',
  },
}

/**
 * Pool2 fallback soruları — scenarioPatternId bazlı.
 * Pool2'de 11 soru olduğu için her route role'ün tercih ettiği
 * pattern'lardan birer fallback var.
 */
export const POOL2_FALLBACKS = {
  // slot 1 — ana_sinyal_derinlestirme
  karar_oncesi_sinyal_toplama: {
    format: 'zorla_secim',
    soru: 'Önemli bir karar öncesinde bilgi toplarken hangi yaklaşımı tercih edersin?',
    secenekler: [
      'Hızlıca birkaç örneğe bakarım',
      'Tek bir kritik veriye odaklanırım',
      'Farklı kişilerin görüşlerini karşılaştırırım',
      'Az veriyle küçük bir deneme yaparım',
    ],
    hedeflenen_eksenler: ['dusunme_tarzi', 'risk_alma_egilimi'],
    scenario_pattern: 'Karar Öncesi Sinyal Toplama',
    _source: 'fallback',
  },

  // slot 2 — karsi_eksen_testi
  kararsizlikla_bas_etme: {
    format: 'zorla_secim',
    soru: 'İki eşit derecede cazip seçenek arasında kaldığında kararını nasıl netleştirirsin?',
    secenekler: [
      'Her seçeneğin artı ve eksilerini listeleyip karşılaştırırım',
      'Birini kısa süreliğine deneyip nasıl hissettirdiğine bakarım',
      'Güvendiğim birinin fikrini alırım',
      'İçimden gelen ilk sezgiyi takip ederim',
    ],
    hedeflenen_eksenler: ['dusunme_tarzi', 'oz_algi'],
    scenario_pattern: 'Kararsızlıkla Baş Etme',
    _source: 'fallback',
  },

  // slot 3 — baski_altinda_davranis
  plan_bozuldugunda_esneklik: {
    format: 'zorla_secim',
    soru: 'Günün planını tamamen alt üst eden beklenmedik bir gelişme olduğunda ilk ne yaparsın?',
    secenekler: [
      'Hızlıca alternatif bir plan oluştururum',
      'Öncelikleri yeniden sıralayıp en önemli olanı seçerim',
      'Kısa bir mola verip kendimi toparlarım',
      'Durumu birine anlatıp destek isterim',
    ],
    hedeflenen_eksenler: ['baski_altindaki_davranis', 'dusunme_tarzi'],
    scenario_pattern: 'Plan Bozulduğunda Esneklik',
    _source: 'fallback',
  },

  // slot 4 — sosyal_temas
  grup_icinde_fikir_ayriligi: {
    format: 'zorla_secim',
    soru: 'Arkadaş grubunda bir konuda herkes farklı düşünürken sen çoğunluktan ayrı bir fikirdeysen nasıl davranırsın?',
    secenekler: [
      'Uzlaştırıcı bir dille ortak nokta bulmaya çalışırım',
      'Fikrimi net bir şekilde ifade ederim',
      'Sorular sorarak diğerlerinin bakış açısını anlarım',
      'Bir adım geri çekilip durumu gözlemlerim',
    ],
    hedeflenen_eksenler: ['iletisim_tarzi', 'baski_altindaki_davranis'],
    scenario_pattern: 'Grup İçinde Fikir Ayrılığı',
    _source: 'fallback',
  },

  // slot 5 — oz_algi_ve_geri_bildirim
  rekabet_ve_karsilastirilma: {
    format: 'zorla_secim',
    soru: 'Çevrenden biri seninle aynı alanda senden daha hızlı ilerlediğinde bu durumu nasıl değerlendirirsin?',
    secenekler: [
      'Kendi gelişim hedeflerime odaklanırım',
      'Onun ne yaptığını inceleyip öğrenmeye çalışırım',
      'Durumu sakin bir şekilde kabullenirim',
      'Kendi güçlü yönlerimi hatırlayıp motivasyonumu korurum',
    ],
    hedeflenen_eksenler: ['oz_algi', 'duygusal_durum'],
    scenario_pattern: 'Rekabet ve Karşılaştırılma',
    _source: 'fallback',
  },

  // slot 6 — karar_sonrasi_tutarlilik
  hata_sonrasi_toparlanma: {
    format: 'zorla_secim',
    soru: 'İşte veya okulda yaptığın bir hata fark edildiğinde toparlanma sürecinde neye öncelik verirsin?',
    secenekler: [
      'Hatayı hızlıca düzeltecek bir adım atarım',
      'Hatanın nedenini analiz edip tekrarını önlerim',
      'Durumu normalleştirip motivasyonumu tazelerim',
      'Deneyimden bir öğrenim notu çıkarırım',
    ],
    hedeflenen_eksenler: ['baski_altindaki_davranis', 'oz_algi'],
    scenario_pattern: 'Hata Sonrası Toparlanma',
    _source: 'fallback',
  },

  // slot 7 — ilk_refleks (anlik_tepki)
  kontrol_kaybi_ani: {
    format: 'anlik_tepki',
    soru: 'Organize ettiğin bir etkinlikte son dakika önemli bir aksaklık çıktığında ilk refleksin ne olur?',
    secenekler: [
      'Hemen alternatif bir çözüm ararım',
      'Bir an durup durumu değerlendiririm',
      'Yanımdaki birine haber verip yardım isterim',
    ],
    hedeflenen_eksenler: ['duygusal_durum', 'baski_altindaki_davranis'],
    scenario_pattern: 'Kontrol Kaybı Anı',
    _source: 'fallback',
  },

  // slot 8 — ikinci_refleks_karsilastirma (anlik_tepki)
  baskasinin_ihtiyacini_fark_etme: {
    format: 'anlik_tepki',
    soru: 'Bir arkadaşının normalde neşeli olduğu halde o gün sessiz ve düşünceli göründüğünü fark ettiğinde ne yaparsın?',
    secenekler: [
      'Doğrudan sorup ne olduğunu öğrenirim',
      'Yanında sessizce durarak destek olurum',
      'Küçük bir jestle dikkatini dağıtmaya çalışırım',
    ],
    hedeflenen_eksenler: ['empati_duzeyi', 'iletisim_tarzi'],
    scenario_pattern: 'Başkasının İhtiyacını Fark Etme',
    _source: 'fallback',
  },

  // slot 9 — oncelik_hiyerarsisi (siralama)
  oncelik_catismasi: {
    format: 'siralama',
    soru: 'Aynı gün teslim edilmesi gereken üç farklı önemli iş çakıştığında hangi sırayla yaklaşırsın?',
    secenekler: [
      'En etkili olanı önce yaparım',
      'En kısa sürede biteni seçerim',
      'Biri için destek isterim',
      'Hepsini parçalayıp dağıtırım',
    ],
    hedeflenen_eksenler: ['dusunme_tarzi', 'baski_altindaki_davranis'],
    scenario_pattern: 'Öncelik Çatışması',
    _source: 'fallback',
  },

  // slot 10 — sosyal_duygusal_oncelik (siralama)
  yardim_etme_esigi: {
    format: 'siralama',
    soru: 'Bir tanıdığın senden kapsamlı bir yardım istediğinde ama senin de yoğun bir dönemin olduğunda neyi önceliklendirirsin?',
    secenekler: [
      'Önce ihtiyacın ne olduğunu netleştiririm',
      'Kendi programımı kontrol ederim',
      'Yönlendirici bir destek veririm',
      'Duruma göre kaynağımı paylaşırım',
    ],
    hedeflenen_eksenler: ['empati_duzeyi', 'baski_altindaki_davranis'],
    scenario_pattern: 'Yardım Etme Eşiği',
    _source: 'fallback',
  },

  // slot 11 — iki_kutuplu_ic_egilim (cift_kutuplu_surgu)
  duygu_ve_eylem_dengesi: {
    format: 'cift_kutuplu_surgu',
    soru: 'Seni rahatsız eden bir durum olduğunda tepkini nasıl şekillendirirsin?',
    uclar: [
      'Önce duygumu anlarım sonra harekete geçerim',
      'Hemen harekete geçerim duyguyu sonra işlerim',
    ],
    hedeflenen_eksenler: ['duygusal_durum', 'baski_altindaki_davranis'],
    scenario_pattern: 'Duygu ve Eylem Dengesi',
    _source: 'fallback',
  },

  // Ek pattern fallback'ları — diğer pattern'lar buraya düşebilir
  yeni_firsata_yaklasim: {
    format: 'zorla_secim',
    soru: 'Beklenmedik bir fırsat karşına çıktığında ama hazırlık yapacak zamanın kısıtlı olduğunda ne yaparsın?',
    secenekler: [
      'Hemen denemeye başlarım',
      'Kısa bir hazırlık yapıp sonra başlarım',
      'Önce bilgi toplayıp değerlendiririm',
      'Uygun zamanı bekleyip o zaman başlarım',
    ],
    hedeflenen_eksenler: ['risk_alma_egilimi', 'dusunme_tarzi'],
    scenario_pattern: 'Yeni Fırsata Yaklaşım',
    _source: 'fallback',
  },

  sessizlikle_bas_etme: {
    format: 'zorla_secim',
    soru: 'Bir toplantıda uzun bir sessizlik oluştuğunda ve kimse konuşmadığında ne yaparsın?',
    secenekler: [
      'Bir soruyla konuşmayı başlatırım',
      'Sessizliği gözlemleyip beklerim',
      'Hafif bir yorumla havayı yumuşatırım',
      'Başka birine söz hakkı veririm',
    ],
    hedeflenen_eksenler: ['iletisim_tarzi', 'oz_algi'],
    scenario_pattern: 'Sessizlikle Baş Etme',
    _source: 'fallback',
  },

  sosyal_risk_alma: {
    format: 'zorla_secim',
    soru: 'Hiç tanımadığın bir ortamda ilginç bir etkinlik olduğunu öğrendiğinde nasıl yaklaşırsın?',
    secenekler: [
      'Doğrudan gidip katılırım',
      'Önce ortamı biraz gözlemlerim',
      'Tanıdığım birini bulup onunla girerim',
      'Uygun bir anı bekleyip sonra dahil olurum',
    ],
    hedeflenen_eksenler: ['risk_alma_egilimi', 'iletisim_tarzi'],
    scenario_pattern: 'Sosyal Risk Alma',
    _source: 'fallback',
  },

  icten_gelen_tepkiyi_duzenleme: {
    format: 'anlik_tepki',
    soru: 'Birisi seni haksız yere suçladığında içinden gelen ilk tepkiyi nasıl yönetirsin?',
    secenekler: [
      'Kısa bir nefes alıp sakin cevap veririm',
      'Hemen durumu açıklığa kavuştururum',
      'Bir süre bekleyip sonra konuşurum',
    ],
    hedeflenen_eksenler: ['duygusal_durum', 'baski_altindaki_davranis'],
    scenario_pattern: 'İçten Gelen Tepkiyi Düzenleme',
    _source: 'fallback',
  },

  catismayi_yumusatma: {
    format: 'zorla_secim',
    soru: 'İki arkadaşın arasında gerginlik oluştuğunda ve ikisi de sana geldiğinde nasıl davranırsın?',
    secenekler: [
      'İkisinin de ortak noktasını bulmaya çalışırım',
      'Her birini ayrı ayrı dinlerim',
      'Net bir sınır çizip taraf tutmam',
      'Biraz zaman geçmesini öneririm',
    ],
    hedeflenen_eksenler: ['iletisim_tarzi', 'empati_duzeyi'],
    scenario_pattern: 'Çatışmayı Yumuşatma',
    _source: 'fallback',
  },

  deger_gorme_ihtiyaci: {
    format: 'zorla_secim',
    soru: 'Uzun süre emek verdiğin bir çalışma kimse tarafından fark edilmediğinde ne hisseder ve nasıl davranırsın?',
    secenekler: [
      'Açıkça geri bildirim isterim',
      'İşin etkisini görmek benim için yeterli olur',
      'Durumu sessizce kabullenirim',
      'Ekibin genel başarısına odaklanırım',
    ],
    hedeflenen_eksenler: ['oz_algi', 'duygusal_durum'],
    scenario_pattern: 'Değer Görme İhtiyacı',
    _source: 'fallback',
  },

  basariyi_sahiplenme: {
    format: 'zorla_secim',
    soru: 'Başarılı bir proje sonrasında takdir aldığında bunu nasıl değerlendirirsin?',
    secenekler: [
      'Ekip katkısını öne çıkarırım',
      'Kendi emeğimi de görünür kılarım',
      'Öğrenme sürecini vurgularım',
      'Sakince teşekkür edip geçerim',
    ],
    hedeflenen_eksenler: ['oz_algi', 'iletisim_tarzi'],
    scenario_pattern: 'Başarıyı Sahiplenme',
    _source: 'fallback',
  },

  guven_olusturma: {
    format: 'zorla_secim',
    soru: 'Yeni bir iş ortamında henüz kimseyi tanımıyorken güven inşa etmek için ilk ne yaparsın?',
    secenekler: [
      'Tutarlı davranışlarla kendimi gösteririm',
      'Küçük paylaşımlarla yakınlık kurarım',
      'Sorular sorarak karşımdakini tanımaya çalışırım',
      'Önce gözlemleyip doğru anı kollarım',
    ],
    hedeflenen_eksenler: ['iletisim_tarzi', 'empati_duzeyi'],
    scenario_pattern: 'Güven Oluşturma',
    _source: 'fallback',
  },

  kendini_acma_esigi: {
    format: 'cift_kutuplu_surgu',
    soru: 'Yeni tanıştığın biriyle derinleşen bir sohbette kişisel bir konuyu paylaşma eşiğin nerededir?',
    uclar: [
      'Güven oluştukça kademeli olarak açılırım',
      'Karşılıklı paylaşım olursa hemen açılırım',
    ],
    hedeflenen_eksenler: ['oz_algi', 'iletisim_tarzi'],
    scenario_pattern: 'Kendini Açma Eşiği',
    _source: 'fallback',
  },

  yakin_iliskide_sinir_koyma: {
    format: 'cift_kutuplu_surgu',
    soru: 'Yakın bir arkadaşın sınırlarını aştığını hissettiğinde bunu nasıl ifade edersin?',
    uclar: [
      'Duygumu doğrudan ve nazikçe ifade ederim',
      'Davranışlarımla sınırı hissettiririm',
    ],
    hedeflenen_eksenler: ['oz_algi', 'iletisim_tarzi'],
    scenario_pattern: 'Yakın İlişkide Sınır Koyma',
    _source: 'fallback',
  },

  duyguyu_gosterme_bicimi: {
    format: 'cift_kutuplu_surgu',
    soru: 'Seni derinden etkileyen bir durumda duygularını çevrene nasıl yansıtırsın?',
    uclar: [
      'Açıkça ve anında paylaşırım',
      'Önce içimde işlerim sonra paylaşırım',
    ],
    hedeflenen_eksenler: ['duygusal_durum', 'iletisim_tarzi'],
    scenario_pattern: 'Duyguyu Gösterme Biçimi',
    _source: 'fallback',
  },

  sonradan_dusunme_ic_muhasebe: {
    format: 'siralama',
    soru: 'Zorlu bir gün geçirdikten sonra olayları değerlendirirken hangi adımları izlersin?',
    secenekler: [
      'Duyguyu ve olayı ayırt ederim',
      'Kısa bir not çıkarırım',
      'Yeniden çerçevelemeye çalışırım',
      'Bir sonraki adımı belirlerim',
    ],
    hedeflenen_eksenler: ['dusunme_tarzi', 'oz_algi'],
    scenario_pattern: 'Sonradan Düşünme ve İç Muhasebe',
    _source: 'fallback',
  },

  baskasinin_bakis_acisina_gecme: {
    format: 'siralama',
    soru: 'Bir anlaşmazlıkta karşı tarafın bakış açısını anlamaya çalışırken hangi adımları tercih edersin?',
    secenekler: [
      'Gerekçesini doğrudan sorarım',
      'Kendi bakışımı netleştiririm',
      'Ortak bir zemin ararım',
      'Benzer örneklerle düşünürüm',
    ],
    hedeflenen_eksenler: ['empati_duzeyi', 'dusunme_tarzi'],
    scenario_pattern: 'Başkasının Bakış Açısına Geçme',
    _source: 'fallback',
  },

  yardim_isteme_esigi: {
    format: 'zorla_secim',
    soru: 'Bir konuda takıldığını hissettiğinde yardım istemeye ne zaman karar verirsin?',
    secenekler: [
      'Erken aşamada danışırım',
      'Önce kendim birkaç yol denerim',
      'Soruyu netleştirip öyle isterim',
      'Duruma göre bekleyip zamanını seçerim',
    ],
    hedeflenen_eksenler: ['iletisim_tarzi', 'oz_algi'],
    scenario_pattern: 'Yardım İsteme Eşiği',
    _source: 'fallback',
  },

  grup_icinde_gorunur_olma: {
    format: 'zorla_secim',
    soru: 'Bir grup çalışmasında fikirlerini paylaşma fırsatı doğduğunda nasıl konumlanırsın?',
    secenekler: [
      'İlk sözü alıp fikrimi paylaşırım',
      'Uygun zamanı kollayıp sonra söylerim',
      'Destekleyici bir katkıyla başlarım',
      'Küçük bir grupla önce paylaşırım',
    ],
    hedeflenen_eksenler: ['iletisim_tarzi', 'risk_alma_egilimi'],
    scenario_pattern: 'Grup İçinde Görünür Olma',
    _source: 'fallback',
  },

  belirsiz_davet_veya_sosyal_cagri: {
    format: 'anlik_tepki',
    soru: 'Tanımadığın birinden ilginç ama belirsiz bir etkinlik daveti aldığında ilk ne yaparsın?',
    secenekler: [
      'Nazikçe detay sorarım',
      'Kısa süreliğine uğramayı denerim',
      'Tanıdık birini bulup birlikte gitmeyi önerim',
    ],
    hedeflenen_eksenler: ['risk_alma_egilimi', 'oz_algi'],
    scenario_pattern: 'Belirsiz Davet veya Sosyal Çağrı',
    _source: 'fallback',
  },

  bilinmeyen_ortamda_konumlama: {
    format: 'zorla_secim',
    soru: 'Tamamen yeni bir ortamda kimseyi tanımıyorken kendine nasıl yer açarsın?',
    secenekler: [
      'Önce biriyle bağlantı kurmaya çalışırım',
      'Çevreyi gözlemleyip haritalarım',
      'Küçük bir katkıyla varlığımı gösteririm',
      'Bir görev veya rol beklerim',
    ],
    hedeflenen_eksenler: ['risk_alma_egilimi', 'iletisim_tarzi'],
    scenario_pattern: 'Bilinmeyen Ortamda Kendini Konumlama',
    _source: 'fallback',
  },
}

/**
 * Verilen scenarioPatternId için fallback soruyu döndürür.
 * Pool1 veya Pool2 için kullanılabilir.
 */
export function getFallbackQuestion(scenarioPatternId, briefId, poolNumber) {
  const bank = poolNumber === 1 ? POOL1_FALLBACKS : POOL2_FALLBACKS
  const fallback = bank[scenarioPatternId] || POOL2_FALLBACKS[scenarioPatternId]

  if (!fallback) return null

  const question = { ...fallback, id: briefId, brief_id: briefId }

  // Pool2 soruları havuz1_baglantisi alanı gerektirir
  if (poolNumber === 2 && !question.havuz1_baglantisi) {
    question.havuz1_baglantisi = ''
  }

  return question
}
