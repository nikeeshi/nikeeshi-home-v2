let id = 0;

export class Entity {
  readonly entityId: number;
  constructor(readonly entityType: string) {
    this.entityId = id++;
  }
  destory(): void {}
}
