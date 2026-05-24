export const FORMAT_PLAN_POOL2 = [
  'zorla_secim',
  'zorla_secim',
  'zorla_secim',
  'zorla_secim',
  'zorla_secim',
  'zorla_secim',
  'anlik_tepki',
  'anlik_tepki',
  'siralama',
  'siralama',
  'cift_kutuplu_surgu',
]

export const FORMAT_PLAN_POOL1 = [
  'zorla_secim',
  'zorla_secim',
  'zorla_secim',
  'anlik_tepki',
]

export const SCENARIO_PATTERNS = [
  {
    id: 'belirsizlikte_ilk_hamle',
    title: 'Belirsizlikte İlk Hamle',
    description: 'Net bilgi yokken kişinin bekleme, küçük adım atma veya başkasından sinyal alma eğilimini görünür kılar.',
    primaryAxes: ['risk_alma_egilimi', 'dusunme_tarzi'],
    secondaryAxes: ['baski_altindaki_davranis'],
    measurementFocus: 'Belirsizlikte karar başlatma biçimi',
    suitableFormats: ['zorla_secim', 'anlik_tepki', 'siralama'],
    optionIntentPool: ['önce gözlemleyen', 'küçük bir deneme adımı atan', 'başkasından sinyal alan', 'net bilgi bekleyen'],
    avoid: ['risk alır mısın gibi doğrudan soru sorma', 'korku veya zayıflık dili kullanma'],
  },
  {
    id: 'grup_icinde_fikir_ayriligi',
    title: 'Grup İçinde Fikir Ayrılığı',
    description: 'Fikir ayrılığı anında kişinin iletişim ve baskı altında denge kurma tarzını gösterir.',
    primaryAxes: ['iletisim_tarzi', 'baski_altindaki_davranis'],
    secondaryAxes: ['oz_algi'],
    measurementFocus: 'Fikir ayrılığına yaklaşım',
    suitableFormats: ['zorla_secim', 'anlik_tepki'],
    optionIntentPool: ['uzlaştırıcı dil kullanan', 'fikrini netleştiren', 'soru sorarak açan', 'bir adım geri çekilip gözleyen'],
    avoid: ['haklı-haksız kutuplaşması', 'kavga dili'],
  },
  {
    id: 'gozlemci_kalma_mi_katilim_mi',
    title: 'Gözlemci Kalma mı Katılım mı',
    description: 'Sosyal bir sahnede kişinin görünür olma ve etkileşim kurma eşiğini ölçmeye yardımcı olur.',
    primaryAxes: ['iletisim_tarzi', 'risk_alma_egilimi'],
    secondaryAxes: ['oz_algi'],
    measurementFocus: 'Sosyal katılım eşiği',
    suitableFormats: ['zorla_secim', 'anlik_tepki'],
    optionIntentPool: ['uzaktan izleyen', 'küçük temas kuran', 'doğrudan katılan', 'tanıdık bir noktadan giriş yapan'],
    avoid: ['çekingen/atak etiketleme', 'iyi-kötü ayrımı'],
  },
  {
    id: 'beklenmeyen_geri_bildirim',
    title: 'Beklenmeyen Geri Bildirim',
    description: 'Ani geri bildirim anında öz algı ve duyguyu düzenleme biçimini görünür kılar.',
    primaryAxes: ['oz_algi', 'duygusal_durum'],
    secondaryAxes: ['baski_altindaki_davranis'],
    measurementFocus: 'Geri bildirim karşısında ilk düzenleme',
    suitableFormats: ['zorla_secim', 'anlik_tepki'],
    optionIntentPool: ['önce anlamaya çalışan', 'somut örnek isteyen', 'kendi gerekçesini açıklayan', 'kısa süre düşünen'],
    avoid: ['savunmasızlık dili', 'utandıran ton'],
  },
  {
    id: 'plan_bozuldugunda_esneklik',
    title: 'Plan Bozulduğunda Esneklik',
    description: 'Planın bozulduğu anlarda kişinin yeniden düzenleme stratejisini gösterir.',
    primaryAxes: ['baski_altindaki_davranis', 'dusunme_tarzi'],
    secondaryAxes: ['duygusal_durum'],
    measurementFocus: 'Beklenmeyen değişime uyum',
    suitableFormats: ['zorla_secim', 'siralama'],
    optionIntentPool: ['hızlı alternatif bulan', 'öncelik listesi yapan', 'kısa mola verip toparlayan', 'dış destek alan'],
    avoid: ['başarısızlık ima eden dil', 'kriz kelimeleri'],
  },
  {
    id: 'baskasinin_ihtiyacini_fark_etme',
    title: 'Başkasının İhtiyacını Fark Etme',
    description: 'İlişkisel bir durumda empati ve iletişim inisiyatifini görünür kılar.',
    primaryAxes: ['empati_duzeyi', 'iletisim_tarzi'],
    secondaryAxes: ['duygusal_durum'],
    measurementFocus: 'İhtiyaç sinyalini fark etme ve karşılık verme',
    suitableFormats: ['zorla_secim', 'anlik_tepki', 'siralama'],
    optionIntentPool: ['sessiz ipuçlarını izleyen', 'doğrudan soran', 'destek teklif eden', 'alan tanıyan'],
    avoid: ['kahramanlaştırma', 'ihmal suçlaması'],
  },
  {
    id: 'hizli_karar_baskisi',
    title: 'Hızlı Karar Baskısı',
    description: 'Kısa sürede karar verme anında düşünme tarzı ve stres tepkisini görünür kılar.',
    primaryAxes: ['dusunme_tarzi', 'baski_altindaki_davranis'],
    secondaryAxes: ['oz_algi'],
    measurementFocus: 'Kısıtlı zamanda karar yaklaşımı',
    suitableFormats: ['zorla_secim', 'anlik_tepki'],
    optionIntentPool: ['ilk uygun seçeneği alan', 'iki adım kontrol eden', 'riskleri hızlı tarayan', 'kısa danışma yapan'],
    avoid: ['panik dili', 'mükemmel karar baskısı'],
  },
  {
    id: 'sosyal_risk_alma',
    title: 'Sosyal Risk Alma',
    description: 'Sosyal alanda görünür inisiyatif alma ve geri bildirim göze alma eğilimini gösterir.',
    primaryAxes: ['risk_alma_egilimi', 'iletisim_tarzi'],
    secondaryAxes: ['oz_algi'],
    measurementFocus: 'Sosyal risk eşiği',
    suitableFormats: ['zorla_secim', 'anlik_tepki'],
    optionIntentPool: ['ilk adımı atan', 'ortamı koklayıp yaklaşan', 'tanıdık üzerinden giriş yapan', 'bekleyip uygun an kollayan'],
    avoid: ['cesur-korkak ikiliği', 'değer yargısı'],
  },
  {
    id: 'kontrol_kaybi_ani',
    title: 'Kontrol Kaybı Anı',
    description: 'Plan dışı gelişmelerde duygusal denge ve yön bulma biçimini görünür kılar.',
    primaryAxes: ['duygusal_durum', 'baski_altindaki_davranis'],
    secondaryAxes: ['oz_algi'],
    measurementFocus: 'Kontrol azalınca denge kurma',
    suitableFormats: ['zorla_secim', 'anlik_tepki', 'cift_kutuplu_surgu'],
    optionIntentPool: ['küçük kontrol noktaları kuran', 'önceliği sadeleştiren', 'nefes alanı açan', 'yardım koordinasyonu yapan'],
    avoid: ['felaket dili', 'çaresizlik anlatısı'],
  },
  {
    id: 'sessizlikle_bas_etme',
    title: 'Sessizlikle Baş Etme',
    description: 'Sosyal sessizlik anında kişinin iletişim başlatma veya alan tutma tarzını gösterir.',
    primaryAxes: ['iletisim_tarzi', 'oz_algi'],
    secondaryAxes: ['duygusal_durum'],
    measurementFocus: 'Sessizlikte konum alma',
    suitableFormats: ['zorla_secim', 'anlik_tepki'],
    optionIntentPool: ['soruyla açan', 'gözlemleyip bekleyen', 'hafif bir yorumla giriş yapan', 'başkasına alan veren'],
    avoid: ['utanç dili', 'değersizleştirici ifade'],
  },
  {
    id: 'yakin_iliskide_sinir_koyma',
    title: 'Yakın İlişkide Sınır Koyma',
    description: 'Yakın ilişkilerde dengeyi koruyarak sınır ifade etme biçimini görünür kılar.',
    primaryAxes: ['oz_algi', 'iletisim_tarzi'],
    secondaryAxes: ['empati_duzeyi'],
    measurementFocus: 'Sınır ile bağ arasında denge',
    suitableFormats: ['zorla_secim', 'cift_kutuplu_surgu'],
    optionIntentPool: ['duyguyu adlandıran', 'ihtiyacı netleştiren', 'zaman çerçevesi koyan', 'karşı tarafı da duyan'],
    avoid: ['suçlayıcı dil', 'sert kutuplaşma'],
  },
  {
    id: 'basariyi_sahiplenme',
    title: 'Başarıyı Sahiplenme',
    description: 'Başarı anında öz algı ve ilişki dilinin nasıl kurulduğunu gösterir.',
    primaryAxes: ['oz_algi', 'iletisim_tarzi'],
    secondaryAxes: ['duygusal_durum'],
    measurementFocus: 'Başarıyı ifade etme tarzı',
    suitableFormats: ['zorla_secim', 'siralama'],
    optionIntentPool: ['ekip katkısını vurgulayan', 'kendi emeğini görünür kılan', 'öğrenmeyi öne alan', 'sakince paylaşan'],
    avoid: ['övünme-küçülme uçları', 'değer yargısı'],
  },
  {
    id: 'hata_sonrasi_toparlanma',
    title: 'Hata Sonrası Toparlanma',
    description: 'Bir aksaklık sonrası kişinin toparlanma ve öğrenme yaklaşımını görünür kılar.',
    primaryAxes: ['baski_altindaki_davranis', 'oz_algi'],
    secondaryAxes: ['dusunme_tarzi'],
    measurementFocus: 'Aksaklık sonrası yeniden düzenleme',
    suitableFormats: ['zorla_secim', 'siralama'],
    optionIntentPool: ['hızlı düzeltme adımı atan', 'neden analizi yapan', 'güven tazeleyen', 'öğrenim notu çıkaran'],
    avoid: ['hata utancı dili', 'cezalandırıcı ton'],
  },
  {
    id: 'rekabet_ve_karsilastirilma',
    title: 'Rekabet ve Karşılaştırılma',
    description: 'Karşılaştırılma anında öz algı ve duygusal dengeyi nasıl koruduğunu gösterir.',
    primaryAxes: ['oz_algi', 'duygusal_durum'],
    secondaryAxes: ['risk_alma_egilimi'],
    measurementFocus: 'Karşılaştırma karşısında tutum',
    suitableFormats: ['zorla_secim', 'anlik_tepki'],
    optionIntentPool: ['kendi standardını referans alan', 'somut gelişim hedefi koyan', 'gözlemleyip sakin kalan', 'geri bildirim isteyen'],
    avoid: ['yetersizlik dili', 'aşağılama'],
  },
  {
    id: 'yardim_isteme_esigi',
    title: 'Yardım İsteme Eşiği',
    description: 'Destek isteme anında kişinin zamanlama ve iletişim tercihlerini görünür kılar.',
    primaryAxes: ['iletisim_tarzi', 'oz_algi'],
    secondaryAxes: ['baski_altindaki_davranis'],
    measurementFocus: 'Destek isteme zamanlaması',
    suitableFormats: ['zorla_secim', 'anlik_tepki'],
    optionIntentPool: ['erken danışan', 'önce kendi deneyen', 'soruyu netleştirip isteyen', 'duruma göre bekleyen'],
    avoid: ['yardım isteyeni zayıf gösterme', 'utandırıcı ifade'],
  },
  {
    id: 'yardim_etme_esigi',
    title: 'Yardım Etme Eşiği',
    description: 'Başkasına destek verirken sınır ve kaynak dengesini nasıl kurduğunu gösterir.',
    primaryAxes: ['empati_duzeyi', 'baski_altindaki_davranis'],
    secondaryAxes: ['oz_algi'],
    measurementFocus: 'Destek verirken denge',
    suitableFormats: ['zorla_secim', 'siralama'],
    optionIntentPool: ['hemen devreye giren', 'önce ihtiyacı netleştiren', 'kaynağı planlayan', 'yönlendirici destek veren'],
    avoid: ['fedakarlık baskısı', 'suçluluk dili'],
  },
  {
    id: 'duyguyu_gosterme_bicimi',
    title: 'Duyguyu Gösterme Biçimi',
    description: 'Duyguyu ifade ederken açıklık ve düzenleme dengesini görünür kılar.',
    primaryAxes: ['duygusal_durum', 'iletisim_tarzi'],
    secondaryAxes: ['oz_algi'],
    measurementFocus: 'Duygu ifade stili',
    suitableFormats: ['zorla_secim', 'cift_kutuplu_surgu'],
    optionIntentPool: ['duyguyu açık söyleyen', 'zamana yayarak açan', 'davranışla gösteren', 'önce içinden toparlayan'],
    avoid: ['duygusal olmayı olumsuzlama', 'etiketleyici dil'],
  },
  {
    id: 'kararsizlikla_bas_etme',
    title: 'Kararsızlıkla Baş Etme',
    description: 'Seçenekler arasında kalındığında karar netleştirme yöntemini gösterir.',
    primaryAxes: ['dusunme_tarzi', 'oz_algi'],
    secondaryAxes: ['baski_altindaki_davranis'],
    measurementFocus: 'Kararsızlık çözme yöntemi',
    suitableFormats: ['zorla_secim', 'siralama', 'anlik_tepki'],
    optionIntentPool: ['kriter listesi yapan', 'küçük test adımı atan', 'dış görüş alan', 'iç sezgiyi dinleyen'],
    avoid: ['kararsızlık suçlaması', 'aşağılayıcı ton'],
  },
  {
    id: 'yeni_firsata_yaklasim',
    title: 'Yeni Fırsata Yaklaşım',
    description: 'Yeni bir fırsat karşısında risk ve hazırlık dengesini görünür kılar.',
    primaryAxes: ['risk_alma_egilimi', 'dusunme_tarzi'],
    secondaryAxes: ['oz_algi'],
    measurementFocus: 'Fırsata yaklaşım ritmi',
    suitableFormats: ['zorla_secim', 'anlik_tepki'],
    optionIntentPool: ['hemen deneyen', 'küçük hazırlık yapan', 'bilgi toplayan', 'uygun zamanı bekleyen'],
    avoid: ['riski yüceltme', 'temkini küçümseme'],
  },
  {
    id: 'guven_olusturma',
    title: 'Güven Oluşturma',
    description: 'Yeni ilişkilerde güven kurma adımlarını görünür kılar.',
    primaryAxes: ['iletisim_tarzi', 'empati_duzeyi'],
    secondaryAxes: ['oz_algi'],
    measurementFocus: 'Güven inşa etme adımları',
    suitableFormats: ['zorla_secim', 'siralama'],
    optionIntentPool: ['tutarlılık gösteren', 'küçük paylaşımla açan', 'soru sorarak tanıyan', 'önce gözlemleyen'],
    avoid: ['güvensiz damgalama', 'aşırı romantize dil'],
  },
  {
    id: 'catismayi_yumusatma',
    title: 'Çatışmayı Yumuşatma',
    description: 'Gerilim anında çözüm ve ilişki dengesini nasıl kurduğunu gösterir.',
    primaryAxes: ['iletisim_tarzi', 'baski_altindaki_davranis'],
    secondaryAxes: ['empati_duzeyi'],
    measurementFocus: 'Gerilimde iletişim stratejisi',
    suitableFormats: ['zorla_secim', 'anlik_tepki'],
    optionIntentPool: ['ortak noktayı bulan', 'duyguyu isimlendiren', 'net sınır çizen', 'kısa mola öneren'],
    avoid: ['çatışmayı dramatize etme', 'haklı-haksız dili'],
  },
  {
    id: 'deger_gorme_ihtiyaci',
    title: 'Değer Görme İhtiyacı',
    description: 'Takdir ve görünürlük anlarında öz algı ve iletişim tercihlerini ortaya çıkarır.',
    primaryAxes: ['oz_algi', 'duygusal_durum'],
    secondaryAxes: ['iletisim_tarzi'],
    measurementFocus: 'Takdir alma/verme dengesi',
    suitableFormats: ['zorla_secim', 'cift_kutuplu_surgu'],
    optionIntentPool: ['açık geri bildirim isteyen', 'işin etkisini görmeyi önemseyen', 'sakince not alan', 'ekip görünürlüğünü öne çıkaran'],
    avoid: ['onay bağımlılığı dili', 'değersizlik ima'],
  },
  {
    id: 'bilinmeyen_ortamda_konumlama',
    title: 'Bilinmeyen Ortamda Kendini Konumlama',
    description: 'Yeni bir çevrede kişinin rol seçme ve yer açma biçimini görünür kılar.',
    primaryAxes: ['risk_alma_egilimi', 'iletisim_tarzi'],
    secondaryAxes: ['baski_altindaki_davranis'],
    measurementFocus: 'Yeni ortamda rol belirleme',
    suitableFormats: ['zorla_secim', 'anlik_tepki'],
    optionIntentPool: ['önce bağlantı kuran', 'çevreyi haritalayan', 'küçük katkıyla görünen', 'görev bekleyen'],
    avoid: ['yabancılık korkusu dili', 'etiketleme'],
  },
  {
    id: 'icten_gelen_tepkiyi_duzenleme',
    title: 'İçten Gelen Tepkiyi Düzenleme',
    description: 'İlk iç tepkiyi dış davranışa çevirirken kullanılan düzenleme biçimini gösterir.',
    primaryAxes: ['duygusal_durum', 'baski_altindaki_davranis'],
    secondaryAxes: ['oz_algi'],
    measurementFocus: 'İlk tepkiyi yapılandırma',
    suitableFormats: ['zorla_secim', 'cift_kutuplu_surgu', 'anlik_tepki'],
    optionIntentPool: ['hemen ifade eden', 'kısa durup filtreleyen', 'not alıp sonra konuşan', 'soru ile açan'],
    avoid: ['patlama/çöküş dili', 'olumsuz etiket'],
  },
  {
    id: 'baskasinin_bakis_acisina_gecme',
    title: 'Başkasının Bakış Açısına Geçme',
    description: 'Farklı perspektifleri hesaba katma hızını ve iletişim tonunu görünür kılar.',
    primaryAxes: ['empati_duzeyi', 'dusunme_tarzi'],
    secondaryAxes: ['iletisim_tarzi'],
    measurementFocus: 'Perspektif değiştirme kapasitesi',
    suitableFormats: ['zorla_secim', 'siralama'],
    optionIntentPool: ['karşı tarafın gerekçesini soran', 'kendi bakışını netleyen', 'ortak zemin arayan', 'dış örnekle düşünen'],
    avoid: ['hakikat tekeli dili', 'öğreten üslup'],
  },
  {
    id: 'belirsiz_davet_veya_sosyal_cagri',
    title: 'Belirsiz Davet veya Sosyal Çağrı',
    description: 'Belirsiz sosyal çağrılarda yaklaşım ve sınır dengesini görünür kılar.',
    primaryAxes: ['risk_alma_egilimi', 'oz_algi'],
    secondaryAxes: ['iletisim_tarzi'],
    measurementFocus: 'Belirsiz sosyal sinyale yaklaşım',
    suitableFormats: ['zorla_secim', 'anlik_tepki'],
    optionIntentPool: ['nazikçe netlik isteyen', 'kısa deneme yapan', 'tanıdık kanal açan', 'bekleyip sinyal toplayan'],
    avoid: ['reddedilme korkusu dili', 'abartı'],
  },
  {
    id: 'oncelik_catismasi',
    title: 'Öncelik Çatışması',
    description: 'Birden fazla önemli iş çakıştığında önceliklendirme tarzını gösterir.',
    primaryAxes: ['dusunme_tarzi', 'baski_altindaki_davranis'],
    secondaryAxes: ['oz_algi'],
    measurementFocus: 'Önceliklendirme stratejisi',
    suitableFormats: ['zorla_secim', 'siralama'],
    optionIntentPool: ['etkiye göre sıralayan', 'zamana göre bölen', 'hızlı teslim planı yapan', 'destek dağıtan'],
    avoid: ['başarısızlık tehdidi', 'yargılayıcı ton'],
  },
  {
    id: 'kendini_acma_esigi',
    title: 'Kendini Açma Eşiği',
    description: 'Kişisel bir konuyu paylaşırken zamanlama ve güven dengesini görünür kılar.',
    primaryAxes: ['oz_algi', 'iletisim_tarzi'],
    secondaryAxes: ['duygusal_durum'],
    measurementFocus: 'Kişisel paylaşım eşiği',
    suitableFormats: ['zorla_secim', 'cift_kutuplu_surgu'],
    optionIntentPool: ['açık ve kısa paylaşan', 'bağlam oluşturarak açan', 'karşılıklı paylaşımı bekleyen', 'kendine alan tanıyan'],
    avoid: ['ifşa baskısı', 'mahremiyet küçümseme'],
  },
  {
    id: 'grup_icinde_gorunur_olma',
    title: 'Grup İçinde Görünür Olma',
    description: 'Kalabalık içinde görünürlük tercihlerini ve iletişim stratejisini gösterir.',
    primaryAxes: ['iletisim_tarzi', 'risk_alma_egilimi'],
    secondaryAxes: ['oz_algi'],
    measurementFocus: 'Görünürlük eşiği',
    suitableFormats: ['zorla_secim', 'anlik_tepki', 'siralama'],
    optionIntentPool: ['ilk sözü alan', 'zamanı kollayan', 'destekleyici katkı veren', 'küçük grupta açılan'],
    avoid: ['lider-pasif etiketleme', 'değer biçen dil'],
  },
  {
    id: 'sonradan_dusunme_ic_muhasebe',
    title: 'Sonradan Düşünme ve İç Muhasebe',
    description: 'Olay sonrası değerlendirme ve öğrenme ritmini görünür kılar.',
    primaryAxes: ['dusunme_tarzi', 'oz_algi'],
    secondaryAxes: ['duygusal_durum'],
    measurementFocus: 'Olay sonrası iç değerlendirme',
    suitableFormats: ['zorla_secim', 'siralama', 'anlik_tepki'],
    optionIntentPool: ['kısa not çıkaran', 'duygu ve olayı ayıran', 'yeniden çerçeveleyen', 'bir sonraki adımı belirleyen'],
    avoid: ['pişmanlık baskısı', 'aşırı öz eleştiri dili'],
  },
  {
    id: 'karar_oncesi_sinyal_toplama',
    title: 'Karar Öncesi Sinyal Toplama',
    description: 'Karar öncesi hangi sinyalleri topladığını ve hızını gösterir.',
    primaryAxes: ['dusunme_tarzi', 'risk_alma_egilimi'],
    secondaryAxes: ['baski_altindaki_davranis'],
    measurementFocus: 'Karar öncesi bilgi toplama alışkanlığı',
    suitableFormats: ['zorla_secim', 'siralama'],
    optionIntentPool: ['hızlı örnek toplayan', 'tek kritik veriye bakan', 'farklı görüşleri karşılaştıran', 'az veriyle deneyen'],
    avoid: ['aşırı rasyonel yüceltme', 'sezgiyi küçümseme'],
  },
  {
    id: 'duygu_ve_eylem_dengesi',
    title: 'Duygu ve Eylem Dengesi',
    description: 'Duyguyu fark edip eyleme çevirme zamanlamasını görünür kılar.',
    primaryAxes: ['duygusal_durum', 'baski_altindaki_davranis'],
    secondaryAxes: ['risk_alma_egilimi'],
    measurementFocus: 'Duygu-eylem geçiş dengesi',
    suitableFormats: ['zorla_secim', 'cift_kutuplu_surgu', 'anlik_tepki'],
    optionIntentPool: ['hızlı harekete geçen', 'duyguyu adlandırıp ilerleyen', 'kısa bekleyip adım atan', 'dış sinyal alıp başlayan'],
    avoid: ['duygu kontrolsüzlüğü etiketleme', 'sert yargı'],
  },
]

