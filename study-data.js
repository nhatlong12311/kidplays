// English keeps the existing clips. These columns use the same picture IDs
// in every activity. French and Spanish include the article with the noun.
const studyLanguages = {
  en: ['Tiếng Anh', 'English', 'en-US'],
  vi: ['Tiếng Việt', 'Tiếng Việt', 'vi-VN'],
  zh: ['Tiếng Trung phổ thông', '中文', 'zh-CN'],
  ja: ['Tiếng Nhật', '日本語', 'ja-JP'],
  ko: ['Tiếng Hàn', '한국어', 'ko-KR'],
  fr: ['Tiếng Pháp', 'Français', 'fr-FR'],
  es: ['Tiếng Tây Ban Nha', 'Español', 'es-ES']
};

// id | Vietnamese | Mandarin | Japanese | Korean | French | Spanish
const studyWords = `
cat|con mèo|猫|ねこ|고양이|le chat|el gato
dog|con chó|狗|いぬ|강아지|le chien|el perro
rabbit|con thỏ|兔子|うさぎ|토끼|le lapin|el conejo
duck|con vịt|鸭子|あひる|오리|le canard|el pato
elephant|con voi|大象|ぞう|코끼리|l’éléphant|el elefante
lion|sư tử|狮子|ライオン|사자|le lion|el león
monkey|con khỉ|猴子|さる|원숭이|le singe|el mono
panda|gấu trúc|熊猫|パンダ|판다|le panda|el panda
tiger|con hổ|老虎|とら|호랑이|le tigre|el tigre
giraffe|hươu cao cổ|长颈鹿|きりん|기린|la girafe|la jirafa
zebra|ngựa vằn|斑马|しまうま|얼룩말|le zèbre|la cebra
bear|con gấu|熊|くま|곰|l’ours|el oso
fox|con cáo|狐狸|きつね|여우|le renard|el zorro
koala|gấu túi|考拉|コアラ|코알라|le koala|el koala
penguin|chim cánh cụt|企鹅|ペンギン|펭귄|le manchot|el pingüino
squirrel|con sóc|松鼠|りす|다람쥐|l’écureuil|la ardilla
frog|con ếch|青蛙|かえる|개구리|la grenouille|la rana
cow|con bò|奶牛|うし|젖소|la vache|la vaca
rooster|gà trống|公鸡|おんどり|수탉|le coq|el gallo
sheep|con cừu|绵羊|ひつじ|양|le mouton|la oveja
pig|con heo|小猪|ぶた|돼지|le cochon|el cerdo
chick|gà con|小鸡|ひよこ|병아리|le poussin|el pollito
horse|con ngựa|马|うま|말|le cheval|el caballo
goat|con dê|山羊|やぎ|염소|la chèvre|la cabra
bird|con chim|小鸟|とり|새|l’oiseau|el pájaro
butterfly|con bướm|蝴蝶|ちょうちょ|나비|le papillon|la mariposa
fish|con cá|鱼|さかな|물고기|le poisson|el pez
turtle|con rùa|乌龟|かめ|거북이|la tortue|la tortuga
dolphin|cá heo|海豚|イルカ|돌고래|le dauphin|el delfín
octopus|bạch tuộc|章鱼|たこ|문어|la pieuvre|el pulpo
crab|con cua|螃蟹|かに|게|le crabe|el cangrejo
starfish|sao biển|海星|ヒトデ|불가사리|l’étoile de mer|la estrella de mar
jellyfish|sứa|水母|くらげ|해파리|la méduse|la medusa
dinosaur|khủng long|恐龙|きょうりゅう|공룡|le dinosaure|el dinosaurio

apple|quả táo|苹果|りんご|사과|la pomme|la manzana
banana|quả chuối|香蕉|バナナ|바나나|la banane|el plátano
orange|quả cam|橙子|オレンジ|오렌지|l’orange|la naranja
strawberry|quả dâu tây|草莓|いちご|딸기|la fraise|la fresa
grapes|chùm nho|葡萄|ぶどう|포도|le raisin|las uvas
watermelon|quả dưa hấu|西瓜|すいか|수박|la pastèque|la sandía
pineapple|quả dứa|菠萝|パイナップル|파인애플|l’ananas|la piña
pear|quả lê|梨|なし|배|la poire|la pera
mango|quả xoài|芒果|マンゴー|망고|la mangue|el mango
peach|quả đào|桃子|もも|복숭아|la pêche|el melocotón
cherries|quả anh đào|樱桃|さくらんぼ|체리|les cerises|las cerezas
lemon|quả chanh vàng|柠檬|レモン|레몬|le citron|el limón
coconut|quả dừa|椰子|ココナッツ|코코넛|la noix de coco|el coco
avocado|quả bơ|牛油果|アボカド|아보카도|l’avocat|el aguacate
kiwi|quả kiwi|猕猴桃|キウイ|키위|le kiwi|el kiwi
blueberries|quả việt quất|蓝莓|ブルーベリー|블루베리|les myrtilles|los arándanos
dragon-fruit|quả thanh long|火龙果|ドラゴンフルーツ|용과|le fruit du dragon|la pitaya

car|ô tô|汽车|くるま|자동차|la voiture|el coche
bus|xe buýt|公共汽车|バス|버스|le bus|el autobús
train|tàu hỏa|火车|でんしゃ|기차|le train|el tren
airplane|máy bay|飞机|ひこうき|비행기|l’avion|el avión
boat|thuyền|小船|ふね|배|le bateau|el barco
bicycle|xe đạp|自行车|じてんしゃ|자전거|le vélo|la bicicleta
truck|xe tải|卡车|トラック|트럭|le camion|el camión
helicopter|trực thăng|直升机|ヘリコプター|헬리콥터|l’hélicoptère|el helicóptero
motorcycle|xe máy|摩托车|オートバイ|오토바이|la moto|la moto
ambulance|xe cứu thương|救护车|きゅうきゅうしゃ|구급차|l’ambulance|la ambulancia
taxi|xe tắc xi|出租车|タクシー|택시|le taxi|el taxi
excavator|máy xúc|挖掘机|ショベルカー|굴착기|la pelleteuse|la excavadora
sailboat|thuyền buồm|帆船|ヨット|돛단배|le voilier|el velero
rocket|tên lửa|火箭|ロケット|로켓|la fusée|el cohete
dump-truck|xe ben|自卸卡车|ダンプカー|덤프트럭|le camion à benne|el volquete
scooter|xe trượt|滑板车|キックボード|킥보드|la trottinette|el patinete
bulldozer|xe ủi đất|推土机|ブルドーザー|불도저|le bulldozer|la topadora
tractor|máy kéo|拖拉机|トラクター|트랙터|le tracteur|el tractor
fire-truck|xe cứu hỏa|消防车|しょうぼうしゃ|소방차|le camion de pompiers|el camión de bomberos
police-car|xe cảnh sát|警车|パトカー|경찰차|la voiture de police|el coche de policía

cup|cái cốc|杯子|コップ|컵|la tasse|la taza
spoon|cái thìa|勺子|スプーン|숟가락|la cuillère|la cuchara
bowl|cái bát|碗|おわん|그릇|le bol|el cuenco
toothbrush|bàn chải đánh răng|牙刷|はぶらし|칫솔|la brosse à dents|el cepillo de dientes
shoes|đôi giày|鞋子|くつ|신발|les chaussures|los zapatos
chair|cái ghế|椅子|いす|의자|la chaise|la silla
scissors|cái kéo|剪刀|はさみ|가위|les ciseaux|las tijeras
umbrella|cái ô|雨伞|かさ|우산|le parapluie|el paraguas
hat|cái mũ|帽子|ぼうし|모자|le chapeau|el sombrero
ball|quả bóng|皮球|ボール|공|le ballon|la pelota
book|quyển sách|书|ほん|책|le livre|el libro
box|cái hộp|盒子|はこ|상자|la boîte|la caja
basket|cái giỏ|篮子|かご|바구니|le panier|la cesta
teddy-bear|gấu bông|玩具熊|くまのぬいぐるみ|곰 인형|le nounours|el osito de peluche
blanket|cái chăn|毯子|もうふ|담요|la couverture|la manta
soap|xà phòng|肥皂|せっけん|비누|le savon|el jabón
coat|áo khoác|外套|コート|외투|le manteau|el abrigo
mirror|cái gương|镜子|かがみ|거울|le miroir|el espejo
lamp|đèn bàn|台灯|でんきスタンド|스탠드|la lampe|la lámpara
clock|đồng hồ|钟|とけい|시계|l’horloge|el reloj
door|cánh cửa|门|ドア|문|la porte|la puerta
fan|quạt máy|电风扇|せんぷうき|선풍기|le ventilateur|el ventilador
piano|đàn dương cầm|钢琴|ピアノ|피아노|le piano|el piano
refrigerator|tủ lạnh|冰箱|れいぞうこ|냉장고|le frigo|la nevera

head|đầu|头|あたま|머리|la tête|la cabeza
eye|mắt|眼睛|め|눈|l’œil|el ojo
ear|tai|耳朵|みみ|귀|l’oreille|la oreja
nose|mũi|鼻子|はな|코|le nez|la nariz
mouth|miệng|嘴巴|くち|입|la bouche|la boca
hand|bàn tay|手|て|손|la main|la mano
arm|cánh tay|手臂|うで|팔|le bras|el brazo
foot|bàn chân|脚|あしさき|발|le pied|el pie
hair|tóc|头发|かみのけ|머리카락|les cheveux|el pelo
teeth|răng|牙齿|は|이빨|les dents|los dientes
tongue|lưỡi|舌头|した|혀|la langue|la lengua
chin|cằm|下巴|あご|턱|le menton|la barbilla
knee|đầu gối|膝盖|ひざ|무릎|le genou|la rodilla
leg|chân|腿|あし|다리|la jambe|la pierna
elbow|khuỷu tay|胳膊肘|ひじ|팔꿈치|le coude|el codo
finger|ngón tay|手指|ゆび|손가락|le doigt|el dedo
toes|ngón chân|脚趾|あしのゆび|발가락|les orteils|los dedos del pie

color-red|màu đỏ|红色|あか|빨간색|rouge|rojo
color-orange|màu cam|橙色|オレンジいろ|주황색|orange|naranja
color-yellow|màu vàng|黄色|きいろ|노란색|jaune|amarillo
color-green|màu xanh lá|绿色|みどり|초록색|vert|verde
color-blue|màu xanh dương|蓝色|あお|파란색|bleu|azul
color-purple|màu tím|紫色|むらさき|보라색|violet|morado
color-pink|màu hồng|粉色|ピンク|분홍색|rose|rosa
color-brown|màu nâu|棕色|ちゃいろ|갈색|marron|marrón
color-black|màu đen|黑色|くろ|검은색|noir|negro
color-white|màu trắng|白色|しろ|흰색|blanc|blanco
color-gray|màu xám|灰色|はいいろ|회색|gris|gris
color-turquoise|màu xanh ngọc|绿松石色|ターコイズブルー|청록색|turquoise|turquesa

circle|hình tròn|圆形|まる|동그라미|le cercle|el círculo
square|hình vuông|正方形|ましかく|정사각형|le carré|el cuadrado
triangle|hình tam giác|三角形|さんかく|삼각형|le triangle|el triángulo
rectangle|hình chữ nhật|长方形|ちょうほうけい|직사각형|le rectangle|el rectángulo
star|ngôi sao|星星|ほし|별|l’étoile|la estrella
heart|trái tim|爱心|ハート|하트|le cœur|el corazón
oval|hình bầu dục|椭圆形|だえん|타원|l’ovale|el óvalo
diamond|hình thoi|菱形|ひしがた|마름모|le losange|el rombo
crescent|trăng lưỡi liềm|月牙|みかづき|초승달|le croissant de lune|la media luna
semicircle|nửa hình tròn|半圆形|はんえん|반원|le demi-cercle|el semicírculo
pentagon|hình ngũ giác|五边形|ごかっけい|오각형|le pentagone|el pentágono
hexagon|hình lục giác|六边形|ろっかっけい|육각형|l’hexagone|el hexágono
`;

