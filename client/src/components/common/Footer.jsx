import { Link } from "react-router-dom";

export default function Footer() {
    return (
        <footer className="bg-slate-900 text-slate-400 mt-auto">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
                    <div>
                        <div className="flex items-center gap-2 mb-3">
                            <span className="text-xl">🚗</span>
                            <span className="font-bold text-white">AutoMart</span>
                        </div>
                        <p className="text-sm leading-relaxed">
                            India's trusted second-hand car marketplace — powered by local AI for fair price insights.
                        </p>
                    </div>
                    <div>
                        <h4 className="text-white font-semibold mb-3 text-sm">Quick Links</h4>
                        <ul className="space-y-2 text-sm">
                            <li><Link to="/browse" className="hover:text-white transition-colors">Browse Cars</Link></li>
                            <li><Link to="/register" className="hover:text-white transition-colors">Sell Your Car</Link></li>
                            <li><Link to="/login" className="hover:text-white transition-colors">Login</Link></li>
                        </ul>
                    </div>
                    <div>
                        <h4 className="text-white font-semibold mb-3 text-sm">AI Features</h4>
                        <ul className="space-y-2 text-sm">
                            <li><Link to="/ai-tools" className="hover:text-white transition-colors">🔮 AI Price Predictor</Link></li>
                            <li><Link to="/ai-tools" className="hover:text-white transition-colors">✅ Fair Price Checker</Link></li>
                            <li><Link to="/ai-tools" className="hover:text-white transition-colors">📝 Auto Description Generator</Link></li>
                        </ul>
                    </div>
                </div>
                <div className="border-t border-slate-800 pt-6 text-xs text-center">
                    © {new Date().getFullYear()} AutoMart. All rights reserved. &nbsp;·&nbsp;
                    Powered by <span className="text-blue-400">Ollama (llama3)</span>
                </div>
            </div>
        </footer>
    );
}
