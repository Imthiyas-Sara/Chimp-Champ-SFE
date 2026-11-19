// client/src/services/bananaApi.js

const BANANA_URL = 'https://marcconrad.com/uob/banana/api.php';

export async function fetchBananaPuzzle() {
  const res = await fetch(BANANA_URL, { cache: 'no-store' });
  if (!res.ok) {
    throw new Error(`Banana API ${res.status}`);
  }

  const data = await res.json();

  if (
    !data ||
    typeof data.question !== 'string' ||
    !Number.isInteger(data.solution)
  ) {
    throw new Error('Invalid puzzle payload');
  }

  return {
    question: data.question,
    solution: Number(data.solution),
  };
}