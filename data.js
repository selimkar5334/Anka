// ANKA — oyun verileri. Fiyat, hasar gibi her şeyi buradan değiştirebilirsin.
// dmg hasar, hs kafa çarpanı, rpm dakikada atış, spr dağılma (derece), rec tepme, rng etkili menzil (m), zoom dürbün
const GUNS = [
  { id:'serce', n:'Serçe', c:'Tabanca', d:'Hafif ve isabetli başlangıç tabancası.', dmg:26, hs:2.8, rpm:380, mag:12, rl:1.4, spr:.7, rec:.9, rng:25, zoom:1.2, price:0, m:{p:1,bar:.05} },
  { id:'kuytu', n:'Kuytu', c:'Tabanca', d:'Susturuculu. Düşman haritasında görünmezsin.', dmg:30, hs:3, rpm:360, mag:14, rl:1.5, spr:.5, rec:.8, rng:28, zoom:1.2, sup:1, price:900, m:{p:1,sup:1,fc:'#23262b'} },
  { id:'cakir', n:'Çakır', c:'Tabanca', d:'Tam otomatik cep tabancası. Yakında çok hızlı.', dmg:17, hs:2.2, rpm:850, auto:1, mag:20, rl:1.6, spr:1.9, rec:.7, rng:14, zoom:1.15, price:1100, m:{p:1,long:1,bar:.03,comp:1,cut:1} },
  { id:'ikiz', n:'İkiz Namlu', c:'Tabanca', d:'Tek tetikte iki saçma fişeği.', dmg:11, hs:1.5, rpm:150, pel:12, mag:2, rl:1.9, spr:4.6, rec:3, rng:8, zoom:1.1, price:1000, m:{p:2} },
  { id:'sahin', n:'Şahin', c:'Tabanca', d:'Ağır toplu. Kafadan tek atar.', dmg:56, hs:3, rpm:190, mag:6, rl:2, spr:.5, rec:3.2, rng:35, zoom:1.3, price:1800, m:{p:3} },
  { id:'ari', n:'Arı', c:'Hafif makineli', d:'Dakikada bin mermi. Koşarken bile iş görür.', dmg:18, hs:2, rpm:1000, auto:1, mag:32, rl:1.9, spr:1.6, rec:.5, rng:14, zoom:1.2, price:0, m:{b:'smg',L:.24,bar:.09,hg:.09,st:2,f:1,mag:'box',mh:.2,sc:'iron'} },
  { id:'yaban', n:'Yaban', c:'Hafif makineli', d:'Susturuculu, dengeli hafif makineli.', dmg:24, hs:2.2, rpm:780, auto:1, mag:30, rl:2, spr:1.1, rec:.6, rng:19, zoom:1.25, sup:1, price:1600, m:{b:'smg',L:.27,bar:.05,hg:.13,st:2,f:0,mag:'curve',cv:.03,mh:.2,sc:'dot',sup:1,fg:1} },
  { id:'boga', n:'Boğa', c:'Pompalı', d:'Pompalı tüfek. Köşe başında bekle.', dmg:13, hs:1.6, rpm:72, pel:10, mag:6, rl:2.6, spr:3.4, rec:4, rng:9, zoom:1.15, price:0, m:{b:'sg',L:.24,bar:.3,hg:.17,st:1,wood:1,vent:1,mag:'tube',sc:'iron',th:.05} },
  { id:'kocbasi', n:'Koçbaşı', c:'Pompalı', d:'Otomatik pompalı. Kapıları temizler.', dmg:9, hs:1.5, rpm:220, auto:1, pel:9, mag:10, rl:2.6, spr:4.4, rec:2.2, rng:8, zoom:1.1, price:2600, m:{b:'ak',L:.3,bar:.17,hg:.18,st:1,f:0,mag:'drum',sc:'iron',th:.054,brake:1} },
  { id:'bozkurt', n:'Bozkurt', c:'Tüfek', d:'Her işe yarayan saldırı tüfeği.', dmg:34, hs:3, rpm:600, auto:1, mag:28, rl:2.3, spr:.8, rec:1, rng:45, zoom:1.35, price:0, m:{b:'ak',L:.29,bar:.19,hg:.2,st:1,mag:'curve',cv:.075,mh:.2,sc:'dot',brake:1} },
  { id:'poyraz', n:'Poyraz', c:'Tüfek', d:'Susturuculu ve hızlı. Tepmesi düşük.', dmg:31, hs:2.9, rpm:690, auto:1, mag:30, rl:2.4, spr:.7, rec:.8, rng:32, zoom:1.35, sup:1, price:2900, m:{b:'ar',L:.3,bar:.05,hg:.25,st:1,f:1,mag:'box',mh:.17,sc:'dot',sup:1,fg:1} },
  { id:'karaca', n:'Karaca', c:'Tüfek', d:'Üçlü atış. Sabırlı oyuncuya yakışır.', dmg:33, hs:2.8, rpm:900, burst:3, mag:24, rl:2.3, spr:.5, rec:.8, rng:45, zoom:1.5, price:2300, m:{b:'ar',L:.32,bar:.16,hg:.17,st:0,f:3,mag:'back',mh:.17,sc:'dot',th:.05} },
  { id:'kartal', n:'Kartal', c:'Tüfek', d:'Tek tek atan uzun menzilli tüfek.', dmg:62, hs:2.6, rpm:270, mag:12, rl:2.4, spr:.3, rec:2, rng:70, zoom:2.2, price:2500, m:{b:'ar',L:.31,bar:.26,hg:.28,st:1,f:0,mag:'box',mh:.12,sc:'scope',lb:1} },
  { id:'turna', n:'Turna', c:'Keskin nişancı', d:'Hafif sürgülü. Hareketli nişancı için.', dmg:92, hs:2, rpm:75, mag:5, rl:2.5, spr:2.4, rec:3, rng:99, zoom:3.2, scope:1, price:2200, m:{b:'sn',L:.28,bar:.4,hg:.24,st:4,f:3,wood:1,mag:'box',mh:.07,sc:'scope',bolt:1} },
  { id:'puhu', n:'Puhu', c:'Keskin nişancı', d:'Yarı otomatik nişancı tüfeği.', dmg:72, hs:2.2, rpm:190, mag:10, rl:2.8, spr:2.6, rec:2.6, rng:99, zoom:3.2, scope:1, price:3400, m:{b:'ar',L:.34,bar:.32,hg:.27,st:1,f:0,mag:'box',mh:.14,sc:'big',brake:1,bi:1} },
  { id:'tulpar', n:'Tulpar', c:'Keskin nişancı', d:'Gövdeden tek atar. Efsane budur.', dmg:150, hs:2, rpm:42, mag:5, rl:3.4, spr:3.5, rec:6, rng:99, zoom:4.5, scope:1, price:4800, m:{b:'sn',L:.38,bar:.56,hg:.26,st:4,th2:1,f:3,mag:'box',mh:.12,sc:'big',bolt:1,brake:1,th:.052,bi:1} },
  { id:'boran', n:'Boran', c:'Ağır', d:'Elli mermilik hafif makineli tüfek.', dmg:29, hs:2.3, rpm:720, auto:1, mag:50, rl:3.6, spr:1.5, rec:.9, rng:38, zoom:1.3, price:1700, m:{b:'lmg',L:.34,bar:.28,hg:.2,st:1,f:0,mag:'bigbox',sc:'iron',th:.052,bi:1} },
  { id:'zelzele', n:'Zelzele', c:'Ağır', d:'Yüz mermi. Basılı tut, yer sallansın.', dmg:36, hs:2.2, rpm:760, auto:1, mag:100, rl:4.6, spr:1.9, rec:1.1, rng:42, zoom:1.3, price:3300, m:{b:'lmg',L:.38,bar:.34,hg:.24,st:1,f:1,mag:'drum',sc:'dot',th:.058,bi:1,brake:1} },
  // Özel silahlar: yalnızca günün mağazasında ya da kutulardan çıkar (oz:1)
  { id:'akrep', oz:1, n:'Akrep', c:'Tabanca', d:'Lazerli, ağır sürgülü tabanca.', dmg:38, hs:2.9, rpm:300, mag:9, rl:1.5, spr:.4, rec:1.6, rng:30, zoom:1.3, price:1500, m:{p:1,hv:1,laser:1,cut:1,comp:1,bar:.04} },
  { id:'atmaca', oz:1, n:'Atmaca', c:'Hafif makineli', d:'Mermisi üstten dizili, elli atımlık.', dmg:20, hs:2, rpm:900, auto:1, mag:50, rl:2.4, spr:1.3, rec:.45, rng:17, zoom:1.25, price:2400, m:{b:'smg',L:.22,bar:.06,hg:.11,st:0,f:3,mag:'tepe',sc:'iron',th:.05} },
  { id:'karabas', oz:1, n:'Karabaş', c:'Pompalı', d:'Kısa ve sert. İki adımda biter.', dmg:15, hs:1.5, rpm:95, pel:10, mag:5, rl:2.3, spr:4, rec:4.2, rng:8, zoom:1.1, price:2100, m:{b:'sg',L:.24,bar:.19,hg:.15,st:2,mag:'tube',sc:'dot',th:.05} },
  { id:'doru', oz:1, n:'Doru', c:'Tüfek', d:'Ahşap kundaklı klasik. Sağlam vurur.', dmg:40, hs:2.6, rpm:520, auto:1, mag:25, rl:2.4, spr:.7, rec:1.4, rng:50, zoom:1.4, price:3000, m:{b:'ak',L:.29,bar:.22,hg:.2,st:1,wood:1,mag:'curve',cv:.09,mh:.21,sc:'iron'} },
  { id:'yildirim', oz:1, n:'Yıldırım', c:'Tüfek', d:'Enerji hücresiyle çalışır, neredeyse hiç tepmez.', dmg:30, hs:2.6, rpm:640, auto:1, mag:32, rl:2, spr:.45, rec:.35, rng:48, zoom:1.5, price:3800, m:{b:'en',L:.3,bar:.12,hg:.2,st:0,f:6,mag:'hucre',mh:.15,sc:'dot',glow:'#49e0ff',th:.048} },
  { id:'gokdogan', oz:1, n:'Gökdoğan', c:'Keskin nişancı', d:'Susturuculu nişancı. Yerini belli etmez.', dmg:105, hs:2, rpm:58, mag:6, rl:2.9, spr:2.6, rec:3.4, rng:99, zoom:3.8, scope:1, sup:1, price:3900, m:{b:'sn',L:.33,bar:.3,hg:.27,st:4,th2:1,f:0,mag:'box',mh:.1,sc:'big',bolt:1,sup:1} },
  { id:'ejder', oz:1, n:'Ejder', c:'Tüfek', d:'Kor namlulu ağır tüfek. Isınınca parlar.', dmg:46, hs:2.4, rpm:430, auto:1, mag:20, rl:2.5, spr:.6, rec:1.7, rng:55, zoom:1.5, price:4200, m:{b:'en',L:.33,bar:.16,hg:.22,st:1,f:6,mag:'hucre',mh:.17,sc:'scope',glow:'#ff6a1c',th:.052,fg:1} },
  { id:'hortum', oz:1, n:'Hortum', c:'Ağır', d:'Altı namlusu dönerek kurşun yağdırır.', dmg:22, hs:2, rpm:1150, auto:1, mag:120, rl:5, spr:2.4, rec:.8, rng:30, zoom:1.2, price:4500, m:{b:'lmg',L:.3,bar:.24,hg:.24,st:2,f:5,mag:'bigbox',sc:'iron',th:.062} },
];
const SKINS = [
  { id:'fabrika', n:'Fabrika', r:'Standart', price:0, k:'plain', a:'#3d4249', b:'#2b2f35' },
  { id:'kum', n:'Kum fırtınası', r:'Standart', price:600, k:'camo', a:'#c9a36b', b:'#8d6a3f', d:'#e6cf9f' },
  { id:'karbon', n:'Karbon', r:'Standart', price:800, k:'carbon', a:'#17191c', b:'#33383f' },
  { id:'kilim', n:'Kilim', r:'Nadir', price:1400, k:'kilim', a:'#a3182a', b:'#f1e3c8', d:'#1c2a5e' },
  { id:'cini', n:'Çini', r:'Nadir', price:1600, k:'cini', a:'#f3f7f7', b:'#0f7f94', d:'#c8202f' },
  { id:'ebru', n:'Ebru', r:'Nadir', price:1800, k:'ebru', a:'#143f7a', b:'#e8f1f2', d:'#e0457b' },
  { id:'buzul', n:'Buzul', r:'Destansı', price:2400, k:'crystal', a:'#9be4ff', b:'#2a77c9', d:'#ffffff', met:.5 },
  { id:'altin', n:'Kapalı altın', r:'Destansı', price:3200, k:'plain', a:'#f0b52e', b:'#c98612', met:1 },
  { id:'gece', n:'Yıldızlı gece', r:'Destansı', price:3000, k:'stars', a:'#120f3a', b:'#5a2ea6', d:'#ffffff', glow:.5 },
  { id:'anka', n:'Anka ateşi', r:'Efsanevi', price:5000, k:'flame', a:'#5c0410', b:'#ff3b12', d:'#ffd24a', glow:.9, anim:1 },
  { id:'dijital', n:'Dijital', r:'Standart', price:700, k:'pixel', a:'#6d7a62', b:'#3c4638', d:'#a9b39a' },
  { id:'lale', n:'Lale bahçesi', r:'Nadir', price:1700, k:'lale', a:'#f6efe0', b:'#d4152a', d:'#ffc52e' },
  { id:'kaplan', n:'Kaplan', r:'Nadir', price:1800, k:'tiger', a:'#f08a1c', b:'#16120f', d:'#fff0d8' },
  { id:'ejderpulu', n:'Ejder pulu', r:'Destansı', price:3100, k:'scales', a:'#0c3b2e', b:'#1fae7a', d:'#d8ffe0', met:.6 },
  { id:'gokkusagi', oz:1, n:'Gökkuşağı', r:'Efsanevi', price:5600, k:'holo', a:'#ffffff', b:'#ffffff', d:'#ffffff', met:.75 },
  { id:'lav', oz:1, n:'Sönmeyen lav', r:'Efsanevi', price:6000, k:'lava', a:'#ff5a12', b:'#ffb52e', d:'#1a1012', glow:1.1 },
];
const KNIVES = [
  { id:'kama', n:'Kama', sal:'Düz ve temiz keser', r:'Standart', price:0, s:'kama', a:'#c9d0d6', b:'#2a2c30' },
  { id:'yatagan', n:'Yatağan', sal:'Omuzdan geniş biçer', r:'Nadir', price:1500, s:'yatagan', a:'#dfe5ea', b:'#8a4b22' },
  { id:'cinihancer', n:'Çini hançer', sal:'Bilekten çizer, hızlı dürter', r:'Nadir', price:1900, s:'hancer', a:'#d5eef0', b:'#0f8a9c' },
  { id:'balta', n:'El baltası', sal:'Tepeden iner, odun yarar gibi', r:'Nadir', price:1700, s:'balta', a:'#aab2ba', b:'#6b3d1c' },
  { id:'pence', n:'Kızıl pençe', sal:'Aşağıdan yukarı kanca atar', r:'Destansı', price:2800, s:'pence', a:'#e02438', b:'#17181b' },
  { id:'buzkiran', n:'Buzkıran', sal:'Ters tutulur, tepeden saplar', r:'Destansı', price:3200, s:'hancer', a:'#8fe3ff', b:'#1b4f8f', glow:.45 },
  { id:'altinpence', n:'Altın pençe', sal:'Her vuruşta halkasında döner', r:'Destansı', price:3600, s:'pence', a:'#ffc83d', b:'#7a1020' },
  { id:'tuy', n:'Anka tüyü', sal:'Sekiz çizerek süzülür', r:'Efsanevi', price:5200, s:'tuy', a:'#ff4a1c', b:'#ffcf4d', glow:.8 },
  { id:'kelebek', n:'Kelebek', sal:'Vuruş arasında takla atar', r:'Nadir', price:1800, s:'kelebek', a:'#d5dbe2', b:'#a3182a' },
  { id:'kunai', n:'Gölge oku', sal:'Göğüsten çapraz çeker', r:'Nadir', price:1600, s:'kunai', a:'#5a626c', b:'#a3182a' },
  { id:'hilal', n:'Hilal', sal:'Tam daire çizer', r:'Destansı', price:3400, s:'hilal', a:'#e8edf2', b:'#a3182a' },
  { id:'sahmeran', oz:1, n:'Şahmeran', sal:'Kıvrılır, sonra ısırır', r:'Efsanevi', price:5600, s:'sahmeran', a:'#1fae7a', b:'#0c3b2e', gem:'#ffe23d', glow:.35 },
  { id:'korbicak', oz:1, n:'Sönmeyen kor', sal:'Çarpı çizer, yere çakar', r:'Efsanevi', price:6200, s:'kor', a:'#2a1418', b:'#5c0410', gem:'#ff7a1c' },
];
const CHARS = [
  { id:'alaz', n:'Alaz', role:'Saldırgan', bio:'İzmirli. Ateş onu yakmaz, o ateşi yakar. İlk giren odur.', skin:'#c98f6c', hair:'#2a1a12', top:'#23252c', trim:'#e2c51f', leg:'#23242a', q:['Kor atılımı','Baktığın yöne fırla'], e:['Ateş çemberi','Yere alev bombası at'], x:['Anka kalkışı','Canını doldur, çevreni yak'] },
  { id:'ayaz', n:'Ayaz', role:'Kontrolcü', bio:'Erzurumlu. Geçtiği yer buz tutar, sakinliği düşmanı delirtir.', skin:'#b5794d', hair:'#17130f', top:'#1440a8', trim:'#e8ebee', leg:'#33434e', q:['Kırağı','Düşmanı yavaşlatan bomba'], e:['Buz duvarı','Önüne duvar ör'], x:['Tipi','Geniş alanda herkesi dondur'] },
  { id:'bora', n:'Bora', role:'Saldırgan', bio:'Karadenizli. Rüzgâr ondan önce haber vermez, yerde pek durmaz.', skin:'#e0a878', hair:'#17120e', top:'#178079', trim:'#f2f2ee', leg:'#1c1b1d', q:['Esinti','Kısa ve hızlı atılım'], e:['Hortum','Havaya yüksel'], x:['Kasırga','Öne düşman savuran fırtına yolla'] },
  { id:'gece', n:'Gece', role:'Gözcü', bio:'Kimse yüzünü görmedi. Görenler de anlatmadı.', skin:'#c08a72', hair:'#15121d', top:'#1f2022', trim:'#a06bff', leg:'#1c1d1f', q:['Sis perdesi','Görüşü kesen duman'], e:['Gölge','5 saniye görünmez ol'], x:['Üçüncü göz','Bütün düşmanları duvar ardından gör'] },
  { id:'defne', n:'Defne', role:'Destek', bio:'Muğlalı. Dokunduğu yara kapanır. O varken takım düşmez.', skin:'#e0b49c', hair:'#5a3a26', top:'#2f8a52', trim:'#e4e8e6', leg:'#2f8a52', q:['Can otu','50 can kazan'], e:['Zırh','50 zırh kazan'], x:['Şifa halkası','Takımını iyileştiren alan kur'] },
  { id:'cakmak', n:'Çakmak', role:'Mühendis', bio:'Ankaralı. Patlatmadığını kurar, kurduğunu patlatır.', skin:'#dcae92', hair:'#3a2a1c', top:'#1c5596', trim:'#ff6a28', leg:'#1c5596', q:['Mayın','Yaklaşınca patlar'], e:['Taret','Otomatik ateş eden makine'], x:['Bomba yağmuru','Baktığın yere on bomba düşür'] },
];
const BOMBS = [
  { id:'frag', n:'Kara bomba', d:'Alan hasarı', cnt:2, col:'#15161a' },
  { id:'flash', n:'Şimşek', d:'Kör eder', cnt:1, col:'#f4f4f0' },
  { id:'smoke', n:'Duman', d:'Görüşü keser', cnt:1, col:'#7d8791' },
  { id:'fire', n:'Molotof', d:'Yeri yakar', cnt:1, col:'#e2521c' },
];
const POWERS = [ // haritadaki güç dolaplarından çıkanlar
  { id:'dmg', n:'Çifte hasar', d:'Verdiğin hasar iki kat', col:'#ff3b30' },
  { id:'speed', n:'Rüzgâr adımı', d:'%40 daha hızlısın', col:'#23c4d6' },
  { id:'stone', n:'Taş deri', d:'Yarım hasar alırsın', col:'#c79a5b' },
  { id:'ammo', n:'Sonsuz şarjör', d:'Mermin bitmez', col:'#ffc52e' },
  { id:'regen', n:'Can suyu', d:'Canın sürekli dolar', col:'#3ecf6e' },
  { id:'eye', n:'Röntgen', d:'Düşmanları duvar ardında gör', col:'#a06bff' },
];
const PERKS = [ // menüdeki kalıcı güçler
  { id:'hp', n:'Demir yürek', d:'Her seviye +10 can', cost:700 },
  { id:'armor', n:'Kalın zırh', d:'Her seviye +15 başlangıç zırhı', cost:700 },
  { id:'speed', n:'Hafif bot', d:'Her seviye %4 hız', cost:800 },
  { id:'reload', n:'Çabuk el', d:'Her seviye %10 hızlı şarjör', cost:600 },
  { id:'bomb', n:'Bomba çantası', d:'Her seviye +1 Kara bomba', cost:900 },
  { id:'ult', n:'Anka ruhu', d:'Büyük güç her seviye 1 leş erken dolar', cost:1000 },
];
const MODES = [
  { id:'tdm', n:'Takım savaşı', d:'5’e 5. 40 leşe ulaşan takım kazanır.' },
  { id:'bomb', n:'Bomba kur', d:'Bombayı istediğin yere kur ya da imha et. 4 tur alan kazanır.' },
  { id:'bicak', n:'Bıçak düellosu', d:'Teke tek, yalnızca bıçak. 5 tur alan kazanır.' },
  { id:'ffa', n:'Herkes tek', d:'Takım yok. 20 leşe ilk ulaşan kazanır.' },
];
const QUESTS = [
  { id:'k', n:'25 düşman indir', stat:'kills', goal:25, prize:900 },
  { id:'h', n:'10 kafadan vuruşla indir', stat:'heads', goal:10, prize:800 },
  { id:'b', n:'Bombayla 5 düşman indir', stat:'bombKills', goal:5, prize:700 },
  { id:'c', n:'Güç dolabını 6 kez aç', stat:'cabs', goal:6, prize:600 },
  { id:'z', n:'Bıçakla 3 düşman indir', stat:'knifeKills', goal:3, prize:800 },
  { id:'w', n:'3 maç kazan', stat:'wins', goal:3, prize:1500 },
];
const BOTNAMES = ['Kaya','Deniz','Toprak','Umut','Yağmur','Rüzgâr','Çınar','Evren','Doruk','Ada','Güneş','Ege','Barış','Irmak'];
// silahların nadirliği (kutular ve günün mağazası için)
for(const g of GUNS)g.rr=g.price<1300?'Standart':g.price<2500?'Nadir':g.price<3700?'Destansı':'Efsanevi';
// Kutular yalnızca oyunda kazanılan tüyle açılır. o: nadirlik olasılıkları (yüzde)
const KUTULAR = [
  { id:'gunluk', n:'Günlük kutu', d:'Her gün bir tane bedava.', price:0, a:'#0a8fa0', b:'#e8f3f4', o:{Standart:62,Nadir:30,'Destansı':7,Efsanevi:1} },
  { id:'demir', n:'Demir kutu', d:'Ucuz ve sağlam.', price:800, a:'#59616b', b:'#c9d0d6', o:{Standart:55,Nadir:33,'Destansı':10,Efsanevi:2} },
  { id:'gumus', n:'Çini kutu', d:'Nadir şeyler daha sık çıkar.', price:1800, a:'#174a9c', b:'#e8f3f4', o:{Standart:15,Nadir:55,'Destansı':25,Efsanevi:5} },
  { id:'anka', n:'Anka kutusu', d:'Standart çıkmaz.', price:3800, a:'#d4152a', b:'#f0b52e', o:{Standart:0,Nadir:35,'Destansı':45,Efsanevi:20} },
];
