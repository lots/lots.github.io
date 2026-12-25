import{n as e,t}from"./audio-DO1sznTE.js";var n={flow:`Flow`,combat:`Combat`,result:`Game flow`,system:`Interface`},r={select:{zh:`选子`,group:`flow`,desc:`Soft confirming blip when a piece is selected.`},move:{zh:`走子`,group:`flow`,desc:`Soft drop/place sound as a piece lands.`},clash:{zh:`两子交火`,group:`combat`,desc:`Battle clash: a blast, a rapid machine-gun burst and bullets whizzing past.`},explosion:{zh:`炸弹爆炸`,group:`combat`,desc:`Deep, boomy low-frequency bomb explosion.`},hit:{zh:`进攻得手`,group:`combat`,desc:`Result cue when the attacker wins.`},block:{zh:`防守成功`,group:`combat`,desc:`Metal clang when the defender holds.`},retreat:{zh:`负伤退守`,group:`combat`,desc:`A wounded defender falls back to camp.`},"mine-clear":{zh:`工兵排雷`,group:`combat`,desc:`An engineer clears a mine.`},"mine-hit":{zh:`触雷阵亡`,group:`combat`,desc:`An attacker hits a mine.`},capture:{zh:`夺旗`,group:`combat`,desc:`Positive rising two-part chime when the flag is captured.`},reveal:{zh:`翻子揭示`,group:`result`,desc:`Glassy ping when a hidden piece is revealed.`},win:{zh:`胜利`,group:`result`,desc:`Rising orchestral/percussive victory jingle.`},lose:{zh:`失败`,group:`result`,desc:`Falling orchestral/percussive defeat jingle.`},click:{zh:`界面点击`,group:`system`,desc:`Short crisp interface click.`},error:{zh:`无效操作`,group:`system`,desc:`Negative falling buzz for an illegal action.`}},i=3e3,a=i/1e3,o=t.length,s=document.getElementById(`sound-test`);if(!s)throw Error(`Missing #sound-test mount point`);s.innerHTML=`
  <header class="sound-test__top">
    <a class="text-link" href="./">← Back to the game</a>
    <span class="chip">Web Audio API · CC0 samples + synth</span>
  </header>

  <section class="sound-test__hero">
    <p class="eyebrow"><span class="eyebrow-line"></span>Sound Lab</p>
    <h1 class="sound-test__title">Sound effect test</h1>
    <p class="sound-test__lede">
      All ${o} sounds from Land Battle Chess. Press <strong>Play all</strong> and each effect plays
      in turn, about ${a} seconds apart. Ten effects use bundled CC0 clips from Kenney; the other
      five are synthesized live in the browser.
    </p>
  </section>

  <section class="sound-test__console" aria-label="Playback controls">
    <div class="sound-test__buttons">
      <button type="button" id="play-all" class="btn btn--primary btn--xl">▶ Play all · ${a} s each</button>
      <button type="button" id="stop-all" class="btn btn--ghost btn--xl">■ Stop</button>
    </div>
    <div
      id="sound-progress"
      class="sound-test__progress"
      role="progressbar"
      aria-label="Sound audition progress"
      aria-valuemin="0"
      aria-valuemax="${o}"
      aria-valuenow="0"
    ><span id="sound-progress-fill"></span></div>
    <p id="sound-status" class="sound-test__status" aria-live="polite">
      Ready — press Play all to hear all ${o} effects.
    </p>
  </section>

  <section class="sound-grid" aria-label="All sound effects">
    ${t.map((e,t)=>{let i=r[e];return`
    <button type="button" class="sound-card" data-sound="${e}" data-group="${i.group}" aria-label="Play ${e} — ${i.zh}">
      <span class="sound-card__no">${String(t+1).padStart(2,`0`)}</span>
      <span class="sound-card__body">
        <span class="sound-card__title">
          <span class="sound-card__name">${e}</span>
          <span class="chip chip--tiny sound-card__group">${n[i.group]}</span>
        </span>
        <span class="sound-card__zh">${i.zh}</span>
        <span class="sound-card__desc">${i.desc}</span>
      </span>
      <span class="sound-card__play" aria-hidden="true">▶</span>
    </button>`}).join(``)}
  </section>

  <p class="sound-test__foot">
    Tip: play this page in a quiet room. In a real battle you hear <strong>clash</strong> at the moment
    of contact, then the result cue — <strong>hit</strong> or <strong>block</strong> — a fraction of a
    second later.
  </p>
`;var c=new e;c.enabled=!0;var l=s.querySelector(`#sound-status`),u=s.querySelector(`#sound-progress`),d=s.querySelector(`#sound-progress-fill`),f=new Map;for(let e of s.querySelectorAll(`.sound-card`)){let t=e.dataset.sound;f.set(t,e),e.addEventListener(`click`,()=>void v(t))}var p=0,m=null;function h(e){m&&f.get(m)?.classList.remove(`is-playing`),m=e,e&&f.get(e)?.classList.add(`is-playing`)}function g(e){d.style.width=`${e/o*100}%`,u.setAttribute(`aria-valuenow`,String(e))}function _(e){return new Promise(t=>window.setTimeout(t,e))}async function v(e){let n=++p;if(c.enabled=!0,await c.ready(),n!==p)return;c.unlock(),document.body.dataset.auditionState=`playing`,h(e);let a=r[e];g(t.indexOf(e)+1),l.textContent=`Playing ${e} — ${a.zh}`,console.log(`[sound-test] ${e} — ${a.zh}`),c.play(e),await _(i),n===p&&(h(null),g(0),l.textContent=`Played ${e} — ${a.zh}`,document.body.dataset.auditionState=`done`)}async function y(){let e=++p;if(c.enabled=!0,await c.ready(),e===p){c.unlock(),document.body.dataset.auditionState=`playing`,console.log(`[sound-test] start — ${o} effects, ${i/1e3} s each`);for(let n=0;n<o;n++){if(e!==p)return;let a=t[n],s=r[a];h(a),g(n+1),l.textContent=`Playing ${n+1}/${o}: ${a} — ${s.zh}`,console.log(`[sound-test] ${n+1}/${o} ${a} — ${s.zh}`),c.play(a),await _(i)}e===p&&(h(null),g(o),l.textContent=`Done — played all ${o} effects.`,console.log(`[sound-test] done`),document.body.dataset.auditionState=`done`)}}document.body.dataset.auditionState=`ready`,s.querySelector(`#play-all`).addEventListener(`click`,()=>void y()),s.querySelector(`#stop-all`).addEventListener(`click`,function(){p+=1,h(null),g(0),l.textContent=`Stopped.`,document.body.dataset.auditionState=`idle`});