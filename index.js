import express from "express";
import http from "http";
import cors from 'cors';
import mongoose from "mongoose";
import { Server } from "socket.io";

const app = express();
const port = process.env.port || 3000;
const server = http.createServer(app);

app.use(express.json());
// app.use(cors());

const io = new Server(server);
//     {
//     cors: {
//         origin: "*",
//     }
// });

const users = new Map();
const onlineUsers = new Map();

io.on("connection", (socket) => {
    console.log(`Server connected successfully`);
    console.log(socket.id, "has joined");

    socket.on("signin", (id) => {
        console.log(`User signed in: ${id}`);
        users.set(id, socket.id);
        // socket.id = id;
        console.log("Current users:", Array.from(users.entries()));
    });

   socket.on("user_online",(userId)=>{
    onlineUsers.set(userId,socket.id);
    io.emit("online_users",Array.from(onlineUsers.keys()));
    console.log("Online users:", Array.from(onlineUsers.entries()));
   });

    socket.on("message", (msg) => {
        console.log("Message received:", msg);
        const receiverId = msg.reciver;
        const receiverSocketId = users.get(receiverId);
        if (receiverSocketId) {
            io.to(receiverSocketId).emit("message", msg);
        }
    });

    socket.on("disconnect", () => {
        for (const [uuid, sid] of users.entries()) {
            if (sid === socket.id) {
                users.delete(uuid);
                
                console.log(`User with ID ${uuid} disconnected and removed.`);
                break;
            }
        }

        console.log("Remaining users:", Array.from(users.entries()));
        for (const [userId, sid] of onlineUsers.entries()) {
            if (sid === socket.id) {
                onlineUsers.delete(userId);
            }
        }
        io.emit('online_users', Array.from(onlineUsers.keys()));

        console.log("Remaining Onlineusers:", Array.from(onlineUsers.entries()));
    });
});


app.get("/check",(req,res)=>{
    res.send("server is live");
})

server.listen(port, "0.0.0.0", () => {
    console.log(`Server started on port ${port}`);
});