const studyExtras = `
one|một|一|いち|하나|un|uno
two|hai|二|に|둘|deux|dos
three|ba|三|さん|셋|trois|tres
four|bốn|四|よん|넷|quatre|cuatro
five|năm|五|ご|다섯|cinq|cinco
six|sáu|六|ろく|여섯|six|seis
seven|bảy|七|なな|일곱|sept|siete
eight|tám|八|はち|여덟|huit|ocho
nine|chín|九|きゅう|아홉|neuf|nueve
ten|mười|十|じゅう|열|dix|diez

farm|nông trại|农场|のうじょう|농장|la ferme|la granja
ocean|đại dương|海洋|うみ|바다|l’océan|el océano
home|nhà|家|おうち|집|la maison|la casa
city|thành phố|城市|まち|도시|la ville|la ciudad
dinosaurs|xứ khủng long|恐龙世界|きょうりゅうのくに|공룡 나라|le pays des dinosaures|el país de los dinosaurios
supermarket|siêu thị|超市|スーパー|슈퍼마켓|le supermarché|el supermercado
sun|mặt trời|太阳|おひさま|해|le soleil|el sol
windmill|cối xay gió|风车|ふうしゃ|풍차|le moulin à vent|el molino de viento
hay|cỏ khô|干草|ほしくさ|건초|le foin|el heno
eggs|những quả trứng|鸡蛋|たまご|달걀|les œufs|los huevos
bubbles|bong bóng|泡泡|あわ|거품|les bulles|las burbujas
treasure|kho báu|宝藏|たからもの|보물|le trésor|el tesoro
seashell|vỏ sò|贝壳|かいがら|조개껍데기|le coquillage|la concha
window|cửa sổ|窗户|まど|창문|la fenêtre|la ventana
balloon|bóng bay|气球|ふうせん|풍선|le ballon de baudruche|el globo
traffic-light|đèn giao thông|红绿灯|しんごうき|신호등|le feu tricolore|el semáforo
volcano|núi lửa|火山|かざん|화산|le volcan|el volcán
pterodactyl|thằn lằn bay|翼龙|よくりゅう|익룡|le ptérodactyle|el pterodáctilo
leaves|lá cây|树叶|はっぱ|나뭇잎|les feuilles|las hojas
long-neck|khủng long cổ dài|长颈恐龙|くびのながいきょうりゅう|목이 긴 공룡|le dinosaure au long cou|el dinosaurio de cuello largo
egg|quả trứng|蛋|たまご|알|l’œuf|el huevo
fossil|hóa thạch|化石|かせき|화석|le fossile|el fósil
stegosaurus|khủng long kiếm|剑龙|ステゴサウルス|스테고사우루스|le stégosaure|el estegosaurio
triceratops|khủng long ba sừng|三角龙|トリケラトプス|트리케라톱스|le tricératops|el triceratops
baby-dinosaur|khủng long con|恐龙宝宝|きょうりゅうのあかちゃん|아기 공룡|le bébé dinosaure|el bebé dinosaurio
bread|bánh mì|面包|パン|빵|le pain|el pan
milk|sữa|牛奶|ぎゅうにゅう|우유|le lait|la leche
carrot|củ cà rốt|胡萝卜|にんじん|당근|la carotte|la zanahoria
moon|mặt trăng|月亮|おつきさま|달|la lune|la luna
rice|cơm|米饭|ごはん|밥|le riz|el arroz
water|nước|水|みず|물|l’eau|el agua
pizza|bánh pizza|披萨|ピザ|피자|la pizza|la pizza
cookie|bánh quy|饼干|クッキー|쿠키|le biscuit|la galleta
kite|cánh diều|风筝|たこ|연|le cerf-volant|la cometa
house|ngôi nhà|房子|いえ|집|la maison|la casa
honeycomb|tổ ong|蜂巢|はちのす|벌집|le rayon de miel|el panal
food-bone|khúc xương|骨头|ほね|뼈다귀|l’os|el hueso
food-bamboo|cây tre|竹子|たけ|대나무|le bambou|el bambú
leaf|chiếc lá|叶子|はっぱ|잎|la feuille|la hoja
flag|lá cờ|旗子|はた|깃발|le drapeau|la bandera
flower|bông hoa|花|はな|꽃|la fleur|la flor
snail|ốc sên|蜗牛|かたつむり|달팽이|l’escargot|el caracol

again|Thử lại nhé!|再试一次吧！|もういちど！|다시 해 보자!|Essaie encore !|¡Otra vez!
all-done|Con làm được rồi!|你做到了！|できたね！|해냈어!|Tu as réussi !|¡Lo lograste!
great|Giỏi quá!|真棒！|すごいね！|참 잘했어!|Bravo !|¡Muy bien!
yay|Hoan hô!|太好了！|やったね！|신난다!|Super !|¡Genial!
beauty|Ôi, đẹp quá!|哇，真漂亮！|わあ、きれい！|우와, 예쁘다!|Que c’est beau !|¡Qué bonito!
yummy|Ngon quá! Cảm ơn bạn!|真好吃，谢谢你！|おいしい！ありがとう！|맛있어! 고마워!|Miam, merci !|¡Qué rico! ¡Gracias!
hiding|Ai đang trốn thế nhỉ?|谁藏起来了？|かくれているのはだあれ？|누가 숨었을까?|Qui se cache ?|¿Quién se esconde?
shopping-done|Mua xong rồi!|买好啦！|おかいもの、おしまい！|장을 다 봤어!|Les courses sont finies !|¡Ya terminamos la compra!
red-stop|Đèn đỏ, dừng lại!|红灯停！|あかは、とまれ！|빨간불엔 멈춰요!|Feu rouge, on s’arrête !|¡Rojo, para!
yellow-wait|Đèn vàng, chờ nhé!|黄灯等一等！|きいろは、まってね！|노란불엔 기다려요!|Feu jaune, on attend !|¡Amarillo, espera!
green-go|Đèn xanh, đi thôi!|绿灯行！|あおだよ、すすめ！|초록불엔 건너요!|Feu vert, on y va !|¡Verde, adelante!
crack|Trứng sắp nở rồi!|蛋要孵出来了！|もうすぐうまれるよ！|알이 깨지고 있어!|L’œuf va éclore !|¡Está a punto de nacer!
found|Con tìm thấy rồi!|你找到啦！|みつけたね！|찾았구나!|Tu as trouvé !|¡Lo encontraste!
feed-cow|Cho bò ăn nhé!|喂奶牛吧！|うしさんにごはんをあげよう！|젖소에게 먹이를 주자!|Donne à manger à la vache !|¡Dale de comer a la vaca!
dinosaur-eat|Ăn lá cây nào!|吃树叶吧！|はっぱをたべよう！|나뭇잎을 먹자!|Mange les feuilles !|¡Cómete las hojas!
light-on|Bật đèn!|开灯！|でんきをつけよう！|불을 켜요!|On allume !|¡Enciende la luz!
light-off|Tắt đèn!|关灯！|でんきをけそう！|불을 꺼요!|On éteint !|¡Apaga la luz!
open|Mở ra!|打开！|あけるよ！|열어요!|On ouvre !|¡Abre!
close|Đóng lại!|关上！|しめるよ！|닫아요!|On ferme !|¡Cierra!
pop|Bụp!|啪！|ぱちん！|톡!|Ploc !|¡Pum!

mission-hay|Cho bò ăn cỏ khô nhé!|给奶牛喂干草吧！|うしさんにほしくさをあげてね！|젖소에게 건초를 줘!|Donne du foin à la vache !|¡Dale heno a la vaca!
mission-treasure|Mở rương kho báu nào!|打开宝箱吧！|たからばこをあけよう！|보물 상자를 열어 봐!|Ouvre le coffre au trésor !|¡Abre el cofre del tesoro!
mission-train|Cất tàu hỏa nhé!|把火车收好吧！|でんしゃをかたづけよう！|기차를 정리해 줘!|Range le train !|¡Guarda el tren!
mission-ball|Cất quả bóng nhé!|把皮球收好吧！|ボールをかたづけよう！|공을 정리해 줘!|Range le ballon !|¡Guarda la pelota!
mission-teddy-bear|Cất gấu bông nhé!|把玩具熊收好吧！|くまのぬいぐるみをかたづけよう！|곰 인형을 정리해 줘!|Range le nounours !|¡Guarda el osito!
mission-signal|Chạm vào đèn giao thông nhé!|点一点红绿灯！|しんごうきをタッチしてね！|신호등을 눌러 봐!|Touche le feu tricolore !|¡Toca el semáforo!
mission-green|Chạm tiếp để bật đèn xanh nhé!|再点一下，变绿灯！|もういちどタッチして、あおにしよう！|다시 눌러서 초록불을 켜 봐!|Touche encore pour passer au vert !|¡Toca de nuevo para pasar al verde!
mission-dinosaur|Tìm khủng long màu xanh lá nào!|找找绿色的恐龙！|みどりのきょうりゅうをさがそう！|초록색 공룡을 찾아 봐!|Trouve le dinosaure vert !|¡Busca el dinosaurio verde!
mission-egg|Giúp trứng nở nhé!|帮恐龙宝宝破壳吧！|たまごからでるのをてつだおう！|알에서 나오게 도와줘!|Aide le bébé à sortir de l’œuf !|¡Ayuda al bebé a salir del huevo!
mission-leaves|Cho khủng long con ăn lá nhé!|给恐龙宝宝喂树叶吧！|あかちゃんにはっぱをあげてね！|아기 공룡에게 나뭇잎을 줘!|Donne des feuilles au bébé !|¡Dale hojas al bebé!

hungry|Mình đói rồi!|我饿了！|おなかがすいたよ！|배고파!|J’ai faim !|¡Tengo hambre!
thirsty|Mình khát nước!|我渴了！|のどがかわいたよ！|목말라!|J’ai soif !|¡Tengo sed!
sleepy|Mình buồn ngủ quá!|我困了！|ねむいよ！|졸려!|J’ai sommeil !|¡Tengo sueño!
dirty|Mình bị bẩn rồi!|我弄脏了！|よごれちゃった！|더러워졌어!|Je suis tout sale !|¡Me he ensuciado!
cold|Mình lạnh quá!|我好冷！|さむいよ！|추워!|J’ai froid !|¡Tengo frío!
sad|Mình buồn quá.|我好难过。|かなしいよ。|슬퍼.|Je suis triste.|Estoy triste.
fed|Ngon quá, mình no rồi!|真好吃，我饱了！|おいしかった！おなかいっぱい！|맛있다! 배불러!|Miam, je n’ai plus faim !|¡Qué rico! ¡Ya no tengo hambre!
drinking|Nước đây rồi, cảm ơn bạn!|有水喝啦，谢谢你！|おみずだ！ありがとう！|물이다! 고마워!|De l’eau ! Merci !|¡Agua! ¡Gracias!
asleep|Ngủ ngon nhé!|晚安！|おやすみ！|잘 자!|Bonne nuit !|¡Buenas noches!
clean|Sạch rồi!|洗干净啦！|きれいになったよ！|깨끗해졌어!|Tout propre !|¡Ya estoy limpio!
warm|Mình ấm rồi!|好暖和呀！|あったかいね！|따뜻해졌어!|J’ai bien chaud !|¡Ya no tengo frío!
hug|Mình thích được ôm lắm!|我喜欢抱抱！|ぎゅっとするの、だいすき！|안아 주면 좋아!|J’adore les câlins !|¡Me encantan los abrazos!
clap|Vỗ tay nào!|拍拍手！|てをたたこう！|손뼉을 쳐 봐!|Tape dans tes mains !|¡Da palmas!
nose-action|Chạm vào mũi nào!|摸摸鼻子！|おはなをさわってね！|코를 만져 봐!|Touche ton nez !|¡Tócate la nariz!
stomp|Giậm chân nào!|跺跺脚！|あしをどんどん！|발을 쿵쿵 굴러 봐!|Tape des pieds !|¡Pisa fuerte!
up|Giơ hai tay lên!|举起双手！|りょうてをあげて！|두 손을 들어 봐!|Lève les mains !|¡Manos arriba!
jump|Nhảy như thỏ nào!|像兔子一样跳一跳！|うさぎみたいにジャンプ！|토끼처럼 뛰어 봐!|Saute comme un lapin !|¡Salta como un conejo!
wave|Vẫy tay chào nào!|挥挥手，打个招呼！|てをふってごあいさつ！|손을 흔들어 인사해 봐!|Fais coucou de la main !|¡Saluda con la mano!

pet-eat|Quả táo này ngon quá!|苹果真好吃！|りんご、おいしいね！|사과가 맛있어!|Miam, une pomme !|¡Una manzana! ¡Qué rica!
pet-wash|Bong bóng kìa! Mình sạch rồi!|好多泡泡，洗干净啦！|あわがいっぱい！きれいになったよ！|거품이 가득해! 깨끗해졌어!|Des bulles ! Je suis tout propre !|¡Burbujas! ¡Ya estoy limpio!
pet-brush|Cùng đánh răng nhé!|我们来刷牙吧！|いっしょにはをみがこう！|같이 이를 닦자!|Brossons-nous les dents !|¡Vamos a lavarnos los dientes!
pet-play|Bắt bóng nào!|接住球！|ボールをつかまえて！|공을 받아!|Attrape le ballon !|¡Atrapa la pelota!
pet-wear|Mình thích cái mũ mới này!|我喜欢这顶新帽子！|あたらしいぼうし、だいすき！|새 모자가 마음에 들어!|J’aime mon nouveau chapeau !|¡Me gusta mi sombrero nuevo!
pet-wear-0|Xong rồi!|好啦！|できたよ！|다 됐어!|Et voilà !|¡Listo!
pet-wear-2|Cái nơ màu hồng!|粉色的蝴蝶结！|ピンクのリボンだね！|분홍색 리본이야!|Un nœud rose !|¡Un lazo rosa!
pet-wear-3|Vương miện vàng!|金色的王冠！|きんいろのおうかんだ！|금빛 왕관이야!|Une couronne dorée !|¡Una corona dorada!
pet-rest|Ngủ ngon, mơ đẹp nhé!|晚安，做个好梦！|おやすみ、いいゆめをみてね！|잘 자, 좋은 꿈 꿔!|Bonne nuit, fais de beaux rêves !|¡Buenas noches, que sueñes bonito!
pet-wake|Chào buổi sáng!|早上好！|おはよう！|좋은 아침이야!|Bonjour, mon soleil !|¡Buenos días, mi sol!
pet-heart|Mình yêu bạn!|我爱你！|だいすきだよ！|사랑해!|Je t’aime !|¡Te quiero!

feed-carrot|Mình muốn ăn cà rốt!|我想吃胡萝卜！|にんじんがたべたいな！|당근을 먹고 싶어!|Je voudrais une carotte !|¡Quiero una zanahoria!
feed-banana|Mình muốn ăn chuối!|我想吃香蕉！|バナナがたべたいな！|바나나를 먹고 싶어!|Je voudrais une banane !|¡Quiero un plátano!
feed-bamboo|Mình muốn ăn tre!|我想吃竹子！|たけがたべたいな！|대나무를 먹고 싶어!|Je voudrais du bambou !|¡Quiero bambú!
feed-apple|Mình muốn ăn táo!|我想吃苹果！|りんごがたべたいな！|사과를 먹고 싶어!|Je voudrais une pomme !|¡Quiero una manzana!
feed-fish|Mình muốn ăn cá!|我想吃鱼！|さかながたべたいな！|생선을 먹고 싶어!|Je voudrais du poisson !|¡Quiero pescado!
feed-bone|Mình muốn gặm xương!|我想啃骨头！|ほねがほしいな！|뼈다귀가 먹고 싶어!|Je voudrais un os !|¡Quiero un hueso!
feed-mango|Mình muốn ăn xoài!|我想吃芒果！|マンゴーがたべたいな！|망고를 먹고 싶어!|Je voudrais une mangue !|¡Quiero un mango!
feed-blueberries|Mình muốn ăn việt quất!|我想吃蓝莓！|ブルーベリーがたべたいな！|블루베리를 먹고 싶어!|Je voudrais des myrtilles !|¡Quiero arándanos!
feed-pear|Mình muốn ăn lê!|我想吃梨！|なしがたべたいな！|배를 먹고 싶어!|Je voudrais une poire !|¡Quiero una pera!
feed-leaves|Mình muốn ăn lá cây!|我想吃树叶！|はっぱがたべたいな！|나뭇잎을 먹고 싶어!|Je voudrais des feuilles !|¡Quiero hojas!
feed-peach|Mình muốn ăn đào!|我想吃桃子！|ももがたべたいな！|복숭아를 먹고 싶어!|Je voudrais une pêche !|¡Quiero un melocotón!
feed-strawberry|Mình muốn ăn dâu tây!|我想吃草莓！|いちごがたべたいな！|딸기를 먹고 싶어!|Je voudrais une fraise !|¡Quiero una fresa!

paint-apple|Tô quả táo màu đỏ nhé!|把苹果涂成红色吧！|りんごをあかくぬってね！|사과를 빨간색으로 칠해 봐!|Colorie la pomme en rouge !|¡Pinta la manzana de rojo!
paint-sun|Tô mặt trời màu vàng nhé!|把太阳涂成黄色吧！|おひさまをきいろくぬってね！|해를 노란색으로 칠해 봐!|Colorie le soleil en jaune !|¡Pinta el sol de amarillo!
paint-leaf|Tô chiếc lá màu xanh lá nhé!|把叶子涂成绿色吧！|はっぱをみどりにぬってね！|잎을 초록색으로 칠해 봐!|Colorie la feuille en vert !|¡Pinta la hoja de verde!
paint-boat|Tô thuyền màu xanh dương nhé!|把小船涂成蓝色吧！|ふねをあおくぬってね！|배를 파란색으로 칠해 봐!|Colorie le bateau en bleu !|¡Pinta el barco de azul!
paint-flag|Tô lá cờ màu đỏ nhé!|把旗子涂成红色吧！|はたをあかくぬってね！|깃발을 빨간색으로 칠해 봐!|Colorie le drapeau en rouge !|¡Pinta la bandera de rojo!
paint-fish|Tô con cá màu cam nhé!|把小鱼涂成橙色吧！|さかなをオレンジいろにぬってね！|물고기를 주황색으로 칠해 봐!|Colorie le poisson en orange !|¡Pinta el pez de naranja!
paint-flower|Tô bông hoa màu hồng nhé!|把花涂成粉色吧！|おはなをピンクにぬってね！|꽃을 분홍색으로 칠해 봐!|Colorie la fleur en rose !|¡Pinta la flor de rosa!
paint-butterfly|Tô con bướm màu tím nhé!|把蝴蝶涂成紫色吧！|ちょうちょをむらさきにぬってね！|나비를 보라색으로 칠해 봐!|Colorie le papillon en violet !|¡Pinta la mariposa de morado!
paint-snail|Tô ốc sên màu nâu nhé!|把蜗牛涂成棕色吧！|かたつむりをちゃいろにぬってね！|달팽이를 갈색으로 칠해 봐!|Colorie l’escargot en marron !|¡Pinta el caracol de marrón!
review-apple|Quả táo đỏ|红苹果|あかいりんご|빨간 사과|La pomme rouge|La manzana roja
review-sun|Mặt trời vàng|黄色的太阳|きいろいおひさま|노란 해|Le soleil jaune|El sol amarillo
review-leaf|Chiếc lá xanh|绿叶|みどりのはっぱ|초록 잎|La feuille verte|La hoja verde
review-boat|Chiếc thuyền xanh dương|蓝色的小船|あおいふね|파란 배|Le bateau bleu|El barco azul
review-flag|Lá cờ đỏ|红旗|あかいはた|빨간 깃발|Le drapeau rouge|La bandera roja
review-fish|Con cá màu cam|橙色的小鱼|オレンジいろのさかな|주황색 물고기|Le poisson orange|El pez naranja
review-flower|Bông hoa hồng phấn|粉色的花|ピンクのおはな|분홍색 꽃|La fleur rose|La flor rosa
review-butterfly|Con bướm tím|紫色的蝴蝶|むらさきのちょうちょ|보라색 나비|Le papillon violet|La mariposa morada
review-snail|Ốc sên nâu|棕色的蜗牛|ちゃいろのかたつむり|갈색 달팽이|L’escargot marron|El caracol marrón
`;

