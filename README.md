# Real-Time Collaborative Drawing Canvas

A web-based drawing application that allows multiple users to draw together on the same canvas in real time.
Users can see each other's strokes instantly, with clear cursor indicators and the ability to undo or redo actions for everyone.

## Overview

This project shows how real-time collaboration works using **Vanilla JavaScript**, **HTML5 Canvas**, and **Node.js (Socket.io)**. When users join a room, they can choose a color and brush size. They can see other users drawing in real time, with smooth cursor updates and synchronized canvas content.

## Core Features

### Drawing & Tools

- Use a brush or eraser tool with adjustable stroke width.
- Choose a color using a labeled "Color:" box for clarity.
- Drawing is done using the raw Canvas API for smooth and optimized performance.

### Real-Time Synchronization

- All users see the same strokes as they are drawn.
- Each user's cursor is tracked continuously with their name and color.
- All users work on the same canvas within a shared room.

### User Management

- Displays who is online with unique color badges.
- Shows each user's live cursor and tool type (brush or eraser).
- Each user is assigned a random unique client ID.

### Global Undo/Redo

- Undo or redo actions affect all connected users.
- The canvas history is kept consistent across all clients.
- The default room is called `main`.
- It can be expanded to support multiple rooms for separate collaboration areas.

## Known Limitations

- Canvas data is not persistent and resets if the server restarts.  
- Undo/Redo may show slight delay under heavy load or poor network.  
- Mobile touch support and authentication are not yet implemented.


## Setup Instructions

To run the project, Follow the below

### Prerequisites

Make sure you have the following installed:
- **Node.js** [v16 or above]
- **npm** [comes with Node]
- A modern browser [Chrome, Edge, Firefox]

