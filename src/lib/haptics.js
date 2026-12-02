export const hapticTap = (ms = 8) => {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(ms);
    }
  } catch {
    // Ignore unsupported platforms
  }
};

export const hapticSuccess = () => {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate([10, 30, 14]);
    }
  } catch {
    // Ignore unsupported platforms
  }
};
