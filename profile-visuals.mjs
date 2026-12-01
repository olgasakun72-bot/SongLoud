export const bannerPresets={none:'Свой баннер',synthwave:'Кибер-сетка',aurora:'Северное сияние',warp:'Звёздный варп',equalizer:'Эквалайзер',lava:'Лавовая лампа',matrix:'Матрица',tokyo:'Ночной Токио',vinyl:'Виниловая студия',acid:'Кислотный гранж',obsidian:'Золотой обсидиан'};
export const backgroundOptions=['banner','stars','haze','grid','carbon','custom'];
export const entryOptions=['none','fade','glitch','vinyl','neon','flip'];
export const borderOptions=['glass','cyber','neon','retro'];
export function visualChoice(value, choices, fallback){return choices.includes(value)?value:fallback}
export function safeImage(value){try{let u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password?u.href:null}catch{return null}}
export function setBackgroundImage(element,url){element.style.backgroundImage=url?`url(${JSON.stringify(url)})`:''}
