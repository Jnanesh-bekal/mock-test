// Team Page Module — Goteshwaraie NISM Certification Prep
// Styled using DESIGN.md color tokens and glassmorphic architecture

(function () {
    function buildTeamPageHTML() {
        const brandName = (window.examConfig && window.examConfig.brand && window.examConfig.brand.name) || 'Goteshwaraie';

        return `
            <div class="min-h-screen gradient-subpage-bg text-onSurface pb-20 selection:bg-brand-500 selection:text-white relative overflow-x-hidden">
                <!-- Ambient glows matching 3D stage -->
                <div class="pointer-events-none fixed inset-0 overflow-hidden z-0">
                    <div class="absolute -top-24 left-[12%] w-[45vw] h-[45vh] rounded-full bg-brand-700/15 blur-[100px]"></div>
                    <div class="absolute -bottom-24 right-[10%] w-[50vw] h-[50vh] rounded-full bg-sky-500/10 blur-[110px]"></div>
                </div>

                <!-- Sticky Top Navigation Bar -->
                <nav class="relative z-40 bg-surfaceContainer/75 backdrop-blur-xl border-b border-white/15 sticky top-0 shadow-[0_8px_32px_rgba(0,0,0,0.4)]">
                    <div class="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
                        <div class="flex items-center gap-4">
                            <button onclick="renderHome()"
                                    class="text-onSurface/80 hover:text-white transition-colors flex items-center gap-2 text-xs font-mono uppercase tracking-wider cursor-pointer">
                                <i class="fas fa-arrow-left"></i>
                                <span>Return to Home</span>
                            </button>
                            <div class="w-px h-5 bg-white/15"></div>
                            <div class="flex items-center gap-2.5">
                                <div class="w-7 h-7 rounded-lg bg-primary/20 border border-primary/30 flex items-center justify-center text-primary text-xs">
                                    <i class="fas fa-users"></i>
                                </div>
                                <span class="font-display text-lg font-bold text-white tracking-tight">Team Goteshwaraie</span>
                            </div>
                        </div>

                        <div class="flex items-center gap-3">
                            <button onclick="renderSearch()" class="hidden sm:flex items-center gap-2 text-xs text-onSurface/80 hover:text-white bg-white/[0.06] hover:bg-white/[0.12] px-3.5 py-1.5 rounded-full border border-white/15 transition-all">
                                <i class="fas fa-search text-[11px] text-primary"></i>
                                <span>Search Pool</span>
                            </button>
                            <button onclick="openModal('dashboard')" class="px-4 py-1.5 rounded-full text-xs font-semibold bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white shadow-md border border-brand-400/30 transition-all">
                                Dashboard
                            </button>
                        </div>
                    </div>
                </nav>

                <!-- Main Content -->
                <div class="relative z-10 max-w-4xl mx-auto px-6 py-12">
                    <!-- Team Photos (Two-Image Layout) -->
                    <div class="mb-12 grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <!-- Main Photo -->
                        <div class="lg:col-span-2">
                            <div class="glass-dark-panel rounded-3xl p-6 overflow-hidden h-full flex flex-col justify-between">
                                <div>
                                    <div class="mb-3 flex items-center justify-between">
                                        <span class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-600/25 border border-primary/30 text-primary text-xs font-mono uppercase tracking-wider">
                                            <span class="w-1.5 h-1.5 rounded-full bg-tertiary animate-pulse"></span>
                                            Main Photo
                                        </span>
                                        <span class="text-[11px] font-mono text-onSurfaceVariant/70">NISM Campus</span>
                                    </div>
                                    <img src="team-main-photo.png" alt="Team photo with Pranjal Kamra"
                                         class="w-full h-auto rounded-2xl object-cover border border-white/15 shadow-xl"
                                         onerror="this.src='https://via.placeholder.com/800x500/171f33/dae2fd?text=Team+Photo+with+Pranjal+Kamra'" />
                                </div>
                                <p class="text-onSurface/90 text-sm mt-4 font-medium text-center">Team photo with Pranjal Kamra</p>
                            </div>
                        </div>

                        <!-- Sub Photo -->
                        <div class="lg:col-span-1">
                            <div class="glass-dark-panel rounded-3xl p-6 overflow-hidden h-full flex flex-col justify-between">
                                <div>
                                    <div class="mb-3">
                                        <span class="inline-block px-3 py-1 rounded-full bg-pink-500/20 border border-pink-400/35 text-pink-200 text-xs font-mono uppercase tracking-wider">
                                            Special Moment
                                        </span>
                                    </div>
                                    <img src="garba-night.jpg" alt="Garba Night"
                                         class="w-full h-auto rounded-2xl object-cover border border-white/15 shadow-xl"
                                         onerror="this.src='https://via.placeholder.com/400x500/171f33/dae2fd?text=Garba+Night'" />
                                </div>
                                <p class="text-onSurface/90 text-sm mt-4 font-medium text-center">Garba Night</p>
                            </div>
                        </div>
                    </div>

                    <!-- Our Story -->
                    <div class="glass-dark-panel rounded-3xl p-8 sm:p-10">
                        <div class="flex flex-wrap items-center justify-between gap-4 mb-6">
                            <h2 class="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">Our Story</h2>
                            <span class="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/25 text-white text-xs sm:text-sm font-mono uppercase tracking-widest shadow-lg"
                                  style="background: linear-gradient(135deg, rgba(234, 88, 12, 0.35), rgba(220, 38, 38, 0.35));">
                                Formed at 412 with Fun 🎉
                            </span>
                        </div>

                        <div class="space-y-6 text-onSurface/90 leading-relaxed font-sans">
                            <p class="text-lg font-medium text-white">
                                From the batch of NISM PGDM 2026-28, we are <span class="text-primary font-bold">Goteshwaraie</span>.
                            </p>

                            <div class="p-6 rounded-2xl bg-surfaceContainerHigh/65 border border-white/15 backdrop-blur-md shadow-inner">
                                <h3 class="font-display text-2xl font-bold text-white mb-3 text-center tracking-wide">
                                    GOTESHWARAIE
                                </h3>
                                <p class="text-center text-primary/90 italic mb-4 font-medium">
                                    Rooted in संस्कार, driven by संस्कृति, united by सेवा. 🇮🇳
                                </p>
                                <p class="text-center text-onSurface/90 leading-relaxed text-sm sm:text-base">
                                    An association that brings people together through culture, community, and purpose — inspired by tradition, powered by youth, and committed to creating an impact.
                                </p>
                            </div>

                            <!-- 4 Sanskrit Cultural Value Cards -->
                            <div class="grid grid-cols-2 sm:grid-cols-4 gap-3.5 my-8">
                                <div class="text-center p-4 rounded-2xl border border-white/25 backdrop-blur-md shadow-lg animate-float-1"
                                     style="background: linear-gradient(135deg, rgba(234, 88, 12, 0.22), rgba(220, 38, 38, 0.22));">
                                    <div class="text-2xl font-bold text-white mb-1 font-display">संस्कार</div>
                                    <div class="text-[11px] font-mono uppercase tracking-[0.1em] text-orange-200">Values</div>
                                </div>
                                <div class="text-center p-4 rounded-2xl border border-white/25 backdrop-blur-md shadow-lg animate-float-2"
                                     style="background: linear-gradient(135deg, rgba(236, 72, 153, 0.22), rgba(225, 29, 72, 0.22));">
                                    <div class="text-2xl font-bold text-white mb-1 font-display">सेवा</div>
                                    <div class="text-[11px] font-mono uppercase tracking-[0.1em] text-pink-200">Service</div>
                                </div>
                                <div class="text-center p-4 rounded-2xl border border-white/25 backdrop-blur-md shadow-lg animate-float-3"
                                     style="background: linear-gradient(135deg, rgba(168, 85, 247, 0.22), rgba(79, 70, 229, 0.22));">
                                    <div class="text-2xl font-bold text-white mb-1 font-display">संस्कृति</div>
                                    <div class="text-[11px] font-mono uppercase tracking-[0.1em] text-purple-200">Culture</div>
                                </div>
                                <div class="text-center p-4 rounded-2xl border border-white/25 backdrop-blur-md shadow-lg animate-float-1"
                                     style="background: linear-gradient(135deg, rgba(2, 132, 199, 0.22), rgba(6, 182, 212, 0.22));">
                                    <div class="text-2xl font-bold text-white mb-1 font-display">समर्पण</div>
                                    <div class="text-[11px] font-mono uppercase tracking-[0.1em] text-cyan-200">Dedication</div>
                                </div>
                            </div>

                            <p class="text-onSurfaceVariant leading-relaxed">
                                What started as a classroom moment at 412 — a spark of fun, friendship, and shared dreams — has evolved into something far greater. We are more than just a batch; we are a family bound by values that transcend academics.
                            </p>

                            <p class="text-onSurfaceVariant leading-relaxed">
                                Goteshwaraie represents the spirit of youth energized by the wisdom of tradition. We believe that true success comes when we honor our roots while embracing innovation. Whether through our NISM certification platform, community initiatives, or the bonds we've forged, we carry forward the legacy of <span class="text-orange-300 font-semibold">संस्कार</span> (values), serve with <span class="text-pink-300 font-semibold">सेवा</span> (service), celebrate our <span class="text-purple-300 font-semibold">संस्कृति</span> (culture), and maintain unwavering <span class="text-cyan-300 font-semibold">समर्पण</span> (dedication).
                            </p>

                            <p class="text-onSurfaceVariant leading-relaxed">
                                Together, we're not just preparing for certifications — we're preparing to make a difference. This is Goteshwaraie. This is us. And this is just the beginning.
                            </p>
                        </div>
                    </div>

                    <!-- Footer -->
                    <footer class="border-t border-white/15 pt-8 pb-10 mt-12">
                        <div class="flex flex-col sm:flex-row items-center justify-between gap-4">
                            <div class="text-sm text-onSurfaceVariant font-medium">
                                © 2026 ${brandName}. Built for Indian Capital Market Certification Preparation.
                            </div>
                            <div class="flex items-center gap-6 text-sm font-medium text-onSurface">
                                <button onclick="renderHome()" class="hover:text-primary transition-colors">Home</button>
                                <button onclick="openModal('analytics')" class="hover:text-primary transition-colors">Analytics</button>
                                <button onclick="renderSearch()" class="hover:text-primary transition-colors">Search Pool</button>
                            </div>
                        </div>
                    </footer>
                </div>
            </div>
        `;
    }

    function openTeamPage() {
        if (window.currentState) {
            window.currentState.view = 'team';
        }
        if (typeof window.showSubpageView === 'function') {
            const modalHtml = typeof window.renderModalContent === 'function' ? window.renderModalContent() : '';
            window.showSubpageView(buildTeamPageHTML() + modalHtml);
        } else {
            const stage = document.getElementById('stage');
            const appEl = document.getElementById('app');
            if (stage) stage.classList.add('hidden');
            if (appEl) {
                appEl.classList.remove('hidden');
                appEl.innerHTML = buildTeamPageHTML();
            }
            document.documentElement.classList.remove('hero-active');
            document.body.classList.remove('hero-active');
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }

    window.buildTeamPageHTML = buildTeamPageHTML;
    window.openTeamPage = openTeamPage;
    window.renderTeam = openTeamPage;
})();
