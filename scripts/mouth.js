// Профиль речевого тракта. Схемы имеют общую систему координат.
// Ориентиры: eLAUT, Universität des Saarlandes, Glossar и Deutsch.
// Goethe-Institut, Laute(r) bitte!, с. 94. Положения показаны условно.
(() => {
  'use strict';
  const samples = {
    rest: {
      label: 'Старт', title: 'Перед звуком',
      note: 'Расслабьте челюсть. Слегка разведите губы. Кончик языка свободно лежит у нижних зубов. Пока помолчите.',
      alt: 'Губы чуть разомкнуты. Язык опущен. Голос ещё не звучит.'
    },
    m: {
      label: '[m]', title: 'Сомкните губы',
      note: 'Начните русское «мама» и задержите первый звук. Губы касаются друг друга. Голос уже звучит, воздух выходит через нос. Теперь раскройте губы для гласного.',
      alt: 'Воздух от голосовых складок поднимается за языком и выходит через нос. Губы сомкнуты, язык внизу.'
    },
    n: {
      label: '[n]', title: 'Поднимите кончик языка',
      note: 'Оставьте губы чуть открытыми. Коснитесь кончиком языка бугорка сразу за верхними зубами. Воздух выходит через нос. Опустите кончик языка, чтобы перейти к гласному.',
      alt: 'Язык касается бугорка за верхними зубами и закрывает проход во рту. Губы разомкнуты, воздух выходит через нос.'
    },
    a: {
      label: '[a]', title: 'Опустите челюсть',
      note: 'Откройте рот свободно. Язык лежит низко, кончик у нижних зубов. Сохраните голос. Воздух теперь выходит через рот.',
      alt: 'Рот открыт широко. Язык опущен. Путь в нос закрыт мягким нёбом, воздух выходит через рот.'
    },
    i: {
      label: '[iː]', title: 'Поднимите переднюю часть языка',
      note: 'Слегка растяните губы, как при улыбке. Кончик языка остаётся у нижних зубов. Приподнимите переднюю часть языка, оставив проход для воздуха. Протяните гласный. Знак ː показывает долготу.',
      alt: 'Губы немного разомкнуты, язык спереди поднят близко к нёбу. Узкий проход сохранён, воздух выходит через рот.'
    }
  };

  const svg = k => {
    const nasal = k === 'm' || k === 'n';
    const neutral = k === 'rest';
    const gap = {m:0,n:13,a:34,i:10,rest:8}[k];
    const jaw = {m:0,n:6,a:24,i:5,rest:4}[k];
    const tongue = {
      m:'M111 151 C122 146 133 136 159 133 Q184 130 205 147 Q222 162 221 192',
      rest:'M111 155 C125 151 143 140 163 139 Q195 137 210 157 Q222 173 221 192',
      n:'M124 111 Q108 115 108 130 Q108 143 114 154',
      a:'M112 174 Q125 162 157 159 Q188 155 205 164 Q221 173 221 192',
      i:'M111 155 Q123 145 134 124 C150 99 175 102 189 115 Q219 140 221 192'
    }[k];
    const velum = nasal || neutral
      ? 'M181 79 Q211 81 219 108 Q227 129 217 130 Q211 131 208 118 Q204 104 181 94'
      : 'M181 79 C207 77 228 72 248 83 L250 94 Q243 93 244 105 Q243 112 237 107 Q234 94 214 95 L181 94';
    const stream = nasal
      ? 'M236 211 C238 184 242 151 237 114 C231 73 216 61 179 60 C142 59 117 60 95 75 Q81 84 69 96 L40 114'
      : k === 'i'
      ? 'M236 211 C237 166 222 117 201 106 C176 94 150 96 131 114 C122 123 118 140 102 141 Q71 143 34 143'
      : 'M236 211 C240 170 223 136 194 132 Q153 126 115 147 C96 157 63 155 34 155';
    const point = nasal ? 'M45 102 L36 117 L54 116' :
      k === 'i' ? 'M45 134 L30 143 L45 152' : 'M45 146 L30 155 L45 164';
    const closure = nasal ? (k==='m' ? 'M64 138 Q75 136 86 138' : 'M111 116 Q115 111 124 110') : '';
    const y = 138+gap;
    const outline = 'M84 11 L84 26 C79 43 68 59 48 76 Q37 87 50 93 L62 96';
    return `<svg class="mt-map" viewBox="14 0 267 244" aria-label="${samples[k].alt}" role="img" xmlns="http://www.w3.org/2000/svg">
       <g stroke-linejoin="round" stroke-linecap="round" stroke-width="1.8">
         <path class="mt-tissue" stroke="none" d="${outline} L77 101 L78 116 Q70 122 65 129 L68 138 H94 L111 119 L180 94 L215 111 L240 111 L248 237 H270 V11Z"/>
         <path class="mt-space" d="M62 96 Q78 79 88 59 Q102 35 139 31 C186 25 229 38 245 75 Q257 102 252 151 L248 238 H218 L218 192 L181 180 L99 ${158+jaw} L79 ${y} L67 ${y} V138 H85 L106 136 L109 114 Q135 92 181 94 L195 88 V78 Q135 76 110 89 Q94 96 77 101Z"/>
         <path class="mt-skin" d="${outline} M77 101 L75 118 M78 41 Q86 37 92 39"/>
         <path class="mt-skin" d="M62 96 Q78 79 88 59 Q102 35 139 31 C186 25 229 38 245 75 Q257 102 252 151 L248 237"/>
         <path class="mt-skin" d="M77 101 Q106 91 115 87 Q141 77 181 79"/>
         <path class="mt-ridge" d="M121 60 Q130 48 155 49 Q169 48 171 52 Q171 56 160 56 M127 72 Q149 61 176 65"/>
         <path class="mt-soft" d="${velum}"/>
         <path class="mt-upper" d="M75 118 L77 101 C110 91 118 78 181 79 L181 94 Q144 93 124 110 Q117 110 111 116 L103 124 H87Z"/>
         <path class="mt-skin" d="M77 101 C110 91 118 78 181 79 M181 94 Q144 93 124 110 Q117 110 111 116 L103 124"/>
         <path class="mt-tooth" d="M94 117 Q102 116 106 122 L104 134 Q101 137 95 134Z"/>
         <path class="mt-lip" d="M75 118 C81 120 89 122 90 131 Q91 138 84 138 Q75 136 66 138 Q54 136 63 126Z"/>
         <path class="mt-tissue" d="M76 ${y+13} L105 ${145+jaw} Q136 ${160+jaw} 169 ${165+jaw} L214 180 L222 237 H152 Q151 ${209+jaw} 129 ${198+jaw} C109 ${190+jaw} 78 ${206+jaw} 75 ${173+jaw} Q80 ${158+jaw} 76 ${y+13}"/>
         <path class="mt-tooth" d="M99 ${142+jaw} Q104 ${140+jaw} 109 ${142+jaw} L112 ${159+jaw} L101 ${159+jaw}Z"/>
         <path class="mt-lip" d="M65 ${y} Q72 ${y-2} 85 ${y} Q95 ${y+2} 87 ${y+10} L76 ${y+14} C67 ${y+14} 57 ${y+5} 65 ${y}Z"/>
         <path class="mt-tongue" d="${k==='n'
            ? tongue+' Q128 175 151 177 L208 208 L221 198 Q224 160 200 141 C171 118 146 137 124 111Z'
            : tongue+' L220 210 Q184 192 161 '+(181+jaw*0.5)+' Q126 '+(179+jaw*0.5)+' 111 '+(151+jaw)+'Z'}"/>
         ${neutral?'':`<path class="mt-voice" d="M219 230 L226 230 L229 223 L233 236 L237 218 L241 230 H249"/>
           <path class="mt-stream" d="${stream}"/><path class="mt-tip" d="${point}Z"/>`}
         ${closure?`<path class="mt-halo" d="${closure}"/><path class="mt-stop" d="${closure}"/>`:''}
       </g>
    </svg>`;
  };

  function diagram(k) {
    return `<div class="mt-section"><span class="mt-tag"${k==='rest'?' hidden':''}>${samples[k].label}</span>${svg(k)}</div>`;
  }
  function frame(k) {
    if (k==='mn' || k==='ai'){
      const pair=k==='mn';
      return `<div class="mt-parallel">${diagram(k[0])}${diagram(k[1])}</div>
        ${legend(pair)}
        <div class="mt-notes"><strong>${pair?'Где преграда?':'Как высоко поднят язык?'}</strong>
        ${pair?'Для [m] сомкните губы. Для [n] разомкните их и коснитесь языком бугорка за верхними зубами. Путь через нос в обоих случаях открыт.':'Для [a] опустите челюсть и держите язык низко. Для [iː] рот приоткрыт совсем немного, передняя часть языка приближается к нёбу. У обоих звуков воздух идёт через рот.'}</div>`;
    }
    return `${diagram(k)}${k==='rest'?'':legend(k==='m'||k==='n')}
      <div class="mt-notes"><strong>${samples[k].title}</strong>${samples[k].note}</div>`;
  }
  function legend(nasal){
    return `<div class="mt-key">
      ${nasal?'<span><i class="mt-stripe"></i>Смыкание</span>':''}
      <span><i class="mt-flow">→</i>Воздух</span>
      <span><i class="mt-wave"><svg viewBox="0 0 22 18" aria-hidden="true"><path d="M1 10H5L8 3L11 15L14 2L17 10H21"/></svg></i>Голос</span>
    </div>`;
  }
  window.mouth = (key='m') => {
    const code = String(key).toLowerCase().replace(/[\[\]ː:]/g,'');
    const level = /i/.test(code)?3:/n/.test(code)?2:1;
    const first = samples[code]?code:code==='mn'||code==='ai'?code:code[0]==='n'?'n':'m';
    const stage = ['rest','m',...(level>1?['n']:[]),'a',...(level>2?['i']:[])];
    const groups=level===3?['mn','ai']:level===2?['mn']:[];
    const names={rest:'Положение перед звуком',m:'Звук м',n:'Звук н',a:'Звук а',i:'Долгий звук и',mn:'Сравнить звуки м и н',ai:'Сравнить звуки а и долгий и'};
    const btn = (k,caption) => `<button type="button" class="mt-select" data-mt-view="${k}" aria-pressed="${k===first}" aria-label="${names[k]}">${caption}</button>`;
    return `<div class="mt" role="group" aria-label="Схема произношения">
      <div class="mt-heading">Вид сбоку</div>
      <div class="mt-options" role="group" aria-label="Выберите положение">${stage.map(k=>btn(k,samples[k].label)).join('')}</div>
      <div class="mt-display" aria-live="polite" aria-atomic="true">${frame(first)}</div>
      ${groups.length?`<div class="mt-compare">${groups.map(k=>btn(k,k==='mn'?'[m] и [n] рядом':'[a] и [iː] рядом')).join('')}</div>`:''}
      <details class="mt-structure"><summary>Как воздух попадает в нос?</summary>Проведите языком по нёбу от верхних зубов чуть назад. Сначала Вы почувствуете твёрдую часть. Дальше расположено мягкое нёбо. На схеме это подвижный участок над задней частью языка. Сравните [m] и [a]. При [m] мягкое нёбо опускается и открывает путь в нос. При [a] оно поднимается и закрывает этот путь. Движение голосовых складок в горле отмечено волнистой линией.</details>
      <div class="mt-foot">Схема условная. Выбирайте звуки по очереди и повторяйте движения.</div>
    </div>`;
  };

  document.addEventListener('click',event=>{
    const btn=event.target.closest?.('button[data-mt-view]');
    if(!btn)return;
    const box=btn.closest('.mt');
    if(!box)return;
    const item=btn.dataset.mtView;
    box.querySelectorAll('[data-mt-view]').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
    box.querySelector('.mt-display').innerHTML=frame(item);
  });
})();
