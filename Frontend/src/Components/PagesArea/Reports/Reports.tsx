import { useEffect, useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { vacationsService } from "../../../Services/VacationsService";
import { notify } from "../../../Utils/Notify";
import "./Reports.css";

export function Reports() {
    const [data, setData] = useState<{ destination: string; likes: number }[]>([]);
    useEffect(() => { vacationsService.getLikesReport().then(setData).catch(notify.error); }, []);
    async function csv() { try { await vacationsService.downloadCsvReport(); } catch (err: any) { notify.error(err); } }
    return (
        <section className="Reports">
            <header><h2>Likes Report</h2><button onClick={csv}>Download CSV</button></header>
            <div style={{ width: "100%", height: 360 }}>
                <ResponsiveContainer><BarChart data={data}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="destination" /><YAxis allowDecimals={false} /><Tooltip /><Bar dataKey="likes" fill="#7a5c26" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer>
            </div>
        </section>
    );
}
