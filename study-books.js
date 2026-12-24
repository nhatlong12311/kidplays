// pictureBooks supplies the art, Vietnamese and English. Each pair below
// contains the story line and tap prompt for that same illustrated page.
// id | Mandarin | Japanese | Korean | French | Spanish
const studyStories = `
rabbit-0|小兔子午饭想吃胡萝卜。|うさぎさんは、おひるににんじんがたべたいな。|토끼는 점심으로 당근을 먹고 싶어요.|Petit Lapin veut des carottes pour le déjeuner.|Conejito quiere zanahorias para comer.
rabbit-0-ask|篮子在哪里？|かごはどこかな？|바구니가 어디 있을까?|Où est le panier ?|¿Dónde está la cesta?
rabbit-1|一只黄蝴蝶给小兔子带路。|きいろいちょうちょがみちをおしえてくれたよ。|노란 나비가 토끼에게 길을 알려 줘요.|Un papillon jaune lui montre le chemin.|Una mariposa amarilla le enseña el camino.
rabbit-1-ask|找找蝴蝶吧！|ちょうちょをさがしてね！|나비를 찾아 봐!|Trouve le papillon !|¡Busca la mariposa!
rabbit-2|瞧，好大的胡萝卜呀！|わあ、おおきなにんじんだ！|우와, 당근이 정말 커요!|Regarde ces grosses carottes !|¡Mira qué zanahorias tan grandes!
rabbit-2-ask|点一点，数数有几根胡萝卜！|にんじんをタッチして、かぞえよう！|당근을 하나씩 눌러서 세어 봐!|Touche les carottes pour les compter !|¡Toca cada zanahoria para contarlas!
rabbit-3|小兔子和小松鼠一起分享胡萝卜。|うさぎさんはりすさんに、にんじんをわけてあげたよ。|토끼는 다람쥐와 당근을 나눠 먹어요.|Petit Lapin partage ses carottes avec Écureuil.|Conejito comparte las zanahorias con Ardilla.
rabbit-3-ask|点点松鼠，分给它一根吧！|りすさんをタッチしてね！|다람쥐를 눌러서 나눠 줘!|Touche Écureuil pour partager !|¡Toca a Ardilla para compartir!
rabbit-question|你想和谁分享胡萝卜？|だれににんじんをわけてあげたい？|누구와 당근을 나눠 먹고 싶어?|Avec qui partagerais-tu tes carottes ?|¿Con quién compartirías tus zanahorias?

turtle-0|小海龟听见贝壳里传来摇篮曲。|かいがらから、こもりうたがきこえるよ。|아기 거북이가 조개껍데기에서 자장가를 들어요.|Petite Tortue entend une berceuse dans un coquillage.|Tortuguita oye una canción de cuna en una concha.
turtle-0-ask|找找粉色的贝壳！|ピンクのかいがらはどこ？|분홍색 조개껍데기를 찾아 봐!|Trouve le coquillage rose !|¡Busca la concha rosa!
turtle-1|红螃蟹告诉小海龟回家的路。|あかいかにさんが、かえりみちをおしえてくれたよ。|빨간 게가 집으로 가는 길을 알려 줘요.|Le crabe rouge lui montre le chemin du retour.|El cangrejo rojo le muestra el camino a casa.
turtle-1-ask|点点红螃蟹！|あかいかにさんをタッチしてね！|빨간 게를 눌러 봐!|Touche le crabe rouge !|¡Toca el cangrejo rojo!
turtle-2|两只水母照亮了漆黑的大海。|ふたりのくらげさんが、くらいうみをてらしたよ。|해파리 두 마리가 어두운 바다를 밝혀 줘요.|Deux méduses éclairent la mer toute noire.|Dos medusas iluminan el mar oscuro.
turtle-2-ask|点一点这两只水母！|くらげさんをふたりともタッチしてね！|해파리를 둘 다 눌러 봐!|Touche les deux méduses !|¡Toca las dos medusas!
turtle-3|小海龟到家了。宝贝，做个好梦！|おうちについたね。いいゆめをみてね！|아기 거북이가 집에 왔어요. 좋은 꿈 꿔요!|Petite Tortue est rentrée. Fais de beaux rêves !|Tortuguita ya está en casa. ¡Dulces sueños!
turtle-3-ask|抱一抱海龟妈妈吧！|おかあさんがめをだきしめよう！|엄마 거북이를 안아 줘!|Fais un câlin à Maman Tortue !|¡Dale un abrazo a mamá tortuga!
turtle-question|是谁为小海龟照亮了路？|だれがかえりみちをてらしてくれたかな？|누가 거북이의 길을 밝혀 줬을까?|Qui a éclairé le chemin de Petite Tortue ?|¿Quién iluminó el camino de Tortuguita?

kite-0|小梅在红风筝上画了一颗黄星星。|マイはあかいたこに、きいろいほしをかいたよ。|마이는 빨간 연에 노란 별을 그려요.|Maï peint une étoile jaune sur son cerf-volant rouge.|Mai pinta una estrella amarilla en su cometa roja.
kite-0-ask|星星在哪里？|ほしはどこかな？|별이 어디 있을까?|Où est l’étoile ?|¿Dónde está la estrella?
kite-1|风把风筝吹走了！小狗东闻闻，西闻闻。|かぜでたこがとんでいったよ！こいぬがくんくん。|바람에 연이 날아갔어요! 강아지가 킁킁 냄새를 맡아요.|Le vent emporte le cerf-volant ! Le chiot renifle partout.|¡El viento se lleva la cometa! El perrito olfatea por todas partes.
kite-1-ask|找找小狗！|こいぬをさがそう！|강아지를 찾아 봐!|Trouve le chiot !|¡Busca al perrito!
kite-2|风筝卡住了！蓝色的小鸟解开了线。|たこがひっかかった！あおいとりがいとをほどいたよ。|연이 걸렸어요! 파랑새가 실을 풀어 줘요.|Le cerf-volant est coincé ! L’oiseau bleu libère la ficelle.|¡La cometa se enreda! El pájaro azul suelta el hilo.
kite-2-ask|点点蓝色的小鸟！|あおいとりをタッチしてね！|파랑새를 눌러 봐!|Touche l’oiseau bleu !|¡Toca el pájaro azul!
kite-3|小梅抓紧了线，风筝飞得好高！|マイがいとをぎゅっ。たこがたかくあがったよ！|마이가 실을 꼭 잡아요. 연이 높이 날아요!|Maï tient bien la ficelle. Le cerf-volant monte très haut !|Mai sujeta bien el hilo. ¡La cometa vuela muy alto!
kite-3-ask|你能找到风筝吗？|たこはみつかったかな？|연을 찾을 수 있니?|Tu vois le cerf-volant ?|¿Ves la cometa?
kite-question|谁帮忙解开了风筝线？|だれがたこのいとをほどいてくれたかな？|누가 연줄을 풀어 줬을까?|Qui a aidé à libérer le cerf-volant ?|¿Quién ayudó a soltar la cometa?

race-0|小兔说，我们赛跑吧！一，二，三，跑！|かけっこしよう、と、うさぎさん。よーい、どん！|토끼가 말했어요. 우리 달리기하자! 하나, 둘, 셋, 출발!|« Faisons la course ! » dit le lièvre. Un, deux, trois, partez !|La liebre dijo «¡Hagamos una carrera!». Una, dos, tres, ¡ya!
race-0-ask|你能找到乌龟吗？|かめさんはどこかな？|거북이를 찾아볼까?|Tu vois la tortue ?|¿Puedes encontrar a la tortuga?
race-1|小兔跑到了前面，在树下睡着了。|さきにいったうさぎさんは、きのしたですやすや。|앞서 달리던 토끼가 나무 아래에서 잠들었어요.|Le lièvre prit de l’avance et s’endormit sous un arbre.|La liebre se adelantó y se durmió bajo un árbol.
race-1-ask|谁在睡觉？|ねているのはだあれ？|누가 자고 있을까?|Qui dort ?|¿Quién está durmiendo?
race-2|乌龟一步一步往前走。一只蝴蝶飞过。|かめさんは、いっぽずつ。ちょうちょがひらひら。|거북이는 한 걸음씩 걸었어요. 나비가 날아갔어요.|La tortue avançait pas à pas. Un papillon passa.|La tortuga siguió paso a paso. Pasó una mariposa.
race-2-ask|点点蝴蝶。|ちょうちょをタッチしてね。|나비를 눌러 봐.|Touche le papillon.|Toca la mariposa.
race-3|乌龟赢了！小兔为好朋友鼓掌。|かめさんのかち！うさぎさんも、ぱちぱち。|거북이가 이겼어요! 토끼가 친구에게 박수를 쳐 줬어요.|La tortue a gagné ! Le lièvre applaudit son amie.|¡Ganó la tortuga! La liebre aplaudió a su amiga.
race-3-ask|终点的旗子在哪里？|ゴールのはたはどこかな？|결승선의 깃발은 어디 있을까?|Où est le drapeau d’arrivée ?|¿Dónde está la bandera de la meta?
race-question|慢慢走的乌龟是怎么赢的呢？|ゆっくりのかめさんは、どうしてかてたのかな？|느린 거북이가 어떻게 이겼을까?|Comment la tortue a-t-elle gagné malgré sa lenteur ?|¿Cómo ganó la tortuga si era tan lenta?

lion-0|小老鼠不小心吵醒了狮子。对不起！|ねずみくんがライオンをおこしちゃった。ごめんね！|생쥐가 실수로 사자를 깨웠어요. 미안해!|Par mégarde, Souris réveilla Lion. « Pardon ! »|El ratón despertó al león sin querer. ¡Perdón!
lion-0-ask|谁在狮子的鼻子上？|ライオンのはなのうえにいるのはだあれ？|사자 코 위에 누가 있지?|Qui est sur le nez de Lion ?|¿Quién está en la nariz del león?
lion-1|狮子放了小老鼠。小老鼠说，我也会帮你的！|ライオンはにがしてくれたよ。いつかぼくもたすけるね！|사자가 생쥐를 놓아줬어요. 언젠가 나도 도와줄게!|Lion la laissa partir. « Un jour, je t’aiderai ! » dit Souris.|El león lo dejó ir. «¡Un día te ayudaré!», dijo el ratón.
lion-1-ask|点点那只挥动的爪子。|てをふっているよ。タッチしてね。|흔들고 있는 앞발을 눌러 봐.|Touche la patte qui fait coucou.|Toca la patita que saluda.
lion-2|一天，狮子被网困住了。小老鼠咬断了绳子。|あるひ、ライオンがあみに！ねずみくんがなわをかじったよ。|어느 날 사자가 그물에 걸렸어요. 생쥐가 줄을 갉아 끊었어요.|Un jour, Lion fut pris au piège. Souris rongea la corde.|Un día, el león quedó atrapado. El ratón royó la cuerda.
lion-2-ask|找找绳子。|なわをさがしてね。|밧줄을 찾아 봐.|Trouve la corde.|Busca la cuerda.
lion-3|狮子抱住小老鼠。谢谢你，小英雄！|ライオンはねずみくんをぎゅっ。ありがとう、ちいさなヒーロー！|사자가 생쥐를 꼭 안았어요. 고마워, 꼬마 영웅아!|Lion serra Souris dans ses bras. « Merci, petite héroïne ! »|El león abrazó al ratón. ¡Gracias, pequeño héroe!
lion-3-ask|找找爱心。|ハートをさがしてね。|하트를 찾아 봐.|Trouve le cœur.|Busca el corazón.
lion-question|小老鼠是怎么帮狮子的？|ねずみくんは、どうやってライオンをたすけたの？|생쥐는 어떻게 사자를 도왔을까?|Comment Souris a-t-elle aidé Lion ?|¿Cómo ayudó el ratón al león?

crow-0|乌鸦口渴了，终于找到一个水壶！|のどがかわいたからすさん。やっとみずさしをみつけたよ！|목마른 까마귀가 드디어 물병을 찾았어요!|Le corbeau avait soif. Enfin, il trouva une cruche !|El cuervo tenía sed. ¡Por fin encontró una jarra!
crow-0-ask|水壶在哪里？|みずさしはどこかな？|물병이 어디 있을까?|Où est la cruche ?|¿Dónde está la jarra?
crow-1|水太浅了，乌鸦的嘴够不着。|みずはそこにちょっぴり。くちばしがとどかないよ。|물이 너무 적어서 부리가 닿지 않았어요.|L’eau était trop basse. Son bec ne pouvait pas l’atteindre.|Había poca agua. El cuervo no llegaba con el pico.
crow-1-ask|你能指一指水吗？|おみずをゆびさしてね。|물을 가리켜 볼까?|Montre-moi l’eau.|¿Puedes señalar el agua?
crow-2|乌鸦把小石子放进壶里，水慢慢升高了。|こいしをぽとん、ぽとん。みずがだんだんあがってきたよ。|까마귀가 조약돌을 넣자 물이 조금씩 올라왔어요.|Le corbeau y mit des cailloux. L’eau monta doucement.|El cuervo echó piedrecitas. El agua subió poco a poco.
crow-2-ask|数一数地上的三颗小石子。|じめんのみっつのこいしをかぞえよう！|땅에 있는 조약돌 세 개를 세어 봐.|Compte les trois cailloux par terre.|Cuenta las tres piedrecitas del suelo.
crow-3|乌鸦喝到水了！太阳也笑了。|みずがのめたよ！おひさまもにっこり。|이제 물을 마실 수 있어요! 해님도 방긋 웃었어요.|Le corbeau put enfin boire ! Même le soleil souriait.|¡Ya podía beber! Hasta el sol sonreía.
crow-3-ask|点点笑眯眯的太阳。|にっこりおひさまをタッチしてね。|웃는 해님을 눌러 봐.|Touche le soleil qui sourit.|Toca el sol que sonríe.
crow-question|放进小石子以后，水怎么了？|こいしをいれたら、みずはどうなった？|조약돌을 넣자 물이 어떻게 됐을까?|Qu’est-il arrivé à l’eau avec les cailloux ?|¿Qué pasó con el agua al echar las piedrecitas?

starfruit-0|年轻的农夫种了一棵树，结满金黄的杨桃。|わかいおひゃくしょうさんのきに、きんいろのスターフルーツがいっぱい！|젊은 농부가 키운 나무에 노란 스타프루트가 주렁주렁 열렸어요.|L’arbre du jeune fermier était plein de caramboles dorées.|El árbol del joven granjero se llenó de carambolas doradas.
starfruit-0-ask|找找成熟的杨桃。|よくうれたスターフルーツをさがそう！|잘 익은 스타프루트를 찾아 봐.|Trouve la carambole mûre.|Busca la carambola madura.
starfruit-1|神鸟说，吃你一个果子，就还你一块金子。|ふしぎなとりがいったよ。みをひとつたべたら、きんをひとつあげる。|신비한 새가 약속했어요. 열매 하나에 금 한 조각을 줄게요.|« Un morceau d’or par fruit », promit un oiseau magique.|«Una pieza de oro por cada fruta», prometió un ave mágica.
starfruit-1-ask|找找神鸟。|ふしぎなとりはどこかな？|신비한 새를 찾아 봐.|Trouve l’oiseau magique.|Busca el ave mágica.
starfruit-2|神鸟驮他飞到岛上。他只装了一小袋金子。|とりにのってしまへ。きんはちいさなふくろにひとつだけ。|새를 타고 섬에 갔어요. 금은 작은 주머니 하나만큼만 담았어요.|L’oiseau l’emmena sur une île. Il prit un seul petit sac d’or.|El ave lo llevó a una isla. Solo tomó una bolsita de oro.
starfruit-2-ask|点点红色的袋子。|あかいふくろをタッチしてね。|빨간 주머니를 눌러 봐.|Touche le sac rouge.|Toca la bolsa roja.
starfruit-3|回家后，他买来粮食，分给了村里的人。|むらにもどると、おこめをかってみんなにわけたよ。|돌아와서 곡식을 사서 마을 사람들과 나누었어요.|De retour, il acheta du grain et le partagea avec le village.|Al volver, compró grano y lo compartió con todo el pueblo.
starfruit-3-ask|装粮食的篮子在哪里？|おこめのかごはどこかな？|곡식 바구니가 어디 있을까?|Où est le panier de grain ?|¿Dónde está la cesta de grano?
starfruit-question|有一袋金子，你想帮助谁？|きんがひとふくろあったら、だれをたすけたい？|금이 한 자루 있다면 누구를 돕고 싶어?|Qui aiderais-tu avec un sac d’or ?|¿A quién ayudarías con una bolsa de oro?

snail-0|一位老奶奶在荷花池边发现了一只绿色的田螺。|おばあさんが、はすのいけでみどりのたにしをみつけたよ。|할머니가 연꽃이 핀 연못가에서 초록 우렁이를 찾았어요.|Près des lotus, une vieille dame trouva un escargot vert.|Junto al estanque de lotos, una anciana encontró un caracol verde.
snail-0-ask|找找小田螺。|ちいさなたにしはどこ？|작은 우렁이를 찾아 봐.|Trouve le petit escargot.|Busca el caracolito.
snail-1|奶奶把田螺带回家，放进清凉的水缸里。|おうちにつれてかえって、つめたいみずのかめにいれたよ。|집에 데려와 시원한 물이 든 항아리에 넣었어요.|Chez elle, elle le mit dans une jarre d’eau fraîche.|Lo llevó a casa y lo puso en una tinaja de agua fresca.
snail-1-ask|你能找到水缸吗？|みずがめをさがしてね。|항아리를 찾을 수 있니?|Tu vois la jarre ?|¿Ves la tinaja?
snail-2|仙女从螺壳里走出来，给奶奶做了米饭。|からからようせいがでてきて、ごはんをたいてくれたよ。|껍데기에서 선녀가 나와 할머니께 밥을 지어 드렸어요.|Une fée sortit de la coquille et lui prépara du riz.|Un hada salió del caparazón y le preparó arroz.
snail-2-ask|那碗米饭在哪里？|ごはんのおちゃわんはどこかな？|밥그릇이 어디 있을까?|Où est le bol de riz ?|¿Dónde está el cuenco de arroz?
snail-3|奶奶说，和我住在一起吧。她们成了一家人。|いっしょにくらそうよ。ふたりはかぞくになったよ。|우리 같이 살자꾸나. 둘은 가족이 되었어요.|« Reste avec moi », dit la dame. Elles devinrent une famille.|«Quédate conmigo», dijo la anciana. Se hicieron una familia.
snail-3-ask|点点荷花。|はすのはなをタッチしてね。|연꽃을 눌러 봐.|Touche la fleur de lotus.|Toca la flor de loto.
snail-question|你能为奶奶做点什么呢？|おばあさんに、なにをしてあげたい？|할머니를 어떻게 도와드릴 수 있을까?|Comment pourrais-tu aider Mamie ?|¿Cómo podrías ayudar a la abuela?

melon-0|小岛上，一只鸟在农夫身边掉下了一粒种子。|しまにすむおひゃくしょうさんのそばに、とりがたねをおとしたよ。|섬에 사는 농부 곁에 새가 씨앗 하나를 떨어뜨렸어요.|Sur une île, un oiseau lâcha une graine près d’un fermier.|En una isla, un pájaro dejó caer una semilla junto a un granjero.
melon-0-ask|找找蓝色的小鸟。|あおいとりをさがそう！|파랑새를 찾아 봐.|Trouve l’oiseau bleu.|Busca el pájaro azul.
melon-1|农夫种下种子，浇了水。小芽冒出来了！|たねをまいて、みずをあげたよ。ちいさなめがでた！|씨앗을 심고 물을 줬어요. 새싹이 쏙 나왔어요!|Il planta la graine et l’arrosa. Une pousse apparut !|Plantó la semilla y la regó. ¡Salió un brote!
melon-1-ask|找找小芽。|ちいさなめはどこかな？|작은 새싹을 찾아 봐.|Trouve la petite pousse.|Busca el brotecito.
melon-2|藤蔓爬过沙地，结出了圆圆的西瓜。|つるがすなのうえにのびて、まるいすいかができたよ。|줄기가 모래 위로 뻗고 동그란 수박이 열렸어요.|La tige courut sur le sable. Des pastèques rondes apparurent.|El tallo creció sobre la arena. Salieron sandías redondas.
melon-2-ask|点一点，数数有几个西瓜。|すいかをタッチしてかぞえよう！|수박을 눌러서 세어 봐.|Touche les pastèques pour les compter.|Toca las sandías y cuéntalas.
melon-3|西瓜真甜！帆船把西瓜送到了远方。|あまいすいかを、ヨットがとおくまではこんだよ。|달콤한 수박을 돛단배가 멀리까지 실어 날랐어요.|Un voilier emporta les pastèques bien sucrées au loin.|Un velero llevó las dulces sandías a tierras lejanas.
melon-3-ask|帆船在哪里？|ヨットはどこかな？|돛단배가 어디 있을까?|Où est le voilier ?|¿Dónde está el velero?
melon-question|小小的种子需要什么才能长大？|ちいさなたねがそだつには、なにがいるかな？|작은 씨앗이 자라려면 무엇이 필요할까?|De quoi une petite graine a-t-elle besoin pour pousser ?|¿Qué necesita una semillita para crecer?

pigs-0|三只小猪出发去盖房子。|さんびきのこぶたが、おうちをたてにでかけたよ。|아기 돼지 삼 형제가 집을 지으러 길을 나섰어요.|Trois petits cochons partirent bâtir leurs maisons.|Tres cerditos salieron a construir sus casas.
pigs-0-ask|点一点，数数有几只小猪。|こぶたをタッチしてかぞえよう！|아기 돼지를 눌러서 세어 봐.|Touche les cochons pour les compter.|Toca los cerditos y cuéntalos.
pigs-1|一只用稻草，一只用树枝，还有一只用砖头。|わらのおうち、きのおうち、レンガのおうちができたよ。|하나는 짚으로, 하나는 나뭇가지로, 하나는 벽돌로 지었어요.|L’un choisit la paille, l’autre le bois et le dernier les briques.|Uno usó paja, otro usó palos y el último usó ladrillos.
pigs-1-ask|找找红砖房。|あかいレンガのおうちはどこかな？|빨간 벽돌집을 찾아 봐.|Trouve la maison en briques rouges.|Busca la casa de ladrillos rojos.
pigs-2|大灰狼吹走了稻草和树枝。砖房纹丝不动！|おおかみがふうっ！わらもきもとんだけど、レンガはへいき！|늑대가 짚과 나뭇가지를 날려 버렸어요. 벽돌집은 끄떡없었죠!|Le loup souffla. Paille et bois s’envolèrent. Les briques tinrent bon !|El lobo sopló y volaron la paja y los palos. ¡Los ladrillos resistieron!
pigs-2-ask|谁在用力吹气？|ふうふうふいているのはだあれ？|누가 입김을 불고 있을까?|Qui souffle si fort ?|¿Quién sopla tan fuerte?
pigs-3|狼走了。小猪们在砖房里一起喝热汤。|おおかみはかえったよ。みんなであったかいスープをのんだよ。|늑대가 떠났어요. 돼지들은 벽돌집에서 따뜻한 수프를 나눠 먹었어요.|Le loup s’en alla. Les cochons partagèrent une soupe bien chaude.|El lobo se fue. Los cerditos compartieron una sopa calentita.
pigs-3-ask|找找煮汤的锅。|スープのおなべをさがそう！|수프 냄비를 찾아 봐.|Trouve la marmite de soupe.|Busca la olla de sopa.
pigs-question|哪座房子保护了三只小猪？|さんびきのこぶたをまもったのは、どのおうち？|어느 집이 돼지 삼 형제를 지켜 줬을까?|Quelle maison a protégé les trois cochons ?|¿Qué casa protegió a los tres cerditos?

ella-0|灰姑娘一边扫院子，一边想着去参加舞会。|シンデレラはにわをはきながら、ぶとうかいにいきたいなとおもったよ。|신데렐라는 마당을 쓸며 무도회에 갈 꿈을 꾸었어요.|En balayant la cour, Cendrillon rêvait d’aller au bal.|Cenicienta barría el patio y soñaba con ir al baile.
ella-0-ask|找找扫帚。|ほうきはどこかな？|빗자루를 찾아 봐.|Trouve le balai.|Busca la escoba.
ella-1|仙女一挥魔杖，南瓜变成了马车！|ようせいがつえをふると、かぼちゃがばしゃになったよ！|요정이 지팡이를 흔들자 호박이 마차로 변했어요!|La fée agita sa baguette. Une citrouille devint un carrosse !|El hada agitó su varita. ¡Una calabaza se convirtió en carroza!
ella-1-ask|你能找到南瓜吗？|かぼちゃをさがしてね。|호박을 찾을 수 있니?|Tu vois la citrouille ?|¿Ves la calabaza?
ella-2|半夜十二点，灰姑娘急着回家，掉了一只鞋。|よなかのじゅうにじ。いそいでかえって、くつをかたほうおとしたよ。|밤 열두 시, 신데렐라는 서둘러 집에 가다가 구두 한 짝을 잃어버렸어요.|À minuit, Cendrillon rentra en courant et perdit une pantoufle.|A medianoche, Cenicienta corrió a casa y perdió un zapatito.
ella-2-ask|那只鞋在哪里？|くつをみつけられるかな？|구두가 어디 있을까?|Tu vois la pantoufle ?|¿Encuentras el zapatito?
ella-3|王子找到了灰姑娘。鞋子穿上正合适！|おうじさまがシンデレラをみつけたよ。くつはぴったり！|왕자님이 신데렐라를 찾았어요. 구두가 꼭 맞았어요!|Le prince retrouva Cendrillon. La pantoufle lui allait si bien !|El príncipe encontró a Cenicienta. ¡El zapatito le quedaba perfecto!
ella-3-ask|王冠在哪里？|おうかんはどこかな？|왕관이 어디 있을까?|Où est la couronne ?|¿Dónde está la corona?
ella-question|你想把南瓜变成什么呢？|かぼちゃをなににかえてみたい？|호박을 무엇으로 바꾸고 싶어?|En quoi transformerais-tu une citrouille ?|¿En qué convertirías una calabaza?

hood-0|小红帽和妈妈给外婆送蛋糕。|あかずきんちゃんとおかあさんは、おばあちゃんにケーキをとどけにいったよ。|빨간 모자는 엄마와 함께 할머니께 케이크를 드리러 갔어요.|Le Petit Chaperon rouge et sa maman portaient un gâteau à Mamie.|Caperucita y su mamá llevaban un pastel a la abuela.
hood-0-ask|你能找到篮子吗？|かごはどこかな？|바구니를 찾을 수 있니?|Tu vois le panier ?|¿Ves la cesta?
hood-1|树林里，一只狼给小红帽指了一条近路。|もりでおおかみが、ちかみちをおしえたよ。|숲에서 늑대가 빨간 모자에게 지름길을 알려 줬어요.|Dans les bois, un loup leur montra un raccourci.|En el bosque, un lobo les enseñó un atajo.
hood-1-ask|谁的耳朵尖尖的？|みみがとがっているのはだあれ？|누구의 귀가 뾰족할까?|Qui a les oreilles pointues ?|¿Quién tiene las orejas puntiagudas?
hood-2|不用了，谢谢！小红帽牵着妈妈的手，沿着原路走。|いいえ、けっこうです。おかあさんとてをつないで、いつものみちをいったよ。|괜찮아요! 빨간 모자는 엄마 손을 꼭 잡고 원래 길로 갔어요.|« Non merci ! » Elle prit la main de sa maman et resta sur le chemin.|«¡No, gracias!» Tomó la mano de mamá y siguió por el camino.
hood-2-ask|找找外婆的小屋。|おばあちゃんのおうちをさがそう！|할머니 댁을 찾아 봐.|Trouve la maison de Mamie.|Busca la casita de la abuela.
hood-3|外婆抱了抱小红帽。大家一起吃蛋糕。|おばあちゃんがぎゅっとだっこ。みんなでケーキをたべたよ。|할머니가 빨간 모자를 안아 줬어요. 다 같이 케이크를 먹었어요.|Mamie la serra dans ses bras. Puis elles partagèrent le gâteau.|La abuela abrazó a Caperucita. Todas compartieron el pastel.
hood-3-ask|点点蛋糕。|ケーキをタッチしてね。|케이크를 눌러 봐.|Touche le gâteau.|Toca el pastel.
hood-question|如果迷路了，你可以找谁帮忙？|まいごになったら、だれにたすけてもらう？|길을 잃으면 누구에게 도움을 청할 수 있을까?|Qui pourrait t’aider si tu perdais ton chemin ?|¿Quién podría ayudarte si te perdieras?

end|故事讲完了。再听一遍好吗？|おしまい。もういちどよむ？|이야기가 끝났어. 한 번 더 읽을까?|C’est la fin. On le relit ?|Fin. ¿Lo leemos otra vez?
word-turtle|海龟妈妈|かめのおかあさん|엄마 거북이|Maman Tortue|mamá tortuga
word-bird|蓝色的小鸟|あおいとり|파랑새|l’oiseau bleu|el pájaro azul
word-dog|小狗|こいぬ|강아지|le chiot|el perrito
word-tortoise|乌龟|かめ|거북이|la tortue|la tortuga
word-hare|野兔|のうさぎ|산토끼|le lièvre|la liebre
word-mouse|小老鼠|ねずみ|생쥐|la souris|el ratón
word-paw|爪子|まえあし|앞발|la patte|la pata
word-rope|绳子|なわ|밧줄|la corde|la cuerda
word-heart-shape|爱心|ハート|하트|le cœur|el corazón
word-jug|水壶|みずさし|물병|la cruche|la jarra
word-starfruit|杨桃|スターフルーツ|스타프루트|la carambole|la carambola
word-golden-bird|神鸟|ふしぎなとり|신비한 새|l’oiseau magique|el ave mágica
word-bag|袋子|ふくろ|주머니|le sac|la bolsa
word-snail|田螺|たにし|우렁이|l’escargot|el caracol
word-jar|水缸|みずがめ|항아리|la jarre|la tinaja
word-rice|一碗米饭|ごはんのおちゃわん|밥그릇|le bol de riz|el cuenco de arroz
word-lotus|荷花|はすのはな|연꽃|la fleur de lotus|la flor de loto
word-sprout|小芽|め|새싹|la pousse|el brote
word-boat|帆船|ヨット|돛단배|le voilier|el velero
word-brick-house|砖房|レンガのおうち|벽돌집|la maison en briques|la casa de ladrillos
word-wolf|狼|おおかみ|늑대|le loup|el lobo
word-soup|一锅汤|スープのおなべ|수프 냄비|la marmite de soupe|la olla de sopa
word-broom|扫帚|ほうき|빗자루|le balai|la escoba
word-pumpkin|南瓜|かぼちゃ|호박|la citrouille|la calabaza
word-slipper|水晶鞋|ガラスのくつ|유리 구두|la pantoufle de verre|el zapatito de cristal
word-crown|王冠|おうかん|왕관|la couronne|la corona
word-cottage|外婆的小屋|おばあちゃんのおうち|할머니 댁|la maison de Mamie|la casita de la abuela
word-cake|蛋糕|ケーキ|케이크|le gâteau|el pastel
`;

// Most single picture taps reuse the corresponding vocabulary clip.
function studyBookScript(code) {
  const rows = studyColumn(studyStories,code,studyColumns.filter(key=>key!=='vi'));
  return Object.fromEntries(Object.entries(rows).map(([key,value])=>['story-'+key,value]));
}

// Narration coverage is explicit. Every story has captions. Never offer a
// standalone spoken edition unless all four pages and their prompts exist.
const storyRecordings = {
  zh: {rabbit:['0','1','1-ask']},
  ko: {rabbit:['0','0-ask','1','1-ask']},
  ja: {rabbit:true,turtle:true,kite:true,race:true},
  fr: {rabbit:true,turtle:true,kite:true,race:'pages'},
  es: {rabbit:true,turtle:true,kite:true,race:'pages'}
};
function studyRecording(code,key) {
  if (!key.startsWith('story-')) return true;
  const [,book,...parts]=key.split('-');
  const coverage=storyRecordings[code]?.[book];
  const line=parts.join('-');
  return coverage===true || (coverage==='pages' && line!=='question') ||
    (Array.isArray(coverage) && coverage.includes(line));
}
