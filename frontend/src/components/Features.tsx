import CityRide from "../assets/firstimage.webp";
import OpenRoad from "../assets/secondimage.webp";
import CleanEnergy from "../assets/thirdimage.webp";
import PlayStore from "../assets/google-play-svgrepo-com.svg";
import AppStore from "../assets/app-store-svgrepo-com.svg";

const features = [
    {
        image: CityRide,
        alt: "Rider passing trees on a scooter",
        text: "Move through the city with ease—UrbanMove makes every ride simple, fun, and effortless.",
    },
    {
        image: OpenRoad,
        alt: "Rider on an open road",
        text: "Skip the traffic, forget the stress, and enjoy true freedom on every UrbanMove ride.",
    },
    {
        image: CleanEnergy,
        alt: "Rider in a green city",
        text: "Powering livable cities with clean electric energy—no gas, no noise, just a better future.",
    },
];

const stores = [
    { name: "Google Play", icon: PlayStore, url: "https://play.google.com/store" },
    { name: "App Store", icon: AppStore, url: "https://www.apple.com/app-store/" },
];

function Features() {
    return (
        <>
            <div className="w-full bg-linear-to-b from-black to-transparent px-4 pb-16">
                <h2 className="pt-5">An eco-friendly travelling companion</h2>
                <div className="mx-auto grid max-w-6xl gap-12 pt-16 md:grid-cols-3">
                    {features.map(({ image, alt, text }) => (
                        <div key={image}>
                            <img src={image} width={480} height={720} className="mx-auto w-55" alt={alt} />
                            <p className="mx-auto mt-6 max-w-sm">{text}</p>
                        </div>
                    ))}
                </div>
            </div>

            <div id="download" className="mx-auto grid max-w-4xl scroll-mt-19 items-center gap-12 px-4 py-24 md:grid-cols-2">
                <div>
                    <p className="text-lg">Opportunities are waiting for you</p>
                    <p className="text-xl">at UrbanMove</p>
                </div>
                <div className="flex flex-col items-center gap-6">
                    {stores.map(({ name, icon, url }) => (
                        <a
                            key={name}
                            href={url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex w-56 items-center justify-center gap-2 rounded-lg bg-black px-5 py-3 text-2xl text-white hover:bg-gray-800 transition-colors"
                        >
                            <img src={icon} alt="" className="size-10" />
                            {name}
                        </a>
                    ))}
                </div>
            </div>
        </>
    );
}

export default Features;
