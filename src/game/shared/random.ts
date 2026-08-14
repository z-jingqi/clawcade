export interface RandomSource {
  next(): number;
}

export class MathRandomSource implements RandomSource {
  public next(): number {
    return Math.random();
  }
}

export class SeededRandomSource implements RandomSource {
  private state: number;

  public constructor(seed: number) {
    this.state = seed >>> 0;
  }

  public next(): number {
    this.state += 0x6d2b79f5;
    let value = this.state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  }
}

export function randomItem<T>(items: readonly T[], random: RandomSource): T {
  const item = items[Math.floor(random.next() * items.length)];

  if (item === undefined) {
    throw new Error('Cannot select a random item from an empty collection.');
  }

  return item;
}

export function shuffled<T>(items: readonly T[], random: RandomSource): T[] {
  const result = [...items];

  for (let index = result.length - 1; index > 0; index -= 1) {
    const target = Math.floor(random.next() * (index + 1));
    [result[index], result[target]] = [result[target] as T, result[index] as T];
  }

  return result;
}
