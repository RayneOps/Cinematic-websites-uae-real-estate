import { Routes, Route } from "react-router-dom";
import { Navbar } from "@/components/layout/Navbar";
import { Dashboard } from "@/pages/Dashboard";
import { ListingsPage } from "@/pages/ListingsPage";
import { ProspectsPage } from "@/pages/ProspectsPage";
import { LeadDetailPage } from "@/pages/LeadDetailPage";
import { ViewingsPage } from "@/pages/ViewingsPage";
import { ReportsPage } from "@/pages/ReportsPage";
import { SettingsPage } from "@/pages/SettingsPage";
import { NewProspectPage } from "@/pages/NewProspectPage";
import { ListingDetailPage } from "@/pages/ListingDetailPage";

function App() {
  return (
    <div className="min-h-screen bg-bg">
      <Navbar />
      <main id="main-content" className="container-page py-8" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/listings" element={<ListingsPage />} />
          <Route path="/listings/:id" element={<ListingDetailPage />} />
          <Route path="/prospects" element={<ProspectsPage />} />
          <Route path="/prospects/new" element={<NewProspectPage />} />
          <Route path="/leads/:id" element={<LeadDetailPage />} />
          <Route path="/viewings" element={<ViewingsPage />} />
          <Route path="/reports" element={<ReportsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/settings/*" element={<SettingsPage />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;