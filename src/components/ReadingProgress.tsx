import { useEffect, useRef } from 'react';

export default function ReadingProgress() {
  const progressRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const article = document.querySelector<HTMLElement>('[data-article]');
    const progress = progressRef.current;

    if (!article || !progress) {
      return;
    }

    let frame = 0;

    const update = () => {
      frame = 0;
      const articleTop = article.getBoundingClientRect().top + window.scrollY;
      const travel = Math.max(article.offsetHeight - window.innerHeight, 1);
      const value = Math.min(1, Math.max(0, (window.scrollY - articleTop) / travel));

      progress.style.transform = `scaleX(${value})`;
    };

    const scheduleUpdate = () => {
      if (!frame) {
        frame = window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate);

    return () => {
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      if (frame) {
        window.cancelAnimationFrame(frame);
      }
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-x-0 top-0 z-60 h-0.5 bg-transparent"
      data-reading-progress
    >
      <div
        ref={progressRef}
        className="h-full origin-left scale-x-0 bg-[var(--accent)]"
        data-reading-progress-bar
      />
    </div>
  );
}
