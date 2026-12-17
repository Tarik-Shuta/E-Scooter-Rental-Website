import { Link } from "react-router-dom";
import scooter from "../assets/scooter.webp";
import FareCalculator from "../components/FareCalculator.tsx";
import Footer from "../components/Footer.tsx";
import Notice from "../components/Notice.tsx";
import { useApi } from "../hooks/useApi.ts";
import type { Zone } from "../types.ts";

const DEFAULT_PRICE = 0.5;

const steps = [
    { title: "Pick a zone", text: "The map shows how many scooters are parked in each zone right now." },
    { title: "Unlock a scooter", text: "Check its battery and price, then start. The timer runs from that moment." },
    { title: "Park in any zone", text: "Choose the zone you parked in and end the ride. You pay for the minutes you rode." },
];

function Home() {
    const { data: zones, error } = useApi<Zone[]>("/zones");
    const prices = zones?.flatMap((zone) => zone.scooters.map(({ price }) => Number(price))) ?? [];

    return (
        <>
            <title>Urban Move: electric scooters in Sarajevo</title>

            <section className="overflow-hidden bg-sign text-white">
                <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 pt-14 sm:px-6 md:grid-cols-2 md:pt-10">
                    <div className="md:pb-10">
                        <h1 className="text-5xl sm:text-6xl lg:text-7xl">Cross Sarajevo without the traffic</h1>
                        <p className="mt-6 max-w-md text-xl">
                            Pick up an electric scooter in one zone and leave it in another. Pay by the minute.
                        </p>
                        <Link to="/map" className="btn btn-accent mt-8 min-h-14 px-8 text-lg">Find a scooter</Link>
                    </div>

                    {/* The diamond is the shape of the European priority road sign. */}
                    <div className="relative mx-auto flex h-96 w-full max-w-lg items-end justify-center sm:h-120 lg:h-136">
                        <div
                            aria-hidden="true"
                            className="absolute top-1/2 left-1/2 size-56 -translate-1/2 rotate-45 rounded-3xl border-12 border-white bg-accent sm:size-72 lg:size-80"
                        />
                        <img
                            src={scooter}
                            width={800}
                            height={932}
                            alt="Black electric scooter"
                            className="ride-in relative h-[92%] w-auto object-contain"
                        />
                    </div>
                </div>
                <div aria-hidden="true" className="h-12 bg-ink pt-5">
                    <div className="h-2 bg-[repeating-linear-gradient(90deg,white_0_3rem,transparent_3rem_6rem)]" />
                </div>
            </section>

            <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
                <h2 className="text-4xl">Scooters parked right now</h2>
                <p className="mt-3 mb-8 text-lg text-muted">Choose a zone to see its scooters on the map.</p>
                <Notice text={error} />
                {!zones && !error && <p className="text-muted">Loading zones...</p>}
                <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {zones?.map(({ name, scooters }) => (
                        <li key={name}>
                            <Link to={`/map?zone=${encodeURIComponent(name)}`} className="sign text-2xl font-semibold">
                                {name}
                                <span className="tabular-nums">
                                    {scooters.length}<span className="sr-only"> available</span>
                                </span>
                            </Link>
                        </li>
                    ))}
                </ul>
            </section>

            <section className="bg-panel">
                <div className="mx-auto grid max-w-7xl gap-10 px-4 py-20 sm:px-6 md:grid-cols-2 md:items-center">
                    <div>
                        <h2 className="text-4xl">Know the price before you ride</h2>
                        <p className="mt-3 max-w-md text-lg text-muted">
                            There is no unlock fee. Drag the slider to the length of your trip. Some scooters may cost
                            more, and the map shows the price of each one.
                        </p>
                    </div>
                    <FareCalculator pricePerMinute={prices.length ? Math.min(...prices) : DEFAULT_PRICE} />
                </div>
            </section>

            <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
                <h2 className="text-4xl">How a ride works</h2>
                <ol className="mt-10 grid gap-10 md:grid-cols-3">
                    {steps.map(({ title, text }, i) => (
                        <li key={title} className="flex gap-4">
                            <span
                                aria-hidden="true"
                                className="grid size-11 shrink-0 place-items-center rounded-full bg-sign font-sign text-xl font-bold text-white"
                            >
                                {i + 1}
                            </span>
                            <div>
                                <h3 className="pt-2 text-2xl">{title}</h3>
                                <p className="mt-2 text-lg text-muted">{text}</p>
                            </div>
                        </li>
                    ))}
                </ol>
            </section>

            <Footer />
        </>
    );
}

export default Home;
