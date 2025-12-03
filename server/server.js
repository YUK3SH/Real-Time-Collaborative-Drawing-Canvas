const express = require('express');
const http = require('http');
const {Server} = require('socket.io');
const {RoomManager} = require('./rooms');
const app = express();
const server = http.createServer(app);
const io = new Server(server, { pingInterval: 10000, pingTimeout: 5000 });

app.use(express.static(__dirname + '/../client'));

const rooms = new RoomManager();

io.on('connection', socket =>{
  let currentRoom = null;
  socket.on('join', ({roomId, username}) => {
    currentRoom = rooms.getOrCreate(roomId);
    socket.join(roomId);
    const user = currentRoom.addUser(socket.id, username);
    socket.emit('init-state', { users: currentRoom.listUsers(), ops: currentRoom.getOps() });
    socket.to(roomId).emit('user-joined', user);
  });

  socket.on('draw-ops', (payload) =>{
    if(!currentRoom) return;
    const accepted = currentRoom.pushOps(payload.ops);
    io.to(currentRoom.id).emit('remote-ops', { ops: payload.ops, clientId: payload.clientId });
  });

  socket.on('cursor', (c) =>{
    if(!currentRoom) return;
    socket.to(currentRoom.id).emit('cursor', { clientId: socket.id, x: c.x, y: c.y, tool: c.tool });
  });

  socket.on('undo', ({clientOpId}) =>{
    if (!currentRoom) return;
    const result = currentRoom.toggleOpTombstone(clientOpId, true);
    if (result) io.to(currentRoom.id).emit('op-tombstone', { opId: clientOpId, tombstoned: true });
  });

  socket.on('redo', ({clientOpId}) =>{
    if(!currentRoom) return;
    const result = currentRoom.toggleOpTombstone(clientOpId, false);
    if(result) io.to(currentRoom.id).emit('op-tombstone', { opId: clientOpId, tombstoned: false });
  });

  socket.on('disconnect', () =>{
    if(currentRoom) {
      currentRoom.removeUser(socket.id);
      socket.to(currentRoom.id).emit('user-left', { clientId: socket.id });
      if(currentRoom.isEmpty()) rooms.deleteRoom(currentRoom.id);
    }
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Server running on ${PORT}`));
