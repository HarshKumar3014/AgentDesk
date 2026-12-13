import { BrowserRouter, Routes, Route, NavLink, Link } from "react-router-dom";
import { TicketCheck, Sparkles } from "lucide-react";
import clsx from "clsx";
import { Landing } from "./pages/Landing";
import { Triage } from "./pages/Triage";
import { IncidentList } from "./pages/IncidentList";
import { IncidentDetail } from "./pages/IncidentDetail";

/** Light shell for the operational console (ServiceNow-style). */
function ConsoleLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-snow-50">
      <header className="bg-snow-900 text-white shadow-md">
        <div className="max-w-7xl mx-auto px-6 h-14 flex items-center gap-4">
          <Link to="/" className="flex items-center gap-2">
            <TicketCheck size={20} className="text-run" />
            <span className="font-mono font-semibold text-sm tracking-tight">agentic·itsm</span>
          </Link>
          <span className="text-snow-500 text-xs hidden sm:inline">Incident Console</span>
          <nav className="ml-auto flex items-center gap-1">
            <NavLink
              to="/console"
              end
              className={({ isActive }) =>
                clsx("btn-ghost text-xs text-white hover:text-white hover:bg-white/10", isActive && "bg-white/10")
              }
            >
              Incidents
            </NavLink>
            <Link
              to="/triage"
              className="flex items-center gap-1.5 text-xs font-medium text-ink-950 bg-run hover:bg-run-hover px-3 py-2 rounded transition-colors cursor-pointer"
            >
              <Sparkles size={13} /> Triage
            </Link>
          </nav>
        </div>
      </header>
      <main className="flex-1 max-w-7xl mx-auto w-full px-6 py-6">{children}</main>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/triage" element={<Triage />} />
        <Route path="/console" element={<ConsoleLayout><IncidentList /></ConsoleLayout>} />
        <Route path="/console/:sys_id" element={<ConsoleLayout><IncidentDetail /></ConsoleLayout>} />
      </Routes>
    </BrowserRouter>
  );
}