const EMOTION_TAGS = ['mutlu', 'notr', 'uzgun', 'korkmus', 'kizgin', 'igrenmis', 'saskin']

const AXIS_KEYS = [
  'dusunme_tarzi',
  'duygusal_durum',
  'iletisim_tarzi',
  'baski_altindaki_davranis',
  'oz_algi',
  'empati_duzeyi',
  'risk_alma_egilimi',
]

const AXIS_MIN_COUNTS = {
  dusunme_tarzi: 1,
  duygusal_durum: 2,
  iletisim_tarzi: 1,
  baski_altindaki_davranis: 2,
  oz_algi: 2,
  empati_duzeyi: 1,
  risk_alma_egilimi: 2,
}

const ROLE_PATTERN_PREFS = {
  ana_sinyal_derinlestirme: [
    'belirsizlikte_ilk_hamle',
    'karar_oncesi_sinyal_toplama',
    'yeni_firsata_yaklasim',
  ],
  karsi_eksen_testi: [
    'kararsizlikla_bas_etme',
    'oncelik_catismasi',
    'gozlemci_kalma_mi_katilim_mi',
  ],
  baski_altinda_davranis: [
    'hizli_karar_baskisi',
    'kontrol_kaybi_ani',
    'plan_bozuldugunda_esneklik',
  ],
  sosyal_temas: [
    'grup_icinde_fikir_ayriligi',
    'catismayi_yumusatma',
    'grup_icinde_gorunur_olma',
  ],
  oz_algi_ve_geri_bildirim: [
    'beklenmeyen_geri_bildirim',
    'rekabet_ve_karsilastirilma',
    'deger_gorme_ihtiyaci',
  ],
  karar_sonrasi_tutarlilik: [
    'sonradan_dusunme_ic_muhasebe',
    'hata_sonrasi_toparlanma',
    'kararsizlikla_bas_etme',
  ],
  ilk_refleks: [
    'kontrol_kaybi_ani',
    'belirsiz_davet_veya_sosyal_cagri',
  ],
  ikinci_refleks_karsilastirma: [
    'icten_gelen_tepkiyi_duzenleme',
    'sessizlikle_bas_etme',
    'baskasinin_ihtiyacini_fark_etme',
  ],
  oncelik_hiyerarsisi: [
    'oncelik_catismasi',
    'karar_oncesi_sinyal_toplama',
    'hata_sonrasi_toparlanma',
  ],
  sosyal_duygusal_oncelik: [
    'baskasinin_ihtiyacini_fark_etme',
    'yardim_etme_esigi',
    'baskasinin_bakis_acisina_gecme',
  ],
  iki_kutuplu_ic_egilim: [
    'duygu_ve_eylem_dengesi',
    'duyguyu_gosterme_bicimi',
    'kendini_acma_esigi',
    'yakin_iliskide_sinir_koyma',
  ],
}

