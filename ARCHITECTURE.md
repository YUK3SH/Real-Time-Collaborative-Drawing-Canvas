## Data Flow Diagram

The data starts moving when a user draws on the canvas using a mouse or touch. The system records each drawing action, including where it's made, the color, thickness, and the tool used. This information is sent through a WebSocket link to a Node.js server. The server then shares these drawing actions with all connected users in real time. Each user's device keeps track of all the drawing actions, updates its own display, and shows the final result on an HTML5 canvas.

![alt text](image.png)


## Web Socket Protocol

- When a user joins a room, they connect to the server.
- The server sends the current drawing canvas and list of users to the client.
- Both the client and server share stroke data, like the points, color, and thickness of the drawing.
- Both the client and server also send the cursor position and the type of tool being used.
- When a user wants to undo or redo an action, they send a request to the server.
- The server then sends updated information about operations that have been undone or redone to the client.

## Undo/Redo Strategy

- Each stroke is saved as an operation with a unique ID.
- Undo -> mark the operation as tombstoned (hidden for everyone).
- Redo -> take away the tombstone and bring back the stroke.
- Server sends out updates to everyone -> all clients stay up to date.