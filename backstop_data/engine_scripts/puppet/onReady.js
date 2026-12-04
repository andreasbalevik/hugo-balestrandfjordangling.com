// BackstopJS onReady: stabilizes a capture before the screenshot is taken.
// Used by the manual-only visual regression flow; no hooks or CI run this.
const IMAGE_WAIT_TIMEOUT_MS = 10000;

module.exports = async (page, scenario) => {
  console.log('SCENARIO > ' + scenario.label);

  // Fanger falske positive: et klikk-scenario der målet ikke finnes ville ellers
  // gitt et bilde av feil tilstand, og det ville sett ut som en gyldig referanse.
  if (scenario.clickSelector) {
    const selector = scenario.clickSelector;
    const found = await page.evaluate((sel) => {
      const element = document.querySelector(sel);
      if (!element) return false;
      const rect = element.getBoundingClientRect();
      const style = window.getComputedStyle(element);
      return rect.width > 0 && rect.height > 0 && style.visibility !== 'hidden' && style.display !== 'none';
    }, selector);
    if (!found) {
      throw new Error(`clickSelector "${selector}" finnes ikke eller er ikke synlig i "${scenario.label}"`);
    }
  }

  await require('./clickAndHoverHelper')(page, scenario);

  await page.evaluate(async (imageWaitTimeoutMs) => {
    document
      .querySelectorAll('[data-backstop-hide]')
      .forEach((element) => element.remove());

    const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
    const root = document.documentElement;
    const lazyImages = Array.from(document.querySelectorAll('img[loading="lazy"]'));
    const previousScrollBehavior = root.style.scrollBehavior;

    root.style.scrollBehavior = 'auto';

    for (const image of lazyImages) {
      image.setAttribute('loading', 'eager');
      if (image.dataset && image.dataset.src && !image.getAttribute('src')) {
        image.setAttribute('src', image.dataset.src);
      }
    }

    window.scrollTo(0, 0);
    window.dispatchEvent(new Event('scroll'));
    await sleep(200);

    await Promise.all(
      Array.from(document.images).map(
        (image) =>
          new Promise((resolve) => {
            if (image.complete) {
              resolve();
              return;
            }

            image.addEventListener('load', () => resolve(), { once: true });
            image.addEventListener('error', () => resolve(), { once: true });

            // A broken or stalled image must not block the capture forever.
            setTimeout(resolve, imageWaitTimeoutMs);
          })
      )
    );

    document.querySelectorAll('[data-backstop-freeze]').forEach((element) => {
      const rect = element.getBoundingClientRect();
      element.style.position = 'absolute';
      element.style.top = `${rect.top + window.scrollY}px`;
      element.style.left = `${rect.left + window.scrollX}px`;
      element.style.width = `${rect.width}px`;
      element.style.right = 'auto';
      element.style.bottom = 'auto';
    });

    root.style.scrollBehavior = previousScrollBehavior;
    await sleep(250);
  }, IMAGE_WAIT_TIMEOUT_MS);

};