const ROLE_AXIS_PREFS = {
  ana_sinyal_derinlestirme: ['dusunme_tarzi', 'risk_alma_egilimi'],
  karsi_eksen_testi: ['dusunme_tarzi', 'oz_algi'],
  baski_altinda_davranis: ['baski_altindaki_davranis', 'duygusal_durum'],
  sosyal_temas: ['iletisim_tarzi', 'empati_duzeyi'],
  oz_algi_ve_geri_bildirim: ['oz_algi', 'duygusal_durum'],
  karar_sonrasi_tutarlilik: ['oz_algi', 'baski_altindaki_davranis'],
  ilk_refleks: ['duygusal_durum', 'baski_altindaki_davranis'],
  ikinci_refleks_karsilastirma: ['duygusal_durum', 'risk_alma_egilimi'],
  oncelik_hiyerarsisi: ['dusunme_tarzi', 'baski_altindaki_davranis'],
  sosyal_duygusal_oncelik: ['empati_duzeyi', 'iletisim_tarzi'],
  iki_kutuplu_ic_egilim: ['risk_alma_egilimi', 'oz_algi'],
}

function normalizeText(value) {
  if (typeof value !== 'string') return ''
  return value.normalize('NFC').toLowerCase().replace(/\s+/g, ' ').trim()
}

