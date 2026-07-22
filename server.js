const { createServer } = require("http");
const next = require("next");
const { Server } = require("socket.io");

const dev = process.env.NODE_ENV !== "production";
const hostname = "localhost";
const port = process.env.PORT || 3000;

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  const httpServer = createServer((req, res) => {
    const parsedUrl = new URL(req.url, `http://${req.headers.host || "localhost:3000"}`);
    handle(req, res, {
      pathname: parsedUrl.pathname,
      query: Object.fromEntries(parsedUrl.searchParams),
    });
  });

  const io = new Server(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST", "PUT", "DELETE"],
    },
  });

  // Global socket server instance for API route broadcasting
  global.io = io;

  io.on("connection", (socket) => {
    console.log(`[Socket.IO] Client connected: ${socket.id}`);

    socket.on("task:move", (data) => {
      socket.broadcast.emit("task:moved", data);
    });

    socket.on("task:create", (data) => {
      socket.broadcast.emit("task:created", data);
    });

    socket.on("task:update", (data) => {
      socket.broadcast.emit("task:updated", data);
    });

    socket.on("task:delete", (data) => {
      socket.broadcast.emit("task:deleted", data);
    });

    socket.on("comment:add", (data) => {
      socket.broadcast.emit("comment:added", data);
    });

    socket.on("comment:update", (data) => {
      socket.broadcast.emit("comment:updated", data);
    });

    socket.on("comment:delete", (data) => {
      socket.broadcast.emit("comment:deleted", data);
    });

    socket.on("disconnect", () => {
      console.log(`[Socket.IO] Client disconnected: ${socket.id}`);
    });
  });

  httpServer.listen(port, () => {
    console.log(`> Ready on http://${hostname}:${port}`);
  });
});
