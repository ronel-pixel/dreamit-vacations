import { vacationsService } from "../../../Services/VacationsService";
import { notify } from "../../../Utils/Notify";
import "../Reports/Reports.css";

export function CsvExport() {
    async function download() {
        try { await vacationsService.downloadCsvReport(); }
        catch (err: any) { notify.error(err); }
    }
    return (
        <section className="Reports">
            <header><h2>CSV Export</h2><button onClick={download}>Download CSV</button></header>
            <p>Export vacations report data to CSV for external analysis.</p>
        </section>
    );
}
