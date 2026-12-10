/* Avatar Studio Plus — per-student costume inventory and shared avatar rendering. */
(() => {
  'use strict';
  const profile = window.SHOROF_PROFILE || (() => { try { return JSON.parse(localStorage.getItem('shorofland-profile-v1') || 'null'); } catch (_) { return null; } })();
  const key = 'shorof-avatar-custom-v2:' + encodeURIComponent(String(profile?.email || 'guest').trim().toLowerCase());
  const stats = window.ShoroStudentStore?.getStats(profile) || {};
  const colors = ['#44866b','#416c9d','#bf7750','#8b78ad','#c68a43','#267b83','#a64e68','#657b39','#34404b','#f0e0bf'];
  const colorNames = ['Hijau','Biru','Terakota','Ungu','Emas','Toska','Merah muda','Zaitun','Hitam','Krem'];
  const defaults = { shirt:0,pants:0,shoes:0,hair:0,hijab:0,accessory:0,cap:1,bag:0,glasses:0,headset:0,shirtColor:0,pantsColor:8,shoesColor:8,hairColor:8,hijabColor:2,accessoryColor:4,name:'' };
  const catalog = {
    shirt:[
      {name:'Baju koko dasar',emoji:'👕',price:0},
      {name:'Koko motif',emoji:'👘',price:18,gender:'male'},
      {name:'Hoodie santai',emoji:'🧥',price:25},
      {name:'Tunik panjang',emoji:'👚',price:22,gender:'female'},
      {name:'Gamis manis',emoji:'👗',price:28,gender:'female'},
      {name:'Cardigan pastel',emoji:'🩷',price:26,gender:'female'},
      {name:'Dress pita',emoji:'🎀',price:30,gender:'female'},
      {name:'Jaket kampus',emoji:'🧥',price:24},
      {name:'Outer seragam',emoji:'🎽',price:32}
    ],
    pants:[
      {name:'Celana lurus',emoji:'👖',price:0},
      {name:'Jogger',emoji:'👖',price:15},
      {name:'Rok panjang',emoji:'🩳',price:20,gender:'female'},
      {name:'Celana lebar',emoji:'👖',price:20},
      {name:'Rok lipit',emoji:'🩷',price:24,gender:'female'},
      {name:'Celana kain',emoji:'👖',price:22}
    ],
    shoes:[
      {name:'Sneaker',emoji:'👟',price:0},
      {name:'Sepatu formal',emoji:'👞',price:18},
      {name:'Boot',emoji:'🥾',price:25},
      {name:'Flat shoes',emoji:'🥿',price:17,gender:'female'},
      {name:'Sepatu sekolah',emoji:'👞',price:20}
    ],
    hijab:[
      {name:'Jilbab segi empat',emoji:'🧕',price:0,gender:'female'},
      {name:'Pashmina',emoji:'🧕',price:18,gender:'female'},
      {name:'Khimar',emoji:'🧕',price:25,gender:'female'},
      {name:'Bergo lembut',emoji:'🧕',price:20,gender:'female'},
      {name:'Hijab layer',emoji:'🧕',price:27,gender:'female'}
    ],
    hair:[
      {name:'Rambut rapi',emoji:'💇',price:0,gender:'male'},
      {name:'Belah samping',emoji:'💇',price:15,gender:'male'},
      {name:'Rambut ikal',emoji:'💇',price:20,gender:'male'},
      {name:'Poni',emoji:'💇',price:18,gender:'male'},
      {name:'Rapi modern',emoji:'💇',price:23,gender:'male'},
      {name:'Santri casual',emoji:'💇',price:24,gender:'male'}
    ],
    cap:[
      {name:'Tanpa kopiah',emoji:'◌',price:0,gender:'male'},
      {name:'Kopiah putih',emoji:'🕌',price:0,gender:'male'},
      {name:'Kopiah hitam',emoji:'🧢',price:15,gender:'male'},
      {name:'Topi kasual',emoji:'🧢',price:20,gender:'male'},
      {name:'Kopiah garis',emoji:'🕌',price:19,gender:'male'}
    ],
    bag:[
      {name:'Tanpa tas',emoji:'◌',price:0},
      {name:'Tas ransel',emoji:'🎒',price:18},
      {name:'Tas selempang',emoji:'👜',price:20},
      {name:'Tas pita',emoji:'🎀',price:22,gender:'female'}
    ],
    accessory:[
      {name:'Tanpa aksesori',emoji:'◌',price:0},
      {name:'Jepit bunga',emoji:'🌼',price:12,gender:'female'},
      {name:'Pin bintang',emoji:'⭐',price:12},
      {name:'Kalung lucu',emoji:'💫',price:16,gender:'female'}
    ],
    glasses:[
      {name:'Tanpa kacamata',emoji:'◌',price:0},
      {name:'Kacamata bulat',emoji:'👓',price:16},
      {name:'Kacamata kotak',emoji:'🕶️',price:20},
      {name:'Kacamata manis',emoji:'👓',price:18,gender:'female'}
    ],
    headset:[
      {name:'Tanpa headset',emoji:'◌',price:0},
      {name:'Headset',emoji:'🎧',price:24},
      {name:'Headset mic',emoji:'🎙️',price:28}
    ]
  };
  const categoryNames = {shirt:'Baju',pants:'Celana / Rok',shoes:'Sepatu',hijab:'Jilbab',hair:'Rambut',cap:'Topi / Kopiah',bag:'Tas',accessory:'Aksesori',glasses:'Kacamata',headset:'Headset',colors:'Warna'};
  const colorProps = [
    ['shirtColor','Warna baju'],['pantsColor','Warna celana / rok'],['shoesColor','Warna sepatu'],['hijabColor','Warna jilbab'],['hairColor','Warna rambut'],['accessoryColor','Warna aksesori']
  ];
  const categoryIcons = {shirt:'👕',pants:'👖',shoes:'👟',hijab:'🧕',hair:'💇',cap:'🕌',bag:'🎒',accessory:'🌼',glasses:'👓',headset:'🎧',colors:'🎨'};
  const roster = Array.isArray(window.SHORO_AVATAR_ROSTER) ? window.SHORO_AVATAR_ROSTER : ['Zaid','Aisyah','Umar','Maryam','Hasan','Fatimah','Ali','Khadijah','Yusuf','Hafshah','Bilal','Salma','Hamzah','Nadia','Faris','Hana'];
  let saved = {};
  try { saved = stats.avatarCustom || JSON.parse(localStorage.getItem(key) || '{}') || {}; } catch (_) {}
  let cfg = { ...defaults, ...(saved && typeof saved === 'object' ? saved : {}) };
  avatar = stats.avatar || localStorage.getItem('shorof-avatar') || avatar || 'Zaid';
  if (!roster.includes(avatar)) avatar = 'Zaid';
  let owned = Array.isArray(stats.ownedAvatarItems) ? [...stats.ownedAvatarItems] : [];
  let outfits = stats.avatarOutfits && typeof stats.avatarOutfits === 'object' ? { ...stats.avatarOutfits } : {};
  let activeCategory = 'shirt';
  let selectedItem = null;
  let previewCfg = { ...cfg };
  let statusMessage = 'Kostum tersimpan pada profil siswa ini. Variasi baju baru sudah ditambahkan.';
  const isFemale = () => roster.indexOf(avatar) >= 0 ? roster.indexOf(avatar) % 2 === 1 : window.ShoroAvatarRenderer?.female(avatar) || false;
  const label = () => String(cfg.name || '').trim() || avatar;
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const itemId = (cat,index) => `${cat}:${index}`;
  const categoryItems = cat => (catalog[cat] || []).map((item,index)=>({...item,index})).filter(item=>!item.gender || item.gender === (isFemale()?'female':'male'));
  const hasItem = (cat,index) => {
    const item = catalog[cat]?.[index];
    return !!item && (item.price === 0 || owned.includes(itemId(cat,index)) || Number(cfg[cat]) === index);
  };
  const storeStats = () => window.ShoroStudentStore?.getStats(profile) || stats;
  const balance = () => Number(storeStats().coins) || 0;

  function renderAvatar(mood='idle', custom=previewCfg, walking=false) {
    if (window.ShoroAvatarRenderer) return window.ShoroAvatarRenderer.render(custom,avatar,label(),{mood,walking});
    return `<svg viewBox="0 0 120 156"><circle cx="60" cy="48" r="30" fill="#f1c5a0"/><path d="M35 82H85V130H35Z" fill="#44866b"/></svg>`;
  }

  function save() {
    const patch = { avatar, avatarCustom: { ...cfg }, ownedAvatarItems: [...new Set(owned)], avatarOutfits: { ...outfits } };
    try {
      localStorage.setItem(key, JSON.stringify(cfg));
      localStorage.setItem('shorof-avatar', avatar);
      localStorage.setItem('shorof-outfit', String(Math.min(Number(cfg.shirtColor)||0,7)));
      if (window.ShoroStudentStore && profile) window.ShoroStudentStore.update(profile, patch);
    } catch (_) {}
    previewCfg = { ...cfg };
  }

  function update() {
    const preview = document.querySelector('#av-preview');
    if (preview) preview.innerHTML = renderAvatar('idle',previewCfg,true);
    const name = document.querySelector('#av-preview-name'); if (name) name.textContent = label();
    const type = document.querySelector('#av-preview-type'); if (type) type.textContent = isFemale()?'Akhwat':'Ikhwan';
    const coin = document.querySelector('#av-coin-balance'); if (coin) coin.textContent = String(balance());
    const status = document.querySelector('#av-save-status'); if (status) status.textContent = statusMessage;
    const homeGreeting = main.querySelector('.avatar-picker strong'); if (homeGreeting) homeGreeting.textContent = 'Halo, '+label()+'!';
  }

  function categoryButtons() {
    const cats = ['shirt','pants','shoes',isFemale()?'hijab':'hair',...(isFemale()?[]:['cap']),'bag','accessory','glasses','headset','colors'];
    return cats.map(cat=>`<button type="button" class="av-category ${activeCategory===cat?'is-active':''}" data-av-category="${cat}"><span>${categoryIcons[cat]}</span><small>${categoryNames[cat]}</small></button>`).join('');
  }

  function itemGrid() {
    if (activeCategory === 'colors') {
      return `<div class="av-color-groups">${colorProps.filter(([prop])=>prop!=='hijabColor'&&prop!=='hairColor'||(isFemale()?prop==='hijabColor':prop==='hairColor')).map(([prop,title])=>`<section class="av-color-group"><h4>${title}</h4><div class="av-color-swatches">${colors.map((c,i)=>`<button type="button" data-av-color-prop="${prop}" data-av-color="${i}" class="av-color-chip ${Number(previewCfg[prop])===i?'is-selected':''}" style="--swatch:${c}" aria-label="${colorNames[i]}"><span>${Number(previewCfg[prop])===i?'✓':''}</span></button>`).join('')}</div></section>`).join('')}</div>`;
    }
    const items = categoryItems(activeCategory);
    return `<div class="av-item-grid">${items.map(item=>{
      const ownedItem=hasItem(activeCategory,item.index), equipped=Number(cfg[activeCategory])===item.index, selected=selectedItem?.cat===activeCategory&&selectedItem?.index===item.index;
      return `<button type="button" class="av-item-card ${equipped?'is-equipped':''} ${selected?'is-selected':''} ${ownedItem?'is-owned':'is-locked'}" data-av-item="${item.index}"><span class="av-item-art">${item.emoji||'◌'}</span><strong>${esc(item.name)}</strong><small>${ownedItem?(equipped?'Sedang dipakai':'Dimiliki'):`🔒 ${item.price} koin`}</small>${equipped?'<i>✓</i>':''}</button>`;
    }).join('')}</div>`;
  }

  function wornList() {
    const rows = [];
    const keys = ['shirt','pants','shoes',isFemale()?'hijab':'hair',...(isFemale()?[]:['cap']),'bag','accessory','glasses','headset'];
    keys.forEach(cat=>{
      const index=Number(cfg[cat])||0, item=catalog[cat]?.[index];
      if (item && (index>0 || ['shirt','pants','shoes',isFemale()?'hijab':'hair'].includes(cat))) rows.push(`<li><span>${item.emoji||'•'} ${esc(item.name)}<small>${categoryNames[cat]}</small></span><button type="button" data-av-remove="${cat}">Lepas</button></li>`);
    });
    return rows.length?rows.join(''):'<li><span>Kostum dasar</span><small>Default</small></li>';
  }

  function selectedPanel() {
    if (!selectedItem) return `<div class="av-selected-empty"><span>✨</span><strong>Pilih item untuk melihat detail</strong><small>Item yang sudah dimiliki bisa langsung dipakai. Item terkunci dapat dibeli menggunakan koin akunmu.</small></div>`;
    const item=catalog[selectedItem.cat]?.[selectedItem.index];
    if (!item) return '';
    const ownedItem=hasItem(selectedItem.cat,selectedItem.index);
    return `<div class="av-selected-item"><span class="av-selected-art">${item.emoji||'◌'}</span><strong>${esc(item.name)}</strong><small>${ownedItem?'Item sudah dimiliki':`Harga ${item.price} koin`}</small>${ownedItem?`<button type="button" data-av-equip-selected>✓ Pakai item</button>`:`<button type="button" data-av-buy-selected ${balance()<item.price?'disabled':''}>🪙 Beli · ${item.price} koin</button>`}</div>`;
  }

  function inventoryCount() { return Object.keys(catalog).reduce((total,cat)=>total+categoryItems(cat).filter(item=>hasItem(cat,item.index)).length,0); }
  function outfitSlots() {
    return [1,2,3].map(slot=>{
      const data=outfits[slot];
      return `<div class="av-outfit-slot ${data?'has-outfit':''}"><strong>Outfit ${slot}</strong><small>${data?esc(data.name||data.avatar||'Tersimpan'):'Slot kosong'}</small><div><button type="button" data-av-save-slot="${slot}">Simpan</button><button type="button" data-av-load-slot="${slot}" ${data?'':'disabled'}>Pakai</button></div></div>`;
    }).join('');
  }

  function avatarStudio() {
    const profileName=profile?.name||'Pemain';
    main.innerHTML=`
      <section class="hero av-studio-hero"><small>SHOROF LAND · RUANG GANTI KOSTUM</small><h1>Avatar Studio</h1><p>Rancang penampilan chibi-mu. Kostum, warna, dan outfit tersimpan pada profil yang sedang aktif.</p><a href="/" class="av-back-home">← Kembali ke Beranda</a></section>
      <section class="av-studio-layout">
        <aside class="av-preview-card"><div class="av-preview-heading"><span>PREVIEW KARAKTER</span><b>Lv. ${Math.floor((Number(storeStats().xp)||0)/100)+1}</b></div><div id="av-preview">${renderAvatar('idle',previewCfg,true)}</div><h2 id="av-preview-name">${esc(label())}</h2><small id="av-preview-type">${isFemale()?'Akhwat':'Ikhwan'}</small><label class="av-name-label">Nama panggilan<input id="av-custom-name" maxlength="24" value="${esc(cfg.name)}" placeholder="${esc(profileName)}"></label><label class="av-character-label">Pilih karakter<select id="av-character">${roster.map((name,i)=>`<option value="${name}" ${name===avatar?'selected':''}>${name} · ${i%2?'Akhwat':'Ikhwan'}</option>`).join('')}</select></label><div class="av-preview-actions"><button type="button" data-av-random>🎲 Acak outfit</button><button type="button" data-av-reset>Reset</button></div><button type="button" class="av-save-look" data-av-save-look>✓ Simpan penampilan</button><p class="av-status" id="av-save-status" role="status">${esc(statusMessage)}</p></aside>
        <section class="av-wardrobe-panel"><div class="av-panel-heading"><div><span>KOLEKSI KOSTUM</span><h2>Pilih item</h2></div><span class="av-coin-pill">🪙 <b id="av-coin-balance">${balance()}</b> koin</span></div><nav class="av-category-tabs" aria-label="Kategori kostum">${categoryButtons()}</nav><div class="av-item-area">${itemGrid()}</div></section>
        <aside class="av-inventory-panel"><div class="av-panel-heading"><div><span>INVENTORI</span><h2>Item & outfit</h2></div><span class="av-inventory-count">${inventoryCount()} item</span></div><section class="av-selected-panel"><h3>Detail item</h3>${selectedPanel()}</section><section class="av-worn-panel"><h3>👗 Sedang dipakai</h3><ul>${wornList()}</ul></section><section class="av-outfits-panel"><h3>💾 Set Outfit</h3><p>Simpan tiga kombinasi kostum favoritmu.</p><div class="av-outfit-slots">${outfitSlots()}</div></section></aside>
      </section>
      <div class="av-studio-footer"><span>Perubahan kostum ikut tampil di Beranda dan Plaza Belajar setelah kembali.</span><button type="button" data-av-finish>✓ Selesai & kembali ke Arena</button></div>`;

    const character=document.getElementById('av-character');
    character?.addEventListener('change',event=>{
      avatar=event.target.value; activeCategory='shirt'; cfg={...defaults,name:''}; if(isFemale()) cfg.cap=0; else cfg.hijab=0;
      previewCfg={...cfg}; selectedItem=null; save(); statusMessage='Karakter diganti. Pilih kostum yang kamu sukai.'; avatarStudio();
    });
    document.getElementById('av-custom-name')?.addEventListener('input',event=>{cfg.name=event.target.value.slice(0,24);previewCfg={...cfg};save();update();});
    main.querySelectorAll('[data-av-category]').forEach(button=>button.addEventListener('click',()=>{activeCategory=button.dataset.avCategory;selectedItem=null;previewCfg={...cfg};avatarStudio()}));
    main.querySelectorAll('[data-av-item]').forEach(button=>button.addEventListener('click',()=>{
      const index=Number(button.dataset.avItem),cat=activeCategory;
      selectedItem={cat,index};
      if(hasItem(cat,index)){cfg[cat]=index;previewCfg={...cfg};save();statusMessage=`${catalog[cat][index].name} dipakai.`;}else{previewCfg={...cfg,[cat]:index};statusMessage=`Preview ${catalog[cat][index].name}. Beli untuk menyimpan item ini.`;}
      avatarStudio();
    }));
    main.querySelectorAll('[data-av-color-prop]').forEach(button=>button.addEventListener('click',()=>{const prop=button.dataset.avColorProp;cfg[prop]=Number(button.dataset.avColor);previewCfg={...cfg};selectedItem=null;save();statusMessage='Warna kostum diperbarui.';avatarStudio()}));
    main.querySelector('[data-av-buy-selected]')?.addEventListener('click',buySelected);
    main.querySelector('[data-av-equip-selected]')?.addEventListener('click',equipSelected);
    main.querySelectorAll('[data-av-remove]').forEach(button=>button.addEventListener('click',()=>{const cat=button.dataset.avRemove;cfg[cat]=0;previewCfg={...cfg};save();statusMessage=`${categoryNames[cat]} dilepas atau dikembalikan ke item dasar.`;avatarStudio()}));
    main.querySelectorAll('[data-av-save-slot]').forEach(button=>button.addEventListener('click',()=>saveSlot(Number(button.dataset.avSaveSlot))));
    main.querySelectorAll('[data-av-load-slot]').forEach(button=>button.addEventListener('click',()=>loadSlot(Number(button.dataset.avLoadSlot))));
    main.querySelector('[data-av-random]')?.addEventListener('click',randomOutfit);
    main.querySelector('[data-av-reset]')?.addEventListener('click',resetOutfit);
    main.querySelector('[data-av-save-look]')?.addEventListener('click',()=>{save();statusMessage='Penampilan berhasil disimpan pada akun ini.';avatarStudio()});
    main.querySelector('[data-av-finish]')?.addEventListener('click',()=>{save();location.hash=''});
    update();
  }

  function buySelected() {
    if (!selectedItem) return;
    const {cat,index}=selectedItem, item=catalog[cat]?.[index];
    if (!item || hasItem(cat,index)) { equipSelected(); return; }
    const current=storeStats(), coins=Number(current.coins)||0;
    if (coins < item.price) { statusMessage=`Koin belum cukup. Kamu memiliki ${coins} koin, sedangkan harga item ${item.price} koin.`; avatarStudio(); return; }
    owned=[...new Set([...owned,itemId(cat,index)])];
    if (window.ShoroStudentStore && profile) window.ShoroStudentStore.update(profile,{coins:coins-item.price,ownedAvatarItems:owned});
    cfg[cat]=index; previewCfg={...cfg}; selectedItem=null; save(); statusMessage=`Berhasil membeli dan memakai ${item.name}!`; avatarStudio();
  }

  function equipSelected() {
    if (!selectedItem) return;
    const {cat,index}=selectedItem;
    if (!hasItem(cat,index)) { statusMessage='Item ini belum dimiliki. Beli terlebih dahulu.'; avatarStudio(); return; }
    cfg[cat]=index; previewCfg={...cfg}; selectedItem=null; save(); statusMessage=`${catalog[cat][index].name} sekarang dipakai.`; avatarStudio();
  }

  function saveSlot(slot) {
    outfits[slot]={avatar, name:label(), avatarCustom:{...cfg}};
    save(); statusMessage=`Outfit ${slot} berhasil disimpan.`; avatarStudio();
  }

  function loadSlot(slot) {
    const data=outfits[slot]; if(!data){statusMessage=`Slot ${slot} masih kosong.`;avatarStudio();return;}
    avatar=data.avatar||avatar; cfg={...defaults,...(data.avatarCustom||{})}; previewCfg={...cfg}; selectedItem=null; save(); statusMessage=`Outfit ${slot} berhasil dipakai.`; avatarStudio();
  }

  function randomOutfit() {
    const next={...cfg};
    Object.keys(catalog).forEach(cat=>{
      const options=catalog[cat].map((item,index)=>({item,index})).filter(({item,index})=>(!item.gender||item.gender===(isFemale()?'female':'male'))&&hasItem(cat,index));
      if(options.length) next[cat]=options[Math.floor(Math.random()*options.length)].index;
    });
    ['shirtColor','pantsColor','shoesColor',isFemale()?'hijabColor':'hairColor','accessoryColor'].forEach(prop=>next[prop]=Math.floor(Math.random()*colors.length));
    cfg=next; previewCfg={...cfg}; selectedItem=null; save(); statusMessage='✨ Outfit acak berhasil dibuat!'; avatarStudio();
  }

  function resetOutfit() {
    cfg={...defaults,name:''}; if(isFemale()) cfg.cap=0; else cfg.hijab=0;
    previewCfg={...cfg}; selectedItem=null; save(); statusMessage='Kostum kembali ke tampilan dasar.'; avatarStudio();
  }

  const previousPerson = person;
  person = function(role=0,mood='idle',who=avatar) {
    if (who === avatar && window.ShoroAvatarRenderer) return window.ShoroAvatarRenderer.render(cfg,avatar,label(),{mood,walking:mood==='walk'});
    return previousPerson(role,mood,who);
  };
  window.avatarStudio = avatarStudio;
  window.addEventListener('hashchange',()=>{if(location.hash==='#avatars')avatarStudio()});
  if(location.hash==='#avatars') avatarStudio();
})();
