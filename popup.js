/* shared by the chat and chatter popup windows */
window.SS={
  color(n,c){return /^#[0-9a-f]{6}$/i.test(c||'')?c:`hsl(${[...String(n)].reduce((h,ch)=>h*31+ch.charCodeAt(0)>>>0,7)%360} 80% 70%)`},
  badges(b){const B={broadcaster:['b','Streamer'],moderator:['m','Mod'],vip:['v','VIP'],subscriber:['s','Sub']};
    return String(b||'').split(',').map(x=>x.split('/')[0]).filter(k=>B[k]).map(k=>{const e=document.createElement('span');e.className='bd '+B[k][0];e.textContent=B[k][1];return e})},
  row(box,m,max){const p=document.createElement('p');if(m.mid)p.dataset.mid=m.mid;if(m.uid)p.dataset.uid=m.uid;
    const t=document.createElement('time');const d=new Date(m.at);t.textContent=String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');
    const n=document.createElement('button');n.type='button';n.className='nm';n.textContent=m.name;n.style.color=SS.color(m.name,m.color);n.dataset.uid=m.uid;n.dataset.login=m.login;
    p.append(t,...SS.badges(m.badges),n,document.createTextNode(': '+m.text));
    const near=box.scrollHeight-box.scrollTop-box.clientHeight<60;box.append(p);while(box.children.length>max)box.firstChild.remove();if(near)box.scrollTop=box.scrollHeight},
  clearMark(c){const sel=c.mid?`p[data-mid="${CSS.escape(c.mid)}"]`:c.uid?`p[data-uid="${CSS.escape(c.uid)}"]`:'';if(sel)document.querySelectorAll(sel).forEach(e=>e.classList.add('gone'))},
  irc(login,h){const ch=String(login||'').toLowerCase().replace(/[^a-z0-9_]/g,'');if(!ch){h.status('Kein Kanal verbunden');return}
    const go=()=>{const ws=new WebSocket('wss://irc-ws.chat.twitch.tv:443');
      ws.onopen=()=>{ws.send('CAP REQ :twitch.tv/tags twitch.tv/commands');ws.send('PASS SCHMOOPIIE');ws.send('NICK justinfan'+(10000+Math.random()*89999|0));ws.send('JOIN #'+ch)};
      ws.onmessage=ev=>String(ev.data).split('\r\n').forEach(l=>{if(!l)return;
        if(l.startsWith('PING')){ws.send('PONG :tmi.twitch.tv');return}
        if(/ 366 /.test(l)){h.status('verbunden');return}
        const cl=/^(?:@(\S+) )?:tmi\.twitch\.tv CLEAR(CHAT|MSG) #\w+/.exec(l);
        if(cl){const tg=Object.fromEntries((cl[1]||'').split(';').map(kv=>kv.split('=')));h.clear(cl[2]==='MSG'?{mid:tg['target-msg-id']}:{uid:tg['target-user-id']});return}
        const m=/^(?:@(\S+) )?:(\w+)!\S+ PRIVMSG #\w+ :(.*)$/.exec(l);if(!m)return;
        const tg=Object.fromEntries((m[1]||'').split(';').map(kv=>kv.split('=')));let text=m[3];const a=/^\u0001ACTION (.*)\u0001$/.exec(text);if(a)text=a[1];
        h.msg({at:new Date().toISOString(),uid:tg['user-id']||'',login:m[2],name:(tg['display-name']||m[2]).replace(/\\s/g,' '),color:tg.color||'',badges:tg.badges||'',mid:tg.id||'',text})});
      ws.onclose=()=>{h.status('getrennt, verbinde neu …');setTimeout(go,5000)}};
    go()}
};
