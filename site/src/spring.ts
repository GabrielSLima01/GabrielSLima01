/**
 * Mola amortecida simples. Dá "follow through" e overshoot natural (princípios 5 e 6)
 * sem curvas de easing fixas: o movimento reage a mudanças de alvo no meio do caminho.
 */
export class Spring {
  value: number;
  target: number;
  velocity = 0;

  constructor(
    initial: number,
    private stiffness = 120,
    private damping = 14,
  ) {
    this.value = initial;
    this.target = initial;
  }

  /** Empurrão instantâneo, usado no clique para exagerar o feedback (princípio 10). */
  kick(impulse: number) {
    this.velocity += impulse;
  }

  update(dt: number) {
    const force = -this.stiffness * (this.value - this.target) - this.damping * this.velocity;
    this.velocity += force * dt;
    this.value += this.velocity * dt;
    return this.value;
  }

  get resting() {
    return Math.abs(this.velocity) < 1e-3 && Math.abs(this.value - this.target) < 1e-3;
  }
}
