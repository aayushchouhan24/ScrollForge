import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function initAnimations({ root, reducedMotion, isMobile }) {
  const cleanupTasks = [];
  const context = gsap.context(() => {
    if (reducedMotion) {
      gsap.set('[data-animate], .feature-card, [data-highlight-visual] *', {
        autoAlpha: 1,
        clearProps: 'transform'
      });
      return;
    }

    initHero();
    initStoryScenes(isMobile);
    initFeatureCards(isMobile);
    initHighlight(isMobile);
    cleanupTasks.push(initReplayLinks());
  }, root);

  return () => {
    cleanupTasks.forEach((task) => task?.());
    context.revert();
    ScrollTrigger.getAll()
      .filter((trigger) => trigger.vars.id?.startsWith('scrollforge-anim'))
      .forEach((trigger) => trigger.kill());
  };
}

function initHero() {
  const heroItems = gsap.utils.toArray('.scene--hero [data-animate]');

  gsap.fromTo(
    heroItems,
    { autoAlpha: 0, y: 34 },
    {
      autoAlpha: 1,
      y: 0,
      duration: 0.9,
      ease: 'power3.out',
      stagger: 0.12
    }
  );

  gsap
    .timeline({
      scrollTrigger: {
        id: 'scrollforge-anim-hero-exit',
        trigger: '.scene--hero',
        start: '55% top',
        end: 'bottom top',
        scrub: true
      }
    })
    .to(heroItems, {
      autoAlpha: 0,
      y: -42,
      stagger: 0.04,
      ease: 'power1.inOut'
    });
}

function initStoryScenes(isMobile) {
  const scenes = gsap.utils.toArray(
    '.scene--copy, .scene--outro'
  );

  scenes.forEach((scene, index) => {
    const items = scene.querySelectorAll('[data-animate]');
    const shouldPin = scene.dataset.pin === 'true' && !isMobile;

    gsap.set(items, {
      autoAlpha: 0,
      x: index % 2 === 0 ? -48 : 48,
      y: 16,
      willChange: 'opacity, transform'
    });

    const timeline = gsap.timeline({
      scrollTrigger: {
        id: `scrollforge-anim-scene-${scene.id}`,
        trigger: scene,
        start: shouldPin ? 'top top' : 'top 72%',
        end: shouldPin ? '+=125%' : 'bottom 42%',
        scrub: true,
        pin: shouldPin,
        anticipatePin: 1
      }
    });

    timeline
      .to(items, {
        autoAlpha: 1,
        x: 0,
        y: 0,
        stagger: 0.1,
        ease: 'power2.out'
      })
      .to(
        items,
        {
          autoAlpha: scene.classList.contains('scene--outro') ? 1 : 0.16,
          y: scene.classList.contains('scene--outro') ? 0 : -24,
          stagger: 0.05,
          ease: 'power1.inOut'
        },
        0.72
      );
  });
}

function initFeatureCards(isMobile) {
  const scene = document.querySelector('.scene--features');
  const cards = gsap.utils.toArray('.feature-card');
  const copy = scene?.querySelectorAll('[data-animate]');

  if (!scene || !cards.length) {
    return;
  }

  gsap.set(copy, {
    autoAlpha: 0,
    x: isMobile ? 0 : 42,
    y: 20,
    willChange: 'opacity, transform'
  });

  gsap.set(cards, {
    autoAlpha: 0,
    y: 44,
    rotateX: isMobile ? 0 : 8,
    willChange: 'opacity, transform'
  });

  gsap
    .timeline({
      scrollTrigger: {
        id: 'scrollforge-anim-feature-cards',
        trigger: scene,
        start: 'top 68%',
        end: isMobile ? 'bottom 34%' : 'bottom top',
        scrub: true
      }
    })
    .to(copy, {
      autoAlpha: 1,
      x: 0,
      y: 0,
      stagger: 0.08,
      ease: 'power2.out'
    })
    .to(
      cards,
      {
        autoAlpha: 1,
        y: 0,
        rotateX: 0,
        stagger: 0.12,
        ease: 'power2.out'
      },
      0.18
    )
    .to(
      cards,
      {
        autoAlpha: 0.28,
        y: -18,
        stagger: 0.06,
        ease: 'power1.inOut'
      },
      0.78
    );
}

function initHighlight(isMobile) {
  const section = document.querySelector('.scene--highlight');

  if (!section) {
    return;
  }

  const copy = section.querySelectorAll('[data-animate]');
  const frames = section.querySelectorAll('.highlight-board__frames span');
  const meter = section.querySelectorAll('.highlight-board__meter span');
  const scan = section.querySelector('.highlight-board__scan');

  gsap.set(copy, {
    autoAlpha: 0,
    y: 32,
    willChange: 'opacity, transform'
  });
  gsap.set(frames, {
    autoAlpha: 0,
    y: 70,
    willChange: 'opacity, transform'
  });
  gsap.set(meter, {
    autoAlpha: 0,
    y: 18,
    willChange: 'opacity, transform'
  });

  gsap
    .timeline({
      scrollTrigger: {
        id: 'scrollforge-anim-highlight',
        trigger: section,
        start: isMobile ? 'top 65%' : 'top top',
        end: isMobile ? 'bottom 20%' : '+=165%',
        scrub: true,
        pin: !isMobile,
        anticipatePin: 1
      }
    })
    .to(copy, {
      autoAlpha: 1,
      y: 0,
      stagger: 0.08,
      ease: 'power2.out'
    })
    .to(
      frames,
      {
        autoAlpha: 1,
        y: 0,
        stagger: 0.08,
        ease: 'power2.out'
      },
      0.18
    )
    .to(
      scan,
      {
        xPercent: 114,
        ease: 'none'
      },
      0
    )
    .to(
      meter,
      {
        autoAlpha: 1,
        y: 0,
        stagger: 0.08,
        ease: 'power2.out'
      },
      0.42
    )
    .to(
      frames,
      {
        scaleY: 0.72,
        transformOrigin: 'bottom center',
        stagger: 0.05,
        ease: 'power1.inOut'
      },
      0.74
    );
}

function initReplayLinks() {
  const handlers = [];

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    const handler = (event) => {
      const target = document.querySelector(link.getAttribute('href'));

      if (!target) {
        return;
      }

      event.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    link.addEventListener('click', handler);
    handlers.push(() => link.removeEventListener('click', handler));
  });

  return () => handlers.forEach((handler) => handler());
}
