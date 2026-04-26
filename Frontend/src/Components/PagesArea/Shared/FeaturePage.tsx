import "./FeaturePage.css";

type FeaturePageProps = {
    title: string;
    subtitle: string;
};

export function FeaturePage(props: FeaturePageProps) {
    return (
        <section className="FeaturePage">
            <h2>{props.title}</h2>
            <p>{props.subtitle}</p>
        </section>
    );
}
