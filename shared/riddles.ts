import { RIDDLES_10_EXTRA } from './riddles_extra.ts';
import { RIDDLES_10_FILL } from './riddles_fill.ts';

export interface Riddle {
  id: string;
  age: 7 | 10;
  mode?: 'choice' | 'fill';
  prompt: string;
  emoji: string;
  hint: string;
  choices?: string[];
  answer?: number;
  acceptedAnswers?: string[];
  displayAnswer?: string;
  explanation: string;
}

export const RIDDLES: Riddle[] = [
  // ================= 7 YAŞ (Zorlayıcı ama eğlenceli) =================
  {
    id: 'r7_01',
    age: 7,
    emoji: '🕒',
    prompt: 'Ellerim var ama alkışlayamam, yüzüm var ama gülümseyemem. Hep ileri giderim ama hiç yürümem. Ben neyim?',
    hint: 'Duvara asılır ve sana zamanı söyler.',
    choices: ['Ayna', 'Saat', 'Bebek', 'Tablo'],
    answer: 1,
    explanation: 'Saatin kadranına "yüz", akrep ve yelkovanına da "kol/el" denir!',
  },
  {
    id: 'r7_02',
    age: 7,
    emoji: '🧽',
    prompt: 'İçimde bir sürü delik var ama yine de suyu çok iyi tutarım. Ben neyim?',
    hint: 'Banyoda ve mutfakta temizlik yaparken kullanırız.',
    choices: ['Kova', 'Sünger', 'Süzgeç', 'Şişe'],
    answer: 1,
    explanation: 'Sünger delikli olsa da suyu içine çeker ve tutar.',
  },
  {
    id: 'r7_03',
    age: 7,
    emoji: '🔥',
    prompt: 'Ben bir canavar değilim ama ne yersem yiyeyim büyürüm; su içersem hemen ölürüm. Ben neyim?',
    hint: 'Çok sıcaktır ve itfaiye onu söndürür.',
    choices: ['Güneş', 'Rüzgar', 'Ateş', 'Bulut'],
    answer: 2,
    explanation: 'Ateş odunla büyür ama su dökülünce söner.',
  },
  {
    id: 'r7_04',
    age: 7,
    emoji: '🪙',
    prompt: 'Başım var, kuyruğum var ama gövdem hiç yok. Cebinde ses çıkarırım. Ben neyim?',
    hint: 'Marketten bir şey alırken veririz.',
    choices: ['Anahtar', 'Düğme', 'Madeni para', 'Taş'],
    answer: 2,
    explanation: 'Madeni paranın yazı ve tura (baş ve kuyruk) yüzü vardır ama gövdesi yoktur.',
  },
  {
    id: 'r7_05',
    age: 7,
    emoji: '🔑',
    prompt: 'Bir sürü dişim var ama tek bir lokma bile ısıramam. Saçlarını benimle düzeltirsin. Ben neyim?',
    hint: 'Sabah kalkınca aynanın önünde kullanırsın.',
    choices: ['Tarak', 'Çatal', 'Fermuar', 'Testere'],
    answer: 0,
    explanation: 'Tarağın dişleri vardır ama yemek yemez, saç tarar.',
  },
  {
    id: 'r7_06',
    age: 7,
    emoji: '☁️',
    prompt: 'Ayağım yok ama koşarım, ağzım yok ama ağlarım, gözüm yok ama bütün şehri ıslatırım. Ben neyim?',
    hint: 'Gri olduğumda şemsiyeni almalısın.',
    choices: ['Sis', 'Bulut', 'Deniz', 'Rüzgar'],
    answer: 1,
    explanation: 'Bulutlar gökyüzünde koşar ve yağmur olarak "ağlar".',
  },
  {
    id: 'r7_07',
    age: 7,
    emoji: '👣',
    prompt: 'Ne kadar çok adım atarsan, ben de arkanda o kadar çoğalırım. Ben neyim?',
    hint: 'Karda veya kumda yürürken yere bak.',
    choices: ['Gölge', 'Ayak izi', 'Yol', 'Çorap'],
    answer: 1,
    explanation: 'Her adımda arkanda yeni bir ayak izi bırakırsın.',
  },
  {
    id: 'r7_08',
    age: 7,
    emoji: '🌙',
    prompt: 'Gündüz saklanırım, gece parlarım. Hiç elektrik kullanmam ama gökyüzünü aydınlatırım. Ben neyim?',
    hint: 'Güneş batınca ortaya çıkarım.',
    choices: ['Lamba', 'Yıldız', 'Uçurtma', 'Uçak'],
    answer: 1,
    explanation: 'Yıldızlar gündüz güneş ışığı yüzünden görünmez, gece parlar.',
  },
  {
    id: 'r7_09',
    age: 7,
    emoji: '🕯️',
    prompt: 'Gençken uzunum, yaşlandıkça kısalırım. Karanlıkta sana ışık veririm. Ben neyim?',
    hint: 'Doğum günü pastasının üstünde dururum.',
    choices: ['Kalem', 'Mum', 'Kibrit', 'Çubuk'],
    answer: 1,
    explanation: 'Mum yandıkça eriyerek kısalır.',
  },
  {
    id: 'r7_10',
    age: 7,
    emoji: '🪞',
    prompt: 'Bana bakarsan sana bakarken görürsün, el sallarsan ben de el sallarım. Ama hiç konuşamam. Ben neyim?',
    hint: 'Banyoda ve dolap kapağında asılıyım.',
    choices: ['Fotoğraf', 'Ayna', 'Pencere', 'Telefon'],
    answer: 1,
    explanation: 'Ayna senin bütün hareketlerini anında yansıtır.',
  },
  {
    id: 'r7_11',
    age: 7,
    emoji: '🍌',
    prompt: 'Sarı bir paltom var, beni yemek için önce paltomu çıkarman gerekir. Maymunlar bana bayılır. Ben neyim?',
    hint: 'Uzun ve yumuşak bir meyveyim.',
    choices: ['Limon', 'Muz', 'Ananas', 'Armut'],
    answer: 1,
    explanation: 'Muzun sarı kabuğunu soyup yeriz.',
  },
  {
    id: 'r7_12',
    age: 7,
    emoji: '🧊',
    prompt: 'Çok hızlı kaçarsam kimse yakalayamaz, güneşte biraz beklersem suya dönerim. Ben neyim?',
    hint: 'İçecekleri soğutmak için bardağa koyarsın.',
    choices: ['Cam', 'Buz', 'Tuz', 'Şeker'],
    answer: 1,
    explanation: 'Buz sıcakta eriyip suya dönüşür.',
  },
  {
    id: 'r7_13',
    age: 7,
    emoji: '📖',
    prompt: 'Bir sürü yaprağım var ama ağaç değilim, sana hikayeler anlatırım ama ağzım yok. Ben neyim?',
    hint: 'Çantanda taşır, uyumadan önce okursun.',
    choices: ['Defter', 'Kitap', 'Gazete', 'Takvim'],
    answer: 1,
    explanation: 'Kitabın sayfaları vardır ve bize hikayeler anlatır.',
  },
  {
    id: 'r7_14',
    age: 7,
    emoji: '🎈',
    prompt: 'İçim ne kadar çok nefesle dolarsa o kadar hafiflerim. Ama bir iğneye dokunursam hemen kaçarım! Ben neyim?',
    hint: 'Doğum günlerinde her yeri süslerim.',
    choices: ['Top', 'Balon', 'Yastık', 'Sünger'],
    answer: 1,
    explanation: 'Balon havayla şişer ve iğne batınca patlar.',
  },
  {
    id: 'r7_15',
    age: 7,
    emoji: '🛏️',
    prompt: 'Bir başım var ama beynim yok, ayaklarım var ama yürüyemem. Her gece seni uyuturum. Ben neyim?',
    hint: 'Yastığını ve yorganını üzerime koyarsın.',
    choices: ['Sandalye', 'Yatak', 'Masa', 'Dolap'],
    answer: 1,
    explanation: 'Yatağın başlığı ve ayakları vardır ama hiç yürümez.',
  },

  // ================= 10 YAŞ (Zor • Mantık & Kelime Oyunu) =================
  {
    id: 'r10_01',
    age: 10,
    emoji: '🤫',
    prompt: 'Adımı söylersen beni bozarsın, kırarsın. Ben neyim?',
    hint: 'Sınıfta öğretmen herkesin bunu korumasını ister.',
    choices: ['Sır', 'Sessizlik', 'Cam', 'Söz'],
    answer: 1,
    explanation: 'Sessizliğin adını söylediğin anda ses çıkardığın için sessizlik bozulur!',
  },
  {
    id: 'r10_02',
    age: 10,
    emoji: '🗺️',
    prompt: 'Şehirlerim var ama evlerim yok, dağlarım var ama ağaçlarım yok, denizlerim var ama balıklarım yok. Ben neyim?',
    hint: 'Sosyal bilgiler dersinde yer bulmak için kullanırsın.',
    choices: ['Fotoğraf', 'Harita', 'Rüya', 'Tablo'],
    answer: 1,
    explanation: 'Harita şehirleri, dağları ve denizleri gösterir ama içlerinde canlı yoktur.',
  },
  {
    id: 'r10_03',
    age: 10,
    emoji: '📅',
    prompt: 'Bir yılda kaç ayın 28 günü vardır?',
    hint: 'Dikkat! "Sadece 28 gün" diye sormuyor!',
    choices: ['1', '4', '6', '12'],
    answer: 3,
    explanation: 'Bütün 12 ayda da en az 28 gün vardır! (Şubat hariç diğerlerinin 30 veya 31 günü vardır.)',
  },
  {
    id: 'r10_04',
    age: 10,
    emoji: '🏃',
    prompt: 'Bir yarışta ikinciyi geçersen kaçıncı olursun?',
    hint: 'Dikkatli düşün: birincinin yerini mi alıyorsun, ikincinin mi?',
    choices: ['1.', '2.', '3.', '4.'],
    answer: 1,
    explanation: 'İkinciyi geçtiğinde onun yerini alırsın, yani 2. olursun!',
  },
  {
    id: 'r10_05',
    age: 10,
    emoji: '🕳️',
    prompt: 'Benden ne kadar çok alırsan, ben o kadar büyürüm. Ben neyim?',
    hint: 'Bahçede kürekle kazarak oluşturursun.',
    choices: ['Pasta', 'Çukur', 'Balon', 'Kumbara'],
    answer: 1,
    explanation: 'Bir çukurdan ne kadar çok toprak alırsan çukur o kadar büyür.',
  },
  {
    id: 'r10_06',
    age: 10,
    emoji: '⚖️',
    prompt: 'Hangisi daha ağırdır: 1 kilogram demir mi, yoksa 1 kilogram pamuk mu?',
    hint: 'İkisinin de ağırlığı aynı cümlede yazıyor!',
    choices: ['Demir', 'Pamuk', 'İkisi de eşit', 'Hava durumuna bağlı'],
    answer: 2,
    explanation: 'İkisi de 1 kilogram olduğu için ağırlıkları tamamen eşittir.',
  },
  {
    id: 'r10_07',
    age: 10,
    emoji: '🛁',
    prompt: 'Kurutma işlemi yaptıkça ben daha da ıslanırım. Ben neyim?',
    hint: 'Ellerini yıkadıktan sonra bana silersin.',
    choices: ['Saç kurutma makinesi', 'Havlu', 'Rüzgar', 'Güneş'],
    answer: 1,
    explanation: 'Havlu seni kuruladıkça suyu emer ve kendisi ıslanır.',
  },
  {
    id: 'r10_08',
    age: 10,
    emoji: '🔤',
    prompt: '"AYDA" kelimesinde 2 tane, "YILDA" kelimesinde 1 tane, "GÜNDE" kelimesinde ise hiç yok! Ben neyim?',
    hint: 'Anlamına değil, kelimelerin harflerine dikkatlice bak!',
    choices: ['Sayı', 'A harfi', 'Hece', 'Zaman'],
    answer: 1,
    explanation: 'AYDA (2 tane A), YILDA (1 tane A), GÜNDE (0 tane A)!',
  },
  {
    id: 'r10_09',
    age: 10,
    emoji: '👴',
    prompt: 'Ali\'nin babasının üç oğlu vardır: Hasan, Hüseyin ve ... Üçüncü oğlun adı nedir?',
    hint: 'Sorunun ilk kelimesini tekrar oku!',
    choices: ['Ahmet', 'Mehmet', 'Ali', 'Bilinemez'],
    answer: 2,
    explanation: 'Ali\'nin babasının üçüncü oğlu elbette Ali\'nin kendisidir!',
  },
  {
    id: 'r10_10',
    age: 10,
    emoji: '🌑',
    prompt: 'Odaya girdiğinde ben kaybolurum, ama beni ne kadar çok büyütürsen o kadar az görürsün. Ben neyim?',
    hint: 'Işığı kapatınca her yeri kaplar.',
    choices: ['Sessizlik', 'Karanlık', 'Sis', 'Gölge'],
    answer: 1,
    explanation: 'Karanlık ne kadar artarsa etrafı o kadar az görürsün.',
  },
  {
    id: 'r10_11',
    age: 10,
    emoji: '⏳',
    prompt: 'Önündeyim ama beni göremezsin, her zaman gelirim ama hiçbir zaman burada olmam. Ben neyim?',
    hint: 'Bugünden sonra gelen gün değil, tüm o zaman dilimi.',
    choices: ['Rüzgar', 'Gelecek', 'Dün', 'Rüya'],
    answer: 1,
    explanation: 'Gelecek hep önümüzdedir ama geldiği anda artık "bugün/şimdi" olur.',
  },
  {
    id: 'r10_12',
    age: 10,
    emoji: '🎃',
    prompt: 'Hem sağdan sola hem soldan sağa okuduğunda tamamen aynı kalan sebze hangisidir?',
    hint: 'Harflerini sondan başa doğru tek tek oku!',
    choices: ['HAVUÇ', 'KABAK', 'SOĞAN', 'BİBER'],
    answer: 1,
    explanation: '"KABAK" kelimesi tersinden de K-A-B-A-K diye okunur (palindrom)!',
  },
  {
    id: 'r10_13',
    age: 10,
    emoji: '🐔',
    prompt: 'Bir horoz çatının tam tepesine yumurta bırakırsa yumurta hangi tarafa yuvarlanır?',
    hint: 'Horozun ne yapıp yapamadığını hatırla!',
    choices: ['Sağa', 'Sola', 'Tam ortada kalır', 'Horoz yumurtlamaz!'],
    answer: 3,
    explanation: 'Horozlar yumurtlamaz, tavuklar yumurtlar!',
  },
  {
    id: 'r10_14',
    age: 10,
    emoji: '💬',
    prompt: 'Ben hep sana aitim, ama benden en çok başkaları yararlanır ve onu sık sık söyler. Ben neyim?',
    hint: 'İnsanlar sana seslenirken kullanır.',
    choices: ['Telefonun', 'Adın', 'Gözlüğün', 'Kalemin'],
    answer: 1,
    explanation: 'Adın sana aittir ama başkaları senden daha çok kullanır!',
  },
  {
    id: 'r10_15',
    age: 10,
    emoji: '🔢',
    prompt: '30\'u yarıma bölüp 10 eklersen kaç bulursun?',
    hint: 'Dikkat: 2\'ye değil, "yarıma" (0,5) bölüyorsun!',
    choices: ['25', '70', '40', '50'],
    answer: 1,
    explanation: '30 ÷ 0,5 = 60. Sonra 60 + 10 = 70!',
  },
  // ================= 4. SINIF / 10 YAŞ (Daha Zorlu Ek Bilmeceler) =================
  {
    id: 'r10_16',
    age: 10,
    emoji: '🕰️',
    prompt: 'Bir çalar saat 3 saat aralıkla çalıyor. İlk kez saat 12:00\'de çaldığına göre 3. kez çaldığında saat kaç olur?',
    hint: '1. çalma ile 3. çalma arasında 3 değil, 2 aralık vardır!',
    choices: ['15:00', '18:00', '21:00', '00:00'],
    answer: 1,
    explanation: '1. çalma: 12:00, 2. çalma: 15:00, 3. çalma: 18:00!',
  },
  {
    id: 'r10_17',
    age: 10,
    emoji: '🦆',
    prompt: 'Bir gölde iki ördek önde, iki ördek arkada, bir ördek de tam ortada yüzüyor. Gölde en az kaç ördek vardır?',
    hint: 'Ördeklerin arka arkaya tek sıra yüzdüğünü hayal et!',
    choices: ['5', '4', '3', '6'],
    answer: 2,
    explanation: 'Tek sıra halinde 3 ördek: öndekinin arkasında 2 ördek, arkadakinin önünde 2 ördek ve biri tam ortadadır!',
  },
  {
    id: 'r10_18',
    age: 10,
    emoji: '⚡',
    prompt: 'Bir doktor sana 3 tablet verdi ve her yarım saatte 1 tane almanı söyledi. Bütün tabletlerin bitmesi kaç dakika sürer?',
    hint: 'İlk tableti hemen şimdi (0. dakikada) alırsın!',
    choices: ['90 dakika', '60 dakika', '120 dakika', '30 dakika'],
    answer: 1,
    explanation: '1. tablet: 0. dk, 2. tablet: 30. dk, 3. tablet: 60. dk. Toplam 60 dakika!',
  },
  {
    id: 'r10_19',
    age: 10,
    emoji: '🪙',
    prompt: 'Elimde toplam değeri 15 TL olan iki madeni para var. Bu paralardan biri 5 TL değilse, bu iki para hangileridir?',
    hint: '"Biri" 5 TL değil; peki ya diğeri?',
    choices: ['10 TL ve 5 TL', '7 TL ve 8 TL', '12 TL ve 3 TL', 'Böyle iki para yok'],
    answer: 0,
    explanation: 'Paralardan biri 10 TL (yani 5 TL değil!), diğeri 5 TL\'dir. Toplam 15 TL!',
  },
  {
    id: 'r10_20',
    age: 10,
    emoji: '🌊',
    prompt: 'Denizin tam ortasında ne vardır?',
    hint: 'Su ya da ada değil, kelimenin kendisine bak!',
    choices: ['Ada', 'Dalga', '"N" harfi', 'Balık'],
    answer: 2,
    explanation: 'D-E-"N"-İ-Z kelimesinin tam ortasında "N" harfi vardır!',
  },
  {
    id: 'r10_21',
    age: 10,
    emoji: '👨‍👧‍👦',
    prompt: 'İki baba ve iki oğul birlikte balık tutmaya gitti. Her biri 1 balık tuttu ama evde toplam sadece 3 balık vardı. Nasıl olur?',
    hint: 'Aynı kişi hem baba hem de oğul olabilir mi?',
    choices: ['Bir balık kaçtı', 'Dede, baba ve torun gittiler', 'Birini kedi yedi', 'Biri balık tutamadı'],
    answer: 1,
    explanation: 'Gidenler 3 kişiydi: dede (baba), baba (hem dedenin oğlu hem çocuğun babası) ve torun (oğul)!',
  },
  {
    id: 'r10_22',
    age: 10,
    emoji: '🚪',
    prompt: 'Ne kadar hızlı koşarsan koş, bana yetişemezsin; ben her zaman arkanda ya da yanındayımdır ama karanlıkta kaybolurum. Ben neyim?',
    hint: 'Güneşli havada yere bak!',
    choices: ['Rüzgar', 'Ses', 'Gölge', 'Ayna'],
    answer: 2,
    explanation: 'Gölgen ışık varken hep seninledir ama karanlıkta kaybolur.',
  },
  {
    id: 'r10_23',
    age: 10,
    emoji: '✈️',
    prompt: 'Elektrikli bir tren kuzeyden güneye doğru hızlıca gidiyor. Rüzgar ise doğudan batıya esiyor. Trenin dumanı hangi yöne gider?',
    hint: 'Trenin nasıl çalıştığına dikkat et!',
    choices: ['Batıya', 'Doğuya', 'Güneye', 'Elektrikli tren duman çıkarmaz'],
    answer: 3,
    explanation: 'Elektrikli trenlerde kömür yanmadığı için duman çıkmaz!',
  },
  {
    id: 'r10_24',
    age: 10,
    emoji: '📦',
    prompt: 'Karanlık bir odadasın; elinde tek bir kibrit var. Odada bir mum, bir gaz lambası ve bir soba bulunuyor. İlk önce hangisini yakarsın?',
    hint: 'Diğerlerini yakabilmek için önce elindekine ihtiyacın var!',
    choices: ['Mumu', 'Sobayı', 'Gaz lambasını', 'Kibriti'],
    answer: 3,
    explanation: 'Hiçbirini yakmadan önce elindeki kibriti yakmalısın!',
  },
  {
    id: 'r10_25',
    age: 10,
    emoji: '🌳',
    prompt: 'Bir çoban 17 koyunundan 9\'u hariç hepsini kaybetti. Çobanın elinde kaç koyun kaldı?',
    hint: '"9\'u hariç" ifadesini dikkatli oku!',
    choices: ['8', '9', '17', '0'],
    answer: 1,
    explanation: '9\'u hariç hepsi kaybolduğuna göre geriye tam 9 koyun kalmıştır!',
  },
  {
    id: 'r10_26',
    age: 10,
    emoji: '🪜',
    prompt: 'Aynı anda hem aşağı inebilir hem de yukarı çıkabilirim ama yerimden hiç kıpırdamam. Ben neyim?',
    hint: 'Evde bir kattan diğer kata geçmek için kullanırsın.',
    choices: ['Asansör', 'Merdiven', 'Uçak', 'Salıncak'],
    answer: 1,
    explanation: 'Merdiven hep yerinde durur ama insanların çıkıp inmesini sağlar.',
  },
  {
    id: 'r10_27',
    age: 10,
    emoji: '👩‍👧‍👧',
    prompt: 'Ayşe\'nin annesinin 4 kızı var: İlkbahar, Yaz, Sonbahar ve ... Dördüncü kızın adı nedir?',
    hint: 'Mevsimleri sayma! Sorunun ilk kelimesine tekrar bak.',
    choices: ['Kış', 'Ayşe', 'Bahar', 'Defne'],
    answer: 1,
    explanation: 'Ayşe\'nin annesinin dördüncü kızı elbette Ayşe\'nin kendisidir!',
  },
  {
    id: 'r10_28',
    age: 10,
    emoji: '🪞',
    prompt: 'Sağ elinle tutabilirsin ama asla sol elinle tutamazsın. Bu nedir?',
    hint: 'Kendi kolunun aşağısına bak!',
    choices: ['Sağ elin', 'Sol dirseğin', 'Kalem', 'Bardak'],
    answer: 1,
    explanation: 'Kendi sol dirseğini sağ elinle tutabilirsin ama sol elinle tutamazsın!',
  },
  {
    id: 'r10_29',
    age: 10,
    emoji: '🐱',
    prompt: 'Kare şeklindeki bir odanın her köşesinde 1 kedi oturuyor. Her kedinin karşısında 3 kedi var. Odada toplam kaç kedi vardır?',
    hint: 'Her köşedeki kedi, diğer 3 köşedeki kedileri görür!',
    choices: ['16', '12', '4', '8'],
    answer: 2,
    explanation: 'Odanın 4 köşesinde birer kedi var; her kedi karşısında diğer 3 kediyi görür. Toplam sadece 4 kedi!',
  },
  {
    id: 'r10_30',
    age: 10,
    emoji: '🧮',
    prompt: 'Bir salyangoz 10 metrelik kuyudan çıkmaya çalışıyor. Gündüz 3 metre tırmanıyor, gece uyurken 2 metre aşağı kayıyor. Kuyudan kaç günde çıkar?',
    hint: '7. günün sonunda 7 metrededir; 8. gün gündüz tırmanınca ne olur?',
    choices: ['10 günde', '9 günde', '8 günde', '7 günde'],
    answer: 2,
    explanation: 'İlk 7 günde her gün net 1 m ilerleyerek 7 m\'ye ulaşır. 8. gün gündüz 3 m tırmanınca 10 m\'ye ulaşıp dışarı çıkar!',
  },
  ...RIDDLES_10_EXTRA,
  ...RIDDLES_10_FILL,
];

