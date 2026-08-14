import { Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout";
import { HomePage } from "./pages/HomePage";
import { PackageDetailPage } from "./pages/PackageDetailPage";
import { VulnerabilitiesPage } from "./pages/VulnerabilitiesPage";
import { MaintainersPage } from "./pages/MaintainersPage";
import { MaintainerDetailPage } from "./pages/MaintainerDetailPage";
import { PathFinderPage } from "./pages/PathFinderPage";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/packages/:name" element={<PackageDetailPage />} />
        <Route path="/vulnerabilities" element={<VulnerabilitiesPage />} />
        <Route path="/maintainers" element={<MaintainersPage />} />
        <Route path="/maintainers/:username" element={<MaintainerDetailPage />} />
        <Route path="/path" element={<PathFinderPage />} />
      </Route>
    </Routes>
  );
}
