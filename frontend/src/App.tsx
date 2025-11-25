import { useState } from "react";
import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";
import Upload from "./components/Upload";
import Dashboard from "./components/Dashboard";

function App() {
  const [filename, setFilename] = useState<string | null>(null);

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Topbar />
        <main className="flex-1 p-4">
          <Upload setFilename={setFilename} />
          {filename && <Dashboard filename={filename} />}
        </main>
      </div>
    </div>
  );
}

export default App;
