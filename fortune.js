/* 两个直选与听天由命。续抽率在一次事件内按起点锁定，品质单独判定。 */
(function(global) {
  'use strict';
  const G=global.GZ, D=global.GZ_DATA, S=G.Story, C=G.Core;
  const F=G.Fortune={};
  F.rates=[0.43,0.43,0.43,0.19,0.08,0.03,0.01,0];
  const pct=n=>(100*n).toFixed(1)+'%';
  const note=(text,tone='good')=>({type:'result',text,tone});
  function issue(r,c,text) {
    r.pending=c;
    return {type:'choice',id:c.id,title:c.title,text,options:c.options.map(o=>o.label)};
  }
  const effects={
    zz:'根基',luck:'气运',atk:'战力',mind:'心性',res:'底蕴',life:'寿元',align:'正道',guard:'护身'
  };
  function direction(r,o) {
    const change=S.changeHint(r,o);
    if(change) return change;
    if(o.ending) return o.ending==='martyr'?'以身赴死':'就此退隐';
    const fx=o.risk?.okFx||o.fx||{};
    const gain=Object.keys(fx).filter(k=>fx[k]>0)[0], cost=Object.keys(fx).filter(k=>fx[k]<0)[0];
    return [gain?effects[gain]+'↑':'',cost?effects[cost]+'↓':'',o.echo?'有后续':''].filter(Boolean).join(' · ');
  }
  function begin(r,c) {
    const adjust=C.clamp((r.stats.luck-30)*0.001+(r.life.chords.includes('luck')?0.025:0),-0.04,0.06);
    return {source:c,n:0,boost:adjust,extra:false};
  }
  F.chance=(chain,n)=>Math.round((F.rates[n-1]||0)*(1+chain.boost)*1000)/1000;
  F.ask=function(r,c) {
    const ctx=S.context(r,c), chain=begin(r,c);
    let text=S.sceneText(r,c,ctx);
    const options=c.options.map(o=>Object.assign({hint:direction(r,o)},o));
    if(ctx.reunion) {
      options[0].text='你们把伞撑在正中间，各自湿了半边肩。';
      options[1].label='分路探查';
      options[1].text='你们约好在山顶会合，临行前各裹紧了蓑衣。';
    }
    if (c.danger) text+=' 此事有生死之险，冒险或听天均可能陨落。';
    options.push({label:'听天由命',hint:'或有奇遇 · 命线可续',oddsText:' '+pct(F.chance(chain,1)),listen:true});
    const entry=issue(r,{...c,options,chain},text);
    const risk=options[0].risk;
    if (risk) {
      const p=C._successP(r,risk.check,risk.diff,risk.pathBonus);
      entry.oddsText=' 「'+options[0].label+'」把握 '+pct(p)+'。';
    }
    return [entry];
  };
  const second=[
    ['旧物中滚出一颗异色的珠子，恰能温养空窍。','风声中有人点明了关键。','稍一分神，失了眼前的先机。'],
    ['你看懂了这场偶遇背后隐藏的第二层机缘。','一缕清气洗去旅途的倦意。','旁人捷足先登，只留下零碎的账单。'],
    ['天意连开四门。你在最后一扇门后拾回一段遗失的真意。','暗处伸来一只手，将你稳稳托住。','好处还没落袋，债主已循迹而至。'],
    ['旧日福缘忽然一齐发作，蛊虫低鸣相和。','你想起一条被忽略的旧训。','眼前的宝光只是倒影，回头时少了一袋元石。'],
    ['脚下没有路，天却替你铺下一级石阶。','微风掠过，心中疑团松动了些。','连走几步，恍然发觉绕回原地。'],
    ['运丝凝成金线，落在空窍最薄的一角。','在一片寂静中，你听见自身血脉流动。','长久的等待耗去了所余不多的干粮。'],
    ['落笔成星。命纸已写到尽处，下一页任你来题。','最后一声回响散去，掌心还暖。','最后一滴墨落下，命纸边缘焦黑了一片。']
  ];
  const favors={
    fight:['淬炼杀招','借势护体'],trade:['留作本钱','换取寿材'],craft:['炼入空窍','温养心神'],
    bond:['赠给故人','留下信物'],road:['随风远行','储粮歇脚'],wonder:['参透异象','取走灵材']
  };
  const bonus={fight:['power','years'],trade:['cash','long'],craft:['root','calm'],
    bond:['good','keep'],road:['luck','keep'],wonder:['study','cash']};
  function branch(r,chain,out) {
    const c=chain.source;
    if(!chain.extra || r.done || r.replayPlan) return;
    const options=favors[c.tag].map((label,i)=>{
      const fx=D.effects[bonus[c.tag][i]];
      return {label,fx,hint:direction(r,{fx}),text:'你选择「'+label+'」，将这份额外机缘收起。'};
    });
    if(c.secretOption) options[0]={...c.secretOption,hint:direction(r,c.secretOption)};
    out.push(issue(r,{id:c.id,title:c.title+' · 余缘',extra:true,chain,options},
      c.secretOption?'命运另开一条岔路。你可以选原先未见的做法，也可只收下眼前所得。':'机缘之外，还留有一点余韵。要将它用在何处？'));
  }
  function consequence(r,chain,out,rng) {
    const c=chain.source, n=chain.n, d=r.life.dice;
    const luck=C.clamp((r.stats.luck-30)*0.002,-0.07,0.08);
    const blessed=0.18+luck+(r.flags.wish?0.23:0)+(r.life.chords.includes('thread')?0.02:0);
    r.flags.wish=false;
    const roll=rng(), level=roll<blessed?0:roll<0.72+luck?1:2;
    const lines=n===1?c.twists:second[n-2];
    const key=level===0?'rare':level===1?C.pick(['grain','train','calm','years'],rng):C.pick(['bad','lose','hurt'],rng);
    d.results.push({level,id:c.id,n,chance:F.chance(chain,n),eligible:false,offered:false});
    if (level===0) d.good++;
    if (level===2) d.bad++;
    C.applyFx(r,D.effects[key]);
    const label=['奇遇','转机','失手'][level];
    out.push(note(label+' · '+lines[level],level===2?'bad':'good'));
    if (level===2 && c.danger && !chain.safe && rng()<C._deathP(r,0.16)) {
      out.push(note('险局再无转圜。命纸上的墨迹断在此处。','dead'));
      out.push(...C.die(r,'death',c.options[0].risk?.ending,D.realms[r.realm].name+' · '+c.title));
      return;
    }
    if(n===1) S.act(r,c,{action:level===0?c.rareAction:null,echo:c.echo},out,rng);
    if(c.id==='c_yinyang' && r.flags.yinyang) chain.safe=true;
    if (level===0 && rng()<0.024) {
      d.rare++;
      r.life.rare.push('ink');
      out.push(note('异象 · 墨色倒流，纸上浮出金色的星河。'));
    }
    if (!c.special && !c.peril && rng()<0.16) chain.extra=true;
  }
  function listen(r,chain,out,rng) {
    const c=chain.source, d=r.life.dice;
    if (!chain.n) {
      r.choices.push({id:c.id,title:c.title,label:'听天由命'});
      r.highlights.push(D.realms[r.realm].name+' · '+c.title+'，听天由命');
    }
    chain.n++; d.total++; d.best=Math.max(d.best,chain.n);
    out.push({type:'chosen',label:chain.n===1?'听天由命':'再听一回',text:chain.n===1?'你将此事交给天意。':'你又把手伸向那根命线。'});
    consequence(r,chain,out,rng);
    if(r.done||r.replayPlan) return;
    const result=d.results.at(-1);
    result.eligible=true;
    if(result.chance && rng()<result.chance) {
      result.offered=true;
      const next=F.chance(chain,chain.n+1);
      // 只换说法：命线的粗细对应「再听之后还能续上」的机会，具体数字留在按钮小字里。
      const thread=!next?'只剩一缕':next>=0.4?'尚韧':next>=0.15?'渐细':'将断';
      const msg='你已听天 '+chain.n+' 回。此时收手，所得不失；再听一回，或福或祸。'+
        (chain.safe?'十绝之劫已解。':c.danger?'此处仍有性命之忧。':'')+(next?'':'这是最后一回。');
      out.push(issue(r,{id:c.id,title:'命线'+thread+' · 第 '+chain.n+' 回',chain,more:true,danger:c.danger&&!chain.safe,options:[
        {label:'就此收手',hint:'保留所得'},{label:'再听一回',listen:true,hint:next?'命线可续':'最后一回',oddsText:next?' '+pct(next):''}
      ]},msg));
    } else branch(r,chain,out);
  }
  F.choose=function(r,c,o,rng) {
    const out=[], chain=c.chain;
    if(o.listen) listen(r,chain,out,rng);
    else if(c.more) {
      r.life.dice.pass++;
      out.push({type:'chosen',label:o.label,text:'你收住了手。此事到此为止。'});
      branch(r,chain,out);
    } else if(c.extra) {
      r.life.dice.extra++;
      r.choices.at(-1).label+=' · '+o.label;
      C.applyFx(r,o.fx,o.flags);
      out.push({type:'chosen',label:o.label,text:o.text});
      S.act(r,chain.source,o,out,rng);
    }
    return out;
  };
})(window);
