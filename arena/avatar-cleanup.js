(() => {
  'use strict';
  const clean = () => {
    document.querySelectorAll('.avatar-picker,.avatar-walker,.avatar-explorer,.avatar-explorer-track,.avatar-walk-track,[data-avatar-walker]').forEach(el => el.remove());
    const leaves = Array.from(document.body.querySelectorAll('*')).filter(el => el.children.length === 0);
    for (const leaf of leaves) {
      const text = (leaf.textContent || '').trim().toLowerCase();
      if (!text.includes('avatar penjelajah') && !text.includes('jeda jalan')) continue;
      let node = leaf;
      for (let depth = 0; depth < 7 && node.parentElement; depth++) {
        node = node.parentElement;
        const content = (node.textContent || '').toLowerCase();
        if (content.includes('avatar penjelajah') && content.includes('jeda jalan')) {
          node.remove();
          break;
        }
      }
    }
  };
  clean();
  new MutationObserver(clean).observe(document.body, {childList:true, subtree:true});
})();
