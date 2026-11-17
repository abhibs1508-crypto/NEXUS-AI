export class SimilarityEngine {
  public static dotProduct(a: number[], b: number[]): number {
    if (a.length !== b.length) {
      throw new Error(`Vector dimension mismatch: ${a.length} vs ${b.length}`);
    }
    let sum = 0;
    for (let i = 0; i < a.length; i++) {
      sum += a[i] * b[i];
    }
    return sum;
  }

  public static vectorNorm(v: number[]): number {
    let sum = 0;
    for (let i = 0; i < v.length; i++) {
      sum += v[i] * v[i];
    }
    return Math.sqrt(sum);
  }

  public static cosineSimilarity(a: number[], b: number[]): number {
    if (!a.length || !b.length || a.length !== b.length) {
      return 0;
    }
    const normA = this.vectorNorm(a);
    const normB = this.vectorNorm(b);
    if (normA === 0 || normB === 0) {
      return 0;
    }
    const similarity = this.dotProduct(a, b) / (normA * normB);
    // Clamp between -1 and 1
    return Math.max(-1, Math.min(1, similarity));
  }

  public static euclideanDistance(a: number[], b: number[]): number {
    if (a.length !== b.length) {
      throw new Error(`Vector dimension mismatch: ${a.length} vs ${b.length}`);
    }
    let sum = 0;
    for (let i = 0; i < a.length; i++) {
      const diff = a[i] - b[i];
      sum += diff * diff;
    }
    return Math.sqrt(sum);
  }

  public static normalizeVector(v: number[]): number[] {
    const norm = this.vectorNorm(v);
    if (norm === 0) return v.slice();
    return v.map((val) => val / norm);
  }

  public static rankByScore<T extends { score: number }>(
    items: T[],
    topK = 5,
    minThreshold = 0
  ): T[] {
    return items
      .filter((item) => !isNaN(item.score) && item.score >= minThreshold)
      .sort((a, b) => b.score - a.score)
      .slice(0, topK);
  }
}
