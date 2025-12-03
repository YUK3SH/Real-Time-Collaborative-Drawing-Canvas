const {DrawingState} = require('./drawing-state');
class Room{
  constructor(id){
    this.id = id;
    this.state = new DrawingState();
    this.users = new Map();
  }

  addUser(socketId, username='Anon'){
    const color = this._assignColor();
    const user = {clientId: socketId, username, color};
    this.users.set(socketId, user);
    return user;
  }

  _assignColor(){
    const palette = ['#1f77b4','#ff7f0e','#2ca02c','#d62728','#9467bd','#8c564b'];
    return palette[this.users.size % palette.length];
  }

  listUsers(){ 
    return Array.from(this.users.values()); 
  }

  removeUser(socketId){ 
    this.users.delete(socketId); 
  }

  isEmpty(){ 
    return this.users.size===0; 
  }

  getOps(){ 
    return this.state.getOps(); 
  }
  
  pushOps(ops){ 
    return this.state.pushOps(ops); 
  }

  toggleOpTombstone(opId, tombstone){ 
    return this.state.toggleTombstone(opId, tombstone); 
  }
}
class RoomManager{
  constructor(){ 
    this.rooms = new Map(); 
  }

  getOrCreate(roomId='main'){
    if(!this.rooms.has(roomId)) this.rooms.set(roomId, new Room(roomId));
    return this.rooms.get(roomId);
  }

  deleteRoom(roomId){ 
    this.rooms.delete(roomId); 
  }
}
module.exports = {RoomManager};
