// import dotenv from "dotenv"
// import express from "express"
// import http from "http"
// import { Server } from "socket.io"
// import axios from "axios"

// // dotenv.config()
// dotenv.config({ path: "./.env" })

// import mongoose from "mongoose"
// import User from "./models/user.models.js"

// console.log("ENV URL:", process.env.MONGODB_URL)

// await mongoose.connect(process.env.MONGODB_URL)
// const app=express()
// app.use(express.json())
// const server=http.createServer(app)
// const port=process.env.PORT || 5000

// const io=new Server(server,{
//     cors:{
//         origin:process.env.NEXT_BASE_URL
//     }
// })



// app.post("/emit", async (req, res) => {
//   const { userId, event, data } = req.body;

//   try {
//     const user = await User.findById(userId);

//     if (user?.socketId) {
//       io.to(user.socketId).emit(event, data);
//     }

//     res.json({ success: true });
//   } catch (error) {
//     res.status(500).json({ success: false });
//   }
// });

// io.on("connection", (socket) => {

//   socket.on("identity", async (userId) => {

//     socket.userId = userId

//     await User.findByIdAndUpdate(userId, {
//       socketId: socket.id,
//       isOnline: true
//     })

//   })

// // server.js — sab jagah ek hi format rakho

// socket.on("join-booking", (bookingId) => {
//   console.log("joining room:", `booking-${bookingId}`);
//   socket.join(`booking-${bookingId}`);  // ← prefix add karo
// });

// socket.on("driver-location-update", (data) => {
//   io.to(`booking-${data.bookingId}`)   // ✅ already sahi
//     .emit("driver-location", {
//       latitude: data.latitude,
//       longitude: data.longitude,
//       status: "arriving"
//     });
// });

// socket.on("chat-message", (msg) => {
//   console.log("chat to room:", `booking-${msg.rideId}`);
//   io.to(`booking-${msg.rideId}`).emit("chat-message", msg);  // ← prefix add karo
// });

//   socket.on("update-location", async ({ latitude, longitude }) => {

//     if (!socket.userId) return

//     await User.findByIdAndUpdate(socket.userId, {
//       location: {
//         type: "Point",
//         coordinates: [longitude, latitude]
//       }
//     })

//   })
 

//   socket.on("disconnect", async () => {

//     if (!socket.userId) return

//     await User.findByIdAndUpdate(socket.userId, {
//       isOnline: false,
//       socketId: null
//     })

//   })

// })






// server.listen(port,()=>{
//     console.log("server started at",port)
// })






import dotenv from "dotenv";
dotenv.config({ path: "./.env" });

import express from "express";
import http from "http";
import mongoose from "mongoose";
import { Server } from "socket.io";
import axios from "axios";
import User from "./models/user.models.js";

const app = express();
app.use(express.json());

const server = http.createServer(app);
const port = process.env.PORT || 5000;

/* =========================
   MongoDB Connection
========================= */

async function connectDB() {
  try {
    // console.log("Mongo URL:", process.env.MONGODB_URL);

    await mongoose.connect(process.env.MONGODB_URL);

    console.log("✅ MongoDB Connected");
  } catch (error) {
    console.error("❌ MongoDB Connection Error:", error);
    process.exit(1);
  }
}

await connectDB();

/* =========================
   Socket Server
========================= */

const io = new Server(server, {
  cors: {
    origin: process.env.NEXT_BASE_URL,
    methods: ["GET", "POST"]
  }
});

/* =========================
   Emit API
========================= */

app.post("/emit", async (req, res) => {
  const { userId, event, data } = req.body;

  try {
    const user = await User.findById(userId);

    if (user?.socketId) {
      io.to(user.socketId).emit(event, data);
    }

    res.json({ success: true });

  } catch (error) {
    console.error("Emit Error:", error);
    res.status(500).json({ success: false });
  }
});

/* =========================
   Socket Connection
========================= */

io.on("connection", (socket) => {

  console.log("User Connected:", socket.id);

  /* ===== Identity ===== */

  socket.on("identity", async (userId) => {

    try {
      socket.userId = userId;

      await User.findByIdAndUpdate(userId, {
        socketId: socket.id,
        isOnline: true
      });

    } catch (error) {
      console.error("Identity Error:", error);
    }

  });

  /* ===== Join Booking Room ===== */

  socket.on("join-booking", (bookingId) => {

    const room = `booking-${bookingId}`;

    console.log("Joining Room:", room);

    socket.join(room);

  });

  /* ===== Driver Location ===== */

  socket.on("driver-location-update", (data) => {

    const room = `booking-${data.bookingId}`;

    io.to(room).emit("driver-location", {
      latitude: data.latitude,
      longitude: data.longitude,
      status: "arriving"
    });

  });

  /* ===== Chat Message ===== */

  socket.on("chat-message", (msg) => {

    const room = `booking-${msg.rideId}`;

    console.log("Chat Message →", room);

    io.to(room).emit("chat-message", msg);

  });

  /* ===== Driver Live Location Update ===== */

  socket.on("update-location", async ({ latitude, longitude }) => {

    try {

      if (!socket.userId) return;

      await User.findByIdAndUpdate(socket.userId, {
        location: {
          type: "Point",
          coordinates: [longitude, latitude]
        },
        lastLocationUpdate: new Date()
      });

    } catch (error) {
      console.error("Location Update Error:", error);
    }

  });

  /* ===== Disconnect ===== */

  socket.on("disconnect", async () => {

    console.log("User Disconnected:", socket.id);

    try {

      if (!socket.userId) return;

      await User.findByIdAndUpdate(socket.userId, {
        isOnline: false,
        socketId: null
      });

    } catch (error) {
      console.error("Disconnect Error:", error);
    }

  });

});

/* =========================
   Start Server
========================= */

server.listen(port, () => {
  console.log(`🚀 Socket Server running on port ${port}`);
});