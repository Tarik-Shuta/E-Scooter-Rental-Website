import { Link } from "react-router-dom";

function Footer() {
    return (
        <footer className="border-t border-line">
            <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-8 sm:px-6">
                <p>Urban Move, electric scooters in Sarajevo</p>
                <Link to="/map" className="font-semibold underline underline-offset-4">Open the map</Link>
            </div>
        </footer>
    );
}

export default Footer;
