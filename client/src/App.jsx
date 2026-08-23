import "./App.css";
import { Routes, Route } from "react-router-dom";

import Home from "./pages/Home";
import Loan from "./pages/Loan";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Admin from "./pages/Admin";
import Track from "./pages/Track";

function App() {
  return (
    <Routes>

      <Route
        path="/"
        element={<Home />}
      />

      <Route
        path="/demande"
        element={<Loan />}
      />

      <Route
        path="/suivi"
        element={<Track />}
      />

      <Route
        path="/login"
        element={<Login />}
      />

      <Route
        path="/register"
        element={<Register />}
      />

      <Route
        path="/admin"
        element={<Admin />}
      />

    </Routes>
  );
}

export default App;