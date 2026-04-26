import { OceanState } from "../Shared/OceanState";

export function Page404() {
    return <OceanState title="404 - Lost at Sea" message="This route has drifted away from shore." actionLabel="Back to Vacations" actionTo="/vacations" />;
}
