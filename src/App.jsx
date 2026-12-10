import { HashRouter as Router, Routes, Route } from "react-router-dom";
import Header from "./components/Header";
import Footer from "./components/Footer";
import SmoothScroll from "./components/SmoothScroll";
import About from "./pages/About";
import Resume from "./pages/Resume";
import Profile from "./pages/Profile";
import Contact from "./pages/Contact";

function App() {
  return (
    <Router>
      <SmoothScroll />
      <Header />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<About />} />
          <Route path="/resume" element={<Resume />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/contact" element={<Contact />} />
        </Routes>
      </main>
      <Footer />
    </Router>
  );
}

export default App;