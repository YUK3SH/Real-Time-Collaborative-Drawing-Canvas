class DrawingState{
  constructor(){
    this.ops = [];
    this.opIndex = new Map();
  }

  getOps(){ 
    return this.ops; 
  }

  pushOps(ops){
    for(const op of ops){
      if(!op.id) continue;
      if(this.opIndex.has(op.id)) continue;
      op.tombstoned = false;
      this.opIndex.set(op.id, this.ops.length);
      this.ops.push(op);
    }
    return true;
  }

  toggleTombstone(opId, tombstone){
    const idx = this.opIndex.get(opId);
    if(idx === undefined) return false;
    this.ops[idx].tombstoned = tombstone;
    return true;
  }
}

module.exports = {DrawingState};
