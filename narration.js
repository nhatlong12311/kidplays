// Shared by the home tour, Sao, Today and activities. The English teaching
// material and the reader's own language controls are independent of this.
const guideLanguages = {
  vi: {label:'Tiếng Việt', locale:'vi-VN', suffix:''},
  en: {label:'English', locale:'en-US', suffix:'-en'}
};
const guideLines = {
  'sao-hello':   {vi:'Chào con! Chạm vào hình để nghe nhé!', en:'Hi there! Tap a picture to hear the word.'},
  'sao-play':    {vi:'Giỏi quá! Mình cùng tìm hình nhé!', en:'Great! Let’s find the pictures together.'},
  'sao-today':   {vi:'Hôm nay mình cùng ôn lại nhé!', en:'Let’s practice together today!'},
  'sao-together':{vi:'Con nói cùng mình nhé!', en:'Can you say it with me?'},
  'sao-replay':  {vi:'Con chạm vào loa để nghe lại nhé!', en:'Tap the speaker to listen again.'},
  'sao-listen':  {vi:'Mình nghe lại nhé!', en:'Let’s listen again.'},
  'sao-again':   {vi:'Mình thử lại nhé!', en:'Let’s try again!'},
  'sao-bravo':   {vi:'Hoan hô! Con được ba ngôi sao rồi!', en:'Hooray! You earned three stars!'},
  'sao-review':  {vi:'Chạm vào hình và nói cùng mình nhé!', en:'Tap a picture and say the word with me.'},
  'park-hello':  {vi:'Chào con! Mình cùng chọn một trò chơi nhé!', en:'Hello, little friend! Let’s pick a game.'},
  'park-learn':  {vi:'Bé học từ mới.', en:'Learn new words.'},
  'park-games':  {vi:'Bé chơi trò chơi.', en:'Play games.'},
  'park-draw':   {vi:'Bé vẽ tranh.', en:'Draw a picture.'},
  'park-today':  {vi:'Ôn từ hôm nay.', en:'Practice today.'},
  'park-mind':   {vi:'Trò chơi tư duy.', en:'Thinking games.'},
  'park-numbers':{vi:'Bé học toán.', en:'Play with numbers.'},
  'park-friend': {vi:'Chăm sóc bạn nhỏ.', en:'Meet a pet.'},
  'park-tales':  {vi:'Cùng nghe kể chuyện!', en:'Story time.'},
  'park-think':  {vi:'Con thích trò nào? Chọn một hình nhé!', en:'Which game would you like? Tap a picture.'},
  'park-math':   {vi:'Mình cùng chơi với các con số nhé!', en:'Let’s play with numbers!'},
  'park-memory': {vi:'Lật hai thẻ để tìm hai hình giống nhau nhé!', en:'Turn over two cards. Can you find a pair?'},
  'park-pattern':{vi:'Hình nào tiếp theo nhỉ?', en:'Which shape comes next?'},
  'park-odd':    {vi:'Hình nào khác nhóm với các hình còn lại?', en:'Which picture doesn’t belong?'},
  'park-missing':{vi:'Con nhớ các hình này nhé! Nhớ rồi thì chạm vào mắt.', en:'Remember the pictures. Tap the eye when you’re ready.'},
  'park-lost':   {vi:'Hình nào vừa biến mất nhỉ?', en:'Which picture is missing?'},
  'park-shadow': {vi:'Bóng này là của bạn nào nhỉ?', en:'Whose shadow is this?'},
  'park-sequence':{vi:'Con nhìn và nghe, rồi chạm theo thứ tự nhé!', en:'Watch and listen. Then tap in the same order.'},
  'park-your-turn':{vi:'Đến lượt con rồi!', en:'Now it’s your turn!'},
  'park-count':  {vi:'Chạm vào từng hình để đếm, rồi chọn số đúng nhé!', en:'Tap each picture to count. Then choose the number.'},
  'park-collect-1':{vi:'Con hái giúp mình một quả táo nhé!', en:'Can you put one apple in the basket?'},
  'park-collect-2':{vi:'Con hái giúp mình hai quả táo nhé!', en:'Can you put two apples in the basket?'},
  'park-collect-3':{vi:'Con hái giúp mình ba quả táo nhé!', en:'Can you put three apples in the basket?'},
  'park-collect-4':{vi:'Con hái giúp mình bốn quả táo nhé!', en:'Can you put four apples in the basket?'},
  'park-collect-5':{vi:'Con hái giúp mình năm quả táo nhé!', en:'Can you put five apples in the basket?'},
  'park-collect-6':{vi:'Con hái giúp mình sáu quả táo nhé!', en:'Can you put six apples in the basket?'},
  'park-collect-7':{vi:'Con hái giúp mình bảy quả táo nhé!', en:'Can you put seven apples in the basket?'},
  'park-collect-8':{vi:'Con hái giúp mình tám quả táo nhé!', en:'Can you put eight apples in the basket?'},
  'park-collect-9':{vi:'Con hái giúp mình chín quả táo nhé!', en:'Can you put nine apples in the basket?'},
  'park-collect-10':{vi:'Con hái giúp mình mười quả táo nhé!', en:'Can you put ten apples in the basket?'},
  'park-check':  {vi:'Đủ rồi thì chạm vào dấu tích nhé!', en:'Tap the check mark when you’re done.'},
  'park-more':   {vi:'Bên nào có nhiều quả hơn?', en:'Which side has more fruit?'},
  'park-less':   {vi:'Bên nào có ít quả hơn?', en:'Which side has less fruit?'},
  'park-plus':   {vi:'Có tất cả bao nhiêu bạn?', en:'How many friends are there in all?'},
  'park-minus':  {vi:'Còn lại bao nhiêu bạn?', en:'How many friends are left?'},
  'park-great':  {vi:'Giỏi quá! Con làm được rồi!', en:'Great job! You did it!'},
  'park-pet':    {vi:'Con chọn một người bạn nhé!', en:'Choose a little friend.'},
  'park-room':   {vi:'Chạm vào đồ vật để chăm sóc bạn nhé!', en:'Tap an item to take care of your friend.'},
  'park-room-place':{vi:'Ngôi nhà.', en:'At home.'},
  'park-garden-place':{vi:'Khu vườn.', en:'In the garden.'},
  'park-beach-place':{vi:'Bãi biển.', en:'At the beach.'},
  'park-books':  {vi:'Con muốn nghe chuyện gì nào?', en:'Which story would you like to hear?'},
  'park-originals':{vi:'Những câu chuyện của bé.', en:'Little adventures.'},
  'park-fables': {vi:'Truyện ngụ ngôn.', en:'Animal fables.'},
  'park-classics':{vi:'Truyện cổ tích.', en:'Fairy tales.'},
  'park-folklore':{vi:'Truyện dân gian Việt Nam.', en:'Tales from Vietnam.'},
  'park-story-end':{vi:'Hết truyện rồi. Mình kể lại nhé!', en:'The end. Shall we read it again?'}
};

const narrator = (() => {
  const language=document.getElementById('guide-language');
  const voice=document.getElementById('vi-voice');
  for (const [id,{label}] of Object.entries(guideLanguages)) language.add(new Option(label,id));
  for (const select of [language,voice]) {
    const key='tinytalk.'+select.id;
    try {
      const value=localStorage.getItem(key);
      if ([...select.options].some(o=>o.value===value)) select.value=value;
    } catch {}
    select.addEventListener('change',()=>{
      try { localStorage.setItem(key,select.value); } catch {}
    });
  }
  function clip(stem,text,lang) {
    const suffix=lang==='vi' && voice.value==='north'?'-north':'';
    return {src:'voice/'+stem+suffix+'.mp3',text,lang:guideLanguages[lang].locale};
  }
  function line(key,lang=language.value) {
    return clip(key+guideLanguages[lang].suffix,guideLines[key][lang],lang);
  }
  return {clip,line};
})();
const saoLine=id=>narrator.line('sao-'+id);
const parkLine=id=>narrator.line('park-'+id);
