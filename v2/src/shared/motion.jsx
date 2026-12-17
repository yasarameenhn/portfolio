import { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'framer-motion';
import { Check, Copy, WarningCircle, X, ArrowUpRight } from '@phosphor-icons/react';

export const SPRING = { type: 'spring', stiffness: 100, damping: 20 };

const LIST_VARIANTS = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.07,
    },
  },
};

const ITEM_VARIANTS = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: SPRING,
  },
};

/**
 * Interactive button/link with magnetic cursor pull driven purely via MotionValues.
 */
export function MagneticAction({
  as = 'a',
  children,
  className = '',
  pull = 0.22,
  ...props
}) {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 180, damping: 18, mass: 0.2 });
  const sy = useSpring(y, { stiffness: 180, damping: 18, mass: 0.2 });

  const handleMove = (e) => {
    if (reduced || !ref.current) return;
    if (e.pointerType && e.pointerType !== 'mouse') return;
    const rect = ref.current.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * pull;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * pull;
    x.set(Math.max(-8, Math.min(8, dx)));
    y.set(Math.max(-6, Math.min(6, dy)));
  };

  const reset = () => {
    x.set(0);
    y.set(0);
  };

  const Tag = as === 'button' ? motion.button : motion.a;

  return (
    <Tag
      ref={ref}
      className={className}
      style={reduced ? undefined : { x: sx, y: sy }}
      whileTap={reduced ? undefined : { scale: 0.98 }}
      transition={SPRING}
      onPointerMove={handleMove}
      onPointerLeave={reset}
      onBlur={reset}
      {...props}
    >
      {children}
    </Tag>
  );
}

export function Reveal({ children, className = '', delay = 0 }) {
  const reduced = useReducedMotion();
  if (reduced) {
    return <div className={className}>{children}</div>;
  }
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{ ...SPRING, delay }}
    >
      {children}
    </motion.div>
  );
}

export function RevealList({ as = 'div', children, className = '' }) {
  const reduced = useReducedMotion();
  if (reduced) {
    const Plain = as;
    return <Plain className={className}>{children}</Plain>;
  }
  const Container = motion[as] || motion.div;
  return (
    <Container
      className={className}
      variants={LIST_VARIANTS}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.1 }}
    >
      {children}
    </Container>
  );
}

export function RevealItem({ as = 'div', children, className = '' }) {
  const reduced = useReducedMotion();
  if (reduced) {
    const Plain = as;
    return <Plain className={className}>{children}</Plain>;
  }
  const Item = motion[as] || motion.div;
  return (
    <Item className={className} variants={ITEM_VARIANTS}>
      {children}
    </Item>
  );
}

/**
 * Accessible modal for inspecting project architecture diagrams and screenshots.
 */
export function ArchitectureModal({ project, onClose }) {
  const closeRef = useRef(null);

  useEffect(() => {
    if (!project) return undefined;
    const prevFocus = document.activeElement;
    closeRef.current?.focus();

    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      if (prevFocus && typeof prevFocus.focus === 'function') {
        prevFocus.focus();
      }
    };
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project ? (
        <motion.div
          className="arch-backdrop"
          role="presentation"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
        >
          <motion.div
            className="arch-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="arch-dialog-title"
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98, transition: { duration: 0.16 } }}
            transition={SPRING}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="arch-head">
              <div>
                <p className="arch-kicker">
                  {project.shot ? 'Recorded runtime view' : 'System architecture'}
                </p>
                <h3 id="arch-dialog-title">{project.title}</h3>
              </div>
              <button
                ref={closeRef}
                type="button"
                className="icon-btn"
                onClick={onClose}
                aria-label="Close architecture view"
              >
                <X size={18} weight="bold" />
              </button>
            </div>
            <div className="arch-media">
              <img
                src={project.shot || project.fig}
                alt={
                  project.shot
                    ? `${project.title} running session`
                    : `${project.title} architecture diagram`
                }
              />
            </div>
            <div className="arch-foot">
              <p>{project.shotNote}</p>
              {project.link ? (
                <a
                  className="btn ghost"
                  href={project.link}
                  target="_blank"
                  rel="noreferrer"
                >
                  Open repository
                  <ArrowUpRight size={15} weight="bold" />
                </a>
              ) : null}
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

/**
 * Interactive contact channel row with real copy-to-clipboard feedback and error fallback.
 */
export function CopyChannel({ label, value, href }) {
  const [status, setStatus] = useState('idle'); // idle | copying | copied | error
  const timerRef = useRef(null);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const handleCopy = async () => {
    setStatus('copying');
    try {
      if (!navigator.clipboard || !navigator.clipboard.writeText) {
        throw new Error('Clipboard unavailable');
      }
      await navigator.clipboard.writeText(value);
      setStatus('copied');
    } catch {
      setStatus('error');
    }
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setStatus('idle'), 2600);
  };

  return (
    <div className="channel-row">
      <div className="channel-meta">
        <span className="channel-label">{label}</span>
        <a className="channel-value" href={href}>
          {value}
        </a>
        <span className="channel-hint" aria-live="polite">
          {status === 'copied'
            ? 'Copied to clipboard.'
            : status === 'error'
              ? 'Clipboard blocked — use direct link instead.'
              : 'Direct link or one-click copy.'}
        </span>
      </div>
      <motion.button
        type="button"
        className={`copy-btn${status === 'copied' ? ' is-ok' : ''}${status === 'error' ? ' is-err' : ''}`}
        onClick={handleCopy}
        disabled={status === 'copying'}
        whileTap={{ scale: 0.96 }}
        aria-label={`Copy ${label}`}
      >
        {status === 'copied' ? (
          <>
            <Check size={14} weight="bold" />
            Copied
          </>
        ) : status === 'error' ? (
          <>
            <WarningCircle size={14} weight="bold" />
            Use link
          </>
        ) : (
          <>
            <Copy size={14} weight="regular" />
            Copy
          </>
        )}
      </motion.button>
    </div>
  );
}
