import { Head } from '@inertiajs/react';
import { useState } from 'react';

export default function Welcome() {
    const [activeTab, setActiveTab] = useState('legal');

    return (
        <>
            <Head title="Welcome" />
            <div className="min-h-screen bg-white dark:bg-black">
                {/* Hero Section */}
                <section className="relative min-h-96 bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-slate-900 dark:to-slate-800 py-20 px-4 overflow-hidden">
                    <div className="absolute inset-0 opacity-30">
                        <div className="absolute top-20 right-20 w-72 h-72 bg-blue-300 rounded-full mix-blend-multiply filter blur-3xl animate-pulse"></div>
                        <div className="absolute -bottom-8 left-20 w-72 h-72 bg-purple-300 rounded-full mix-blend-multiply filter blur-3xl animate-pulse delay-2000"></div>
                    </div>
                    <div className="relative max-w-6xl mx-auto text-center">
                        <h1 className="text-5xl font-bold text-gray-900 dark:text-white mb-6">
                            Welcome to AI Photos
                        </h1>
                        <p className="text-xl text-gray-700 dark:text-gray-300 mb-8 max-w-2xl mx-auto">
                            Experience the power of intelligent photo management and processing with cutting-edge AI technology.
                        </p>
                        <div className="flex gap-4 justify-center flex-wrap">
                            <button className="px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold transition-colors">
                                Get Started
                            </button>
                            <button className="px-8 py-3 border-2 border-indigo-600 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-slate-800 rounded-lg font-semibold transition-colors">
                                Learn More
                            </button>
                        </div>
                    </div>
                </section>

                {/* About Section */}
                <section className="py-20 px-4 bg-white dark:bg-slate-900">
                    <div className="max-w-6xl mx-auto">
                        <div className="text-center mb-16">
                            <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
                                About AI Photos
                            </h2>
                            <p className="text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
                                Revolutionizing how you manage and enhance your photo library with intelligent automation and AI-powered features.
                            </p>
                        </div>
                        <div className="grid md:grid-cols-2 gap-12 items-center">
                            <div>
                                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                                    Smart Organization
                                </h3>
                                <p className="text-gray-700 dark:text-gray-300 mb-4">
                                    Our AI automatically categorizes, tags, and organizes your photos based on content, faces, locations, and objects. Never struggle with photo library management again.
                                </p>
                                <ul className="space-y-3">
                                    <li className="flex items-center gap-3">
                                        <span className="flex-shrink-0 w-5 h-5 bg-indigo-600 rounded-full flex items-center justify-center text-white text-sm">✓</span>
                                        <span className="text-gray-700 dark:text-gray-300">Automatic tagging and categorization</span>
                                    </li>
                                    <li className="flex items-center gap-3">
                                        <span className="flex-shrink-0 w-5 h-5 bg-indigo-600 rounded-full flex items-center justify-center text-white text-sm">✓</span>
                                        <span className="text-gray-700 dark:text-gray-300">Duplicate detection and removal</span>
                                    </li>
                                    <li className="flex items-center gap-3">
                                        <span className="flex-shrink-0 w-5 h-5 bg-indigo-600 rounded-full flex items-center justify-center text-white text-sm">✓</span>
                                        <span className="text-gray-700 dark:text-gray-300">Smart search capabilities</span>
                                    </li>
                                </ul>
                            </div>
                            <div className="bg-gradient-to-br from-blue-100 to-indigo-100 dark:from-slate-800 dark:to-slate-700 rounded-lg h-96 flex items-center justify-center">
                                <div className="text-center">
                                    <div className="text-6xl mb-4">🖼️</div>
                                    <p className="text-gray-600 dark:text-gray-400">Your photo collection visualized</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Features Section */}
                <section className="py-20 px-4 bg-gradient-to-r from-indigo-50 to-blue-50 dark:from-slate-800 dark:to-slate-900">
                    <div className="max-w-6xl mx-auto">
                        <h2 className="text-4xl font-bold text-gray-900 dark:text-white text-center mb-16">
                            Powerful Features
                        </h2>
                        <div className="grid md:grid-cols-3 gap-8">
                            {[
                                { icon: '🤖', title: 'AI Recognition', desc: 'Advanced object and scene recognition' },
                                { icon: '⚡', title: 'Fast Processing', desc: 'Lightning-quick batch operations' },
                                { icon: '🔒', title: 'Secure Storage', desc: 'Enterprise-grade encryption' },
                                { icon: '📱', title: 'Mobile Sync', desc: 'Access photos anywhere, anytime' },
                                { icon: '🎨', title: 'Smart Editing', desc: 'AI-powered enhancement tools' },
                                { icon: '👥', title: 'Collaboration', desc: 'Share and organize with teams' },
                            ].map((feature, idx) => (
                                <div key={idx} className="bg-white dark:bg-slate-700 rounded-lg p-8 shadow-sm hover:shadow-md transition-shadow">
                                    <div className="text-4xl mb-4">{feature.icon}</div>
                                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                                        {feature.title}
                                    </h3>
                                    <p className="text-gray-600 dark:text-gray-400">
                                        {feature.desc}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Pricing Section */}
                <section className="py-20 px-4 bg-white dark:bg-slate-900">
                    <div className="max-w-6xl mx-auto">
                        <h2 className="text-4xl font-bold text-gray-900 dark:text-white text-center mb-6">
                            Pricing Plans
                        </h2>
                        <div className="flex justify-center gap-4 mb-12">
                            <button
                                onClick={() => setActiveTab('legal')}
                                className={`px-6 py-2 rounded-lg font-semibold transition-colors ${
                                    activeTab === 'legal'
                                        ? 'bg-indigo-600 text-white'
                                        : 'bg-gray-200 dark:bg-slate-700 text-gray-800 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-slate-600'
                                }`}
                            >
                                Business
                            </button>
                            <button
                                onClick={() => setActiveTab('individual')}
                                className={`px-6 py-2 rounded-lg font-semibold transition-colors ${
                                    activeTab === 'individual'
                                        ? 'bg-indigo-600 text-white'
                                        : 'bg-gray-200 dark:bg-slate-700 text-gray-800 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-slate-600'
                                }`}
                            >
                                Individual
                            </button>
                        </div>

                        <div className="grid md:grid-cols-3 gap-8">
                            {[
                                { name: 'Starter', price: 29, storage: '100GB', users: '1', features: ['AI Tagging', 'Basic Search', 'Email Support'] },
                                { name: 'Professional', price: 59, storage: '500GB', users: '5', features: ['Advanced AI', 'Smart Search', 'Priority Support', 'API Access'] },
                                { name: 'Enterprise', price: 99, storage: 'Unlimited', users: 'Unlimited', features: ['All Features', 'Custom AI', 'Dedicated Support', 'On-Premise Option'] },
                            ].map((plan, idx) => (
                                <div
                                    key={idx}
                                    className={`rounded-lg p-8 ${
                                        idx === 1
                                            ? 'bg-indigo-600 text-white scale-105 shadow-lg'
                                            : 'bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700'
                                    }`}
                                >
                                    <h3 className="text-xl font-bold mb-2">{plan.name}</h3>
                                    <div className="mb-4">
                                        <span className="text-4xl font-bold">${plan.price}</span>
                                        <span className={idx === 1 ? 'text-indigo-100' : 'text-gray-600 dark:text-gray-400'}>/month</span>
                                    </div>
                                    <ul className="space-y-3 mb-8">
                                        <li className="flex items-center gap-2">
                                            <span>💾</span>
                                            <span>{plan.storage} Storage</span>
                                        </li>
                                        <li className="flex items-center gap-2">
                                            <span>👥</span>
                                            <span>{plan.users} Users</span>
                                        </li>
                                        {plan.features.map((feature, fidx) => (
                                            <li key={fidx} className="flex items-center gap-2">
                                                <span>✓</span>
                                                <span>{feature}</span>
                                            </li>
                                        ))}
                                    </ul>
                                    <button
                                        className={`w-full py-2 rounded-lg font-semibold transition-colors ${
                                            idx === 1
                                                ? 'bg-white text-indigo-600 hover:bg-indigo-50'
                                                : 'bg-indigo-600 text-white hover:bg-indigo-700'
                                        }`}
                                    >
                                        Choose Plan
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Contact Section */}
                <section className="py-20 px-4 bg-gradient-to-br from-indigo-600 to-blue-600 dark:from-indigo-900 dark:to-blue-900 text-white">
                    <div className="max-w-2xl mx-auto">
                        <h2 className="text-4xl font-bold text-center mb-12">Get In Touch</h2>
                        <form className="space-y-4">
                            <input
                                type="text"
                                placeholder="Your Name"
                                className="w-full px-4 py-3 rounded-lg bg-white bg-opacity-20 placeholder-white placeholder-opacity-70 text-white border border-white border-opacity-30 focus:outline-none focus:border-opacity-100"
                            />
                            <input
                                type="email"
                                placeholder="Your Email"
                                className="w-full px-4 py-3 rounded-lg bg-white bg-opacity-20 placeholder-white placeholder-opacity-70 text-white border border-white border-opacity-30 focus:outline-none focus:border-opacity-100"
                            />
                            <textarea
                                placeholder="Your Message"
                                rows={4}
                                className="w-full px-4 py-3 rounded-lg bg-white bg-opacity-20 placeholder-white placeholder-opacity-70 text-white border border-white border-opacity-30 focus:outline-none focus:border-opacity-100"
                            ></textarea>
                            <button
                                type="submit"
                                className="w-full py-3 bg-white text-indigo-600 font-bold rounded-lg hover:bg-opacity-90 transition-all"
                            >
                                Send Message
                            </button>
                        </form>
                    </div>
                </section>

                {/* Footer */}
                <footer className="bg-gray-900 dark:bg-black text-gray-400 py-12 px-4">
                    <div className="max-w-6xl mx-auto">
                        <div className="grid md:grid-cols-4 gap-8 mb-8">
                            <div>
                                <h4 className="text-white font-bold mb-4">AI Photos</h4>
                                <p className="text-sm">The future of photo management</p>
                            </div>
                            <div>
                                <h4 className="text-white font-bold mb-4">Product</h4>
                                <ul className="space-y-2 text-sm">
                                    <li><a href="#" className="hover:text-white">Features</a></li>
                                    <li><a href="#" className="hover:text-white">Pricing</a></li>
                                    <li><a href="#" className="hover:text-white">Security</a></li>
                                </ul>
                            </div>
                            <div>
                                <h4 className="text-white font-bold mb-4">Company</h4>
                                <ul className="space-y-2 text-sm">
                                    <li><a href="#" className="hover:text-white">About</a></li>
                                    <li><a href="#" className="hover:text-white">Blog</a></li>
                                    <li><a href="#" className="hover:text-white">Contact</a></li>
                                </ul>
                            </div>
                            <div>
                                <h4 className="text-white font-bold mb-4">Legal</h4>
                                <ul className="space-y-2 text-sm">
                                    <li><a href="#" className="hover:text-white">Privacy</a></li>
                                    <li><a href="#" className="hover:text-white">Terms</a></li>
                                    <li><a href="#" className="hover:text-white">Cookies</a></li>
                                </ul>
                            </div>
                        </div>
                        <div className="border-t border-gray-700 pt-8 text-center text-sm">
                            <p>&copy; 2026 AI Photos. All rights reserved.</p>
                        </div>
                    </div>
                </footer>
            </div>
        </>
    );
}
