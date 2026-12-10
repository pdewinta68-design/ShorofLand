/* Shared Shorof Land chibi renderer. The same saved avatar is used by the portal and Avatar Studio. */
(() => {
  'use strict';
  const COLORS = ['#44866b','#416c9d','#bf7750','#8b78ad','#c68a43','#267b83','#a64e68','#657b39','#34404b','#f0e0bf'];
  const FEMALE = new Set(['Aisyah','Maryam','Fatimah','Khadijah','Hafshah','Salma','Nadia','Hana','Nabila','Zakiyah']);
  const SKIN = ['#f1c5a0','#d9a47d','#b77e56','#edbc98'];
  const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const color = (value, fallback) => COLORS[Number.isInteger(Number(value)) && Number(value) >= 0 && Number(value) < COLORS.length ? Number(value) : fallback];
  function render(config = {}, character = 'Zaid', label = 'Avatar', options = {}) {
    const cfg = config && typeof config === 'object' ? config : {};
    const girl = cfg.gender === 'akhwat' || cfg.gender === 'female' || FEMALE.has(String(character));
    const skin = SKIN[Math.max(0, ['Zaid','Aisyah','Umar','Maryam','Hasan','Fatimah','Ali','Khadijah','Yusuf','Hafshah','Bilal','Salma','Hamzah','Nadia','Faris','Hana','Nabila','Zakiyah','Hafiz','Guru Ahmad'].indexOf(String(character))) % SKIN.length];
    const shirt = color(cfg.shirtColor, 0), lower = color(cfg.pantsColor, 8), shoes = color(cfg.shoesColor, 8);
    const hair = color(cfg.hairColor, 8), hijab = color(cfg.hijabColor, 2), accessoryColor = color(cfg.accessoryColor, 4);
    const shirtIndex = Math.max(0, Number(cfg.shirt) || 0), lowerIndex = Math.max(0, Number(cfg.pants) || 0), shoeIndex = Math.max(0, Number(cfg.shoes) || 0);
    const capIndex = cfg.cap === undefined ? (girl ? 0 : 1) : Math.max(0, Number(cfg.cap) || 0), bagIndex = Math.max(0, Number(cfg.bag) || 0);
    const glassesIndex = Math.max(0, Number(cfg.glasses) || 0), headsetIndex = Math.max(0, Number(cfg.headset) || 0), accessoryIndex = Math.max(0, Number(cfg.accessory) || 0);
    const hairShape = [
      '<path d="M31 39Q27 8 60 8Q94 8 90 40L78 28Q57 36 39 28Z" fill="'+hair+'"/>',
      '<path d="M29 40Q24 8 62 8Q96 10 91 42L76 23Q55 37 29 40Z" fill="'+hair+'"/>',
      '<g fill="'+hair+'"><circle cx="35" cy="25" r="14"/><circle cx="49" cy="15" r="15"/><circle cx="65" cy="14" r="15"/><circle cx="81" cy="25" r="14"/><path d="M31 31Q58 5 89 31L83 43H34Z"/></g>',
      '<path d="M29 42Q22 7 61 7Q99 8 91 43L72 30 61 43 53 28 38 42Z" fill="'+hair+'"/>'
    ][Math.min(3, Math.max(0, Number(cfg.hair) || 0))];
    const hijabShape = [
      '<path d="M25 53Q20 8 60 7Q100 8 95 53L101 93Q60 111 19 93Z" fill="'+hijab+'" stroke="#fff5df" stroke-width="2"/><path d="M31 52Q31 18 60 17Q89 18 89 52" fill="none" stroke="#fff4e4" stroke-width="4" opacity=".65"/>',
      '<path d="M24 52Q21 7 60 7Q99 8 96 52L100 101Q60 118 20 101Z" fill="'+hijab+'" stroke="#fff5df" stroke-width="2"/><path d="M29 52Q30 17 60 17Q90 17 91 52" fill="none" stroke="#fff4e4" stroke-width="4" opacity=".55"/>',
      '<path d="M23 52Q20 7 60 7Q100 8 97 52L109 101Q60 120 11 101Z" fill="'+hijab+'" stroke="#fff5df" stroke-width="2"/><path d="M29 52Q30 17 60 17Q90 17 91 52" fill="none" stroke="#fff4e4" stroke-width="4" opacity=".55"/>'
    ][Math.min(2, Math.max(0, Number(cfg.hijab) || 0))];
    const shirtShape = [
      '<path d="M34 82Q60 68 86 82L91 124H29Z" fill="'+shirt+'"/>',
      '<path d="M34 82L48 75 60 87 72 75 86 82L91 124H29Z" fill="'+shirt+'"/>',
      '<path d="M32 82Q60 68 88 82L94 132H26Z" fill="'+shirt+'"/>',
      '<path d="M35 81Q60 72 85 81L97 133H23Z" fill="'+shirt+'"/>'
    ][Math.min(3, shirtIndex)];
    const skirt = girl && lowerIndex === 2
      ? '<path d="M31 111Q60 102 89 111L105 144Q60 151 15 144Z" fill="'+lower+'" stroke="#fff1d8" stroke-width="2"/>'
      : '<path d="M43 111L41 139M77 111L79 139" stroke="'+lower+'" stroke-width="'+(lowerIndex===1?13:16)+'" stroke-linecap="round"/>';
    const shoesShape = '<path d="M30 140Q40 136 50 140L51 148H27Q24 144 30 140ZM70 140Q80 136 90 140L93 148H69Z" fill="'+shoes+'" stroke="#fff5df" stroke-width="2"/><path d="M30 145H48M72 145H90" stroke="#fff" stroke-width="2" opacity=".7"/>';
    const bag = bagIndex === 0 ? '' : '<path d="M29 82Q14 87 18 120L31 124 38 91Z" fill="'+(bagIndex===1?'#a96d43':'#d0a45e')+'" stroke="#674b35" stroke-width="3"/><path d="M29 86Q35 79 41 84" fill="none" stroke="#f6dfae" stroke-width="3"/>';
    const headBack = girl ? hijabShape : '';
    const headFront = girl ? '' : hairShape;
    const cap = !girl && capIndex > 0 ? (capIndex === 3
      ? '<path d="M25 31Q27 5 60 5Q93 5 95 31Z" fill="'+accessoryColor+'" stroke="#674c38" stroke-width="3"/><path d="M20 32H100" stroke="#674c38" stroke-width="6" stroke-linecap="round"/>'
      : '<path d="M29 27Q30 8 60 8Q90 8 91 27Z" fill="'+(capIndex===2?'#33433e':'#fffaf0')+'" stroke="#8e806b" stroke-width="3"/><path d="M25 28H95" stroke="'+(capIndex===2?'#1e302b':'#d6cbb5')+'" stroke-width="6" stroke-linecap="round"/>') : '';
    const glasses = glassesIndex === 0 ? '' : '<g stroke="#4c514b" stroke-width="3.5" fill="none"><rect x="36" y="43" width="20" height="17" rx="6"/><rect x="64" y="43" width="20" height="17" rx="6"/><path d="M56 50H64"/></g>';
    const headset = headsetIndex === 0 ? '' : '<g fill="none" stroke="'+accessoryColor+'" stroke-width="5"><path d="M27 51Q27 9 60 9Q93 9 93 51"/><rect x="22" y="45" width="10" height="22" rx="5" fill="'+accessoryColor+'"/><rect x="88" y="45" width="10" height="22" rx="5" fill="'+accessoryColor+'"/></g>';
    const accessory = accessoryIndex === 0 ? '' : accessoryIndex === 1
      ? '<g fill="'+accessoryColor+'"><circle cx="84" cy="27" r="7"/><ellipse cx="84" cy="16" rx="4" ry="8"/><ellipse cx="95" cy="27" rx="8" ry="4"/><ellipse cx="84" cy="38" rx="4" ry="8"/><ellipse cx="73" cy="27" rx="8" ry="4"/></g><circle cx="84" cy="27" r="3" fill="#fff0bd"/>'
      : '<path d="M76 87L88 101" stroke="'+accessoryColor+'" stroke-width="5"/><circle cx="89" cy="103" r="6" fill="'+accessoryColor+'"/>';
    const mood = options.mood || 'idle';
    const walking = options.walking ? ' is-walking' : '';
    const beard = String(character) === 'Guru Ahmad' ? '<path d="M42 65Q60 89 78 65Q76 93 60 94Q44 93 42 65Z" fill="#49392f" opacity=".9"/>' : '';
    const shirtDetails = shirtIndex === 1 ? '<path d="M60 84V122" stroke="#fff" stroke-width="2" opacity=".65"/><circle cx="64" cy="96" r="2" fill="#fff"/>' : shirtIndex === 2 ? '<path d="M44 86L52 101M76 86L68 101" stroke="#fff" stroke-width="2" opacity=".55"/>' : '';
    const expression = mood === 'bad'
      ? '<path d="M52 68Q60 60 68 68" stroke="#874e43" stroke-width="2.7" fill="none" stroke-linecap="round"/>'
      : mood === 'concerned'
        ? '<path d="M52 68Q60 64 68 68" stroke="#874e43" stroke-width="2.7" fill="none" stroke-linecap="round"/>'
        : mood === 'excited'
          ? '<ellipse cx="60" cy="67" rx="6" ry="8" fill="#874e43"/><ellipse cx="60" cy="70" rx="3" ry="3" fill="#f6a7a0"/>'
          : '<path d="M51 64Q60 73 69 64" stroke="#874e43" stroke-width="2.7" fill="none" stroke-linecap="round"/>' ;
    return `<svg class="shoro-chibi${walking}" viewBox="0 0 120 156" role="img" aria-label="Avatar ${esc(label)}"><ellipse cx="60" cy="151" rx="36" ry="4" fill="#234c3b" opacity=".2"/>${bag}${skirt}${girl && lowerIndex===2 ? '' : shoesShape}<path d="M34 83L20 107M86 83L100 107" stroke="${shirt}" stroke-width="14" stroke-linecap="round"/><circle cx="19" cy="109" r="7" fill="${skin}"/><circle cx="101" cy="109" r="7" fill="${skin}"/>${shirtShape}${shirtDetails}${headBack}<ellipse cx="60" cy="47" rx="30" ry="34" fill="${skin}" stroke="#fff5df" stroke-width="2"/>${headFront}${cap}<circle cx="48" cy="49" r="3.8" fill="#263934"/><circle cx="72" cy="49" r="3.8" fill="#263934"/><circle cx="40" cy="60" r="5" fill="#ee9f96" opacity=".58"/><circle cx="80" cy="60" r="5" fill="#ee9f96" opacity=".58"/>${expression}${beard}${glasses}${headset}${accessory}${girl && lowerIndex===2 ? shoesShape : ''}</svg>`;
  }
  window.ShoroAvatarRenderer = { render, female: name => FEMALE.has(String(name)) };
})();
