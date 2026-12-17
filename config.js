/* liest die Twitch-Anmeldung aus dem Dashboard (gleicher Browser, gleiche Seite) */
window.SS_CFG=(()=>{let c={};try{c=JSON.parse(localStorage.getItem('ss.tw')||'{}')||{}}catch{}
  if(c.exp&&c.exp<Date.now())c.token=null;
  return{login:c.login||'',clientId:c.clientId||'',uid:c.userId||'',token:c.token||''}})();
