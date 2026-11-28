// Keep original post previews and publisher attribution visible independently of Instagram.
(() => {
  let requested = false;
  const render = () => window.instgrm?.Embeds?.process();
  document.querySelectorAll('.instagram-native-player').forEach(player => {
    player.addEventListener('toggle', () => {
      if (!player.open) return;
      if (window.instgrm?.Embeds) { render(); return; }
      if (requested) return;
      requested = true;
      const script = document.createElement('script');
      script.src = 'https://www.instagram.com/embed.js';
      script.async = true;
      script.addEventListener('load', render);
      document.head.append(script);
    });
  });
})();
