import { AdminShell } from "@/components/dashboards/admin-shell";
import ShiftsContent from "@/components/admin/shifts-page";

const ShiftsPage = () => (
  <AdminShell title="Hackathon Shifts">
    <ShiftsContent />
  </AdminShell>
);

export default ShiftsPage;
