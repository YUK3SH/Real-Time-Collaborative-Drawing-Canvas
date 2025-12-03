class CanvasCollab{
  constructor(canvasEl, socketApi, userInfo) {
    this.canvas = canvasEl;
    this.ctx = this.canvas.getContext("2d");
    this.socketApi = socketApi;
    this.user = userInfo;
    this.isDrawing = false;
    this.currentStroke = [];
    this.ops = [];
    this.tombstonedOps = new Set();
    this.localOpIds = [];
    this.undoneOpIds = [];
    this.resizeCanvas();
    this._setupEvents();
    window.addEventListener("resize", () => this.resizeCanvas());
  }

  resizeCanvas(){
    const r = window.devicePixelRatio || 1;
    const w = window.innerWidth, h = window.innerHeight;
    this.canvas.width = w * r;
    this.canvas.height = h * r;
    this.canvas.style.width = w + "px";
    this.canvas.style.height = h + "px";
    this.ctx.setTransform(r, 0, 0, r, 0, 0);
    this.redrawAll();
  }

  _setupEvents(){
    this.canvas.addEventListener("mousedown", e => this.startStroke(e));
    window.addEventListener("mousemove", e => this.drawStroke(e));
    window.addEventListener("mouseup", () => this.endStroke());

    this.canvas.addEventListener("touchstart", e =>{
      e.preventDefault();
      this.startStroke(e.touches[0]);
    }, {passive: false});
    this.canvas.addEventListener("touchmove", e =>{
      e.preventDefault();
      this.drawStroke(e.touches[0]);
    }, {passive: false});
    this.canvas.addEventListener("touchend", e =>{
      e.preventDefault();
      this.endStroke();
    }, {passive: false});
  }

  getMousePos(e){
    const rect = this.canvas.getBoundingClientRect();
    return{x: e.clientX - rect.left, y: e.clientY - rect.top};
  }

  startStroke(e){
    this.isDrawing = true;
    this.currentStroke = [this.getMousePos(e)];
    this.undoneOpIds = [];
  }

  drawStroke(e){
    const p = this.getMousePos(e);
    this.socketApi.sendCursor({x: p.x, y: p.y, tool: this.user.tool});
    if(!this.isDrawing) return;
    this.currentStroke.push(p);
    this.ctx.lineCap = "round";
    this.ctx.lineJoin = "round";
    this.ctx.lineWidth = this.user.width;
    if(this.user.tool === "eraser") {
      this.ctx.globalCompositeOperation = "destination-out";
    } else{
      this.ctx.globalCompositeOperation = "source-over";
      this.ctx.strokeStyle = this.user.color;
    }
    if(this.currentStroke.length >= 2){
      const a = this.currentStroke.at(-2);
      const b = this.currentStroke.at(-1);
      this.ctx.beginPath();
      this.ctx.moveTo(a.x, a.y);
      this.ctx.lineTo(b.x, b.y);
      this.ctx.stroke();
    }
  }

  endStroke(){
    if(!this.isDrawing) return;
    this.isDrawing = false;
    if(this.currentStroke.length < 2) return;
    const op ={
      id: this._uid(),
      clientId: this.user.clientId,
      tool: this.user.tool,
      color: this.user.color,
      width: this.user.width,
      points: this.currentStroke,
      timestamp: Date.now(),
      tombstoned: false
    };
    this.ops.push(op);
    this.localOpIds.push(op.id);
    this.socketApi.sendOps({ops: [op], clientId: this.user.clientId});
    this.currentStroke = [];
  }

  receiveRemoteOps(ops){
    for(const op of ops) {
      if(this.ops.find(o => o.id === op.id)) continue;
      this.ops.push(op);
    }
    this.redrawAll();
  }

  _drawOp(op){
    if(op.tombstoned||this.tombstonedOps.has(op.id)) return;
    const ctx = this.ctx;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = op.width;
    if(op.tool === "eraser") ctx.globalCompositeOperation = "destination-out";
    else{
      ctx.globalCompositeOperation = "source-over";
      ctx.strokeStyle = op.color;
    }
    ctx.beginPath();
    for(let i = 1; i < op.points.length; i++){
      const p1 = op.points[i - 1], p2 = op.points[i];
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
    }
    ctx.stroke();
  }

  applyTombstone(id, t){
    t ? this.tombstonedOps.add(id) : this.tombstonedOps.delete(id);
    this.redrawAll();
  }

  redrawAll(){
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    for(const op of this.ops){
      if(this.tombstonedOps.has(op.id)||op.tombstoned) continue;
      this._drawOp(op);
    }
  }

  undoLastLocal(){
    for(let i = this.localOpIds.length - 1; i >= 0; i--){
      const id = this.localOpIds[i];
      const op = this.ops.find(o => o.id === id);
      if(!op) continue;
      const skip = op.tombstoned || this.tombstonedOps.has(id);
      if(!skip){
        this.socketApi.sendUndo(id);
        this.undoneOpIds.push(id);
        return id;
      }
    }
    return null;
  }

  redoLastLocal(){
    if(!this.undoneOpIds.length) return null;
    const id = this.undoneOpIds.pop();
    this.socketApi.sendRedo(id);
    return id;
  }

  _uid(){
    return `${this.user.clientId}-${Date.now()}-${Math.random().toString(36).slice(2,8)}`;
  }
}
