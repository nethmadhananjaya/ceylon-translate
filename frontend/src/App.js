import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import { useEffect } from "react";
import "react-toastify/dist/ReactToastify.css";
import "./theme.css";
import Navbar from "./components/Navbar";
import Translator from "./pages/Translationsarindu";
import History from "./pages/TranslatorHistory";
import Speech from "./pages/VoiceToTextPage";
import ImageText from "./components/Img-2-Txt";
import FileUpload from "./components/FileUpload";
import Register from "./components/Register";
import Login from "./components/Login";
import Forgot from "./components/FogotPassword";
import ResetPassword from "./components/ResetPassword";
import AdminRegister from "./components/AdminSideRegister";
import ChangePass from "./components/ChangePass";
import Profile from "./components/Profile";
import Users from "./components/ViewAllUsers";
import UpdateUser from "./components/UpdateUser";
import BrandLogo from "./components/BrandLogo";

export default function App() {
  const role = localStorage.getItem("role");
  const home = role === "admin" ? "/getUsers" : role === "user" ? "/home" : "/login";
  useEffect(() => {
    const msg = sessionStorage.getItem("flash");
    if (msg) { sessionStorage.removeItem("flash"); toast.success(msg, { toastId: "flash" }); }
  }, []);
  const only = (r, page) => (role === r || (r === "any" && role) ? page : <Navigate to={home} replace />);
  return (
    <BrowserRouter>
      <ToastContainer autoClose={3000} position="bottom-right" />
      <Navbar />
      <main className="page">
        <Routes>
          <Route path="/home" element={only("user", <Translator />)} />
          <Route path="/pdf-Translation" element={only("user", <FileUpload />)} />
          <Route path="/imageRecognition" element={only("user", <ImageText />)} />
          <Route path="/voicetotexttage" element={only("user", <Speech />)} />
          <Route path="/translatorhistory" element={only("user", <History />)} />
          <Route path="/profile" element={only("any", <Profile />)} />
          <Route path="/resetPassword" element={only("any", <ResetPassword />)} />
          <Route path="/getUsers" element={only("admin", <Users />)} />
          <Route path="/updateUsers/:userId" element={only("admin", <UpdateUser />)} />
          <Route path="/adminRegister" element={only("admin", <AdminRegister />)} />
          <Route path="/login" element={role ? <Navigate to={home} replace /> : <Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/fogotPassword" element={<Forgot />} />
          <Route path="/changePassword/:email" element={<ChangePass />} />
          <Route path="*" element={<Navigate to={home} replace />} />
        </Routes>
      </main>
      <footer className="site-footer">
        <div className="footer-brand"><BrandLogo showName /></div>
        <p>Breaking language barriers with simple, accessible translation tools.</p>
        <small>© {new Date().getFullYear()} Ceylon Translate. All rights reserved.</small>
      </footer>
    </BrowserRouter>
  );
}