// Build the audio script in the browser and in the pack verifier from the
// same source. A missing column or a duplicate ID is an authoring error.
const studyColumns = Object.keys(studyLanguages).filter(code=>code!=='en');
function studyColumn(rows, code, columns=studyColumns) {
  const index = columns.indexOf(code);
  if (index < 0) throw Error('Unsupported language ' + code);
  const result = Object.create(null);
  for (const line of rows.split('\n')) {
    if (!line) continue;
    const [id,...parts] = line.split('|');
    if (parts.length !== columns.length || !parts[index] || id in result) {
      throw Error('Invalid translation for ' + id);
    }
    result[id] = parts[index];
  }
  return result;
}

function studyScript(code) {
  const words = studyColumn(studyWords,code);
  const script = {...words,...studyColumn(studyExtras,code)};
  // Choose the Korean particle after a syllable with/without a final consonant.
  const particle = (s,withFinal,without) => (s.charCodeAt(s.length-1) - 0xac00) % 28 ? withFinal : without;
  for (const [id,noun] of Object.entries(words)) {
    const color = id.startsWith('color-');
    script['find-'+id] = {
      vi: 'Con tìm '+noun+' nhé!',
      zh: noun+'在哪里？',
      ja: noun+'はどこかな？',
      ko: noun+particle(noun,'은','는')+' 어디 있을까?',
      fr: 'Montre-moi '+(id==='color-orange'?'la couleur ':color?'le ':'')+noun+' !',
      es: 'Busca '+(color?'el color ':'')+noun+'.'
    }[code];
  }
  for (const word of lessonBank.animals) {
    const id = wordSlug(word), noun = words[id];
    script['peek-'+id] = {
      vi: 'Ú òa! '+noun[0].toUpperCase()+noun.slice(1)+' đây rồi!',
      zh: '找到啦，是'+noun+'！',
      ja: 'ばあ！'+noun+'だよ！',
      ko: '까꿍! '+noun+particle(noun,'이야','야')+'!',
      fr: 'Coucou ! Voilà '+noun+' !',
      es: '¡Aquí está '+noun+'!'
    }[code];
  }
  for (const word of lessonBank.fruits) {
    const id = wordSlug(word), noun = words[id];
    script['basket-'+id] = {
      vi: 'Cho '+noun+' vào giỏ nhé!',
      zh: '把'+noun+'放进篮子里吧！',
      ja: noun+'をかごにいれてね！',
      ko: noun+particle(noun,'을','를')+' 바구니에 넣어 줘!',
      fr: 'Mets '+noun+' dans le panier !',
      es: 'Pon '+noun+' en la cesta.'
    }[code];
  }
  if (code !== 'vi') Object.assign(script, studyBookScript(code));
  return script;
}

// One script determines both the spoken subset and the version in the pack.
function recordedStudyScript(code,script=studyScript(code)) {
  return Object.fromEntries(Object.entries(script).filter(([id])=>studyRecording(code,id)));
}