export function riddleReward(age: 7 | 10, mode: 'choice' | 'fill' = 'choice'): number {
  if (mode === 'fill') return 35;
  return age === 10 ? 25 : 15;
}

export function normalizeRiddleText(raw: string): string {
  return raw
    .replace(/İ/g, 'i')
    .replace(/I/g, 'ı')
    .toLowerCase()
    .replace(/\u0307/g, '')
    .trim()
    .replace(/[.,!?;:'"()\[\]{}°%\/\\\-–—]+/g, ' ')
    .replace(/\s+/g, ' ');
}

function foldTurkishAscii(s: string): string {
  return s
    .replace(/ç/g, 'c')
    .replace(/ğ/g, 'g')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ş/g, 's')
    .replace(/ü/g, 'u')
    .replace(/â/g, 'a')
    .replace(/î/g, 'i')
    .replace(/û/g, 'u');
}

function stripHarmlessWrappers(s: string): string[] {
  const variants = new Set<string>([s]);
  const withoutPrefix = s.replace(/^(bir|cevap|cevabi|yanit|yaniti|bence|sanirim)\s+/i, '').trim();
  if (withoutPrefix) variants.add(withoutPrefix);

  for (const v of [...variants]) {
    const noCopula = v.replace(/(dir|dır|dur|dür|tir|tır|tur|tür)$/i, '').trim();
    if (noCopula.length >= 3) variants.add(noCopula);
  }
  return [...variants];
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[] = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= n; j++) {
      const tmp = dp[j];
      dp[j] = a[i - 1] === b[j - 1] ? prev : 1 + Math.min(prev, dp[j], dp[j - 1]);
      prev = tmp;
    }
  }
  return dp[n];
}

