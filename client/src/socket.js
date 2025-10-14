import { io } from "socket.io-client";

// Define the URL for the Node.js backend server
const URL = "http://localhost:3001"; 

// Create the socket connection instance
export const socket = io(URL, { autoConnect: false });