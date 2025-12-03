const socket = io();
function joinRoom(roomId, username){ 
    socket.emit('join', { roomId, username }); 
}

function sendOps(payload){ 
    socket.emit('draw-ops', payload);
}

function sendCursor(c){ 
    socket.emit('cursor', c);
}

function sendUndo(clientOpId){ 
    socket.emit('undo', { clientOpId }); 
}

function sendRedo(clientOpId){ 
    socket.emit('redo', { clientOpId }); 
}
