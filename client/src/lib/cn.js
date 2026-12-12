import clsx from 'clsx';

/** Joins class names, skipping falsy values. */
export const cn = (...inputs) => clsx(inputs);
