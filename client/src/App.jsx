import Navbar from "./components/Navbar";
import UploadZone from './components/UploadZone';
import Footer from './components/Footer';

function App() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFF] dark:bg-[#0F172A] transition-colors duration-500">
      <Navbar />
      <main className="flex-1">
        <UploadZone />
      </main>
      <Footer />
    </div>
  )
}

export default App;