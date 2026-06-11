import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const features = [
    { icon: "🤖", title: "AI Price Predictor", desc: "Get instant market-accurate price estimates powered by Ollama running locally on your machine." },
    { icon: "✅", title: "Fair Price Checker", desc: "As a buyer, instantly verify whether a listed price is fair before making a decision." },
    { icon: "🔒", title: "Trusted Sellers", desc: "All listings are reviewed by our admin team before going live — zero spam, zero scams." },
    { icon: "📝", title: "AI Listing Writer", desc: "Struggling with descriptions? Our AI generates a compelling listing description for you in seconds." },
];

export default function Home() {
    const { isAuthenticated, user } = useAuth();

    return (
        <div className="min-h-screen">
            {/* Hero */}
            <section className="bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 text-white">
                <div className="max-w-5xl mx-auto px-4 py-24 text-center">
                    <div className="inline-flex items-center gap-2 bg-blue-500/20 border border-blue-500/30 rounded-full px-4 py-1.5 mb-6">
                        <span className="text-blue-300 text-sm font-medium">Powered by Ollama AI</span>
                    </div>
                    <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-tight mb-6">
                        Buy & Sell Cars<br />
                        <span className="text-blue-400">with AI Confidence</span>
                    </h1>
                    <p className="text-slate-300 text-lg max-w-2xl mx-auto mb-10 leading-relaxed">
                        AutoMart is India's smartest second-hand car marketplace. Know the true market price before you buy, and price your car right before you sell — all powered by local AI.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-3 justify-center">
                        <Link to="/browse"
                            className="px-8 py-3.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-2xl transition-all shadow-lg shadow-blue-900/50 text-sm">
                            🚗 Browse Cars
                        </Link>
                        {!isAuthenticated ? (
                            <Link to="/register"
                                className="px-8 py-3.5 bg-white/10 hover:bg-white/20 text-white font-bold rounded-2xl border border-white/20 transition-all text-sm">
                                Sell Your Car →
                            </Link>
                        ) : user?.role === "seller" ? (
                            <Link to="/seller/new-listing"
                                className="px-8 py-3.5 bg-white/10 hover:bg-white/20 text-white font-bold rounded-2xl border border-white/20 transition-all text-sm">
                                + Create Listing
                            </Link>
                        ) : null}
                    </div>
                </div>
            </section>

            {/* Features */}
            <section className="max-w-6xl mx-auto px-4 py-20">
                <h2 className="text-3xl font-bold text-slate-800 text-center mb-3">Why AutoMart?</h2>
                <p className="text-slate-400 text-center mb-12">Smarter than a newspaper ad, fairer than a dealer.</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    {features.map(({ icon, title, desc }) => (
                        <div key={title} className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all">
                            <div className="text-3xl mb-4">{icon}</div>
                            <h3 className="font-bold text-slate-800 mb-2">{title}</h3>
                            <p className="text-slate-500 text-sm leading-relaxed">{desc}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* CTA */}
            <section className="bg-blue-600 text-white">
                <div className="max-w-3xl mx-auto px-4 py-16 text-center">
                    <h2 className="text-3xl font-bold mb-4">Ready to find your next car?</h2>
                    <p className="text-blue-100 mb-8">Thousands of verified listings with AI-powered fair price insights.</p>
                    <Link to="/browse"
                        className="inline-block px-8 py-3.5 bg-white text-blue-700 font-bold rounded-2xl hover:bg-blue-50 transition-all shadow-lg">
                        Browse All Cars →
                    </Link>
                </div>
            </section>
        </div>
    );
}