function bucketAverageReaction(times) {
  if (!times.length) return 'belirsiz'
  const avg = times.reduce((sum, t) => sum + t, 0) / times.length
  if (avg < 1000) return 'hızlı'
  if (avg <= 3000) return 'dengeli'
  return 'düşünerek'
}

function getAnswerChangeLevel(ratio) {
  if (ratio >= 0.35) return 'yüksek'
  if (ratio >= 0.18) return 'orta'
  return 'düşük'
}

function getDominantSignalTone(emotionCounts, changeLevel) {
  const totalEmotion = Object.values(emotionCounts).reduce((sum, val) => sum + val, 0)
  if (!totalEmotion) return 'belirsiz'

  const positive = (emotionCounts.mutlu || 0) + (emotionCounts.notr || 0)
  const negative = totalEmotion - positive

  if (positive > negative && changeLevel === 'düşük') return 'sakin'
  if (negative > positive && changeLevel !== 'düşük') return 'hareketli'
  return 'karışık'
}

function makeBehaviorTags(text) {
  const tags = new Set()
  const source = normalizeText(text)

  if (/beklerim|izlerim|gözlem/.test(source)) tags.add('gözlemci')
  if (/konuş|sohbet|sorarım|paylaşırım/.test(source)) tags.add('iletişimci')
  if (/temkin|beklerim|sonra/.test(source)) tags.add('temkinli')
  if (/hemen|başlatırım|denerim|katılırım/.test(source)) tags.add('aktif')
  if (/dinlerim|anlamaya|destek|ihtiyaç|arkadaş/.test(source)) tags.add('destekleyici')
  if (/analiz|kriter|değerlendir|okurum/.test(source)) tags.add('analitik')

  return [...tags]
}

