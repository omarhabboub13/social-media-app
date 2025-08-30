import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import Login from "./login.tsx";
import Signin from "./signup.tsx";
import Saved from "./Saved.tsx";
import Personal from "./Personal.tsx";
import Save from "./Save.tsx";
import Chats from "./Chats.tsx";
import CloudinaryUpload from "./CloudinaryUpload.tsx";
// import Saved from "./Saved.tsx";
const queryClient = new QueryClient();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/app" element={<App />} />
          <Route path="/signin" element={<Signin />} />
          <Route path="/saved" element={<Saved />} />
          <Route path="/personal" element={<Personal />} />
          <Route path="/save" element={<Save />} />
          <Route path="/chats" element={<Chats />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  </StrictMode>
);
