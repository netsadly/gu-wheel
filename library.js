/* 界面上的命书、侧栏、收藏与本机数据。只读规则和存档快照。 */
(function(global) {
  'use strict';
  const D=global.GZ_DATA,G=global.GZ,C=G.Core,M=G.Mandate,L=G.Legends,Store=G.Store;
  const find=(list,id)=>list.find(x=>x.id===id);
  const $=q=>document.querySelector(q);
  const $$=q=>Array.from(document.querySelectorAll(q));
  const block=(cls,html)=>{
    const o=document.createElement('div');o.className=cls;o.innerHTML=html;return o;
  };
  G.library=function({esc,openCard,fmtDate,toast,renderCodex,showStorageNotice,confirmBox}) {
    const row=(k,v)=>'<div class="entry"><span>'+esc(k)+'</span><b>'+esc(String(v))+'</b></div>';
    const heading=t=>'<h3 class="minor-head">'+esc(t)+'</h3>';
    const prose=t=>'<p class="note">'+esc(t)+'</p>';
    const seal=(w,o)=>{
      const n=M.rarity(w,o);
      return n<0?'':'<small class="grade t'+n+'">'+M.tiers[n]+'</small>';
    };
    const tags=xs=>'<div class="inscriptions">'+xs.map(t=>'<span>'+esc(t)+'</span>').join('')+'</div>';
    const chords=ids=>ids.map(id=>find(M.chords,id).name);
    const choiceList=xs=>xs.map(prose).join('');
    // 数字到渲染时才拼入，开关不参与抽取、入账或回溯。
    let showOdds=false;
    const withOdds=(text,detail)=>showOdds&&detail?text+detail:text;
    const powerText=id=>withOdds(M.powers[id].desc,M.powers[id].oddsText);
    const wheelPercent=(w,o)=>Number((100*M.odds(w,o)).toFixed(3))+'%';
    function applyStyle(settings) {
      showOdds=settings.showOdds;
      $('#btn-odds').hidden=!showOdds;
      document.body.dataset.aura=settings.aura;
      document.body.classList.toggle('still',settings.reduce);
      const badge=$('#worn-title');
      badge.hidden=!settings.title;
      badge.textContent=settings.title?'佩号 · '+find(L.titles,settings.title).name:'';
      $('#aura-art').innerHTML=settings.aura?art(settings.aura):'';
    }
    function art(id) {
      const mark={ink:'✦',bamboo:'',moon:'',fire:''}[id];
      return Array.from({length:id==='moon'?1:14},(_,i)=>
        '<i style="--i:'+i+';left:'+((17+i*23)%97)+'%;top:'+((7+i*47)%91)+'%">'+mark+'</i>').join('');
    }
    function home(s) {
      applyStyle(s.settings);
      $('#home-ledger').innerHTML=row('已历',s.totalRuns+' 世')+row('结局',Object.keys(s.codex).length+' / '+D.endings.length)+
        row('共鸣',Object.keys(s.chords).length+' / '+M.chords.length)+row('成就',Object.keys(s.ach).length+' / '+D.achievements.length);
      const last=s.lives[0];
      $('#home-leaf-title').textContent=last?'前 世 一 瞥':'卷 首 语';
      $('#home-leaf').innerHTML=last?'<b>'+esc(last.name)+'</b>'+prose(last.endingName+' · '+C.ageLabel(last))+prose(last.comment):
        prose('七抽定下出身，三声蝉鸣可改命。')+prose('若逢两难，不妨听一回天意。或有奇缘，亦有代价。');
    }
    function chances(w) {
      $('#chance-header').textContent=w.label+(showOdds?' · 天机':' · 签目');
      $('#draw-probabilities').innerHTML='<div class="prob-list">'+w.options.map(o=>
        '<div class="prob-row">'+seal(w,o)+'<span>'+esc(o.name)+'</span>'+
        (showOdds?'<em>'+wheelPercent(w,o)+'</em>':'')+'</div>').join('')+'</div>';
    }
    function reading(picks) {
      const a=M.appraise(picks);
      const percent=(a.probability*100).toFixed(Math.max(2,2-Math.floor(Math.log10(a.probability*100))));
      $('#summary-reading').innerHTML='<div class="judgement"><b>'+esc(a.name)+'</b>'+esc(a.line)+'</div>'+
        (a.matched.length?tags(a.matched.map(c=>'共鸣 · '+c.name)):'')+
        (showOdds?'<div class="tiny">自然七抽约 <strong>'+percent+'%</strong> · 约 '+Math.round(1/a.probability).toLocaleString('zh-CN')+' 分之一</div>':'');
      $('#chance-header').textContent='命 书 批 注';
      $('#draw-probabilities').innerHTML=heading(picks.gu.name)+prose(powerText(picks.gu.id))+
        heading(picks.fate.name)+prose(D.lines[picks.fate.id].intro)+
        (a.matched.length?heading('初见共鸣')+a.matched.map(c=>prose(c.name+' · '+c.reason)).join(''):'');
    }
    const statsNames={zz:'根基',luck:'气运',atk:'战力',mind:'心性',res:'底蕴',align:'正魔'};
    function sides(r) {
      const l=r.life, d=M.destiny(r),world=G.Story.world(r);
      $('#life-book').innerHTML=D.wheels.map(w=>{
        const p=r.picks[w.key];return row(w.label,p.id==='tenjue'?p.sub:p.name);
      }).join('')+heading('修行')+'<div class="life-stats">'+Object.entries(statsNames).map(([k,name])=>
        row(name,Math.round(r.stats[k]*10)/10)).join('')+'</div>'+
        prose(powerText(r.picks.gu.id))+(l.changes.length?heading('转折')+choiceList(l.changes):'');
      $('#life-world').innerHTML=heading('天命 · '+(l.known?d.name:'尚未显露'))+
        (l.known?prose(d.desc):'')+heading('局势 · '+(world?world.name:'四野平静'))+(world?prose(world.text):'')+
        heading('共鸣')+(l.chords.length?tags(chords(l.chords)):prose('静待机缘'))+
        heading('人物')+(l.bonds.length?l.bonds.map(b=>prose(b.name+' · '+b.role+' · '+b.change)).join(''):prose('尚无牵挂'))+
        (G.Sign&&G.Sign.active(r).length?heading('命书技')+G.Sign.active(r).map(x=>{const st=G.Sign.state(r,x);
          return prose(x.move+' · 普通抉择余 '+st.charges+' / '+st.max+(st.used?' · 共施展 '+st.used+' 次':''));}).join(''):'')+
        (l.dice.total?heading('听天')+prose(l.dice.total+' 次 · 最高 '+l.dice.best+' 连'):'');
    }
    function growth(s) {
      if(!s.growth)return '';
      const format=(k,n)=>k==='guard'?(Math.round(1000*n)/10)+'%':Math.round(n*10)/10;
      const labels={...statsNames,life:'寿元修正',guard:'护身'};
      return '<details class="growth"><summary>修行变化 · 初命到终局</summary>'+
        Object.entries(labels).map(([k,name])=>row(name,s.growth[k].map(v=>format(k,v)).join(' → '))).join('')+'</details>';
    }
    function story(snap) {
      const s=snap.story;
      if(!s) return prose('此世来自稳定版。旧命书未记载天命与因果。');
      const initial=D.wheels.map(w=>w.key==='aptitude'&&s.body?s.body:C.option(w.key,s.initial[w.key]).name);
      return heading('天命 · '+find(M.destinies,s.destiny).name)+
        (s.defied?prose('原为「'+find(M.destinies,s.born).name+'」，因「'+s.defied+'」改命。'):'')+
        heading('初命')+prose(initial.join(' · '))+growth(s)+
        (s.changes.length?heading('转折')+choiceList(s.changes):'')+
        (s.chords.length?heading('共鸣')+tags(chords(s.chords)):'')+
        (s.choices.length?heading('抉择')+choiceList(s.choices):'')+
        (s.bonds.length?heading('故人')+choiceList(s.bonds):'')+
        (s.echoes.length?heading('回响与未竟之事')+choiceList(s.echoes):'')+
        (s.worlds.length?heading('世事')+prose(s.worlds.map(id=>find(D.worlds,id).name).join(' → ')):'')+
        (s.omens.length?heading('异象')+choiceList(s.omens):'')+
        (s.rolls?prose('听天 '+s.rolls+' 次 · 最高 '+s.best+' 连'):'');
    }
    function favorite(card,btn) {
      const held=()=>Store.load().favorites.some(f=>f.id===card.id);
      function draw(){
        const active=held();
        btn.textContent=active?'已珍藏 · 取消':'珍藏此世';
        btn.setAttribute('aria-pressed',String(active));
      }
      draw();
      btn.onclick=()=>{
        const change=()=>{
          const result=Store.favorite(card);
          showStorageNotice();draw();
          if($('#card-modal').open) {
            if($('#scr-ending').classList.contains('active')) favorite(card,$('#btn-favorite'));
            if($('#scr-codex').classList.contains('active')) renderCodex($('.tab.on').dataset.tab);
          }
          if(!result.persisted) btn.textContent='仅本页 · 请导出';
          else if(!$('#card-modal').open) toast(result.active?'此世已珍藏':'已取消珍藏');
        };
        if(held()) confirmBox('取消珍藏这份命书？超过最近五十世且图鉴未留底的记录，取消后将无法找回。',change);
        else change();
      };
    }
    function ending(snap,rec) {
      const f=rec.found;
      $('#end-reviews').innerHTML=tags(snap.story.reviews);
      const rewards=[...f.titles.map(x=>'称号 · '+x.name),...f.auras.map(x=>'特效 · '+x.name),
        ...f.chords.map(x=>'新共鸣 · '+x.name),...rec.newAch.map(x=>'成就 · '+x.name)];
      $('#end-rewards').innerHTML=(f.saved?prose('此世已自动珍藏。'):'')+(rewards.length?tags(rewards):'');
      $('#end-story').innerHTML=story(snap);
      favorite(snap,$('#btn-favorite'));
    }
    function best(table,name) {
      const top=Object.entries(table).sort((a,b)=>b[1]-a[1])[0];
      if (!top) return '尚无';
      const tied=Object.keys(table).filter(k=>table[k]===top[1]);
      return tied.map(name).join('、')+' · '+top[1]+' 次';
    }
    const cause=id=>({btdeath:'冲关陨落',death:'历险陨落',martyr:'舍身护族'}[id]||C.ending(id)?.name||'未知');
    function stats(s) {
      const t=s.stats;
      const rate=n=>t.runs?n+' 次 · '+(n*100/t.runs).toFixed(1)+'%':'尚无';
      const name=k=>id=>C.option(k,id).name;
      const col=(title,body)=>'<section>'+heading(title)+body+'</section>';
      const ages=(n)=>n?n+' 岁':'尚无';
      return prose('本机累计 '+s.totalRuns+' 世。下方修行统计从 V2 开始，共 '+t.runs+' 世，未将旧版缺失数据计作零。')+
        '<div class="ledger">'+col('修行',row('登仙',rate(t.six))+row('九转',rate(t.nine))+row('最长一世',ages(t.longest))+
          row('最短一世',ages(t.shortest))+row('常见死因',best(t.deaths,cause)))+
        col('命途',row('常见资质',best(t.aptitude,name('aptitude')))+row('常见身份',best(t.identity,name('identity')))+
          row('正道 / 中立 / 魔道',t.righteous+' / '+t.neutral+' / '+t.demonic))+
        col('机缘',row('听天由命',t.rolls+' 次')+row('最高连续',t.best+' 次')+row('春秋蝉重抽',t.rerolls+' 次')+row('本命蛊重生',t.revivals+' 次'))+
        col('收藏 · 含旧档',row('结局',Object.keys(s.codex).length+' / '+D.endings.length)+row('成就',Object.keys(s.ach).length+' / '+D.achievements.length)+
          row('共鸣',Object.keys(s.chords).length+' / '+M.chords.length)+row('称号',Object.keys(s.titles).length+' / '+L.titles.length)+
          row('特效',Object.keys(s.auras).length+' / '+L.auras.length)+row('珍藏',s.favorites.length+' 世'))+'</div>';
    }
    function categories(box,source,owned,groupKey) {
      const groups=[...new Set(source.map(x=>x[groupKey]))];
      const count=list=>list.filter(a=>owned[a.id]).length+' / '+list.length;
      box.appendChild(block('intro',prose('已发现 '+count(source)+'。点开分卷可查阅，未见秘闻暂不揭示。')));
      groups.forEach((group,i)=>{
        const all=source.filter(a=>a[groupKey]===group);
        const entries=all.slice().sort((a,b)=>Number(!!owned[b.id])-Number(!!owned[a.id]));
        const detail=document.createElement('details');
        detail.open=i===0;
        detail.className='volume';
        detail.innerHTML='<summary>'+esc(group)+' <small>'+count(all)+'</small></summary><div class="catalog">'+entries.map(a=>{
          const date=owned[a.id];
          const hide=!date&&(a.hidden||a.kind==='隐藏');
          return '<div class="entry-card '+(date?'earned':'')+'"><b>'+esc(hide?'未启封':a.name)+'</b>'+
            '<small>'+(date?fmtDate(date):'未达成')+'</small>'+prose(hide?'留待有缘人。':a.desc||a.reason)+'</div>';
        }).join('')+'</div>';
        box.appendChild(detail);
      });
    }
    function lives(box,items,saved) {
      box.appendChild(block('intro',prose(saved?'珍藏独立于最近五十世。首次成尊、首次重生和首次获得特效会自动留存。':'保留最近五十世。点击往世可看命书或加入珍藏。')));
      if(!items.length){box.appendChild(block('empty',saved?'尚无珍藏':'尚无往世'));return;}
      const list=block('life-list','');
      for(const lf of items) {
        const b=document.createElement('button');b.type='button';b.className='life-item';
        b.innerHTML='<span class="li-n">'+esc(lf.name)+'<small>'+esc(lf.title)+'</small></span><span class="li-e">'+esc(lf.endingName)+'</span>'+
          '<span class="li-d">'+fmtDate(lf.date)+'　·　'+D.realms[lf.realm].name+'　·　'+C.ageLabel(lf)+(lf.story?.legendary?'　·　传奇':'')+'</span>';
        b.onclick=()=>openCard(lf);list.appendChild(b);
      }
      box.appendChild(list);
    }
    function relics(box,s) {
      box.appendChild(block('intro',prose('称号、特效与卡面印记只改变外观。点击已获得的物品预览，配好后再佩戴。')));
      const preview=block('aura-preview','');
      box.appendChild(preview);
      let title=s.settings.title,aura=s.settings.aura;
      function draw() {
        preview.dataset.aura=aura;
        preview.innerHTML='<div class="mini-art">'+(aura?art(aura):'')+'</div><b>'+esc(find(L.titles,title)?.name||'无名客')+'</b>'+
          '<span>'+esc(find(L.auras,aura)?.name||'素纸')+'</span>';
      }
      draw();
      function add(key,label,items) {
        const owned=s[key+'s'],current=s.settings[key];
        const section=block('outfit',heading(label+' · '+Object.keys(owned).length+' / '+items.length));
        const grid=block('catalog','');
        for (const item of [{id:'',name:'恢复默认',desc:'卸下当前'+label},...items]) {
          const locked=item.id&&!owned[item.id];
          const node=block('entry-card',locked?'<b>未启封</b>'+prose(key==='aura'?'极罕见的天象。':'留待有缘人。'):
            '<b>'+esc(item.name)+'</b>'+prose(item.desc));
          if(!locked) {
            const button=(text,click)=>{
              const b=document.createElement('button');b.type='button';b.className='ink-link';
              b.textContent=text;b.onclick=click;node.appendChild(b);
              return b;
            };
            if(item.id) button('预览',()=>{
              if(key==='title') title=item.id;else aura=item.id;
              draw(); preview.scrollIntoView({block:'nearest'});
            });
            button(current===item.id?'使用中':item.id?'佩戴':'卸下',()=>{
              const ok=Store.equip(key,item.id);
              showStorageNotice();applyStyle(Store.load().settings);renderCodex('relics');
              toast(ok?(item.id?'已佩戴 '+item.name:'已恢复默认外观'):'未写入本机，请查看存档提示');
            }).disabled=current===item.id;
          }
          grid.appendChild(node);
        }
        section.appendChild(grid);box.appendChild(section);
      }
      add('title','称号',L.titles);add('aura','特效',L.auras);
    }
    function tab(name,box,s) {
      if(name==='stats') box.innerHTML=stats(s);
      if(name==='ach') categories(box,D.achievements,s.ach,'group');
      if(name==='chords')categories(box,M.chords,s.chords,'kind');
      if(name==='lives'||name==='favorites')lives(box,s[name],name==='favorites');
      if(name==='relics')relics(box,s);
    }
    function settings({show,renderSpeed}) {
      const inspect=$('#inspect-modal'), modal=$('#settings-modal');
      $('#inspect-btn').onclick=()=>{
        $('#inspect-body').innerHTML=$('#life-book').innerHTML+$('#life-world').innerHTML;
        inspect.showModal();$('#inspect-body').parentElement.scrollTop=0;
      };
      $('#settings-btn').onclick=()=>{
        const p=Store.load().settings;
        $('#voice').value=p.voice;$('#motion').checked=p.reduce;$('#pace').value=p.speed;
        $('#show-odds').checked=p.showOdds;
        modal.showModal();
      };
      $('#notice-btn').onclick=()=>{
        $('#notice-modal').showModal();
        $('.notice-box').scrollTop=0;
      };
      for(const q of ['#voice','#motion','#pace','#show-odds']) $(q).onchange=()=>{
        const s=Store.load();
        s.settings.voice=$('#voice').value;s.settings.speed=$('#pace').value;s.settings.reduce=$('#motion').checked;
        s.settings.showOdds=$('#show-odds').checked;
        Store.save(s);applyStyle(s.settings);renderSpeed(s.settings.speed);showStorageNotice();
      };
      $$('[data-close]').forEach(btn=>{btn.onclick=()=>btn.closest('dialog').close();});
      function backup() {
        const tools=$('.save-tools');
        tools.scrollIntoView({block:'center'});
        $('#btn-export').focus({preventScroll:true});
      }
      $('#backup-btn').onclick=backup;
      $$('[data-open]').forEach(btn=>{btn.onclick=()=>{
        const key=btn.dataset.open;
        if(modal.open)modal.close();
        show('codex');renderCodex(key==='backup'?'stats':key);
        if(key==='backup')backup();
      };});
    }
    return {home,seal,chances,reading,sides,ending,tab,settings,favorite,story,applyStyle,
      get showOdds(){return showOdds;},withOdds,powerText,wheelPercent};
  };
})(window);