function getPatternAxes(pattern) {
  const merged = [...(pattern.primaryAxes || []), ...(pattern.secondaryAxes || [])]
  return Array.from(new Set(merged)).filter(Boolean)
}

function toAxisPair(pattern, preferredAxes = []) {
  const all = getPatternAxes(pattern)
  const selected = []

  for (const axis of preferredAxes) {
    if (all.includes(axis) && !selected.includes(axis)) selected.push(axis)
    if (selected.length === 2) return selected
  }

  for (const axis of all) {
    if (!selected.includes(axis)) selected.push(axis)
    if (selected.length === 2) break
  }

  for (const axis of preferredAxes) {
    if (!selected.includes(axis) && AXIS_KEYS.includes(axis)) selected.push(axis)
    if (selected.length === 2) break
  }

  while (selected.length < 2) {
    selected.push(selected.length === 0 ? 'dusunme_tarzi' : 'oz_algi')
  }

  return selected.slice(0, 2)
}

function createPersonalizationHint(signalSummary, pattern, userInfo = {}, routeRole = '') {
  const cinsiyet = userInfo?.cinsiyet || 'belirsiz'
  const yasAraligi = userInfo?.yasAraligi || 'belirsiz'
  return (
    `Havuz 1 sinyal özeti: tepki ${signalSummary.averageReaction}, cevap değiştirme ${signalSummary.answerChangeLevel}, ` +
    `yüz-cevap uyumu ${signalSummary.faceAnswerConsistency}, duygu tonu ${signalSummary.dominantSignalTone}. ` +
    `Bu soruda "${pattern.measurementFocus}" temasını ${routeRole || 'derinleşme'} rolüne uyumlu, doğal ve yargılamayan bir dille işle. ` +
    `Kullanıcı profili: ${yasAraligi}, ${cinsiyet}.`
  )
}

