// Ajustes de movimiento compartidos (framer-motion), para que toda la app se mueva igual.

/** Resorte rápido: botones, indicadores y píldoras. */
export const SPRING = { type: 'spring', stiffness: 420, damping: 32 };

/** Resorte suave: ventanas y tarjetas. */
export const SOFT = { type: 'spring', stiffness: 300, damping: 28 };

/** Lista que hace entrar a sus elementos uno tras otro (se pone en el contenedor). */
export const listVariants = { hidden: {}, show: { transition: { staggerChildren: 0.05 } } };

/**
 * Elemento de una lista: entra desde abajo, sale encogiéndose y se reacomoda con suavidad
 * cuando otro aparece o desaparece. Se usa con `<motion.li {...itemProps}>`.
 */
export const itemProps = {
  variants: {
    hidden: { opacity: 0, y: 14 },
    show: { opacity: 1, y: 0, transition: SOFT },
    exit: { opacity: 0, scale: 0.97, transition: { duration: 0.12 } },
  },
  exit: 'exit',
  layout: 'position',
};
