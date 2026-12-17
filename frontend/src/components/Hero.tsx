import Scooter from "../assets/scooter.webp";

const scrollToDownload = () => {
    document.getElementById("download")?.scrollIntoView({ behavior: "smooth" });
};

function Hero() {
    return (
        <div className="w-full overflow-hidden bg-linear-to-t from-black via-transparent to-[#003A6B] px-4 pt-12 pb-16">
            <h1 className="font-bold">Urban Move</h1>
            <h3 className="mt-4">
                Move smarter. Discover electric scooters anywhere in the city with Urban Move
            </h3>

            <div className="mx-auto mt-12 grid max-w-6xl items-center gap-12 md:grid-cols-2">
                <div>
                    <button
                        onClick={scrollToDownload}
                        className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                        Download Now
                    </button>
                </div>

                <div className="relative mx-auto size-72 sm:size-100">
                    <div className="absolute inset-0 rounded-full border-l-40 border-l-gray-200 animate-[spin_20s_linear_infinite] motion-reduce:animate-none"></div>
                    <img
                        src={Scooter}
                        className="relative size-full object-contain"
                        alt="Electric Urban Move scooter"
                    />
                </div>
            </div>
        </div>
    );
}

export default Hero;
