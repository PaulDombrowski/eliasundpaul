(() => {
  const overlay = document.getElementById('site-loader');
  if (!overlay) return;
  let finished = false;
  let observer;
  const finish = () => {
    if (finished) return;
    finished = true;
    clearTimeout(deadline);
    clearTimeout(skipTimer);
    observer?.disconnect();
    overlay.classList.add('is-leaving');
    document.documentElement.classList.remove('is-loading');
    overlay.remove();
  };
  const deadline = setTimeout(finish, 15000);
  const skip = overlay.querySelector('button');
  const skipTimer = setTimeout(() => { skip.hidden = false; }, 7000);
  skip.addEventListener('click', finish);
  const imageReady = image => new Promise(resolve => {
    if (!image || image.complete) return resolve();
    image.addEventListener('load', resolve, { once: true });
    image.addEventListener('error', resolve, { once: true });
  }).then(() => image?.decode?.().catch(() => {}));
  const check = () => {
    const root = document.getElementById('root');
    if (!root?.firstElementChild) return;
    const video = root.querySelector('.film-hero video');
    const image = video ? root.querySelector('.film-hero .hero-window-frame') : root.querySelector('img');
    observer.disconnect();
    const mediaReady = video ? new Promise(resolve => {
      if (video.readyState >= 3 || video.error) return resolve();
      video.addEventListener('canplay', resolve, { once: true });
      video.addEventListener('error', resolve, { once: true });
      video.addEventListener('stalled', () => {
        if (video.readyState >= 2) resolve();
      }, { once: true });
    }) : Promise.resolve();
    Promise.all([mediaReady, imageReady(image), document.fonts?.ready]).then(finish);
  };
  observer = new MutationObserver(check);
  observer.observe(document.getElementById('root'), { childList: true, subtree: true });
  check();
})();