function createContinuityHint(slot, hypothesis, pattern) {
  return `Bu soru, deneyim rotasında ${slot.purpose.toLowerCase()} amacıyla konumlanır. ` +
    `Önceki sorularla doğal bir akış kur; açık geri referans verme. ` +
    `Hipotez odağı: ${hypothesis.dominantMode}/${hypothesis.tension}. ` +
    `Sahne teması: ${pattern.title}.`
}

function patternScore(pattern, signalSummary = {}) {
  let score = 0
  const behaviorTags = signalSummary.behaviorTags || []
  const axes = new Set(getPatternAxes(pattern))

  if (signalSummary.averageReaction === 'hızlı' && axes.has('baski_altindaki_davranis')) score += 2
  if (signalSummary.averageReaction === 'düşünerek' && axes.has('dusunme_tarzi')) score += 2
  if (signalSummary.answerChangeLevel === 'yüksek' && axes.has('oz_algi')) score += 2
  if (signalSummary.faceAnswerConsistency === 'yer yer farklı' && axes.has('duygusal_durum')) score += 2
  if (signalSummary.dominantSignalTone === 'hareketli' && axes.has('duygusal_durum')) score += 2
  if (signalSummary.dominantSignalTone === 'sakin' && axes.has('dusunme_tarzi')) score += 1

  if (behaviorTags.includes('iletişimci') && axes.has('iletisim_tarzi')) score += 1
  if (behaviorTags.includes('temkinli') && axes.has('risk_alma_egilimi')) score += 1
  if (behaviorTags.includes('aktif') && axes.has('baski_altindaki_davranis')) score += 1
  if (behaviorTags.includes('destekleyici') && axes.has('empati_duzeyi')) score += 1
  if (behaviorTags.includes('analitik') && axes.has('dusunme_tarzi')) score += 1

  return score
}

function buildBriefFromPattern({
  id,
  slot = null,
  format,
  routeRole = null,
  pattern,
  targetAxes,
  signalSummary,
  userInfo,
  continuityHint = '',
}) {
  const optionIntents = createOptionIntentsForPattern(pattern, format)
  return {
    id,
    slot,
    format,
    routeRole,
    scenarioPatternId: pattern.id,
    scenarioPatternTitle: pattern.title,
    targetAxes,
    measurementGoal: `${pattern.measurementFocus}.`,
    optionIntents,
    personalizationHint: createPersonalizationHint(signalSummary, pattern, userInfo, routeRole || ''),
    continuityHint,
    writingConstraints: {
      maxQuestionSentences: 2,
      maxOptionWords: 10,
      tone: 'gündelik, doğal, yargılamayan',
      avoid: ['klinik dil', 'doğrudan eksen sorma', 'iyi/kötü insan ayrımı'],
    },
  }
}

function computeCoverageNeeds(axisUsage = {}) {
  const needs = {}
  for (const axis of AXIS_KEYS) {
    needs[axis] = Math.max(0, (AXIS_MIN_COUNTS[axis] || 1) - (axisUsage[axis] || 0))
  }
  return needs
}

function pickFirstAvailablePattern(candidates) {
  const sorted = [...candidates].sort((a, b) => a.title.localeCompare(b.title, 'tr'))
  return sorted[0] || null
}

