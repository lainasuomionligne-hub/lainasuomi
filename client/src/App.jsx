import { Navigate, Route, Routes } from "react-router-dom";
import Home from "./pages/Home";
import Loan from "./pages/Loan";
import Login from "./pages/Login";
import Admin from "./pages/Admin";
import Track from "./pages/Track";
import Legal from "./pages/Legal";
import NotFound from "./pages/NotFound";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/demande" element={<Loan />} />
      <Route path="/suivi" element={<Track />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Navigate to="/demande" replace />} />
      <Route path="/admin" element={<Admin />} />
      <Route path="/mentions-legales" element={<Legal page="mentions" />} />
      <Route path="/confidentialite" element={<Legal page="confidentialite" />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;
