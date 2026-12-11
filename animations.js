/* Load after style.css */
.scroll-progress{
  position:fixed;top:0;left:0;width:100%;height:3px;
  background:linear-gradient(90deg,var(--accent),var(--green));
  transform:scaleX(0);transform-origin:0 50%;z-index:1100;
  pointer-events:none;
}
.net-bg{
  position:absolute;top:0;left:50%;width:100vw;height:100%;
  transform:translateX(-50%);z-index:-1;pointer-events:none;
  -webkit-mask-image:linear-gradient(to bottom,#000 65%,transparent);
  mask-image:linear-gradient(to bottom,#000 65%,transparent);
}
.terminal{
  background:#070b14;border:1px solid var(--line);border-radius:12px;
  overflow:hidden;box-shadow:0 20px 50px rgba(0,0,0,.35);
}
.term-bar{display:flex;align-items:center;gap:.4rem;padding:.65rem .9rem;border-bottom:1px solid var(--line);background:var(--surface)}
.term-bar i{width:9px;height:9px;border-radius:50%;background:#ff5f57}
.term-bar i:nth-child(2){background:#febc2e}.term-bar i:nth-child(3){background:#28c840}
.term-bar span{margin-left:.55rem;font:.72rem var(--mono);color:var(--muted)}
.term-body{font:.76rem/1.7 var(--mono);padding:1rem;height:13rem;overflow:hidden;white-space:pre-wrap;overflow-wrap:anywhere;color:var(--muted)}
.term-body .cmd{color:var(--text)}.term-body .cmd::before{content:'$ ';color:var(--green)}
.term-body .ok{color:var(--green)}.term-body .out{color:#9aa8c2}
.term-body .typing::after{content:'▋';color:var(--accent);animation:term-blink 1s steps(1) infinite}
@keyframes term-blink{50%{opacity:0}}
.lab-list li{animation:lab-rise .45s ease both}
.lab-list li:nth-child(2){animation-delay:.12s}.lab-list li:nth-child(3){animation-delay:.24s}.lab-list li:nth-child(4){animation-delay:.36s}
@keyframes lab-rise{from{opacity:0;transform:translateX(10px)}to{opacity:1;transform:none}}
.card{background-image:radial-gradient(360px circle at var(--mx,-500px) var(--my,-500px),rgba(91,157,255,.09),transparent 45%)}
@media(max-width:768px){.term-body{height:11rem;font-size:.69rem}}
@media(prefers-reduced-motion:reduce){.lab-list li,.term-body .typing::after{animation:none!important}}
