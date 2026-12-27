// ANKA — oyun verileri. Fiyat, hasar gibi her şeyi buradan değiştirebilirsin.
// dmg hasar, hs kafa çarpanı, rpm dakikada atış, spr dağılma (derece), rec tepme, rng etkili menzil (m), zoom dürbün
const GUNS = [
  { id:'serce', n:'Serçe', c:'Tabanca', d:'Hafif ve isabetli başlangıç tabancası.', dmg:26, hs:2.8, rpm:380, mag:12, rl:1.4, spr:.7, rec:.9, rng:25, zoom:1.2, price:0, m:{p:1,bar:.05} },
  { id:'kuytu', n:'Kuytu', c:'Tabanca', d:'Susturuculu. Düşman haritasında görünmezsin.', dmg:30, hs:3, rpm:360, mag:14, rl:1.5, spr:.5, rec:.8, rng:28, zoom:1.2, sup:1, price:900, m:{p:1,sup:1} },
  { id:'cakir', n:'Çakır', c:'Tabanca', d:'Tam otomatik cep tabancası. Yakında çok hızlı.', dmg:17, hs:2.2, rpm:850, auto:1, mag:20, rl:1.6, spr:1.9, rec:.7, rng:14, zoom:1.15, price:1100, m:{p:1,long:1,bar:.03} },
  { id:'ikiz', n:'İkiz Namlu', c:'Tabanca', d:'Tek tetikte iki saçma fişeği.', dmg:11, hs:1.5, rpm:150, pel:12, mag:2, rl:1.9, spr:4.6, rec:3, rng:8, zoom:1.1, price:1000, m:{p:2} },
  { id:'sahin', n:'Şahin', c:'Tabanca', d:'Ağır toplu. Kafadan tek atar.', dmg:56, hs:3, rpm:190, mag:6, rl:2, spr:.5, rec:3.2, rng:35, zoom:1.3, price:1800, m:{p:3} },
  { id:'ari', n:'Arı', c:'Hafif makineli', d:'Dakikada bin mermi. Koşarken bile iş görür.', dmg:18, hs:2, rpm:1000, auto:1, mag:32, rl:1.9, spr:1.6, rec:.5, rng:14, zoom:1.2, price:0, m:{L:.26,bar:.12,hg:.08,st:2,mag:'box',mh:.2,sc:'iron'} },
  { id:'yaban', n:'Yaban', c:'Hafif makineli', d:'Susturuculu, dengeli hafif makineli.', dmg:24, hs:2.2, rpm:780, auto:1, mag:30, rl:2, spr:1.1, rec:.6, rng:19, zoom:1.25, sup:1, price:1600, m:{L:.3,bar:.05,hg:.12,st:2,mag:'curve',mh:.2,sc:'dot',sup:1} },
  { id:'boga', n:'Boğa', c:'Pompalı', d:'Pompalı tüfek. Köşe başında bekle.', dmg:13, hs:1.6, rpm:72, pel:10, mag:6, rl:2.6, spr:3.4, rec:4, rng:9, zoom:1.15, price:0, m:{L:.28,bar:.34,hg:.2,st:1,mag:'tube',sc:'iron',th:.055} },
  { id:'kocbasi', n:'Koçbaşı', c:'Pompalı', d:'Otomatik pompalı. Kapıları temizler.', dmg:9, hs:1.5, rpm:220, auto:1, pel:9, mag:10, rl:2.6, spr:4.4, rec:2.2, rng:8, zoom:1.1, price:2600, m:{L:.34,bar:.18,hg:.2,st:1,mag:'drum',sc:'iron',th:.06} },
  { id:'bozkurt', n:'Bozkurt', c:'Tüfek', d:'Her işe yarayan saldırı tüfeği.', dmg:34, hs:3, rpm:600, auto:1, mag:28, rl:2.3, spr:.8, rec:1, rng:45, zoom:1.35, price:0, m:{L:.32,bar:.2,hg:.22,st:1,mag:'curve',mh:.2,sc:'dot'} },
  { id:'poyraz', n:'Poyraz', c:'Tüfek', d:'Susturuculu ve hızlı. Tepmesi düşük.', dmg:31, hs:2.9, rpm:690, auto:1, mag:30, rl:2.4, spr:.7, rec:.8, rng:32, zoom:1.35, sup:1, price:2900, m:{L:.34,bar:.06,hg:.24,st:2,mag:'box',mh:.18,sc:'dot',sup:1} },
  { id:'karaca', n:'Karaca', c:'Tüfek', d:'Üçlü atış. Sabırlı oyuncuya yakışır.', dmg:33, hs:2.8, rpm:900, burst:3, mag:24, rl:2.3, spr:.5, rec:.8, rng:45, zoom:1.5, price:2300, m:{L:.4,bar:.2,hg:.16,st:0,mag:'back',sc:'dot',th:.055} },
  { id:'kartal', n:'Kartal', c:'Tüfek', d:'Tek tek atan uzun menzilli tüfek.', dmg:62, hs:2.6, rpm:270, mag:12, rl:2.4, spr:.3, rec:2, rng:70, zoom:2.2, price:2500, m:{L:.34,bar:.32,hg:.26,st:1,mag:'box',mh:.12,sc:'scope'} },
  { id:'turna', n:'Turna', c:'Keskin nişancı', d:'Hafif sürgülü. Hareketli nişancı için.', dmg:92, hs:2, rpm:75, mag:5, rl:2.5, spr:2.4, rec:3, rng:99, zoom:3.2, scope:1, price:2200, m:{L:.3,bar:.44,hg:.24,st:1,mag:'box',mh:.07,sc:'scope',bolt:1} },
  { id:'puhu', n:'Puhu', c:'Keskin nişancı', d:'Yarı otomatik nişancı tüfeği.', dmg:72, hs:2.2, rpm:190, mag:10, rl:2.8, spr:2.6, rec:2.6, rng:99, zoom:3.2, scope:1, price:3400, m:{L:.38,bar:.34,hg:.26,st:2,mag:'box',mh:.14,sc:'big'} },
  { id:'tulpar', n:'Tulpar', c:'Keskin nişancı', d:'Gövdeden tek atar. Efsane budur.', dmg:150, hs:2, rpm:42, mag:5, rl:3.4, spr:3.5, rec:6, rng:99, zoom:4.5, scope:1, price:4800, m:{L:.42,bar:.6,hg:.26,st:1,mag:'box',mh:.12,sc:'big',bolt:1,brake:1,th:.06} },
  { id:'boran', n:'Boran', c:'Ağır', d:'Elli mermilik hafif makineli tüfek.', dmg:29, hs:2.3, rpm:720, auto:1, mag:50, rl:3.6, spr:1.5, rec:.9, rng:38, zoom:1.3, price:1700, m:{L:.4,bar:.3,hg:.22,st:1,mag:'bigbox',sc:'iron',th:.06,bi:1} },
  { id:'zelzele', n:'Zelzele', c:'Ağır', d:'Yüz mermi. Basılı tut, yer sallansın.', dmg:36, hs:2.2, rpm:760, auto:1, mag:100, rl:4.6, spr:1.9, rec:1.1, rng:42, zoom:1.3, price:3300, m:{L:.46,bar:.38,hg:.26,st:2,mag:'drum',sc:'dot',th:.07,bi:1,brake:1} },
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
];
const KNIVES = [
  { id:'kama', n:'Kama', r:'Standart', price:0, s:'kama', a:'#c9d0d6', b:'#2a2c30' },
  { id:'yatagan', n:'Yatağan', r:'Nadir', price:1500, s:'yatagan', a:'#dfe5ea', b:'#8a4b22' },
  { id:'cinihancer', n:'Çini hançer', r:'Nadir', price:1900, s:'hancer', a:'#d5eef0', b:'#0f8a9c' },
  { id:'balta', n:'El baltası', r:'Nadir', price:1700, s:'balta', a:'#aab2ba', b:'#6b3d1c' },
  { id:'pence', n:'Kızıl pençe', r:'Destansı', price:2800, s:'pence', a:'#e02438', b:'#17181b' },
  { id:'buzkiran', n:'Buzkıran', r:'Destansı', price:3200, s:'hancer', a:'#8fe3ff', b:'#1b4f8f', glow:.45 },
  { id:'altinpence', n:'Altın pençe', r:'Destansı', price:3600, s:'pence', a:'#ffc83d', b:'#7a1020' },
  { id:'tuy', n:'Anka tüyü', r:'Efsanevi', price:5200, s:'tuy', a:'#ff4a1c', b:'#ffcf4d', glow:.8 },
];
const CHARS = [
  { id:'alaz', n:'Alaz', role:'Saldırgan', bio:'Küllerinden doğan eski itfaiyeci. İlk giren odur.', skin:'#d79a72', hair:'#d8230f', top:'#1c1b20', trim:'#e8401c', leg:'#2c2a31', q:['Kor atılımı','Baktığın yöne fırla'], e:['Ateş çemberi','Yere alev bombası at'], x:['Anka kalkışı','Canını doldur, çevreni yak'] },
  { id:'ayaz', n:'Ayaz', role:'Kontrolcü', bio:'Erciyes doruğundan inen dağcı. Yolları buzla keser.', skin:'#f0c9ae', hair:'#eef4f8', top:'#e9f1f6', trim:'#2f8fd6', leg:'#50677c', q:['Kırağı','Düşmanı yavaşlatan bomba'], e:['Buz duvarı','Önüne duvar ör'], x:['Tipi','Geniş alanda herkesi dondur'] },
  { id:'bora', n:'Bora', role:'Saldırgan', bio:'Karadenizli yamaç paraşütçüsü. Yerde pek durmaz.', skin:'#b97a52', hair:'#23262d', top:'#0f7f86', trim:'#f2f2ee', leg:'#28333b', q:['Esinti','Kısa ve hızlı atılım'], e:['Hortum','Havaya yüksel'], x:['Kasırga','Öne düşman savuran fırtına yolla'] },
  { id:'gece', n:'Gece', role:'Gözcü', bio:'Kimse yüzünü görmedi. Görenler de anlatmadı.', skin:'#8c5a44', hair:'#15121d', top:'#2a2140', trim:'#a06bff', leg:'#1a1626', q:['Sis perdesi','Görüşü kesen duman'], e:['Gölge','5 saniye görünmez ol'], x:['Üçüncü göz','Bütün düşmanları duvar ardından gör'] },
  { id:'defne', n:'Defne', role:'Destek', bio:'Gezici hekim. Çantasında her derde bir ot var.', skin:'#e3ad86', hair:'#5a2c16', top:'#f4efe4', trim:'#2e8b57', leg:'#5b4a3c', q:['Can otu','50 can kazan'], e:['Zırh','50 zırh kazan'], x:['Şifa halkası','Takımını iyileştiren alan kur'] },
  { id:'cakmak', n:'Çakmak', role:'Mühendis', bio:'Tamirhanede büyüdü. Her şeyi patlatmayı da onarmayı da bilir.', skin:'#cf8f66', hair:'#3a2517', top:'#f2b01e', trim:'#23252a', leg:'#3c4a57', q:['Mayın','Yaklaşınca patlar'], e:['Taret','Otomatik ateş eden makine'], x:['Bomba yağmuru','Baktığın yere on bomba düşür'] },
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
