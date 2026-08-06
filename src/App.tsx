import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AppShell } from "@/app/AppShell";
import { AuthGate } from "@/app/AuthGate";
import Board from "@/app/Board";
import Features from "@/app/routes/Features";
import Logs from "@/app/routes/Logs";

export default function App() {
  return (
    <AuthGate>
      <BrowserRouter>
        <Routes>
          <Route element={<AppShell />}>
            <Route index element={<Board />} />
            <Route path="features" element={<Features />} />
            <Route path="logs" element={<Logs />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthGate>
  );
}
