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
      `<path d="M31 39Q27 8 60 8Q94 8 90 40L78 28Q57 36 39 28Z" fill="${hair}"/>`,
      `<path d="M29 40Q24 8 62 8Q96 10 91 42L76 23Q55 37 29 40Z" fill="${hair}"/>`,
      `<g fill="${hair}"><circle cx="35" cy="25" r="14"/><circle cx="49" cy="15" r="15"/><circle cx="65" cy="14" r="15"/><circle cx="81" cy="25" r="14"/><path d="M31 31Q58 5 89 31L83 43H34Z"/></g>`,
      `<path d="M29 42Q22 7 61 7Q99 8 91 43L72 30 61 43 53 28 38 42Z" fill="${hair}"/>`,
      `<path d="M30 40Q28 10 60 9Q92 10 90 39L83 26Q72 34 60 35Q48 34 37 26Z" fill="${hair}"/><path d="M37 44Q48 38 60 38Q72 38 83 44" stroke="#ffffff44" stroke-width="2" fill="none"/>`,
      `<path d="M28 41Q24 8 60 8Q96 8 92 41L84 26Q72 18 60 18Q48 18 36 26Z" fill="${hair}"/><path d="M41 28L35 43M79 28L85 43" stroke="#ffffff33" stroke-width="2"/>`
    ][Math.min(5, shirtIndex >= 0 ? Math.max(0, Number(cfg.hair) || 0) : 0)];

    const hijabShape = [
      `<path d="M25 53Q20 8 60 7Q100 8 95 53L101 93Q60 111 19 93Z" fill="${hijab}" stroke="#fff5df" stroke-width="2"/><path d="M31 52Q31 18 60 17Q89 18 89 52" fill="none" stroke="#fff4e4" stroke-width="4" opacity=".65"/>`,
      `<path d="M24 52Q21 7 60 7Q99 8 96 52L100 101Q60 118 20 101Z" fill="${hijab}" stroke="#fff5df" stroke-width="2"/><path d="M29 52Q30 17 60 17Q90 17 91 52" fill="none" stroke="#fff4e4" stroke-width="4" opacity=".55"/>`,
      `<path d="M23 52Q20 7 60 7Q100 8 97 52L109 101Q60 120 11 101Z" fill="${hijab}" stroke="#fff5df" stroke-width="2"/><path d="M29 52Q30 17 60 17Q90 17 91 52" fill="none" stroke="#fff4e4" stroke-width="4" opacity=".55"/>`,
      `<path d="M24 52Q22 7 60 7Q98 8 96 52L103 109Q60 124 17 109Z" fill="${hijab}" stroke="#fff5df" stroke-width="2"/><path d="M31 52Q32 17 60 17Q88 17 89 52" fill="none" stroke="#fff6e8" stroke-width="3" opacity=".7"/><path d="M24 88Q43 100 60 100Q77 100 96 88" stroke="#ffffff38" stroke-width="3" fill="none"/>`,
      `<path d="M24 52Q22 7 60 7Q98 8 96 52L100 102Q84 116 60 121Q36 116 20 102Z" fill="${hijab}" stroke="#fff5df" stroke-width="2"/><path d="M28 44Q45 34 60 34Q75 34 92 44" stroke="#ffffff50" stroke-width="4" fill="none" stroke-linecap="round"/>`
    ][Math.min(4, Math.max(0, Number(cfg.hijab) || 0))];

    const shirtShape = [
      `<path d="M34 82Q60 68 86 82L91 124H29Z" fill="${shirt}"/>`,
      `<path d="M34 82L48 75 60 87 72 75 86 82L91 124H29Z" fill="${shirt}"/>`,
      `<path d="M32 82Q60 68 88 82L94 132H26Z" fill="${shirt}"/>`,
      `<path d="M35 81Q60 72 85 81L97 133H23Z" fill="${shirt}"/>`,
      `<path d="M31 80Q60 68 89 80L98 138Q60 147 22 138Z" fill="${shirt}"/><path d="M39 92Q60 102 81 92" stroke="#ffffff30" stroke-width="3" fill="none"/>`,
      `<path d="M33 80Q60 69 87 80L92 94Q60 102 28 94Z" fill="${shirt}"/><path d="M29 95Q60 102 91 95L97 136Q60 145 23 136Z" fill="${shirt}" opacity=".92"/>`,
      `<path d="M33 81Q60 70 87 81L97 140Q60 149 23 140Z" fill="${shirt}"/><path d="M42 83L60 95 78 83" stroke="#fff1d0" stroke-width="3" fill="none" stroke-linecap="round"/>`,
      `<path d="M31 82Q60 68 89 82L93 106Q60 112 27 106Z" fill="${shirt}"/><path d="M28 106Q60 114 92 106L96 138Q60 145 24 138Z" fill="${shirt}" opacity=".87"/><path d="M60 84V114" stroke="#ffffff55" stroke-width="2"/>`,
      `<path d="M34 82Q60 70 86 82L91 94Q60 103 29 94Z" fill="${shirt}"/><path d="M26 94H94V132H26Z" rx="12" fill="${shirt}" opacity=".9"/><path d="M30 109H90" stroke="#fff1d5" stroke-width="3" opacity=".6"/>`
    ][Math.min(8, shirtIndex)];

    const lowerShape = [
      `<path d="M43 111L41 139M77 111L79 139" stroke="${lower}" stroke-width="16" stroke-linecap="round"/>`,
      `<path d="M43 111L41 139M77 111L79 139" stroke="${lower}" stroke-width="13" stroke-linecap="round"/>`,
      `<path d="M31 111Q60 102 89 111L105 144Q60 151 15 144Z" fill="${lower}" stroke="#fff1d8" stroke-width="2"/>`,
      `<path d="M39 110L37 140M81 110L83 140" stroke="${lower}" stroke-width="18" stroke-linecap="round"/><path d="M49 111Q60 116 71 111" stroke="#fff" stroke-width="2" opacity=".35"/>`,
      `<path d="M32 110Q60 106 88 110L96 143Q60 149 24 143Z" fill="${lower}" stroke="#fff1d8" stroke-width="2"/><path d="M60 111V143" stroke="#ffffff55" stroke-width="2"/>`,
      `<path d="M36 109L34 138M84 109L86 138" stroke="${lower}" stroke-width="11" stroke-linecap="round"/><path d="M28 113Q60 121 92 113" stroke="#ffffff44" stroke-width="3" fill="none"/>`
    ][Math.min(5, lowerIndex)];

    const shoesShapes = [
      `<path d="M30 140Q40 136 50 140L51 148H27Q24 144 30 140ZM70 140Q80 136 90 140L93 148H69Z" fill="${shoes}" stroke="#fff5df" stroke-width="2"/><path d="M30 145H48M72 145H90" stroke="#fff" stroke-width="2" opacity=".7"/>`,
      `<path d="M28 141Q40 133 52 141L54 148H26Q23 145 28 141ZM68 141Q80 133 92 141L94 148H66Z" fill="${shoes}" stroke="#fff5df" stroke-width="2"/><path d="M31 144H49M71 144H89" stroke="#fff" stroke-width="2" opacity=".7"/>`,
      `<path d="M29 140Q39 136 49 140L53 148H27Q24 145 29 140ZM71 140Q81 136 91 140L95 148H69Z" fill="${shoes}" stroke="#fff5df" stroke-width="2"/><path d="M35 140V148M85 140V148" stroke="#fff" stroke-width="2" opacity=".7"/>`,
      `<path d="M30 142Q38 136 48 142L50 148H28Q25 145 30 142ZM72 142Q80 136 90 142L92 148H70Z" fill="${shoes}" stroke="#fff5df" stroke-width="2"/><circle cx="39" cy="144" r="1.5" fill="#fff"/><circle cx="81" cy="144" r="1.5" fill="#fff"/>`,
      `<path d="M29 143Q41 136 51 143L52 148H27Q24 145 29 143ZM69 143Q81 136 91 143L92 148H67Z" fill="${shoes}" stroke="#fff5df" stroke-width="2"/><path d="M31 142Q40 139 48 142M73 142Q82 139 90 142" stroke="#ffffff90" stroke-width="2"/>`
    ][Math.min(4, shoeIndex)];

    const bag = bagIndex === 0 ? '' : bagIndex === 1
      ? `<path d="M29 82Q14 87 18 120L31 124 38 91Z" fill="#a96d43" stroke="#674b35" stroke-width="3"/><path d="M29 86Q35 79 41 84" fill="none" stroke="#f6dfae" stroke-width="3"/>`
      : bagIndex === 2
      ? `<path d="M29 82Q14 87 18 120L31 124 38 91Z" fill="#d0a45e" stroke="#674b35" stroke-width="3"/><path d="M29 86Q35 79 41 84" fill="none" stroke="#f6dfae" stroke-width="3"/>`
      : `<path d="M28 83Q12 90 18 121L33 123 40 90Z" fill="#c78978" stroke="#704a42" stroke-width="3"/><path d="M29 86Q34 81 39 84" fill="none" stroke="#ffe0db" stroke-width="3"/>`;

    const headBack = girl ? hijabShape : '';
    const headFront = girl ? '' : hairShape;
    const cap = !girl && capIndex > 0 ? (capIndex === 4
      ? `<path d="M26 24Q31 8 60 8Q89 8 94 24Z" fill="#f0f2ef" stroke="#8e806b" stroke-width="3"/><path d="M25 26H95" stroke="#4b7f6f" stroke-width="5" stroke-linecap="round"/>`
      : capIndex === 3
      ? `<path d="M25 31Q27 5 60 5Q93 5 95 31Z" fill="${accessoryColor}" stroke="#674c38" stroke-width="3"/><path d="M20 32H100" stroke="#674c38" stroke-width="6" stroke-linecap="round"/>`
      : `<path d="M29 27Q30 8 60 8Q90 8 91 27Z" fill="${(capIndex===2?'#33433e':'#fffaf0')}" stroke="#8e806b" stroke-width="3"/><path d="M25 28H95" stroke="${(capIndex===2?'#1e302b':'#d6cbb5')}" stroke-width="6" stroke-linecap="round"/>`) : '';

    const glasses = glassesIndex === 0 ? '' : glassesIndex === 2
      ? `<g stroke="#4c514b" stroke-width="3.3" fill="none"><rect x="34" y="43" width="22" height="15" rx="2"/><rect x="64" y="43" width="22" height="15" rx="2"/><path d="M56 50H64"/></g>`
      : glassesIndex === 3
      ? `<g stroke="#8a5b46" stroke-width="3" fill="none"><circle cx="46" cy="51" r="9"/><circle cx="74" cy="51" r="9"/><path d="M55 50H65"/></g>`
      : `<g stroke="#4c514b" stroke-width="3.5" fill="none"><rect x="36" y="43" width="20" height="17" rx="6"/><rect x="64" y="43" width="20" height="17" rx="6"/><path d="M56 50H64"/></g>`;

    const headset = headsetIndex === 0 ? '' : headsetIndex === 2
      ? `<g fill="none" stroke="${accessoryColor}" stroke-width="5"><path d="M27 51Q27 9 60 9Q93 9 93 51"/><rect x="20" y="46" width="11" height="20" rx="5" fill="${accessoryColor}"/><rect x="89" y="46" width="11" height="20" rx="5" fill="${accessoryColor}"/><path d="M92 62Q101 66 96 74" stroke-width="4"/></g>`
      : `<g fill="none" stroke="${accessoryColor}" stroke-width="5"><path d="M27 51Q27 9 60 9Q93 9 93 51"/><rect x="22" y="45" width="10" height="22" rx="5" fill="${accessoryColor}"/><rect x="88" y="45" width="10" height="22" rx="5" fill="${accessoryColor}"/></g>`;

    const accessory = accessoryIndex === 0 ? '' : accessoryIndex === 1
      ? `<g fill="${accessoryColor}"><circle cx="84" cy="27" r="7"/><ellipse cx="84" cy="16" rx="4" ry="8"/><ellipse cx="95" cy="27" rx="8" ry="4"/><ellipse cx="84" cy="38" rx="4" ry="8"/><ellipse cx="73" cy="27" rx="8" ry="4"/></g><circle cx="84" cy="27" r="3" fill="#fff0bd"/>`
      : accessoryIndex === 2
      ? `<path d="M76 87L88 101" stroke="${accessoryColor}" stroke-width="5"/><circle cx="89" cy="103" r="6" fill="${accessoryColor}"/>`
      : `<path d="M36 86Q50 94 60 94Q70 94 84 86" stroke="${accessoryColor}" stroke-width="4" fill="none" stroke-linecap="round"/>`;

    const mood = options.mood || 'idle';
    const walking = options.walking ? ' is-walking' : '';
    const beard = String(character) === 'Guru Ahmad' ? '<path d="M42 65Q60 89 78 65Q76 93 60 94Q44 93 42 65Z" fill="#49392f" opacity=".9"/>' : '';
    const shirtDetails = shirtIndex === 1 ? '<path d="M60 84V122" stroke="#fff" stroke-width="2" opacity=".65"/><circle cx="64" cy="96" r="2" fill="#fff"/>' : shirtIndex === 2 ? '<path d="M44 86L52 101M76 86L68 101" stroke="#fff" stroke-width="2" opacity=".55"/>' : shirtIndex === 4 ? '<path d="M38 104Q60 111 82 104" stroke="#ffffff40" stroke-width="3" fill="none"/>' : shirtIndex === 5 ? '<path d="M60 80V136" stroke="#ffffff55" stroke-width="2"/><circle cx="60" cy="95" r="2" fill="#fff2dc"/><circle cx="60" cy="107" r="2" fill="#fff2dc"/>' : shirtIndex === 6 ? '<path d="M60 88V138" stroke="#ffffff50" stroke-width="2"/><path d="M45 88Q60 98 75 88" stroke="#fff2d8" stroke-width="2" fill="none"/>' : shirtIndex === 7 ? '<path d="M36 96H84" stroke="#ffffff55" stroke-width="3"/><path d="M60 83V136" stroke="#ffffff55" stroke-width="2"/>' : shirtIndex === 8 ? '<path d="M34 97H86" stroke="#fff2d6" stroke-width="3" opacity=".55"/>' : '';

    return `<svg class="shoro-chibi${walking}" viewBox="0 0 120 156" role="img" aria-label="Avatar ${esc(label)}"><ellipse cx="60" cy="151" rx="36" ry="4" fill="#234c3b" opacity=".2"/>${bag}${lowerShape}${lowerIndex===2 || lowerIndex===4 ? '' : shoesShapes}<path d="M34 83L20 107M86 83L100 107" stroke="${shirt}" stroke-width="14" stroke-linecap="round"/><circle cx="19" cy="109" r="7" fill="${skin}"/><circle cx="101" cy="109" r="7" fill="${skin}"/>${shirtShape}${shirtDetails}${headBack}<ellipse cx="60" cy="47" rx="30" ry="34" fill="${skin}" stroke="#fff5df" stroke-width="2"/>${headFront}${cap}<circle cx="48" cy="49" r="3.8" fill="#263934"/><circle cx="72" cy="49" r="3.8" fill="#263934"/><circle cx="40" cy="60" r="5" fill="#ee9f96" opacity=".58"/><circle cx="80" cy="60" r="5" fill="#ee9f96" opacity=".58"/><path d="${mood==='bad'?'M52 68Q60 60 68 68':'M51 64Q60 73 69 64'}" stroke="#874e43" stroke-width="2.7" fill="none" stroke-linecap="round"/>${beard}${glasses}${headset}${accessory}${lowerIndex===2 || lowerIndex===4 ? shoesShapes : ''}</svg>`;
  }

  window.ShoroAvatarRenderer = { render, female: name => FEMALE.has(String(name)) };
})();
