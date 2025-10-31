import { io } from "socket.io-client";

export function connectWS() {
  return io("http://192.168.137.1:5000"); // ✅ Replace with your actual LAN IP
}
