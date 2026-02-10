export function seededRandom(seed = 1) {
  let s = seed % 2147483647;
  return () => {
    s = (s * 48271) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function pick(rand, arr) {
  return arr[Math.floor(rand() * arr.length)];
}
