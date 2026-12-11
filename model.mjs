// Handwritten teaching examples, sorted by years in each role.
export const samples = {
  Analyst: [[0,42000],[2,51000],[4,62000],[6,74000],[9,87000],[12,99000]],
  Engineer: [[0,52000],[2,65000],[4,79000],[6,94000],[9,109000],[12,124000]]
};

export function predict(role, years) {
  if (!Object.hasOwn(samples, role) || !Number.isFinite(years) || years < 0 || years > 12)
    throw new Error('Choose a listed role and enter 0 to 12 years.');
  const neighbors = [...samples[role]].sort((a, b) =>
    Math.abs(a[0] - years) - Math.abs(b[0] - years) || a[0] - b[0]).slice(0, 3);
  const salaries = neighbors.map(row => row[1]).sort((a,b) => a-b);
  return {estimate: salaries[1], neighbors};
}