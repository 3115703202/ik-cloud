/* 世界大战 · i18n（第三轮：新增界面 + HUD/设置/军备/国策/空海全量中英） */
(function () {
  'use strict';
  var D = {
    zh: {
      'tab.nat': '国情', 'tab.prov': '省务', 'tab.inner': '内政', 'tab.army': '军备', 'tab.tech': '科技',
      'tab.report': '战报', 'tab.codex': '图鉴', 'tab.set': '设置', 'tab.focus': '国策', 'tab.sea': '空海', 'tab.trade': '贸易',
      'focus.title': '国策树', 'focus.cur': '进行中', 'focus.none': '未选择国策',
      'focus.prog': '进度', 'focus.done': '已完成', 'focus.pick': '选择',
      'focus.req': '前置', 'focus.cost': '耗时', 'focus.locked': '未解锁',
      'sea.title': '空海力量', 'sea.air': '空军', 'sea.navy': '海军',
      'sea.fighter': '战斗机', 'sea.cas': '近距支援机', 'sea.dd': '驱逐舰', 'sea.bb': '主力舰',
      'sea.build': '建造', 'sea.airSup': '制空权', 'sea.navySup': '航运力', 'sea.noPort': '无港口',
      'army.tpl': '师编制', 'army.eq': '装备充盈', 'army.switch': '换装',
      'army.lowEq': '缺装，战力打折',
      'set.fog': '战争迷雾', 'set.lang': '语言', 'set.on': '开', 'set.off': '关',
      'fog.hidden': '情报不足：该地区尚未侦察',
      'ui.pp': 'PP', 'ui.tension': '紧张度', 'ui.day': '天', 'ui.gold': '金',
      'bat.title': '营槽编制', 'bat.slot': '格', 'bat.soft': '软攻', 'bat.hard': '硬攻', 'bat.def': '防御', 'bat.brk': '突破',
      'bat.tip': '每营 40–140 金，拆营退半价；满 9 格且结构合理才有满编战力（当前 ×{m}）。',
      'plan.title': '进攻计划', 'plan.none': '未标记目标', 'plan.mark': '标记目标', 'plan.swap': '换目标',
      'plan.clear': '取消计划', 'plan.ready': '已筹划', 'plan.boost': '战力',
      'plan.tip': '先标一个国家，3 天后开打可吃满 +15%。',
      'inner.title': '内政建设', 'inner.gold': '金库', 'inner.built': '已建', 'inner.queue': '建设队列',
      'inner.free': '可建设省份', 'inner.empty': '空地', 'inner.left': '还剩', 'inner.days': '天',
      'inner.none': '队列空着，往下挑一块地开工。', 'inner.noLand': '没有可建设的空地了。',
      'b.farm': '农田', 'b.shop': '工坊', 'b.fort': '要塞',
      'inner.tip': '农田 3 天 · 工坊 4 天 · 要塞 5 天。开工即扣金，建成才计入产出；队列同时最多 3 项。',
      'stance.blitz': '闪击', 'stance.fort': '固守', 'stance.naval': '海权', 'stance.opp': '投机',
      'cas.title': '战况推演', 'cas.daily': '逐日战报', 'nego.truce': '停战期',
      'evt.title': '历史事件', 'evt.ok': '确定'
    },
    en: {
      'tab.nat': 'State', 'tab.prov': 'Province', 'tab.inner': 'Home', 'tab.army': 'Army', 'tab.tech': 'Tech',
      'tab.report': 'Reports', 'tab.codex': 'Codex', 'tab.set': 'Settings', 'tab.focus': 'Focus', 'tab.sea': 'Air/Sea', 'tab.trade': 'Trade',
      'focus.title': 'Focus Tree', 'focus.cur': 'In Progress', 'focus.none': 'No focus selected',
      'focus.prog': 'Progress', 'focus.done': 'Completed', 'focus.pick': 'Pick',
      'focus.req': 'Requires', 'focus.cost': 'Days', 'focus.locked': 'Locked',
      'sea.title': 'Air & Naval', 'sea.air': 'Air Force', 'sea.navy': 'Navy',
      'sea.fighter': 'Fighters', 'sea.cas': 'Close Air Support', 'sea.dd': 'Destroyers', 'sea.bb': 'Capital Ships',
      'sea.build': 'Build', 'sea.airSup': 'Air Superiority', 'sea.navySup': 'Sea Lift', 'sea.noPort': 'No port',
      'army.tpl': 'Division Template', 'army.eq': 'Equipment', 'army.switch': 'Convert',
      'army.lowEq': 'Short on equipment, combat power reduced',
      'set.fog': 'Fog of War', 'set.lang': 'Language', 'set.on': 'On', 'set.off': 'Off',
      'fog.hidden': 'No intel: this area has not been reconnoitered',
      'ui.pp': 'PP', 'ui.tension': 'Tension', 'ui.day': 'days', 'ui.gold': 'gold',
      'bat.title': 'Battalion Slots', 'bat.slot': 'used', 'bat.soft': 'Soft', 'bat.hard': 'Hard', 'bat.def': 'Def', 'bat.brk': 'Brk',
      'bat.tip': 'Each battalion 40–140 gold, half refunded on removal. Fill 9 slots with a sound mix to reach full strength (now ×{m}).',
      'plan.title': 'Offensive Plan', 'plan.none': 'No target', 'plan.mark': 'Mark Target', 'plan.swap': 'Change',
      'plan.clear': 'Cancel Plan', 'plan.ready': 'Prepared', 'plan.boost': 'power',
      'plan.tip': 'Mark a country first: three days later the attack gets the full +15%.',
      'inner.title': 'Domestic Build', 'inner.gold': 'Treasury', 'inner.built': 'Built', 'inner.queue': 'Build Queue',
      'inner.free': 'Available Provinces', 'inner.empty': 'free', 'inner.left': 'left', 'inner.days': 'days',
      'inner.none': 'Queue is empty. Pick a province below to start.', 'inner.noLand': 'No free province left.',
      'b.farm': 'Farm', 'b.shop': 'Workshop', 'b.fort': 'Fort',
      'inner.tip': 'Farm 3d · Workshop 4d · Fort 5d. Gold is charged at start; output counts on completion; up to 3 jobs.',
      'stance.blitz': 'Blitz', 'stance.fort': 'Fortress', 'stance.naval': 'Sea Power', 'stance.opp': 'Opportunist',
      'cas.title': 'War Ledger', 'cas.daily': 'Daily Reports', 'nego.truce': 'Truce',
      'evt.title': 'Historical Event', 'evt.ok': 'OK'
    }
  };
  var lang = 'zh';
  try { lang = localStorage.getItem('ww_lang') || 'zh'; } catch (e) { }
  window.WWI18N = D;
  window.T = function (k, dv) {
    var t = D[lang] || D.zh;
    if (t[k] !== undefined) return t[k];
    if (D.zh[k] !== undefined) return D.zh[k];
    return dv === undefined ? k : dv;
  };
  window.setLang = function (l) {
    lang = (l === 'en') ? 'en' : 'zh';
    try { localStorage.setItem('ww_lang', lang); } catch (e) { }
    return lang;
  };
  window.getLang = function () { return lang; };
  /* ---- 英文模式界面标签兜底翻译（专名保留原文） ---- */
  var PH = {
    '国情':'State','内政':'Home','军备':'Army','科技':'Tech','国策':'Focus','空海':'Air/Sea',
    '战报':'Reports','图鉴':'Codex','设置':'Settings',
    '难度':'Difficulty','轻松':'Easy','标准':'Standard','硬核':'Hard',
    '画面':'Graphics','流畅':'Smooth','均衡':'Balanced','低端机自动开启流畅模式；切换后需重载':'Auto-smooth on low-end (reload to apply)',
    '领土':'Territory','金库':'Treasury','兵源':'Manpower','评级':'Rating','阶段':'Phase','科技':'Tech',
    '战争分数':'War Score','战争着色':'War coloring','政治着色':'Political coloring','人口着色':'Population coloring',
    '国家本色':'National colors','前线显示 开/关':'Frontline On/Off','历史准确 关':'Historical accuracy Off',
    '在役军团':'Army groups','将领':'Generals','兵种配比':'Unit mix','师编制':'Division Template','应用配比':'Apply mix',
    '招募将领':'Recruit general','存档槽':'Save slot','存档 1':'Save 1','存档 2':'Save 2','存档 3':'Save 3',
    '导入存档':'Import save','导出存档':'Export save','生成分享码':'Create share code',
    '时间轴回放':'Timeline replay','撤销上一步':'Undo last step','回放：上一步/下一步':'Replay: prev / next',
    '搜索国家':'Search country','旗帜图鉴（点击查看）':'Flag codex (tap to view)',
    '未升级':'Not upgraded','完成当前目标':'Complete the current objective',
    '历史事件：冬季战争':'Historical event: Winter War','发动国家特色':'Launch national focus',
    '成就':'Achievements','盟友':'Allies','同盟中':'In alliance','和会主席':'Peace congress chair',
    '作战指挥台':'Field Command','亡国档案':'Fallen nations','搜索':'Search','关闭':'Close','取消':'Cancel','确定':'OK','提交':'Submit','赔款':'Reparations','要求割让（最多 3 块）':'Demand Territory (max 3)','停战期':'Truce','不设':'None','对方无地可割':'No territory to cede',
    '赔款越多、割地越多，对方越容易接受；停战期越长越容易谈成。成功率实时估算。':'More reparations or territory and a longer truce improve acceptance. Probability is estimated live.',
    '接受概率 —':'Acceptance —','长按查看 · 松开继续操作':'Long press · release to continue',
    '争夺制空':'Contested air','丧失制空':'Air lost','步兵师':'Infantry','机械化师':'Motorized','装甲师':'Panzer',
    '步兵':'Infantry','装甲':'Armor','炮兵':'Artillery',
    '没有舰船就无法渡海；战时每 60 天可能沉船，需持续补充。':'No ships, no sea crossing; in wartime a hull may sink every 60 days, keep replacing.',
    '装甲克步兵、炮兵克装甲、步兵克炮兵。':'Armor beats infantry, artillery beats armor, infantry beats artillery.',
    '陆军':'Army','海军':'Navy','空军':'Air Force','民心':'Mor.','经济':'Economy',
    '陆战':'Land combat','税收':'Tax','未升级':'Not upgraded','争夺制空':'Contested air','掌握制空':'Air supremacy',
    '综合科技':'Overall tech','旗帜图鉴（点击查看）':'Flag codex (tap to view)','亡国档案':'Fallen nations',
    '领袖与同盟':'Leader & allies','世界领袖':'World leader','操作':'Actions','补给着色':'Supply map',
    '领袖召集盟友参战 120 金':'Leader calls allies to war (120 gold)','① 统一本洲':'① Unify the continent',
    '还没有国家灭亡。':'No nations have fallen yet.','暂无盟友':'No allies','暂无交战':'No active war',
    '前线暂无战事':'No fighting on the front','国内平稳':'The homeland is calm',
    '国家':'State','军事':'Army','更多':'More','紧张':'Tens.','装备':'Eqp.','补给':'Sup.','良':'OK','一般':'Fair','差':'Low',
    '点选一个国家':'Tap a nation','作为你要执掌的势力':'to lead','我的国家':'My nation','人口':'Population','兵力':'Troops','征兵':'Recruit','进军':'Advance','和谈':'Negotiate','领土':'Territory','块':'tiles'
  };
  var UNITS = [['块','tiles'],['金','gold'],['天','days'],['队','wings'],['艘','ships'],['点','pts'],['名','generals'],['人','men']];
  function conv(str){
    var s2 = str.trim().replace(/：/g, ': ').replace(/ {2,}/g, ' ');
    if (!s2) return null;
    if (PH[s2] !== undefined) return PH[s2];
    var m0 = s2.match(/^评级 ([A-Z+]+)$/); if (m0) return 'Grade '+m0[1];
    var t0 = s2.match(/^(平原|丘陵|山地|森林|沙漠|城市|沼泽|高原|岛屿) · (.+)$/);
    if (t0){ var TER={平原:'Plains',丘陵:'Hills',山地:'Mountains',森林:'Forest',沙漠:'Desert',城市:'Urban',沼泽:'Marsh',高原:'Plateau',岛屿:'Island'}; return TER[t0[1]]+' · '+t0[2]; }
    var m = s2.match(/^(\d+(?:\.\d+)?k?) (块|金|天|队|艘|点|名|人)$/);
    if (m){ for (var i=0;i<UNITS.length;i++) if (UNITS[i][0]===m[2]) return m[1]+' '+UNITS[i][1]; }
    m = s2.match(/^(\S+) Lv\.(\d+)$/);
    if (m) return (PH[m[1]] || m[1])+' Lv.'+m[2];
    m = s2.match(/^(在役|已阵亡) · 战力 \+(\d+)%$/);
    if (m) return (m[1]==='在役'?'Active':'KIA')+' · Power +'+m[2]+'%';
    m = s2.match(/^围城 (\d+)%$/); if (m) return 'Siege '+m[1]+'%';
    m = s2.match(/^第 (\d+) 天$/); if (m) return 'Day '+m[1];
    m = s2.match(/^接受概率 (\d+)%$/); if (m) return 'Acceptance '+m[1]+'%';
    m = s2.match(/^将领 · 在役 (\d+)\/(\d+)$/); if (m) return 'Generals · Active '+m[1]+'/'+m[2];
    m = s2.match(/^成就（(\d+)\/(\d+)）$/); if (m) return 'Achievements ('+m[1]+'/'+m[2]+')';
    m = s2.match(/^盟友（(\d+)）$/); if (m) return 'Allies ('+m[1]+')';
    m = s2.match(/^(\d+) 天内领土翻倍$/); if (m) return 'Double territory in '+m[1]+' days';
    m = s2.match(/^(\d+) 天 · (前置|Requires): ?(.*)$/);
    if (m) return m[1]+' days · Requires: '+m[3];
    m = s2.match(/^(.+) · (\d+) 金$/); if (m) return m[1]+' · '+m[2]+' gold';
    m = s2.match(/^招募将领 (\d+) 金$/); if (m) return 'Recruit general '+m[1]+' gold';
    m = s2.match(/^(.+) · (\d+) 点$/); if (m) return m[1]+' · '+m[2]+' pts';
    m = s2.match(/^(.+?) (\d+) 点$/); if (m) return m[1]+' '+m[2]+' pts';
    m = s2.match(/^陆战 \+(\d+)%$/); if (m) return 'Land +'+m[1]+'%';
    m = s2.match(/^税收 \+(\d+(?:\.\d+)?)%$/); if (m) return 'Tax +'+m[1]+'%';
    m = s2.match(/^综合科技 (\d+(?:\.\d+)?) · 金库 (\d+) 金。四条分支各自独立，升级会小幅提升综合科技。$/);
    if (m) return 'Overall tech '+m[1]+' · Treasury '+m[2]+' gold. Four branches are independent; each upgrade raises overall tech slightly.';
    if (s2.indexOf('装甲克步兵') === 0){
      return s2.replace(/装甲/g,'Armor').replace(/步兵/g,'Infantry').replace(/炮兵/g,'Artillery')
        .replace(/克/g,' beats ').replace(/、/g,', ').replace(/。/g,'. ').replace(/\s+/g,' ').trim();
    }
    m = s2.match(/^你的国家 · 领土 (\d+) 块 · 交战 (\d+) 国$/); if (m) return 'Your nation · territory '+m[1]+' · at war with '+m[2];
    m = s2.match(/^(\d+) 军团$/); if (m) return m[1]+' armies';
    m = s2.match(/^(.+) · (\d+) 军团$/); if (m) return m[1]+' · '+m[2]+' armies';
    m = s2.match(/^科技升级 (\d+) 金$/); if (m) return 'Upgrade tech '+m[1]+' gold';
    m = s2.match(/^同盟 (\d+) 国$/); if (m) return 'Allies '+m[1];
    m = s2.match(/^(\d+) 天 · 占 (\d+) 块 · 力比 (\d+(?:\.\d+)?)$/);
    if (m) return m[1]+' days · '+m[2]+' tiles · ratio '+m[3];
    return s2 === str.trim() ? null : s2;
  }
  function pass(root){
    if (lang !== 'en' || !root || root.__trBusy) return;
    root.__trBusy = 1;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n, hits=[];
    while ((n = w.nextNode())) { var r = conv(n.nodeValue); if (r !== null && r !== n.nodeValue) hits.push([n, r]); }
    for (var i=0;i<hits.length;i++){ var nd=hits[i][0]; if(nd.__zhText===undefined) nd.__zhText=nd.nodeValue; nd.nodeValue=hits[i][1]; }
    root.querySelectorAll('[placeholder]').forEach(function(el){
      var q = el.getAttribute('placeholder'); var r = conv(q); if (r !== null && r !== q) el.setAttribute('placeholder', r);
    });
    root.__trBusy = 0;
  }
  window.__uiTr = pass;
  function watch(){
    ['sysBody','pActs','pActs2','hudL','nego','sheet','hud','navBar','pBelt','topBar'].forEach(function(id){
      var el = document.getElementById(id); if (!el) return;
      if (el.__obs) return;
      var ob = new MutationObserver(function(){ pass(el); });
      ob.observe(el, {childList:true, subtree:true, characterData:true});
      el.__obs = ob; pass(el);
    });
    pass(document.body);
  }
  if (lang === 'en') setTimeout(watch, 600);
  var _sl = window.setLang;
  window.setLang = function(l){ var r = _sl(l); try{ if(window.__setUILang) window.__setUILang(r); }catch(e){} setTimeout(function(){ if (r === 'en') watch(); }, 60); return r; };

})();
