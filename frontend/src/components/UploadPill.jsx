import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Icon, cx } from './ui';

const SPRING = { type: 'spring', stiffness: 420, damping: 32 };

/**
 * Porcentaje que se muestra: sube suave hacia `target` y nunca lo pasa.
 * Si el envío es instantáneo (servidor local) igual se alcanza a ver el avance.
 */
function useSmoothPercent(active, target) {
  const [percent, setPercent] = useState(0);
  const targetRef = useRef(target);
  targetRef.current = target;

  useEffect(() => {
    if (!active) {
      setPercent(0);
      return undefined;
    }
    let frame;
    const tick = () => {
      setPercent((p) => {
        const goal = targetRef.current;
        return p >= goal ? p : Math.min(goal, p + Math.max((goal - p) * 0.06, 0.4));
      });
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [active]);

  return percent;
}

const PILL_STYLE = {
  idle: 'border-dashed border-line bg-surface text-ink hover:border-brand/60',
  over: 'border-dashed border-brand bg-brand-soft text-brand',
  uploading: 'border-line bg-surface text-ink',
  done: 'border-ok bg-ok text-brand-ink',
  error: 'border-bad bg-bad-soft text-bad',
};

const firstError = (e) => Object.values(e?.errors || {})[0]?.[0] || e?.message || 'No se pudo subir el archivo.';

/**
 * Botón en forma de píldora que cambia según el estado de una subida:
 * reposo → archivo encima → subiendo con porcentaje → subido (o error).
 *
 * `onUpload(file, onProgress)` hace el envío y llama a `onProgress(0..1)`; `validate(file)` devuelve un
 * mensaje de error o vacío; `onDone()` se llama un momento después de mostrar «Subido».
 */
export default function UploadPill({
  onUpload,
  onDone,
  validate,
  accept,
  hint,
  idleLabel = 'Suelta tu archivo aquí',
  overLabel = 'Suelta para subir',
  doneLabel = 'Subido',
  badge = 'PDF',
}) {
  const reduce = useReducedMotion();
  const [phase, setPhase] = useState('idle'); // idle | over | uploading | done | error
  const [file, setFile] = useState(null);
  const [error, setError] = useState('');
  const [real, setReal] = useState(0);
  const [served, setServed] = useState(false);
  const [from, setFrom] = useState({ x: -40, y: -60 });
  const pill = useRef(null);
  const alive = useRef(true);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  const uploading = phase === 'uploading';
  const percent = useSmoothPercent(uploading, served ? 100 : Math.min(real * 100, 99));

  useEffect(() => {
    if (uploading && served && percent >= 99.5) setPhase('done');
  }, [uploading, served, percent]);

  useEffect(() => {
    if (phase !== 'done') return undefined;
    const timer = setTimeout(() => doneRef.current?.(), 1500);
    return () => clearTimeout(timer);
  }, [phase]);

  const start = async (picked, point) => {
    if (!picked) return setPhase('idle');
    const message = validate?.(picked);
    if (message) {
      setError(message);
      return setPhase('error');
    }
    // El archivo "vuela" desde donde se soltó hasta el centro de la píldora
    if (point && pill.current) {
      const box = pill.current.getBoundingClientRect();
      setFrom({ x: point.x - (box.left + box.width / 2), y: point.y - (box.top + box.height / 2) });
    } else {
      setFrom({ x: -40, y: -60 });
    }
    setFile(picked);
    setReal(0);
    setServed(false);
    setError('');
    setPhase('uploading');
    try {
      await onUpload(picked, (ratio) => alive.current && setReal(ratio));
      if (alive.current) {
        setReal(1);
        setServed(true);
      }
    } catch (e) {
      if (!alive.current) return;
      setError(firstError(e));
      setPhase('error');
    }
  };

  const free = phase === 'idle' || phase === 'over' || phase === 'error';
  const onDragOver = (e) => {
    if (!free) return;
    e.preventDefault();
    if (phase !== 'over') setPhase('over');
  };
  const onDragLeave = (e) => {
    if (e.currentTarget.contains(e.relatedTarget)) return;
    if (phase === 'over') setPhase('idle');
  };
  const onDrop = (e) => {
    if (!free) return;
    e.preventDefault();
    start(e.dataTransfer.files[0], { x: e.clientX, y: e.clientY });
  };

  const move = reduce ? { duration: 0 } : SPRING;
  const swap = { initial: { opacity: 0, y: 6 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -6 }, transition: { duration: reduce ? 0 : 0.15 } };
  const status = { idle: '', over: overLabel, uploading: `Subiendo ${file?.name ?? ''}, ${Math.round(percent)}%`, done: doneLabel, error }[phase];

  return (
    <div
      onDragEnter={onDragOver}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      className="flex min-h-[11rem] flex-col items-center justify-center gap-3 rounded-xl bg-sunken/60 px-4 py-8"
    >
      <motion.label
        ref={pill}
        layout
        animate={{ scale: phase === 'over' && !reduce ? 1.07 : 1 }}
        transition={move}
        style={{ borderRadius: 9999 }}
        className={cx(
          'relative flex items-center border px-5 py-3 text-sm font-semibold shadow-sm transition-colors focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-brand',
          PILL_STYLE[phase],
          free ? 'cursor-pointer' : 'cursor-default',
        )}
      >
        {uploading && (
          <span aria-hidden="true" className="absolute inset-0 overflow-hidden rounded-full">
            <span className="absolute inset-y-0 left-0 bg-brand/15" style={{ width: `${percent}%` }} />
          </span>
        )}

        <AnimatePresence mode="wait" initial={false}>
          {(phase === 'idle' || phase === 'over') && (
            <motion.span key={phase} {...swap} className="relative flex items-center gap-3">
              <motion.span
                animate={phase === 'over' && !reduce ? { y: [0, -4, 0] } : { y: 0 }}
                transition={phase === 'over' ? { repeat: Infinity, duration: 0.7 } : { duration: 0.1 }}
              >
                <Icon name="upload" className="h-5 w-5" />
              </motion.span>
              {phase === 'over' ? overLabel : idleLabel}
            </motion.span>
          )}

          {uploading && (
            <motion.span key="uploading" {...swap} className="relative flex items-center gap-3">
              <motion.span
                initial={reduce ? false : { x: from.x, y: from.y, rotate: -14, scale: 1.5, opacity: 0.3 }}
                animate={{ x: 0, y: 0, rotate: 0, scale: 1, opacity: 1 }}
                transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 240, damping: 18 }}
                className="relative z-10 flex h-8 w-7 flex-col items-center justify-center rounded-md bg-bad-soft text-bad"
              >
                <Icon name="file" className="h-4 w-4" />
                <span className="text-[8px] font-bold leading-none">{badge}</span>
              </motion.span>
              <span className="max-w-[10rem] truncate">{file?.name}</span>
              <span className="w-10 text-right tabular-nums text-muted">{Math.round(percent)}%</span>
            </motion.span>
          )}

          {phase === 'done' && (
            <motion.span key="done" {...swap} className="relative flex items-center gap-2">
              <motion.svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
                <motion.path d="m5 12.5 4.5 4.5L19 7.5" initial={{ pathLength: reduce ? 1 : 0 }} animate={{ pathLength: 1 }} transition={{ duration: reduce ? 0 : 0.35, delay: 0.1 }} />
              </motion.svg>
              {doneLabel}
            </motion.span>
          )}

          {phase === 'error' && (
            <motion.span key="error" {...swap} className="relative flex items-center gap-2">
              <Icon name="x" className="h-5 w-5" />
              Intentar de nuevo
            </motion.span>
          )}
        </AnimatePresence>

        <input type="file" accept={accept} disabled={!free} className="sr-only" onChange={(e) => {
          start(e.target.files[0]);
          e.target.value = '';
        }} />
      </motion.label>

      {phase === 'error' ? (
        <p role="alert" className="max-w-xs text-center text-sm text-bad">
          {error}
        </p>
      ) : (
        hint && <p className="text-xs text-muted">{hint}</p>
      )}
      <p role="status" className="sr-only">
        {status}
      </p>
    </div>
  );
}
