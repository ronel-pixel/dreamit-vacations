import { AnimatePresence, motion } from "framer-motion";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { AddVacation } from "../../PagesArea/AddVacation/AddVacation";
import { AIRecommendations } from "../../PagesArea/AIRecommendations/AIRecommendations";
import { CsvExport } from "../../PagesArea/CsvExport/CsvExport";
import { EditVacation } from "../../PagesArea/EditVacation/EditVacation";
import { Login } from "../../PagesArea/Login/Login";
import { Page404 } from "../../PagesArea/Page404/Page404";
import { Register } from "../../PagesArea/Register/Register";
import { Reports } from "../../PagesArea/Reports/Reports";
import { Vacations } from "../../PagesArea/Vacations/Vacations";
import { MCPChat } from "../../PagesArea/MCPChat/MCPChat";
import { AdminRoute } from "./AdminRoute";
import { ProtectedRoute } from "./ProtectedRoute";
import { VacationDetails } from "../../PagesArea/VacationDetails/VacationDetails";

export function Routing() {
    const location = useLocation();
    const isDetails = /^\/vacations\/[^/]+$/.test(location.pathname);
    const isList = location.pathname === "/vacations";
    return (
        <AnimatePresence mode="wait">
            <motion.div
                key={location.pathname}
                className="RouteTransition"
                initial={{ opacity: 0, scale: isDetails ? 0.9 : isList ? 1.06 : 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.1 }}
                transition={{ duration: 0.78, ease: [0.22, 1, 0.36, 1] }}
            >
                <Routes location={location}>
                    <Route path="/" element={<Navigate to="/vacations" />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/vacations" element={<ProtectedRoute><Vacations /></ProtectedRoute>} />
                    <Route path="/vacations/:id" element={<ProtectedRoute><VacationDetails /></ProtectedRoute>} />
                    <Route path="/ai-recommend" element={<ProtectedRoute><AIRecommendations /></ProtectedRoute>} />
                    <Route path="/ai-recommendations" element={<Navigate to="/ai-recommend" replace />} />
                    <Route path="/mcp-chat" element={<ProtectedRoute><MCPChat /></ProtectedRoute>} />
                    <Route path="/add-vacation" element={<AdminRoute><AddVacation /></AdminRoute>} />
                    <Route path="/edit-vacation/:id" element={<AdminRoute><EditVacation /></AdminRoute>} />
                    <Route path="/reports" element={<AdminRoute><Reports /></AdminRoute>} />
                    <Route path="/csv-export" element={<AdminRoute><CsvExport /></AdminRoute>} />
                    <Route path="*" element={<Page404 />} />
                </Routes>
            </motion.div>
        </AnimatePresence>
    );
}
