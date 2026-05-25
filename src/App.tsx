import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "@/pages/Home";
import BreathGuide from "@/pages/BreathGuide";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/breath/:id" element={<BreathGuide />} />
      </Routes>
    </Router>
  );
}