export function checkFillRiddleAnswer(
  riddle: Riddle,
  rawInput: string,
): { correct: boolean; close: boolean; typoAccepted?: boolean } {
  const norm = normalizeRiddleText(rawInput);
  if (!norm) return { correct: false, close: false };
  const targets = riddle.acceptedAnswers ?? [];
  const candidateForms = stripHarmlessWrappers(norm);
  const leadingNumberMatch = norm.match(/^(\d+)\b/);

  for (const t of targets) {
    const tn = normalizeRiddleText(t);
    const tf = foldTurkishAscii(tn);
    const tfCompact = tf.replace(/\s+/g, '');
    const isNumericTarget = /^\d+$/.test(tn);

    if (isNumericTarget && leadingNumberMatch && leadingNumberMatch[1] === tn) {
      // Accept "15 yaşında", "9 cm", "7 ağaç" when the target number matches and no second conflicting number exists
      const allNums = norm.match(/\d+/g) ?? [];
      if (allNums.length === 1) return { correct: true, close: false };
    }

    for (const cand of candidateForms) {
      const cf = foldTurkishAscii(cand);
      const cfCompact = cf.replace(/\s+/g, '');
      if (cand === tn || cf === tf || (tfCompact.length >= 3 && cfCompact === tfCompact)) {
        return { correct: true, close: false };
      }
    }
  }

  // Typo tolerance: accept 1-char typo on 6+ letter non-numeric words; coach on 4-5 letter words
  for (const t of targets) {
    const tn = normalizeRiddleText(t);
    if (/^\d+$/.test(tn)) continue;
    const tf = foldTurkishAscii(tn).replace(/\s+/g, '');
    for (const cand of candidateForms) {
      if (/^\d+$/.test(cand)) continue;
      const cf = foldTurkishAscii(cand).replace(/\s+/g, '');
      const dist = levenshtein(cf, tf);
      if (tf.length >= 6 && dist === 1) {
        return { correct: true, close: false, typoAccepted: true };
      }
      if (tf.length >= 4 && dist <= (tf.length >= 8 ? 2 : 1)) {
        return { correct: false, close: true };
      }
    }
  }
  return { correct: false, close: false };
}

/** Progressive word-aware letter skeleton for fill-in riddles (step 1: first letter, step 2: first & last letter). */
export function buildProgressiveLetterHint(displayAnswer: string, level: 1 | 2): string {
  const words = displayAnswer.trim().split(/\s+/).filter(Boolean);
  const totalLetters = words.reduce((sum, w) => sum + w.length, 0);
  const masked = words
    .map((w) => {
      const chars = [...w];
      if (chars.length === 1) return chars[0].toLocaleUpperCase('tr-TR');
      return chars
        .map((ch, idx) => {
          if (idx === 0) return ch.toLocaleUpperCase('tr-TR');
          if (level === 2 && idx === chars.length - 1 && chars.length >= 4) return ch.toLocaleUpperCase('tr-TR');
          return '_';
        })
        .join(' ');
    })
    .join('   ');
  const wordInfo = words.length > 1 ? `${words.length} kelime, ${totalLetters} harf` : `${totalLetters} harf`;
  return `${masked} (${wordInfo})`;
}
