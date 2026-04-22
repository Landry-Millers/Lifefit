import { Outlet } from "react-router-dom";
import { BottomNav } from "../components/BottomNav";

export function MainLayout() {
  return (
    <div className="phone safe-pad">
      <Outlet />
      <BottomNav />
    </div>
  );
}
