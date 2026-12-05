import { Outlet } from "react-router-dom"
import Sidebar from "../components/Sidebar"

function Dashboard() {
  return (
    <div className="flex min-h-[calc(100vh-4rem)] flex-col bg-white md:flex-row">
      <Sidebar />
      <div className="min-w-0 flex-1 p-4 sm:p-6 md:p-10">
        <Outlet />
      </div>
    </div>
  )
}

export default Dashboard
