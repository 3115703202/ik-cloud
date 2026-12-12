/* 世界大战模拟 · 内核（纯逻辑，可在 node 中跑） */
(function (global) {
  'use strict';

  var W = {};
  var DATA = global.WW_DATA || null;

  W.ERAS = {
    modern: { key: 'modern', name: '现代', date: '2020-01-01', label: '现代世界' },
    ww2: { key: 'ww2', name: '二战', date: '1939-09-01', label: '二战 1939' }
  };

  var PALETTE = [
    '#c1503f', '#3f6fa8', '#4d8a5f', '#b8873c', '#7a5aa8', '#8a4a63',
    '#4f8f96', '#9a7a3a', '#5a7f4a', '#a05a4a', '#4a6a8a', '#6f7f5a',
    '#8f5a8f', '#3f8f7a', '#a8774a', '#5a5f9a', '#8a7a4a', '#4a8a8a',
    '#9a4a5a', '#6a8a3a', '#7a4a3a', '#4a7a9a', '#8a6a3a', '#5f5f6f'
  ];
  var COLOR_FIX = {
    CN: '#c9433f', US: '#4a6fb5', RU: '#3f8f6a', IN: '#d08a3a', BR: '#8fae3f',
    FR: '#5b6fc0', GB: '#a060a8', DE: '#8a7f6a', JP: '#b03a52', IT: '#7f9a4a',
    CA: '#c46a6a', AU: '#c2a05a', MX: '#4f8f5a', AR: '#6f9fc4', ZA: '#c08a4a',
    EG: '#c2a878', TR: '#b05a4a', IR: '#4f8f86', SA: '#5f9a5a', ID: '#a85a4a',
    KR: '#5a7fb0', NG: '#5f9a6a', PK: '#3f7a4a', UA: '#b0a04a', PL: '#c06a6a',
    ES: '#c08a3a', SE: '#5a8aa8', NO: '#7a5a6a', FI: '#6a8aa0', DK: '#a05a5a',
    NL: '#c07a3a', BE: '#b0a04a', CH: '#b05a5a', AT: '#c0a0a0', GR: '#5a8ab0',
    PT: '#4f8a5a', IE: '#5a9a5a', IS: '#8aa0b0', CZ: '#9a8a6a', HU: '#a08a5a',
    RO: '#b09a5a', BG: '#7a9a5a', RS: '#8a5a5a', HR: '#a07a5a', TH: '#a05a7a',
    VN: '#c05a4a', PH: '#5a7ac0', MY: '#4f8a7a', SG: '#c05a6a', MM: '#b09a4a',
    KP: '#8a5a7a', MN: '#a08a5a', KZ: '#5a9a8a', UZ: '#5a8a9a', AF: '#8a7a5a',
    IQ: '#9a8a5a', SY: '#9a6a5a', IL: '#5a8a8a', JO: '#8a9a5a', AE: '#a08a5a',
    YE: '#9a7a4a', OM: '#8a7a6a', LB: '#a06a6a', CU: '#c05a5a', VE: '#a08a3a',
    CL: '#b05a4a', PE: '#b07a4a', CO: '#b0a03a', EC: '#a0a05a', BO: '#8a7a4a',
    PY: '#a05a5a', UY: '#6f9fc4', NZ: '#5a7a9a', LK: '#b08a4a', NP: '#a05a4a',
    BD: '#4f8a5a', ET: '#5a8a4a', KE: '#b05a4a', TZ: '#5a9a7a', SD: '#b0a05a',
    LY: '#5a9a8a', DZ: '#5a8a7a', MA: '#b05a4a', TN: '#a07a5a', GH: '#a08a4a',
    SN: '#5a8a5a', ML: '#8a9a4a', NE: '#a0904a', TD: '#9a8a4a', CM: '#5a8a4a',
    AO: '#a05a4a', MZ: '#5a9a8a', ZW: '#8a9a5a', ZM: '#5a8a6a', MG: '#a07a5a',
    CD: '#5a8a8a', CG: '#a08a5a', GA: '#5a9a6a', CF: '#9a8a5a'
  };
  W.COLOR_FIX = COLOR_FIX;

  // ---------------- 二战 1939 ----------------
  var SHORT_NAME = {
    '朝鲜民主主义人民共和国': '朝鲜', '大韩民国': '韩国', '阿拉伯联合酋长国': '阿联酋',
    '刚果民主共和国': '刚果(金)', '刚果共和国': '刚果(布)', '中非共和国': '中非',
    '赤道几内亚': '赤几', '巴布亚新几内亚': '巴新', '特立尼达和多巴哥': '特立尼达',
    '波斯尼亚和黑塞哥维那': '波黑', '北马其顿共和国': '北马其顿', '多米尼加共和国': '多米尼加',
    '圣多美和普林西比': '圣多美', '南苏丹': '南苏丹', '所罗门群岛': '所罗门'
  };
  var MODERN_FLAG = {
    CN: 'prc', RU: 'ru', IN: 'in', JP: 'jp', US: 'us', GB: 'uk', FR: 'fr', DE: 'de', IT: 'it',
    BR: 'br', MX: 'mx', TR: 'tr', EG: 'eg', TH: 'th', PL: 'pl', SE: 'se', NO: 'no', DK: 'dk',
    NL: 'nl', BE: 'be', ES: 'es', PT: 'pt', IE: 'ie', GR: 'gr', RO: 'ro', HU: 'hu', BG: 'bg',
    AL: 'al', EE: 'ee', LV: 'lv', LT: 'lt', MN: 'mn', NP: 'np', SA: 'sa', AF: 'af', IR: 'ir',
    IQ: 'iq', AR: 'ar', CL: 'cl', PE: 'pe', CO: 'co', VE: 've', CU: 'cu', ET: 'et', LR: 'lr',
    OM: 'om', YE: 'ye', PS: 'ps', FI: 'fi', CH: 'ch'
  };
  var WW2_MAP = {
    DE: 'DE', AT: 'DE', CZ: 'DE', SK: 'DE', PL: 'PL',
    FR: 'FR', DZ: 'FR', MA: 'FR', TN: 'FR', SN: 'FR', ML: 'FR', NE: 'FR', TD: 'FR', CF: 'FR',
    CG: 'FR', GA: 'FR', CI: 'FR', BF: 'FR', MR: 'FR', DJ: 'FR', MG: 'FR', VN: 'FR', LA: 'FR',
    KH: 'FR', SY: 'FR', LB: 'FR', TF: 'FR', NC: 'FR', GF: 'FR',
    GB: 'GB', IN: 'GB', PK: 'GB', BD: 'GB', MM: 'GB', LK: 'GB', AU: 'GB', NZ: 'GB', CA: 'GB',
    ZA: 'GB', ZW: 'GB', ZM: 'GB', MW: 'GB', TZ: 'GB', KE: 'GB', UG: 'GB', NG: 'GB', GH: 'GB',
    SL: 'GB', GM: 'GB', SD: 'GB', SS: 'GB', CY: 'GB', MT: 'GB', IL: 'GB', JO: 'GB', KW: 'GB',
    QA: 'GB', BH: 'GB', AE: 'GB', SG: 'GB', MY: 'GB', BN: 'GB', GY: 'GB', TT: 'GB', JM: 'GB',
    FJ: 'GB', PG: 'GB', SB: 'GB', VU: 'GB', FK: 'GB', BZ: 'GB', BS: 'GB', EG: 'EG', IE: 'IE',
    IT: 'IT', LY: 'IT', ER: 'IT', SO: 'IT', AL: 'AL', ET: 'ET',
    RU: 'SU', UA: 'SU', BY: 'SU', KZ: 'SU', UZ: 'SU', TM: 'SU', TJ: 'SU', KG: 'SU', GE: 'SU',
    AM: 'SU', AZ: 'SU', EE: 'EE', LV: 'LV', LT: 'LT', MD: 'RO',
    JP: 'JP', KR: 'JP', KP: 'JP', TW: 'JP', FM: 'JP', MH: 'JP', PW: 'JP',
    CN: 'CN', MN: 'MN', NP: 'NP', BT: 'BT', PS: 'PS',
    US: 'US', PH: 'US', PR: 'US', CU: 'CU', DO: 'DO', HT: 'HT', MX: 'MX', GT: 'GT', HN: 'HN',
    SV: 'SV', NI: 'NI', CR: 'CR', PA: 'PA', CO: 'CO', VE: 'VE', EC: 'EC', PE: 'PE', BO: 'BO',
    BR: 'BR', PY: 'PY', UY: 'UY', AR: 'AR', CL: 'CL',
    SE: 'SE', NO: 'NO', DK: 'DK', IS: 'IS', FI: 'FI', NL: 'NL', SR: 'NL', ID: 'NL',
    BE: 'BE', CD: 'BE', RW: 'BE', BI: 'BE', LU: 'LU', CH: 'CH', ES: 'ES', PT: 'PT',
    AO: 'PT', MZ: 'PT', GW: 'PT', TL: 'PT',
    TR: 'TR', IR: 'IR', IQ: 'IQ', SA: 'SA', YE: 'YE', OM: 'OM', AF: 'AF', TH: 'TH',
    RS: 'YU', HR: 'YU', SI: 'YU', BA: 'YU', MK: 'YU', ME: 'YU', XK: 'YU',
    RO: 'RO', HU: 'HU', BG: 'BG', GR: 'GR', LR: 'LR',
    GN: 'FR', TG: 'FR', BJ: 'FR', CM: 'FR', DZ: 'FR', GQ: 'ES', EH: 'ES',
    NA: 'GB', BW: 'GB', LS: 'GB', SZ: 'GB', SS: 'GB', BT: 'GB', PS: 'GB', IS: 'DK'
  };

  var WW2_NATIONS = {
    DE: { z: '德国', p: 79, g: 400, t: 12000, tech: 1.4, aggr: 0.9, flag: 'reich', am: 9 },
    SU: { z: '苏联', p: 170, g: 430, t: 9000, tech: 1.02, aggr: 0.55, flag: 'ussr', am: 8 },
    GB: { z: '英国', p: 300, g: 380, t: 5600, tech: 1.2, aggr: 0.5, flag: 'uk', am: 6 },
    FR: { z: '法国', p: 110, g: 250, t: 4600, tech: 0.95, aggr: 0.45, flag: 'fr' },
    IT: { z: '意大利', p: 45, g: 140, t: 3200, tech: 0.95, aggr: 0.8, flag: 'it', am: 5 },
    JP: { z: '日本', p: 105, g: 200, t: 7000, tech: 1.14, aggr: 0.9, flag: 'jp', am: 8 },
    CN: { z: '中国', p: 520, g: 120, t: 8000, tech: 0.58, aggr: 0.7, flag: 'roc', am: 8 },
    US: { z: '美国', p: 131, g: 900, t: 3000, tech: 1.26, aggr: 0.2, flag: 'us', am: 6 },
    PL: { z: '波兰', p: 35, g: 40, t: 1300, tech: 0.85, aggr: 0.5, flag: 'pl' },
    FI: { z: '芬兰', p: 3.7, g: 12, t: 420, tech: 1.0, aggr: 0.4, flag: 'fi' },
    SE: { z: '瑞典', p: 6.3, g: 25, t: 380, tech: 1.1, aggr: 0.1, flag: 'se' },
    NO: { z: '挪威', p: 2.9, g: 8, t: 160, tech: 1.0, aggr: 0.1, flag: 'no' },
    DK: { z: '丹麦', p: 3.8, g: 10, t: 90, tech: 1.0, aggr: 0.05, flag: 'dk' },
    NL: { z: '荷兰', p: 70, g: 40, t: 450, tech: 1.05, aggr: 0.1, flag: 'nl' },
    BE: { z: '比利时', p: 22, g: 30, t: 420, tech: 1.05, aggr: 0.1, flag: 'be' },
    CH: { z: '瑞士', p: 4.2, g: 15, t: 350, tech: 1.1, aggr: 0.05, flag: 'ch' },
    ES: { z: '西班牙', p: 26, g: 30, t: 700, tech: 0.8, aggr: 0.2, flag: 'es' },
    PT: { z: '葡萄牙', p: 15, g: 10, t: 300, tech: 0.8, aggr: 0.1, flag: 'pt' },
    IE: { z: '爱尔兰', p: 3, g: 5, t: 90, tech: 0.9, aggr: 0.05, flag: 'ie' },
    IS: { z: '冰岛', p: 0.12, g: 1, t: 12, tech: 0.9, aggr: 0.05, flag: 'is' },
    TR: { z: '土耳其', p: 17.5, g: 25, t: 900, tech: 0.8, aggr: 0.2, flag: 'tr' },
    IR: { z: '伊朗', p: 15, g: 15, t: 500, tech: 0.7, aggr: 0.08, flag: 'ir' },
    IQ: { z: '伊拉克', p: 3.7, g: 5, t: 180, tech: 0.65, aggr: 0.08, flag: 'iq' },
    SA: { z: '沙特阿拉伯', p: 5, g: 3, t: 120, tech: 0.5, aggr: 0.08, flag: 'sa' },
    AF: { z: '阿富汗', p: 7, g: 3, t: 150, tech: 0.45, aggr: 0.08, flag: 'af' },
    TH: { z: '泰国', p: 15, g: 8, t: 260, tech: 0.6, aggr: 0.08, flag: 'th' },
    BR: { z: '巴西', p: 41, g: 30, t: 600, tech: 0.7, aggr: 0.08, flag: 'br' },
    AR: { z: '阿根廷', p: 13, g: 20, t: 350, tech: 0.75, aggr: 0.08, flag: 'ar' },
    MX: { z: '墨西哥', p: 19.6, g: 15, t: 320, tech: 0.7, aggr: 0.08, flag: 'mx' },
    CL: { z: '智利', p: 5, g: 8, t: 150, tech: 0.7, aggr: 0.08, flag: 'cl' },
    PE: { z: '秘鲁', p: 6.5, g: 5, t: 140, tech: 0.6, aggr: 0.08, flag: 'pe' },
    CO: { z: '哥伦比亚', p: 8.7, g: 6, t: 160, tech: 0.6, aggr: 0.08, flag: 'co' },
    VE: { z: '委内瑞拉', p: 3.7, g: 4, t: 100, tech: 0.6, aggr: 0.08, flag: 've' },
    CU: { z: '古巴', p: 4.2, g: 3, t: 90, tech: 0.65, aggr: 0.08, flag: 'cu' },
    EG: { z: '埃及', p: 16, g: 8, t: 280, tech: 0.6, aggr: 0.2, flag: 'eg' },
    ET: { z: '埃塞俄比亚', p: 17, g: 3, t: 240, tech: 0.4, aggr: 0.08, flag: 'et' },
    YU: { z: '南斯拉夫', p: 15, g: 12, t: 700, tech: 0.75, aggr: 0.3, flag: 'yu' },
    RO: { z: '罗马尼亚', p: 19, g: 15, t: 850, tech: 0.75, aggr: 0.35, flag: 'ro' },
    HU: { z: '匈牙利', p: 9, g: 10, t: 450, tech: 0.8, aggr: 0.45, flag: 'hu' },
    BG: { z: '保加利亚', p: 6.3, g: 6, t: 320, tech: 0.7, aggr: 0.35, flag: 'bg' },
    GR: { z: '希腊', p: 7.2, g: 8, t: 380, tech: 0.75, aggr: 0.25, flag: 'gr' },
    AL: { z: '阿尔巴尼亚', p: 1.1, g: 1, t: 60, tech: 0.5, aggr: 0.2, flag: 'al' },
    EE: { z: '爱沙尼亚', p: 1.1, g: 2, t: 60, tech: 0.8, aggr: 0.1, flag: 'ee' },
    LV: { z: '拉脱维亚', p: 2, g: 2, t: 90, tech: 0.8, aggr: 0.1, flag: 'lv' },
    LT: { z: '立陶宛', p: 2.4, g: 2, t: 110, tech: 0.8, aggr: 0.1, flag: 'lt' },
    MN: { z: '蒙古', p: 0.8, g: 1, t: 40, tech: 0.5, aggr: 0.1, flag: 'mn' },
    NP: { z: '尼泊尔', p: 5.6, g: 2, t: 70, tech: 0.4, aggr: 0.1, flag: 'np' },
    BT: { z: '不丹', p: 0.2, g: 0.3, t: 10, tech: 0.35, aggr: 0.05, flag: 'bt' },
    PS: { z: '巴勒斯坦', p: 1, g: 1, t: 30, tech: 0.5, aggr: 0.2, flag: 'ps' },
    OM: { z: '阿曼', p: 0.5, g: 1, t: 15, tech: 0.4, aggr: 0.1, flag: 'om' },
    YE: { z: '也门', p: 2, g: 1, t: 40, tech: 0.4, aggr: 0.15, flag: 'ye' },
    LR: { z: '利比里亚', p: 1, g: 1, t: 20, tech: 0.4, aggr: 0.05, flag: 'lr' }
  };

  // 二战开局
  var WW2_WARS = [['DE', 'PL'], ['DE', 'GB'], ['DE', 'FR'], ['JP', 'CN']];
  var NEUTRAL = { CH: 1, SE: 1, IE: 1, PT: 1, ES: 1, TR: 1, AF: 1, SA: 1, YE: 1, OM: 1, LR: 1, IS: 1, BT: 1, NP: 1, MN: 1 };
  var WW2_ALLIES = [['DE', 'IT'], ['DE', 'JP'], ['GB', 'FR'], ['GB', 'PL']];


  // ---------- 一战 1914 ----------
  var WW1_MAP = {DE:'DE', AT:'AH', HU:'AH', CZ:'AH', SK:'AH', SI:'AH', HR:'AH', BA:'AH', RU:'RU', BY:'RU', UA:'RU', MD:'RU', LT:'RU', LV:'RU', EE:'RU', FI:'RU', PL:'RU', GE:'RU', AM:'RU', AZ:'RU', KZ:'RU', UZ:'RU', TM:'RU', TJ:'RU', KG:'RU', TR:'TR', SY:'TR', IQ:'TR', IL:'TR', JO:'TR', LB:'TR', PS:'TR', SA:'TR', YE:'TR', GB:'GB', IE:'GB', IN:'GB', PK:'GB', BD:'GB', MM:'GB', LK:'GB', AU:'GB', NZ:'GB', CA:'GB', ZA:'GB', EG:'GB', SD:'GB', SS:'GB', NG:'GB', GH:'GB', KE:'GB', UG:'GB', TZ:'DE', ZM:'GB', ZW:'GB', MW:'GB', SL:'GB', GM:'GB', LS:'GB', BW:'GB', SZ:'GB', MY:'GB', SG:'GB', BN:'GB', CY:'GB', MT:'GB', AE:'GB', QA:'GB', BH:'GB', KW:'GB', GY:'GB', TT:'GB', JM:'GB', BS:'GB', BZ:'GB', FJ:'GB', PG:'DE', SB:'DE', VU:'GB', FR:'FR', DZ:'FR', MA:'FR', TN:'FR', SN:'FR', ML:'FR', NE:'FR', TD:'FR', CF:'FR', CG:'FR', GA:'FR', CI:'FR', BF:'FR', MR:'FR', DJ:'FR', MG:'FR', VN:'FR', LA:'FR', KH:'FR', NC:'FR', GF:'FR', GN:'FR', BJ:'FR', TG:'DE', CM:'DE', NA:'DE', RW:'DE', BI:'DE', CD:'BE', IT:'IT', LY:'IT', ER:'IT', SO:'IT', JP:'JP', KR:'JP', KP:'JP', TW:'JP', US:'US', PH:'US', CN:'CN', MN:'CN', RS:'RS', MK:'RS', ME:'ME', BE:'BE', PT:'PT', AO:'PT', MZ:'PT', GW:'PT', TL:'PT', NL:'NL', ID:'NL', SR:'NL', ES:'ES', GQ:'ES', IS:'DK', LU:'LU', AL:'AL', BG:'BG', RO:'RO', GR:'GR', IR:'IR', AF:'AF', TH:'TH', ET:'ET', LR:'LR', NP:'NP', BT:'BT', OM:'OM', MX:'MX', GT:'GT', HN:'HN', SV:'SV', NI:'NI', CR:'CR', PA:'PA', CO:'CO', VE:'VE', EC:'EC', PE:'PE', BR:'BR', BO:'BO', PY:'PY', UY:'UY', AR:'AR', CL:'CL', CU:'CU', DO:'DO', HT:'HT'};
  var WW1_NATIONS = {
    DE:{z:'德意志帝国',p:67,g:900,t:13000,tech:1.35,aggr:0.95,flag:'reich',am:9,cap:'DE'},
    AH:{z:'奥匈帝国',p:51,g:400,t:9000,tech:0.95,aggr:0.8,flag:'ah',am:7,cap:'AT'},
    RU:{z:'俄罗斯帝国',p:175,g:600,t:12000,tech:0.85,aggr:0.6,flag:'ru',am:9,cap:'RU'},
    GB:{z:'大英帝国',p:45,g:1200,t:6200,tech:1.25,aggr:0.5,flag:'uk',am:6,cap:'GB'},
    FR:{z:'法兰西',p:39,g:500,t:8600,tech:1.05,aggr:0.55,flag:'fr',am:7,cap:'FR'},
    IT:{z:'意大利',p:36,g:250,t:4500,tech:0.9,aggr:0.6,flag:'it',am:5,cap:'IT'},
    TR:{z:'奥斯曼帝国',p:21,g:150,t:3400,tech:0.75,aggr:0.6,flag:'tr',am:4,cap:'TR'},
    JP:{z:'大日本帝国',p:55,g:200,t:3600,tech:1.05,aggr:0.7,flag:'jp',am:4,cap:'JP'},
    US:{z:'美国',p:98,g:1500,t:3200,tech:1.2,aggr:0.15,flag:'us',am:4,cap:'US'},
    RS:{z:'塞尔维亚',p:4.5,g:20,t:2600,tech:0.8,aggr:0.6,flag:'rs',am:3,cap:'RS'},
    ME:{z:'黑山',p:0.5,g:3,t:300,tech:0.7,aggr:0.5,flag:'me',am:2,cap:'ME'},
    BE:{z:'比利时',p:7.6,g:40,t:800,tech:1.0,aggr:0.1,flag:'be',am:2,cap:'BE'},
    RO:{z:'罗马尼亚',p:7.5,g:30,t:1900,tech:0.8,aggr:0.35,flag:'ro',am:3,cap:'RO'},
    BG:{z:'保加利亚',p:4.8,g:20,t:1600,tech:0.8,aggr:0.5,flag:'bg',am:3,cap:'BG'},
    GR:{z:'希腊',p:4.8,g:20,t:1300,tech:0.8,aggr:0.3,flag:'gr',am:3,cap:'GR'},
    PT:{z:'葡萄牙',p:6,g:20,t:700,tech:0.9,aggr:0.1,flag:'pt',am:2,cap:'PT'},
    ES:{z:'西班牙',p:20,g:60,t:1600,tech:0.8,aggr:0.1,flag:'es',am:3,cap:'ES'},
    NL:{z:'荷兰',p:6,g:40,t:900,tech:0.9,aggr:0.1,flag:'nl',am:2,cap:'NL'},
    CH:{z:'瑞士',p:3.8,g:20,t:800,tech:0.95,aggr:0.05,flag:'ch',am:2,cap:'CH'},
    SE:{z:'瑞典',p:5.7,g:25,t:1000,tech:0.9,aggr:0.08,flag:'se',am:2,cap:'SE'},
    NO:{z:'挪威',p:2.4,g:10,t:450,tech:0.85,aggr:0.05,flag:'no',am:2,cap:'NO'},
    DK:{z:'丹麦',p:2.9,g:12,t:350,tech:0.85,aggr:0.05,flag:'dk',am:2,cap:'DK'},
    LU:{z:'卢森堡',p:0.26,g:2,t:60,tech:0.8,aggr:0.05,flag:'lu',am:1,cap:'LU'},
    AL:{z:'阿尔巴尼亚',p:0.8,g:3,t:250,tech:0.7,aggr:0.2,flag:'al',am:1,cap:'AL'},
    IR:{z:'波斯',p:10,g:20,t:900,tech:0.6,aggr:0.15,flag:'ir',am:3,cap:'IR'},
    AF:{z:'阿富汗',p:6,g:8,t:600,tech:0.5,aggr:0.2,flag:'af',am:2,cap:'AF'},
    CN:{z:'中华民国',p:440,g:80,t:4200,tech:0.4,aggr:0.4,flag:'cn5',am:6,cap:'CN'},
    TH:{z:'暹罗',p:8,g:10,t:700,tech:0.55,aggr:0.15,flag:'th',am:2,cap:'TH'},
    ET:{z:'埃塞俄比亚',p:11,g:6,t:500,tech:0.5,aggr:0.15,flag:'et',am:2,cap:'ET'},
    LR:{z:'利比里亚',p:1.5,g:1,t:120,tech:0.4,aggr:0.05,flag:'lr',am:1,cap:'LR'},
    NP:{z:'尼泊尔',p:5,g:4,t:250,tech:0.5,aggr:0.1,flag:'np',am:1,cap:'NP'},
    BT:{z:'不丹',p:0.3,g:1,t:60,tech:0.4,aggr:0.05,flag:'bt',am:1,cap:'BT'},
    OM:{z:'阿曼',p:0.5,g:2,t:150,tech:0.4,aggr:0.08,flag:'om',am:1,cap:'OM'},
    MX:{z:'墨西哥',p:15,g:20,t:900,tech:0.6,aggr:0.15,flag:'mx',am:3,cap:'MX'},
    BR:{z:'巴西',p:25,g:25,t:800,tech:0.6,aggr:0.12,flag:'br',am:3,cap:'BR'},
    AR:{z:'阿根廷',p:8,g:20,t:700,tech:0.65,aggr:0.12,flag:'ar',am:3,cap:'AR'},
    CL:{z:'智利',p:3.5,g:8,t:350,tech:0.6,aggr:0.1,flag:'cl',am:2,cap:'CL'},
    PE:{z:'秘鲁',p:4.5,g:6,t:300,tech:0.55,aggr:0.1,flag:'pe',am:2,cap:'PE'},
    CO:{z:'哥伦比亚',p:5,g:6,t:250,tech:0.5,aggr:0.08,flag:'co',am:2,cap:'CO'},
    VE:{z:'委内瑞拉',p:2.5,g:5,t:200,tech:0.5,aggr:0.08,flag:'ve',am:2,cap:'VE'},
    CU:{z:'古巴',p:2.5,g:4,t:200,tech:0.5,aggr:0.08,flag:'cu',am:2,cap:'CU'},
    BO:{z:'玻利维亚',p:2,g:3,t:200,tech:0.45,aggr:0.06,flag:'bo',am:1,cap:'BO'},
    PY:{z:'巴拉圭',p:0.8,g:2,t:150,tech:0.45,aggr:0.06,flag:'py',am:1,cap:'PY'},
    UY:{z:'乌拉圭',p:1.2,g:3,t:150,tech:0.5,aggr:0.05,flag:'uy',am:1,cap:'UY'},
    EC:{z:'厄瓜多尔',p:2,g:2,t:150,tech:0.45,aggr:0.05,flag:'ec',am:1,cap:'EC'},
    GT:{z:'危地马拉',p:2,g:2,t:150,tech:0.4,aggr:0.05,flag:'gt',am:1,cap:'GT'},
    HN:{z:'洪都拉斯',p:0.6,g:1,t:120,tech:0.4,aggr:0.05,flag:'hn',am:1,cap:'HN'},
    SV:{z:'萨尔瓦多',p:1,g:1,t:100,tech:0.4,aggr:0.05,flag:'sv',am:1,cap:'SV'},
    NI:{z:'尼加拉瓜',p:0.7,g:1,t:100,tech:0.4,aggr:0.05,flag:'ni',am:1,cap:'NI'},
    CR:{z:'哥斯达黎加',p:0.4,g:1,t:80,tech:0.4,aggr:0.05,flag:'cr',am:1,cap:'CR'},
    PA:{z:'巴拿马',p:0.4,g:1,t:80,tech:0.4,aggr:0.05,flag:'pa',am:1,cap:'PA'},
    DO:{z:'多米尼加',p:0.9,g:1,t:100,tech:0.4,aggr:0.05,flag:'do',am:1,cap:'DO'},
    HT:{z:'海地',p:2,g:1,t:100,tech:0.35,aggr:0.05,flag:'ht',am:1,cap:'HT'}
  };
  var WW1_WARS = [['AH','RS'],['DE','RU'],['DE','FR'],['DE','BE'],['GB','DE'],['AH','RU'],['JP','DE']];
  var WW1_ALLIES = [['DE','AH'],['DE','TR'],['AH','TR'],['GB','FR'],['GB','RU'],['FR','RU'],['GB','BE'],['GB','JP'],['FR','BE'],['RS','ME']];
  var WW1_NEUTRAL = { ES:1, NL:1, CH:1, SE:1, NO:1, DK:1, AL:1, IR:1, AF:1, TH:1, CN:1, US:1, LU:1, OM:1, NP:1, BT:1, LR:1, ET:1,
    MX:1, BR:1, AR:1, CL:1, PE:1, CO:1, VE:1, CU:1, BO:1, PY:1, UY:1, EC:1, GT:1, HN:1, SV:1, NI:1, CR:1, PA:1, DO:1, HT:1 };

  // ---------- 古典 117 ----------
  var CL_MAP = {IT:'ROM', FR:'ROM', ES:'ROM', PT:'ROM', GR:'ROM', TR:'ROM', SY:'ROM', IL:'ROM', JO:'ROM', LB:'ROM', EG:'ROM', LY:'ROM', TN:'ROM', DZ:'ROM', MA:'ROM', GB:'ROM', CH:'ROM', AT:'ROM', HU:'ROM', SI:'ROM', HR:'ROM', BA:'ROM', RS:'ROM', MK:'ROM', BG:'ROM', RO:'ROM', AL:'ROM', CY:'ROM', MT:'ROM', BE:'ROM', LU:'ROM', IR:'PAR', IQ:'PAR', AM:'PAR', GE:'PAR', AZ:'PAR', TM:'PAR', CN:'HAN', MN:'HAN', KP:'HAN', VN:'HAN', IN:'KUS', PK:'KUS', AF:'KUS', TJ:'KUS', UZ:'KUS', KG:'KUS', NP:'KUS', BT:'KUS', BD:'KUS', PL:'SAR', CZ:'SAR', SK:'SAR', LT:'SAR', LV:'SAR', EE:'SAR', FI:'SAR', BY:'SAR', UA:'SAR', RU:'SAR', KZ:'SAR', MD:'SAR', DE:'GER', NL:'GER', DK:'GER', SE:'GER', NO:'GER', IE:'GER', IS:'GER', ET:'AKS', ER:'AKS', PS:'ROM', ME:'ROM',
    SD:'TRI_NU', SS:'TRI_NU', SO:'TRI_NU', DJ:'TRI_NU',
    NG:'TRI_WA', NE:'TRI_WA', TD:'TRI_WA', CF:'TRI_WA', CM:'TRI_WA', SN:'TRI_WA', ML:'TRI_WA', MR:'TRI_WA', GN:'TRI_WA', GW:'TRI_WA', SL:'TRI_WA', LR:'TRI_WA', CI:'TRI_WA', BF:'TRI_WA', GH:'TRI_WA', TG:'TRI_WA', BJ:'TRI_WA', GM:'TRI_WA',
    CD:'TRI_CA', CG:'TRI_CA', GA:'TRI_CA', GQ:'TRI_CA', RW:'TRI_CA', BI:'TRI_CA', TZ:'TRI_CA', KE:'TRI_CA', UG:'TRI_CA', ZM:'TRI_CA', MW:'TRI_CA', AO:'TRI_CA',
    ZA:'TRI_SA', ZW:'TRI_SA', MZ:'TRI_SA', SZ:'TRI_SA', LS:'TRI_SA', BW:'TRI_SA', NA:'TRI_SA', MG:'TRI_SA',
    US:'TRI_NA', CA:'TRI_NA',
    MX:'TRI_CM', GT:'TRI_CM', BZ:'TRI_CM', SV:'TRI_CM', HN:'TRI_CM', NI:'TRI_CM', CR:'TRI_CM', PA:'TRI_CM', CU:'TRI_CM', JM:'TRI_CM', HT:'TRI_CM', DO:'TRI_CM', TT:'TRI_CM', BS:'TRI_CM',
    BR:'TRI_SM', GY:'TRI_SM', SR:'TRI_SM', PY:'TRI_SM', UY:'TRI_SM', AR:'TRI_SM', CO:'TRI_SM', VE:'TRI_SM', EC:'TRI_SM', PE:'TRI_SM', BO:'TRI_SM', CL:'TRI_SM',
    TH:'TRI_SE', MM:'TRI_SE', KH:'TRI_SE', LA:'TRI_SE', MY:'TRI_SE', ID:'TRI_SE', PH:'TRI_SE', TL:'TRI_SE', PG:'TRI_SE', FJ:'TRI_SE', SB:'TRI_SE', VU:'TRI_SE', NC:'TRI_SE', BN:'TRI_SE', LK:'TRI_SE', SA:'TRI_SE', YE:'TRI_SE', OM:'TRI_SE', AE:'TRI_SE', QA:'TRI_SE', BH:'TRI_SE', KW:'TRI_SE',
    KR:'TRI_EA', JP:'TRI_EA', NZ:'TRI_SE', AU:'TRI_SE' };

  var CL_NATIONS = {
    ROM:{z:'罗马帝国',p:60,g:900,t:16000,tech:1.3,aggr:0.85,flag:'rom',am:10,cap:'IT'},
    HAN:{z:'大汉',p:60,g:600,t:14000,tech:1.1,aggr:0.7,flag:'han',am:10,cap:'CN'},
    PAR:{z:'安息帝国',p:20,g:200,t:8000,tech:0.95,aggr:0.6,flag:'par',am:6,cap:'IR'},
    KUS:{z:'贵霜帝国',p:15,g:150,t:6000,tech:0.85,aggr:0.5,flag:'kus',am:5,cap:'IN'},
    GER:{z:'日耳曼诸部',p:8,g:40,t:7000,tech:0.7,aggr:0.6,flag:'ger',am:6,cap:'DE'},
    SAR:{z:'萨尔马提亚',p:6,g:30,t:5000,tech:0.6,aggr:0.5,flag:'sar',am:5,cap:'RU'},
    AKS:{z:'阿克苏姆',p:3,g:20,t:2500,tech:0.6,aggr:0.2,flag:'aks',am:3,cap:'ET'},
    TRI_NU:{z:'努比亚部落',p:4,g:12,t:1500,tech:0.35,aggr:0.4,flag:'tri1',am:3,cap:'SD'},
    TRI_WA:{z:'西非部落',p:9,g:16,t:2800,tech:0.3,aggr:0.55,flag:'tri2',am:5,cap:'NG'},
    TRI_CA:{z:'中非部落',p:8,g:14,t:2400,tech:0.3,aggr:0.5,flag:'tri3',am:5,cap:'CD'},
    TRI_SA:{z:'南非部落',p:5,g:12,t:1800,tech:0.28,aggr:0.45,flag:'tri4',am:4,cap:'ZA'},
    TRI_NA:{z:'北美部落',p:6,g:12,t:2100,tech:0.28,aggr:0.45,flag:'tri5',am:4,cap:'US'},
    TRI_CM:{z:'中美部落',p:6,g:12,t:1600,tech:0.25,aggr:0.4,flag:'tri6',am:4,cap:'MX'},
    TRI_SM:{z:'南美部落',p:8,g:14,t:2300,tech:0.28,aggr:0.45,flag:'tri7',am:4,cap:'BR'},
    TRI_SE:{z:'东南亚部落',p:12,g:20,t:2600,tech:0.3,aggr:0.5,flag:'tri8',am:5,cap:'TH'},
    TRI_EA:{z:'东亚部落',p:6,g:12,t:1900,tech:0.32,aggr:0.45,flag:'tri9',am:4,cap:'JP'}
  };
    var CL_WARS = [['ROM','PAR'],['ROM','GER'],['ROM','SAR'],['HAN','SAR'],['TRI_SE','TRI_EA'],['TRI_WA','TRI_CA']];
  var CL_ALLIES = [['ROM','AKS'],['TRI_NA','TRI_CM']];
  var CL_NEUTRAL = { TRI_NU:1, TRI_SA:1, TRI_NA:1, TRI_CM:1, TRI_SM:1, TRI_EA:1 };

  var ERA_DEFS = {
    ww2: { map: WW2_MAP, nat: WW2_NATIONS, wars: WW2_WARS, allies: WW2_ALLIES, neutral: NEUTRAL },
    ww1: { map: WW1_MAP, nat: WW1_NATIONS, wars: WW1_WARS, allies: WW1_ALLIES, neutral: WW1_NEUTRAL },
    ancient: { map: CL_MAP, nat: CL_NATIONS, wars: CL_WARS, allies: CL_ALLIES, neutral: CL_NEUTRAL }
  };

  function hashColor(id) {
    var h = 0;
    for (var i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) & 0xffff;
    return PALETTE[h % PALETTE.length];
  }

  function distLonLat(a, b) {
    var dlon = Math.abs(a[0] - b[0]);
    if (dlon > 180) dlon = 360 - dlon;
    var m = (a[1] + b[1]) * Math.PI / 360;
    return Math.hypot(dlon * Math.cos(m), a[1] - b[1]);
  }

  W.distLonLat = distLonLat;

  function pairKey(a, b) { return a < b ? a + '|' + b : b + '|' + a; }
  // 灭国后清除该国的全部战争/停战记录，避免留下“幽灵交战”
  function dropDiploOf(world, id) {
    var changed = false;
    if (world.wars) Object.keys(world.wars).forEach(function (k) {
      if (!world.wars[k]) return;
      var p = k.split('|');
      if (p[0] === id || p[1] === id) { delete world.wars[k]; changed = true; }
    });
    if (world.truce) Object.keys(world.truce).forEach(function (k) {
      var p = k.split('|');
      if (p[0] === id || p[1] === id) delete world.truce[k];
    });
    if (world.allies) Object.keys(world.allies).forEach(function (k) {
      var p = k.split('|');
      if (p[0] === id || p[1] === id) delete world.allies[k];
    });
    if (world.allySince) Object.keys(world.allySince).forEach(function (k) {
      var p = k.split('|');
      if (p[0] === id || p[1] === id) delete world.allySince[k];
    });
    // 战争分数/双边关系同样不该为已灭亡国家保留键
    ['wsc', 'rel'].forEach(function (f) {
      if (!world[f]) return;
      Object.keys(world[f]).forEach(function (k) {
        var p = k.split('|');
        if (p[0] === id || p[1] === id) delete world[f][k];
      });
    });
    if (changed) world._wv = (world._wv || 0) + 1;
  }

  W.init = function (era, player) {
    if (!DATA) DATA = global.WW_DATA;
    var world = {
      era: era, day: 0, feats: [], nations: {}, owners: {},
      armies: [], wars: Object.create(null), allies: Object.create(null),
      rel: Object.create(null), log: [], player: player || null,
      nextArmy: 1, over: false, events: [], adj: Object.create(null),
      lastEvent: null
    };
    var i, f;
    var MAP = (global && global.WW_MAP) || null;
    var SRCP = (MAP && MAP.G && MAP.G.length) ? MAP.G : DATA.G;
    world.adjP = (MAP && MAP.G && MAP.A) ? MAP.A : null;
    world.mapVer = (MAP && MAP.v) || '6.0';
    for (i = 0; i < SRCP.length; i++) {
      f = SRCP[i];
      world.feats.push({ i: i, f: f.f, o: f.o, z: f.z, c: f.c, p: f.p, r: f.r, own: f.o, pi: f.pi === undefined ? i : f.pi });
    }
    if (era === 'modern') {
      Object.keys(DATA.C).forEach(function (id) {
        var c = DATA.C[id];
        var gdp = c.g || Math.max(2, c.p * 0.02);
        // 现代兵力：按人口 0.85 次幂给量级，小国也有守备队，大国 3000~5200
        var troops = Math.round(Math.min(5200, Math.max(90, Math.pow(Math.max(0.4, c.p), 0.85) * 10)));
        var maxArm = Math.min(8, Math.max(2, Math.round(troops / 750)));
        var tech = Math.min(1.25, 0.62 + Math.sqrt(gdp / Math.max(1, c.p * 10)) * 0.35);
        world.nations[id] = {
          id: id, name: SHORT_NAME[c.z] || c.z, color: COLOR_FIX[id] || hashColor(id),
          pop: c.p, gdp: gdp, troops: troops, reserve: troops * 0.6,
          tech: tech, aggr: 0.15 + ((id.charCodeAt(0) * 7 + id.charCodeAt(1) * 13) % 60) / 100,
          capital: c.c, alive: true, featCount: 0, homeCount: 0,
          flag: MODERN_FLAG[id] || 'emoji', flagCode: id, maxArmies: maxArm, warDays: 0,
          gold: 0, fatigue: 0, cool: 0
        };
      });
    } else {
      var def = ERA_DEFS[era] || ERA_DEFS.ww2;
      var used = Object.create(null);
      for (i = 0; i < world.feats.length; i++) {
        var nid = def.map[world.feats[i].o] || world.feats[i].o;
        world.feats[i].own = nid;
        used[nid] = (used[nid] || 0) + 1;
      }
      Object.keys(used).forEach(function (id) {
        var meta = def.nat[id];
        var c = DATA.C[id] || (meta && meta.cap && DATA.C[meta.cap]) || { z: id, p: 0, c: [0, 0] };
        world.nations[id] = {
          id: id, name: meta ? (SHORT_NAME[meta.z] || meta.z) : c.z, color: COLOR_FIX[id] || hashColor(id),
          pop: meta ? meta.p : Math.max(0.3, c.p), gdp: meta ? meta.g : 2,
          troops: meta ? meta.t : Math.round(Math.max(20, c.p * 40)),
          reserve: meta ? meta.t * 0.5 : 100,
          tech: meta ? meta.tech : 0.6, aggr: def.neutral[id] ? Math.min(0.05, meta ? meta.aggr : 0.05) : (meta ? meta.aggr : 0.2),
          capital: c.c, alive: true, featCount: 0, homeCount: 0,
          flag: meta ? meta.flag : 'emoji', flagCode: meta ? 'flag' : id,
          maxArmies: (meta && meta.am) || (meta && meta.t > 3000 ? 5 : 3), warDays: 0,
          gold: 0, fatigue: 0, cool: 0
        };
      });
      def.wars.forEach(function (p) { W.setWar(world, p[0], p[1], true); });
      def.allies.forEach(function (p) { world.allies[pairKey(p[0], p[1])] = true; });
    }

    // 归属统计
    for (i = 0; i < world.feats.length; i++) {
      var n = world.nations[world.feats[i].own];
      if (n) n.featCount++;
      world.owners[world.feats[i].f] = world.feats[i].own;
    }
    Object.keys(world.nations).forEach(function (k) {
      world.nations[k].gold = Math.round(world.nations[k].pop * 2 + 60);
      world.nations[k].homeCount = world.nations[k].featCount;
      if (!world.nations[k].featCount) { world.nations[k].alive = false; dropDiploOf(world, k); }
    });

    // 关系初始：越近越差一点
    var ids = Object.keys(world.nations);
    for (i = 0; i < ids.length; i++) {
      for (var j = i + 1; j < ids.length; j++) {
        var a = world.nations[ids[i]], b = world.nations[ids[j]];
        if (!a.alive || !b.alive) continue;
        var d = distLonLat(a.capital, b.capital);
        if (d < 55) {
          var v = Math.round(30 - d * 0.7 + Math.random() * 30);
          world.rel[pairKey(ids[i], ids[j])] = Math.max(-40, Math.min(60, v));
        }
      }
    }

    // 开局军队
    Object.keys(world.nations).forEach(function (k) {
      var n = world.nations[k];
      if (!n.alive) return;
      var cnt = Math.min(n.maxArmies, Math.max(1, Math.round(n.troops / 1200)));
      for (var q = 0; q < cnt; q++) {
        W.spawnArmy(world, n, n.troops / cnt * 0.55);
      }
      n.troops = Math.round(n.troops * 0.45);
      n.reserve = Math.round(n.reserve);
    });

    Object.keys(world.nations).forEach(function (k) {
      var nn = world.nations[k];
      nn.maxT = Math.max(nn.troops, 200);
      var bd = 1e9, bf = null;
      for (var fi = 0; fi < world.feats.length; fi++) {
        var f = world.feats[fi];
        if (f.own !== k) continue;
        var d = distLonLat(f.c, nn.capital);
        if (d < bd) { bd = d; bf = f; }
      }
      if (bf) { bf.isCap = true; nn.anchor = bf.c; }
      else nn.anchor = nn.capital;
    });
    buildAdj(world);
    if (era === 'ww2') W.log(world, '1939年9月1日，德国闪击波兰，世界大战爆发。', 'war');
    if (era === 'ww1') W.log(world, '1914年7月28日，奥匈对塞尔维亚宣战，欧洲滑向大战。', 'war');
    if (era === 'ancient') W.log(world, '公元117年，罗马帝国疆域极盛，四境皆有强敌。', 'war');
    else W.log(world, '世界进入多极格局，各国蠢蠢欲动。', 'info');
    return world;
  };

  function buildAdj(world) {
    // 国家邻接：任一领土质心相距 < 9°
    var byNation = Object.create(null);
    world.feats.forEach(function (f) {
      (byNation[f.own] = byNation[f.own] || []).push(f.c);
    });
    var ids = Object.keys(byNation);
    for (var i = 0; i < ids.length; i++) {
      for (var j = i + 1; j < ids.length; j++) {
        var A = byNation[ids[i]], B = byNation[ids[j]], near = false;
        for (var x = 0; x < A.length && !near; x++) {
          for (var y = 0; y < B.length; y++) {
            if (distLonLat(A[x], B[y]) < 9) { near = true; break; }
          }
        }
        if (near) {
          (world.adj[ids[i]] = world.adj[ids[i]] || []).push(ids[j]);
          (world.adj[ids[j]] = world.adj[ids[j]] || []).push(ids[i]);
        }
      }
    }
  }

  W.spawnArmy = function (world, n, troops) {
    if (!n || !n.alive || troops < 1) return null;
    var cap = n.capital;
    var a = {
      id: world.nextArmy++, owner: n.id,
      lon: cap[0] + (Math.random() - 0.5) * 1.2,
      lat: cap[1] + (Math.random() - 0.5) * 1.2,
      troops: troops, max: troops, tf: -1, siege: 0,
      fighting: false, retreat: false
    };
    world.armies.push(a);
    return a;
  };

  W.log = function (world, text, type) {
    world.log.push({ d: world.day, t: text, k: type || 'info' });
    if (world.log.length > 120) world.log.shift();
    world.lastEvent = { text: text, type: type || 'info', day: world.day };
    world.events.push(world.lastEvent);
    if (world.events.length > 20) world.events.shift();
  };

  W.setWar = function (world, a, b, silent) {
    if (!a || !b || a === b) return;
    var na = world.nations[a], nb = world.nations[b];
    if (!na || !nb || !na.alive || !nb.alive) return;
    var k = pairKey(a, b);
    if (world.wars[k]) return;
    world.wars[k] = true;
    world._wv = (world._wv || 0) + 1;
    world.rel[k] = -100;
    world.nations[a] && (world.nations[a].warDays = world.day);
    world.nations[b] && (world.nations[b].warDays = world.day);
    if (!silent) {
      W.log(world, (world.nations[a] ? world.nations[a].name : a) + ' 向 ' +
        (world.nations[b] ? world.nations[b].name : b) + ' 宣战', 'war');
    }
  };

  W.atWar = function (world, a, b) { return !!world.wars[pairKey(a, b)]; };

  W.enemiesOf = function (world, id) {
    if (!world._enCache || world._enV !== (world._wv || 0)) {
      var m = {};
      for (var k in world.wars) {
        if (!world.wars[k]) continue;
        var p = k.split('|');
        (m[p[0]] || (m[p[0]] = [])).push(p[1]);
        (m[p[1]] || (m[p[1]] = [])).push(p[0]);
      }
      world._enCache = m; world._enV = world._wv || 0;
    }
    return (world._enCache[id] || []).slice();
  };

  function featList(world, owner) {
    var out = [];
    for (var i = 0; i < world.feats.length; i++) if (world.feats[i].own === owner) out.push(world.feats[i]);
    return out;
  }

  function pickTarget(world, a, focus) {
    var n = world.nations[a.owner];
    if (!n) return;
    var enemies = focus ? [focus] : W.enemiesOf(world, a.owner);
    if (!enemies.length) { a.tf = -1; return; }
    var mark = world.e7 && world.e7.ai ? world.e7.ai[a.owner] : null;
    /* 假撤退真正生效：AI 下次选目标时主动后撤一格，并消耗标记 */
    if (mark && mark.feint && !focus) {
      mark.feint = 0;
      a.tf = -1;
      a.retreat = true;
      try { W.log(world, n.name + ' 的军团向后撤退（疑似假撤退）', 'war'); } catch (e) {}
      return;
    }
    var best = -1;
    /* 集中兵力：同一国家的 AI 军团锁定同一个高价值目标，而不是各打各的 */
    if (mark && mark.conc && !focus) {
      var key = '_concT_' + a.owner;
      var ti = world[key];
      if (ti === undefined || ti < 0 || !world.feats[ti] || enemies.indexOf(world.feats[ti].own) < 0) {
        var hp = -1, hi = -1;
        for (var q = 0; q < world.feats.length; q++) {
          var ff = world.feats[q];
          if (enemies.indexOf(ff.own) < 0) continue;
          var val = (ff.pop || 0) + (ff.dev || 0) * 12;
          if (val > hp) { hp = val; hi = q; }
        }
        ti = world[key] = hi;
      }
      a.tf = ti;
      return;
    }
    var bd = 1e9;
    for (var i = 0; i < world.feats.length; i++) {
      var f = world.feats[i];
      if (enemies.indexOf(f.own) < 0) continue;
      var d = distLonLat([a.lon, a.lat], f.c);
      if (d < bd) { bd = d; best = i; }
    }
    a.tf = best;
  }

  function capture(world, army, f) {
    var old = f.own;
    if (old === army.owner) return;
    f.own = army.owner;
    world.owners[f.f] = army.owner;
    var from = world.nations[old], to = world.nations[army.owner];
    if (from) {
      from.featCount--;
      from.reserve *= 0.96;
      if (W.invalidateProvTotals) W.invalidateProvTotals(from);
      if (from.featCount <= 0 && from.alive) {
        from.alive = false;
        from.conqBy = to ? to.name : '—';
        world.armies = world.armies.filter(function (x) { return x.owner !== old; });
        dropDiploOf(world, old);
        W.log(world, from.name + ' 已灭亡，国土被 ' + (to ? to.name : '') + ' 吞并', 'die');
      }
    }
    if (to) { to.featCount++; if (W.invalidateProvTotals) W.invalidateProvTotals(to); }
    /* 8.7：首都失守不再只是普通换省。攻方拿到政治冲击，守方稳定/战争支持下滑；
       原主收复首都时给一次恢复反馈，避免“首都丢了像没发生”。 */
    if (f.isCap) {
      if (from && from.alive && !from.capLost) {
        from.capLost = world.day || 1;
        from.stab = Math.max(0, (from.stab || 50) - 12);
        from.warSup = Math.max(0, (from.warSup || 50) - 8);
        from.fatigue = Math.min(1, (from.fatigue || 0) + 0.06);
        W.log(world, '★ ' + from.name + ' 首都失守：稳定 -12，战争支持 -8', 'die');
      }
      if (to && to.capLost) {
        to.capLost = false;
        to.stab = Math.min(100, (to.stab || 50) + 8);
        to.warSup = Math.min(100, (to.warSup || 50) + 4);
        W.log(world, '★ ' + to.name + ' 收复首都：稳定 +8，战争支持 +4', 'cap');
      }
    }
    if (army.owner === world.player) world.cnt.cap = (world.cnt.cap || 0) + 1;
    if (from && !from.alive && army.owner === world.player) world.cnt.kill = (world.cnt.kill || 0) + 1;
    army.troops *= 0.97;
    W.log(world, (to ? to.name : army.owner) + ' 占领了 ' + (from ? from.name : '') +
      (f.z && f.z !== (from ? from.name : '') ? '·' + f.z : ''), 'cap');
  }

  // ---------------- 每日推进 ----------------
  W.tick = function (world) {
    if (world.over) return;
    world.day++;
    var ids = Object.keys(world.nations);

    // 人口 / 兵源
    for (var i = 0; i < ids.length; i++) {
      var n = world.nations[ids[i]];
      if (!n.alive) continue;
      var war = world.wars && W.enemiesOf(world, n.id).length > 0;
      var capT = n.maxT * 1.35;
      var growth = war ? 0.013 : 0.0028;
      n.reserve = Math.min(capT, n.reserve + n.maxT * growth * (0.5 + n.pop / 150));
      n.pop *= 1 + (war ? 0.00002 : 0.00006);
      // 税收：人口 + 领土，科技放大；战时略降
      var taxK = world.era === 'modern' ? 1.3 : world.era === 'ancient' ? 0.55 : 1.0;
      n.gold += (n.pop * 0.085 + n.featCount * 0.55) * (0.6 + n.tech * 0.5) * taxK * (war ? 0.84 : 1);
      // 战争疲劳
      n.fatigue = war ? Math.min(1, (n.fatigue || 0) + 0.0035) : Math.max(0, (n.fatigue || 0) - 0.0025);
      // AI 补兵
      if (war && n.reserve > 140 && countArmies(world, n.id) < n.maxArmies && world.day % 2 === 0) {
        var take = Math.min(n.reserve, n.maxT * 0.22);
        n.reserve -= take;
        W.spawnArmy(world, n, take);
      }
    }

    // 后勤：把兵源补进现有军团，友军靠近则合流
    if (world.day % 4 === 0) {
      for (i = 0; i < ids.length; i++) {
        var nn0 = world.nations[ids[i]];
        if (!nn0.alive) continue;
        var mine = world.armies.filter(function (x) { return x.owner === ids[i]; });
        if (!mine.length) continue;
        var per = nn0.maxT / Math.max(2, nn0.maxArmies);
        mine.sort(function (x, y) { return x.troops - y.troops; });
        for (var q = 0; q < mine.length && nn0.reserve > 80; q++) {
          if (mine[q].troops >= per) continue;
          var add = Math.min(nn0.reserve, per - mine[q].troops);
          mine[q].troops += add; mine[q].max = Math.max(mine[q].max, mine[q].troops);
          nn0.reserve -= add;
        }
      }
      // 友军合流
      for (var p1 = 0; p1 < world.armies.length; p1++) {
        var A1 = world.armies[p1];
        if (!A1 || A1.troops <= 0) continue;
        for (var p2 = p1 + 1; p2 < world.armies.length; p2++) {
          var A2 = world.armies[p2];
          if (!A2 || A2.troops <= 0 || A2.owner !== A1.owner) continue;
          var capm = Math.max(600, (world.nations[A1.owner].maxT / Math.max(2, world.nations[A1.owner].maxArmies)) * 2.2);
          if (A1.troops + A2.troops <= capm && distLonLat([A1.lon, A1.lat], [A2.lon, A2.lat]) < 0.35) {
            A1.troops += A2.troops; A1.max += A2.max; A2.troops = 0;
          }
        }
      }
      // 残兵：并入最近的友军，没有就解散
      for (var r1 = world.armies.length - 1; r1 >= 0; r1--) {
        var R = world.armies[r1];
        if (R.troops >= 200) continue;
        var bestA = null, bdA = 6;
        for (var r2 = 0; r2 < world.armies.length; r2++) {
          var O = world.armies[r2];
          if (O === R || O.owner !== R.owner) continue;
          var dd = distLonLat([R.lon, R.lat], [O.lon, O.lat]);
          if (dd < bdA) { bdA = dd; bestA = O; }
        }
        if (bestA) { bestA.troops += R.troops; R.troops = 0; }
        else { R.troops = 0; }
      }
      world.armies = world.armies.filter(function (x) { return x.troops > 0; });
    }

    // AI 外交
    for (i = 0; i < ids.length; i++) {
      var nn = world.nations[ids[i]];
      if (!nn.alive || world.day % 4 !== (i % 4)) continue;
      if (nn.id === world.player) continue;
      aiThink(world, nn);
    }

    // 军队
    var grid = Object.create(null);
    world.armies.forEach(function (a) {
      a.fighting = false;
      var k = Math.floor(a.lon / 5) + ',' + Math.floor(a.lat / 5);
      (grid[k] = grid[k] || []).push(a);
    });

    // 交战
    world.armies.forEach(function (a) {
      if (!world.nations[a.owner] || !world.nations[a.owner].alive) return;
      var cx = Math.floor(a.lon / 5), cy = Math.floor(a.lat / 5);
      for (var dx = -1; dx <= 1; dx++) for (var dy = -1; dy <= 1; dy++) {
        var cell = grid[(cx + dx) + ',' + (cy + dy)];
        if (!cell) continue;
        for (var q = 0; q < cell.length; q++) {
          var b = cell[q];
          if (b === a || b.owner === a.owner) continue;
          if (!W.atWar(world, a.owner, b.owner)) continue;
          if (distLonLat([a.lon, a.lat], [b.lon, b.lat]) > 1.4) continue;
          if (a.id > b.id) continue; // 每对只结算一次
          resolveBattle(world, a, b);
        }
      }
    });

    // 移动 / 围城
    world.armies.forEach(function (a) {
      if (a.troops < 40) { a.troops = 0; return; }
      var n = world.nations[a.owner];
      if (!n || !n.alive) { a.troops = 0; return; }
      if (a.garrison) {
        var gf = a.tf >= 0 ? world.feats[a.tf] : null;
        if (gf && gf.own === a.owner) { a.siege = 0; return; }
        a.garrison = false;
      }
      if (a.retreat) {
        var rp = (a.rpath && a.rpath.length) ? a.rpath : null;
        var wp = null;
        if (rp) {
          if (a.rpi == null || a.rpi < 0) a.rpi = 0;
          var wf = (a.rpi < rp.length) ? world.feats[rp[a.rpi]] : null;
          var wok = !!(wf && wf.own === a.owner);
          if (wok && a.rpi > 0 && (wf._cut || wf._enc)) wok = false;
          if (wok) wp = [wf.c[0], wf.c[1]];
          else {
            // 9.6：当前路段失守/断补，先从当前位置重算安全路线，最多 2 次
            if ((a.rtr || 0) < 2 && window.W82 && W82.safeRetreat) {
              var nr = W82.safeRetreat(world, a);
              if (nr && nr.rt >= 0 && nr.path && nr.path.length) {
                a.rpath = nr.path.slice(); a.rpi = 0; a.rtx = nr.lon; a.rty = nr.lat;
                a.rt = nr.rt; a.rto = nr.name; a.rtr = (a.rtr || 0) + 1; a.rnew = true;
                if (nr.path.length && world.feats[nr.path[0]] && world.feats[nr.path[0]].own === a.owner) a.tf = nr.path[0];
                rp = a.rpath;
                var nf0 = world.feats[rp[0]];
                if (nf0 && nf0.own === a.owner) wp = [nf0.c[0], nf0.c[1]];
              }
            }
            if (!wp) {
              a.rpath = null; a.rpi = 0; rp = null;
              a.rtx = null; a.rty = null; a.rt = -1; a.rto = '首都（路线中断）';
            }
          }
        }
        var rt = wp || ((a.rtx != null && a.rty != null) ? [a.rtx, a.rty] : n.capital);
        var dc = distLonLat([a.lon, a.lat], rt);
        var arrive = (wp || (a.rtx != null && a.rty != null)) ? 0.5 : 1.2;
        if (dc < arrive) {
          if (wp && a.rpi < rp.length - 1) { a.tf = rp[a.rpi]; a.rpi++; return; }
          if (a.rt != null && a.rt >= 0 && world.feats[a.rt]) a.tf = a.rt;
          else a.tf = -1;
          a.retreat = false; a.rtx = null; a.rty = null; a.rt = -1; a.rto = '';
          a.rpath = null; a.rpi = 0; a.rtr = 0; a.rnew = false;
          a.troops = Math.min(a.max, a.troops + a.max * 0.02);
        }
        else moveTo(a, rt, 0.7);
        return;
      }
      if (a.tf < 0 || !world.feats[a.tf] || world.feats[a.tf].own === a.owner) {
        pickTarget(world, a);
        a.siege = 0;
      }
      if (a.fighting) return;
      if (a.tf < 0) {
        // 无敌可打：回首都休整
        if (distLonLat([a.lon, a.lat], n.capital) > 2) moveTo(a, n.capital, 0.5);
        return;
      }
      var f = world.feats[a.tf];
      var d = distLonLat([a.lon, a.lat], f.c);
      // 附近有守军则先打守军，不能直接围城
      var guard = nearestEnemyArmy(world, a, 3.2);
      if (guard) {
        moveTo(a, [guard.lon, guard.lat], 0.8);
        a.siege = 0;
        var gd = distLonLat([a.lon, a.lat], [guard.lon, guard.lat]);
        if (gd < 1.4) { resolveBattle(world, a, guard); }
        return;
      }
      if (d > 0.55) {
        moveTo(a, f.c, 0.62);
        a.siege = 0;
      } else {
        var days = 5 + Math.sqrt(Math.max(0.2, f.p)) * 2.4;
        if (f.isCap) days *= 2.6;
        if (f.b === 3) days *= 1.32; else if (f.b === 1) days *= 0.94;
        var own = world.nations[a.owner];
        if (own && own.bra) days *= 1 - Math.min(0.28, own.bra[3] * 0.04);
        a.siege += 1 / days;
        if (a.siege >= 1) { a.siege = 0; capture(world, a, f); pickTarget(world, a); }
      }
    });

    world.armies = world.armies.filter(function (a) { return a.troops > 0; });

    // 和谈： AI 打不动了会求和
    if (world.day % 6 === 0) {
      ids.forEach(function (id) {
        var n = world.nations[id];
        if (!n || !n.alive || id === world.player) return;
        var en = W.enemiesOf(world, id);
        if (!en.length) return;
        var field = 0;
        world.armies.forEach(function (x) { if (x.owner === n.id) field += x.troops; });
        var power = field + n.reserve;
        var warLong = world.day - (n.warDays || 0) > 75;
        var stale = (world.day - (n.warDays || 0) > 420 && Math.random() < 0.12) || ((n.fatigue || 0) > 0.62 && Math.random() < 0.45);
        if (warLong && (n.featCount < n.homeCount * 0.62 || power < 320 || stale)) {
          en.forEach(function (e) {
            if (e === world.player) {
              world.pendingPeace = world.pendingPeace || [];
              if (world.pendingPeace.indexOf(id) < 0) {
                world.pendingPeace.push(id);
                W.log(world, n.name + ' 请求停战', 'peace');
              }
            } else if (Math.random() < 0.35) {
              W.makePeace(world, id, e);
            }
          });
        }
      });
      if (world.pendingPeace) {
        world.pendingPeace = world.pendingPeace.filter(function (id) {
          return world.nations[id] && world.nations[id].alive && W.atWar(world, id, world.player);
        });
      }
    }

    // 玩家灭国判定
    if (world.player && world.nations[world.player] && !world.nations[world.player].alive) {
      world.over = true;
      W.log(world, '你的国家已经灭亡。', 'die');
    }
  };

  function countArmies(world, id) {
    var c = 0;
    for (var i = 0; i < world.armies.length; i++) if (world.armies[i].owner === id) c++;
    return c;
  }
  W.countArmies = countArmies;

  function moveTo(a, target, speed) {
    var dlon = target[0] - a.lon;
    if (dlon > 180) dlon -= 360;
    if (dlon < -180) dlon += 360;
    var dlat = target[1] - a.lat;
    var d = Math.hypot(dlon, dlat);
    if (d < 0.001) return;
    var st = Math.min(speed, d);
    a.lon += dlon / d * st;
    a.lat += dlat / d * st;
  }

  function nearestEnemyArmy(world, a, maxD) {
    var best = null, bd = maxD;
    for (var i = 0; i < world.armies.length; i++) {
      var b = world.armies[i];
      if (b === a || b.owner === a.owner || b.troops < 40) continue;
      if (!W.atWar(world, a.owner, b.owner)) continue;
      var d = distLonLat([a.lon, a.lat], [b.lon, b.lat]);
      if (d < bd) { bd = d; best = b; }
    }
    return best;
  }

  function resolveBattle(world, a, b) {
    a.fighting = b.fighting = true;
    var na = world.nations[a.owner], nb = world.nations[b.owner];
    var pa = a.troops * (na ? na.tech : 1) * (a.owner === world.player ? 1.12 : 1);
    var pb = b.troops * (nb ? nb.tech : 1) * (b.owner === world.player ? 1.12 : 1);
    if (na) pa *= (W.unitPower ? W.unitPower(na, nb) : 1) * (1 + (W.genBonus ? W.genBonus(na) : 0));
    if (na) pa *= (W.v2Field ? W.v2Field(world, na, a) : 1);
    if (na && W.stackPenalty) pa *= W.stackPenalty(world, a.tf, a.owner);
    if (na && W.tplMul) pa *= W.tplMul(na);
    if (na && W.planMul) pa *= W.planMul(world, a.owner, b.owner);
    if (na && W.airMul) pa *= W.airMul(world, na, nb);
    if (nb) pb *= (W.unitPower ? W.unitPower(nb, na) : 1) * (1 + (W.genBonus ? W.genBonus(nb) : 0));
    if (nb) pb *= (W.v2Field ? W.v2Field(world, nb, b) : 1);
    if (nb && W.stackPenalty) pb *= W.stackPenalty(world, b.tf, b.owner);
    if (nb && W.tplMul) pb *= W.tplMul(nb);
    if (nb && W.planMul) pb *= W.planMul(world, b.owner, a.owner);
    if (nb && W.airMul) pb *= W.airMul(world, nb, na);
    // 守土加成：在自家领土上作战（8.7 起按实际建筑槽计算，支持多栋要塞/瞭望塔）
    var tf = a.tf >= 0 ? world.feats[a.tf] : null;
    if (tf && tf.own === b.owner) {
      var tbs = provBS(tf);
      var dfn = tbs.indexOf('fort') >= 0 ? 1.5 : 1.22;
      if (tbs.indexOf('watch') >= 0) dfn *= 1.04;
      pb *= dfn;
    }
    var tf2 = b.tf >= 0 ? world.feats[b.tf] : null;
    if (tf2 && tf2.own === a.owner) {
      var tbs2 = provBS(tf2);
      var atk = tbs2.indexOf('fort') >= 0 ? 1.30 : 1.22;
      if (tbs2.indexOf('watch') >= 0) atk *= 1.02;
      pa *= atk;
    }
    var la = 0.022 * pb * (0.85 + Math.random() * 0.3) * (0.94 + Math.random() * 0.12);
    var lb = 0.022 * pa * (0.85 + Math.random() * 0.3);
    a.troops -= la; b.troops -= lb;
    if (W.casNote) W.casNote(world, a.owner, b.owner, la, lb);
    if (a.troops < a.max * 0.3) a.retreat = true;
    if (b.troops < b.max * 0.3) b.retreat = true;
  }

  /* v6.1：AI 只能“估”对手实力，不再直接读真实兵力。
     距本国首都越远越不准；正在交战的对手更准；玩家额外有战争迷雾加成。 */
  function estStrength(world, n, o) {
    var d = distLonLat(n.capital, o.capital);
    var noise;
    if (W.atWar(world, n.id, o.id)) noise = 0.82 + Math.random() * 0.30;
    else if (d < 12) noise = 0.85 + Math.random() * 0.28;
    else if (d < 40) noise = 0.70 + Math.random() * 0.55;
    else noise = 0.52 + Math.random() * 0.80;
    if (o.id === world.player) noise *= 0.85 + Math.random() * 0.45;
    var real = (o.reserve || 0) + (o.troops || 0);
    return Math.max(60, real * noise);
  }

  function aiThink(world, n) {
    var enemies = W.enemiesOf(world, n.id);
    if (enemies.length) {
      // 已在交战：偶尔拉盟友
      if (Math.random() < 0.06) {
        // 找一个邻近、未交战、关系尚可的国家结盟
        var cands = (world.adj[n.id] || []);
        var pickA = null;
        for (var ci = 0; ci < cands.length; ci++) {
          var oo = world.nations[cands[ci]];
          if (!oo || !oo.alive || oo.id === world.player) continue;
          if (world.allies[pairKey(n.id, oo.id)]) continue;
          if (W.atWar(world, n.id, oo.id)) continue;
          var rl = world.rel[pairKey(n.id, oo.id)];
          if (rl === undefined) rl = 10;
          if (rl > -10) pickA = oo;
        }
        if (pickA && Math.random() < 0.28) {
          world.allies[pairKey(n.id, pickA.id)] = true;
          W.log(world, n.name + ' 与 ' + pickA.name + ' 结盟', 'peace');
        }
      }
      if (Math.random() < 0.05) {
        var allies = alliesOf(world, n.id);
        allies.forEach(function (al) {
          if (!W.atWar(world, al, enemies[0]) && Math.random() < 0.3) {
            W.setWar(world, al, enemies[0]);
            W.log(world, (world.nations[al] ? world.nations[al].name : al) + ' 加入对 ' +
              (world.nations[enemies[0]] ? world.nations[enemies[0]].name : '') + ' 的战争', 'war');
          }
        });
      }
      return;
    }
    if (n.cool && world.day < n.cool) return;
    if (world.hist) return;
    var st = n.stance || 'opp';
    var stAggr = st === 'blitz' ? 1.28 : st === 'fort' ? 0.55 : st === 'naval' ? 0.72 : 0.95;
    var aggr = n.aggr * stAggr * (1 - (n.fatigue || 0) * 0.85) * (world.diff === 0 ? 0.88 : world.diff === 2 ? 1.22 : 1);
    if (world.era === 'modern') aggr *= 0.5;
    if (Math.random() > aggr * 0.6) return;
    if (n.reserve + countArmies(world, n.id) * 200 < 200) return;
    var cand = null, cd = 1e9;
    var neighbours = world.adj[n.id] || [];
    neighbours.forEach(function (oid) {
      var o = world.nations[oid];
      if (!o || !o.alive) return;
      if (world.allies[pairKey(n.id, oid)]) return;
      var d = distLonLat(n.capital, o.capital);
      var ratio = (n.reserve + n.troops) / estStrength(world, n, o);
      var rel = world.rel[pairKey(n.id, oid)];
      if (rel === undefined) rel = 10;
      var score = ratio * 1.4 - rel / 60 + (d < 20 ? 0.6 : 0) + Math.random() * 0.8;
      if (o.id === world.player) score -= 0.45;
      // 大战疲劳：越累越不想开新战线
      score -= (n.fatigue || 0) * 1.1;
      // 现代核威慑：大国之间互相克制
      if (world.era === 'modern' && n.featCount >= 24 && o.featCount >= 24) score -= 1.1;
      // 专挑软柿子
      if (n.featCount >= 18 && o.featCount <= 5 && ratio > 2.2) score += 0.55;
      if (st === 'blitz') score += (ratio > 1.3 ? 0.3 : 0) + (d < 12 ? 0.25 : 0);
      if (st === 'naval') score += (o.featCount <= 8 ? 0.22 : 0) + (oid === 'GB' || oid === 'JP' || oid === 'US' ? 0.15 : 0);
      if (st === 'fort') score -= 0.35;
      var gate = st === 'fort' ? 1.55 : st === 'blitz' ? 1.0 : 1.2;
      if (score > 1.25 && ratio > gate && d < cd) { cd = d; cand = o; }
    });
    if (cand) {
      W.setWar(world, n.id, cand.id);
      (world.adj[n.id] || []).forEach(function (al) {
        if (world.allies[pairKey(n.id, al)] && Math.random() < 0.5) W.setWar(world, al, cand.id);
      });
    }
  }

  function alliesOf(world, id) {
    var out = [];
    for (var k in world.allies) {
      if (!world.allies[k]) continue;
      var p = k.split('|');
      if (p[0] === id) out.push(p[1]);
      else if (p[1] === id) out.push(p[0]);
    }
    return out;
  }
  W.alliesOf = alliesOf;

  W.makePeace = function (world, a, b) {
    var k = pairKey(a, b);
    if (!world.wars[k]) return;
    delete world.wars[k];
    world._wv = (world._wv || 0) + 1;
    world.rel[k] = -20;
    var na = world.nations[a], nb = world.nations[b];
    var cd = 70 + Math.round(Math.random() * 110);
    if (na) { na.cool = world.day + cd; na.warDays = world.day; }
    if (nb) { nb.cool = world.day + cd; nb.warDays = world.day; }
    W.log(world, (world.nations[a] ? world.nations[a].name : a) + ' 与 ' +
      (world.nations[b] ? world.nations[b].name : b) + ' 停战', 'peace');
    if ((a === world.player || b === world.player) && world.cnt) world.cnt.peace = (world.cnt.peace || 0) + 1;
  };

  W.declareWar = function (world, a, b) {
    if (!a || !b || a === b) return false;
    var na = world.nations[a], nb = world.nations[b];
    if (!na || !nb || !na.alive || !nb.alive) return false;
    if (W.atWar(world, a, b)) return false;
    W.setWar(world, a, b);
    alliesOf(world, b).forEach(function (al) {
      if (al !== a && Math.random() < 0.7) W.setWar(world, al, a);
    });
    return true;
  };

  W.recruit = function (world, id) {
    var n = world.nations[id];
    if (!n || !n.alive) return false;
    if (n.reserve < 120) return false;
    if (countArmies(world, id) >= n.maxArmies + 1) return false;
    var cost = 90;
    if ((n.gold || 0) < cost) return false;
    n.gold -= cost;
    var take = Math.min(n.reserve, 400);
    n.reserve -= take;
    W.spawnArmy(world, n, take);
    return true;
  };

  W.orderAttack = function (world, ownerId, targetNation) {
    var mine = world.armies.filter(function (a) { return a.owner === ownerId; });
    if (!mine.length) return false;
    // 选离目标最近的一支
    var tgt = world.nations[targetNation];
    if (!tgt) return false;
    mine.sort(function (x, y) {
      return distLonLat([x.lon, x.lat], tgt.capital) - distLonLat([y.lon, y.lat], tgt.capital);
    });
    mine[0].retreat = false;
    mine[0].tf = -1;
    pickTarget(world, mine[0]);
    return true;
  };

  // 全线进攻：所有军团压向指定国家，省得一支一支点
  W.orderAllAttack = function (world, ownerId, targetNation) {
    var mine = world.armies.filter(function (a) { return a.owner === ownerId; });
    var tgt = world.nations[targetNation];
    if (!mine.length || !tgt) return false;
    mine.forEach(function (a) { a.retreat = false; a.tf = -1; pickTarget(world, a, targetNation); });
    return true;
  };

  W.featAt = function (world, lon, lat) {
    for (var i = 0; i < world.feats.length; i++) {
      var f = world.feats[i];
      if (pointInFeature(f, lon, lat)) return f;
    }
    return null;
  };

  function pointInFeature(f, lon, lat) {
    var rings = f.r;
    for (var k = 0; k < rings.length; k++) {
      var r = rings[k], inside = false;
      var n = r.length / 2;
      for (var i = 0, j = n - 1; i < n; j = i++) {
        var xi = r[i * 2], yi = r[i * 2 + 1], xj = r[j * 2], yj = r[j * 2 + 1];
        if (((yi > lat) !== (yj > lat)) && (lon < (xj - xi) * (lat - yi) / (yj - yi) + xi)) inside = !inside;
      }
      if (inside) return true;
    }
    return false;
  }
  W.pointInFeature = pointInFeature;


  // ---------------- 经济 / 科技 ----------------
  W.techCost = function (n) {
    var t = Math.max(0.6, n.tech || 0.6);
    var taxK = 1;
    var pop = Math.max(1, n.pop || 1);
    var inc = (pop * 0.085 + (n.featCount || 1) * 0.55) * (0.6 + t * 0.5) + 4;
    // 约等于 N 天的税收，越晚越贵
    var days = 16 + (t - 0.6) * 34;
    return Math.round(inc * days);
  };

  W.upgradeTech = function (world, id) {
    var n = world.nations[id];
    if (!n || !n.alive) return { ok: false, msg: '国家不存在' };
    if (n.tech >= 1.85) return { ok: false, msg: '科技已到顶' };
    var c = W.techCost(n);
    if ((n.gold || 0) < c) return { ok: false, msg: '金库不足，需要 ' + c };
    n.gold -= c;
    n.tech = Math.min(1.85, n.tech + 0.045);
    W.log(world, n.name + ' 科技提升至 ' + n.tech.toFixed(2), 'info');
    return { ok: true, msg: '科技 ' + n.tech.toFixed(2) + '，花费 ' + c };
  };

  // ---------------- 同盟 ----------------
  W.makeAlliance = function (world, a, b) {
    var A = world.nations[a], B = world.nations[b];
    if (!A || !B || !A.alive || !B.alive) return { ok: false, msg: '国家不存在' };
    if (a === b) return { ok: false, msg: '不能和自己结盟' };
    if (W.atWar(world, a, b)) return { ok: false, msg: '正在交战，先和谈' };
    if (world.allies[pairKey(a, b)]) return { ok: false, msg: '已经是盟友' };
    var cost = 150;
    if ((A.gold || 0) < cost) return { ok: false, msg: '金库不足，需要 ' + cost };
    var rel = world.rel[pairKey(a, b)];
    if (rel === undefined) rel = 10;
    // 体量差距 + 关系决定成功率
    var ratio = Math.min(A.featCount, B.featCount) / Math.max(A.featCount, B.featCount, 1);
    var chance = 0.32 + rel / 200 + ratio * 0.35;
    if (B.featCount > A.featCount * 2.4) chance -= 0.25;
    A.gold -= cost;
    if (Math.random() < chance) {
      world.allies[pairKey(a, b)] = true;
      W.log(world, A.name + ' 与 ' + B.name + ' 缔结同盟', 'peace');
      return { ok: true, msg: '与 ' + B.name + ' 结盟成功' };
    }
    world.rel[pairKey(a, b)] = Math.max(-40, rel - 6);
    return { ok: false, msg: B.name + ' 拒绝了结盟（花费 ' + cost + ' 金）' };
  };

  // 同盟阵营（连通块）
  W.blocs = function (world) {
    var seen = Object.create(null), out = [];
    Object.keys(world.nations).forEach(function (id) {
      var n = world.nations[id];
      if (!n.alive || seen[id]) return;
      var members = [], stack = [id];
      seen[id] = 1;
      while (stack.length) {
        var cur = stack.pop();
        members.push(cur);
        alliesOf(world, cur).forEach(function (al) {
          var o = world.nations[al];
          if (o && o.alive && !seen[al]) { seen[al] = 1; stack.push(al); }
        });
      }
      if (members.length > 1) out.push({ members: members });
    });
    return out;
  };

  // ---------------- 和谈条件 ----------------
  function powerOf(world, id) {
    var field = 0;
    world.armies.forEach(function (x) { if (x.owner === id) field += x.troops; });
    var n = world.nations[id];
    return field + (n ? n.reserve : 0);
  }

  function transferFeat(world, from, to) {
    var nf = world.nations[from], nt = world.nations[to];
    var best = null, bd = 1e9;
    for (var i = 0; i < world.feats.length; i++) {
      var f = world.feats[i];
      if (f.own !== from) continue;
      var d = distLonLat(f.c, nt.capital);
      if (d < bd) { bd = d; best = f; }
    }
    if (!best) return null;
    best.own = to; world.owners[best.f] = to;
    if (nf) { nf.featCount--; if (nf.featCount <= 0 && nf.alive) {
      nf.alive = false;
      world.armies = world.armies.filter(function (x) { return x.owner !== from; });
      dropDiploOf(world, from);
      W.log(world, nf.name + ' 已灭亡', 'die');
    } }
    if (nt) nt.featCount++;
    return best;
  }

  W.peaceDeal = function (world, a, b, type) {
    if (!W.atWar(world, a, b)) return { ok: false, msg: '没有在交战' };
    var A = powerOf(world, a), B = powerOf(world, b);
    var nb = world.nations[b], na = world.nations[a];
    var ratio = A / Math.max(60, B);
    if (type === 'white') {
      W.makePeace(world, a, b);
      return { ok: true, msg: '白和平：双方无条件停火' };
    }
    if (ratio < 1.15) {
      if (Math.random() < 0.3) {
        W.makePeace(world, a, b);
        return { ok: true, msg: nb.name + ' 勉强接受停战' };
      }
      return { ok: false, msg: nb.name + ' 拒绝条件：你现在打不动它' };
    }
    if (type === 'gold') {
      var ask = Math.min(Math.round((nb.gold || 0) * 0.55) + 60, 420);
      nb.gold = Math.max(0, (nb.gold || 0) - ask);
      na.gold = (na.gold || 0) + ask;
      W.makePeace(world, a, b);
      world.rel[pairKey(a, b)] = -55;
      return { ok: true, msg: '获得赔款 ' + ask + ' 金' };
    }
    if (type === 'land') {
      if (nb.featCount <= 1) return { ok: false, msg: nb.name + ' 只剩最后一块地，拒绝割地' };
      var f = transferFeat(world, b, a);
      W.makePeace(world, a, b);
      world.rel[pairKey(a, b)] = -80;
      return { ok: true, msg: '割得 ' + (f ? (nb.name + '·' + (f.z || '领土')) : '一块领土') };
    }
    return { ok: false, msg: '未知条件' };
  };

  // ---------------- 存 / 读 ----------------
  W.serialize = function (world) {
    var nat = {}, own = {}, rel = {}, nmeta = {};
    Object.keys(world.nations).forEach(function (k) {
      var n = world.nations[k];
      nat[k] = [n.pop, n.troops, n.reserve, n.tech, n.alive ? 1 : 0, n.featCount,
        n.homeCount, n.warDays || 0, Math.round(n.gold || 0), Math.round((n.fatigue || 0) * 1000),
        n.cool || 0, Math.round(n.maxT || 0), n.capital[0], n.capital[1]];
      if(n.rebelOf) nmeta[k]={n:n.name,c:n.color,fc:n.flagCode||'rebel',r:n.rebelOf,cap:n.capital};
    });
    for (var i = 0; i < world.feats.length; i++) own[world.feats[i].f] = world.feats[i].own;
    for (var k2 in world.rel) rel[k2] = world.rel[k2];
    var wars = [], allies = [];
    for (var k3 in world.wars) if (world.wars[k3]) wars.push(k3);
    for (var k4 in world.allies) if (world.allies[k4]) allies.push(k4);
    return {
      v: 1, era: world.era, day: world.day, player: world.player, over: world.over,
      nextArmy: world.nextArmy, nat: nat, nmeta: nmeta, own: own, rel: rel, wars: wars, allies: allies,
      armies: world.armies.map(function (a) {
        return [a.owner, +a.lon.toFixed(2), +a.lat.toFixed(2), Math.round(a.troops), Math.round(a.max), a.tf, +a.siege.toFixed(3), a.retreat ? 1 : 0,
          null, null, null,
          (a.rtx != null ? +a.rtx.toFixed(2) : null), (a.rty != null ? +a.rty.toFixed(2) : null), (a.rt != null && a.rt >= 0 ? a.rt : -1), (a.rto || ''),
          (a.rpath && a.rpath.length ? a.rpath.slice() : null), (a.rpi || 0), (a.rtr || 0), (a.rnew ? 1 : 0)];
      }),
      log: world.log.slice(-10)
    };
  };

  W.restore = function (save) {
    if (!save || !save.own || !save.nat) return null;
    var world = W.init(save.era, null);
    world.day = save.day || 0;
    world.player = save.player || null;
    world.over = !!save.over;
    world.nextArmy = save.nextArmy || 1;
    // 叛军 / 分裂政权在基础数据里不存在，读档时按存档元数据重建
    var nmeta = save.nmeta || {};
    Object.keys(save.nat).forEach(function (k) {
      if (world.nations[k]) return;
      var base = (k.indexOf('RB') === 0) ? k.slice(2) : null;
      var bn = base && world.nations[base];
      var m = nmeta[k] || {};
      world.nations[k] = {
        id:k, name:m.n || (bn ? bn.name + '·叛军' : '独立势力'), color:m.c || '#9c3b3b',
        pop:1, pop0:1, gdp:1, troops:0, reserve:0, tech:1, aggr:0.3,
        capital:m.cap || (bn ? bn.capital : [0,0]), alive:true, featCount:0, homeCount:0,
        flag:'emoji', flagCode:m.fc || 'rebel', maxArmies:2, warDays:0, gold:0, fatigue:0, cool:0,
        maxT:200, bra:[0,0,0,0], un:[0.7,0.2,0.1], gens:[], rebelOf:m.r || base || null,
        corrupt:0.01, infl:0.02, prod:0, pres:50, fuel:0, ammo:40, morale:0.5
      };
      world.adj[k] = base ? [base] : [];
      if (base && world.adj[base] && world.adj[base].indexOf(k) < 0) world.adj[base].push(k);
    });
    // 领土归属
    for (var i = 0; i < world.feats.length; i++) {
      var f = world.feats[i];
      var o = save.own[f.f];
      if (o && world.nations[o]) f.own = o;
    }
    // 国家数值
    Object.keys(save.nat).forEach(function (k) {
      var n = world.nations[k];
      if (!n) return;
      var v = save.nat[k];
      n.pop = v[0]; n.troops = v[1]; n.reserve = v[2]; n.tech = v[3];
      n.alive = !!v[4]; n.homeCount = v[6]; n.warDays = v[7];
      n.gold = v[8]; n.fatigue = v[9] / 1000; n.cool = v[10];
      n.maxT = v[11]; n.capital = [v[12], v[13]];
      if(!(n.pop > 0)) n.pop = 1;
      n.pop0 = n.pop;
      n.featCount = 0;
    });
    // 重新统计
    for (var j = 0; j < world.feats.length; j++) {
      var ff = world.feats[j], nn = world.nations[ff.own];
      if (nn) nn.featCount++;
      world.owners[ff.f] = ff.own;
      ff.isCap = false;
    }
    Object.keys(world.nations).forEach(function (k) {
      var n = world.nations[k];
      if (!n.featCount) { n.alive = false; dropDiploOf(world, k); }
      if (!n.maxT) n.maxT = Math.max(n.troops, 200);
      // 首都锚点重算
      var bd = 1e9, bf = null;
      for (var q = 0; q < world.feats.length; q++) {
        var fq = world.feats[q];
        if (fq.own !== k) continue;
        var d = distLonLat(fq.c, n.capital);
        if (d < bd) { bd = d; bf = fq; }
      }
      if (bf) { bf.isCap = true; n.anchor = bf.c; } else { n.anchor = n.capital; }
    });
    // 军队
    world.armies = (save.armies || []).filter(function (a) { return world.nations[a[0]]; }).map(function (a) {
      return { id: world.nextArmy++, owner: a[0], lon: a[1], lat: a[2], troops: a[3], max: a[4],
        tf: a[5], siege: a[6], fighting: false, retreat: !!a[7],
        rtx: (a[11] == null ? null : a[11]), rty: (a[12] == null ? null : a[12]), rt: (a[13] == null ? -1 : a[13]), rto: (a[14] || ''),
        rpath: (a[15] && a[15].length ? a[15] : null), rpi: (a[16] || 0), rtr: (a[17] || 0), rnew: !!a[18] };
    });
    // 外交
    world.wars = Object.create(null);
    world.allies = Object.create(null);
    (save.wars || []).forEach(function (k) {
      var p = k.split('|');
      if (world.nations[p[0]] && world.nations[p[1]] && world.nations[p[0]].alive && world.nations[p[1]].alive) world.wars[k] = true;
    });
    (save.allies || []).forEach(function (k) {
      var p = k.split('|');
      if (world.nations[p[0]] && world.nations[p[1]]) world.allies[k] = true;
    });
    world.rel = Object.create(null);
    Object.keys(save.rel || {}).forEach(function (k) { world.rel[k] = save.rel[k]; });
    world.log = (save.log || []).slice(-10);
    world.pendingPeace = [];
    buildAdj(world);
    return world;
  };

  W.stats = function (world) {
    var alive = 0, wars = 0, armies = 0, biggest = null;
    Object.keys(world.nations).forEach(function (k) {
      var n = world.nations[k];
      if (n.alive) { alive++; if (!biggest || n.featCount > biggest.featCount) biggest = n; }
    });
    for (var k in world.wars) if (world.wars[k]) wars++;
    armies = world.armies.length;
    return { alive: alive, wars: wars, armies: armies, biggest: biggest };
  };

var GEN_NAMES = ['隆美尔', '古德里安', '曼施坦因', '蒙哥马利', '朱可夫', '巴顿', '山本五十六', '戴高乐', '凯撒', '汉尼拔', '项羽', '卫青', '拿破仑', '苏沃洛夫', '纳尔逊', '艾森豪威尔'];
var GEN_POOL = {
  DE: ['隆美尔', '古德里安', '曼施坦因', '龙德施泰特', '保卢斯'],
  SU: ['朱可夫', '罗科索夫斯基', '科涅夫', '华西列夫斯基'],
  GB: ['蒙哥马利', '亚历山大', '坎宁安', '韦维尔'],
  FR: ['戴高乐', '贝当', '甘末林'],
  US: ['巴顿', '艾森豪威尔', '麦克阿瑟', '尼米兹'],
  JP: ['山本五十六', '山下奉文', '东条英机'],
  IT: ['巴多格里奥', '格拉齐亚尼'],
  CN: ['卫青', '李宗仁', '薛岳', '孙立人'],
  PL: ['西科尔斯基', '安德斯'],
  FI: ['曼纳海姆'],
  TR: ['凯末尔'],
  ES: ['佛朗哥'],
  BR: ['蒙泰罗'],
  SE: ['古斯塔夫'],
  CH: ['吉桑']
};
function genPool(id) {
  var p = GEN_POOL[id];
  if (p && p.length) return p;
  return ['隆美尔', '朱可夫', '蒙哥马利', '巴顿', '拿破仑', '汉尼拔'];
}
W.genPool = genPool;
var BRANCH = ['陆军', '经济', '民心', '海军'];
var EVENTS = {
  ww2: [
    { d: 40, t: '冬季战争', b: '苏联要求芬兰割让边境，赫尔辛基拒绝。', o: [{ l: '苏联开战', a: { war: ['SU', 'FI'] } }, { l: '继续谈判', a: { rel: ['SU', 'FI', 20] } }] },
    { d: 300, t: '巴巴罗萨', b: '德军在边境集结完毕，东方战线随时崩开。', o: [{ l: '突袭苏联', a: { war: ['DE', 'SU'], blitz: 1 } }, { l: '暂缓东线', a: { rel: ['DE', 'SU', 25] } }] },
    { d: 560, t: '珍珠港', b: '日本联合舰队驶向夏威夷，太平洋将不再平静。', o: [{ l: '偷袭珍珠港', a: { war: ['JP', 'US'] } }, { l: '按兵不动', a: { rel: ['JP', 'US', 30] } }] },
    { d: 820, t: '第二战场', b: '盟军筹备登陆，西欧海岸线风声鹤唳。', o: [{ l: '开辟西线', a: { war: ['US', 'DE'] } }, { l: '继续轰炸', a: { gold: ['US', 300] } }] }
  ],
  ww1: [
    { d: 80, t: '堑壕战', b: '西线陷入僵持，双方开始挖壕沟。', o: [{ l: '强攻突破', a: { fatigue: ['DE', 0.12], fatigue2: ['FR', 0.12] } }, { l: '转入消耗', a: { tech: ['DE', 0.05] } }] },
    { d: 300, t: '意大利倒戈', b: '罗马方面开始与协约国秘密接触。', o: [{ l: '拉拢意大利', a: { rel: ['IT', 'UK', 40] } }, { l: '施压维也纳', a: { rel: ['AH', 'IT', -40] } }] },
    { d: 560, t: '美国参战', b: '无限制潜艇战激怒华盛顿。', o: [{ l: '击沉商船', a: { war: ['DE', 'US'] } }, { l: '克制潜艇', a: { rel: ['DE', 'US', 20] } }] }
  ],
  modern: [
    { d: 120, t: '能源危机', b: '油价一夜翻倍，各国金库开始吃紧。', o: [{ l: '战略储备', a: { gold: ['*', 260] } }, { l: '趁乱扩张', a: { gold: ['*', -120], aggr: 0.1 } }] },
    { d: 380, t: '联盟裂痕', b: '老盟友在联合国互相指责，条约名存实亡。', o: [{ l: '维持同盟', a: { gold: ['*', -160] } }, { l: '各扫门前雪', a: { breakAllies: 1 } }] },
    { d: 700, t: '新兴强权', b: '一个中等国家完成了工业化，开始挑战秩序。', o: [{ l: '扶持它', a: { gold: ['*', -200], relAll: 15 } }, { l: '围堵它', a: { relAll: -15 } }] }
  ],
  ancient: [
    { d: 100, t: '日耳曼南侵', b: '莱茵河对岸的部落开始集结。', o: [{ l: '出兵征讨', a: { war: ['ROM', 'GER'] } }, { l: '加固边墙', a: { gold: ['ROM', -200], tech: ['ROM', 0.04] } }] },
    { d: 350, t: '帕提亚内乱', b: '安息东部总督自立，丝路中断。', o: [{ l: '趁乱东进', a: { war: ['ROM', 'PAR'] } }, { l: '遣使通商', a: { gold: ['ROM', 220] } }] },
    { d: 700, t: '三世纪危机', b: '瘟疫与兵变同时降临，帝国开始摇晃。', o: [{ l: '铁腕镇压', a: { fatigue: ['ROM', 0.18] } }, { l: '减税安抚', a: { gold: ['ROM', -260], relAll: 12 } }] }
  ]
};

W.EVENTS = EVENTS;
var ACH = [
  { id: 'first', t: '第一滴血', d: '首次占领他国领土' },
  { id: 'kill', t: '灭国之刃', d: '亲手灭掉一个国家' },
  { id: 'rich', t: '战争财阀', d: '金库突破 2000' },
  { id: 'tech', t: '技术先手', d: '科技达到 1.50' },
  { id: 'ally', t: '纵横捭阖', d: '同时拥有 2 个盟友' },
  { id: 'peace', t: '谈判桌', d: '成功谈成一次和约' },
  { id: 'empire', t: '帝国雏形', d: '领土达到 20 块' },
  { id: 'long', t: '百年孤独', d: '存活超过 300 天' },
  { id: 'win', t: '天下归一', d: '完成当前目标' },
  { id: 'blitz', t: '闪电战', d: '100 天内领土翻倍' }
];

function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
function clone(o) { return JSON.parse(JSON.stringify(o)); }

/* ---------- 初始化 ---------- */
W.extInit = function (world) {
  world.diff = 1;
  world.hist = false;
  world.tl = [];
  world.grave = [];
  world.snaps = [];
  world.ach = {};
  world.cnt = { cap: 0, kill: 0, peace: 0 };
  world.allySince = {};
  world.wsc = {};
  world.evtIdx = 0;
  world.pendingEvt = null;
  world.evtQueue = [];
  world.headline = null;
  world.news = [];
  world.leader = {};
  world.phase = 0;
  world.tickAch = {};
  Object.keys(world.nations).forEach(function (k) {
    var n = world.nations[k];
    n.bra = [0, 0, 0, 0];
    n.un = [0.64, 0.26, 0.10];
    n.gens = [];
    n.morale = 0.5;
    if (n.alive && n.featCount >= 8) {
      var cnt = n.featCount >= 24 ? 3 : 2;
      var pool0 = genPool(k);
      for (var i = 0; i < cnt; i++) n.gens.push({ n: pool0[i % pool0.length], a: 0.05 + Math.random() * 0.1, ok: 1 });
    }
  });
  world.feats.forEach(function (f) { f.b = 0; });
};

/* ---------- 每帧快照与统计 ---------- */
function pushTL(world, text, kind) {
  world.tl.push({ d: world.day, t: text, k: kind || 'info' });
  if (world.tl.length > 220) world.tl.shift();
}

W.extTick = function (world) {
  var era = world.era, d = world.day;
  // 战报时间轴同步
  world.tlSeen = world.tlSeen || {};
  world.log.forEach(function (l) {
    if (l.d < d - 1) return;
    var key = l.d + '|' + l.t;
    if (world.tlSeen[key]) return;
    world.tlSeen[key] = 1;
    pushTL(world, l.t, l.k);
  });
  var diff = world.diff || 0;
  var ids = Object.keys(world.nations);

  // —— 税收修正：经济科技分支 / 工坊 / 难度
  for (var i = 0; i < ids.length; i++) {
    var n = world.nations[ids[i]];
    if (!n.alive) continue;
    var taxK = era === 'modern' ? 1.3 : era === 'ancient' ? 0.55 : 1.0;
    var base = (n.pop * 0.085 + n.featCount * 0.55) * (0.6 + (n.tech || 1) * 0.5) * taxK;
    var boost = 1 + (n.bra ? n.bra[1] : 0) * 0.022 + (n.buildShop || 0) * 0.015;
    boost *= diff === 0 ? 0.9 : diff === 2 ? 1.16 : 1;
    n.gold += base * (boost - 1);
    if (n.buildFarm) n.reserve += n.buildFarm * (era === 'modern' ? 14 : era === 'ancient' ? 5 : 8);
    // 民心分支：降低战争疲劳
    if (n.bra && n.bra[2] && n.fatigue) n.fatigue = Math.max(0, n.fatigue - n.bra[2] * 0.0022);
    // 将领阵亡率与招募
    if (d % 15 === 0 && n.gens) n.gens.forEach(function (g) { if (g.ok && world.armies.length && Math.random() < 0.004 + (n.fatigue || 0) * 0.01) g.ok = 0; });
    // 兵种补给
    if (n.un) n.un = n.un;
  }

  // —— 叛军 / 分裂（第 12 项）
  if (d % 30 === 0) {
    var maxFeat = 1;
    ids.forEach(function (k) { if (world.nations[k].alive && world.nations[k].featCount > maxFeat) maxFeat = world.nations[k].featCount; });
    ids.forEach(function (k) {
      var nn = world.nations[k];
      if (!nn.alive || nn.featCount < 14 || (nn.fatigue || 0) < 0.55 || Object.keys(world.nations).length > 240) return;
      if (Math.random() > 0.22) return;
      var rid = 'RB' + k;
      if (world.nations[rid]) return;
      var mine = world.feats.filter(function (f) { return f.own === k; });
      var far = mine.slice().sort(function (a, b) { return distLonLat(b.c, nn.capital) - distLonLat(a.c, nn.capital); })[0];
      if (!far) return;
      var rpop = Math.max(1, (nn.pop || 1) * 0.12);
      world.nations[rid] = {
        id: rid, name: nn.name + '·叛军', color: '#9c3b3b', pop: rpop, pop0: rpop, gdp: 1,
        troops: Math.max(60, nn.troops * 0.18), reserve: Math.max(40, nn.reserve * 0.2), tech: nn.tech,
        aggr: 0.3, capital: far.c, alive: true, featCount: 0, homeCount: 0, flag: 'emoji', flagCode: 'rebel',
        maxArmies: 2, warDays: d, gold: 200, fatigue: 0.2, cool: 0, maxT: Math.max(nn.maxT * 0.25, 120),
        bra: [0, 0, 0, 0], un: [0.7, 0.2, 0.1], gens: [{ n: '叛军首领', a: 0.08, ok: 1 }],
        corrupt: 0.01, infl: 0.02, prod: 0, pres: 50, fuel: 0, ammo: 40, morale: 0.5,
        rebelOf: k
      };
      var take = mine.slice(-Math.max(1, Math.floor(mine.length * 0.25)));
      take.forEach(function (f2) { f2.own = rid; });
      world.nations[rid].featCount = take.length;
      world.nations[rid].homeCount = take.length;
      nn.featCount -= take.length;
      W.setWar(world, k, rid, true);
      W.log(world, nn.name + ' 的边陲爆发叛乱，' + world.nations[rid].name + ' 自立', 'war');
      pushTL(world, nn.name + ' 爆发叛乱', 'war');
      buildAdjSafe(world);
    });
  }

  // —— 盟友条约到期与背叛（第 28 项）
  if (d % 20 === 0) {
    Object.keys(world.allies).forEach(function (k) {
      if (!world.allies[k]) return;
      if (world.allySince[k] === undefined) world.allySince[k] = d;
      var p = k.split('|');
      if (d - world.allySince[k] < 240) return;
      var rel = world.rel[k];
      if (rel === undefined) rel = 10;
      if (rel < -8 && Math.random() < 0.35) {
        delete world.allies[k];
        delete world.allySince[k];
        if (Math.random() < 0.6) W.setWar(world, p[0], p[1]);
        W.log(world, (world.nations[p[0]] ? world.nations[p[0]].name : p[0]) + ' 撕毁与 ' +
          (world.nations[p[1]] ? world.nations[p[1]].name : p[1]) + ' 的同盟', 'war');
        pushTL(world, '同盟破裂：' + (world.nations[p[0]] ? world.nations[p[0]].name : p[0]), 'war');
      }
    });
  }

  // —— 战争分数累计
  Object.keys(world.wars).forEach(function (k) {
    if (!world.wars[k]) return;
    var s = world.wsc[k] || (world.wsc[k] = { days: 0, kills: 0, occ: 0 });
    s.days++;
  });

  // —— 历史事件（第 1 项）：同一时间只弹一个，其余进队列，读档后也不会丢
  var list = EVENTS[era] || [];
  if (world.evtIdx < list.length && d >= list[world.evtIdx].d) {
    var queued = { idx: world.evtIdx, key: era };
    world.evtIdx++;
    if (world.pendingEvt) {
      world.evtQueue = world.evtQueue || [];
      world.evtQueue.push(queued);
      pushTL(world, '历史事件排队：' + list[queued.idx].t, 'info');
    } else {
      world.pendingEvt = queued;
      pushTL(world, '历史事件：' + list[queued.idx].t, 'info');
      if (!world.player) { W.resolveEvent(world, 0); }
    }
  }

  // —— 每周战报（第 15 项）
  if (d > 0 && d % 7 === 0) {
    var fresh = world.log.filter(function (l) { return l.d > d - 7; });
    if (fresh.length) {
      world.news = fresh.slice(-6);
      world.headline = { d: d, items: world.news };
    }
  }

  // —— 领袖推举（第 16 项）
  if (d % 60 === 0) {
    var top = null, top2 = null;
    ids.forEach(function (k) {
      var x = world.nations[k];
      if (!x.alive) return;
      if (!top || x.featCount > top.featCount) { top2 = top; top = x; }
      else if (!top2 || x.featCount > top2.featCount) top2 = x;
    });
    world.leader = { a: top ? top.id : null, b: top2 ? top2.id : null };
  }

  // —— 亡国档案（第 21 项）
  if (d % 2 === 0) {
    ids.forEach(function (k) {
      var nn = world.nations[k];
      if (!nn.alive && !nn.graved) {
        nn.graved = 1;
        world.grave.push({ n: nn.name, fk: nn.flagCode || '', d: d, by: nn.conqBy || '被吞并' });
        if (world.grave.length > 120) world.grave.shift();
      }
    });
  }

  // —— 成就（第 27 项）
  if (world.player) {
    var me = world.nations[world.player];
    if (me) {
      var un = world.ach;
      if (world.cnt.cap > 0) un.first = 1;
      if (world.cnt.kill > 0) un.kill = 1;
      if (me.gold >= 2000) un.rich = 1;
      if (me.tech >= 1.5) un.tech = 1;
      if (W.alliesOf(world, me.id).length >= 2) un.ally = 1;
      if (world.cnt.peace > 0) un.peace = 1;
      if (me.featCount >= 20) un.empire = 1;
      if (d >= 300) un.long = 1;
      if (me.featCount >= (me.homeCount || 1) * 2 && d <= 100) un.blitz = 1;
    }
  }

  // —— 阶段任务（第 26 项）
  if (world.player && world.nations[world.player] && d % 10 === 0) {
    var pn = world.nations[world.player];
    var rank = 1;
    Object.keys(world.nations).forEach(function (k) { var o = world.nations[k]; if (o.alive && o.featCount > pn.featCount) rank++; });
    if ((world.phase || 0) === 0 && pn.featCount >= Math.max(4, Math.round((pn.homeCount || 1) * 1.45))) world.phase = 1;
    else if (world.phase === 1 && world.cnt.kill >= 1) world.phase = 2;
    else if (world.phase === 2 && rank <= 3) world.phase = 3;
  }

  // —— 时间轴快照（第 23 项）
  if (d % 10 === 0) {
    var arr = [];
    for (var si = 0; si < world.feats.length; si++) arr.push(world.feats[si].own);
    world.snaps.push({ d: d, o: arr });
    if (world.snaps.length > 120) world.snaps.shift();
  }
};

function buildAdjSafe(world) {
  // 邻接重算交给引擎自己的 buildAdj（通过重新 init 太贵，这里只在新增叛军时补算局部）
  Object.keys(world.nations).forEach(function (k) {
    if (!world.adj[k]) world.adj[k] = [];
  });
  var rid = Object.keys(world.nations).filter(function (k) { return world.nations[k].rebelOf; });
  rid.forEach(function (r) {
    var base = world.nations[r].rebelOf;
    if (!world.adj[r]) world.adj[r] = [];
    if (world.adj[base] && world.adj[base].indexOf(r) < 0) world.adj[base].push(r);
    if (world.adj[r].indexOf(base) < 0) world.adj[r].push(base);
  });
}

/* ---------- 事件结算 ---------- */
W.resolveEvent = function (world, optIdx) {
  var p = world.pendingEvt;
  if (!p) return null;
  var list = EVENTS[p.key] || [];
  var evt = list[p.idx];
  var opt = evt && evt.o[optIdx || 0];
  var res = { title: evt ? evt.t : '', msg: '' };
  if (opt) {
    var a = opt.a || {};
    if (a.war) {
      (a.war instanceof Array ? [a.war] : []).forEach(function (pr) {
        if (world.nations[pr[0]] && world.nations[pr[1]]) {
          W.setWar(world, pr[0], pr[1]);
          if (a.blitz) world.nations[pr[0]].aggr += 0.15;
        }
      });
    }
    if (a.rel) {
      var k = a.rel[0] < a.rel[1] ? a.rel[0] + '|' + a.rel[1] : a.rel[1] + '|' + a.rel[0];
      world.rel[k] = (world.rel[k] || 0) + a.rel[2];
    }
    if (a.relAll) Object.keys(world.rel).forEach(function (k2) { world.rel[k2] += a.relAll; });
    if (a.gold) {
      var who = a.gold[0];
      if (who === '*') {
        Object.keys(world.nations).forEach(function (k3) { if (world.nations[k3].alive) world.nations[k3].gold += a.gold[1]; });
      } else if (world.nations[who]) world.nations[who].gold += a.gold[1];
    }
    if (a.tech && world.nations[a.tech[0]]) world.nations[a.tech[0]].tech += a.tech[1];
    if (a.fatigue && world.nations[a.fatigue[0]]) world.nations[a.fatigue[0]].fatigue = Math.min(1, (world.nations[a.fatigue[0]].fatigue || 0) + a.fatigue[1]);
    if (a.fatigue2 && world.nations[a.fatigue2[0]]) world.nations[a.fatigue2[0]].fatigue = Math.min(1, (world.nations[a.fatigue2[0]].fatigue || 0) + a.fatigue2[1]);
    if (a.aggr) Object.keys(world.nations).forEach(function (k4) { world.nations[k4].aggr += a.aggr; });
    if (a.breakAllies) {
      Object.keys(world.allies).forEach(function (k5) { delete world.allies[k5]; });
    }
    res.msg = opt.l + '：' + evt.b;
    W.log(world, '【' + evt.t + '】' + opt.l, 'war');
    pushTL(world, '事件：' + evt.t + ' → ' + opt.l, 'info');
  }
  world.pendingEvt = (world.evtQueue && world.evtQueue.length) ? world.evtQueue.shift() : null;
  return res;
};

/* ---------- 科技分支（第 4 项） ---------- */
W.branchCost = function (n, k) {
  var lv = (n.bra && n.bra[k]) || 0;
  return Math.round((240 + lv * 320) * (0.75 + Math.sqrt(Math.max(1, n.pop)) / 18));
};
W.upBranch = function (world, id, k) {
  var n = world.nations[id];
  if (!n) return { ok: false, msg: '无此国家' };
  var cost = W.branchCost(n, k);
  if ((n.gold || 0) < cost) return { ok: false, msg: '金库不足，需要 ' + cost + ' 金' };
  n.gold -= cost;
  n.bra[k] += 1;
  n.tech = Math.min(1.85, (n.tech || 1) + 0.012);
  W.log(world, n.name + ' 的' + BRANCH[k] + '发展到 ' + n.bra[k] + ' 级', 'info');
  return { ok: true, msg: BRANCH[k] + '提升至 ' + n.bra[k] + ' 级', cost: cost };
};
W.BRANCH = BRANCH;
W.branchText = function (n, k) {
  var lv = (n.bra && n.bra[k]) || 0;
  if (k === 0) return '陆战 +' + (lv * 6) + '%';
  if (k === 1) return '税收 +' + (lv * 2.2).toFixed(1) + '%';
  if (lv <= 0) return '未升级';
  if (k === 2) return '疲劳 -' + (lv * 5) + '%';
  return '围城耗时 -' + (lv * 4) + '%';
};

/* ---------- 内政建设（第 5 项） ---------- */
/* 8.7：从“每省一栋”升级为“每省多槽”。旧存档只有 f.b，访问时自动迁移成 f.bm 数组，
   不破坏老档；首都与城市各多一个槽，最多 4 栋。 */
function provBS(f){
  if(!f) return [];
  if(!f.bm || !f.bm.length){
    f.bm = [];
    if(f.b === 1) f.bm.push('farm');
    else if(f.b === 2) f.bm.push('shop');
    else if(f.b === 3) f.bm.push('fort');
    else if(f.b === 4) f.bm.push('market');
    else if(f.b === 5) f.bm.push('school');
    else if(f.b === 6) f.bm.push('port');
    else if(f.b === 7) f.bm.push('watch');
  }
  return f.bm;
}
W.provinceBuilds = provBS;

function featByFid(w, fid){
  if(!w || !w.feats) return null;
  for(var i=0;i<w.feats.length;i++){
    var f=w.feats[i];
    if(String(f.i)===String(fid)) return f;
  }
  for(var j=0;j<w.feats.length;j++){
    var g=w.feats[j];
    if(String(g.f)===String(fid)) return g;
  }
  return null;
}
W.featByFid = featByFid;
W.buildSlots = function(f){ return 3 + (f && f.isCap ? 1 : 0) + (f && f.ter === '城市' ? 1 : 0); };
W.BUILD = {
  farm: { n: '农田', c: 300, d: '兵源 +8%/块' },
  shop: { n: '工坊', c: 420, d: '税收 +1.5%/块' },
  fort: { n: '要塞', c: 500, d: '该省守军 +25%' },
  market: { n: '市场', c: 380, d: '税收 +0.8 金/天' },
  school: { n: '学校', c: 520, d: '科技升级 -2%' },
  port: { n: '港口', c: 600, d: '沿海省补给 +12%' },
  watch: { n: '瞭望塔', c: 360, d: '守军先手 +4%' }
};
W.buildCost = function (world, type) {
  var base = (W.BUILD[type] || {}).c || 300;
  return Math.round(base * (world.era === 'modern' ? 1.3 : world.era === 'ancient' ? 0.8 : 1));
};
W.build = function (world, id, fid, type) {
  var n = world.nations[id];
  var f = featByFid(world, fid);
  if (!n || !f) return { ok: false, msg: '目标不存在' };
  if (f.own !== id) return { ok: false, msg: '不是你的省份' };
  if (f.b && f.b !== 0) return { ok: false, msg: '这里已经建过' };
  var cost = W.buildCost(world, type);
  if ((n.gold || 0) < cost) return { ok: false, msg: '金库不足，需要 ' + cost + ' 金' };
  n.gold -= cost;
  f.b = type === 'farm' ? 1 : type === 'shop' ? 2 : 3;
  if (type === 'shop') n.buildShop = (n.buildShop || 0) + 1;
  if (type === 'farm') n.buildFarm = (n.buildFarm || 0) + 1;
  W.log(world, n.name + ' 在 ' + (f.z || '边境') + ' 建成' + W.BUILD[type].n, 'info');
  return { ok: true, msg: '已建成' + W.BUILD[type].n + '（-' + cost + ' 金）' };
};
W.featuresOf = function (world, id, limit) {
  var out = world.feats.filter(function (f) { return f.own === id; });
  if (limit) out = out.slice(0, limit);
  return out;
};

/* ---------- 将领 / 兵种 ---------- */
W.recruitGen = function (world, id) {
  var n = world.nations[id];
  if (!n) return { ok: false, msg: '无此国家' };
  if ((n.gens || []).length >= 4) return { ok: false, msg: '将领已满（最多 4 名）' };
  var cost = 600 + (n.gens || []).length * 300;
  if ((n.gold || 0) < cost) return { ok: false, msg: '金库不足，需要 ' + cost + ' 金' };
  n.gold -= cost;
  var pool1 = genPool(n.id);
  var cand = pool1.filter(function (x) { return (n.gens || []).every(function (g) { return g.n !== x; }); });
  var pickN = cand.length ? cand[Math.floor(Math.random() * cand.length)] : '无名校官';
  n.gens.push({ n: pickN, a: 0.05 + Math.random() * 0.12, ok: 1 });
  return { ok: true, msg: '新将领到任（-' + cost + ' 金）' };
};
W.setUnits = function (world, id, arr) {
  var n = world.nations[id];
  if (!n) return { ok: false };
  var sum = arr[0] + arr[1] + arr[2];
  if (sum <= 0) return { ok: false, msg: '配比不能全为 0' };
  var eng = (n.un && n.un.length > 3) ? n.un[3] : 0;   /* 支援连不能因为调三兵种配比被清掉 */
  n.un = [arr[0] / sum, arr[1] / sum, arr[2] / sum, eng];
  return { ok: true, msg: '兵种已重新配比' };
};
W.unitText = function (n) {
  if (!n.un) return '步兵 64% / 装甲 26% / 炮兵 10%';
  return '步兵 ' + Math.round(n.un[0] * 100) + '% / 装甲 ' + Math.round(n.un[1] * 100) + '% / 炮兵 ' + Math.round(n.un[2] * 100) + '%';
};
W.genBonus = function (n) {
  if (!n || !n.gens) return 0;
  var s = 0;
  n.gens.forEach(function (g) { if (g.ok) s += g.a; });
  return Math.min(0.26, s);
};
W.unitPower = function (n, enemy) {
  if (!n.un) return 1;
  var u = n.un, e = (enemy && enemy.un) || [0.64, 0.26, 0.10];
  var mod = 1 + u[0] * 0.02 + u[1] * 0.06 + u[2] * 0.04;
  // 克制：装甲克步兵、炮兵克装甲、步兵游击克炮兵
  mod += (u[1] - e[1]) * 0.18 + (u[2] - e[2]) * 0.12 + (u[0] - e[0]) * 0.08;
  return Math.max(0.7, mod);
};

/* ---------- 战争分数 / 和谈概率 ---------- */
W.wscore = function (world, a, b) {
  var k = a < b ? a + '|' + b : b + '|' + a;
  var s = world.wsc[k] || { days: 0, kills: 0, occ: 0 };
  var na = world.nations[a], nb = world.nations[b];
  var ratio = na && nb ? na.featCount / Math.max(1, nb.featCount) : 1;
  var mine = na ? na.featCount - (na.homeCount || na.featCount) : 0;
  return { days: s.days, kills: s.kills, occ: Math.max(0, mine), ratio: ratio };
  };
W.peaceProb = function (world, a, b, gold, land) {
  var na = world.nations[a], nb = world.nations[b];
  if (!na || !nb) return 0;
  var ratio = (na.troops + na.reserve + 400) / Math.max(200, nb.troops + nb.reserve);
  var p = 0.18 + Math.min(0.45, Math.max(0, ratio - 1) * 0.3);
  p += Math.min(0.25, (gold || 0) / 1600);
  if (land) p += 0.22;
  p -= (nb.fatigue || 0) * -0.1;
  return Math.max(0.05, Math.min(0.95, p));
};

/* ---------- 评级 / 阶段 ---------- */
W.grade = function (world) {
  var n = world.nations[world.player];
  if (!n) return 'C';
  var ratio = n.featCount / Math.max(1, n.homeCount || 1);
  var s = ratio * 1.4 + world.day / 400 + world.cnt.kill * 0.6;
  return s > 4.2 ? 'S' : s > 3.0 ? 'A' : s > 1.9 ? 'B' : 'C';
};
W.stageText = function (world) {
  var ph = world.phase || 0;
  return ['① 统一本洲', '② 击败邻国大国', '③ 进入全球前三'][Math.min(2, ph)];
};

/* ---------- 存档扩展 ---------- */
function packExt(world) {
  var nat = {};
  Object.keys(world.nations).forEach(function (k) {
    var n = world.nations[k];
    nat[k] = { bra: n.bra, un: n.un, g: (n.gens || []).map(function (x) { return [x.n, x.a, x.ok]; }), m: n.morale,
      bf: n.buildFarm || 0, bs: n.buildShop || 0, bm: n.buildMarket || 0, bc: n.buildSchool || 0, cl: n.capLost || 0,
      bq: (n.bq || []).map(function (q) { return [q.t, q.f, q.left, q.total]; }) };
  });
  var b = {}, bm = {}, inv = {}, req = {};
  world.feats.forEach(function (f) {
    if (f.b) b[f.i] = f.b;
    var bs = f.bm || [];
    if (bs.length) bm[f.i] = bs.slice();
    if (f.inv) inv[f.i] = f.inv;
    if (f.reqDay !== undefined && f.reqDay !== null) req[f.i] = f.reqDay;
  });
  return {
    diff: world.diff, hist: world.hist, nat: nat, b: b, bm: bm, inv: inv, req: req, tl: world.tl.slice(-60), grave: world.grave.slice(-40),
    ach: world.ach, cnt: world.cnt, allySince: world.allySince, wsc: world.wsc, evtIdx: world.evtIdx,
    pendingEvt: world.pendingEvt || null,
    evtQueue: (world.evtQueue || []).filter(function (e) { return e && (e.dyn || e.key); }),
    snaps: world.snaps.slice(-60), leader: world.leader, phase: world.phase
  };
}
function unpackExt(world, ex) {
  if (!ex) return;
  world.diff = ex.diff === undefined ? 1 : ex.diff;
  world.hist = !!ex.hist;
  world.tl = ex.tl || [];
  world.grave = ex.grave || [];
  world.ach = ex.ach || {};
  world.cnt = ex.cnt || { cap: 0, kill: 0, peace: 0 };
  world.allySince = ex.allySince || {};
  world.wsc = ex.wsc || {};
  world.evtIdx = ex.evtIdx || 0;
  world.pendingEvt = ex.pendingEvt || null;
  world.evtQueue = (ex.evtQueue || []).filter(function (e) { return e && (e.dyn || e.key); });
  world.snaps = ex.snaps || [];
  world.leader = ex.leader || {};
  world.phase = ex.phase || 0;
  Object.keys(ex.nat || {}).forEach(function (k) {
    var n = world.nations[k];
    if (!n) return;
    var v = ex.nat[k];
    if (v.bra) n.bra = v.bra;
    if (v.un) n.un = v.un;
    if (v.g) n.gens = v.g.map(function (x) { return { n: x[0], a: x[1], ok: x[2] }; });
    if (v.m !== undefined) n.morale = v.m;
    if (v.bf) n.buildFarm = v.bf;
    if (v.bs) n.buildShop = v.bs;
    if (v.bm) n.buildMarket = v.bm;
    if (v.bc) n.buildSchool = v.bc;
    if (v.cl) n.capLost = v.cl;
    n.bq = (v.bq || []).map(function (q) { return { t: q[0], f: q[1], left: q[2], total: q[3] }; });
    n._provTot = null;
  });
  Object.keys(ex.b || {}).forEach(function (fid) {
    var f = featByFid(world, fid);
    if (f) f.b = ex.b[fid];
  });
  Object.keys(ex.bm || {}).forEach(function (fid) {
    var f = featByFid(world, fid);
    if (f) f.bm = (ex.bm[fid] || []).slice();
  });
  Object.keys(ex.inv || {}).forEach(function (fid) {
    var f = featByFid(world, fid);
    if (f) f.inv = ex.inv[fid];
  });
  Object.keys(ex.req || {}).forEach(function (fid) {
    var f = featByFid(world, fid);
    if (f) f.reqDay = ex.req[fid];
  });
}

/* ---------- 包装 ---------- */
  // ---- 领袖召集（第 16 项）
  W.callAllies = function (world, id) {
    var n = world.nations[id], cnt = 0;
    if (!n) return { ok: false, msg: '无此国家' };
    if ((n.gold || 0) < 120) return { ok: false, msg: '需要 120 金军费' };
    var en = W.enemiesOf(world, id);
    if (!en.length) return { ok: false, msg: '当前没有交战对象' };
    n.gold -= 120;
    W.alliesOf(world, id).forEach(function (al) {
      en.forEach(function (e) {
        if (!W.atWar(world, al, e)) { W.setWar(world, al, e); cnt++; }
      });
    });
    if (cnt) W.log(world, n.name + ' 以领袖之名召集盟友参战', 'war');
    return { ok: cnt > 0, msg: cnt ? '盟友已参战（' + cnt + ' 条新战线）' : '盟友已在作战' };
  };

  // ---- 谈判（第 12 项）
  W.negotiate = function (world, a, b, gold, landFid) {
    if (!W.atWar(world, a, b)) return { ok: false, msg: '没有在交战' };
    var na = world.nations[a], nb = world.nations[b];
    var p = W.peaceProb(world, a, b, gold, landFid ? 1 : 0);
    var pct = Math.round(p * 100);
    if (Math.random() > p) {
      world.rel[pairKey(a, b)] = (world.rel[pairKey(a, b)] || 0) - 15;
      return { ok: false, msg: '对方拒绝（成功率 ' + pct + '%）' };
    }
    if (gold && gold > 0) {
      var pay = Math.min(gold, Math.round(nb.gold || 0));
      nb.gold = (nb.gold || 0) - pay;
      na.gold = (na.gold || 0) + pay;
    }
    var got = null;
    if (landFid) {
      var f = world.feats.filter(function (x) { return String(x.f) === String(landFid); })[0];
      if (f && f.own === b && nb.featCount > 1) {
        f.own = a; world.owners[f.f] = a; nb.featCount--; na.featCount++; f.b = 0; got = f;
      }
    }
    W.makePeace(world, a, b);
    world.cnt.peace = (world.cnt.peace || 0) + 1;
    return { ok: true, msg: '谈判成功' + (gold ? '，获赔 ' + gold + ' 金' : '') + (got ? '，割得 ' + (got.z || '一地') : '') + '（成功率 ' + pct + '%）' };
  };

var _init = W.init;
W.init = function (era, player) {
  var w = _init(era, player);
  W.extInit(w);
  return w;
};
var _tick = W.tick;
W.tick = function (world) {
  _tick(world);
  if (world && !world.over) W.extTick(world);
};
var _ser = W.serialize;
W.serialize = function (world) {
  var s = _ser(world);
  s.ex = packExt(world);
  return s;
};
var _res = W.restore;
W.restore = function (save) {
  var w = _res(save);
  if (w) unpackExt(w, save.ex);
  return w;
};

/* ---------- 存档导出 / 导入 / 槽位 ---------- */
W.exportSave = function (world, extra) {
  var o = { s: W.serialize(world), cam: extra && extra.cam, obj: extra && extra.obj };
  return JSON.stringify(o);
};
W.importSave = function (str) {
  var o = JSON.parse(str);
  if (!o || !o.s) throw new Error('格式不对');
  return { world: W.restore(o.s), cam: o.cam, obj: o.obj };
};

  if(!W) return;
  function pairKey(a,b){ return a<b?a+'|'+b:b+'|'+a; }
  function h32(s){ var h=2166136261,i; s=String(s); for(i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619);} return (h>>>0); }
  function seedRand(world){ world.v2.n = (world.v2.n*1664525+1013904223)>>>0; return world.v2.n/4294967296; }
  function clamp(v,a,b){ return v<a?a:v>b?b:v; }
  var TER=['平原','丘陵','山地','森林','沼泽','沙漠','海岸','城市'];
  var RES=['粮食','铁矿','石油','煤炭','稀有金属','无'];

  // ---------- 初始化 ----------
  W.v2Init=function(world){
    world.v2={ season:0, weather:0, seed:(world.seed||0)||((Date.now()%100000)|1), n:(world.seed||7)>>>0,
      fog:false, step:1, heat:{}, rank:[], env:0, camPreset:0 };
    world.feats.forEach(function(f){
      var h=h32('t'+f.f), la=Math.abs(f.c[1]);
      f.ter = (f.p>9000?'城市': f.p>2500?'平原': la>58?'森林': (la>15&&la<33)?(h%2?'沙漠':'丘陵'): (h%3===0?'山地':h%2?'丘陵':'平原'));
      f.res=RES[(h>>>4)%RES.length];
      f.sup=1; f.gov='annex'; f.resist=0; f.lvl=1;
    });
    Object.keys(world.nations).forEach(function(k){
      var n=world.nations[k];
      n.cab={dip:0,mil:0,fin:0}; n.mob=0; n.block=0; n.sanc=0; n.tariff=0;
      n.doctrine='balanced'; n.pers=['balanced','hawk','dove','opportunist'][h32(k)%4];
      n.mem={}; n.goal='limited'; n.rail=1; n.pow=0; n.trust=0; n.losses=0; n.intel=0; n.convert=0;
    });
  };

  // ---------- 季节 / 天气 ----------
  W.v2SeasonName=function(world){
    var d=world.day, era=world.era;
    if(era==='ancient') return ['春','夏','秋','冬'][Math.floor(d/90)%4];
    return ['春','夏','秋','冬'][Math.floor((d+30)/90)%4];
  };
  W.v2WeatherName=function(world){
    var s=W.v2SeasonName(world);
    var r=(h32('w'+world.day+':'+world.v2.seed)%100);
    if(s==='冬') return r<55?'严寒':(r<80?'小雪':'晴');
    if(s==='夏') return r<25?'暴雨':(r<55?'炎热':'晴');
    return r<30?'阴雨':(r<55?'大雾':'晴');
  };
  W.v2WeatherMod=function(world){
    var w=W.v2WeatherName(world);
    return w==='暴雨'?0.88:w==='严寒'?0.9:w==='大雾'?0.94:w==='炎热'?0.96:1;
  };

  // ---------- 地形 / 补给 / 战斗修正 ----------
  var TERMOD={ '平原':1.0, '丘陵':0.92, '山地':0.78, '森林':0.86, '沼泽':0.74, '沙漠':0.82, '海岸':0.95, '城市':0.88 };
  W.v2Field=function(world,n,army){
    if(!n) return 1;
    var m=1;
    // 士气
    m*=0.85+clamp(n.morale===undefined?0.5:n.morale,0,1)*0.3;
    // 补给：断补给惩罚
    var f=army && army.tf>=0 ? world.feats[army.tf] : null;
    if(f && f.sup<0.5) m*=0.78;
    // 天气
    m*=W.v2WeatherMod(world);
    // 地形
    if(f && TERMOD[f.ter]) m*= (0.5+TERMOD[f.ter]*0.5);
    // 动员与疲劳
    m*=(1+(n.mob||0)*0.12)*(1-clamp(n.fatigue||0,0,1)*0.35);
    // 内阁军工
    m*=(1+(n.cab?n.cab.mil:0)*0.03);
    // 被包围
    if(army && army.encircled) m*=0.7;
    // 战争目标：全面战争加攻
    if(n.goal==='total') m*=1.06;
    return clamp(m,0.45,1.7);
  };
  W.v2ComputeSupply=function(world){
    Object.keys(world.nations).forEach(function(k){
      var n=world.nations[k];
      if(!n.alive) return;
      var home=world.feats.filter(function(f){ return f.own===k; });
      home.forEach(function(f){
        var far=W.distLonLat(f.c,n.capital);
        f.sup=clamp(1.05-far/70,0.35,1);
        if(n.block>0) f.sup*=0.7;
      });
    });
    // 敌军压境降补给
    world.armies.forEach(function(a){
      var t=a.tf>=0?world.feats[a.tf]:null;
      if(!t) return;
      var own=world.nations[t.own];
      if(own && W.atWar(world,a.owner,t.own)) t.sup=Math.max(0.25,t.sup-0.25);
    });
  };

  // ---------- 资源与转产 ----------
  W.v2Resource=function(world,id){
    var out={ '粮食':0,'铁矿':0,'石油':0,'煤炭':0,'稀有金属':0 };
    world.feats.forEach(function(f){
      if(f.own!==id) return;
      if(f.res && out[f.res]!==undefined) out[f.res]++;
    });
    return out;
  };
  W.v2Convert=function(world,id){
    var n=world.nations[id]; if(!n) return {ok:false,msg:'无此国'};
    if((n.gold||0)<180) return {ok:false,msg:'需要 180 金'};
    n.gold-=180; n.convert=(n.convert||0)+1;
    n.reserve=(n.reserve||0)+Math.round(120+n.pop*0.4);
    n.fatigue=clamp((n.fatigue||0)+0.03,0,1);
    W.log(world,n.name+' 民用工厂转产军需，兵源 +'+(120+Math.round(n.pop*0.4)),'info');
    return {ok:true,msg:'转产完成，兵源增加（税收略降）'};
  };

  // ---------- 内阁 ----------
  W.v2CabinetCost=function(n){ var t=(n.cab?n.cab.dip+n.cab.mil+n.cab.fin:0); return 260+t*120; };
  W.appoint=function(world,id,post){
    var n=world.nations[id]; if(!n) return {ok:false,msg:'无此国'};
    var cost=W.v2CabinetCost(n);
    if((n.gold||0)<cost) return {ok:false,msg:'需要 '+cost+' 金'};
    n.gold-=cost; n.cab[post]=(n.cab[post]||0)+1;
    W.log(world,n.name+' 任命新部长（'+({dip:'外交',mil:'军工',fin:'财政'})[post]+' Lv.'+n.cab[post]+'）','info');
    return {ok:true,msg:'部长上任'};
  };

  // ---------- 动员 ----------
  W.v2Mobilize=function(world,id){
    var n=world.nations[id]; if(!n) return {ok:false,msg:'无此国'};
    if(n.mob>=3) return {ok:false,msg:'已到总动员上限'};
    n.mob+=1;
    var add=Math.round((n.pop*8+n.featCount*10)*(1+n.mob*0.25));
    n.reserve=(n.reserve||0)+add; n.fatigue=clamp((n.fatigue||0)+0.08,0,1);
    W.log(world,n.name+' 动员等级提升至 '+n.mob+' 级，兵源 +'+add,'war');
    return {ok:true,msg:'动员第 '+n.mob+' 级，兵源 +'+add+'，厌战上升'};
  };

  // ---------- 空袭 / 封锁 / 间谍 / 宣传 / 制裁 / 关税 ----------
  W.airRaid=function(world,a,b){
    var na=world.nations[a], nb=world.nations[b];
    if(!na||!nb) return {ok:false,msg:'目标不存在'};
    if(!W.atWar(world,a,b)) return {ok:false,msg:'未处于交战状态'};
    if((na.gold||0)<90) return {ok:false,msg:'需要 90 金航空军费'};
    na.gold-=90;
    var hit=Math.round(60+Math.random()*90);
    nb.gold=Math.max(0,(nb.gold||0)-hit);
    nb.tech=Math.max(0.4,(nb.tech||1)-0.01);
    world.v2.heat[b]=(world.v2.heat[b]||0)+hit;
    W.log(world,na.name+' 空袭 '+nb.name+' 工业区，对方损失 '+hit+' 金','war');
    return {ok:true,msg:'空袭得手，敌损 '+hit+' 金'};
  };
  W.blockade=function(world,a,b){
    var na=world.nations[a], nb=world.nations[b];
    if(!na||!nb||!W.atWar(world,a,b)) return {ok:false,msg:'需要在交战状态'};
    if((na.gold||0)<70) return {ok:false,msg:'需要 70 金舰队开支'};
    na.gold-=70; nb.block=Math.max(nb.block||0,45);
    W.log(world,na.name+' 对 '+nb.name+' 实施海上封锁','war');
    return {ok:true,msg:'封锁 45 天，敌补给与税收下降'};
  };
  W.spy=function(world,a,b,mode){
    var na=world.nations[a], nb=world.nations[b];
    if(!na||!nb) return {ok:false,msg:'目标不存在'};
    if((na.gold||0)<65) return {ok:false,msg:'需要 65 金情报经费'};
    na.gold-=65;
    mode=mode||'intel';
    var p=0.55+clamp((na.tech||1)-0.6,0,0.6)*0.4;
    if(Math.random()>p){
      world.rel[pairKey(a,b)]=(world.rel[pairKey(a,b)]||0)-12;
      return {ok:false,msg:'行动暴露，关系 -12'};
    }
    if(mode==='sabotage'){ nb.gold=Math.max(0,(nb.gold||0)-140); nb.tech=Math.max(0.4,(nb.tech||1)-0.02); return {ok:true,msg:'破坏成功，敌工业受损'}; }
    if(mode==='coup'){ nb.morale=clamp((nb.morale||0.5)-0.12,0,1); nb.fatigue=clamp((nb.fatigue||0)+0.1,0,1); return {ok:true,msg:'策反成功，敌士气下降'}; }
    na.intel=60;
    return {ok:true,msg:'情报网就绪：60 天内可见敌军团'};
  };
  W.propaganda=function(world,a,b){
    var na=world.nations[a], nb=world.nations[b];
    if(!na||!nb) return {ok:false,msg:'目标不存在'};
    if((na.gold||0)<55) return {ok:false,msg:'需要 55 金宣传经费'};
    na.gold-=55;
    nb.morale=clamp((nb.morale||0.5)-0.07,0,1);
    nb.fatigue=clamp((nb.fatigue||0)+0.05,0,1);
    W.log(world,na.name+' 对 '+nb.name+' 发动宣传战','info');
    return {ok:true,msg:'敌国民意下滑'};
  };
  W.sanction=function(world,a,b){
    var na=world.nations[a], nb=world.nations[b];
    if(!na||!nb) return {ok:false,msg:'目标不存在'};
    nb.sanc=Math.max(nb.sanc||0,90);
    W.log(world,na.name+' 联合盟友制裁 '+nb.name,'info');
    return {ok:true,msg:'制裁 90 天，敌税收下降'};
  };
  W.tariff=function(world,id,rate){
    var n=world.nations[id]; if(!n) return {ok:false,msg:'无此国'};
    n.tariff=clamp(rate,0,1);
    return {ok:true,msg:'关税设为 '+Math.round(rate*100)+'%'};
  };

  // ---------- 军团编制 / 将领 ----------
  W.corps=function(world,id,gi){
    var n=world.nations[id]; if(!n) return {ok:false,msg:'无此国'};
    if(!n.gens || !n.gens.filter(function(g){return g.ok;}).length) return {ok:false,msg:'没有在役将领'};
    var arms=world.armies.filter(function(a){ return a.owner===id; });
    if(!arms.length) return {ok:false,msg:'没有在役军团'};
    n.corpsOn=true;
    n.corpsGi=gi||0;
    var g=n.gens.filter(function(x){return x.ok;})[gi||0]||null;
    arms.forEach(function(a){ a.corps=1; a.gen=g?g.n:''; });
    W.log(world,n.name+' 组建集团军群，由 '+(g?g.n:'将领')+' 统一指挥','info');
    return {ok:true,msg:'已编成集团军群（+8% 协同）'};
  };
  W.genBonus2=function(n){
    var b=0;
    (n.gens||[]).forEach(function(g){ if(g.ok) b+=g.a; });
    b=Math.min(0.26,b);
    if(n.corpsOn) b+=0.08;
    return b;
  };
  W.promote=function(world,id,gi){
    var n=world.nations[id]; if(!n||!n.gens) return {ok:false,msg:'无将领'};
    var g=n.gens[gi]; if(!g||!g.ok) return {ok:false,msg:'该将领不在役'};
    var cost=300+(g.a*1000|0)*2;
    if((n.gold||0)<cost) return {ok:false,msg:'需要 '+cost+' 金'};
    n.gold-=cost; g.a=Math.min(0.4,g.a+0.04);
    return {ok:true,msg:g.n+' 晋升，战力 +'+Math.round(g.a*100)+'%'};
  };
  W.auctionGen=function(world,id){
    var n=world.nations[id]; if(!n) return {ok:false,msg:'无此国'};
    if((n.gold||0)<900) return {ok:false,msg:'名将竞拍底价 900 金'};
    n.gold-=900;
    var names=genPool(n.id);
    var nm=names[(Math.random()*names.length)|0];
    if((n.gens||[]).some(function(g){return g.n===nm;})) nm=nm+'二世';
    n.gens=n.gens||[];
    if(n.gens.length>=4) n.gens.shift();
    n.gens.push({n:nm,a:0.14+Math.random()*0.1,ok:1});
    return {ok:true,msg:'竞拍成功：'+nm};
  };
  W.genTraits=function(n){
    var t=[]; (n.gens||[]).forEach(function(g){ if(!g.ok) return; t.push(g.n+(g.a>0.18?'·名将':g.a>0.12?'·善战':'·稳健')); });
    return t;
  };

  // ---------- 占领治理 / 抵抗 ----------
  W.govern=function(world,id,fid,mode){
    var f=world.feats.filter(function(x){return String(x.f)===String(fid);})[0];
    if(!f||f.own!==id) return {ok:false,msg:'不是你的领土'};
    f.gov=mode; f.resist=mode==='annex'?Math.max(f.resist,0.35):mode==='puppet'?0.2:0.1;
    return {ok:true,msg:'治理方式：'+({annex:'直辖',puppet:'傀儡',auto:'自治'})[mode]};
  };

  // ---------- 战争目标 / 迷雾 / 步长 ----------
  W.setGoal=function(world,id,goal){
    var n=world.nations[id]; if(!n) return {ok:false,msg:'无此国'};
    n.goal=goal;
    return {ok:true,msg:goal==='total'?'全面战争：战力 +6%，厌战加速':'有限战争：厌战较慢，谈判更容易'};
  };
  W.setFog=function(world,on){ world.v2.fog=!!on; return {ok:true,msg:'战争迷雾 '+(on?'开':'关')}; };
  W.setStep=function(world,step){ world.v2.step=step||1; return {ok:true,msg:'时间步长 '+world.v2.step+' 天'}; };
  W.setSeed=function(world,seed){ world.v2.seed=seed>>>0; world.v2.n=seed>>>0; return {ok:true,msg:'随机种子 '+world.v2.seed}; };

  // ---------- 战俘 / 投降 / 包围 ----------
  W.powExchange=function(world,a,b){
    var na=world.nations[a], nb=world.nations[b];
    if(!na||!nb) return {ok:false,msg:'目标不存在'};
    if((na.pow||0)+(nb.pow||0)<=0) return {ok:false,msg:'没有战俘可交换'};
    var x=Math.min(na.pow||0,nb.pow||0);
    na.pow-=x; nb.pow-=x;
    world.rel[pairKey(a,b)]=(world.rel[pairKey(a,b)]||0)+Math.min(20,x);
    return {ok:true,msg:'交换战俘 '+x+' 千人，关系改善'};
  };

  // ---------- 统计 / 排行榜 ----------
  W.v2Stats=function(world){
    var rows=[];
    Object.keys(world.nations).forEach(function(k){
      var n=world.nations[k]; if(!n.alive) return;
      rows.push({id:k,name:n.name,feat:n.featCount,pop:Math.round(n.pop),gold:Math.round(n.gold||0),mil:(n.troops||0)+(n.reserve||0)});
    });
    rows.sort(function(a,b){ return b.feat-a.feat; });
    return rows;
  };
  W.ranking=function(world,me){
    var rows=W.v2Stats(world), idx=rows.findIndex(function(r){ return r.id===me; });
    return { list:rows.slice(0,10), mine:idx<0?null:idx+1, total:rows.length };
  };

  // ---------- 每 tick ----------
  W.v2Tick=function(world){
    var d=world.day, v=world.v2;
    if(!v) return;
    // 季节/天气 30 天刷新
    if(d%30===0){ v.weather=h32('w'+d+':'+v.seed)%100; }
    // 每周补给
    if(d%7===0) W.v2ComputeSupply(world);
    // 战后统计
    Object.keys(world.nations).forEach(function(k){
      var n=world.nations[k];
      if(!n.alive) return;
      n.intel=Math.max(0,(n.intel||0)-1);
      n.block=Math.max(0,(n.block||0)-1);
      n.sanc=Math.max(0,(n.sanc||0)-1);
      // 制裁/封锁/关税 收入修正
      var k2=1 - ((n.block>0)?0.12:0) - ((n.sanc>0)?0.18:0) + (n.tariff||0)*0.05 - (n.convert||0)*0.04;
      n.gold += (n.pop*0.02+n.featCount*0.05)*Math.max(0,k2-1)*0.6;
      // 民转军产兵
      if(n.convert) n.reserve=(n.reserve||0)+n.convert*3;
      // 厌战
      if(W.enemiesOf(world,k).length) n.fatigue=clamp((n.fatigue||0)+(n.goal==='total'?0.0035:0.0022)*(1+(n.mob||0)*0.3),0,1);
      else n.fatigue=clamp((n.fatigue||0)-0.002,0,1);
      n.morale=clamp((n.morale||0.5)+0.0008-(n.fatigue||0)*0.004,0,1);
      // 抵抗度上升 / 自治回落
      world.feats.forEach(function(f){
        if(f.own!==k) return;
        if(f.gov==='annex') f.resist=clamp(f.resist+0.0015,0,1);
        else f.resist=clamp(f.resist-0.0008,0,1);
      });
    });
    // 包围判定（每月）
    if(d%30===0){
      world.armies.forEach(function(a){
        var t=a.tf>=0?world.feats[a.tf]:null;
        if(!t) { a.encircled=false; return; }
        var en=W.enemiesOf(world,a.owner);
        var near=world.feats.filter(function(f){ return en.indexOf(f.own)>=0 && W.distLonLat(f.c,t.c)<12; }).length;
        a.encircled = near>=3;
        if(a.encircled && Math.random()<0.25){ a.troops*=0.85; }
      });
    }
  };

  // ---------- 存档打包 ----------
  W.v2Pack=function(world){
    var nat={};
    Object.keys(world.nations).forEach(function(k){
      var n=world.nations[k];
      nat[k]={c:n.cab,m:n.mob,b:n.block,s:n.sanc,t:n.tariff,d:n.doctrine,p:n.pers,mem:n.mem,g:n.goal,r:n.rail,pw:n.pow,intel:n.intel,cv:n.convert,co:n.corpsOn};
    });
    return { v:world.v2, nat:nat, feats:world.feats.map(function(f){ return [f.i,f.ter,f.res,Math.round(f.sup*100),f.gov,Math.round(f.resist*100)]; }) };
  };
  W.v2Unpack=function(world,p){
    if(!p) return;
    world.v2=p.v||world.v2;
    Object.keys(p.nat||{}).forEach(function(k){
      var n=world.nations[k], x=p.nat[k]; if(!n) return;
      n.cab=x.c||n.cab; n.mob=x.m||0; n.block=x.b||0; n.sanc=x.s||0; n.tariff=x.t||0;
      n.doctrine=x.d||'balanced'; n.pers=x.p||'balanced'; n.mem=x.mem||{}; n.goal=x.g||'limited';
      n.rail=x.r||1; n.pow=x.pw||0; n.intel=x.intel||0; n.convert=x.cv||0; n.corpsOn=!!x.co;
    });
    (p.feats||[]).forEach(function(a, ax){
      // 老档（461 省）与新版（亚省）条数不一致时按国家回退，避免整省错位
      var f = null;
      if (p.feats.length === world.feats.length) f = world.feats[ax];
      if (!f) {
        var key = String(a[0]);
        f = world.feats.filter(function(x){ return String(x.i)===key; })[0]
          || world.feats.filter(function(x){ return String(x.f)===key; })[0];
      }
      if(!f) return; f.ter=a[1]; f.res=a[2]; f.sup=(a[3]||100)/100; f.gov=a[4]||'annex'; f.resist=(a[5]||0)/100;
    });
  };

  // ---------- 包装 ----------
  var _ei=W.init;
  W.init=function(era,player){ var w=_ei(era,player); W.v2Init(w); return w; };
  var _et=W.tick;
  W.tick=function(world){ _et(world); if(world&&!world.over) W.v2Tick(world); };
  var _s=W.serialize;
  W.serialize=function(world){ var s=_s(world); s.v2=W.v2Pack(world); return s; };
  var _r=W.restore;
  W.restore=function(save){ var w=_r(save); if(w) W.v2Unpack(w,save.v2); return w; };
  var _gb=W.genBonus;
  W.genBonus=function(n){ return Math.min(0.34,W.genBonus2(n)); };

  if(typeof window!=='undefined') window.__pal=function(){ var sk=(typeof window!=='undefined'&&window.__xskin)||'deep'; return ({deep:['#0e3a5c','#0a2842','#061627'],paper:['#c9b48d','#b9a27c','#a68f6b'],radar:['#06251a','#041b13','#020e09'],night:['#08172a','#061020','#030a14']})[sk]||['#0e3a5c','#0a2842','#061627']; };

  function pk(a,b){ return a<b?a+'|'+b:b+'|'+a; }
  function clamp(v,a,b){ return v<a?a:v>b?b:v; }
  function near(w,f,id){ // 是否与某国接壤
    var en=w.feats.filter(function(x){return x.own===id;});
    for(var i=0;i<en.length;i++) if(W.distLonLat(en[i].c,f.c)<9) return true;
    return false;
  }
  var HFIG={ww2:['丘吉尔','罗斯福','斯大林','希特勒','墨索里尼','东条英机'],ww1:['威廉二世','克列孟梭','劳合·乔治','威尔逊','尼古拉二世'],modern:['联合国秘书长','美联储主席','欧盟轮值主席'],ancient:['屋大维','图拉真','戴克里先','沙普尔一世']};

  W.v3Init=function(w){
    w.v3={ pacts:{}, ults:[], claims:{}, dmz:{}, strike:0, coop:0, lastCoup:0, lastElect:0, hist:0, ending:null };
    Object.keys(w.nations).forEach(function(k){
      var n=w.nations[k];
      n.ideology = n.id==='SU'||n.id==='CN'?'red':(n.id==='DE'||n.id==='IT'?'fascist':(w.era==='modern'?'dem':(w.era==='ancient'?'imperial':'monarchy')));
      n.nat = 0.2 + (k.charCodeAt(0)%7)/20;   // 民族主义
      n.trust = 0.4; n.vet=0; n.hosp=0; n.ammo=0; n.equip=1; n.readiness=0;
      n.vassalOf=null; n.exile=false; n.rep=null; n.trait=null; n.fig=0;
    });
    // 国家特色
    var TR={DE:'闪击',SU:'人海',US:'工业',UK:'海权',JP:'航母',CN:'动员',FR:'要塞',IT:'山地',ROM:'军团',PAR:'骑射'};
    Object.keys(w.nations).forEach(function(k){ if(TR[k]) w.nations[k].trait=TR[k]; });
  };
  W.v3Tick=function(w){
    var d=w.day, v=w.v3; if(!v) return;
    // 人物登场（每 90 天一位）
    if(d%90===0 && d>0){
      var arr=HFIG[w.era]||HFIG.modern;
      ass(w, arr[(d/90)%arr.length]+' 登上历史舞台');
      Object.keys(w.nations).forEach(function(k){ var n=w.nations[k]; if(n.alive&&n.featCount>=10) n.fig++; });
    }
    // 最后通牒
    v.ults=v.ults.filter(function(u){
      if(d<u.d) return true;
      var a=w.nations[u.a], b=w.nations[u.b];
      if(a&&b&&a.alive&&b.alive&&!W.atWar(w,u.a,u.b)){ W.setWar(w,u.a,u.b); ass(w,a.name+' 的最后通牒到期，战争爆发'); }
      return false;
    });
    // 赔款
    Object.keys(w.nations).forEach(function(k){
      var n=w.nations[k];
      if(n.rep && n.rep.left>0 && n.alive){ n.gold=Math.max(0,(n.gold||0)-n.rep.amt); n.rep.left--; if(n.rep.to&&w.nations[n.rep.to]) w.nations[n.rep.to].gold=(w.nations[n.rep.to].gold||0)+n.rep.amt; }
      if(n.vassalOf && w.nations[n.vassalOf] && n.alive) w.nations[n.vassalOf].gold=(w.nations[n.vassalOf].gold||0)+n.featCount*0.4;
    });
    // 罢工 / 政变
    if(d%15===0){
      Object.keys(w.nations).forEach(function(k){
        var n=w.nations[k]; if(!n.alive) return;
        if((n.fatigue||0)>0.7 && (n.morale||0.5)<0.32 && v.strike===0 && Math.random()<0.25){ v.strike=30; ass(w,n.name+' 爆发大罢工，产能下降'); }
        if((n.fatigue||0)>0.85 && (n.morale||0.5)<0.2 && d-v.lastCoup>120 && Math.random()<0.15){
          v.lastCoup=d; n.morale=0.55; n.fatigue=Math.max(0,n.fatigue-0.3); n.aggr=clamp(n.aggr+0.05,0,1);
          ass(w,n.name+' 发生政变，新政府上台');
        }
      });
    }
    if(v.strike>0){ v.strike--; }
    // 选举（现代）
    if(w.era==='modern' && d%300===0 && d>0){
      Object.keys(w.nations).forEach(function(k){
        var n=w.nations[k]; if(!n.alive) return;
        n.aggr = clamp(n.aggr + (Math.random()*0.2-0.1),0.05,0.9);
      });
      ass(w,'各国大选结束，对外政策出现波动');
    }
    // 民族主义与分离
    if(d%30===0){
      w.feats.forEach(function(f){
        if(f.own && w.nations[f.own] && f.gov==='annex') f.resist=clamp(f.resist + (w.nations[f.own].nat||0.2)*0.02,0,1);
      });
    }
    // AI 记忆
    Object.keys(w.rel).forEach(function(k){
      var rv = w.rel[k] || 0;
      if(!w.wars[k] && rv <= 25) return;
      var p=k.split('|');
      (p||[]).forEach(function(id){
        var n=w.nations[id]; if(!n) return;
        n.mem=n.mem||{};
        var other=p[0]===id?p[1]:p[0];
        if(W.atWar(w,p[0],p[1])){ n.mem[other]=clamp((n.mem[other]||0)-0.02,-1,1); }
        else if((w.rel[k]||0)>25){ n.mem[other]=clamp((n.mem[other]||0)+0.01,-1,1); }
      });
    });
    // 多线作战惩罚（战力在 v2Field 之外补）
    Object.keys(w.nations).forEach(function(k){
      var n=w.nations[k]; if(!n.alive) return;
      var fronts=W.enemiesOf(w,k).length;
      n.multi=fronts>=3?1:0;
      // 医院补员
      if(n.hosp) n.troops=(n.troops||0)+n.hosp*0.6;
      // 老兵成长
      if(fronts && d%10===0) n.vet=clamp((n.vet||0)+0.01,0,0.15);
    });
    // 配给 / 港口 / 罢工 / 破译到期
    Object.keys(w.nations).forEach(function(k){
      var n=w.nations[k]; if(!n.alive) return;
      if(n.ration){ n.gold=(n.gold||0)+(n.pop||0)*0.12; n.morale=clamp((n.morale||0.5)-0.0015,0,1); }
      if(n.port){ n.gold=(n.gold||0)+5; }
      if(n.delay>0) n.delay--;
      if(n.code>0){ n.code--; if(n.code===0) n.intel=0; }
      if(v.strike>0) n.gold=Math.max(0,(n.gold||0)-(n.pop||0)*0.06);
    });
    // 小国保护
    Object.keys(w.nations).forEach(function(k){
      var n=w.nations[k]; if(n.alive && n.featCount<=3) n.small=1;
    });
  };
  function ass(w,t){ W.log(w,t,'info'); if(w.tl) w.tl.push({d:w.day,t:t,k:'info'}); }

  // ---------- 外交深水区 ----------
  W.pact=function(w,a,b,t){
    if(!w.nations[a]||!w.nations[b]) return {ok:false,msg:'目标不存在'};
    w.v3.pacts[pk(a,b)]=t||'nap';
    if(t==='def') w.allies[pk(a,b)]=true;
    return {ok:true,msg:'已签订'+({nap:'互不侵犯',def:'防御同盟',off:'进攻同盟'})[t||'nap']+'条约'};
  };
  W.allyRequest=function(w,id){
    var al=W.alliesOf(w,id); if(!al.length) return {ok:false,msg:'没有盟友'};
    var a=al[0], n=w.nations[id], m=w.nations[a];
    var give=Math.round((n.reserve||0)*0.18);
    n.reserve-=give; m.reserve=(m.reserve||0)+give;
    w.rel[pk(id,a)]=(w.rel[pk(id,a)]||0)+12;
    return {ok:true,msg:'向 '+m.name+' 派出 '+give+' 兵源，关系 +12'};
  };
  W.allyClaim=function(w,id){
    var al=W.alliesOf(w,id); if(!al.length) return {ok:false,msg:'没有盟友'};
    var a=al[0], mine=w.feats.filter(function(f){return f.own===id;});
    if(mine.length<3) return {ok:false,msg:'领土太少，无法割让'};
    var f=mine[mine.length-1]; f.own=a; w.nations[a].featCount++; w.nations[id].featCount--;
    w.rel[pk(id,a)]=(w.rel[pk(id,a)]||0)+25;
    return {ok:true,msg:'满足盟友领土要求（'+f.z+'）'};
  };
  W.ultimatum=function(w,a,b,days){
    if(!W.atWar(w,a,b)&&w.nations[b]) w.v3.ults.push({a:a,b:b,d:w.day+(days||20)});
    w.rel[pk(a,b)]=(w.rel[pk(a,b)]||0)-20;
    return {ok:true,msg:'最后通牒已发出'+(w.nations[b]?('给 '+w.nations[b].name):'')};
  };
  W.conference=function(w,id){
    var en=W.enemiesOf(w,id); if(!en.length) return {ok:false,msg:'没有交战对象'};
    var n0=w.nations[id];
    if((n0.gold||0)<100) return {ok:false,msg:'和会需要 100 金会务费'};
    if(!en.some(function(e){ return (W.wscore(w,id,e).occ||0)>=1 || (w.nations[e].featCount||0)<(n0.featCount||0); })) return {ok:false,msg:'战果不足，对方拒绝上桌'};
    n0.gold-=100;
    var gain=0, take=0;
    en.forEach(function(e){
      var o=w.nations[e]; if(!o) return;
      var pay=Math.round((o.gold||0)*0.4); o.gold-=pay; w.nations[id].gold+=pay; gain+=pay;
      if(o.featCount>2 && Math.random()<0.5){
        var f=w.feats.filter(function(x){return x.own===e;})[0];
        if(f){ f.own=id; o.featCount--; w.nations[id].featCount++; take++; }
      }
      W.makePeace(w,id,e);
    });
    w.cnt.peace=(w.cnt.peace||0)+1; w.v3.conf=(w.v3.conf||0)+1;
    return {ok:true,msg:'和会落幕：获赔 '+gain+' 金，割得 '+take+' 块'};
  };
  W.intlCourt=function(w,id){
    var t=W.enemiesOf(w,id)[0]; if(!t) return {ok:false,msg:'没有交战对象'};
    var n=w.nations[id]; if((n.gold||0)<180) return {ok:false,msg:'需要 180 金外交经费'};
    n.gold-=180; w.nations[t].sanc=Math.max(w.nations[t].sanc||0,120);
    Object.keys(w.nations).forEach(function(k){ if(k!==id&&k!==t&&w.nations[k].alive) w.rel[pk(k,t)]=(w.rel[pk(k,t)]||0)-8; });
    return {ok:true,msg:'国际裁决通过，对 '+w.nations[t].name+' 的制裁延长'};
  };
  W.disarm=function(w,id){
    var n=w.nations[id]; n.troops*=0.75; n.reserve*=0.75;
    Object.keys(w.nations).forEach(function(k){ if(k!==id) w.rel[pk(id,k)]=(w.rel[pk(id,k)]||0)+6; });
    n.fatigue=Math.max(0,(n.fatigue||0)-0.15);
    return {ok:true,msg:'裁军完成，各国好感 +6，厌战下降'};
  };
  W.lendLease=function(w,a,b){
    var n=w.nations[a]; if((n.gold||0)<150) return {ok:false,msg:'需要 150 金'};
    n.gold-=150; var m=w.nations[b]; m.reserve=(m.reserve||0)+220;
    w.rel[pk(a,b)]=(w.rel[pk(a,b)]||0)+25;
    return {ok:true,msg:'向 '+m.name+' 租借装备 220 兵源'};
  };
  W.mercenary=function(w,id){
    var n=w.nations[id]; if((n.gold||0)<250) return {ok:false,msg:'需要 250 金'};
    n.gold-=250;
    var a=W.spawnArmy(w,n,Math.round(120+n.pop*0.6));
    if(a&&a.lon!==undefined) a.lon=n.capital[0], a.lat=n.capital[1];
    return {ok:true,msg:'雇佣兵已抵达首都'};
  };
  W.buffer=function(w,id,fid){
    var f=w.feats.filter(function(x){return String(x.f)===String(fid);})[0];
    if(!f||f.own!==id) return {ok:false,msg:'不是你的领土'};
    f.dmz=!f.dmz;
    return {ok:true,msg:f.dmz?'已设非军事区':'已撤销非军事区'};
  };
  W.vassal=function(w,a,b){
    var A=w.nations[a], B=w.nations[b];
    if(!A||!B) return {ok:false,msg:'目标不存在'};
    if(B.featCount>A.featCount) return {ok:false,msg:'对方太强，拒绝附庸'};
    B.vassalOf=a; w.rel[pk(a,b)]=(w.rel[pk(a,b)]||0)+30;
    return {ok:true,msg:B.name+' 成为附庸，每日上贡'};
  };
  W.exile=function(w,id){
    var n=w.nations[id]; if(!n||!n.alive) return {ok:false,msg:'无此国'};
    n.exile=true;
    return {ok:true,msg:n.name+' 成立流亡政府，保留复国 claim'};
  };
  W.decolonize=function(w){
    var big=Object.keys(w.nations).filter(function(k){return w.nations[k].alive;}).sort(function(a,b){return w.nations[b].featCount-w.nations[a].featCount;})[0];
    if(!big) return {ok:false,msg:'没有合适的宗主国'};
    var mine=w.feats.filter(function(f){return f.own===big;});
    if(mine.length<6) return {ok:false,msg:'殖民地不够'};
    var id='CL'+w.day, f=mine[mine.length-1];
    w.nations[id]={id:id,name:'独立国·'+(f.z||'殖民地'),color:'#7fa6c9',pop:Math.max(1,w.nations[big].pop*0.1),gdp:1,troops:120,reserve:80,tech:w.nations[big].tech*0.8,aggr:0.15,capital:f.c,alive:true,featCount:1,homeCount:1,flag:'emoji',flagCode:'new',maxArmies:2,warDays:w.day,gold:100,fatigue:0,cool:0,bra:[0,0,0,0],un:[0.7,0.2,0.1],gens:[]};
    f.own=id; w.nations[big].featCount--;
    w.v3.decol=(w.v3.decol||0)+1;
    W.log(w,'殖民地 '+f.z+' 宣布独立','war');
    return {ok:true,msg:f.z+' 独立建国'};
  };
  W.referendum=function(w,fid){
    var f=w.feats.filter(function(x){return String(x.f)===String(fid);})[0];
    if(!f||!f.own) return {ok:false,msg:'无此省'};
    var n=w.nations[f.own];
    if(f.resist<0.45) return {ok:false,msg:'民意未达公投门槛（抵抗 '+(f.resist*100|0)+'%）'};
    var nb=Object.keys(w.nations).filter(function(k){return k!==f.own&&w.nations[k].alive&&near(w,f,k);})[0];
    if(!nb) return {ok:false,msg:'没有接壤的候选国'};
    f.own=nb; n.featCount--; w.nations[nb].featCount++; f.resist=0;
    return {ok:true,msg:f.z+' 公投加入 '+w.nations[nb].name};
  };
  W.civilTalk=function(w,id){
    var rb=Object.keys(w.nations).filter(function(k){return w.nations[k].rebelOf===id;})[0];
    if(!rb) return {ok:false,msg:'没有叛军'};
    if((w.nations[id].gold||0)<200) return {ok:false,msg:'需要 200 金安置费'};
    w.nations[id].gold-=200;
    W.makePeace(w,id,rb);
    w.feats.forEach(function(f){ if(f.own===rb){ f.own=id; w.nations[id].featCount++; } });
    delete w.nations[rb];
    return {ok:true,msg:'与叛军和谈成功，重新统一'};
  };
  W.coalitionSanction=function(w,id){
    var t=W.enemiesOf(w,id)[0]; if(!t) return {ok:false,msg:'没有交战对象'};
    W.alliesOf(w,id).forEach(function(al){ if(w.nations[al]) w.nations[al].sanc=0; w.rel[pk(al,t)]=(w.rel[pk(al,t)]||0)-10; });
    w.nations[t].sanc=Math.max(w.nations[t].sanc||0,120);
    return {ok:true,msg:'盟国一致制裁 '+w.nations[t].name};
  };

  // ---------- 经济 ----------
  W.rebuild=function(w,id,fid){
    var n=w.nations[id]; if((n.gold||0)<120) return {ok:false,msg:'需要 120 金'};
    var f=w.feats.filter(function(x){return String(x.f)===String(fid);})[0];
    if(!f||f.own!==id) return {ok:false,msg:'不是你的领土'};
    n.gold-=120; f.resist=0; f.sup=1; n.morale=clamp((n.morale||0.5)+0.05,0,1);
    return {ok:true,msg:f.z+' 重建完成'};
  };
  W.reparations=function(w,a,b){
    var A=w.nations[a], B=w.nations[b];
    if(!A||!B) return {ok:false,msg:'目标不存在'};
    B.rep={to:a,amt:Math.round((B.pop||10)*0.6),left:60};
    return {ok:true,msg:B.name+' 将分 60 天赔款'};
  };
  W.ration=function(w,id){
    var n=w.nations[id]; n.ration=n.ration?0:1;
    n.fatigue=clamp((n.fatigue||0)+(n.ration?0.05:-0.05),0,1);
    return {ok:true,msg:n.ration?'战时配给开启（税收+，民心-）':'配给结束'};
  };
  W.blackMarket=function(w,id){
    var n=w.nations[id]; if((n.gold||0)<40) return {ok:false,msg:'需要 40 金启动'};
    n.gold+=Math.round(90+Math.random()*80); n.morale=clamp((n.morale||0.5)-0.03,0,1);
    W.alliesOf(w,id).forEach(function(al){ w.rel[pk(id,al)]=(w.rel[pk(id,al)]||0)-5; });
    return {ok:true,msg:'黑市交易完成，金库增加'};
  };
  W.strikePay=function(w,id){
    var n=w.nations[id]; if((n.gold||0)<200) return {ok:false,msg:'需要 200 金'};
    n.gold-=200; w.v3.strike=0; n.morale=clamp((n.morale||0.5)+0.12,0,1);
    return {ok:true,msg:'罢工平息，民心回升'};
  };
  W.coupSupport=function(w,id){
    var n=w.nations[id]; if((n.gold||0)<300) return {ok:false,msg:'需要 300 金'};
    n.gold-=300; n.morale=0.65; n.fatigue=Math.max(0,(n.fatigue||0)-0.25);
    return {ok:true,msg:'政权更替完成，厌战清零'};
  };
  W.election=function(w,id){
    var n=w.nations[id];
    n.aggr=clamp(n.aggr+(Math.random()*0.16-0.08),0.05,0.9);
    n.morale=0.55;
    return {ok:true,msg:'大选完成，新政府上台（侵略性 '+Math.round(n.aggr*100)+'）'};
  };
  W.royalMarriage=function(w,id){
    var n=w.nations[id], al=W.alliesOf(w,id)[0]||Object.keys(w.nations).filter(function(k){return k!==id&&w.nations[k].alive;})[0];
    if((n.gold||0)<100) return {ok:false,msg:'需要 100 金聘礼'};
    n.gold-=100; w.rel[pk(id,al)]=(w.rel[pk(id,al)]||0)+30;
    return {ok:true,msg:'与 '+w.nations[al].name+' 联姻，关系 +30'};
  };
  W.ideologySet=function(w,id,v){
    var n=w.nations[id]; n.ideology=v;
    Object.keys(w.nations).forEach(function(k){
      if(k===id) return;
      w.rel[pk(id,k)]=(w.rel[pk(id,k)]||0)+(w.nations[k].ideology===v?10:-10);
    });
    return {ok:true,msg:'意识形态转为 '+({red:'赤色',fascist:'法西斯',dem:'民主',monarchy:'君主',imperial:'帝国'})[v]};
  };
  W.techCoop=function(w,id){
    var al=W.alliesOf(w,id)[0]; if(!al) return {ok:false,msg:'需要盟友'};
    var n=w.nations[id], m=w.nations[al];
    n.tech=(n.tech||1)+0.04; m.tech=(m.tech||1)+0.04;
    return {ok:true,msg:'与 '+m.name+' 共享专利，双方科技 +0.04'};
  };
  W.techSteal=function(w,id){
    var n=w.nations[id]; if((n.gold||0)<110) return {ok:false,msg:'需要 110 金'};
    n.gold-=110;
    if(Math.random()<0.6){ n.tech=(n.tech||1)+0.05; return {ok:true,msg:'逆向工程成功，科技 +0.05'}; }
    return {ok:false,msg:'行动失败，未获技术'};
  };
  W.equipGen=function(w,id){
    var n=w.nations[id]; if((n.gold||0)<200) return {ok:false,msg:'需要 200 金'};
    n.gold-=200; n.equip=(n.equip||1)+0.06;
    return {ok:true,msg:'新装备列装，战力 +6%'};
  };
  W.buyAmmo=function(w,id){
    var n=w.nations[id]; if((n.gold||0)<150) return {ok:false,msg:'需要 150 金'};
    n.gold-=150; n.ammo=(n.ammo||0)+30;
    return {ok:true,msg:'弹药储备 30 天'};
  };
  W.train=function(w,id){
    var n=w.nations[id]; if((n.gold||0)<120) return {ok:false,msg:'需要 120 金'};
    n.gold-=120; n.reserve=(n.reserve||0)+100; n.vet=clamp((n.vet||0)+0.03,0,0.2);
    return {ok:true,msg:'新兵训练完成，兵源 +100，老兵 +3%'};
  };

  // ---------- 军事 ----------
  W.airborne=function(w,a,b){
    var n=w.nations[a]; if((n.gold||0)<130) return {ok:false,msg:'需要 130 金'};
    n.gold-=130;
    var f=w.feats.filter(function(x){return x.own===b;});
    if(!f.length) return {ok:false,msg:'目标无领土'};
    var t=f[Math.floor(Math.random()*f.length)];
    t.sup=Math.max(0.3,t.sup-0.3); t.resist=clamp((t.resist||0)+0.1,0,1);
    w.v2.heat[b]=(w.v2.heat[b]||0)+40; w.v3.air=(w.v3.air||0)+1;
    return {ok:true,msg:'空降突袭得手，敌后方补给受损'};
  };
  W.portControl=function(w,id){
    var n=w.nations[id]; n.port=n.port?0:1;
    return {ok:true,msg:n.port?'港口管制开启（关税+，贸易伙伴不满）':'港口管制解除'};
  };
  W.chokepoint=function(w,id,fid){
    var f=w.feats.filter(function(x){return String(x.f)===String(fid);})[0];
    if(!f||f.own!==id) return {ok:false,msg:'不是你的领土'};
    f.choke=!f.choke;
    return {ok:true,msg:f.choke?'已设为咽喉要塞':'要塞解除'};
  };
  W.readiness=function(w,id,lv){
    var n=w.nations[id]; n.readiness=clamp(lv,0,2);
    return {ok:true,msg:'战备等级 '+n.readiness};
  };
  W.jointCommand=function(w,id){
    var al=W.alliesOf(w,id)[0]; if(!al) return {ok:false,msg:'需要盟友'};
    w.nations[id].joint=1; w.rel[pk(id,al)]=(w.rel[pk(id,al)]||0)+8;
    return {ok:true,msg:'与 '+w.nations[al].name+' 建立联合指挥部（协同 +10%）'};
  };
  W.hospital=function(w,id){
    var n=w.nations[id]; if((n.gold||0)<100) return {ok:false,msg:'需要 100 金'};
    n.gold-=100; n.hosp=(n.hosp||0)+1;
    return {ok:true,msg:'野战医院建成，每日补员'};
  };
  W.veteran=function(w,id){
    var n=w.nations[id]; n.vet=clamp((n.vet||0)+0.04,0,0.2);
    return {ok:true,msg:'老兵晋升，战力 +'+Math.round(n.vet*100)+'%'};
  };

  // ---------- 情报 ----------
  W.codebreak=function(w,id){
    var n=w.nations[id]; if((n.gold||0)<80) return {ok:false,msg:'需要 80 金'};
    n.gold-=80; n.code=45; n.intel=Math.max(n.intel||0,45);
    return {ok:true,msg:'密码破译成功，45 天内掌握敌军动向'};
  };
  W.fakeIntel=function(w,id){
    var t=W.enemiesOf(w,id)[0]; if(!t) return {ok:false,msg:'没有交战对象'};
    var n=w.nations[id]; if((n.gold||0)<60) return {ok:false,msg:'需要 60 金'};
    n.gold-=60;
    w.armies.forEach(function(a){ if(a.owner===t){ a.lon=a.lon+ (Math.random()*6-3); a.lat=a.lat+(Math.random()*4-2); } });
    return {ok:true,msg:'假情报奏效，敌军调动混乱'};
  };
  W.commDelay=function(w,id){
    var t=W.enemiesOf(w,id)[0]; if(!t) return {ok:false,msg:'没有交战对象'};
    w.nations[t].delay=20;
    return {ok:true,msg:'对 '+w.nations[t].name+' 实施通信干扰 20 天'};
  };
  W.radar=function(w,id){
    var n=w.nations[id]; n.radar=n.radar?0:1;
    return {ok:true,msg:n.radar?'雷达覆盖开启（迷雾视野扩大）':'雷达关闭'};
  };

  // ---------- 历史与剧本 ----------
  W.histTreaty=function(w,id){
    var other=Object.keys(w.nations).filter(function(k){return k!==id&&w.nations[k].alive;})[0];
    if(!other) return {ok:false,msg:'无人可签'};
    w.v3.hist=(w.v3.hist||0)+1;
    w.rel[pk(id,other)]=(w.rel[pk(id,other)]||0)+35;
    W.makePeace(w,id,other);
    return {ok:true,msg:'签订历史条约，边境安定'};
  };
  W.altBranch=function(w,id){
    w.v3.alt=(w.v3.alt||0)+1;
    w.nations[id].tech=(w.nations[id].tech||1)+0.08;
    ass(w,'历史走向被改写（分支 '+w.v3.alt+'）');
    return {ok:true,msg:'架空分支点已改写'};
  };
  W.ending=function(w,id){
    var g=W.grade(w), n=w.nations[id];
    var type = g==='S'?'霸权结局':g==='A'?'均势领袖':g==='B'?'革命余波':'苟存结局';
    w.v3.ending={type:type,grade:g};
    return {ok:true,msg:'当前结局：'+type+'（'+g+'）'};
  };
  W.eraAdvance=function(w,id){
    var order=['ancient','ww1','ww2','modern'], idx=order.indexOf(w.era);
    if(idx<0||idx>=order.length-1) return {ok:false,msg:'已是最后时代'};
    w.era=order[idx+1];
    w.nations[id].bra=(w.nations[id].bra||[0,0,0,0]).map(function(x){return Math.max(0,x-1);});
    w.v3.eraAdv=(w.v3.eraAdv||0)+1;
    ass(w,'时代跃迁：进入 '+w.era);
    return {ok:true,msg:'时代跃迁至 '+w.era};
  };
  W.nationalTrait=function(w,id){
    var n=w.nations[id]; if(!n.trait) return {ok:false,msg:'本国没有特色机制'};
    if(n.traitOn) return {ok:true,msg:'特色已在生效'};
    n.traitOn=1;
    if(n.trait==='闪击') n.equip=(n.equip||1)+0.08;
    if(n.trait==='人海') n.reserve=(n.reserve||0)+300;
    if(n.trait==='工业') n.gold=(n.gold||0)+260;
    if(n.trait==='海权') n.port=1;
    if(n.trait==='动员') n.mob=Math.min(3,(n.mob||0)+1);
    return {ok:true,msg:'国家特色「'+n.trait+'」已发动'};
  };
  W.smallNation=function(w,id){
    var n=w.nations[id];
    if(n.featCount>3) return {ok:false,msg:'领土已超过 3 块'};
    n.smallGuard=20; n.morale=clamp((n.morale||0.5)+0.15,0,1);
    return {ok:true,msg:'小国生存策略：获得 20 天防御加成'};
  };

  // ---------- AI ----------
  W.aiLeverage=function(w,a,b){
    var A=w.nations[a], B=w.nations[b];
    var pa=(A.troops+A.reserve)*(A.tech||1), pb=(B.troops+B.reserve)*(B.tech||1);
    return clamp(pa/(pa+pb+1),0,1);
  };
  W.aiMemory=function(w,id){
    var n=w.nations[id]; return n.mem||{};
  };
  W.aiSplit=function(w,id){
    var n=w.nations[id], en=W.enemiesOf(w,id);
    if(en.length<2) return {ok:false,msg:'只有一条战线'};
    n.split=1;
    return {ok:true,msg:'AI 转入分兵多线（每线 -12% 兵力）'};
  };
  W.aiPriority=function(w,id){
    var n=w.nations[id], en=W.enemiesOf(w,id);
    if(!en.length) return {ok:false,msg:'没有敌人'};
    n.priority=en.sort(function(a,b){ return (w.nations[a].featCount)-(w.nations[b].featCount); })[0];
    return {ok:true,msg:'AI 主攻方向：'+w.nations[n.priority].name};
  };
  W.trustUp=function(w,id){
    var al=W.alliesOf(w,id)[0]; if(!al) return {ok:false,msg:'需要盟友'};
    w.nations[id].trust=clamp((w.nations[id].trust||0.4)+0.15,0,1);
    w.rel[pk(id,al)]=(w.rel[pk(id,al)]||0)+10;
    return {ok:true,msg:'盟友信任度提升'};
  };

  // ---------- 包装 ----------
  var _i3=W.init; W.init=function(e,p){ var w=_i3(e,p); W.v3Init(w); return w; };
  var _t3=W.tick; W.tick=function(w){ _t3(w); if(w&&!w.over) W.v3Tick(w); };
  var _dw3=W.declareWar;
  W.declareWar=function(w,a,b){
    var p=w.v3&&w.v3.pacts&&w.v3.pacts[pk(a,b)];
    if(p==='nap'&&!w.v3.broke){ return false; }
    return _dw3(w,a,b);
  };
  var _s3=W.serialize; W.serialize=function(w){ var s=_s3(w); s.v3=W.v3Pack(w); return s; };
  var _r3=W.restore; W.restore=function(s){ var w=_r3(s); if(w) W.v3Unpack(w,s.v3); return w; };
  W.v3Pack=function(w){
    var nat={};
    Object.keys(w.nations).forEach(function(k){
      var n=w.nations[k];
      nat[k]={id:n.ideology,t:n.trait,tt:n.traitOn,tr:n.trust,v:n.vet,h:n.hosp,am:n.ammo,eq:n.equip,rd:n.readiness,vs:n.vassalOf,ex:n.exile,rep:n.rep,rt:n.ration,pr:n.port,j:n.joint,sl:n.small,sm:n.smallGuard,co:n.code,ra:n.radar,dl:n.delay};
    });
    return {v:w.v3,nat:nat,feats:w.feats.map(function(f){return [f.i,f.dmz?1:0,f.choke?1:0];})};
  };
  W.v3Unpack=function(w,p){
    if(!p) return; w.v3=p.v||w.v3;
    Object.keys(p.nat||{}).forEach(function(k){
      var n=w.nations[k],x=p.nat[k]; if(!n) return;
      n.ideology=x.id; n.trait=x.t; n.traitOn=x.tt; n.trust=x.tr; n.vet=x.v; n.hosp=x.h; n.ammo=x.am;
      n.equip=x.eq; n.readiness=x.rd; n.vassalOf=x.vs; n.exile=x.ex; n.rep=x.rep; n.ration=x.rt; n.port=x.pr; n.joint=x.j; n.small=x.sl; n.smallGuard=x.sm; n.code=x.co; n.radar=x.ra; n.delay=x.dl;
    });
    (p.feats||[]).forEach(function(a, ax){
      var f = (p.feats.length === w.feats.length) ? w.feats[ax] : null;
      if (!f) {
        var key = String(a[0]);
        f = w.feats.filter(function(x){return String(x.i)===key;})[0]
          || w.feats.filter(function(x){return String(x.f)===key;})[0];
      }
      if(f){ f.dmz=!!a[1]; f.choke=!!a[2]; }
    });
  };
  // 战力补丁：装备/老兵/多线/战备/联合/小国/咽喉
  var _vf3=W.v2Field;
  W.v2Field=function(w,n,army){
    var m=_vf3(w,n,army);
    if(n){
      m*= (n.equip||1);
      m*= (1+(n.vet||0));
      m*= (1+(n.readiness||0)*0.08);
      if(n.joint) m*=1.10;
      if(n.multi) m*=0.88;
      if(n.split) m*=0.88;
      if(n.smallGuard>0) m*=1.15;
      if(n.code) m*=1.04;
    }
    if(army&&army.tf>=0){ var f=w.feats[army.tf]; if(f&&f.choke) m*=0.82; if(f&&f.dmz) m*=0.75; }
    return clamp(m,0.35,1.9);
  };

  var YEAR=360, BRIEF=1800;
  function c(v,a,b){ return v<a?a:v>b?b:v; }
  function pair(a,b){ return a<b?a+'|'+b:b+'|'+a; }
  function note(w,t,k){ W.log(w,t,k||'info'); }

  W.v4Init=function(w){
    w.v4={front:0,storm:0,relay:null};
    w.briefs=[];
    Object.keys(w.nations).forEach(function(k){
      var n=w.nations[k];
      n.pres=n.pres==null?60:n.pres;
      n.spyNodes=n.spyNodes||0;
      n.pop0=n.pop0||n.pop;
      n.occPaid=0;
      n.taxBase=n.taxBase||0;
    });
  };

  // 1-3 播报（每 5 年）+ 历史回看 + 开局摘要
  W.v4Tick=function(w){
    var d=w.day;
    if(d>0 && d%BRIEF===0) W.pushBrief(w);
    // 4 占领成本随时间上升
    if(d%10===0){
      w.feats.forEach(function(f){
        if(f.own && w.nations[f.own] && f.gov==='annex' && w.nations[f.own].alive){
          f.occDays=(f.occDays||0)+10;
          var n=w.nations[f.own];
          if(f.occDays>30){ var cost=0.6+(f.occDays-30)*0.03; n.gold=Math.max(0,(n.gold||0)-cost); n.occPaid=(n.occPaid||0)+cost; }
        }
      });
    }
    // 5 兵员与人口
    if(d%30===0){
      Object.keys(w.nations).forEach(function(k){
        var n=w.nations[k]; if(!n.alive) return;
        if(!(n.pop>0)) n.pop=1;
        if(!(n.pop0>0)) n.pop0=n.pop;
        if(W.enemiesOf(w,k).length){ n.pop=Math.max(n.pop0*0.55, n.pop*0.994); }
        else if(n.pop<n.pop0) n.pop=Math.min(n.pop0,n.pop*1.006);
      });
    }
    // 6 天气锋面 + 洪涝
    if(d%45===0){
      w.v4.front=(w.v4.front+1)%4;
      if(w.v4.front===1){
        w.v4.storm=d;
        w.feats.forEach(function(f){ if(Math.abs(f.c&&f.c[1]||0)<35) f.sup=Math.min(f.sup==null?1:f.sup,0.75); });
        note(w,'雨季锋面北上，低纬补给受阻');
      }
    }
    // 7 间谍网点暴露
    if(d%30===0){
      Object.keys(w.nations).forEach(function(k){
        var n=w.nations[k]; if(!n.alive||!n.spyNodes) return;
        if(Math.random() < 0.05 + (n.sanc>0?0.05:0) + n.spyNodes*0.01){
          n.spyNodes--; note(w,n.name+' 的一个情报网点被捣毁','war');
        }
      });
    }
  };

  W.pushBrief=function(w){
    var items=(w.log||[]).filter(function(l){ return l.d>w.day-BRIEF; });
    items.sort(function(a,b){ return W.briefRank(b)-W.briefRank(a); });
    var top=items.slice(0,12);
    var b={d:w.day,items:top,total:items.length,kills:w.cnt.kill||0,wars:w.cnt.war||0};
    w.briefs.push(b);
    if(w.briefs.length>40) w.briefs.shift();
    w.headline={d:w.day,items:top.slice(0,6)};
    return b;
  };
  W.briefRank=function(l){
    var t=l.t||'';
    if(/亡国|灭亡|吞并/.test(t)) return 9;
    if(/宣战|开战/.test(t)) return 8;
    if(/和会|停战|和平|条约/.test(t)) return 7;
    if(/政变|罢工|独立|公投/.test(t)) return 6;
    if(/占领/.test(t)) return 4;
    return 2;
  };
  W.digest=function(w){
    var b=w.briefs&&w.briefs.length?w.briefs[w.briefs.length-1]:null;
    if(!b) return {t:'尚无播报',items:[]};
    return {t:'第 '+b.d+' 天 · 共 '+b.total+' 条，重点 '+b.items.length+' 条',items:b.items};
  };

  // 8 外交信誉
  W.pres=function(w,id){ return w.nations[id]?w.nations[id].pres:60; };
  W.presHit=function(w,id,v){ var n=w.nations[id]; if(!n) return; n.pres=c((n.pres||60)-v,0,100); };

  // 9 战损交换
  W.exchange=function(w,id){
    var rows=W.enemiesOf(w,id).filter(function(e){ return W.atWar(w,id,e); }).map(function(e){
      var s=W.wscore(w,id,e), mine=w.nations[id], his=w.nations[e];
      return {name:his.name,days:s.days,kills:s.kills,occ:s.occ,
        ratio:(mine.troops+1)/((his.troops||1)+1)};
    });
    rows.sort(function(a,b){ return b.days-a.days; });
    return rows.slice(0,5);
  };

  // 10 失败复盘
  W.review=function(w,id){
    var n=w.nations[id], out=[];
    if((n.gold||0)<60) out.push('财政见底：战前没留金库，打到后期无法补员');
    if(W.enemiesOf(w,id).length>=3) out.push('多线开战：同时被 3 国以上牵制，战线被拉薄');
    if((n.fatigue||0)>0.7) out.push('厌战过高：长期战争没停战回血，战力被打折');
    var avg=0,cnt=0; Object.keys(w.nations).forEach(function(k){ if(w.nations[k].alive){avg+=w.nations[k].tech||1;cnt++;} });
    if(cnt&&(n.tech||1)<avg/cnt-0.1) out.push('科技落后：升级慢于对手，交换比持续恶化');
    if(!out.length) out.push('领土差距：开局体量不足，扩张速度跟不上 AI');
    return out.slice(0,3);
  };

  // 11-13 地形改造
  W.buildWork=function(w,id,fid,type){
    var n=w.nations[id], f=w.feats.filter(function(x){return String(x.f)===String(fid);})[0];
    if(!f||f.own!==id) return {ok:false,msg:'不是你的领土'};
    var cost={rail:80,canal:140,fort:100}[type];
    if((n.gold||0)<cost) return {ok:false,msg:'需要 '+cost+' 金'};
    if(f[type]) return {ok:false,msg:'该工程已建成'};
    n.gold-=cost; f[type]=1;
    if(type==='rail') f.sup=Math.min(1,(f.sup||1)+0.15);
    return {ok:true,msg:({rail:'铁路',canal:'运河',fort:'要塞'})[type]+'建成'};
  };

  // 14 间谍网
  W.spyNode=function(w,id){
    var n=w.nations[id];
    if(n.spyNodes>=5) return {ok:false,msg:'网点已满 5 个'};
    if((n.gold||0)<90) return {ok:false,msg:'需要 90 金'};
    n.gold-=90; n.spyNodes++; n.intel=Math.max(n.intel||0,20);
    return {ok:true,msg:'情报网点 +1（当前 '+n.spyNodes+'）'};
  };

  // 15 制裁下黑市加成
  var _bm=W.blackMarket;
  W.blackMarket=function(w,id){
    var r=_bm(w,id), n=w.nations[id];
    if(r&&r.ok&&(n.sanc||0)>0){ n.gold+=80; r.msg+='（第三国渠道 +80）'; }
    return r;
  };

  // 16 事件后果预告
  W.evtPreview=function(evt,opt,w){
    var a=opt&&opt.a||{}, out=[];
    function cn(id){
      var n=w&&w.nations&&w.nations[id];
      if(!n) return id ? ('未知国家（'+id+'）') : '';
      var en=window.getLang&&window.getLang()==='en';
      return en ? ((window.I18N&&window.I18N[n.name])||n.name) : n.name;
    }
    Object.keys(a).forEach(function(k){
      var v=a[k];
      if(k==='war') out.push('对'+cn(v&&v[1]||v)+'开战');
      else if(k==='rel') out.push('关系'+cn(v&&v[1]||v)+' '+(v[2]>0?'+':'')+v[2]);
      else if(k==='gold') out.push('金库 '+(v>0?'+':'')+v);
      else if(k==='troops') out.push('兵力 '+(v>0?'+':'')+v);
      else if(k==='tech') out.push('科技 +'+v);
      else out.push(k);
    });
    return out.join(' · ')||'局势变动';
  };

  // 17 AI 性格照会
  W.warNote=function(w,a,b){
    var A=w.nations[a]||{}, B=w.nations[b]||{};
    var tone={aggr:'我方耐心已尽，最后通牒即日生效。',dove:'我们不愿兵戎相见，但边境必须给出交代。',balanced:'局势已无法回避，只有一战。',cautious:'请立即撤军，否则后果自负。'};
    return '《'+A.name+' → '+B.name+'》'+(tone[A.pers]||tone.balanced);
  };

  // 18 接力码
  W.relay=function(w,id){
    var n=w.nations[id];
    return [w.era, w.v2.seed, w.day, id, Math.round(n.featCount||0)].join('|');
  };
  W.relayApply=function(w,code){
    var p=String(code||'').split('|');
    if(p.length<4) return {ok:false,msg:'接力码格式不对'};
    w.v2.seed=+p[1]||w.v2.seed; w.era=p[0]||w.era;
    return {ok:true,msg:'已载入接力参数，需用「重开」生效'};
  };

  // 19 军团改名
  W.renameArmy=function(w,idx,name){
    var a=w.armies.filter(function(x){return x.owner===w.player;})[idx];
    if(!a) return {ok:false,msg:'没有这支部队'};
    a.name=String(name||'').slice(0,12)||a.name;
    return {ok:true,msg:'已改名：'+a.name};
  };

  // 20 国家百科
  W.codex=function(w,id){
    var n=w.nations[id]; if(!n) return null;
    return {name:n.name,trait:n.trait||'无',ideo:n.ideology||'—',pop:Math.round(n.pop||0),
      gold:Math.round(n.gold||0),tech:(n.tech||1).toFixed(2),pres:n.pres||60,
      text:(n.name+' · '+(n.trait||'常规国家')+'。人口 '+Math.round(n.pop||0)+'，'+
        ({red:'赤色阵营',fascist:'法西斯阵营',dem:'民主阵营',monarchy:'君主制',imperial:'帝国'}[n.ideology]||'中立')+
        '。当前信誉 '+(n.pres||60)+'，科技 '+(n.tech||1).toFixed(2)+'。')};
  };

  // 工程收益
  W.v4Eco=function(w){
    Object.keys(w.nations).forEach(function(k){
      var n=w.nations[k]; if(!n.alive) return;
      var rail=0,canal=0;
      w.feats.forEach(function(f){ if(f.own===k){ if(f.rail) rail++; if(f.canal) canal++; } });
      if(rail) n.gold=(n.gold||0)+rail*0.6;
      if(canal) n.gold=(n.gold||0)+canal*1.6;
    });
  };

  // 序列化
  var s4=W.serialize; W.serialize=function(w){ var o=s4(w); o.v4=W.v4Pack(w); return o; };
  var r4=W.restore; W.restore=function(o){ var w=r4(o); if(w) W.v4Unpack(w,o.v4); return w; };
  W.v4Pack=function(w){
    var nat={};
    Object.keys(w.nations).forEach(function(k){ var n=w.nations[k]; nat[k]={p:n.pres,sn:n.spyNodes,cd:n.occPaid}; });
    return {b:w.briefs, f:w.feats.map(function(f){return [f.f,f.rail?1:0,f.canal?1:0,f.fort?1:0,f.occDays||0];}), n:nat, fr:w.v4?w.v4.front:0};
  };
  W.v4Unpack=function(w,p){
    if(!p) return; w.briefs=p.b||[]; if(w.v4) w.v4.front=p.fr||0;
    (p.f||[]).forEach(function(a){ var f=w.feats.filter(function(x){return String(x.f)===String(a[0]);})[0]; if(f){ f.rail=!!a[1]; f.canal=!!a[2]; f.fort=!!a[3]; f.occDays=a[4]||0; } });
    Object.keys(p.n||{}).forEach(function(k){ var n=w.nations[k],x=p.n[k]; if(n){ n.pres=x.p; n.spyNodes=x.sn; n.occPaid=x.cd; } });
  };

  // 包装
  var i4=W.init; W.init=function(e,p){ var w=i4(e,p); W.v4Init(w); return w; };
  var t4=W.tick; W.tick=function(w){ t4(w); if(w&&!w.over){ W.v4Tick(w); W.v4Eco(w); } };
  var dw4=W.declareWar;
  W.declareWar=function(w,a,b){
    var had=w.v3&&w.v3.pacts&&w.v3.pacts[pair(a,b)];
    var r=dw4(w,a,b);
    if(r){
      if(had){ W.presHit(w,a,15); note(w,w.nations[a].name+' 撕毁条约，信誉下降','war'); }
      note(w,W.warNote(w,a,b),'war');
    }
    return r;
  };
  var pp4=W.peaceProb;
  W.peaceProb=function(w,a,b,gold,land){
    var p=pp4(w,a,b,gold,land);
    return c(p*(0.6+((w.nations[a]&&w.nations[a].pres)||60)/100*0.55),0,1);
  };
  var vf4=W.v2Field;
  W.v2Field=function(w,n,army){
    var m=vf4(w,n,army);
    if(army&&army.tf>=0){ var f=w.feats[army.tf]; if(f&&f.fort) m*=0.86; if(f&&f.rail) m*=1.06; }
    return c(m,0.35,2.0);
  };

/* ================= v5.0.71 扩展层 V（剩余 19 项） ================= */
(function(){
  function c(v,a,b){ return v<a?a:v>b?b:v; }
  function pr(a,b){ return a<b?a+'|'+b:b+'|'+a; }

  W.v5Init=function(w){
    w.v5={air:{},ghost:{},treaties:[],acad:{defend:0,capture:0,nego:0},iron:0,chal:0,daily:0,music:0,crash:[]};
    Object.keys(w.nations).forEach(function(k){ var n=w.nations[k]; n.airF=1; n.airTech=1; });
  };

  // 1 海战登陆
  W.invade=function(w,a,b){
    var n=w.nations[a];
    if(!W.atWar(w,a,b)) return {ok:false,msg:'必须先宣战'};
    if((n.gold||0)<220) return {ok:false,msg:'登陆需要 220 金'};
    var t=w.feats.filter(function(f){return f.own===b;});
    if(!t.length) return {ok:false,msg:'目标无领土'};
    t.sort(function(x,y){ return Math.abs(x.c&&x.c[1]||0)-Math.abs(y.c&&y.c[1]||0); });
    var f=t[0]; n.gold-=220;
    var a1=W.spawnArmy(w,n,Math.round((n.troops||200)*0.25));
    if(a1){ a1.lon=f.c[0]; a1.lat=f.c[1]; }
    f.sup=Math.max(0.4,(f.sup||1)-0.2);
    W.log(w,n.name+' 在 '+f.z+' 实施两栖登陆','war');
    return {ok:true,msg:'登陆部队已上岸：'+f.z};
  };
  // 制空权
  W.airContest=function(w,a,b){
    var k=pr(a,b), v=w.v5.air[k]||(w.v5.air[k]={a:0,b:0});
    var A=w.nations[a], B=w.nations[b]; if(!A||!B) return;
    v.a+=(A.airF||1)*0.6+(A.tech||1); v.b+=(B.airF||1)*0.6+(B.tech||1);
    if(v.a>v.b+20){ A.airSup=1; B.airSup=0; } else if(v.b>v.a+20){ B.airSup=1; A.airSup=0; }
  };
  W.airSup=function(w,a,b){ var A=w.nations[a]; return A&&A.airSup?1:0; };
  // 幽灵兵力（最后侦察位置）
  W.ghostTick=function(w){
    if(w.day%10!==0) return;
    Object.keys(w.nations).forEach(function(k){
      var list=[];
      w.armies.forEach(function(ar){
        if(ar.owner===k) return;
        if(W.atWar(w,k,ar.owner)) list.push({o:ar.owner,lon:Math.round(ar.lon),lat:Math.round(ar.lat),t:w.day});
      });
      w.v5.ghost[k]=list.slice(-12);
    });
  };
  // 条约文本
  W.treatyText=function(w,a,b,opt){
    var A=w.nations[a], B=w.nations[b], d=w.day;
    var lines=['《'+A.name+'—'+B.name+' 和约》 第 '+d+' 天'];
    if(opt.gold) lines.push('一、'+B.name+' 向 '+A.name+' 支付赔款 '+opt.gold+' 金。');
    if(opt.land) lines.push('二、'+B.name+' 割让 '+opt.land+' 予 '+A.name+'。');
    if(opt.dmz) lines.push('三、双方在边境设立非军事区。');
    if(opt.army) lines.push('四、'+B.name+' 陆军不得超过 '+opt.army+'。');
    lines.push('五、本约自签署日起生效，有效期 10 年。');
    var t={d:d,a:a,b:b,text:lines.join('\n')};
    w.v5.treaties.unshift(t); if(w.v5.treaties.length>20) w.v5.treaties.pop();
    return t;
  };
  // 通知中心
  W.notifs=function(w,id){
    var out=[];
    if(w.pendingEvt) out.push({k:'evt',t:'历史事件待决（第 '+w.pendingEvt.idx+' 条）'});
    (w.v3&&w.v3.ults||[]).forEach(function(u){ if(u.b===id) out.push({k:'ult',t:'最后通牒倒计时 '+(u.d-w.day)+' 天'}); });
    var al=id?W.alliesOf(w,id):[]; if(al.length) out.push({k:'ally',t:'盟友 '+w.nations[al[0]].name+' 可请求支援'});
    if(w.v3&&w.v3.strike>0) out.push({k:'strike',t:'罢工剩余 '+w.v3.strike+' 天'});
    var me=id&&w.nations?w.nations[id]:null;
    if(me&&(me.sanc||0)>0) out.push({k:'sanc',t:'被制裁剩余 '+me.sanc+' 天'});
    return out;
  };
  // 热座换人
  W.hotseat=function(w){
    var ids=Object.keys(w.nations).filter(function(k){return w.nations[k].alive&&w.nations[k].featCount>3;});
    var idx=ids.indexOf(w.player);
    w.player=ids[(idx+1)%ids.length];
    return {ok:true,msg:'切换为 '+w.nations[w.player].name};
  };
  // 剧本预设
  W.scenario=function(w,name){
    var n=w.player?w.nations[w.player]:null;
    if(!n) return {ok:false,msg:'观战模式没有可用的国家'};
    if(name==='历史'){ w.diff=1; n.gold=(n.gold||0)+80; }
    else if(name==='架空'){ w.diff=2; n.tech=(n.tech||1)+0.2; Object.keys(w.nations).forEach(function(k){ w.nations[k].aggr=c((w.nations[k].aggr||0.3)+0.1,0,1); }); }
    else if(name==='末世'){ n.gold=(n.gold||0)+400; n.pop=(n.pop||0)*0.7; Object.keys(w.nations).forEach(function(k){ w.nations[k].morale=0.35; }); }
    return {ok:true,msg:'剧本「'+name+'」已生效'};
  };
  // 铁人 / 挑战 / 每日种子
  W.iron=function(w,on){ w.v5.iron=on?1:0; return {ok:true,msg:on?'铁人模式：禁止读档':'铁人关闭'}; };
  W.challenge=function(w,goal){
    w.v5.chal=goal; return {ok:true,msg:'挑战目标：'+({land:'领土翻倍',conquer:'灭掉 3 国',peace:'不战统一'})[goal]};
  };
  W.dailySeed=function(w){
    var d=new Date(), s=(d.getFullYear()*372+d.getMonth()*31+d.getDate())>>>0;
    W.setSeed(w,s); w.v5.daily=s;
    return {ok:true,msg:'今日种子 '+s};
  };
  // 战术学院
  W.acadCheck=function(w,id){
    var a=w.v5.acad||(w.v5.acad={});
    var n=id&&w.nations?w.nations[id]:null;
    if(!n||!n.alive) return false;
    if(n.featCount>=(n.homeCount||1)+1) a.capture=1;
    if((w.cnt.peace||0)>0) a.nego=1;
    if(W.enemiesOf(w,id).length && (n.troops||0)>0 && (n.fatigue||0)<0.6) a.defend=1;
  };
  // 内阁部长事件
  W.cabinetEvent=function(w,id){
    if(w.day%120!==0) return null;
    var posts=['dip','mil','fin'], names={dip:'外交部长',mil:'国防部长',fin:'财政部长'};
    var p=posts[Math.floor(Math.random()*3)];
    var n=id&&w.nations?w.nations[id]:null;
    if(!n||!n.alive) return null;
    var lvl=n.cab?n.cab[p]:0;
    if(Math.random()<0.5){ if(n.cab) n.cab[p]=Math.max(0,lvl-1); n.gold=(n.gold||0)-60; W.log(w,names[p]+' 爆出丑闻，威望与金库受损','info'); }
    else { if(n.cab) n.cab[p]=Math.min(3,lvl+1); W.log(w,names[p]+' 整顿得力，部门升级','info'); }
    return true;
  };
  // 贸易流向
  W.tradeFlows=function(w,id){
    var n=w.nations[id], rows=[];
    w.feats.forEach(function(f){ if(f.own===id && f.res){ rows.push({z:f.z,res:f.res}); } });
    return rows.slice(0,8);
  };
  // 配乐（WebAudio 简单环境音）
  // 崩溃日志
  W.crashPush=function(w,msg){ if(w&&w.v5){ w.v5.crash.push({d:w.day,m:String(msg).slice(0,200)}); if(w.v5.crash.length>20) w.v5.crash.shift(); } };
  // 财政预测
  W.forecast=function(w,id){
    var n=w.nations[id];
    var daily=((n.pop||100)*0.03+(n.featCount||5)*1.0-(n.troops||0)*0.004);
    return {gold:Math.round(n.gold||0),d30:Math.round((n.gold||0)+daily*30),risk:(n.gold||0)<100};
  };
  // 批量
  W.recruitAll=function(w,id){
    var total=0;
    for(var i=0;i<12;i++){ var before=(w.nations[id].reserve||0); W.recruit(w,id); if((w.nations[id].reserve||0)<before) total++; }
    return {ok:true,msg:'一键补兵 '+total+' 次'};
  };
  W.upTechOnce=function(w,id){
    var n=w.nations[id], cost=W.techCost(n);
    if((n.gold||0)<cost) return {ok:false,msg:'金库不足'};
    return W.upgradeTech(w,id);
  };
  // 地图手势（双击缩放）
  W.zoomToggle=function(){ return {ok:true,msg:'缩放手势已切换'}; };

  var i5=W.init; W.init=function(e,p){ var w=i5(e,p); W.v5Init(w); return w; };
  var t5=W.tick; W.tick=function(w){
    t5(w);
    if(w&&!w.over){
      if(w.player && w.nations[w.player]){
        W.enemiesOf(w,w.player).forEach(function(e){ W.airContest(w,w.player,e); });
        W.acadCheck(w,w.player); W.cabinetEvent(w,w.player);
      }
      W.ghostTick(w);
    }
  };
  var vf5=W.v2Field;
  W.v2Field=function(w,n,army){
    var m=vf5(w,n,army);
    if(n&&n.airSup) m*=1.08;
    return c(m,0.35,2.0);
  };
  var s5=W.serialize; W.serialize=function(w){ var o=s5(w); o.v5=W.v5Pack(w); return o; };
  var r5=W.restore; W.restore=function(o){ var w=r5(o); if(w) W.v5Unpack(w,o.v5); return w; };
  W.v5Pack=function(w){ return {a:w.v5.air,g:w.v5.ghost,t:w.v5.treaties,ac:w.v5.acad,ir:w.v5.iron,ch:w.v5.chal,dy:w.v5.daily}; };
  W.v5Unpack=function(w,p){ if(!p||!w.v5) return; w.v5.air=p.a||{}; w.v5.ghost=p.g||{}; w.v5.treaties=p.t||[]; w.v5.acad=p.ac||{}; w.v5.iron=p.ir||0; w.v5.chal=p.ch||0; w.v5.daily=p.dy||0; };
})();

/* ================= v5.0.74 战争纵深 E7（100 项） ================= */
(function(){
  if(!W) return;
  function c7(v,a,b){ return v<a?a:v>b?b:v; }
  function pk7(a,b){ return a<b?a+'|'+b:b+'|'+a; }
  function r7(w,k){ w.e7.seed=(w.e7.seed*1103515245+12345)>>>0; return (w.e7.seed>>>8)/16777216 + (k||0); }
  function nn(w,id){ return w.nations[id]; }
  function me(w){ return w.nations[w.player]; }
  /* ---------- 初始化 ---------- */
  W.e7Init=function(w){
    w.e7={seed:20261204,tab:'mil',unit:{},tpl:[],fac:{},conv:{},port:{},trade:[],bond:0,infl:0,lab:0,tech:{a:0,n:0,air:0,ind:0},
      theft:0,license:0,maint:0,gauge:0,tax:0,polic:{},parti:{},legit:{},plunder:0,ethnic:'自治',recon:0,
      council:0,oppo:0,media:0,relig:0,edu:0,corr:0,govr:{},emerg:0,ai:{},customEvt:[],divergence:0,refugee:0,
      ach:{},lang:(typeof localStorage!=='undefined'&&localStorage.getItem('ww_lang')==='en')?'en':'zh',colorblind:0,fontScale:1,sound:(typeof localStorage!=='undefined'&&localStorage.getItem('ww_sfx')==='0')?0:1,haptic:1,minimap:1,arrows:1,nato:0,quickSave:0,cloud:0,
      stats:{kill:0,loss:0,prod:0},tutorial:0,diff:1,reports:[],bonds:0,oilRes:0,foodRes:0,labor:0};
    Object.keys(w.nations).forEach(function(k){
      var n=w.nations[k];
      n.un5=[Math.round((n.un?n.un[0]:0.64)*1000),Math.round((n.un?n.un[1]:0.26)*100),Math.round((n.un?n.un[2]:0.1)*60),40];
      n.ammo=120; n.fuel=100; n.expAvg=0; n.prod=(n.featCount||4)*6; n.power=1;
      n.radar=0; n.sub=0; n.mine=0; n.aa=0; n.nightVision=0; n.bridge=0; n.lab=0;
      n.infl=0; n.debt=0; n.rent=0; n.captured=0; n.portCap=Math.max(1,Math.round((n.featCount||4)/4));
      n.resist=0; n.puppet=0; n.corrupt=0; n.eduLvl=0; n.prop=0;
    });
  };

  /* ---------- 1-20 战斗与兵种 ---------- */
  W.e7Units=function(w,id){ var n=nn(w,id); return {inf:n.un5[0],at:n.un5[1],aa:n.un5[2],eng:n.un5[3]}; };
  W.e7SetUnits=function(w,id,o){
    var n=nn(w,id), s=o.inf+o.at+o.aa+o.eng;
    if(s!==1000) return {ok:false,msg:'编成合计必须 1000'};
    if(o.eng<20) return {ok:false,msg:'工兵至少 20'};
    n.un5=[o.inf,o.at,o.aa,o.eng];
    var t=o.inf+o.at+o.aa+o.eng;
    n.un=[o.inf/t,o.at/t,o.aa/t];
    return {ok:true,msg:'编成已更新'};
  };
  W.e7SaveTpl=function(w,id,name){ var n=nn(w,id); w.e7.tpl.push({name:name||('模板'+w.e7.tpl.length),un:n.un5.slice()}); if(w.e7.tpl.length>8) w.e7.tpl.shift(); return {ok:true,msg:'模板已保存'}; };
  W.e7LoadTpl=function(w,id,i){ var t=w.e7.tpl[i]; if(!t) return {ok:false,msg:'无模板'}; nn(w,id).un5=t.un.slice(); return {ok:true,msg:'已套用 '+t.name}; };
  W.e7Exp=function(w,id){ var a=w.armies.filter(function(x){return x.owner===id;}); if(!a.length) return 0; var s=0; a.forEach(function(x){ s+=(x.exp||0); }); return s/a.length; };
  W.e7Prep=function(w,id){
    var n=nn(w,id); if((n.ammo||0)<15) return {ok:false,msg:'弹药不足 15'};
    if((n.gold||0)<90) return {ok:false,msg:'需要 90 金'};
    n.ammo-=15; n.gold-=90;
    w.armies.forEach(function(a){ if(a.owner===id && a.tf>=0) a.prep=3; });
    W.log(w,n.name+' 进行炮火准备','war');
    return {ok:true,msg:'炮火准备 3 天'};
  };
  W.e7AirRaid=function(w,a,b){
    var A=nn(w,a); if((A.fuel||0)<25) return {ok:false,msg:'燃油不足'};
    if(!W.atWar(w,a,b)) return {ok:false,msg:'未交战'};
    A.fuel-=25;
    var B=nn(w,b);
    var dmg=Math.round(40*(1+(A.tech||1)*0.3)*(A.airSup?1.3:1));
    B.prod=Math.max(0,(B.prod||0)-dmg);
    W.log(w,A.name+' 空袭 '+B.name+' 工业，产能 -'+dmg,'war');
    return {ok:true,msg:'产能 -'+dmg};
  };
  W.e7Night=function(w,id){ var n=nn(w,id); if((n.gold||0)<120) return {ok:false,msg:'需要 120 金'}; n.gold-=120; n.nightVision=1; return {ok:true,msg:'夜战装备已列装'}; };
  W.e7Bridge=function(w,id){ var n=nn(w,id); if((n.gold||0)<100) return {ok:false,msg:'需要 100 金'}; n.gold-=100; w.armies.forEach(function(a){ if(a.owner===id) a.bridge=2; }); return {ok:true,msg:'工兵架桥完成'}; };
  W.e7Rotate=function(w,id){
    var n=nn(w,id), list=w.armies.filter(function(a){return a.owner===id;}).sort(function(x,y){return (y.fatigue||0)-(x.fatigue||0);});
    if(!list.length) return {ok:false,msg:'无军团'};
    list[0].fatigue=Math.max(0,(list[0].fatigue||0)-0.35); n.reserve=Math.max(0,n.reserve-40);
    return {ok:true,msg:'轮换休整完成'};
  };
  W.e7Hospital=function(w,id){ var n=nn(w,id); if((n.gold||0)<150) return {ok:false,msg:'需要 150 金'}; n.gold-=150; n.hosp=(n.hosp||0)+1; return {ok:true,msg:'野战医院 +1'}; };
  W.e7Zones=function(w,id){
    var n=nn(w,id), out={encircle:0,pursuit:0,urban:0};
    w.armies.forEach(function(a){
      if(a.owner!==id) return;
      var f=a.tf>=0?w.feats[a.tf]:null;
      if(f && f.own!==id) out.urban++;
      var near=w.armies.filter(function(b){ return b.owner!==id && W.atWar(w,id,b.owner) && Math.abs(b.lon-a.lon)<2 && Math.abs(b.lat-a.lat)<2; });
      if(near.length>=3) out.encircle++;
      if(a.retreat) out.pursuit++;
    });
    return out;
  };

  /* ---------- 21-40 经济与后勤 ---------- */
  W.e7Factory=function(w,id){ var n=nn(w,id), cost=200+((n.fac||0)*60); if((n.gold||0)<cost) return {ok:false,msg:'需要 '+cost+' 金'}; n.gold-=cost; n.fac=(n.fac||0)+1; n.prod=(n.prod||0)+6; return {ok:true,msg:'工厂 +1，产能 6'}; };
  W.e7Convoy=function(w,id){ var n=nn(w,id); if((n.gold||0)<80) return {ok:false,msg:'需要 80 金'}; n.gold-=80; n.convoyN=(n.convoyN||0)+1; n.supBonus=(n.supBonus||0)+0.03; return {ok:true,msg:'运输队 +1'}; };
  W.e7Port=function(w,id){ var n=nn(w,id); if((n.gold||0)<240) return {ok:false,msg:'需要 240 金'}; n.gold-=240; n.portCap=(n.portCap||1)+1; return {ok:true,msg:'港口吞吐 +1'}; };
  W.e7Trade=function(w,a,b){
    if(!nn(w,a)||!nn(w,b)) return {ok:false,msg:'无此国'};
    var t={a:a,b:b,d:w.day}; w.e7.trade.push(t); if(w.e7.trade.length>12) w.e7.trade.shift();
    nn(w,a).gold+=60; nn(w,b).gold+=60;
    W.log(w,nn(w,a).name+' 与 '+nn(w,b).name+' 签订贸易协定','peace');
    return {ok:true,msg:'贸易协定签订，双方 +60 金'};
  };
  W.e7Bond=function(w,id){ var n=nn(w,id); n.gold+=300; n.debt=(n.debt||0)+330; w.e7.bonds++; return {ok:true,msg:'发行战争债券 +300 金（负债 330）'}; };
  W.e7Lend=function(w,a,b){ var A=nn(w,a),B=nn(w,b); if((A.gold||0)<200) return {ok:false,msg:'需要 200 金'}; A.gold-=200; B.gold+=200; B.reserve+=300; return {ok:true,msg:'已向 '+B.name+' 提供租借援助'}; };
  W.e7Capture=function(w,id){ var n=nn(w,id); var g=Math.round((n.captured||0)*12); n.gold+=g; n.captured=0; return {ok:true,msg:'缴获装备变现 +'+g+' 金'}; };
  W.e7Oil=function(w,id){ var n=nn(w,id); if((n.gold||0)<100) return {ok:false,msg:'需要 100 金'}; n.gold-=100; w.e7.oilRes+=40; n.fuel=Math.min(200,(n.fuel||0)+40); return {ok:true,msg:'石油储备 +40'}; };
  W.e7Ration=function(w,id){ var n=nn(w,id); w.e7.foodRes+=1; n.morale=Math.max(0.2,(n.morale||0.5)-0.02); n.reserve+=120; return {ok:true,msg:'配给制：兵源 +120，士气 -2%'}; };
  W.e7Labor=function(w,id){ var n=nn(w,id); w.e7.labor+=1; n.prod=(n.prod||0)+3; n.morale=Math.max(0.2,(n.morale||0.5)-0.03); return {ok:true,msg:'劳动力征召：产能 +3，士气 -3%'}; };
  W.e7Relocate=function(w,id){ var n=nn(w,id); if((n.gold||0)<180) return {ok:false,msg:'需要 180 金'}; n.gold-=180; n.prod=(n.prod||0)+8; n.morale=Math.max(0.2,(n.morale||0)-0.01); return {ok:true,msg:'工厂后撤完成，产能 +8'}; };
  W.e7Power=function(w,id){ var n=nn(w,id); var gap=Math.max(0,(n.fac||0)*2-(n.featCount||4)); return {gap:gap,pen:gap>0?0.9:1}; };
  W.e7Tech=function(w,id,branch){
    var n=nn(w,id), lv=w.e7.tech[branch]||0;
    var cost=160+lv*120; if((n.gold||0)<cost) return {ok:false,msg:'需要 '+cost+' 金'};
    n.gold-=cost; w.e7.tech[branch]=lv+1;
    if(branch==='a') n.un5[0]+=10;
    if(branch==='n') n.sub=(n.sub||0)+1;
    if(branch==='air') n.aa=(n.aa||0)+1; n.radar=(n.radar||0)+1;
    if(branch==='ind') n.prod=(n.prod||0)+4;
    n.tech=(n.tech||1)+0.06;
    return {ok:true,msg:'科技 '+({a:'陆军',n:'海军',air:'空军',ind:'工业'})[branch]+' 升至 '+(lv+1)};
  };
  W.e7Lab=function(w,id){ var n=nn(w,id); if((n.gold||0)<260) return {ok:false,msg:'需要 260 金'}; n.gold-=260; w.e7.lab++; n.lab=(n.lab||0)+1; return {ok:true,msg:'实验室 +1'}; };
  W.e7Steal=function(w,a,b){
    var A=nn(w,a), B=nn(w,b);
    if((A.gold||0)<140) return {ok:false,msg:'需要 140 金'};
    A.gold-=140;
    if(r7(w,a.length)<0.45+A.intel*0.02){ A.tech=Math.min(3,(A.tech||1)+0.08); w.e7.theft++; W.log(w,A.name+' 窃取 '+B.name+' 技术','spy'); return {ok:true,msg:'技术窃取成功，科技 +0.08'}; }
    B.trust=Math.max(0,(B.trust||0)-0.1);
    return {ok:false,msg:'行动败露，对方警觉'};
  };
  W.e7License=function(w,id){ var n=nn(w,id); if((n.gold||0)<220) return {ok:false,msg:'需要 220 金'}; n.gold-=220; w.e7.license++; n.prod=(n.prod||0)+5; return {ok:true,msg:'生产许可 +1，产能 +5'}; };
  W.e7Maint=function(w,id){ var n=nn(w,id); if((n.gold||0)<120) return {ok:false,msg:'需要 120 金'}; n.gold-=120; w.armies.forEach(function(a){ if(a.owner===id) a.max=Math.round(a.max*1.05); }); return {ok:true,msg:'全军维修，编制上限 +5%'}; };
  W.e7Gauge=function(w,id){ var n=nn(w,id); if((n.gold||0)<160) return {ok:false,msg:'需要 160 金'}; n.gold-=160; w.e7.gauge++; n.supBonus=(n.supBonus||0)+0.04; return {ok:true,msg:'轨距改造完成，补给 +4%'}; };
  W.e7Tax=function(w,id,v){ var n=nn(w,id); w.e7.tax=v; n.morale=c7((n.morale||0.5)-(v-20)*0.002,0.15,1); return {ok:true,msg:'战争税 '+v+'%'}; };
  W.e7Econ=function(w,id){
    var n=nn(w,id);
    return {gold:Math.round(n.gold||0),prod:Math.round(n.prod||0),debt:Math.round(n.debt||0),infl:+(n.infl||0).toFixed(2),oil:Math.round(n.fuel||0),ammo:Math.round(n.ammo||0)};
  };

  /* ---------- 41-58 外交与情报 ---------- */
  W.e7Embassy=function(w,a,b){ var A=nn(w,a); if((A.gold||0)<60) return {ok:false,msg:'需要 60 金'}; A.gold-=60; w.rel[pk7(a,b)]=(w.rel[pk7(a,b)]||10)+18; return {ok:true,msg:'大使馆设立，关系 +18'}; };
  W.e7Sever=function(w,a,b){ w.rel[pk7(a,b)]=-40; return {ok:true,msg:'已断交'}; };
  W.e7Guarantee=function(w,a,b){ var A=nn(w,a); A.gold-=40; w.e7.guar=w.e7.guar||{}; w.e7.guar[pk7(a,b)]=1; return {ok:true,msg:'已保障 '+nn(w,b).name+' 中立'}; };
  W.e7Exile=function(w,a,b){ var B=nn(w,b); if(!B.alive) return {ok:false,msg:'该国已亡'}; w.e7.exile=w.e7.exile||{}; w.e7.exile[b]=a; B.exileOf=a; return {ok:true,msg:'已扶植流亡政府'}; };
  W.e7Proxy=function(w,a,b){ var A=nn(w,a); if((A.gold||0)<150) return {ok:false,msg:'需要 150 金'}; A.gold-=150; var t=w.adj[b]||[]; t.forEach(function(x){ if(x!==a&&w.nations[x]&&w.nations[x].alive&&!W.atWar(w,x,b)&&r7(w,3)<0.4){ W.setWar(w,x,b); } }); return {ok:true,msg:'代理人战争已点燃'}; };
  W.e7Volunteer=function(w,a,b){ var A=nn(w,a); if((A.reserve||0)<300) return {ok:false,msg:'兵源不足 300'}; A.reserve-=300; nn(w,b).reserve+=300; w.rel[pk7(a,b)]=(w.rel[pk7(a,b)]||10)+10; return {ok:true,msg:'志愿军已派出'}; };
  W.e7Truce=function(w,a,b){ if(!W.atWar(w,a,b)) return {ok:false,msg:'未交战'}; w.wars[pk7(a,b)]=false; w.wars[a+'|'+b]=false; w.wars[b+'|'+a]=false; w.rel[pk7(a,b)]=5; return {ok:true,msg:'已停战'}; };
  W.e7Repar=function(w,a,b,sum){ nn(w,b).debt=(nn(w,b).debt||0)+sum; nn(w,a).gold+=sum*0.5; return {ok:true,msg:'赔偿分期已设置'}; };
  W.e7Trial=function(w,id){ var n=nn(w,id); n.morale=c7((n.morale||0.5)+0.05,0,1); n.trust=(n.trust||0)+0.1; return {ok:true,msg:'战犯审判完成，威望 +5%'}; };
  W.e7AllianceVote=function(w,id){ var al=W.alliesOf(w,id); if(!al.length) return {ok:false,msg:'无盟友'}; var pass=r7(w,1)<0.6+al.length*0.1; return {ok:pass,msg:pass?'联盟投票通过':'联盟投票否决'}; };
  W.e7Betray=function(w,id,target){ w.allies[pk7(id,target)]=false; w.rel[pk7(id,target)]=-50; nn(w,id).trust=(nn(w,id).trust||0)-0.2; return {ok:true,msg:'已背弃盟友'}; };
  W.e7Intel=function(w,id,layer){ var n=nn(w,id); if((n.gold||0)<70) return {ok:false,msg:'需要 70 金'}; n.gold-=70; n.intel=(n.intel||0)+({hum:1,sig:2,sat:3})[layer||'hum']; return {ok:true,msg:'情报网升级'}; };
  W.e7Double=function(w,id){ var n=nn(w,id); n.gold-=90; w.e7.double=1; return {ok:true,msg:'双面间谍已安插'}; };
  W.e7Codebreak=function(w,id){ var n=nn(w,id); n.gold-=130; n.codebreak=(n.codebreak||0)+1; return {ok:true,msg:'密码破译进展 +1'}; };
  W.e7Infilt=function(w,a,b){ var A=nn(w,a); A.gold-=160; if(r7(w,2)<0.35){ nn(w,b).morale=c7((nn(w,b).morale||0.5)-0.12,0,1); return {ok:true,msg:'渗透成功，对方士气 -12%'}; } return {ok:false,msg:'渗透失败'}; };
  W.e7Provoke=function(w,a,b){ w.rel[pk7(a,b)]=(w.rel[pk7(a,b)]||10)-25; var na=w.nations[a]; if(na) na.justify=Math.min(12,(na.justify||0)+1); return {ok:true,msg:'边境挑衅，开战借口 +1'}; };
  W.e7Propaganda=function(w,id){ var n=nn(w,id); n.gold-=80; n.prop=(n.prop||0)+1; n.morale=c7((n.morale||0.5)+0.04,0,1); return {ok:true,msg:'宣传战：士气 +4%'}; };
  W.e7Refugee=function(w,id){ var n=nn(w,id); w.e7.refugee+=1; n.pop*=1.01; n.morale=c7((n.morale||0.5)-0.01,0,1); return {ok:true,msg:'接收难民，人口 +1%'}; };

  /* ---------- 59-72 内政与占领 ---------- */
  W.e7Police=function(w,id){ var n=nn(w,id); n.gold-=100; n.resist=c7((n.resist||0)-0.1,0,1); return {ok:true,msg:'治安力量加强，抵抗 -10%'}; };
  W.e7Partisan=function(w,id){ return {rate:+(w.e7.parti[id]||0).toFixed(2)}; };
  W.e7Plunder=function(w,id){ var n=nn(w,id); n.gold+=150; n.resist=c7((n.resist||0)+0.12,0,1); return {ok:true,msg:'掠夺资源 +150 金，抵抗 +12%'}; };
  W.e7Ethnic=function(w,id,v){ w.e7.ethnic=v; var n=nn(w,id); n.resist=c7((n.resist||0)+(v==='同化'?0.05:-0.05),0,1); return {ok:true,msg:'民族政策：'+v}; };
  W.e7Rebuild=function(w,id){ var n=nn(w,id); n.gold-=180; n.prod=(n.prod||0)+6; n.resist=c7((n.resist||0)-0.08,0,1); return {ok:true,msg:'战后重建完成'}; };
  W.e7Council=function(w,id){ w.e7.council=1; nn(w,id).morale=c7((nn(w,id).morale||0.5)+0.03,0,1); return {ok:true,msg:'城市自治议会成立'}; };
  W.e7Opposition=function(w,id){ w.e7.oppo=1; return {ok:true,msg:'反对党已合法化'}; };
  W.e7Media=function(w,id,v){ w.e7.media=v; nn(w,id).morale=c7((nn(w,id).morale||0.5)+(v?0.03:-0.02),0,1); return {ok:true,msg:'媒体审查：'+(v?'收紧':'放宽')}; };
  W.e7Relig=function(w,id){ w.e7.relig=1; nn(w,id).morale=c7((nn(w,id).morale||0.5)+0.02,0,1); return {ok:true,msg:'宗教政策已调整'}; };
  W.e7Edu=function(w,id){ var n=nn(w,id); n.gold-=120; w.e7.edu++; n.tech=(n.tech||1)+0.05; return {ok:true,msg:'教育与宣传投入，科技 +0.05'}; };
  W.e7Corruption=function(w,id){ var n=nn(w,id); n.corrupt=c7((n.corrupt||0)+0.05,0,1); n.prod=Math.max(0,(n.prod||0)-2); return {ok:true,msg:'腐败上升，产能 -2'}; };
  W.e7Governor=function(w,id,f){ w.e7.govr[f]={name:'长官'+f,ab:0.5+r7(w,f)*0.5}; return {ok:true,msg:'已任命地方长官'}; };
  W.e7Emergency=function(w,id){ w.e7.emerg=1; nn(w,id).morale=c7((nn(w,id).morale||0.5)-0.02,0,1); nn(w,id).gold+=120; return {ok:true,msg:'紧急状态法：+120 金，士气 -2%'}; };

  /* ---------- 73-84 AI 与内容 ---------- */
  W.e7AIPersona=function(w,id){ var n=nn(w,id); return n.pers==='hawk'?'冒险':n.pers==='dove'?'保守':'均衡'; };
  W.e7AILearn=function(w,id){ w.e7.ai[id]=w.e7.ai[id]||{agg:0,def:0}; return w.e7.ai[id]; };
  W.e7AILogistics=function(w,id){ var n=nn(w,id); return (n.ammo||0)>40&&(n.fuel||0)>30; };
  W.e7AIAlliance=function(w,id){ var al=W.alliesOf(w,id); return al.length>0; };
  W.e7AIFeint=function(w,id){ w.e7.ai[id]=w.e7.ai[id]||{}; w.e7.ai[id].feint=1; return {ok:true,msg:'AI 已布置假撤退（下次选目标时后撤）'}; };
  W.e7AIConcentrate=function(w,id){ w.e7.ai[id]=w.e7.ai[id]||{}; w.e7.ai[id].conc=1; w['_concT_'+id]=undefined; return {ok:true,msg:'AI 已集中兵力（全军锁定同一目标）'}; };
  W.e7CustomEvent=function(w,title,body,opt){
    var id=(w.e7.evtSeq||0)+1; w.e7.evtSeq=id;
    w.e7.customEvt.push({id:id,title:title,body:body,opt:opt||'确认',day:w.day});
    if(w.e7.customEvt.length>20) w.e7.customEvt.shift();
    return {ok:true,msg:'自定义事件已写入（第 '+id+' 条）'};
  };
  W.e7DSL=function(w,id,cond){
    // 条件形如: day>300;gold<200;feat>6;morale<0.4
    var m=/(\w+)([<>=]+)([\d.]+)/.exec(cond||''); if(!m) return {ok:false,msg:'条件格式错'};
    var n=me(w), v={day:w.day,gold:n.gold,feat:n.featCount,morale:n.morale||0.5,tech:n.tech||1}[m[1]];
    if(v===undefined) return {ok:false,msg:'未知变量 '+m[1]};
    var t=parseFloat(m[3]), r=m[2]==='>'?v>t:m[2]==='<'?v<t:m[2]==='='?v===t:m[2]==='>='?v>=t:v<=t;
    return {ok:r,msg:cond+' → '+(r?'成立':'不成立')};
  };
  W.e7ScenarioSave=function(w){
    var s=W.serialize(w); s.e7=s.e7||{}; s.e7.customEvt=w.e7.customEvt||[]; s.e7.ai=w.e7.ai||{};
    return JSON.stringify({v:(typeof WW_VER!=='undefined'?WW_VER:'8.0.0'),era:w.era,player:w.player,day:w.day,nats:Object.keys(w.nations).filter(function(k){return w.nations[k].alive;}),s:s});
  };
  W.e7ScenarioLoad=function(str){
    try{
      var o=JSON.parse(str);
      if(!o||!o.s) return {ok:false,msg:'不是完整剧本：请用 8.0.0 的“导出剧本”重新导出'};
      if(o.e7){ o.s.e7=o.s.e7||{}; o.s.e7.customEvt=o.e7.customEvt||[]; o.s.e7.ai=o.e7.ai||{}; }
      return {ok:true,msg:'完整剧本读取：'+o.era+' · 第 '+o.day+' 天',snap:o};
    }catch(e){ return {ok:false,msg:'剧本 JSON 格式错误'}; }
  };
  W.e7Diverge=function(w){ w.e7.divergence=Math.round((w.day/360)*10)/10; return {ok:true,msg:'历史偏差值 '+w.e7.divergence}; };
  W.e7Seed=function(w,s){ w.e7.seed=(s>>>0)||20261204; return {ok:true,msg:'随机种子 '+w.e7.seed}; };
  W.e7Report=function(w){ var n=me(w); return 'IK · 世界大战战报\n'+w.era+' 第 '+w.day+' 天\n'+n.name+'｜领土 '+n.featCount+'｜金库 '+Math.round(n.gold)+'｜科技 '+(n.tech||1).toFixed(2)+'\n击杀 '+w.e7.stats.kill+'｜损失 '+w.e7.stats.loss+'｜生产 '+w.e7.stats.prod; };

  /* ---------- 85-100 界面与体验 ---------- */
  W.e7Ach=function(w,k){ if(!w.e7.ach[k]){ w.e7.ach[k]=1; W.log(w,'成就解锁：'+k,'info'); } };
  W.e7AchList=function(w){ return ['统一本洲','灭国 3 个','零失地存活 5 年','金库破万','科技 2.0','联盟 3 国'].map(function(k){ return {k:k,got:!!w.e7.ach[k]}; }); };
  W.achSet=function(w,k){ if(!w||!k) return; var a=w.ach=w.ach||{}; if(!a[k]){ a[k]=1; try{ W.log(w,'成就解锁：'+k,'info'); }catch(e){} } };
  W.achSync=function(w){
    if(!w||!w.player) return;
    var me=w.nations[w.player]; if(!me) return;
    var a=w.ach=w.ach||{};
    if((w.cnt||{}).cap>0) a.first=1;
    if((w.cnt||{}).kill>0) a.kill=1;
    if((me.gold||0)>=2000) a.rich=1;
    if((me.tech||1)>=1.5) a.tech=1;
    if(W.alliesOf(w,me.id).length>=2) a.ally=1;
    if((w.cnt||{}).peace>0) a.peace=1;
    if((me.featCount||0)>=20) a.empire=1;
    if((w.day||0)>=300) a.long=1;
    if((me.featCount||0)>=(me.homeCount||1)*2&&(w.day||0)<=100) a.blitz=1;
    var v=w.v3||{};
    if(v.pacts&&Object.keys(v.pacts).length) a.pact=1;
    if(v.conf) a.conf=1;
    if(v.air) a.air=1;
    if((me.codebreak||0)>0||(me.code||0)>0) a.code=1;
    if(v.decol) a.decol=1;
    if(v.lastCoup) a.coup=1;
    if(me.traitOn) a.trait=1;
    if(v.ending) a.ending=1;
    if(v.eraAdv) a.era=1;
  };
  W.e7Stats=function(w){ var n=me(w); return {kill:w.e7.stats.kill,loss:w.e7.stats.loss,prod:Math.round(n.prod||0),day:w.day}; };
  W.e7Set=function(w,k,v){ w.e7[k]=v; return {ok:true,msg:k+' = '+v}; };
  function e7Snapshot(w,extra){
    var me=w&&w.player&&w.nations?w.nations[w.player]:null;
    return {v:2,t:Date.now(),d:w.day,era:w.era,n:me?me.name:'',s:W.serialize(w),cam:extra&&extra.cam,obj:extra&&extra.obj};
  }
  function e7Write(key,w,extra,okMsg){
    try{
      var snap=e7Snapshot(w,extra);
      localStorage.setItem(key,JSON.stringify(snap));
      return {ok:true,msg:okMsg+'（第'+w.day+'天）',day:w.day,era:w.era,n:snap.n};
    }catch(e){ return {ok:false,msg:'存档失败：'+e.message}; }
  }
  function e7Read(key){
    try{
      var raw=localStorage.getItem(key); if(!raw) return {ok:false,msg:'存档是空的'};
      var o=JSON.parse(raw);
      if(!o||o.v<2||!o.s) return {ok:false,msg:'旧存档只记录了天数，无法恢复'};
      return {ok:true,snap:o};
    }catch(e){ return {ok:false,msg:'存档损坏：'+e.message}; }
  }
  W.e7QuickSave=function(w,extra){ return e7Write('ww7_quick',w,extra,'快速存档完成'); };
  W.e7QuickLoad=function(){ return e7Read('ww7_quick'); };
  W.e7Cloud=function(w,extra){ return e7Write('ww7_cloud',w,extra,'已备份到本机'); };
  W.e7CloudLoad=function(){ return e7Read('ww7_cloud'); };

  /* ---------- 私有云端存档 ---------- */
  function wwCloudBase(){
    var b='';
    try{ b=window.IK_CLOUD_BASE||''; }catch(e){}
    if(!b){ try{ b=localStorage.getItem('ik_cloud_base')||''; }catch(e){} }
    if(!b && (location.protocol==='http:'||location.protocol==='https:')) b=location.origin;
    b=String(b||'').trim().replace(/\/+$/,'');
    if(b && !/^https?:\/\//i.test(b)) b='https://'+b;
    return b;
  }
  var wwCloudConfigLoading=false;
  function wwCloudLoadConfig(){
    if(wwCloudConfigLoading || wwCloudBase()) return;
    wwCloudConfigLoading=true;
    fetch('https://3115703202.github.io/ik-tools/cloud.json',{cache:'no-store'})
      .then(function(r){ return r.json(); })
      .then(function(j){
        if(j && j.base){
          try{ localStorage.setItem('ik_cloud_base',String(j.base).replace(/\/+$/,'')); }catch(e){}
          try{ window.IK_CLOUD_BASE=j.base; }catch(e){}
          var el=document.getElementById('x7cloudbase'); if(el) el.value=j.base;
          try{ x7render(); }catch(e){}
        }
      }).catch(function(){}).then(function(){ wwCloudConfigLoading=false; });
  }
  W.e7CloudLoadConfig=wwCloudLoadConfig;
  function wwCloudKey(){
    try{ var k=localStorage.getItem('ww7_cloud_key'); if(k&&k.length>=24) return k; }catch(e){}
    var k='';
    try{
      var a=new Uint8Array(24);
      if(window.crypto&&crypto.getRandomValues) crypto.getRandomValues(a);
      else for(var i=0;i<a.length;i++) a[i]=Math.floor(Math.random()*256);
      for(var j=0;j<a.length;j++) k+=('0'+a[j].toString(16)).slice(-2);
    }catch(e){ k='ww'+Date.now().toString(36)+Math.random().toString(36).slice(2); }
    try{ localStorage.setItem('ww7_cloud_key',k); }catch(e){}
    return k;
  }
  W.e7CloudMeta=function(){
    var b=wwCloudBase(), k='', u=0;
    try{ k=localStorage.getItem('ww7_cloud_key')||''; u=Number(localStorage.getItem('ww7_cloud_updated')||0); }catch(e){}
    return {configured:!!b, base:b, keyed:!!k, updated:u};
  };
  W.e7CloudPush=function(w,extra,cb){
    var base=wwCloudBase();
    if(!base){ if(cb) cb({ok:false,msg:'先在设置里填私有云服务器地址'}); return {ok:false,msg:'还没有配置私有云'}; }
    var key=wwCloudKey(), snap=e7Snapshot(w,extra);
    fetch(base+'/api/ww/save',{
      method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({key:key,snap:snap})
    }).then(function(r){ return r.json().catch(function(){return {ok:false,msg:'服务器返回异常'}}); })
      .then(function(j){
        if(j&&j.ok){ try{localStorage.setItem('ww7_cloud_updated',String(j.updated||Date.now()));}catch(e){} }
        if(cb) cb(j&&j.ok?{ok:true,msg:'已上传到私有云（第'+w.day+'天）',updated:j.updated}:{ok:false,msg:(j&&j.error)||'上传失败'});
      }).catch(function(e){ if(cb) cb({ok:false,msg:'连不上私有云：'+e.message}); });
    return {ok:true,msg:'正在上传到私有云…'};
  };
  W.e7CloudPull=function(cb){
    var base=wwCloudBase();
    if(!base){ if(cb) cb({ok:false,msg:'先在设置里填私有云服务器地址'}); return {ok:false,msg:'还没有配置私有云'}; }
    var key=''; try{ key=localStorage.getItem('ww7_cloud_key')||''; }catch(e){}
    if(!key){ if(cb) cb({ok:false,msg:'云端还没有存档'}); return {ok:false,msg:'云端还没有存档'}; }
    fetch(base+'/api/ww/load?key='+encodeURIComponent(key)).then(function(r){ return r.json().catch(function(){return {ok:false,msg:'服务器返回异常'}}); })
      .then(function(j){
        if(cb) cb(j&&j.ok?{ok:true,msg:'已读取私有云存档',snap:j.snap}:{ok:false,msg:(j&&j.error)||'读取失败'});
      }).catch(function(e){ if(cb) cb({ok:false,msg:'连不上私有云：'+e.message}); });
    return {ok:true,msg:'正在读取私有云存档…'};
  };
  W.e7CloudDelete=function(cb){
    var base=wwCloudBase(), key='';
    try{ key=localStorage.getItem('ww7_cloud_key')||''; }catch(e){}
    if(!base||!key){ if(cb) cb({ok:false,msg:'云端还没有存档'}); return {ok:false,msg:'云端还没有存档'}; }
    fetch(base+'/api/ww/delete',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({key:key})})
      .then(function(r){ return r.json().catch(function(){return {ok:false}}); })
      .then(function(j){ if(cb) cb(j&&j.ok?{ok:true,msg:'云端存档已删除'}:{ok:false,msg:(j&&j.error)||'删除失败'}); })
      .catch(function(e){ if(cb) cb({ok:false,msg:'连不上私有云：'+e.message}); });
    return {ok:true,msg:'正在删除云端存档…'};
  };

  /* ---------- 主循环 ---------- */
  W.e7Tick=function(w){
    var e=w.e7; if(!e) return;
    var ids=Object.keys(w.nations);
    var occMap={};
    for(var fi=0;fi<w.feats.length;fi++){ var ff=w.feats[fi]; if(ff.own&&ff.o!==ff.own) occMap[ff.own]=(occMap[ff.own]||0)+1; }
    for(var i=0;i<ids.length;i++){
      var n=w.nations[ids[i]]; if(!n.alive) continue;
      var war=W.enemiesOf(w,n.id).length>0;
      // 弹药/燃油消耗与短缺
      if(war){
        n.ammo=Math.max(0,(n.ammo||0)-1.2);
        n.fuel=Math.max(0,(n.fuel||0)-0.9);
        if(n.ammo<40) n.ammo+=3; if(n.fuel<30) n.fuel+=2;
      } else { n.ammo=Math.min(160,(n.ammo||0)+2); n.fuel=Math.min(140,(n.fuel||0)+1.6); }
      // 通胀 / 债务
      if(n.debt>0){ n.gold-=Math.min(n.debt*0.004,12); n.debt*=0.999; }
      n.infl=c7((n.infl||0)+(war?0.0006:-0.0004)+(n.debt>600?0.0006:0),0,1);
      // 产能与税收
      n.prod=(n.prod||0)+((n.fac||0)*0.05);
      if(w.day%30===0) n.gold+=Math.round((n.prod||0)*0.5*(1-(n.corrupt||0)*0.3)*(1-(n.infl||0)*0.3));
      // 腐败与教育
      if(w.day%90===0){ n.corrupt=c7((n.corrupt||0)+0.01,0,1); if(n.eduLvl) n.corrupt=c7(n.corrupt-0.02,0,1); }
      // 抵抗与游击队
      var occ=occMap[n.id]||0;
      if(occ>0){
        n.resist=c7((n.resist||0)+0.002,0,1);
        e.parti[n.id]=(e.parti[n.id]||0)+n.resist*0.02;
        if(w.day%12===0 && e.parti[n.id]>0.6){ n.gold=Math.max(0,n.gold-25); e.parti[n.id]*=0.6; }
      }
      // 士气随伤亡与税负
      if(w.day%24===0) n.morale=c7((n.morale||0.5)+(n.prop>0?0.004:-0.001)-(e.tax||0)*0.0001,0.15,1);
    }
    // 军团层：经验、疲劳、包围、追击
    w.armies.forEach(function(a){
      var n=w.nations[a.owner]; if(!n) return;
      if(a.fighting){ a.exp=Math.min(3,(a.exp||0)+0.02); e.stats.kill+=Math.round(a.troops*0.0002); }
      a.fatigue=c7((a.fatigue||0)+(a.fighting?0.02:-0.01),0,1);
      if(a.prep>0) a.prep--;
      if(a.bridge>0) a.bridge--;
      var f=a.tf>=0?w.feats[a.tf]:null;
      if(f && f.own!==a.owner){
        a.encircled=w.armies.filter(function(b){ return b.owner!==a.owner && W.atWar(w,a.owner,b.owner) && Math.abs(b.lon-a.lon)<2.2 && Math.abs(b.lat-a.lat)<2.2; }).length>=3;
      } else a.encircled=false;
      if(a.retreat && a.troops>0){
        var pur=w.armies.filter(function(b){ return b.owner!==a.owner && W.atWar(w,a.owner,b.owner) && Math.abs(b.lon-a.lon)<1.5 && Math.abs(b.lat-a.lat)<1.5; });
        if(pur.length){ var d=Math.min(a.troops*0.04,60); a.troops-=d; e.stats.loss+=Math.round(d); pur[0].troops+=Math.min(d*0.3,30); }
      }
      if(a.troops<a.max*0.45 && (n.hosp||0)>0) a.troops=Math.min(a.max,a.troops+a.max*0.01);
    });
    // 每 60 天：成就、AI 学习
    if(w.day%60===0){
      W.achSync(w);
      var ai=w.nations[w.player]; if(ai) e.ai[ai.id]=e.ai[ai.id]||{agg:0,def:0};
    }
  };

  /* ---------- 战场修正接入 ---------- */
  var _vf=W.v2Field;
  W.v2Field=function(w,n,army){
    var m=_vf? _vf(w,n,army):1;
    if(!n) return m;
    var t=1;
    if(army && army.tf>=0){ var f=w.feats[army.tf]; if(f){
      if(f.own===n.id){ if(f.ter==='山地') t*=1.22; else if(f.ter==='森林') t*=1.13; else if(f.ter==='丘陵') t*=1.08; }
      else { if(f.ter==='山地') t*=0.82; else if(f.ter==='森林') t*=0.9; else if(f.ter==='沙漠') t*=0.9; }
    } }
    if((w.day%2)===0 && n.nightVision) t*=1.08;
    if(army && army.prep>0) t*=1.15;
    if(army && army.bridge>0 && army.tf>=0 && w.feats[army.tf] && w.feats[army.tf].own!==n.id) t*=1.06;
    if(army && army.exp) t*=1+Math.min(army.exp,3)*0.05;
    if((n.ammo||0)<=5) t*=0.72;
    if((n.fuel||0)<=5) t*=0.85;
    if(army && army.encircled) t*=0.78;
    if(army && (army.fatigue||0)>0.7) t*=0.9;
    t*=(1-(n.corrupt||0)*0.15);
    return c7(m*t,0.3,2.4);
  };

  /* ---------- 版本钩子 ---------- */
  var _i=W.init; W.init=function(era,player){ var w=_i(era,player); W.e7Init(w); return w; };
  var _t=W.tick; W.tick=function(w){ _t(w); if(w && !w.over) W.e7Tick(w); };
  var _s=W.serialize; W.serialize=function(w){ var o=_s(w); o.e7={seed:w.e7.seed,tech:w.e7.tech,tpl:w.e7.tpl,trade:w.e7.trade,ach:w.e7.ach,stats:w.e7.stats,tax:w.e7.tax,ethnic:w.e7.ethnic,parti:w.e7.parti,lang:w.e7.lang,sound:w.e7.sound,haptic:w.e7.haptic,colorblind:w.e7.colorblind,fontScale:w.e7.fontScale,minimap:w.e7.minimap,nato:w.e7.nato,arrows:w.e7.arrows}; return o; };
  var _r=W.restore; W.restore=function(o){ var w=_r(o); if(w&&!w.e7) W.e7Init(w); if(w&&o.e7&&w.e7){ ['seed','tech','tpl','trade','ach','stats','tax','ethnic','parti','lang','sound','haptic','colorblind','fontScale','minimap','nato','arrows'].forEach(function(k){ if(o.e7[k]!==undefined) w.e7[k]=o.e7[k]; }); if(o.e7.customEvt) w.e7.customEvt=o.e7.customEvt; if(o.e7.ai) w.e7.ai=o.e7.ai; if(o.e7.evtSeq!==undefined) w.e7.evtSeq=o.e7.evtSeq; } return w; };
})();

/* ================= v6.0 陆块 / 战争成本层（5.5.36 第一轮） =================
 * 1) 陆军不能直接穿海：每 tick 检查军团是否踩在海面上，踩海即退回海岸，需「船」才能渡海
 * 2) 渡海有航速与航程：海上 0.55 倍速，抵达目标后恢复
 * 3) 宣战要政治点数 + 开战借口；战争紧张度累积
 * 4) 叛军封顶与二级叛军回收
 * 5) 海岸省统计 → 航运力；工兵入战力；资源给少量产出
 */
(function () {
  'use strict';
  function c(v, a, b) { return v < a ? a : v > b ? b : v; }

  var M = null, MW = null;
  function mask(w) {
    if (M && MW === w) return M;
    var L = (global && global.WW_DATA && global.WW_DATA.L) || null;
    if (!L || !L.lm || typeof atob !== 'function') return null;
    try {
      var b = atob(L.lm), n = b.length, arr = new Uint8Array(n);
      for (var i = 0; i < n; i++) arr[i] = b.charCodeAt(i);
      M = { a: arr, cols: L.cols, rows: L.rows, step: L.step, coast: L.coast };
      MW = w;
      return M;
    } catch (e) { return null; }
  }

  function landAt(m, lon, lat) {
    if (!m) return 1;
    var cx = Math.floor((lon + 180) / m.step), cy = Math.floor((lat + 90) / m.step);
    for (var dy = -1; dy <= 1; dy++) {
      var ny = cy + dy;
      if (ny < 0 || ny >= m.rows) continue;
      for (var dx = -1; dx <= 1; dx++) {
        var nx = cx + dx;
        if (nx < 0 || nx >= m.cols) continue;
        var k = ny * m.cols + nx;
        if (m.a[k >> 3] & (1 << (k & 7))) return 1;
      }
    }
    return 0;
  }

  function shipsOf(w, n) {
    var m = mask(w);
    if (!m || !m.coast) return 0;
    var cnt = 0, feats = w.feats;
    for (var i = 0; i < feats.length; i++) {
      if (feats[i].own === n.id && m.coast[i]) cnt++;
    }
    return cnt;
  }
  W.shipsOf = shipsOf;
  W.isCoastal = function (w, i) {
    var m = mask(w);
    return !!(m && m.coast && m.coast[i]);
  };

  function near(a, lon, lat, r) {
    return Math.abs(a.lon - lon) < r && Math.abs(a.lat - lat) < r;
  }

  /* ---------- 初始：政治点数 / 借口 ---------- */
  var i6 = W.init;
  W.init = function (era, player) {
    var w = i6(era, player);
    if (!w) return w;
    try {
      w.tension = w.tension || 0;
      Object.keys(w.nations).forEach(function (k) {
        var n = w.nations[k];
        if (!n) return;
        if (n.pp === undefined) n.pp = 120;
        if (n.justify === undefined) n.justify = 0;
        if (n.ships === undefined) n.ships = 0;
      });
      Object.keys(w.nations).forEach(function (k) {
        var n = w.nations[k];
        if (n && n.alive) n.ships = shipsOf(w, n);
      });
    } catch (e) { }
    return w;
  };

  /* ---------- 每日：点数、借口、航运力 ---------- */
  var t6 = W.tick;
  W.tick = function (w) {
    if (!w || w.over) { t6(w); return; }
    var day = w.day;
    var m = mask(w);

    /* 每 tick 前记录位置，tick 后校验是否下水 */
    var pos = [];
    for (var i = 0; i < w.armies.length; i++) {
      var a0 = w.armies[i];
      a0._px = a0.lon; a0._py = a0.lat;
    }

    t6(w);
    if (w.over) return;

    /* 1) 陆军不能踩海 */
    if (m) {
      for (var j = 0; j < w.armies.length; j++) {
        var a = w.armies[j];
        if (!a || a.troops <= 0) continue;
        if (a._px === undefined) { a._px = a.lon; a._py = a.lat; continue; }
        var onLand = landAt(m, a.lon, a.lat);
        if (a.sea === 2) {
          if (onLand) { a.sea = 0; continue; }
          /* 航行中：限制航速 */
          a.lon = a._px + (a.lon - a._px) * 0.55;
          a.lat = a._py + (a.lat - a._py) * 0.55;
          var tf = a.tf >= 0 ? w.feats[a.tf] : null;
          if (tf && near(a, tf.c[0], tf.c[1], 1.2)) { a.sea = 0; }
          if (w.day - (a.seaDay || 0) > 60) { a.sea = 0; }   /* 保险：超时结束航行 */
          continue;
        }
        if (!onLand && !landAt(m, a._px, a._py)) {
          /* 上一帧也在海上：说明在穿海，退回 */
          a.lon = a._px; a.lat = a._py; a.sea = 1;
          if (a.seaDay === undefined || a.seaDay === null) a.seaDay = day;
          if (!w.lastNoShip || w.lastNoShip.id !== a.id) {
            var ow = w.nations[a.owner];
            if (ow && (ow.ships || 0) <= 0 && day % 12 === 0) {
              W.log(w, ow.name + ' 缺少可用舰船，军团无法渡海', 'info');
              w.lastNoShip = { id: a.id };
            }
          }
        } else if (a.sea === 1) {
          var own = w.nations[a.owner];
          if (own && (own.ships || 0) > 0 && day - (a.seaDay || day) >= 3 && a.tf >= 0) {
            a.sea = 2; a.seaDay = day;
            if (day % 10 === 0) W.log(w, own.name + ' 的军团开始渡海', 'war');
          } else if (day - (a.seaDay || day) >= 3) {
            a.seaDay = day;   /* 没船，重新计时，避免刷屏 */
          }
        }
      }
    }

    /* 2) 政治点数、借口、紧张度 */
    Object.keys(w.nations).forEach(function (k) {
      var n = w.nations[k];
      if (!n || !n.alive) return;
      var big = (n.featCount || 0) >= 20;
      var warNow = W.enemiesOf(w, k).length > 0;
      n.pp = c((n.pp || 0) + (big ? 0.8 : 0.5) * (warNow ? 1.15 : 1), 0, 420);
      if (!warNow) n.justify = c((n.justify || 0) + 1, 0, 12);
      else n.justify = c((n.justify || 0) - 0.5, 0, 12);
    });
    if (day % 15 === 0) w.tension = c((w.tension || 0) - 2, 0, 100);

    /* 3) 每 30 天刷新航运力、资源产出 */
    if (day % 30 === 7 && m) {
      var resOwn = {};
      for (var fi = 0; fi < w.feats.length; fi++) {
        var f = w.feats[fi];
        var r0 = resOwn[f.own] = resOwn[f.own] || { iron: 0, oil: 0, food: 0 };
        if (f.res === 'iron') r0.iron++;
        else if (f.res === 'oil') r0.oil++;
        else if (f.res === 'food' || f.res === 'grain') r0.food++;
      }
      Object.keys(w.nations).forEach(function (k) {
        var n = w.nations[k];
        if (!n || !n.alive) return;
        n.ships = shipsOf(w, n);
        var r = resOwn[k];
        if (r) {
          if (r.iron >= 3) n.gold += 45 * (1 + (n.tech || 1) * 0.2);
          if (r.oil >= 2) n.gold += 30;
          if (r.food >= 5) n.reserve += 40;
        }
      });
    }

    /* 4) 叛军封顶与二级叛军回收 */
    if (day % 15 === 0) {
      Object.keys(w.nations).forEach(function (k) {
        var n = w.nations[k];
        if (!n || !n.rebelOf) return;
        var base = w.nations[n.rebelOf];
        /* 二级叛军：直接并回宗主 */
        if (n.name && n.name.indexOf('·叛军·') >= 0 || (base && base.rebelOf)) {
          w.feats.forEach(function (f) { if (f.own === k) f.own = n.rebelOf; });
          if (base) base.featCount = Math.min(base.homeCount || 999, (base.featCount || 0) + (n.featCount || 0));
          delete w.nations[k];
          W.log(w, '一支叛军被重新收编', 'info');
          return;
        }
        if (base && base.alive) {
          var cap0 = Math.max(1, Math.floor((base.featCount || 1) * 0.3));
          if ((n.featCount || 0) > cap0) {
            var extra = (n.featCount || 0) - cap0;
            var mine = w.feats.filter(function (f) { return f.own === k; });
            for (var q = 0; q < extra && q < mine.length; q++) { mine[q].own = base.id; n.featCount--; base.featCount++; }
            W.makePeace(w, k, base.id);
            W.log(w, n.name + ' 被压制，退回边界', 'war');
          }
        }
      });
    }
  };

  /* ---------- 宣战成本 ---------- */
  var dw6 = W.declareWar;
  W.declareWar = function (w, a, b) {
    try {
      var na = w.nations[a], nb = w.nations[b];
      if (na && w.player && a === w.player) {
        if ((na.pp || 0) < 120) { W.log(w, '政治点数不足（需 120，当前 ' + Math.round(na.pp || 0) + '）', 'info'); return false; }
        if ((na.justify || 0) < 3) { W.log(w, '还没有开战借口（' + Math.floor(na.justify || 0) + '/3 天）', 'info'); return false; }
        na.pp = (na.pp || 0) - 120;
        na.justify = 0;
        w.tension = c((w.tension || 0) + ((na.featCount || 0) >= 20 ? 14 : 8), 0, 100);
        W.log(w, '宣战成本已支付：政治点数 -120，紧张度 +' + ((na.featCount || 0) >= 20 ? 14 : 8), 'war');
      }
    } catch (e) { }
    return dw6(w, a, b);
  };

  /* ---------- AI 开战也推高紧张度 ---------- */
  if (W.setWar) {
    var sw6 = W.setWar;
    W.setWar = function (w, a, b, silent) {
      var before = Object.keys(w.wars || {}).length;
      var r = sw6(w, a, b, silent);
      try {
        if (Object.keys(w.wars || {}).length > before && a !== w.player) {
          w.tension = c((w.tension || 0) + 2, 0, 100);
        }
      } catch (e) { }
      return r;
    };
  }

  /* ---------- 工兵入战力 ---------- */
  if (W.unitPower) {
    var up6 = W.unitPower;
    W.unitPower = function (n, en) {
      var v = up6(n, en);
      var eng = (n && n.un && n.un.length > 3) ? n.un[3] : 0;
      return v * (1 + (eng || 0) * 0.3);
    };
  }

  /* ---------- 存档：带上新增字段 ---------- */
  var s6 = W.serialize;
  W.serialize = function (w) {
    var o = s6(w);
    try {
      var pp = {}, jf = {}, sh = {};
      Object.keys(w.nations).forEach(function (k) {
        var n = w.nations[k];
        if (!n) return;
        pp[k] = Math.round(n.pp || 0); jf[k] = +((n.justify || 0).toFixed(1)); sh[k] = n.ships || 0;
      });
      o.v6 = { pp: pp, jf: jf, sh: sh, tn: Math.round(w.tension || 0) };
    } catch (e) { o.v6 = null; }
    return o;
  };
  var r6 = W.restore;
  W.restore = function (o) {
    var w = r6(o);
    if (w && o && o.v6) {
      try {
        w.tension = o.v6.tn || 0;
        Object.keys(o.v6.pp || {}).forEach(function (k) {
          var n = w.nations[k];
          if (!n) return;
          n.pp = o.v6.pp[k];
          n.justify = (o.v6.jf || {})[k] || 0;
          n.ships = (o.v6.sh || {})[k] || 0;
        });
      } catch (e) { }
    }
    return w;
  };
})();


/* ================= v6.2 战争空间：亚省 / 前线 / 补给网 / 堆叠宽度 / 地形 ================= */
(function () {
  'use strict';
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  var NCOST = { '平原': 1, '城市': 1, '丘陵': 1.6, '森林': 1.4, '山地': 2.4, '沼泽': 2.2, '沙漠': 1.8, '海岸': 1.2 };
  var NCAP = { '平原': 4, '城市': 5, '丘陵': 3, '森林': 3, '山地': 2, '沼泽': 2, '沙漠': 2, '海岸': 3 };

  /* ---------- 补给网：从首都沿「自家相邻省」做 BFS，越远补给越差 ---------- */
  W.supplyNet = function (w) {
    if (!w || !w.feats) return null;
    var AP = w.adjP;
    if (!AP) return null;
    var out = {};
    Object.keys(w.nations).forEach(function (k) {
      var n = w.nations[k];
      if (!n || !n.alive) return;
      var own = [];
      for (var i = 0; i < w.feats.length; i++) if (w.feats[i].own === k) own.push(i);
      if (!own.length) return;
      /* 首都所在省作为源 */
      var src = -1, best = 1e9;
      for (var a = 0; a < own.length; a++) {
        var f0 = w.feats[own[a]];
        var d0 = (f0.c[0] - n.capital[0]) * (f0.c[0] - n.capital[0]) + (f0.c[1] - n.capital[1]) * (f0.c[1] - n.capital[1]);
        if (d0 < best) { best = d0; src = own[a]; }
      }
      var dist = {}, q = [src], head = 0;
      dist[src] = 0;
      var blocked = (n.block || 0) > 0;
      while (head < q.length) {
        var cur = q[head++], dc = dist[cur];
        if (dc >= 12) continue;
        var nb = AP[cur] || [];
        for (var j = 0; j < nb.length; j++) {
          var nx = nb[j];
          if (dist[nx] !== undefined) continue;
          if (w.feats[nx].own !== k) continue;          /* 补给只走自家领土 */
          var ter = w.feats[nx].ter;
          var step = 1 + (ter === '山地' ? 0.6 : ter === '沙漠' ? 0.4 : ter === '森林' ? 0.3 : 0) + (w.feats[nx].resist || 0) * 1.2;
          dist[nx] = dc + step;
          q.push(nx);
        }
      }
      for (var t = 0; t < w.feats.length; t++) {
        if (w.feats[t].own !== k) continue;
        var dd = dist[t];
        var sup = dd === undefined ? 0.18 : clamp(1 - dd / 13, 0.28, 1);
        if (provBS(w.feats[t]).indexOf('port') >= 0) sup = clamp(sup + 0.12, 0.28, 1);
        if (blocked) sup *= 0.75;
        w.feats[t].sup = sup;
        w.feats[t].supD = dd === undefined ? 99 : Math.round(dd * 10) / 10;
      }
    });
    /* 被围的口袋：自身有补给，但四邻全在敌手 —— 标出来 */
    for (var ii = 0; ii < w.feats.length; ii++) {
      var f1 = w.feats[ii];
      var nb1 = AP[ii] || [];
      var hostile = 0, mine = 0;
      for (var q1 = 0; q1 < nb1.length; q1++) {
        var o1 = w.feats[nb1[q1]].own;
        if (o1 === f1.own) mine++;
        else if (o1 && W.atWar(w, f1.own, o1)) hostile++;
      }
      f1.pocket = (hostile >= 2 && mine === 0) ? 1 : 0;
    }
    return out;
  };

  /* ---------- 前线：我家领土里，贴着敌国的那一圈 ---------- */
  W.fronts = function (w, id) {
    var AP = w && w.adjP;
    if (!AP) return [];
    var out = [];
    for (var i = 0; i < w.feats.length; i++) {
      var f = w.feats[i];
      if (id && f.own !== id) continue;
      var nb = AP[i] || [];
      for (var j = 0; j < nb.length; j++) {
        var o = w.feats[nb[j]].own;
        if (o && o !== f.own && W.atWar(w, f.own, o)) { out.push(i); break; }
      }
    }
    return out;
  };

  /* ---------- 堆叠宽度：一个省塞太多军团，进攻会互相挤 ---------- */
  W.stackPenalty = function (w, idx, owner) {
    var f = w.feats[idx];
    if (!f) return 1;
    var cap = NCAP[f.ter] || 3;
    var n = 0;
    for (var i = 0; i < w.armies.length; i++) {
      var a = w.armies[i];
      if (a.tf === idx && a.troops > 0 && (!owner || a.owner === owner)) n++;
    }
    if (n <= cap) return 1;
    return Math.max(0.55, 1 - (n - cap) * 0.12);
  };

  var t62 = W.tick;
  W.tick = function (w) {
    if (!w || w.over) { t62(w); return; }
    var day = w.day;
    var AP = w.adjP;

    /* 记录移动前位置，用于地形限速 */
    for (var i0 = 0; i0 < w.armies.length; i0++) {
      var a0 = w.armies[i0];
      a0._q = a0.lon; a0._w = a0.lat;
    }

    t62(w);
    if (w.over) return;

    if (AP) {
      /* 地形限速：山地/沼泽行军明显慢 */
      for (var i1 = 0; i1 < w.armies.length; i1++) {
        var a = w.armies[i1];
        if (!a || a.troops <= 0 || a.sea === 2) continue;
        if (a._q === undefined) { a._q = a.lon; a._w = a.lat; continue; }
        var src = a.tf >= 0 ? w.feats[a.tf] : null;
        var mul = src ? (1 / (NCOST[src.ter] || 1)) * 0.85 + 0.15 : 1;
        a.lon = a._q + (a.lon - a._q) * mul;
        a.lat = a._w + (a.lat - a._w) * mul;

        /* 断补给掉人：连续在低补给省，每天掉 0.35% */
        var here = null;
        if (a.tf >= 0) here = w.feats[a.tf];
        if (here && (here.sup || 0) < 0.35) {
          a.lowSup = (a.lowSup || 0) + 1;
          if (a.lowSup > 3) a.troops = Math.max(0, a.troops - Math.max(1, a.troops * 0.0035));
        } else { a.lowSup = 0; }
      }
    }

    /* 补给网每 15 天重算一次（开局第 1 天先算一遍） */
    if (day === 1 || (day % 15 === 0)) {
      try { W.supplyNet(w); } catch (e) { }
    }
  };

  /* 口袋被吃掉时给个播报 */
  var mp62 = W.makePeace;
})();

/* ============ v6.3 战争因果层：编制装备 / 空海 / 国策 / 事件链 / 迷雾 / i18n 钩子 ============ */
(function () {
  'use strict';
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rnd(a, b) { return a + Math.random() * (b - a); }

  /* ---------------- 1. 师编制 + 装备 ---------------- */
  var TPL = [
    { id: 0, n: '步兵师', n_en: 'Infantry', q: 1.00, inf: 0.80, art: 0.15, arm: 0.05, cost: 0 },
    { id: 1, n: '机械化师', n_en: 'Motorized', q: 1.12, inf: 0.55, art: 0.25, arm: 0.20, cost: 90 },
    { id: 2, n: '装甲师', n_en: 'Panzer', q: 1.26, inf: 0.33, art: 0.14, arm: 0.53, cost: 160 }
  ];
  W.TPL = TPL;
  W.tplOf = function (n) { return TPL[(n && n.tplIdx) || 0] || TPL[0]; };

  /* 装备充盈度：0~1，缺装直接掉战力 */
  W.tplMul = function (n) {
    if (!n) return 1;
    var t = W.tplOf(n);
    var eq = n.eq === undefined ? 1 : clamp(n.eq, 0, 1.2);
    return t.q * (0.62 + 0.38 * eq);
  };

  W.setTpl = function (w, id, idx) {
    var n = w.nations[id];
    if (!n || !n.alive) return { ok: false, msg: '国家不存在' };
    idx = clamp(idx, 0, TPL.length - 1);
    var t = TPL[idx];
    var cost = t.cost * 0.6;
    if ((n.gold || 0) < cost) return { ok: false, msg: '金库不足，换装需 ' + Math.round(cost) + ' 金' };
    n.gold -= cost;
    n.tplIdx = idx;
    n.eq = Math.min(1.05, (n.eq === undefined ? 1 : n.eq) * 0.82);   /* 换装要重新补装 */
    return { ok: true, msg: n.name + ' 换装 ' + t.n };
  };

  /* ---------------- 2. 空海实体 ---------------- */
  /* 空军：战斗机 / 近距支援，按「战场方向」提供制空与支援 */
  W.buildAir = function (w, id, kind) {
    var n = w.nations[id];
    if (!n) return { ok: false, msg: '无此国' };
    var cost = kind === 'cas' ? 140 : 120;
    if ((n.gold || 0) < cost) return { ok: false, msg: '需要 ' + cost + ' 金' };
    n.gold -= cost;
    n.air = n.air || { f: 0, c: 0 };
    n.air[kind === 'cas' ? 'c' : 'f'] += 1;
    return { ok: true, msg: '空军扩编：' + (kind === 'cas' ? '近距支援机' : '战斗机') + ' +1' };
  };

  W.buildShip = function (w, id, kind) {
    var n = w.nations[id];
    if (!n) return { ok: false, msg: '无此国' };
    var cost = kind === 'bb' ? 260 : 150;
    if ((n.gold || 0) < cost) return { ok: false, msg: '需要 ' + cost + ' 金' };
    n.gold -= cost;
    n.navy = n.navy || { dd: 0, bb: 0 };
    n.navy[kind === 'bb' ? 'bb' : 'dd'] += 1;
    return { ok: true, msg: '海军扩编：' + (kind === 'bb' ? '主力舰' : '驱逐舰') + ' +1' };
  };

  W.airPower = function (n) { return n && n.air ? (n.air.f || 0) * 1.0 + (n.air.c || 0) * 0.6 : 0; };
  W.navyPower = function (n) { return n && n.navy ? (n.navy.dd || 0) * 1.0 + (n.navy.bb || 0) * 2.2 : 0; };

  W.airMul = function (w, a, b) {
    var pa = W.airPower(a), pb = W.airPower(b);
    if (pa + pb <= 0) return 1;
    var r = (pa - pb) / (pa + pb);
    return clamp(1 + r * 0.22, 0.72, 1.34);
  };

  /* 制空权标签，给 UI 用 */
  W.airText = function (w, id) {
    var n = w.nations[id];
    if (!n) return '—';
    var mine = W.airPower(n), hostile = 0;
    W.enemiesOf(w, id).forEach(function (e) { var x = w.nations[e]; if (x) hostile += W.airPower(x); });
    if (mine + hostile <= 0) return '无航空兵';
    var r = mine / (mine + hostile);
    return r > 0.62 ? '掌握制空' : r > 0.42 ? '争夺制空' : '丧失制空';
  };

  /* ---------------- 3. 国策树 ---------------- */
  var FOCUS = {
    axis: [
      { id: 'rearm', n: '重整军备', n_en: 'Rearmament', c: 50, e: { mil: 1 } },
      { id: 'autobahn', n: '高速公路网', n_en: 'Autobahn', c: 45, e: { civ: 1 }, req: ['rearm'] },
      { id: 'panzer', n: '装甲兵学说', n_en: 'Panzer Doctrine', c: 55, e: { army: 1200 }, req: ['rearm'] },
      { id: 'luft', n: '空军扩张', n_en: 'Luftwaffe', c: 50, e: { air: 1 }, req: ['rearm'] },
      { id: 'anschluss', n: '索取但泽', n_en: 'Demand Danzig', c: 60, e: { claim: 'PL', war: 'PL' }, req: ['rearm'] },
      { id: 'sudet', n: '巴尔干行动', n_en: 'Balkan Campaign', c: 65, e: { claim: 'RO', war: 'RO' }, req: ['anschluss'] },
      { id: 'blitz', n: '闪击战', n_en: 'Blitzkrieg', c: 70, e: { army: 2000, pp: 40 }, req: ['panzer'] },
      { id: 'total', n: '总体战', n_en: 'Total War', c: 80, e: { mil: 2, pp: 60 }, req: ['blitz'] }
    ],
    allied: [
      { id: 'navy', n: '海军优先', n_en: 'Naval Priority', c: 50, e: { navy: 1 } },
      { id: 'radar', n: '雷达网', n_en: 'Radar Net', c: 45, e: { air: 1 }, req: ['navy'] },
      { id: 'lend', n: '租借法案', n_en: 'Lend-Lease', c: 55, e: { civ: 1, pp: 30 }, req: ['navy'] },
      { id: 'bomber', n: '战略轰炸', n_en: 'Strategic Bombing', c: 55, e: { air: 1 }, req: ['radar'] },
      { id: 'convoys', n: '护航体系', n_en: 'Convoy System', c: 55, e: { navy: 2 }, req: ['navy'] },
      { id: 'dunkirk', n: '敦刻尔克精神', n_en: 'Dunkirk Spirit', c: 60, e: { army: 1500, pp: 30 }, req: ['convoys'] },
      { id: 'overlord', n: '第二战场', n_en: 'Second Front', c: 80, e: { army: 3000, navy: 1 }, req: ['dunkirk', 'bomber'] }
    ],
    comintern: [
      { id: 'five', n: '五年计划', n_en: 'Five-Year Plan', c: 50, e: { civ: 2 } },
      { id: 'heavy', n: '重工业转移', n_en: 'Heavy Industry', c: 55, e: { mil: 1 }, req: ['five'] },
      { id: 'deep', n: '纵深防御', n_en: 'Defense in Depth', c: 50, e: { army: 1500 }, req: ['five'] },
      { id: 't34', n: '新式战车', n_en: 'New Tank', c: 55, e: { army: 800 }, req: ['heavy'] },
      { id: 'partisan', n: '敌后游击', n_en: 'Partisans', c: 50, e: { pp: 50 }, req: ['deep'] },
      { id: 'counter', n: '大反攻', n_en: 'Great Counteroffensive', c: 80, e: { army: 3000, pp: 60 }, req: ['t34', 'partisan'] }
    ],
    neutral: [
      { id: 'trade', n: '平衡贸易', n_en: 'Balanced Trade', c: 45, e: { civ: 1 } },
      { id: 'fort', n: '边境要塞', n_en: 'Border Forts', c: 45, e: { army: 900 }, req: ['trade'] },
      { id: 'arms', n: '军火出口', n_en: 'Arms Exports', c: 50, e: { mil: 1, pp: 20 }, req: ['trade'] },
      { id: 'mob', n: '有限动员', n_en: 'Limited Mobilization', c: 55, e: { army: 1200 }, req: ['fort'] },
      { id: 'arb', n: '武装中立', n_en: 'Armed Neutrality', c: 70, e: { pp: 80, army: 1200 }, req: ['mob', 'arms'] }
    ]
  };
  W.FOCUS = FOCUS;

  W.focusTree = function (w, id) {
    var n = w.nations[id];
    if (!n) return [];
    var side = n.side || 'neutral';
    return FOCUS[side] || FOCUS.neutral;
  };

  W.focusPick = function (w, id, fid) {
    var n = w.nations[id];
    if (!n) return { ok: false, msg: '无此国' };
    var tree = W.focusTree(w, id);
    var node = tree.filter(function (x) { return x.id === fid; })[0];
    if (!node) return { ok: false, msg: '没有这条国策' };
    var done = (n.focus && n.focus.done) || [];
    if (done.indexOf(fid) >= 0) return { ok: false, msg: '已经完成' };
    var req = node.req || [];
    for (var i = 0; i < req.length; i++) if (done.indexOf(req[i]) < 0) return { ok: false, msg: '前置国策未完成' };
    n.focus = n.focus || { cur: null, prog: 0, done: [] };
    n.focus.cur = fid; n.focus.prog = 0;
    return { ok: true, msg: '开始国策：' + node.n };
  };

  function applyFocus(w, n, node) {
    var e = node.e || {};
    if (e.pp) n.pp = (n.pp || 0) + e.pp;
    if (e.mil) n.mil = (n.mil || 0) + e.mil;
    if (e.civ) n.civ = (n.civ || 0) + e.civ;
    if (e.army) n.reserve = (n.reserve || 0) + e.army;
    if (e.air) { n.air = n.air || { f: 0, c: 0 }; n.air.f += 2 * e.air; }
    if (e.navy) { n.navy = n.navy || { dd: 0, bb: 0 }; n.navy.dd += 2 * e.navy; }
    if (e.claim) {
      var target = w.nations[e.claim];
      if (target && target.alive) {
        n.justify = Math.max(n.justify || 0, 8);
        W.log(w, n.name + ' 对 ' + target.name + ' 提出领土要求', 'war');
      }
    }
    if (e.war) {
      var t2 = w.nations[e.war];
      if (t2 && t2.alive && !W.atWar(w, n.id, t2.id)) {
        W.setWar(w, n.id, t2.id);
      }
    }
    W.log(w, n.name + ' 完成国策：' + node.n, 'peace');
  }

  /* ---------------- 4. 事件链 ---------------- */
  var CHAIN = [
    {
      id: 'danzig', era: 'ww2', involve: ['DE','PL','GB','FR'], from: 120, to: 260, once: true,
      cond: function (w) { return w.nations.DE && w.nations.DE.alive && w.nations.PL && w.nations.PL.alive && !W.atWar(w, 'DE', 'PL'); },
      t: '但泽危机', b: '德国要求波兰交出但泽走廊，英法已给出保证。',
      o: [
        { l: '强硬拒绝（紧张度 +12）', f: function (w) { w.tension = clamp((w.tension || 0) + 12, 0, 100); W.log(w, '但泽危机：波兰拒绝让步，欧洲局势紧张', 'war'); } },
        { l: '接受割让（德国获得走廊）', f: function (w) { w.tension = clamp((w.tension || 0) + 4, 0, 100); var p2 = w.nations.PL; if (p2) p2.eq = Math.max(0.5, (p2.eq || 1) - 0.08); W.log(w, '但泽危机：波兰让步，德国取得走廊', 'peace'); } }
      ]
    },
    {
      id: 'lend', era: 'ww2', involve: ['US','EN'], from: 180, to: 400, once: true,
      cond: function (w) { return w.nations.US && w.nations.US.alive && (w.tension || 0) > 25; },
      t: '租借法案', b: '英国请求美国以租借方式提供军火与物资。',
      o: [
        { l: '通过租借法案（盟军补给 +）', f: function (w) { ['EN', 'SU', 'FR'].forEach(function (k) { var n = w.nations[k]; if (n && n.alive) { n.gold += 200; n.eq = Math.min(1.1, (n.eq || 1) + 0.06); } }); W.log(w, '租借法案通过，盟军补给改善', 'peace'); } },
        { l: '保持中立（美国经济 +）', f: function (w) { var n = w.nations.US; if (n) n.gold += 300; W.log(w, '租借法案搁置，美国继续中立贸易', 'info'); } }
      ]
    },
    {
      id: 'barbarosa', era: 'ww2', involve: ['DE','SU'], from: 300, to: 620, once: true,
      cond: function (w) { return w.nations.DE && w.nations.DE.alive && w.nations.SU && w.nations.SU.alive && !W.atWar(w, 'DE', 'SU'); },
      t: '巴巴罗萨计划', b: '东线集结完成，是否撕毁互不侵犯条约，全线进攻苏联？',
      o: [
        { l: '发动进攻（东线开战，苏联准备不足）', f: function (w) { W.setWar(w, 'DE', 'SU'); var s = w.nations.SU; if (s) { s.eq = Math.max(0.55, (s.eq || 1) - 0.25); s.morale = 0.35; } W.log(w, '巴巴罗萨：德军全线入侵苏联', 'war'); } },
        { l: '继续拖延（苏联加强防线）', f: function (w) { var s = w.nations.SU; if (s) { s.fortBonus = 0.12; } W.log(w, '东线暂缓，苏联加紧构筑防线', 'info'); } }
      ]
    },
    {
      id: 'pearl', era: 'ww2', involve: ['JP','US'], from: 380, to: 700, once: true,
      cond: function (w) { return w.nations.JP && w.nations.JP.alive && w.nations.US && w.nations.US.alive && !W.atWar(w, 'JP', 'US'); },
      t: '珍珠港', b: '日本联合舰队接近夏威夷，是否先发制人？',
      o: [
        { l: '偷袭珍珠港（美国参战）', f: function (w) { W.setWar(w, 'JP', 'US'); var u = w.nations.US; if (u) { u.eq = Math.max(0.6, (u.eq || 1) - 0.12); u.morale = 0.62; } W.log(w, '珍珠港事件：美国对日宣战', 'war'); } },
        { l: '暂缓行动（美日维持和平）', f: function (w) { var u = w.nations.US; if (u) u.pp = (u.pp || 0) + 30; W.log(w, '日本暂缓南进，太平洋暂时平静', 'info'); } }
      ]
    },
    {
      id: 'stalingrad', era: 'ww2', involve: ['DE','SU'], from: 620, to: 1000, once: true,
      cond: function (w) { return W.atWar(w, 'DE', 'SU') && (w.day > 620); },
      t: '斯大林格勒', b: '第六集团军在斯大林格勒被合围，是否允许突围？',
      o: [
        { l: '死守（德军损耗）', f: function (w) { var d = w.nations.DE; if (d) { d.reserve = Math.max(0, (d.reserve || 0) * 0.88); d.morale = clamp((d.morale || 0.5) - 0.12, 0, 1); } W.log(w, '斯大林格勒：第六集团军被歼灭', 'war'); } },
        { l: '突围（保存兵力，弃守阵地）', f: function (w) { var d = w.nations.DE; if (d) { d.reserve = Math.max(0, (d.reserve || 0) * 0.95); } W.log(w, '斯大林格勒：德军突围撤退', 'info'); } }
      ]
    },
    {
      id: 'overlord', era: 'ww2', involve: ['EN','US','DE'], from: 800, to: 1400, once: true,
      cond: function (w) { return W.atWar(w, 'GB', 'DE') && (w.day > 800); },
      t: '诺曼底登陆', b: '盟军集结完毕，是否在法国北部开辟第二战场？',
      o: [
        { l: '发起登陆（西线开辟）', f: function (w) { var e = w.nations.EN; if (e) { e.armyBonus = 0.1; e.pp = (e.pp || 0) + 20; } W.log(w, '诺曼底登陆：第二战场开辟', 'war'); } },
        { l: '继续空袭（轰炸德国工业）', f: function (w) { var d = w.nations.DE; if (d) { d.gold = Math.max(0, (d.gold || 0) - 150); } W.log(w, '盟军持续战略轰炸，德国工业受损', 'info'); } }
      ]
    }
  ];
  W.CHAIN = CHAIN;

  /* 事件链每日检查；玩家相关弹窗，其余自动选第一项 */
  function chainTick(w) {
    if (!w.chainDone) w.chainDone = {};
    for (var i = 0; i < CHAIN.length; i++) {
      var c = CHAIN[i];
      if (w.chainDone[c.id]) continue;
      if (w.era !== c.era) continue;
      if (w.day < c.from || w.day > c.to) continue;
      var ok = false;
      try { ok = c.cond(w); } catch (e) { ok = false; }
      if (!ok) continue;
      w.chainDone[c.id] = w.day;
      if (w.player && c.involve && c.involve.indexOf(w.player) >= 0) {
        var dynEvt = { dyn: { t: c.t, b: c.b, o: c.o.map(function (o2) { return { l: o2.l }; }), id: c.id } };
        if (w.pendingEvt) { w.evtQueue = w.evtQueue || []; w.evtQueue.push(dynEvt); }
        else w.pendingEvt = dynEvt;
      } else {
        /* AI 自动结算：按强弱择机 */
        try { c.o[Math.random() < 0.5 ? 0 : 1].f(w); } catch (e2) { }
      }
    }
  }

  W.resolveDyn = function (w, idx) {
    var p = w.pendingEvt && w.pendingEvt.dyn;
    if (!p) return null;
    var c = CHAIN.filter(function (x) { return x.id === p.id; })[0];
    var op = c && c.o[idx];
    if (op && op.f) { try { op.f(w); } catch (e) { } }
    w.pendingEvt = (w.evtQueue && w.evtQueue.length) ? w.evtQueue.shift() : null;
    return { msg: op ? op.l : '事件已结算' };
  };

  /* ---------------- 5. 真迷雾 ---------------- */
  /* 玩家只看得见自家/盟友/近邻/空中侦察圈；其余按「敌方轮廓」显示 */
  W.fogUpdate = function (w) {
    if (!w || !w.player) return;
    var p = w.player, seen = w.seen || (w.seen = []);
    seen.length = 0;
    var AP = w.adjP || [];
    var hops = 2 + (W.airPower(w.nations[p] || {}) > 6 ? 1 : 0);
    for (var i = 0; i < w.feats.length; i++) {
      var o = w.feats[i].own;
      if (o === p || (o && W.alliedOr(w, p, o))) seen.push(i);
    }
    /* 从自家边缘向外扩 hops 跳，看得见相邻的敌国省 */
    var frontier = seen.slice(), depth = {};
    for (var f0 = 0; f0 < frontier.length; f0++) depth[frontier[f0]] = 0;
    for (var h = 0; h < hops; h++) {
      var next = [];
      for (var k = 0; k < frontier.length; k++) {
        var cur = frontier[k], nb = AP[cur] || [];
        for (var j = 0; j < nb.length; j++) {
          var x = nb[j];
          if (depth[x] === undefined) { depth[x] = h + 1; next.push(x); seen.push(x); }
        }
      }
      frontier = next;
    }
  };

  W.alliedOr = function (w, a, b) {
    if (!a || !b) return false;
    if (a === b) return true;
    if (w.allies && (w.allies[a + '|' + b] || w.allies[b + '|' + a])) return true;
    return false;
  };

  W.isFogged = function (w, idx) {
    if (!w.fogOn || !w.player) return false;
    var f = w.feats[idx];
    if (!f || !f.own) return false;
    if (f.own === w.player || W.alliedOr(w, w.player, f.own)) return false;
    return !(w.seen && w.seen.indexOf(idx) >= 0);
  };

  /* ---------------- 6. 每日推进 ---------------- */
  var t63 = W.tick;
  W.tick = function (w) {
    if (!w || w.over) { t63(w); return; }
    var day = w.day;
    t63(w);

    var pn = w.player ? w.nations[w.player] : null;

    Object.keys(w.nations).forEach(function (k) {
      var n = w.nations[k];
      if (!n || !n.alive) return;
      var warNow = W.enemiesOf(w, k).length > 0;

      /* 装备：军工产线每天补装 */
      var mil = 1 + (n.cab ? n.cab.mil * 0.25 : 0) + (n.mil || 0) * 0.2;
      n.eq = clamp((n.eq === undefined ? 1 : n.eq) + (warNow ? 0.006 : 0.004) * mil, 0, 1.1);
      if (warNow) n.eq = Math.max(0.3, n.eq - (n.fightingNow ? 0.002 : 0));

      /* 空军损耗：交战方每月掉 1~3% */
      if (warNow && n.air) {
        if (day % 30 === 3) {
          n.air.f = Math.max(0, Math.round((n.air.f || 0) * (0.97 + Math.random() * 0.02)));
          n.air.c = Math.max(0, Math.round((n.air.c || 0) * (0.97 + Math.random() * 0.02)));
        }
      }
      /* 海军即航运力：封锁/交战掉船 */
      if (n.navy) {
        if (warNow && day % 60 === 5) n.navy.dd = Math.max(0, (n.navy.dd || 0) - Math.round(Math.random() * 1));
        n.ships = Math.round(W.navyPower(n) * 2.5);
      }

      /* 国策推进 */
      if (n.focus && n.focus.cur) {
        var tree = W.focusTree(w, k);
        var node = tree.filter(function (x) { return x.id === n.focus.cur; })[0];
        if (!node) { n.focus = { cur: null, prog: 0, done: [] }; }
        else {
          var speed = 1 + (n.cab ? n.cab.dip * 0.1 : 0) + (n.pp && n.pp > 60 ? 0.1 : 0);
          n.focus.prog += speed;
          if (n.focus.prog >= node.c) {
            n.focus.done = (n.focus.done || []).concat([node.id]);
            n.focus.cur = null; n.focus.prog = 0;
            try { applyFocus(w, n, node); } catch (e) { }
          }
        }
      }
    });

    /* 事件链 */
    if (day % 10 === 0) { try { chainTick(w); } catch (e) { } }

    /* 迷雾每 3 天刷新一次 */
    if (w.fogOn && (day % 3 === 0 || day === 1)) { try { W.fogUpdate(w); } catch (e) { } }
  };

  /* ---------------- 7. init / 存档 ---------------- */
  var i63 = W.init;
  W.init = function (era, player) {
    var w = i63(era, player);
    if (!w) return w;
    w.fogOn = true;
    w.chainDone = {};
    w.seen = [];
    Object.keys(w.nations).forEach(function (k) {
      var n = w.nations[k];
      if (!n) return;
      n.tplIdx = 0;
      n.eq = 1;
      n.mil = n.mil || 0;
      n.civ = n.civ || 0;
      var scale = Math.max(1, Math.round((n.troops || 800) / 700));
      n.air = { f: scale + 1, c: Math.round(scale * 0.6), luft: 0 };
      n.navy = { dd: Math.round((n.ships || 0) * 0.8) + 2, bb: Math.max(0, Math.round((n.ships || 0) / 6)) };
      n.focus = { cur: null, prog: 0, done: [] };
      /* 阵营：按开局同盟关系粗分，供国策树使用 */
      n.side = n.side || 'neutral';
    });
    /* 阵营归并：与轴心/盟约主要国家同盟的算一边 */
    function sideOf(wx, id, depth) {
      var n = wx.nations[id];
      if (!n) return 'neutral';
      if (n.side === 'axis' || n.side === 'allied' || n.side === 'comintern') return n.side;
      return null;
    }
    var SEED = { DE: 'axis', IT: 'axis', JP: 'axis', GB: 'allied', FR: 'allied', US: 'allied', SU: 'comintern', CN: 'allied', PL: 'allied', FI: 'axis', RO: 'axis', HU: 'axis', ES: 'neutral', TR: 'neutral', SE: 'neutral', CH: 'neutral' };
    Object.keys(SEED).forEach(function (k) { if (w.nations[k]) w.nations[k].side = SEED[k]; });
    w.seen = [];
    try { W.fogUpdate(w); } catch (e) { }
    return w;
  };

  var s63 = W.serialize;
  W.serialize = function (w) {
    var s = s63(w);
    var o = {};
    Object.keys(w.nations).forEach(function (k) {
      var n = w.nations[k];
      o[k] = [n.tplIdx || 0, +(n.eq || 1).toFixed(2), n.focus ? n.focus.cur : null, n.focus ? n.focus.prog : 0, (n.focus && n.focus.done) || [], n.mil || 0, n.civ || 0, n.side || 'neutral', n.air || null, n.navy || null];
    });
    s.v63 = { fog: !!w.fogOn, chain: w.chainDone || {}, n: o };
    return s;
  };

  var r63 = W.restore;
  W.restore = function (save) {
    var w = r63(save);
    if (!w) return w;
    var v = save && save.v63;
    if (v) {
      w.fogOn = !!v.fog;
      w.chainDone = v.chain || {};
      Object.keys(v.n || {}).forEach(function (k) {
        var n = w.nations[k], a = v.n[k];
        if (!n || !a) return;
        n.tplIdx = a[0]; n.eq = a[1]; n.focus = { cur: a[2], prog: a[3], done: a[4] || [] };
        n.mil = a[5]; n.civ = a[6]; n.side = a[7]; n.air = a[8] || n.air; n.navy = a[9] || n.navy;
      });
    }
    try { W.fogUpdate(w); } catch (e) { }
    return w;
  };

  if (typeof window !== 'undefined') {
    window.__t63 = { tpl: TPL, focus: FOCUS, chain: CHAIN };
  }
})();

/* ============ v6.6 第二轮：营槽编制 / 进攻计划 / 建设队列 ============ */
(function () {
  'use strict';
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  var BAT = [
    { id: 'inf', n: '步兵营', n_en: 'Infantry', soft: 8, hard: 2, def: 7, brk: 2, cost: 40, d: '便宜、能守' },
    { id: 'art', n: '炮兵营', n_en: 'Artillery', soft: 12, hard: 3, def: 4, brk: 4, cost: 80, d: '软攻最高' },
    { id: 'arm', n: '装甲营', n_en: 'Armor', soft: 6, hard: 12, def: 6, brk: 12, cost: 140, d: '硬攻与突破' },
    { id: 'mot', n: '摩托营', n_en: 'Motorized', soft: 9, hard: 4, def: 6, brk: 6, cost: 70, d: '速度均衡' },
    { id: 'aa', n: '防空营', n_en: 'AA', soft: 4, hard: 6, def: 8, brk: 3, cost: 60, d: '防御与防空' },
    { id: 'eng', n: '工兵营', n_en: 'Engineer', soft: 2, hard: 1, def: 6, brk: 3, cost: 50, d: '攻坚与要塞' }
  ];
  var BASE = [4, 2, 0, 1, 0, 0];
  var SLOTS = 9;
  W.BAT = BAT;
  W.BAT_SLOTS = SLOTS;
  W.BAT_BASE = BASE;

  function norm(a) {
    var r = BASE.slice();
    if (a && a.length === 6) {
      for (var i = 0; i < 6; i++) r[i] = Math.max(0, Math.min(SLOTS, Math.round(+a[i] || 0)));
    }
    return r;
  }
  W.batOf = function (n) { return norm(n && n.bat); };
  W.batUsed = function (n) { return W.batOf(n).reduce(function (s, v) { return s + v; }, 0); };
  W.batTotals = function (arr) {
    var a = norm(arr), t = { soft: 0, hard: 0, def: 0, brk: 0, used: 0 };
    for (var i = 0; i < 6; i++) {
      t.soft += BAT[i].soft * a[i]; t.hard += BAT[i].hard * a[i];
      t.def += BAT[i].def * a[i]; t.brk += BAT[i].brk * a[i]; t.used += a[i];
    }
    return t;
  };
  function score(t) { return t.soft * 0.9 + t.hard * 1.1 + t.def * 0.75 + t.brk * 1.0; }
  W.batRatio = function (n) {
    return score(W.batTotals(W.batOf(n))) / Math.max(1, score(W.batTotals(BASE)));
  };
  W.batMul = function (n) {
    if (!n) return 1;
    return clamp(1 + (W.batRatio(n) - 1) * 0.6, 0.8, 1.3);
  };

  /* 营槽并入师战力：模板倍率 × 营槽倍率 */
  var tplMul0 = W.tplMul;
  W.tplMul = function (n) { return tplMul0(n) * W.batMul(n); };

  W.setBat = function (w, id, arr) {
    var n = w.nations[id];
    if (!n || !n.alive) return { ok: false, msg: '国家不存在' };
    var old = W.batOf(n), neu = norm(arr);
    if (neu.reduce(function (s, v) { return s + v; }, 0) > SLOTS) return { ok: false, msg: '营槽最多 9 格' };
    var cost = 0, i;
    for (i = 0; i < 6; i++) {
      if (neu[i] > old[i]) cost += (neu[i] - old[i]) * BAT[i].cost;
      else if (neu[i] < old[i]) cost -= Math.round((old[i] - neu[i]) * BAT[i].cost * 0.5);
    }
    if (cost > 0 && (n.gold || 0) < cost) return { ok: false, msg: '金库不足，整编需要 ' + cost + ' 金' };
    n.gold = (n.gold || 0) - cost;
    n.bat = neu;
    var t = W.batTotals(neu);
    var txt = BAT.map(function (b, k) { return neu[k] ? b.n.replace('营', '') + neu[k] : null; }).filter(Boolean).join(' · ');
    W.log(w, n.name + ' 整编：' + (txt || '空编') + '（' + t.used + '/9 格）', 'info');
    return { ok: true, msg: cost > 0 ? '整编完成（-' + cost + ' 金）' : cost < 0 ? '整编完成（退 ' + (-cost) + ' 金）' : '编制未变' };
  };

  /* ---------- 进攻计划：标记一国，每天 +5%，3 天封顶 +15% ---------- */
  W.planOf = function (w, id) {
    var n = w.nations[id];
    if (!n || !n.plan) return null;
    var t = w.nations[n.plan.t];
    return t && t.alive ? n.plan : null;
  };
  W.planPct = function (w, id) {
    var p = W.planOf(w, id);
    return p ? Math.min(3, p.d || 0) * 5 : 0;
  };
  W.planMul = function (w, a, b) {
    var p = W.planOf(w, a);
    return p && p.t === b ? 1 + W.planPct(w, a) / 100 : 1;
  };
  W.planSet = function (w, id, t) {
    var n = w.nations[id], o = w.nations[t];
    if (!n || !o || !o.alive) return { ok: false, msg: '目标不存在' };
    if (id === t) return { ok: false, msg: '不能计划打自己' };
    n.plan = { t: t, d: 0 };
    W.log(w, n.name + ' 参谋部开始筹划对 ' + o.name + ' 的攻势', 'info');
    return { ok: true, msg: '已标记 ' + o.name + '，3 天后进攻 +15%' };
  };
  W.planClear = function (w, id) {
    var n = w.nations[id];
    if (!n || !n.plan) return { ok: false, msg: '还没有计划' };
    n.plan = null;
    return { ok: true, msg: '计划已取消' };
  };

  /* ---------- 建设队列：先付钱，再按天推进 ---------- */
  var BDAYS = { farm: 3, shop: 4, fort: 5, market: 4, school: 5, port: 6, watch: 3 };
  W.BUILD_DAYS = BDAYS;
  W.build = function (world, id, fid, type) {
    var n = world.nations[id];
    var f = featByFid(world, fid);
    if (!n || !f) return { ok: false, msg: '目标不存在' };
    if (!W.BUILD[type]) return { ok: false, msg: '未知建筑' };
    if (f.own !== id) return { ok: false, msg: '不是你的省份' };
    var bs = provBS(f);
    if (bs.indexOf(type) >= 0) return { ok: false, msg: '这里已经有' + W.BUILD[type].n };
    if (bs.length >= W.buildSlots(f)) return { ok: false, msg: '建设槽已满（' + W.buildSlots(f) + ' 格）' };
    if (type === 'port' && !W.isCoastal(world, f.i)) return { ok: false, msg: '内陆省不能建港口' };
    n.bq = n.bq || [];
    var qsame = n.bq.filter(function (q) { return q.f === String(f.i); });
    if (qsame.some(function (q) { return q.t === type; })) return { ok: false, msg: '这个建筑已经在队列里' };
    if (qsame.length >= 3) return { ok: false, msg: '本省排队已满（3 项），等前面建完再加' };
    if (bs.length + qsame.length >= W.buildSlots(f)) return { ok: false, msg: '建设槽不足：已有 ' + bs.length + ' 栋，排队 ' + qsame.length + ' 项' };
    var cost = W.buildCost(world, type);
    if ((n.gold || 0) < cost) return { ok: false, msg: '金库不足，需要 ' + cost + ' 金' };
    n.gold -= cost;
    var days = BDAYS[type] || 4;
    n.bq.push({ t: type, f: String(f.i), left: days, total: days });
    var pos = qsame.length + 1;
    W.log(world, n.name + ' 在 ' + (f.z || '边境') + (pos > 1 ? ' 排入' : ' 开工') + W.BUILD[type].n + '（' + days + ' 天）', 'info');
    return { ok: true, msg: pos > 1 ? ('已排入建设队列第 ' + pos + ' 项：' + W.BUILD[type].n + '，' + days + ' 天（-' + cost + ' 金）') : ('已开工 ' + W.BUILD[type].n + '，' + days + ' 天建成（-' + cost + ' 金）') };
  };

  W.queueTick = function (w) {
    Object.keys(w.nations).forEach(function (k) {
      var n = w.nations[k];
      if (!n || !n.alive) return;
      if (n.plan) {
        var tt = w.nations[n.plan.t];
        if (!tt || !tt.alive) n.plan = null;
        else n.plan.d = Math.min(3, (n.plan.d || 0) + 1);
      }
      if (!n.bq || !n.bq.length) return;

      // 失省/叛变：取消该省全部排队，退回一半费用
      var live = [];
      for (var a = 0; a < n.bq.length; a++) {
        var qa = n.bq[a];
        var fa = featByFid(w, qa.f);
        if (!fa || fa.own !== n.id) {
          n.gold = (n.gold || 0) + Math.round(W.buildCost(w, qa.t) * 0.5);
          W.log(w, n.name + ' 失去 ' + (fa ? (fa.z || '省份') : '目标省') + '，取消' + W.BUILD[qa.t].n + '并退回半价', 'warn');
          continue;
        }
        live.push(qa);
      }
      n.bq = live;
      if (!n.bq.length) return;

      // 同一省只推进队首；后面的项目排队等待
      var active = {}, done = [];
      for (var i = 0; i < n.bq.length; i++) {
        var q = n.bq[i];
        if (active[q.f]) continue;
        active[q.f] = 1;
        q.left = (q.left || 0) - 1;
        if (q.left > 0) continue;
        var f = featByFid(w, q.f);
        if (f && f.own === n.id && provBS(f).indexOf(q.t) < 0) {
          var bs = provBS(f);
          if (bs.length < W.buildSlots(f)) {
            bs.push(q.t);
            if (!f.b) f.b = q.t === 'farm' ? 1 : q.t === 'shop' ? 2 : q.t === 'fort' ? 3 : q.t === 'market' ? 4 : q.t === 'school' ? 5 : q.t === 'port' ? 6 : 7;
            if (q.t === 'shop') n.buildShop = (n.buildShop || 0) + 1;
            if (q.t === 'farm') n.buildFarm = (n.buildFarm || 0) + 1;
            if (q.t === 'market') n.buildMarket = (n.buildMarket || 0) + 1;
            if (q.t === 'school') n.buildSchool = (n.buildSchool || 0) + 1;
            W.log(w, n.name + ' 在 ' + (f.z || '边境') + ' 建成' + W.BUILD[q.t].n, 'info');
            W.invalidateProvTotals(n);
          }
        }
        done.push(i);
      }
      for (var d = done.length - 1; d >= 0; d--) n.bq.splice(done[d], 1);
    });
  };

  var tick0 = W.tick;
  W.tick = function (world) {
    tick0(world);
    if (world && !world.over) { try { W.queueTick(world); } catch (e) { } }
  };

  /* 战场里吃计划加成 */
  if (typeof resolveBattleHook === 'undefined') { /* 占位，实际加成在 resolveBattle 内联 */ }

  /* ---------- 存档：v64 扩营槽 / 计划 / 队列 ---------- */
  var s64 = W.serialize;
  W.serialize = function (w) {
    var s = s64(w);
    var o = {};
    Object.keys(w.nations).forEach(function (k) {
      var n = w.nations[k];
      o[k] = {
        b: n.bat || null,
        p: n.plan ? [n.plan.t, n.plan.d || 0] : null,
        q: (n.bq || []).map(function (x) { return [x.t, x.f, x.left, x.total]; })
      };
    });
    s.v64 = { n: o };
    return s;
  };
  var r64 = W.restore;
  W.restore = function (save) {
    var w = r64(save);
    if (!w) return w;
    var v = save && save.v64;
    if (v && v.n) {
      Object.keys(v.n).forEach(function (k) {
        var n = w.nations[k], a = v.n[k];
        if (!n || !a) return;
        if (a.b) n.bat = a.b;
        if (a.p && w.nations[a.p[0]]) n.plan = { t: a.p[0], d: a.p[1] || 0 };
        if (a.q && a.q.length) n.bq = a.q.map(function (x) { return { t: x[0], f: x[1], left: x[2], total: x[3] }; });
      });
    }
    return w;
  };
})();

/* ============ v6.7 第三轮：战况推演 / 和谈条款 / AI 战略倾向 ============ */
(function () {
  'use strict';
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pk(a, b) { return a < b ? a + '|' + b : b + '|' + a; }

  /* ---------- 1. 逐日伤亡账本（只记玩家参与的仗） ---------- */
  W.casLog = function (w) {
    w.casLog = w.casLog || [];
    var last = w.casLog[w.casLog.length - 1];
    if (!last || last.d !== w.day) {
      last = { d: w.day, mine: 0, foe: 0, n: 0 };
      w.casLog.push(last);
      if (w.casLog.length > 90) w.casLog.splice(0, w.casLog.length - 90);
    }
    return last;
  };
  W.casNote = function (w, ao, bo, la, lb) {
    if (!w || !w.player) return;
    var rec = W.casLog(w);
    if (ao === w.player) { rec.mine += la; rec.foe += lb; rec.n++; }
    else if (bo === w.player) { rec.mine += lb; rec.foe += la; rec.n++; }
  };
  W.casSummary = function (w, days) {
    days = days || 30;
    var log = w.casLog || [], from = (w.day || 0) - days + 1;
    var mine = 0, foe = 0, battles = 0;
    log.forEach(function (r) { if (r.d >= from) { mine += r.mine; foe += r.foe; battles += r.n; } });
    return { mine: Math.round(mine), foe: Math.round(foe), battles: battles, ratio: foe > 0 ? mine / foe : 0 };
  };
  W.casSeries = function (w, days) {
    days = days || 30;
    var log = w.casLog || [], map = {}, out = [];
    log.forEach(function (r) { map[r.d] = r; });
    var end = w.day || 0;
    for (var d = end - days + 1; d <= end; d++) {
      var r = map[d];
      out.push({ d: d, mine: r ? r.mine : 0, foe: r ? r.foe : 0, n: r ? r.n : 0 });
    }
    return out;
  };

  /* ---------- 2. 和谈条款：赔款 / 多块割地 / 停战期 ---------- */
  W.peaceProb2 = function (w, a, b, gold, landCount, truce) {
    landCount = landCount || 0;
    var p = W.peaceProb(w, a, b, gold, landCount > 0 ? 1 : 0);
    if (landCount > 1) p -= 0.14 * (landCount - 1);
    if (truce) p += Math.min(0.12, truce / 900);
    return clamp(p, 0.02, 0.95);
  };
  W.negotiateDeal = function (w, a, b, opt) {
    opt = opt || {};
    if (!W.atWar(w, a, b)) return { ok: false, msg: '没有在交战' };
    var na = w.nations[a], nb = w.nations[b];
    if (!na || !nb) return { ok: false, msg: '国家不存在' };
    var gold = Math.max(0, Math.round(opt.gold || 0));
    var lands = (opt.lands || []).slice(0, 3);
    var truce = Math.max(0, Math.min(120, Math.round(opt.truce || 0)));
    var p = W.peaceProb2(w, a, b, gold, lands.length, truce);
    var pct = Math.round(p * 100);
    if (Math.random() > p) {
      var k0 = pk(a, b);
      w.rel[k0] = (w.rel[k0] || 0) - 15;
      return { ok: false, msg: '对方拒绝（成功率 ' + pct + '%）' };
    }
    if (gold > 0) {
      var pay = Math.min(gold, Math.round(nb.gold || 0));
      nb.gold = (nb.gold || 0) - pay;
      na.gold = (na.gold || 0) + pay;
      gold = pay;
    }
    var got = [];
    lands.forEach(function (fid) {
      var f = w.feats.filter(function (x) { return String(x.i) === String(fid) || String(x.f) === String(fid); })[0];
      if (f && f.own === b && nb.featCount > 1) {
        f.own = a; w.owners[f.f] = a; nb.featCount--; na.featCount++; f.b = 0; f.fort = 0;
        got.push(f.z || '一地');
      }
    });
    W.makePeace(w, a, b);
    if (truce > 0) w.truce = w.truce || {}, w.truce[pk(a, b)] = (w.day || 0) + truce;
    w.cnt.peace = (w.cnt.peace || 0) + 1;
    W.log(w, na.name + ' 与 ' + nb.name + ' 签订和约：' +
      (gold ? '赔款 ' + gold + ' 金 ' : '') + (got.length ? '割让 ' + got.join('、') + ' ' : '') +
      (truce ? '停战 ' + truce + ' 天' : ''), 'peace');
    return {
      ok: true,
      msg: '谈判成功（成功率 ' + pct + '%）：' +
        (gold ? '获赔 ' + gold + ' 金；' : '') + (got.length ? '割得 ' + got.join('、') + '；' : '') +
        (truce ? '停战 ' + truce + ' 天' : '')
    };
  };

  /* 停战期内 AI 不会开战；玩家可撕约，撕约清空停战并掉关系 */
  var setWar0 = W.setWar;
  W.setWar = function (w, a, b) {
    if (w && w.truce) {
      var k = pk(a, b), until = w.truce[k];
      if (until && (w.day || 0) < until) return false;
      if (until) delete w.truce[k];
    }
    return setWar0(w, a, b);
  };
  var decl0 = W.declareWar;
  W.declareWar = function (w, a, b) {
    var k = pk(a, b), saved = 0;
    if (w && w.truce && a === w.player) {
      var until = w.truce[k];
      if (until && (w.day || 0) < until) { saved = until; delete w.truce[k]; }
    }
    var ok = decl0(w, a, b);
    if (!ok && saved) w.truce[k] = saved;
    else if (ok && saved) {
      w.rel[k] = (w.rel[k] || 0) - 25;
      W.log(w, (w.nations[a] ? w.nations[a].name : a) + ' 撕毁停战协议', 'war');
    }
    return ok;
  };
  W.truceLeft = function (w, a, b) {
    if (!w.truce) return 0;
    var until = w.truce[pk(a, b)];
    return until && (w.day || 0) < until ? until - (w.day || 0) : 0;
  };

  /* ---------- 3. AI 战略倾向 ---------- */
  var FIXED = {
    DE: 'blitz', JP: 'blitz', IT: 'opp', SU: 'fort', CN: 'fort', FR: 'fort', PL: 'fort',
    GB: 'naval', US: 'naval', TR: 'opp', ES: 'opp', SE: 'fort', CH: 'fort', FI: 'fort',
    RO: 'opp', HU: 'opp', BR: 'opp', AR: 'opp', MX: 'opp', CA: 'naval', AU: 'naval', IN: 'fort'
  };
  W.stanceOf = function (n) {
    if (!n) return 'opp';
    if (n.stance) return n.stance;
    var id = n.id || '';
    n.stance = FIXED[id] || ((n.aggr || 0.3) > 0.5 ? 'blitz' : (n.featCount || 0) > 40 ? 'fort' : 'opp');
    return n.stance;
  };
  W.stanceText = function (n) {
    var st = W.stanceOf(n);
    return ({
      blitz: '闪击：主动找软柿子，开战门槛低',
      fort: '固守：不轻易开战，攒够 1.5 倍兵力才动',
      naval: '海权：偏好沿海与小国，少打陆上硬仗',
      opp: '投机：谁弱打谁，均势时观望'
    })[st] || '投机';
  };
  W.stanceName = function (n) {
    return ({ blitz: '闪击', fort: '固守', naval: '海权', opp: '投机' })[W.stanceOf(n)] || '投机';
  };
  var init0 = W.init;
  W.init = function (era, player) {
    var w = init0(era, player);
    if (w) Object.keys(w.nations).forEach(function (k) { W.stanceOf(w.nations[k]); });
    return w;
  };

  /* ---------- 4. 存档：伤亡账本 / 停战 ---------- */
  var s67 = W.serialize;
  W.serialize = function (w) {
    var s = s67(w);
    s.v67 = {
      cas: (w.casLog || []).slice(-90).map(function (r) { return [r.d, Math.round(r.mine), Math.round(r.foe), r.n]; }),
      truce: w.truce || {}
    };
    return s;
  };
  var r67 = W.restore;
  W.restore = function (save) {
    var w = r67(save);
    if (!w) return w;
    var v = save && save.v67;
    if (v) {
      w.casLog = (v.cas || []).map(function (x) { return { d: x[0], mine: x[1], foe: x[2], n: x[3] }; });
      w.truce = v.truce || {};
    }
    Object.keys(w.nations).forEach(function (k) { W.stanceOf(w.nations[k]); });
    return w;
  };
})();

/* ================= v6.8 系统版：生产队列 / 支援连 ================= */
(function () {
  'use strict';

  var K = {
    eq:    { n: '装备补给', n_en: 'Equipment', c: 90,  d: 5,  tag: '库存', st: 20, oil: 5,  food: 0 },
    inf:   { n: '步兵师',   n_en: 'Infantry',  c: 160, d: 8,  tag: '陆军', st: 15, oil: 0,  food: 25 },
    ship:  { n: '驱逐舰',   n_en: 'Destroyer', c: 150, d: 7,  tag: '海军', st: 45, oil: 15, food: 0 },
    plane: { n: '战斗机',   n_en: 'Fighter',   c: 120, d: 6,  tag: '空军', st: 30, oil: 20, food: 0 },
    fac:   { n: '工厂',     n_en: 'Factory',   c: 260, d: 10, tag: '工业', st: 60, oil: 0,  food: 0 }
  };
  W.PROD = K;
  W.PROD_MAX = 4;

  function initRes(w) {
    if (!w || !w.nations) return;
    Object.keys(w.nations).forEach(function (k) {
      var n = w.nations[k];
      if (!n || !n.alive) return;
      if (n.rSt === undefined) n.rSt = 80;
      if (n.rOil === undefined) n.rOil = 40;
      if (n.rFood === undefined) n.rFood = 80;
    });
  }
  W.prodRes = function (w, id) {
    var n = w && w.nations && w.nations[id];
    if (!n) return { steel: 0, oil: 0, food: 0 };
    return { steel: Math.round(n.rSt || 0), oil: Math.round(n.rOil || 0), food: Math.round(n.rFood || 0) };
  };

  function queueOf(w, id) {
    var n = w && w.nations && w.nations[id];
    if (!n) return [];
    if (!n.prodQ) n.prodQ = [];
    return n.prodQ;
  }
  W.prodQueue = function (w, id) { return queueOf(w, id).slice(); };

  W.enqueueProd = function (w, id, kind) {
    var n = w && w.nations && w.nations[id], k = K[kind];
    if (!n || !n.alive) return { ok: false, msg: '国家不存在' };
    if (!k) return { ok: false, msg: '没有这种生产项目' };
    if (kind === 'eq' && (n.eq === undefined ? 1 : n.eq) >= 1.08) {
      return { ok: false, msg: '装备库存已满（' + Math.round(Math.min(1.1, n.eq === undefined ? 1 : n.eq) * 100) + '%），先换装或消耗后再生产' };
    }
    if (queueOf(w, id).length >= W.PROD_MAX) return { ok: false, msg: '生产队列已满（最多 4 项）' };
    if ((n.gold || 0) < k.c) return { ok: false, msg: '金库不足，需要 ' + k.c + ' 金' };
    var needs = [];
    if ((n.rSt || 0) < (k.st || 0)) needs.push('钢 ' + (k.st || 0));
    if ((n.rOil || 0) < (k.oil || 0)) needs.push('油 ' + (k.oil || 0));
    if ((n.rFood || 0) < (k.food || 0)) needs.push('粮 ' + (k.food || 0));
    if (needs.length) return { ok: false, msg: '原料不足：需要 ' + needs.join(' / ') };
    n.gold -= k.c;
    n.rSt = (n.rSt || 0) - (k.st || 0);
    n.rOil = (n.rOil || 0) - (k.oil || 0);
    n.rFood = (n.rFood || 0) - (k.food || 0);
    n.prodQ.push({ k: kind, left: k.d, d: k.d });
    return { ok: true, msg: '已下单：' + k.n + '（' + k.d + ' 天，-' + k.c + ' 金）' };
  };

  W.cancelProd = function (w, id, i) {
    var n = w && w.nations && w.nations[id];
    if (!n || !n.prodQ || !n.prodQ[i]) return { ok: false, msg: '没有这项生产' };
    var it = n.prodQ[i], k = K[it.k];
    var refund = Math.round((k ? k.c : 0) * 0.6);
    n.gold = (n.gold || 0) + refund;
    n.rSt = (n.rSt || 0) + (k ? k.st : 0) * 0.5;
    n.rOil = (n.rOil || 0) + (k ? k.oil : 0) * 0.5;
    n.rFood = (n.rFood || 0) + (k ? k.food : 0) * 0.5;
    n.prodQ.splice(i, 1);
    return { ok: true, msg: '已取消，退回 ' + refund + ' 金和一半原料' };
  };

  function deliver(w, n, it) {
    var k = K[it.k] || { n: '装备' };
    if (it.k === 'eq') {
      n.eq = Math.min(1.15, (n.eq === undefined ? 1 : n.eq) + 0.12);
    } else if (it.k === 'inf') {
      var cnt = 0;
      for (var i = 0; i < w.armies.length; i++) if (w.armies[i].owner === n.id) cnt++;
      var men = Math.max(120, Math.round((n.maxT || 1200) * 0.2));
      if (cnt < (n.maxArmies || 3) && W.spawnArmy) {
        var a = W.spawnArmy(w, n, men);
        if (a) a.exp = 0.1;
      } else {
        n.reserve = Math.min((n.maxT || 1200) * 1.35, (n.reserve || 0) + men);
      }
    } else if (it.k === 'ship') {
      n.navy = n.navy || { dd: 0, bb: 0 };
      n.navy.dd = (n.navy.dd || 0) + 1;
    } else if (it.k === 'plane') {
      n.air = n.air || { f: 0, c: 0 };
      n.air.f = (n.air.f || 0) + 1;
    } else if (it.k === 'fac') {
      n.buildShop = (n.buildShop || 0) + 1;
      n.prod = (n.prod || 0) + 5;
      n.fac = (n.fac || 0) + 1;
    }
    W.log(w, n.name + ' 完成生产：' + k.n, 'info');
  }

  var i68 = W.init;
  W.init = function (era, player) {
    var w = i68(era, player);
    initRes(w);
    return w;
  };

  var tk68 = W.tick;
  W.tick = function (w) {
    if (!w || w.over) return tk68(w);
    tk68(w);
    if (w.over) return;
    var ids = Object.keys(w.nations);
    for (var i = 0; i < ids.length; i++) {
      var n = w.nations[ids[i]];
      if (!n || !n.alive) continue;
      /* 钢 / 油 / 粮：领土越大日产量越高，给生产队列当原料 */
      var fc = n.featCount || 1;
      n.rSt = Math.min(400, (n.rSt || 0) + 0.8 + fc * 0.16);
      n.rOil = Math.min(200, (n.rOil || 0) + 0.35 + fc * 0.05);
      n.rFood = Math.min(300, (n.rFood || 0) + 0.8 + fc * 0.3);
      if (!n.prodQ || !n.prodQ.length) continue;
      /* 严格串行：只有队首推进，完成后自动接下一项 */
      var it = n.prodQ[0];
      if (it.left > 0) it.left--;
      if (it.left <= 0) {
        deliver(w, n, it);
        n.prodQ.shift();
      }
    }
  };

  var s68 = W.serialize;
  W.serialize = function (w) {
    var o = s68(w);
    try {
      var qq = {}, rr = {};
      Object.keys(w.nations).forEach(function (k) {
        var n = w.nations[k];
        if (!n) return;
        if (n.prodQ && n.prodQ.length) {
          qq[k] = n.prodQ.map(function (x) { return { k: x.k, left: x.left, d: x.d }; });
        }
        rr[k] = [Math.round(n.rSt || 0), Math.round(n.rOil || 0), Math.round(n.rFood || 0)];
      });
      o.v68 = { q: qq, r: rr };
    } catch (e) { o.v68 = null; }
    return o;
  };

  var r68 = W.restore;
  W.restore = function (o) {
    var w = r68(o);
    if (w && o && o.v68 && o.v68.q) {
      Object.keys(o.v68.q).forEach(function (k) {
        var n = w.nations[k];
        if (n) n.prodQ = o.v68.q[k];
      });
    }
    if (w && o && o.v68 && o.v68.r) {
      Object.keys(o.v68.r).forEach(function (k) {
        var n = w.nations[k];
        if (!n || !o.v68.r[k]) return;
        n.rSt = o.v68.r[k][0] || 0;
        n.rOil = o.v68.r[k][1] || 0;
        n.rFood = o.v68.r[k][2] || 0;
      });
    }
    initRes(w);
    return w;
  };
})();


/* ================= v7.0 国家与战役版 ================= */
(function () {
  'use strict';

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function distLonLat(a, b) {
    var dlon = Math.abs(a[0] - b[0]);
    if (dlon > 180) dlon = 360 - dlon;
    var m = (a[1] + b[1]) * Math.PI / 360;
    return Math.hypot(dlon * Math.cos(m), a[1] - b[1]);
  }
  function clone(o) { try { return JSON.parse(JSON.stringify(o)); } catch (e) { return o; } }
  function nOf(w, id) { return w && w.nations ? w.nations[id] : null; }

  /* ---------- 国家理念 ---------- */
  var IDEAS = [
    { id: 'industry', n: '工业优先', d: '工厂产出 +15%，建设更快', icon: '工' },
    { id: 'science', n: '科学立国', d: '科技 +0.05，研究成本略降', icon: '科' },
    { id: 'mobil', n: '全民动员', d: '人力池增长 +25%', icon: '兵' },
    { id: 'trade', n: '自由贸易', d: '贸易路线 +1，关税收入 +50%', icon: '贸' },
    { id: 'army', n: '陆军传统', d: '师战力 +4%', icon: '陆' },
    { id: 'navy', n: '海权传统', d: '海军战力 +12%', icon: '海' },
    { id: 'air', n: '航空传统', d: '空军战力 +12%', icon: '空' },
    { id: 'stability', n: '社会稳定', d: '稳定 +8，镇压成本降低', icon: '稳' },
    { id: 'intel', n: '情报优先', d: '战场先手 +3%，伏击概率提升', icon: '情' },
    { id: 'resources', n: '资源自给', d: '钢/油/粮日产量 +15%', icon: '资' }
  ];
  W.IDEAS = IDEAS;

  function ideaById(id) {
    for (var i = 0; i < IDEAS.length; i++) if (IDEAS[i].id === id) return IDEAS[i];
    return null;
  }
  function hasIdea(n, id) { return !!(n && n.ideas && n.ideas.indexOf(id) >= 0); }

  W.ideaOffer = function (w, id) {
    var n = nOf(w, id);
    if (!n) return [];
    if (n.ideaOffer && n.ideaOffer.length) return n.ideaOffer.slice();
    var taken = n.ideas || [];
    var pool = IDEAS.filter(function (x) { return taken.indexOf(x.id) < 0; });
    if (!pool.length) return [];
    var seed = 0;
    (id || '').split('').forEach(function (c) { seed += c.charCodeAt(0); });
    seed += (w.day || 0) + (taken.length * 17);
    var out = [], step = 2 + (seed % 3);
    for (var i = 0; i < 3 && i < pool.length; i++) out.push(pool[(seed + i * step) % pool.length].id);
    if (out.length < 3) pool.forEach(function (x) { if (out.indexOf(x.id) < 0 && out.length < 3) out.push(x.id); });
    n.ideaOffer = out;
    return out.slice();
  };

  function applyIdea(n, id) {
    if (id === 'industry') n.ideaProd = (n.ideaProd || 0) + 0.15;
    if (id === 'science') { n.tech = (n.tech || 1) + 0.05; n.ideaTech = (n.ideaTech || 0) + 0.03; }
    if (id === 'mobil') n.ideaMp = (n.ideaMp || 0) + 0.25;
    if (id === 'trade') n.ideaTrade = (n.ideaTrade || 0) + 1;
    if (id === 'army') n.ideaArmy = (n.ideaArmy || 0) + 0.04;
    if (id === 'navy') n.ideaNavy = (n.ideaNavy || 0) + 0.12;
    if (id === 'air') n.ideaAir = (n.ideaAir || 0) + 0.12;
    if (id === 'stability') { n.stab = clamp((n.stab || 50) + 8, 0, 100); n.ideaStab = (n.ideaStab || 0) + 0.05; }
    if (id === 'intel') n.ideaIntel = (n.ideaIntel || 0) + 0.03;
    if (id === 'resources') n.ideaRes = (n.ideaRes || 0) + 0.15;
  }

  W.pickIdea = function (w, id, ideaId) {
    var n = nOf(w, id);
    if (!n) return { ok: false, msg: '国家不存在' };
    if ((n.ideas || []).length >= 3) return { ok: false, msg: '国家理念已满（3 个）' };
    var offer = W.ideaOffer(w, id);
    if (offer.indexOf(ideaId) < 0) return { ok: false, msg: '这不是当前可选理念' };
    if (w.day < (n.ideaCool || 0)) return { ok: false, msg: '还要等 ' + ((n.ideaCool || 0) - w.day) + ' 天' };
    var cost = 100 + (n.ideas || []).length * 40;
    if ((n.gold || 0) < cost) return { ok: false, msg: '需要 ' + cost + ' 金' };
    var it = ideaById(ideaId);
    if (!it) return { ok: false, msg: '理念不存在' };
    n.gold -= cost;
    n.ideas = (n.ideas || []).concat([ideaId]);
    applyIdea(n, ideaId);
    n.ideaCool = w.day + 90;
    n.ideaOffer = null;
    W.log(w, n.name + ' 采纳国家理念：' + it.n, 'info');
    return { ok: true, msg: '已采纳：' + it.n + '（-' + cost + ' 金）' };
  };

  /* ---------- 完整师设计器 ---------- */
  var DIVBAT = [
    { id: 'inf', n: '步兵营', soft: 8, hard: 2, def: 7, brk: 2, width: 1, sup: 0.8, cost: 40 },
    { id: 'art', n: '炮兵营', soft: 12, hard: 3, def: 4, brk: 4, width: 1, sup: 1.2, cost: 80 },
    { id: 'arm', n: '装甲营', soft: 6, hard: 12, def: 6, brk: 12, width: 2, sup: 1.5, cost: 140 },
    { id: 'mot', n: '摩托营', soft: 9, hard: 4, def: 6, brk: 6, width: 1.5, sup: 1.0, cost: 70 },
    { id: 'aa', n: '防空营', soft: 4, hard: 6, def: 8, brk: 3, width: 1, sup: 0.6, cost: 60 },
    { id: 'eng', n: '工兵营', soft: 2, hard: 1, def: 6, brk: 3, width: 1, sup: 0.5, cost: 50 },
    { id: 'rkt', n: '火箭营', soft: 14, hard: 4, def: 3, brk: 6, width: 1.5, sup: 1.3, cost: 110 },
    { id: 'log', n: '后勤营', soft: 3, hard: 2, def: 5, brk: 2, width: 0.5, sup: -0.6, cost: 45 }
  ];
  var DIVSUP = [
    { id: 'eng', n: '工兵连', soft: 0, hard: 0, def: 2, brk: 3, sup: 0, cost: 50 },
    { id: 'rec', n: '侦察连', soft: 2, hard: 2, def: 1, brk: 4, sup: 0.2, cost: 60 },
    { id: 'med', n: '医疗连', soft: 0, hard: 0, def: 3, brk: 0, sup: 0.1, cost: 55 },
    { id: 'log', n: '后勤连', soft: 1, hard: 1, def: 1, brk: 1, sup: -0.3, cost: 45 }
  ];
  var DIV_SLOTS = 12;
  var BASE_BAT = [5, 2, 0, 1, 0, 0, 0, 1];
  var BASE_SUP = { eng: 1, log: 1 };
  W.DIVBAT = DIVBAT;
  W.DIVSUP = DIVSUP;
  W.DIV_SLOTS = DIV_SLOTS;

  function normBat(a) {
    var r = BASE_BAT.slice();
    if (a && a.length === 8) for (var i = 0; i < 8; i++) r[i] = clamp(Math.round(+a[i] || 0), 0, DIV_SLOTS);
    return r;
  }
  function normSup(s) {
    var r = {};
    if (s) for (var k in s) if (s[k] && DIVSUP.some(function (x) { return x.id === k; })) r[k] = 1;
    return r;
  }
  function defaultDivs() {
    return [
      { name: '标准步兵师', bat: [5, 2, 0, 1, 0, 0, 0, 1], sup: { eng: 1, log: 1 } },
      { name: '机械化师', bat: [4, 2, 1, 3, 0, 0, 0, 1], sup: { rec: 1, log: 1 } },
      { name: '装甲师', bat: [2, 2, 4, 2, 0, 1, 0, 1], sup: { eng: 1, log: 1 } }
    ];
  }
  function ensureDiv(n) {
    if (!n) return;
    if (!Array.isArray(n.divs) || n.divs.length < 3) n.divs = defaultDivs();
    for (var i = 0; i < 3; i++) {
      if (!n.divs[i]) n.divs[i] = defaultDivs()[i];
      n.divs[i].bat = normBat(n.divs[i].bat);
      n.divs[i].sup = normSup(n.divs[i].sup);
      if (!n.divs[i].name) n.divs[i].name = defaultDivs()[i].name;
    }
    if (n.divIdx === undefined || n.divIdx < 0 || n.divIdx > 2) n.divIdx = 0;
    if (!n.divDraft) n.divDraft = clone(n.divs[n.divIdx]);
    n.divDraft.bat = normBat(n.divDraft.bat);
    n.divDraft.sup = normSup(n.divDraft.sup);
  }
  W.divOf = function (n) { ensureDiv(n); return n ? n.divs[n.divIdx] : null; };
  W.divDraft = function (n) { ensureDiv(n); return n.divDraft; };

  W.divStats = function (t) {
    t = t || {};
    var bat = normBat(t.bat), sup = normSup(t.sup);
    var st = { soft: 0, hard: 0, def: 0, brk: 0, width: 0, supply: 0, cost: 0, used: 0, supUsed: 0 };
    for (var i = 0; i < 8; i++) {
      var b = DIVBAT[i], c = bat[i];
      st.soft += b.soft * c; st.hard += b.hard * c; st.def += b.def * c; st.brk += b.brk * c;
      st.width += b.width * c; st.supply += b.sup * c; st.cost += b.cost * c; st.used += c;
    }
    for (var k in sup) {
      var s = DIVSUP.filter(function (x) { return x.id === k; })[0];
      if (!s) continue;
      st.soft += s.soft; st.hard += s.hard; st.def += s.def; st.brk += s.brk;
      st.supply += s.sup; st.cost += s.cost; st.supUsed++;
    }
    st.supply = Math.max(0.5, st.supply);
    st.quality = st.soft * 0.9 + st.hard * 1.1 + st.def * 0.75 + st.brk * 1.0;
    return st;
  };

  function baseQuality() {
    var b = W.divStats({ bat: BASE_BAT, sup: BASE_SUP });
    return Math.max(1, b.quality);
  }

  W.divMul = function (n) {
    if (!n) return 1;
    ensureDiv(n);
    var st = W.divStats(n.divs[n.divIdx]);
    var ratio = st.quality / baseQuality();
    var widthPen = st.width > 14 ? Math.max(0.86, 1 - (st.width - 14) * 0.014) : 1;
    var v = (1 + (ratio - 1) * 0.45) * widthPen;
    v *= 1 + (n.ideaArmy || 0) + (n.ideaDiv || 0);
    return clamp(v, 0.84, 1.28);
  };

  W.divAdjust = function (w, id, key, delta) {
    var n = nOf(w, id);
    if (!n) return { ok: false, msg: '国家不存在' };
    ensureDiv(n);
    var d = n.divDraft;
    if (typeof key === 'string' && key.indexOf('sup:') === 0) {
      var sk = key.slice(4);
      if (delta > 0) {
        if (d.sup[sk]) return { ok: true, msg: '已编入' };
        var cnt = 0; for (var q in d.sup) if (d.sup[q]) cnt++;
        if (cnt >= 3) return { ok: false, msg: '支援连最多 3 个' };
        d.sup[sk] = 1;
      } else delete d.sup[sk];
      return { ok: true, msg: '编制已修改（未启用）' };
    }
    var idx = +key;
    if (idx < 0 || idx > 7) return { ok: false, msg: '没有这个营' };
    var used = d.bat.reduce(function (a, b) { return a + b; }, 0);
    if (delta > 0 && used >= DIV_SLOTS) return { ok: false, msg: '营槽已满（12 格）' };
    d.bat[idx] = Math.max(0, d.bat[idx] + delta);
    return { ok: true, msg: '编制已修改（未启用）' };
  };

  W.divCommit = function (w, id, slot) {
    var n = nOf(w, id);
    if (!n) return { ok: false, msg: '国家不存在' };
    ensureDiv(n);
    slot = clamp(+slot || 0, 0, 2);
    var d = n.divDraft;
    if (!d.bat.reduce(function (a, b) { return a + b; }, 0)) return { ok: false, msg: '至少编入一个营' };
    if (d.bat.reduce(function (a, b) { return a + b; }, 0) > DIV_SLOTS) return { ok: false, msg: '超过 12 营槽' };
    var old = n.divs[slot], oldSt = W.divStats(old), newSt = W.divStats(d);
    var cost = Math.max(0, Math.round((newSt.cost - oldSt.cost) * 0.55));
    if (cost > 0 && (n.gold || 0) < cost) return { ok: false, msg: '整编需要 ' + cost + ' 金' };
    n.gold = (n.gold || 0) - cost;
    n.divs[slot] = { name: (d.name || ('自定义师' + (slot + 1))), bat: d.bat.slice(), sup: clone(d.sup) };
    n.divIdx = slot;
    n.divDraft = clone(n.divs[slot]);
    n.eq = clamp((n.eq === undefined ? 1 : n.eq) * 0.97, 0, 1.05);
    n.ideaDiv = (n.ideaDiv || 0) + 0.005;
    W.log(w, n.name + ' 启用新编制：' + n.divs[slot].name + '（' + newSt.used + ' 营）', 'info');
    return { ok: true, msg: '已启用 ' + n.divs[slot].name + (cost ? '（-' + cost + ' 金）' : '') };
  };

  W.divSelect = function (w, id, slot) {
    var n = nOf(w, id);
    if (!n) return { ok: false, msg: '国家不存在' };
    ensureDiv(n);
    slot = clamp(+slot || 0, 0, 2);
    n.divIdx = slot;
    n.divDraft = clone(n.divs[slot]);
    n.eq = clamp((n.eq === undefined ? 1 : n.eq) * 0.98, 0, 1.05);
    return { ok: true, msg: '已换用 ' + n.divs[slot].name };
  };

  W.divResetDraft = function (w, id) {
    var n = nOf(w, id);
    if (!n) return { ok: false, msg: '国家不存在' };
    ensureDiv(n);
    n.divDraft = clone(n.divs[n.divIdx]);
    return { ok: true, msg: '已还原当前编制' };
  };

  var tplMul0 = W.tplMul;
  W.tplMul = function (n) { return (tplMul0 ? tplMul0(n) : 1) * W.divMul(n); };

  /* ---------- 连续前线 ---------- */
  function frontKey(f) { return String(f.i); }

  W.frontSectors = function (w, id) {
    if (!w || !w.adjP || !id) return [];
    if (w._v7Front && w._v7FrontDay === w.day && w._v7FrontId === id) return w._v7Front;
    var n = nOf(w, id), feats = w.feats, AP = w.adjP;
    var front = {}, frontier = [];
    for (var i = 0; i < feats.length; i++) {
      var f = feats[i];
      if (f.own !== id) continue;
      var nb = AP[i] || [], bad = false;
      for (var j = 0; j < nb.length; j++) {
        var o = feats[nb[j]].own;
        if (o && o !== id && W.atWar(w, id, o)) { bad = true; break; }
      }
      if (bad) { front[i] = 1; frontier.push(i); }
    }
    var seen = {}, secs = [];
    for (var a = 0; a < frontier.length; a++) {
      if (seen[frontier[a]]) continue;
      var q = [frontier[a]], idxs = [], countries = {};
      seen[frontier[a]] = 1;
      while (q.length) {
        var cur = q.pop(); idxs.push(cur);
        var nb2 = AP[cur] || [];
        for (var b = 0; b < nb2.length; b++) {
          var x = nb2[b];
          if (!front[x] || seen[x]) continue;
          seen[x] = 1; q.push(x);
        }
        var nb3 = AP[cur] || [];
        for (var c = 0; c < nb3.length; c++) {
          var oo = feats[nb3[c]].own;
          if (oo && oo !== id && W.atWar(w, id, oo)) countries[oo] = (countries[oo] || 0) + 1;
        }
      }
      var sx = 0, sy = 0, sup = 0, fort = 0;
      idxs.forEach(function (ix) { var ff = feats[ix]; sx += ff.c[0]; sy += ff.c[1]; sup += (ff.sup === undefined ? 1 : ff.sup); if (ff.b === 3) fort++; });
      var cen = [sx / idxs.length, sy / idxs.length];
      var ownA = 0, enemyA = 0;
      w.armies.forEach(function (army) {
        if (army.troops < 40) return;
        var inGroup = army.tf >= 0 && idxs.indexOf(army.tf) >= 0;
        var near = false;
        if (!inGroup) {
          for (var z = 0; z < idxs.length && !near; z++) {
            if (distLonLat([army.lon, army.lat], feats[idxs[z]].c) < 1.2) near = true;
          }
        }
        if (!inGroup && !near) return;
        if (army.owner === id) ownA++;
        else if (W.atWar(w, id, army.owner)) enemyA++;
      });
      var key = 'S' + Math.min.apply(null, idxs);
      var names = Object.keys(countries).map(function (k) { return nOf(w, k) ? nOf(w, k).name : k; }).slice(0, 2).join('、');
      var order = (n && n.frontOrders && n.frontOrders[key]) || 'hold';
      secs.push({
        key: key, idxs: idxs, len: idxs.length, cen: cen,
        countries: Object.keys(countries), name: (names || '边境') + ' 前线',
        ownArm: ownA, enemyArm: enemyA, sup: sup / idxs.length, fort: fort,
        pressure: enemyA / Math.max(1, ownA), order: order
      });
    }
    secs.sort(function (x, y) { return y.len - x.len || y.pressure - x.pressure; });
    if (secs.length > 8) secs = secs.slice(0, 8);
    w._v7Front = secs; w._v7FrontDay = w.day; w._v7FrontId = id;
    return secs;
  };

  W.frontOrderFor = function (w, id, idx) {
    var secs = W.frontSectors(w, id);
    for (var i = 0; i < secs.length; i++) if (secs[i].idxs.indexOf(idx) >= 0) return secs[i].order;
    return 'hold';
  };

  W.setFrontOrder = function (w, id, key, order) {
    var n = nOf(w, id);
    if (!n) return { ok: false, msg: '国家不存在' };
    if (['assault', 'hold', 'reserve'].indexOf(order) < 0) return { ok: false, msg: '未知命令' };
    n.frontOrders = n.frontOrders || {};
    n.frontOrders[key] = order;
    w._v7Front = null;
    var txt = order === 'assault' ? '全线进攻' : order === 'reserve' ? '预备队休整' : '坚守防线';
    return { ok: true, msg: '前线命令：' + txt };
  };

  function frontMul(w, n, a) {
    if (!a || a.tf < 0) return 1;
    var f = w.feats[a.tf];
    if (!f) return 1;
    var order = W.frontOrderFor(w, w.player, a.tf);
    /* 只有玩家有明确前线命令；AI 使用默认 */
    if (n.id !== w.player) order = 'hold';
    var own = f.own === n.id;
    if (order === 'assault') return own ? 1.02 : 1.08;
    if (order === 'reserve') return own ? 1.02 : 0.92;
    return own ? 1.10 : 0.96;
  }

  function stabMul(n) { return clamp(1 + ((n.stab === undefined ? 55 : n.stab) - 50) / 50 * 0.08, 0.92, 1.08); }

  var field0 = W.v2Field;
  W.v2Field = function (w, n, a) {
    var v = field0 ? field0(w, n, a) : 1;
    return v * frontMul(w, n, a) * stabMul(n);
  };

  /* ---------- 人力 / 贸易 / 国家面板 ---------- */
  var MPPOL = {
    volunteer: { n: '志愿兵', f: 0.55, stab: 0 },
    limited: { n: '有限征召', f: 0.9, stab: -0.02 },
    total: { n: '总动员', f: 1.35, stab: -0.07 }
  };
  W.MPPOL = MPPOL;

  W.setMpPolicy = function (w, id, p) {
    var n = nOf(w, id);
    if (!n || !MPPOL[p]) return { ok: false, msg: '未知兵役制度' };
    n.mpPolicy = p;
    n.stab = clamp((n.stab || 50) + MPPOL[p].stab * 100, 0, 100);
    return { ok: true, msg: '兵役制度：' + MPPOL[p].n };
  };

  W.mobilize = function (w, id) {
    var n = nOf(w, id);
    if (!n) return { ok: false, msg: '国家不存在' };
    var take = Math.min(400, Math.floor(n.mpPool || 0));
    if (take < 50) return { ok: false, msg: '人力池不足 50' };
    n.mpPool -= take;
    n.reserve = (n.reserve || 0) + take;
    n.stab = clamp((n.stab || 50) - 3, 0, 100);
    return { ok: true, msg: '征召 ' + take + ' 人进入兵源（稳定 -3）' };
  };

  var TRES = { steel: '钢', oil: '油', food: '粮' };
  W.TRES = TRES;

  W.tradePartners = function (w, id) {
    var me = nOf(w, id), out = [];
    if (!me) return out;
    Object.keys(w.nations).forEach(function (k) {
      if (k === id) return;
      var o = w.nations[k];
      if (!o || !o.alive || W.atWar(w, id, k)) return;
      var rel = w.rel[id < k ? id + '|' + k : k + '|' + id];
      if (rel === undefined) rel = 10;
      if (rel < -10) return;
      var surplus = {
        steel: Math.max(0, Math.round((o.rSt || 0) - 55)),
        oil: Math.max(0, Math.round((o.rOil || 0) - 30)),
        food: Math.max(0, Math.round((o.rFood || 0) - 55))
      };
      var best = Math.max(surplus.steel, surplus.oil, surplus.food);
      if (best < 8) return;
      out.push({ id: k, name: o.name, rel: rel, surplus: surplus, dist: distLonLat(me.capital, o.capital), best: best });
    });
    out.sort(function (a, b) { return b.best - a.best || b.rel - a.rel; });
    return out.slice(0, 6);
  };

  W.tradeDeal = function (w, id, pid, res) {
    var n = nOf(w, id), o = nOf(w, pid);
    if (!n || !o || !o.alive) return { ok: false, msg: '贸易对象不存在' };
    if (!TRES[res]) return { ok: false, msg: '资源类型错误' };
    if (W.atWar(w, id, pid)) return { ok: false, msg: '交战国不能贸易' };
    n.tradeRoutes = n.tradeRoutes || [];
    var cap = 3 + (n.ideaTrade || 0);
    if (n.tradeRoutes.length >= cap) return { ok: false, msg: '贸易路线已满（' + cap + ' 条）' };
    var amt = 15, days = 60, cost = 55;
    if ((o['r' + (res === 'steel' ? 'St' : res === 'oil' ? 'Oil' : 'Food')] || 0) < amt) return { ok: false, msg: o.name + ' 库存不足' };
    if ((n.gold || 0) < cost) return { ok: false, msg: '签约需要 ' + cost + ' 金' };
    n.gold -= cost;
    n.tradeRoutes.push({ p: pid, r: res, a: amt, left: days });
    var k = id + '|' + pid;
    w.rel[k] = Math.min(100, (w.rel[k] === undefined ? 10 : w.rel[k]) + 4);
    W.log(w, n.name + ' 与 ' + o.name + ' 签订 ' + TRES[res] + ' 贸易协定', 'peace');
    return { ok: true, msg: '已签约：每天 ' + amt + ' ' + TRES[res] + '，持续 60 天' };
  };

  W.tradeCancel = function (w, id, i) {
    var n = nOf(w, id);
    if (!n || !n.tradeRoutes || !n.tradeRoutes[i]) return { ok: false, msg: '没有这条贸易路线' };
    n.tradeRoutes.splice(i, 1);
    return { ok: true, msg: '贸易路线已取消' };
  };

  W.setTariff = function (w, id, v) {
    var n = nOf(w, id);
    if (!n) return { ok: false, msg: '国家不存在' };
    n.tariff = clamp(Math.round(v), 0, 30);
    return { ok: true, msg: '关税 ' + n.tariff + '%' };
  };

  W.countryStats = function (w, id) {
    var n = nOf(w, id);
    if (!n) return null;
    var armyUp = 0;
    (w.armies || []).forEach(function (a) { if (a.owner === id) armyUp += (a.troops || 0) * 0.00022; });
    var air = W.airOf(n), nav = W.navyOf(n);
    var airUp = (air.f + air.c + air.b + air.t) * 0.35;
    var navUp = (nav.dd + nav.bb * 2 + nav.cv * 3 + nav.ss * 1.5) * 0.6;
    var tradeInc = 0;
    (n.tradeRoutes || []).forEach(function (r) { tradeInc += r.a * 0.45; });
    var tax = (n.pop * 0.085 + n.featCount * 0.55) * (0.6 + (n.tech || 1) * 0.5) * (0.62 + (n.ideaProd || 0));
    var tariffInc = n.featCount * 0.22 * ((n.tariff || 0) / 10) * (1 + (n.ideaTrade ? 0.5 : 0));
    var income = tax + tradeInc + tariffInc;
    var upkeep = armyUp + airUp + navUp;
    return {
      gov: govName(n), stab: Math.round(n.stab || 50), legit: Math.round(n.legit || 50),
      corrupt: Math.round(n.corrupt || 10), warSup: Math.round(n.warSup || 50),
      mpPool: Math.round(n.mpPool || 0), mpPolicy: MPPOL[n.mpPolicy || 'volunteer'].n,
      routes: (n.tradeRoutes || []).length, routeCap: 3 + (n.ideaTrade || 0),
      income: { tax: Math.round(tax), trade: Math.round(tradeInc), tariff: Math.round(tariffInc), upkeep: Math.round(upkeep), net: Math.round(income - upkeep) },
      ideas: (n.ideas || []).slice(), tariff: n.tariff || 0
    };
  };

  function govName(n) {
    if (n.govType) return n.govType;
    if (n.ideology === 'red') return '社会主义';
    if (n.ideology === 'fascist') return '法西斯';
    if (n.ideology === 'imperial') return '帝国';
    if (n.ideology === 'dem') return '民主制';
    return '君主制';
  }

  /* ---------- 空海军编成 ---------- */
  W.airOf = function (n) {
    var a = (n && n.air) || {};
    return { f: a.f || 0, c: a.c || 0, b: a.b || 0, t: a.t || 0 };
  };
  W.navyOf = function (n) {
    var s = (n && n.navy) || {};
    return { dd: s.dd || 0, bb: s.bb || 0, cv: s.cv || 0, ss: s.ss || 0 };
  };

  var AIRK = {
    f: { n: '战斗机', c: 120, p: 1.0 },
    c: { n: '近距支援机', c: 140, p: 0.6 },
    b: { n: '轰炸机', c: 180, p: 0.75 },
    t: { n: '运输机', c: 100, p: 0.12 }
  };
  var NAVK = {
    dd: { n: '驱逐舰', c: 150, p: 1.0 },
    bb: { n: '主力舰', c: 260, p: 2.2 },
    cv: { n: '航空母舰', c: 320, p: 2.8 },
    ss: { n: '潜艇', c: 180, p: 1.6 }
  };
  W.AIRK = AIRK; W.NAVK = NAVK;

  W.buildAir7 = function (w, id, kind) {
    var n = nOf(w, id), k = AIRK[kind];
    if (!n || !k) return { ok: false, msg: '没有这种机型' };
    if ((n.gold || 0) < k.c) return { ok: false, msg: '需要 ' + k.c + ' 金' };
    n.gold -= k.c;
    n.air = W.airOf(n); n.air[kind] += 1;
    return { ok: true, msg: '空军扩编：' + k.n + ' +1' };
  };
  W.buildShip7 = function (w, id, kind) {
    var n = nOf(w, id), k = NAVK[kind];
    if (!n || !k) return { ok: false, msg: '没有这种舰种' };
    if ((n.gold || 0) < k.c) return { ok: false, msg: '需要 ' + k.c + ' 金' };
    n.gold -= k.c;
    n.navy = W.navyOf(n); n.navy[kind] += 1;
    return { ok: true, msg: '海军扩编：' + k.n + ' +1' };
  };

  var airPower0 = W.airPower;
  W.airPower = function (n) {
    if (!n) return 0;
    var a = W.airOf(n);
    var base = airPower0 ? airPower0(n) : 0;
    var extra = a.b * 0.75 + a.t * 0.12;
    var doc = 1 + (n.airDoc || 0) * 0.08 + (n.ideaAir || 0);
    return (base + extra) * doc;
  };
  var navyPower0 = W.navyPower;
  W.navyPower = function (n) {
    if (!n) return 0;
    var s = W.navyOf(n);
    var base = navyPower0 ? navyPower0(n) : 0;
    var extra = s.cv * 2.8 + s.ss * 1.6;
    return (base + extra) * (1 + (n.navDoc || 0) * 0.08 + (n.ideaNavy || 0));
  };

  var airMul0 = W.airMul;
  W.airMul = function (w, a, b) {
    var v = airMul0 ? airMul0(w, a, b) : 1;
    var m = a && a.airMission === 'int' ? 0.1 : a && a.airMission === 'cas' ? 0.07 : a && a.airMission === 'sup' ? 0.04 : 0;
    return clamp(v + m, 0.6, 1.45);
  };

  W.navText = function (w, id) {
    var n = nOf(w, id);
    if (!n) return '—';
    var mine = W.navyPower(n), hostile = 0;
    W.enemiesOf(w, id).forEach(function (e) { var x = nOf(w, e); if (x) hostile += W.navyPower(x); });
    if (mine + hostile <= 0) return '无海军';
    var r = mine / (mine + hostile);
    return r > 0.62 ? '掌握制海' : r > 0.42 ? '争夺制海' : '丧失制海';
  };

  W.setAirMission = function (w, id, m) {
    var n = nOf(w, id);
    if (!n) return { ok: false, msg: '国家不存在' };
    n.airMission = m;
    return { ok: true, msg: '空军任务：' + ({ sup: '争夺制空', int: '空中拦截', cas: '近距支援' }[m] || m) };
  };
  W.setNavMission = function (w, id, m) {
    var n = nOf(w, id);
    if (!n) return { ok: false, msg: '国家不存在' };
    n.navMission = m;
    return { ok: true, msg: '海军任务：' + ({ patrol: '巡逻', escort: '护航', blockade: '封锁' }[m] || m) };
  };
  W.upAirDoc = function (w, id) {
    var n = nOf(w, id);
    if (!n) return { ok: false, msg: '国家不存在' };
    if ((n.airDoc || 0) >= 2) return { ok: false, msg: '空军学说已满级' };
    var cost = 150 + (n.airDoc || 0) * 80;
    if ((n.gold || 0) < cost) return { ok: false, msg: '需要 ' + cost + ' 金' };
    n.gold -= cost; n.airDoc = (n.airDoc || 0) + 1;
    return { ok: true, msg: '空军学说 Lv.' + n.airDoc };
  };
  W.upNavDoc = function (w, id) {
    var n = nOf(w, id);
    if (!n) return { ok: false, msg: '国家不存在' };
    if ((n.navDoc || 0) >= 2) return { ok: false, msg: '海军学说已满级' };
    var cost = 150 + (n.navDoc || 0) * 80;
    if ((n.gold || 0) < cost) return { ok: false, msg: '需要 ' + cost + ' 金' };
    n.gold -= cost; n.navDoc = (n.navDoc || 0) + 1;
    return { ok: true, msg: '海军学说 Lv.' + n.navDoc };
  };

  /* ---------- 国策树 7.0：三条分支 ---------- */
  var FOCUS7 = {
    axis: [
      { id: 'mob', n: '动员体制', n_en: 'Mobilization', br: 'mil', c: 45, e: { army: 1200, pp: 10 }, d: '兵源 +1200' },
      { id: 'arty', n: '师属炮兵', n_en: 'Divisional Artillery', br: 'mil', c: 55, e: { army: 900 }, req: ['mob'], d: '兵源 +900，炮兵传统' },
      { id: 'panzer7', n: '装甲集群', n_en: 'Panzer Group', br: 'mil', c: 65, e: { army: 1600, pp: 20 }, req: ['arty'], d: '兵源 +1600' },
      { id: 'deep', n: '纵深作战', n_en: 'Deep Battle', br: 'mil', c: 70, e: { army: 2200 }, req: ['panzer7'], d: '兵源 +2200' },
      { id: 'total7', n: '总动员', n_en: 'Total Mobilization', br: 'mil', c: 80, e: { army: 3000, pp: 40 }, req: ['deep'], x: { stab: -3 }, d: '兵源 +3000，稳定 -3' },
      { id: 'warEco', n: '战时经济', n_en: 'War Economy', br: 'eco', c: 45, e: { civ: 1, pp: 10 }, d: '民用工厂 +1' },
      { id: 'arsenal', n: '兵工厂', n_en: 'Arsenal', br: 'eco', c: 55, e: { mil: 1, army: 800 }, req: ['warEco'], d: '军工 +1' },
      { id: 'synth', n: '合成燃料', n_en: 'Synthetic Fuel', br: 'eco', c: 60, e: { mil: 1, pp: 20 }, req: ['arsenal'], x: { res: { oil: 40 } }, d: '油 +40，军工 +1' },
      { id: 'autarky', n: '资源自给', n_en: 'Autarky', br: 'eco', c: 65, e: { civ: 1 }, req: ['synth'], x: { res: { steel: 50, food: 40 } }, d: '钢 +50，粮 +40' },
      { id: 'totalEco', n: '总体战工业', n_en: 'Total War Industry', br: 'eco', c: 80, e: { mil: 2, civ: 1 }, req: ['autarky'], d: '军工 +2，民用 +1' },
      { id: 'pact', n: '双边条约', n_en: 'Bilateral Pact', br: 'dip', c: 45, e: { pp: 20 }, x: { trade: 1 }, d: '贸易路线 +1' },
      { id: 'trade7', n: '贸易协定', n_en: 'Trade Agreement', br: 'dip', c: 50, e: { pp: 25 }, req: ['pact'], x: { res: { steel: 30 } }, d: '关系改善，钢 +30' },
      { id: 'pressure', n: '边境施压', n_en: 'Border Pressure', br: 'dip', c: 55, e: { claim: 'PL' }, req: ['trade7'], d: '获得对波兰开战借口' },
      { id: 'bloc', n: '区域同盟', n_en: 'Regional Bloc', br: 'dip', c: 65, e: { pp: 35 }, req: ['pressure'], x: { stab: 4 }, d: '威望与稳定 +4' },
      { id: 'hegemon', n: '大陆霸权', n_en: 'Continental Hegemony', br: 'dip', c: 80, e: { pp: 60, army: 1500 }, req: ['bloc'], d: '威望 +60，兵源 +1500' }
    ],
    allied: [
      { id: 'mob', n: '征兵改革', n_en: 'Conscription Reform', br: 'mil', c: 45, e: { army: 1000, pp: 10 }, d: '兵源 +1000' },
      { id: 'arty', n: '炮兵优先', n_en: 'Artillery Priority', br: 'mil', c: 55, e: { army: 900 }, req: ['mob'], d: '兵源 +900' },
      { id: 'armor7', n: '装甲军', n_en: 'Armored Corps', br: 'mil', c: 65, e: { army: 1500, pp: 15 }, req: ['arty'], d: '兵源 +1500' },
      { id: 'air7', n: '战略空军', n_en: 'Strategic Air Force', br: 'mil', c: 70, e: { air: 1, army: 1200 }, req: ['armor7'], d: '空军 +2 队' },
      { id: 'overlord7', n: '第二战场', n_en: 'Second Front', br: 'mil', c: 80, e: { army: 2800, navy: 1 }, req: ['air7'], d: '兵源 +2800，海军 +2' },
      { id: 'lend7', n: '租借法案', n_en: 'Lend-Lease', br: 'eco', c: 45, e: { civ: 1, pp: 10 }, d: '民用工厂 +1' },
      { id: 'convoy', n: '护航体系', n_en: 'Convoy System', br: 'eco', c: 55, e: { navy: 1, pp: 15 }, req: ['lend7'], x: { res: { oil: 30 } }, d: '海军 +2，油 +30' },
      { id: 'radar7', n: '雷达网', n_en: 'Radar Net', br: 'eco', c: 60, e: { air: 1 }, req: ['convoy'], d: '空军 +2 队' },
      { id: 'arsenal7', n: '民主兵工厂', n_en: 'Arsenal of Democracy', br: 'eco', c: 70, e: { mil: 2, civ: 1 }, req: ['radar7'], d: '军工 +2，民用 +1' },
      { id: 'alliance7', n: '同盟体系', n_en: 'Alliance System', br: 'dip', c: 45, e: { pp: 20 }, x: { trade: 1 }, d: '贸易路线 +1' },
      { id: 'guarantee7', n: '安全保证', n_en: 'Security Guarantee', br: 'dip', c: 50, e: { pp: 25 }, req: ['alliance7'], x: { stab: 4 }, d: '稳定 +4' },
      { id: 'summit7', n: '首脑会议', n_en: 'Summit', br: 'dip', c: 60, e: { pp: 35 }, req: ['guarantee7'], d: '威望 +35' },
      { id: 'united7', n: '联合指挥', n_en: 'Unified Command', br: 'dip', c: 70, e: { army: 1800, pp: 30 }, req: ['summit7'], d: '兵源 +1800' },
      { id: 'victory7', n: '胜利纲领', n_en: 'Victory Program', br: 'dip', c: 85, e: { pp: 60, army: 2500 }, req: ['united7'], d: '威望 +60，兵源 +2500' }
    ],
    comintern: [
      { id: 'mob', n: '普遍动员', n_en: 'General Mobilization', br: 'mil', c: 45, e: { army: 1300, pp: 10 }, d: '兵源 +1300' },
      { id: 'deep7', n: '纵深防御', n_en: 'Defense in Depth', br: 'mil', c: 55, e: { army: 1000 }, req: ['mob'], d: '兵源 +1000' },
      { id: 'tank7', n: '新式战车', n_en: 'New Tank', br: 'mil', c: 65, e: { army: 1400 }, req: ['deep7'], d: '兵源 +1400' },
      { id: 'guard7', n: '近卫军', n_en: 'Guards Army', br: 'mil', c: 70, e: { army: 2000, pp: 15 }, req: ['tank7'], d: '兵源 +2000' },
      { id: 'counter7', n: '大反攻', n_en: 'Great Counteroffensive', br: 'mil', c: 85, e: { army: 3000, pp: 40 }, req: ['guard7'], d: '兵源 +3000' },
      { id: 'five7', n: '五年计划', n_en: 'Five-Year Plan', br: 'eco', c: 45, e: { civ: 2 }, d: '民用工厂 +2' },
      { id: 'heavy7', n: '重工业', n_en: 'Heavy Industry', br: 'eco', c: 55, e: { mil: 1 }, req: ['five7'], x: { res: { steel: 40 } }, d: '军工 +1，钢 +40' },
      { id: 'grain7', n: '集体农庄', n_en: 'Collectivized Farms', br: 'eco', c: 55, e: { civ: 1 }, req: ['five7'], x: { res: { food: 60 } }, d: '粮 +60' },
      { id: 'rail7', n: '铁路网', n_en: 'Rail Network', br: 'eco', c: 65, e: { civ: 2 }, req: ['heavy7'], d: '民用工厂 +2' },
      { id: 'comintern7', n: '共产国际', n_en: 'Comintern', br: 'dip', c: 45, e: { pp: 20 }, x: { trade: 1 }, d: '贸易路线 +1' },
      { id: 'volunteer7', n: '国际纵队', n_en: 'International Brigades', br: 'dip', c: 55, e: { army: 900, pp: 20 }, req: ['comintern7'], d: '兵源 +900' },
      { id: 'front7', n: '人民阵线', n_en: 'Popular Front', br: 'dip', c: 60, e: { pp: 30 }, req: ['volunteer7'], x: { stab: 5 }, d: '稳定 +5' },
      { id: 'social7', n: '社会主义阵营', n_en: 'Socialist Camp', br: 'dip', c: 70, e: { pp: 45 }, req: ['front7'], d: '威望 +45' },
      { id: 'world7', n: '世界革命', n_en: 'World Revolution', br: 'dip', c: 85, e: { pp: 70, army: 1800 }, req: ['social7'], d: '威望 +70，兵源 +1800' }
    ],
    neutral: [
      { id: 'mob', n: '有限动员', n_en: 'Limited Mobilization', br: 'mil', c: 45, e: { army: 900, pp: 10 }, d: '兵源 +900' },
      { id: 'fort7', n: '边境要塞', n_en: 'Border Forts', br: 'mil', c: 55, e: { army: 700 }, req: ['mob'], d: '兵源 +700' },
      { id: 'guard7', n: '国民卫队', n_en: 'National Guard', br: 'mil', c: 60, e: { army: 1100 }, req: ['fort7'], d: '兵源 +1100' },
      { id: 'reserve7', n: '预备役体系', n_en: 'Reserve System', br: 'mil', c: 70, e: { army: 1600, pp: 15 }, req: ['guard7'], d: '兵源 +1600' },
      { id: 'armed7', n: '武装中立', n_en: 'Armed Neutrality', br: 'mil', c: 80, e: { pp: 50, army: 1200 }, req: ['reserve7'], d: '威望 +50，兵源 +1200' },
      { id: 'trade7', n: '平衡贸易', n_en: 'Balanced Trade', br: 'eco', c: 45, e: { civ: 1 }, x: { trade: 1 }, d: '民用 +1，贸易路线 +1' },
      { id: 'bank7', n: '国家银行', n_en: 'National Bank', br: 'eco', c: 55, e: { pp: 25 }, req: ['trade7'], d: '威望 +25' },
      { id: 'mine7', n: '资源开发', n_en: 'Resource Extraction', br: 'eco', c: 60, e: { civ: 1 }, req: ['bank7'], x: { res: { steel: 40, oil: 20 } }, d: '钢 +40，油 +20' },
      { id: 'industry7', n: '进口替代', n_en: 'Import Substitution', br: 'eco', c: 70, e: { mil: 1, civ: 1 }, req: ['mine7'], d: '军工 +1，民用 +1' },
      { id: 'pact7', n: '中立条约', n_en: 'Non-Aggression Pact', br: 'dip', c: 45, e: { pp: 20 }, x: { stab: 4 }, d: '稳定 +4' },
      { id: 'mediator7', n: '调停者', n_en: 'Mediator', br: 'dip', c: 55, e: { pp: 30 }, req: ['pact7'], d: '威望 +30' },
      { id: 'buffer7', n: '缓冲国', n_en: 'Buffer State', br: 'dip', c: 65, e: { pp: 35 }, req: ['mediator7'], x: { trade: 1 }, d: '贸易路线 +1' },
      { id: 'neutral7', n: '永久中立', n_en: 'Permanent Neutrality', br: 'dip', c: 75, e: { pp: 50, army: 1000 }, req: ['buffer7'], d: '威望 +50，兵源 +1000' },
      { id: 'voice7', n: '世界道义', n_en: 'Moral Authority', br: 'dip', c: 85, e: { pp: 70 }, req: ['neutral7'], x: { stab: 8 }, d: '威望 +70，稳定 +8' }
    ]
  };
  W.FOCUS7 = FOCUS7;

  var focusTree0 = W.focusTree;
  W.focusTree = function (w, id) {
    var n = nOf(w, id);
    if (!n) return [];
    return FOCUS7[n.side || 'neutral'] || FOCUS7.neutral;
  };

  /* ---------- 国家初始化 / 每日 ---------- */
  function ensureV7(w) {
    if (!w) return;
    if (!w.v7) w.v7 = {};
    Object.keys(w.nations).forEach(function (k) {
      var n = w.nations[k];
      if (!n) return;
      if (n.stab === undefined) n.stab = 50 + ((k.charCodeAt(0) % 7) * 2);
      if (n.legit === undefined) n.legit = 55;
      if (n.corrupt === undefined) n.corrupt = 8 + (k.charCodeAt(0) % 9);
      if (n.warSup === undefined) n.warSup = 50;
      if (n.mpPool === undefined) n.mpPool = Math.round(Math.max(200, (n.maxT || 500) * 0.75));
      if (!n.mpPolicy) n.mpPolicy = 'volunteer';
      if (!Array.isArray(n.ideas)) n.ideas = [];
      if (!n.ideaOffer) n.ideaOffer = null;
      if (!n.tradeRoutes) n.tradeRoutes = [];
      if (n.tariff === undefined) n.tariff = 0;
      ['ideaProd','ideaTech','ideaMp','ideaTrade','ideaArmy','ideaNavy','ideaAir','ideaStab','ideaIntel','ideaDiv','ideaRes'].forEach(function (f) { if (n[f] === undefined) n[f] = 0; });
      ensureDiv(n);
      n.air = W.airOf(n); n.navy = W.navyOf(n);
      if (n.airDoc === undefined) n.airDoc = 0;
      if (n.navDoc === undefined) n.navDoc = 0;
      if (!n.airMission) n.airMission = 'sup';
      if (!n.navMission) n.navMission = 'patrol';
      if (!n.frontOrders) n.frontOrders = {};
      if (!n.x7focus) n.x7focus = {};
      if (!n.focus) n.focus = { cur: null, prog: 0, done: [] };
    });
  }
  W.v7Ensure = ensureV7;

  W.v7Init = function (w) { ensureV7(w); };

  function applyFocusX(w, n, node) {
    var x = node.x || {};
    if (x.stab) n.stab = clamp((n.stab || 50) + x.stab, 0, 100);
    if (x.mp) n.mpPool = (n.mpPool || 0) + x.mp;
    if (x.trade) n.ideaTrade = (n.ideaTrade || 0) + x.trade;
    if (x.res) for (var k in x.res) {
      if (k === 'steel') n.rSt = Math.min(400, (n.rSt || 0) + x.res[k]);
      if (k === 'oil') n.rOil = Math.min(200, (n.rOil || 0) + x.res[k]);
      if (k === 'food') n.rFood = Math.min(300, (n.rFood || 0) + x.res[k]);
    }
  }

  function v7Tick(w) {
    if (!w || w.over) return;
    ensureV7(w);
    var day = w.day;
    Object.keys(w.nations).forEach(function (k) {
      var n = w.nations[k];
      if (!n || !n.alive) return;
      var war = W.enemiesOf(w, k).length > 0;
      var pol = MPPOL[n.mpPolicy || 'volunteer'];
      var mpGain = n.pop * 0.55 * pol.f * (1 + (n.ideaMp || 0));
      n.mpPool = Math.min((n.maxT || 500) * 2.2, (n.mpPool || 0) + mpGain);
      var stabTarget = 55 + (n.legit || 50) * 0.18 - (n.corrupt || 10) * 0.55 - (war ? (n.fatigue || 0) * 10 : 0) + (hasIdea(n, 'stability') ? 8 : 0);
      n.stab = clamp((n.stab || 50) + (stabTarget - (n.stab || 50)) * 0.012, 0, 100);
      n.warSup = clamp((n.warSup || 50) + ((war ? 58 : 50) - (n.warSup || 50)) * 0.01, 0, 100);
      if (n.corrupt > 0) n.corrupt = clamp(n.corrupt - 0.01, 0, 100);

      /* 贸易路线 */
      n.tradeRoutes = (n.tradeRoutes || []).filter(function (rt) {
        var p = nOf(w, rt.p);
        if (!p || !p.alive || W.atWar(w, k, rt.p)) return false;
        var pk = 'r' + (rt.r === 'steel' ? 'St' : rt.r === 'oil' ? 'Oil' : 'Food');
        if ((p[pk] || 0) < rt.a * 0.2) return false;
        p[pk] = Math.max(0, (p[pk] || 0) - rt.a * 0.2);
        n[pk] = Math.min(rt.r === 'steel' ? 400 : rt.r === 'oil' ? 200 : 300, (n[pk] || 0) + rt.a);
        n.gold = Math.max(0, (n.gold || 0) - rt.a * 0.35);
        rt.left--;
        return rt.left > 0;
      });

      /* 国策额外效果 */
      if (n.focus && n.focus.done && n.focus.done.length) {
        var tree = W.focusTree(w, k);
        n.focus.done.forEach(function (fid) {
          if (n.x7focus[fid]) return;
          var node = tree.filter(function (x) { return x.id === fid; })[0];
          n.x7focus[fid] = 1;
          if (node && node.x) applyFocusX(w, n, node);
        });
      }

      /* 理念冷却 / 可选 */
      if (n.ideaCool && day >= n.ideaCool) n.ideaOffer = null;

      /* 空海损耗 */
      if (war && day % 45 === 0 && n.air) {
        n.air = W.airOf(n);
        n.air.f = Math.max(0, n.air.f - (Math.random() < 0.20 ? 1 : 0));
        n.air.c = Math.max(0, n.air.c - (Math.random() < 0.16 ? 1 : 0));
        n.air.b = Math.max(0, n.air.b - (Math.random() < 0.10 ? 1 : 0));
      }
      if (war && day % 90 === 0 && n.navy) {
        n.navy = W.navyOf(n);
        n.navy.dd = Math.max(0, n.navy.dd - (Math.random() < 0.18 ? 1 : 0));
      }
    });
  }

  var i7 = W.init;
  W.init = function (era, player) { var w = i7(era, player); if (w) W.v7Init(w); return w; };
  var t7 = W.tick;
  W.tick = function (w) { t7(w); if (w && !w.over) v7Tick(w); };

  /* ---------- 存档 ---------- */
  var s7 = W.serialize;
  W.serialize = function (w) {
    var o = s7(w);
    try {
      var nn = {};
      Object.keys(w.nations).forEach(function (k) {
        var n = w.nations[k];
        if (!n) return;
        nn[k] = {
          st: Math.round(n.stab || 50), lg: Math.round(n.legit || 50), co: Math.round(n.corrupt || 10),
          ws: Math.round(n.warSup || 50), mp: Math.round(n.mpPool || 0), mpp: n.mpPolicy || 'volunteer',
          tr: n.tariff || 0, id: n.ideas || [], ic: n.ideaCool || 0, io: n.ideaOffer || null,
          ds: n.divs, di: n.divIdx || 0, ai: n.air, nv: n.navy,
          ad: n.airDoc || 0, nd: n.navDoc || 0, am: n.airMission || 'sup', nm: n.navMission || 'patrol',
          ru: n.tradeRoutes || [], fo: n.frontOrders || {}, fx: n.x7focus || {},
          im: [n.ideaProd || 0, n.ideaMp || 0, n.ideaTrade || 0, n.ideaArmy || 0, n.ideaNavy || 0, n.ideaAir || 0, n.ideaStab || 0, n.ideaIntel || 0, n.ideaDiv || 0, n.ideaRes || 0]
        };
      });
      o.v7 = { n: nn };
    } catch (e) { o.v7 = null; }
    return o;
  };

  var r7 = W.restore;
  W.restore = function (o) {
    var w = r7(o);
    if (!w) return w;
    ensureV7(w);
    var v = o && o.v7 && o.v7.n;
    if (v) {
      Object.keys(v).forEach(function (k) {
        var n = nOf(w, k), a = v[k];
        if (!n || !a) return;
        n.stab = a.st; n.legit = a.lg; n.corrupt = a.co; n.warSup = a.ws;
        n.mpPool = a.mp; n.mpPolicy = a.mpp; n.tariff = a.tr;
        n.ideas = a.id || []; n.ideaCool = a.ic || 0; n.ideaOffer = a.io || null;
        n.divs = a.ds || defaultDivs(); n.divIdx = a.di || 0; n.divDraft = null;
        n.air = a.ai || { f: 0, c: 0 }; n.navy = a.nv || { dd: 0, bb: 0 };
        n.airDoc = a.ad || 0; n.navDoc = a.nd || 0;
        n.airMission = a.am || 'sup'; n.navMission = a.nm || 'patrol';
        n.tradeRoutes = a.ru || []; n.frontOrders = a.fo || {}; n.x7focus = a.fx || {};
        var im = a.im || [];
        n.ideaProd = im[0] || 0; n.ideaMp = im[1] || 0; n.ideaTrade = im[2] || 0;
        n.ideaArmy = im[3] || 0; n.ideaNavy = im[4] || 0; n.ideaAir = im[5] || 0;
        n.ideaStab = im[6] || 0; n.ideaIntel = im[7] || 0; n.ideaDiv = im[8] || 0; n.ideaRes = im[9] || 0;
      });
    }
    ensureV7(w);
    return w;
  };

  /* ================= 8.7 省份经营：多槽建设 / 地方经济 / 首都失守 ================= */
  function phash(s){
    s = String(s); var h = 2166136261;
    for (var i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return (h >>> 0);
  }
  W.provinceStats = function(w, f){
    var n = w && w.nations ? w.nations[f.own] : null;
    var total = Math.max(6, (n && n.featCount) || 6);
    var h = phash('p' + (f.i != null ? f.i : f.f));
    var mult = f.isCap ? 2.6 : f.ter === '城市' ? 1.9 : f.ter === '平原' ? 1.12 : 0.86;
    var pop = ((n && n.pop ? n.pop : 8) / total) * mult * (0.82 + (h % 37) / 100);
    var eco = 0.55 + (h % 61) / 100 + (f.inv || 0) * 0.16 + (f.ter === '城市' ? 0.28 : 0) + (f.isCap ? 0.4 : 0);
    var ind = 1 + (h % 3) + (f.ter === '城市' ? 1 : 0) + (f.isCap ? 1 : 0) + (f.inv || 0);
    return {
      pop: Math.max(0.05, pop), eco: eco, ind: ind,
      dev: (f.inv || 0) + Math.min(3, provBS(f).length)
    };
  };
  W.provTotals = function(w, n){
    if (!w || !n) return { farm:0, shop:0, fort:0, market:0, school:0, port:0, watch:0, invest:0, taxGold:0, slots:0 };
    if (n._provTot && n._provTot.feats === n.featCount && n._provTot.count === (n.featCount || 0)) return n._provTot;
    var t = { farm:0, shop:0, fort:0, market:0, school:0, port:0, watch:0, invest:0, taxGold:0, slots:0 };
    for (var i = 0; i < w.feats.length; i++){
      var f = w.feats[i];
      if (f.own !== n.id) continue;
      var bs = provBS(f);
      for (var j = 0; j < bs.length; j++){
        if (t[bs[j]] != null) t[bs[j]]++;
      }
      t.invest += (f.inv || 0);
      t.slots += bs.length;
    }
    t.taxGold = t.market * 0.8 + t.invest * 1.15;
    t.feats = n.featCount;
    t.count = n.featCount || 0;
    n._provTot = t;
    n._schoolCount = t.school;
    return t;
  };
  W.invalidateProvTotals = function(n){ if (n) n._provTot = null; };
  W.investProvince = function(w, id, fid){
    var n = w.nations[id], f = featByFid(w, fid);
    if (!n || !f) return { ok:false, msg:'目标不存在' };
    if (f.own !== id) return { ok:false, msg:'不是你的省份' };
    if ((f.inv || 0) >= 3) return { ok:false, msg:'该省经济已开发到上限' };
    var cost = 180 + (f.inv || 0) * 90;
    if ((n.gold || 0) < cost) return { ok:false, msg:'金库不足，需要 ' + cost + ' 金' };
    n.gold -= cost; f.inv = (f.inv || 0) + 1; f.eco = W.provinceStats(w, f).eco;
    W.invalidateProvTotals(n);
    W.log(w, n.name + ' 向 ' + (f.z || '省份') + ' 投资 ' + cost + ' 金，地方经济提升', 'info');
    return { ok:true, msg:'地方投资完成，经济提升（-' + cost + ' 金）' };
  };
  W.pacifyProvince = function(w, id, fid){
    var n = w.nations[id], f = featByFid(w, fid);
    if (!n || !f) return { ok:false, msg:'目标不存在' };
    if (f.own !== id) return { ok:false, msg:'不是你的省份' };
    if ((f.resist || 0) < 0.04) return { ok:false, msg:'当地已经没有抵抗' };
    var cost = 70;
    if ((n.gold || 0) < cost) return { ok:false, msg:'金库不足，需要 70 金' };
    n.gold -= cost;
    f.resist = Math.max(0, (f.resist || 0) - 0.16);
    n.stab = Math.min(100, (n.stab || 50) + 1);
    W.log(w, n.name + ' 安抚 ' + (f.z || '占领区') + '，抵抗下降', 'info');
    return { ok:true, msg:'地方安抚完成，抵抗 -16%' };
  };
  W.forageGain = function(w, f){
    var st = W.provinceStats(w, f);
    return {
      gold: Math.max(45, Math.min(150, Math.round(35 + (st.eco || 0) * 30 + (f.inv || 0) * 15))),
      mp: Math.max(80, Math.min(420, Math.round(80 + (st.pop || 1) * 20))),
      resist: 0.08, stab: 1
    };
  };
  W.forageProvince = function(w, id, fid){
    var n = w.nations[id], f = featByFid(w, fid);
    if (!n || !f) return { ok:false, msg:'目标不存在' };
    if (f.own !== id) return { ok:false, msg:'不是你的省份' };
    if (f.reqDay !== undefined && f.reqDay !== null && (w.day - f.reqDay) < 30){
      return { ok:false, msg:'该省刚被征用过，还需 ' + (30 - (w.day - f.reqDay)) + ' 天' };
    }
    var g = W.forageGain(w, f);
    n.gold = (n.gold || 0) + g.gold;
    n.reserve = (n.reserve || 0) + g.mp;
    f.resist = Math.min(0.95, (f.resist || 0) + g.resist);
    n.stab = Math.max(0, (n.stab || 50) - g.stab);
    f.reqDay = w.day;
    W.log(w, n.name + ' 在 ' + (f.z || '省份') + ' 征粮征兵：+' + g.gold + ' 金 / +' + g.mp + ' 兵源，抵抗上升', 'warn');
    return { ok:true, msg:'征粮征兵完成：+' + g.gold + ' 金 / +' + g.mp + ' 兵源，抵抗 +8%，稳定 -1（30 天后再征）' };
  };

  W.armyReinforceInfo = function(w, id, a){
    if (!a) return { need: 0, cost: 0, troops: 0, max: 0 };
    var need = Math.max(0, Math.round((a.max || a.troops || 0) - (a.troops || 0)));
    return { need: need, cost: Math.round(need * 0.12), troops: Math.round(a.troops || 0), max: Math.round(a.max || a.troops || 0) };
  };
  W.reinforceArmy = function(w, id, aid){
    var n = w.nations[id];
    var a = (w.armies || []).filter(function(x){ return String(x.id) === String(aid) && x.owner === id; })[0];
    if (!n || !a) return { ok:false, msg:'找不到这支军团' };
    var info = W.armyReinforceInfo(w, id, a);
    if (!info.need) return { ok:false, msg:'这支部队已经满编' };
    if ((n.reserve || 0) < info.need) return { ok:false, msg:'兵源不足，需要 ' + info.need };
    if ((n.gold || 0) < info.cost) return { ok:false, msg:'金库不足，需要 ' + info.cost + ' 金' };
    n.reserve -= info.need; n.gold -= info.cost; a.troops = Math.min(a.max || (a.troops + info.need), (a.troops || 0) + info.need);
    W.log(w, n.name + ' 为 ' + (a.name || '军团') + ' 补充 ' + info.need + ' 兵员', 'info');
    return { ok:true, msg:'补员完成：+' + info.need + ' 兵员（-' + info.cost + ' 金 / -' + info.need + ' 兵源）' };
  };
  W.reinforceAll = function(w, id){
    var n = w.nations[id];
    if (!n) return { ok:false, msg:'国家不存在' };
    var armies = (w.armies || []).filter(function(a){ return a.owner === id; });
    if (!armies.length) return { ok:false, msg:'没有在役军团' };
    var filled = 0, hit = 0, spent = 0;
    for (var i = 0; i < armies.length; i++){
      var info = W.armyReinforceInfo(w, id, armies[i]);
      var take = Math.min(info.need, Math.max(0, Math.round(n.reserve || 0)));
      if (take <= 0) continue;
      var cost = Math.round(take * 0.12);
      if ((n.gold || 0) < cost) break;
      n.reserve = (n.reserve || 0) - take;
      n.gold = (n.gold || 0) - cost;
      armies[i].troops = Math.min(armies[i].max || (armies[i].troops + take), (armies[i].troops || 0) + take);
      filled += take; spent += cost; hit++;
    }
    if (!filled) return { ok:false, msg:'兵源或金库不足，无法补员' };
    W.log(w, n.name + ' 全军补员 ' + filled + ' 兵员，涉及 ' + hit + ' 支军团', 'info');
    return { ok:true, msg:'全军补员：+' + filled + ' 兵员 / ' + hit + ' 支军团（-' + spent + ' 金）' };
  };

  W.localRecruit = function(w, id, fid){
    var n = w.nations[id], f = featByFid(w, fid);
    if (!n || !f) return { ok:false, msg:'目标不存在' };
    if (f.own !== id) return { ok:false, msg:'不是你的省份' };
    if ((n.reserve || 0) < 180) return { ok:false, msg:'兵源不足，需要 180' };
    if ((n.gold || 0) < 110) return { ok:false, msg:'金库不足，需要 110 金' };
    var a = W.spawnArmy(w, n, 180);
    if (!a) return { ok:false, msg:'无法组建守备队' };
    n.gold -= 110; n.reserve -= 180;
    a.lon = f.c[0]; a.lat = f.c[1]; a.tf = f.i; a.garrison = true;
    a.name = (f.z || '地方') + '守备队';
    W.log(w, n.name + ' 在 ' + (f.z || '省份') + ' 组建地方守备队', 'info');
    return { ok:true, msg:'地方守备队已组建（180 人）' };
  };

  var techCost0 = W.techCost;
  W.techCost = function(n){
    var c = techCost0(n);
    var school = n && n._schoolCount != null ? n._schoolCount : (n && n.buildSchool ? n.buildSchool : 0);
    return Math.round(c * (1 - Math.min(0.3, school * 0.02)));
  };

  var provTick0 = W.tick;
  W.tick = function(w){
    provTick0(w);
    if (!w || w.over) return;
    var ids = Object.keys(w.nations);
    for (var i = 0; i < ids.length; i++){
      var n = w.nations[ids[i]];
      if (!n || !n.alive) continue;
      var t = W.provTotals(w, n);
      if (t.taxGold) n.gold += t.taxGold;
      if (t.port) n.reserve += t.port * 1.5;
      /* AI 地方经营：每国约 60 天一次，避免同一天几十条日志 */
      if (n.id !== w.player && ((w.day + i * 13) % 60) === 0 && (n.gold || 0) > 520){
        var own = [];
        for (var fi = 0; fi < w.feats.length; fi++) if (w.feats[fi].own === n.id) own.push(w.feats[fi]);
        if (own.length){
          var pf = own[(Math.floor(w.day / 5) + i * 7) % own.length];
          if ((pf.inv || 0) < 3 && (n.gold || 0) > 360){
            n.gold -= 180 + (pf.inv || 0) * 90; pf.inv = (pf.inv || 0) + 1;
            W.invalidateProvTotals(n);
          }
          if ((n.gold || 0) > 520 && provBS(pf).length < W.buildSlots(pf)){
            var at = pf.ter === '城市' ? 'market' : pf.ter === '平原' ? 'farm' : 'watch';
            W.build(w, n.id, pf.i, at);
          }
        }
      }
    }
  };

  if (typeof window !== 'undefined') window.__v7 = { ideas: IDEAS, divbat: DIVBAT, focus: FOCUS7 };
})();

  global.WW_ENGINE = W;
  if (typeof module !== 'undefined' && module.exports) module.exports = W;
})(typeof window !== 'undefined' ? window : globalThis);
