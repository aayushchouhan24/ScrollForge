import content from '../data/content.json';
import { initAnimations } from './animations.js';
import { initScrollVideo } from './scroll.js';

const app = document.querySelector('#app');
const canvas = document.querySelector('[data-story-canvas]');
const progressBar = document.querySelector('[data-progress-bar]');
const progressLabel = document.querySelector('[data-progress-label]');
const toggle = document.querySelector('[data-video-toggle]');

const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
const mobileQuery = window.matchMedia('(max-width: 760px)');

window.__SCROLLFORGE_CLEANUP__?.();

renderPage(content.sections);

const cleanupTasks = [
  initScrollVideo({
    canvas,
    progressBar,
    progressLabel,
    toggle,
    reducedMotion: reducedMotionQuery.matches
  }),
  initAnimations({
    root: app,
    reducedMotion: reducedMotionQuery.matches,
    isMobile: mobileQuery.matches
  })
];

const cleanup = () => {
  cleanupTasks.forEach((task) => task?.());
};

window.__SCROLLFORGE_CLEANUP__ = cleanup;
window.addEventListener('pagehide', cleanup, { once: true });

if (import.meta.hot) {
  import.meta.hot.dispose(cleanup);
}

function renderPage(sections) {
  app.innerHTML = sections.map(renderSection).join('');
}

function renderSection(section, index) {
  const headingTag = index === 0 ? 'h1' : 'h2';
  const pin = section.pin ? ' data-pin="true"' : '';
  const alignClass = `scene--${section.align || 'left'}`;

  return `
    <section
      class="scene scene--${section.variant} ${alignClass}"
      id="${escapeHtml(section.id)}"
      data-scene="${escapeHtml(section.variant)}"
      ${pin}
    >
      <div class="scene__inner">
        <p class="scene__eyebrow" data-animate="eyebrow">${escapeHtml(section.eyebrow)}</p>
        <${headingTag} class="scene__title" data-animate="title">${escapeHtml(section.title)}</${headingTag}>
        <p class="scene__description" data-animate="description">${escapeHtml(section.description)}</p>
        ${renderButton(section.button)}
        ${renderFeatures(section.features)}
        ${renderHighlight(section)}
      </div>
    </section>
  `;
}

function renderButton(button) {
  if (!button) {
    return '';
  }

  return `
    <a class="scene__button" href="${escapeHtml(button.href)}" data-animate="button">
      ${escapeHtml(button.label)}
    </a>
  `;
}

function renderFeatures(features) {
  if (!features?.length) {
    return '';
  }

  return `
    <div class="feature-grid" data-feature-grid>
      ${features
        .map(
          (feature) => `
            <article class="feature-card">
              <span class="feature-card__kicker">${escapeHtml(feature.kicker)}</span>
              <h3>${escapeHtml(feature.title)}</h3>
              <p>${escapeHtml(feature.text)}</p>
            </article>
          `
        )
        .join('')}
    </div>
  `;
}

function renderHighlight(section) {
  if (section.variant !== 'highlight') {
    return '';
  }

  return `
    <div class="highlight-board" data-highlight-visual aria-hidden="true">
      <div class="highlight-board__scan"></div>
      <div class="highlight-board__frames">
        <span></span>
        <span></span>
        <span></span>
        <span></span>
        <span></span>
      </div>
      <div class="highlight-board__meter">
        ${section.metrics
          .map(
            (metric) => `
              <span>
                <strong>${escapeHtml(metric.value)}</strong>
                <small>${escapeHtml(metric.label)}</small>
              </span>
            `
          )
          .join('')}
      </div>
    </div>
  `;
}

function escapeHtml(value = '') {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}
