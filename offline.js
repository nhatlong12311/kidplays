(() => {
  // The single-file export already includes the entire app.
  if(location.protocol==='file:' || !document.currentScript?.src)return;
  const panel=document.querySelector('#offline-state');
  const label=document.querySelector('#offline-label');
  const note=document.querySelector('#offline-note');
  const bar=document.querySelector('#offline-progress');
  const retry=document.querySelector('#offline-retry');
  const flash=document.querySelector('#offline-flash');
  const gear=document.querySelector('.settings');
  const installed=matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  let registration, starting=false, hideTimer, waiting, retained=false;
  panel.hidden=false;

  function show(state,progress=0){
    const was=panel.dataset.state;
    const ready=state==='ready', saving=state==='saving';
    const trouble=state==='error' || state==='update-failed';
    const title={
      checking:'Đang kiểm tra bản ngoại tuyến…',
      saving:'Đang lưu để chơi ngoại tuyến · '+progress+'%',
      ready:'Sẵn sàng chơi ngoại tuyến',
      error:'Chưa lưu đủ để chơi ngoại tuyến',
      'update-failed':'Bản đã lưu vẫn chơi được',
      unsupported:'Trình duyệt chưa hỗ trợ lưu ngoại tuyến'
    }[state];
    if(!title)return;
    panel.dataset.state=state;
    gear.dataset.offline=state;
    label.textContent=title;
    note.textContent=ready?(installed?'Bé có thể mở TinyTalk ngay cả khi tắt Wi-Fi.':
      'Nếu thêm vào Màn hình chính, hãy mở biểu tượng khi có mạng và đợi dấu tích xanh trong ứng dụng.'):
      trouble?'Kiểm tra kết nối và dung lượng trống, rồi thử lại.':
      state==='unsupported'?'Hãy mở đường dẫn TinyTalk bằng Safari.':'Giữ ứng dụng mở và kết nối mạng trong lần tải này.';
    retry.hidden=!trouble;
    retry.disabled=false;
    bar.hidden=!saving;
    bar.value=progress;
    if(state==='checking' || (ready && was==='ready'))return;
    clearTimeout(waiting);
    clearTimeout(hideTimer);
    if(saving || trouble || (ready && was==='saving')){
      flash.textContent=trouble?'Chưa tải xong · Mở Cài đặt để thử lại':title;
      flash.hidden=false;
      flash.dataset.state=state;
      if(!saving)hideTimer=setTimeout(()=>flash.hidden=true,6500);
    }else if(!ready)flash.hidden=true;
    if(ready && installed && !retained && navigator.storage?.persist){
      retained=true;
      navigator.storage.persist().catch(()=>{});
    }
  }
  if(!('serviceWorker' in navigator) || !isSecureContext){
    show('unsupported');return;
  }
  const sw=navigator.serviceWorker;
  function check(){
    if(sw.controller?.scriptURL===new URL('./sw.js',location.href).href){
      if(registration?.installing)return true;
      sw.controller.postMessage({type:'tinytalk-check'});
      return true;
    }
    return false;
  }
  sw.addEventListener('message',event=>{
    if(event.data?.type!=='tinytalk-offline')return;
    const {state,progress}=event.data;
    if(state==='ready' && (!sw.controller || event.source!==sw.controller || registration?.installing))return;
    show(state,progress);
  });
  sw.addEventListener('controllerchange',check);
  async function setup(){
    if(starting)return;
    const retryUpdate=panel.dataset.state==='update-failed' && !!sw.controller;
    starting=true;
    show('checking');
    retry.disabled=true;
    clearTimeout(waiting);
    waiting=setTimeout(()=>{if(!check())show('error');},60000);
    const controlled=retryUpdate || check();
    try {
      registration=await sw.register('./sw.js',{scope:'./',updateViaCache:'none'});
      // The previous release can still answer "ready" after an interrupted
      // upgrade. Ask the browser to fetch the newer worker again on retry.
      if(retryUpdate && !registration.installing && !registration.waiting)await registration.update();
      const worker=registration.installing;
      if(worker){
        if(panel.dataset.state==='checking')show('saving');
        // Stop watching after installation. A later upgrade will retire this
        // worker normally, and that must not flash a failure on screen.
        worker.addEventListener('statechange',()=>{
          if(worker.state==='redundant' && !registration.installing)show(sw.controller?'update-failed':'error');
        },{once:true});
      }else if(retryUpdate || !controlled)check();
      if(!controlled)sw.ready.then(check);
    }catch{
      if(retryUpdate)show('update-failed');
      else if(!check())show('error');
    }finally{starting=false;}
  }
  function resume(){
    const state=panel.dataset.state;
    if(state==='error'||state==='update-failed')setup();
    else if(!registration?.installing)check();
  }
  retry.addEventListener('click',setup);
  window.addEventListener('online',resume);
  window.addEventListener('pageshow',event=>{if(event.persisted)resume();});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)resume();});
  setup();
})();
