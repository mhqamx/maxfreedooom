(async () => {
  const root=document.querySelector('.ios-lite-download');if(!root)return;
  const tabs=[...root.querySelectorAll('[role="tab"]')];
  function select(tab,focus=false){
    for(const item of tabs){const active=item===tab;item.setAttribute('aria-selected',String(active));item.tabIndex=active?0:-1;document.getElementById(item.getAttribute('aria-controls')).hidden=!active}
    if(focus)tab.focus();
  }
  tabs.forEach((tab,index)=>{
    tab.addEventListener('click',()=>select(tab));
    tab.addEventListener('keydown',event=>{
      let next;if(event.key==='ArrowRight')next=(index+1)%tabs.length;else if(event.key==='ArrowLeft')next=(index+tabs.length-1)%tabs.length;else if(event.key==='Home')next=0;else if(event.key==='End')next=tabs.length-1;else return;
      event.preventDefault();select(tabs[next],true);
    });
  });
  const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  function fromHash(){if(location.hash==='#ios-lite')select(tabs[1]);else if(location.hash==='#download'||location.hash==='#download-android')select(tabs[0])}
  select(tabs[location.hash==='#ios-lite'||(ios&&!['#download','#download-android'].includes(location.hash))?1:0]);
  window.addEventListener('hashchange',fromHash);
  function qr(id,url,label){const node=document.getElementById(id);try{const code=qrcode(0,'M');code.addData(url);code.make();node.innerHTML=code.createSvgTag({cellSize:6,margin:24,scalable:true,alt:label})}catch{node.textContent='二维码暂不可用，请使用下方链接。'}}
  const apk=document.getElementById('download-apk');qr('android-download-code',apk.href,'扫码下载 Android APK');
  const wechat=/MicroMessenger/i.test(navigator.userAgent);document.getElementById('download-wechat').hidden=!wechat;
  apk.addEventListener('click',event=>{
    const status=document.getElementById('android-download-status');
    if(ios){event.preventDefault();select(tabs[1],true);return}
    if(wechat){event.preventDefault();status.textContent='请先在系统浏览器中打开本页，再下载 APK。';return}
    status.textContent='已发起下载，请查看浏览器下载列表，完成后打开 APK 安装。';
  });
  let url='https://maxfreedooom.cn/app/';
  if(!['maxfreedooom.cn','www.maxfreedooom.cn'].includes(location.hostname)){
    try{
      const response=await fetch('./ios-lite-local.json',{cache:'no-store'});if(!response.ok)throw Error();
      const config=await response.json(),parsed=new URL(config.appURL);
      if(config.mode!=='lan'||parsed.protocol!=='http:'||parsed.username||parsed.password||parsed.pathname!=='/app/'||! /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(parsed.hostname))throw Error();
      url=parsed.href;const note=document.getElementById('ios-lite-local');note.hidden=false;note.textContent='局域网测试：iPhone 与电脑连接同一 Wi-Fi，保持电脑开启。Android APK 仍使用本站正式下载地址。';
    }catch{/* Unconfigured local previews use the working public entry. */}
  }
  document.getElementById('ios-lite-open').href=url;
  document.getElementById('ios-lite-install').href=new URL('install.html',url).href;
  const address=document.getElementById('ios-lite-address');address.href=url;address.textContent=url.replace(/^https?:\/\//,'');
  qr('ios-lite-code',url,'扫码打开 iOS 轻量版');
})();