export function summarizeSignalsForBriefs(havuz1Data) {
  const list = Array.isArray(havuz1Data) ? havuz1Data : []

  const reactionTimes = []
  let answerChanges = 0
  let uyumsuzCount = 0
  const emotionCounts = EMOTION_TAGS.reduce((acc, key) => ({ ...acc, [key]: 0 }), {})
  const textParts = []

  for (const item of list) {
    const signal = item?.sinyalVerisi || {}
    const reaction = signal.tepki_suresi
    if (typeof reaction === 'number' && reaction > 0) reactionTimes.push(reaction)
    if (signal.cevap_degistirme === true) answerChanges += 1
    if (signal.yuz_cevap_uyumu === 'uyumsuz') uyumsuzCount += 1

    const emotion = normalizeText(signal.yuz_ifadesi)
    if (emotion && emotionCounts[emotion] !== undefined) {
      emotionCounts[emotion] += 1
    }

    const answerText = item?.secilenCevap
    if (Array.isArray(answerText)) {
      textParts.push(answerText.join(' '))
    } else if (typeof answerText === 'string') {
      textParts.push(answerText)
    }
  }

  const total = list.length || 1
  const changeRatio = answerChanges / total
  const uyumRatio = uyumsuzCount / total
  const dominantEmotion =
    Object.entries(emotionCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'belirsiz'

  return {
    averageReaction: bucketAverageReaction(reactionTimes),
    answerChangeLevel: getAnswerChangeLevel(changeRatio),
    faceAnswerConsistency:
      list.length === 0
        ? 'belirsiz'
        : uyumRatio <= 0.1
          ? 'genelde uyumlu'
          : 'yer yer farklı',
    dominantSignalTone: getDominantSignalTone(emotionCounts, getAnswerChangeLevel(changeRatio)),
    dominantEmotion,
    behaviorTags: makeBehaviorTags(textParts.join(' ')),
    metrics: {
      totalAnswers: list.length,
      answerChangeRatio: changeRatio,
      uyumsuzCount,
    },
  }
}

export function inferPrimaryHypothesis(signalSummary = {}) {
  const tags = signalSummary.behaviorTags || []
  const avgReaction = signalSummary.averageReaction || 'belirsiz'
  const changeLevel = signalSummary.answerChangeLevel || 'belirsiz'
  const consistency = signalSummary.faceAnswerConsistency || 'belirsiz'
  const tone = signalSummary.dominantSignalTone || 'belirsiz'

  let dominantMode = 'belirsiz'
  if (tags.includes('analitik')) dominantMode = 'analitik'
  else if (tags.includes('aktif')) dominantMode = 'aktif'
  else if (tags.includes('iletişimci')) dominantMode = 'iletişimci'
  else if (tags.includes('destekleyici')) dominantMode = 'destekleyici'
  else if (tags.includes('temkinli')) dominantMode = 'temkinli'
  else if (tags.includes('gözlemci')) dominantMode = 'gözlemci'

  let tension = 'belirsiz'
  if (avgReaction === 'hızlı' && tags.includes('temkinli')) tension = 'hızlı_ama_temkinli'
  else if (tone === 'sakin' && changeLevel === 'yüksek') tension = 'sakin_ama_değişken'
  else if (tags.includes('iletişimci') && tags.includes('gözlemci')) tension = 'iletişimci_ama_gözlemci'
  else if (avgReaction === 'düşünerek') tension = 'düşünerek_ilerleyen'

  const priorityAxes = []
  if (dominantMode === 'analitik') priorityAxes.push('dusunme_tarzi')
  if (dominantMode === 'aktif') priorityAxes.push('baski_altindaki_davranis')
  if (dominantMode === 'iletişimci') priorityAxes.push('iletisim_tarzi')
  if (dominantMode === 'destekleyici') priorityAxes.push('empati_duzeyi')
  if (dominantMode === 'temkinli') priorityAxes.push('risk_alma_egilimi')
  if (dominantMode === 'gözlemci') priorityAxes.push('oz_algi')
  if (consistency === 'yer yer farklı') priorityAxes.push('duygusal_durum')

  for (const axis of ['iletisim_tarzi', 'oz_algi', 'baski_altindaki_davranis']) {
    if (!priorityAxes.includes(axis)) priorityAxes.push(axis)
  }

  const needsProbeAxes = ['duygusal_durum', 'risk_alma_egilimi'].filter((axis) => !priorityAxes.includes(axis))
  if (needsProbeAxes.length === 0) needsProbeAxes.push('duygusal_durum')

  return {
    dominantMode,
    tension,
    priorityAxes: priorityAxes.slice(0, 3),
    needsProbeAxes: needsProbeAxes.slice(0, 2),
  }
}

export function createPool2RouteSlots() {
  return [
    {
      slot: 1,
      id: 5,
      format: 'zorla_secim',
      role: 'ana_sinyal_derinlestirme',
      purpose: 'Havuz 1’de en belirgin görünen davranış eğilimini daha somut bir sahnede test eder.',
    },
    {
      slot: 2,
      id: 6,
      format: 'zorla_secim',
      role: 'karsi_eksen_testi',
      purpose: 'Güçlü görünen eğilimin ters bağlamda nasıl çalıştığını ölçer.',
    },
    {
      slot: 3,
      id: 7,
      format: 'zorla_secim',
      role: 'baski_altinda_davranis',
      purpose: 'Zaman baskısı, belirsizlik veya kontrol kaybı altında davranışı ölçer.',
    },
    {
      slot: 4,
      id: 8,
      format: 'zorla_secim',
      role: 'sosyal_temas',
      purpose: 'İletişim, empati veya yakın ilişkide pozisyon alma biçimini ölçer.',
    },
    {
      slot: 5,
      id: 9,
      format: 'zorla_secim',
      role: 'oz_algi_ve_geri_bildirim',
      purpose: 'Kişinin kendini değerlendirme ve geri bildirim alma biçimini ölçer.',
    },
    {
      slot: 6,
      id: 10,
      format: 'zorla_secim',
      role: 'karar_sonrasi_tutarlilik',
      purpose: 'Karar verdikten sonra tutumunu sürdürme veya yeniden tartma eğilimini ölçer.',
    },
    {
      slot: 7,
      id: 11,
      format: 'anlik_tepki',
      role: 'ilk_refleks',
      purpose: 'Kullanıcının ilk sezgisel yaklaşımını ölçer.',
    },
    {
      slot: 8,
      id: 12,
      format: 'anlik_tepki',
      role: 'ikinci_refleks_karsilastirma',
      purpose: 'İlk refleksin başka bağlamda tekrar edip etmediğini ölçer.',
    },
    {
      slot: 9,
      id: 13,
      format: 'siralama',
      role: 'oncelik_hiyerarsisi',
      purpose: 'Kullanıcının karar anındaki öncelik sırasını ölçer.',
    },
    {
      slot: 10,
      id: 14,
      format: 'siralama',
      role: 'sosyal_duygusal_oncelik',
      purpose: 'Sosyal ve duygusal bağlamda neyi öne aldığını ölçer.',
    },
    {
      slot: 11,
      id: 15,
      format: 'cift_kutuplu_surgu',
      role: 'iki_kutuplu_ic_egilim',
      purpose: 'Kullanıcının iki davranış eğilimi arasındaki iç konumunu ölçer.',
    },
  ]
}

export function getScenarioPatternById(id) {
  return SCENARIO_PATTERNS.find((pattern) => pattern.id === id) || null
}

export function createOptionIntentsForPattern(pattern, format) {
  const basePool = Array.isArray(pattern?.optionIntentPool) ? pattern.optionIntentPool : []

  const defaults = {
    zorla_secim: ['önce gözlemleyen', 'net bir adım atan', 'iletişimi açan', 'zamanlama kuran'],
    anlik_tepki: ['ilk sinyali yakalayan', 'bağlamı hızlı kuran', 'sakin giriş yapan'],
    siralama: ['önce etkiyi değerlendiririm', 'önce netlik ararım', 'önce ilişkiyi gözetirim', 'önce riski tartarım'],
    cift_kutuplu_surgu: ['daha temkinli yaklaşım', 'daha cesur yaklaşım'],
  }

  const needed = format === 'anlik_tepki' ? 3 : format === 'cift_kutuplu_surgu' ? 2 : 4
  const selected = []

  for (const item of basePool) {
    if (selected.length >= needed) break
    if (typeof item === 'string' && item.trim() && !selected.includes(item)) {
      selected.push(item.trim())
    }
  }

  for (const item of defaults[format] || []) {
    if (selected.length >= needed) break
    if (!selected.includes(item)) selected.push(item)
  }

  if (selected.length < needed) {
    throw new Error(`[QuestionBlueprints] Yetersiz optionIntent üretildi (${pattern?.id || 'pattern'})`)
  }

  return selected.slice(0, needed)
}

export function pickScenarioPatterns({ signalSummary, count }) {
  const ranked = SCENARIO_PATTERNS
    .map((pattern) => ({
      ...pattern,
      __score: patternScore(pattern, signalSummary || {}),
    }))
    .sort((a, b) => b.__score - a.__score || a.title.localeCompare(b.title, 'tr'))

  return ranked.slice(0, Math.max(count, 1))
}

export function choosePatternForRouteSlot({
  slot,
  signalSummary,
  usedPatternIds,
  usedAxisPairs,
  hypothesis = null,
  axisUsage = {},
}) {
  const preferredIds = ROLE_PATTERN_PREFS[slot.role] || []
  const preferredAxes = [
    ...(ROLE_AXIS_PREFS[slot.role] || []),
    ...(hypothesis?.priorityAxes || []),
    ...(hypothesis?.needsProbeAxes || []),
  ]
  const coverageNeeds = computeCoverageNeeds(axisUsage)

  const candidates = SCENARIO_PATTERNS.filter(
    (pattern) =>
      !usedPatternIds.has(pattern.id) &&
      Array.isArray(pattern.suitableFormats) &&
      pattern.suitableFormats.includes(slot.format),
  )

  const evaluate = (pattern) => {
    const baseScore = patternScore(pattern, signalSummary || {})
    const roleScore = preferredIds.includes(pattern.id) ? 6 : 0
    const axes = toAxisPair(pattern, preferredAxes)
    const pairKey = [...axes].sort().join('|')
    const axisNeedScore = axes.reduce((sum, axis) => sum + (coverageNeeds[axis] > 0 ? 3 : 0), 0)
    const duplicatePenalty = usedAxisPairs.has(pairKey) ? -2 : 0
    const preferenceScore = axes.reduce((sum, axis) => sum + (preferredAxes.includes(axis) ? 1 : 0), 0)
    const reservePenalty =
      slot.role !== 'iki_kutuplu_ic_egilim' && pattern.id === 'duygu_ve_eylem_dengesi' ? -5 : 0

    return {
      pattern,
      axes,
      pairKey,
      score: baseScore + roleScore + axisNeedScore + duplicatePenalty + preferenceScore + reservePenalty,
      roleScore,
      axisNeedScore,
    }
  }

  const scored = candidates
    .map(evaluate)
    .sort((a, b) => {
      if (b.roleScore !== a.roleScore) return b.roleScore - a.roleScore
      if (b.axisNeedScore !== a.axisNeedScore) return b.axisNeedScore - a.axisNeedScore
      if (b.score !== a.score) return b.score - a.score
      return a.pattern.title.localeCompare(b.pattern.title, 'tr')
    })

  if (scored.length > 0) return scored[0]

  const fallback = pickFirstAvailablePattern(
    SCENARIO_PATTERNS.filter((pattern) => !usedPatternIds.has(pattern.id) && pattern.suitableFormats.includes(slot.format)),
  )
  if (!fallback) {
    throw new Error(`[QuestionBlueprints] Slot ${slot.slot} için uygun pattern bulunamadı`)
  }

  return {
    pattern: fallback,
    axes: toAxisPair(fallback, preferredAxes),
    pairKey: toAxisPair(fallback, preferredAxes).sort().join('|'),
    score: 0,
    roleScore: 0,
    axisNeedScore: 0,
  }
}

export function buildAdaptivePool2Route(signalSummary = {}) {
  const hypothesis = inferPrimaryHypothesis(signalSummary)
  const slots = createPool2RouteSlots()

  const usedPatternIds = new Set()
  const usedAxisPairs = new Set()
  const axisUsage = {}
  const route = []

  for (const slot of slots) {
    const chosen = choosePatternForRouteSlot({
      slot,
      signalSummary,
      hypothesis,
      usedPatternIds,
      usedAxisPairs,
      axisUsage,
    })

    usedPatternIds.add(chosen.pattern.id)
    usedAxisPairs.add(chosen.pairKey)
    for (const axis of chosen.axes) {
      axisUsage[axis] = (axisUsage[axis] || 0) + 1
    }

    route.push({
      ...slot,
      pattern: chosen.pattern,
      targetAxes: chosen.axes,
    })
  }

  return {
    hypothesis,
    slots: route,
    axisUsage,
  }
}

export function buildPool1QuestionBriefs({ userInfo }) {
  const selectedPatternIds = [
    'belirsizlikte_ilk_hamle',
    'gozlemci_kalma_mi_katilim_mi',
    'beklenmeyen_geri_bildirim',
    'hizli_karar_baskisi',
  ]

  const signalSummary = {
    averageReaction: 'belirsiz',
    answerChangeLevel: 'belirsiz',
    faceAnswerConsistency: 'belirsiz',
    dominantSignalTone: 'belirsiz',
    behaviorTags: [],
  }

  return selectedPatternIds.map((patternId, index) => {
    const pattern = getScenarioPatternById(patternId) || SCENARIO_PATTERNS[0]
    return buildBriefFromPattern({
      id: index + 1,
      format: FORMAT_PLAN_POOL1[index],
      pattern,
      targetAxes: toAxisPair(pattern),
      signalSummary,
      userInfo,
      continuityHint: 'Bu soru ilk keşif bölümünde geniş sinyal toplamaya hizmet eder.',
    })
  })
}

export function buildPool2QuestionBriefs({ havuz1Data, userInfo }) {
  const signalSummary = summarizeSignalsForBriefs(havuz1Data)
  const adaptiveRoute = buildAdaptivePool2Route(signalSummary)

  return adaptiveRoute.slots.map((slot) =>
    buildBriefFromPattern({
      id: slot.id,
      slot: slot.slot,
      format: slot.format,
      routeRole: slot.role,
      pattern: slot.pattern,
      targetAxes: slot.targetAxes,
      signalSummary,
      userInfo,
      continuityHint: createContinuityHint(slot, adaptiveRoute.hypothesis, slot.pattern),
    }),
  )
}
