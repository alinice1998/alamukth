/* ==========================================================================
   "على مُكث" App Logic Engine
   Vanilla JS - High-Fidelity Chronological Timeline & Audio Player
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    // App State Management
    let seerahData = [];
    let filteredData = [];
    let currentFilter = 'all';
    let searchQuery = '';
    let isFullContentMode = true;
    
    // Audio Player State
    let currentPlayingItem = null;
    let isPlaying = false;
    let playbackSpeed = 1.0;
    
    // DOM Cache
    const body = document.body;
    const timelineCardsTrack = document.getElementById('timeline-cards-track');
    const quickJumpTrack = document.getElementById('quick-jump-track');
    const searchInput = document.getElementById('timeline-search');
    const clearSearchBtn = document.getElementById('clear-search-btn');
    
    // Filter Buttons
    const filterAllBtn = document.getElementById('filter-all-btn');
    const filterMeccanBtn = document.getElementById('filter-meccan-btn');
    const filterMedinanBtn = document.getElementById('filter-medinan-btn');
    
    // Stats Elements
    const statEvents = document.getElementById('stat-events');
    const statMeccan = document.getElementById('stat-meccan');
    const statMedinan = document.getElementById('stat-medinan');
    
    // Modal Elements
    const detailsModal = document.getElementById('details-modal');
    const modalCloseBtn = document.getElementById('modal-close-btn');
    const modalScrollContainer = document.getElementById('modal-scroll-container');
    const modalEraBadge = document.getElementById('modal-era-badge');
    const modalEventTitle = document.getElementById('modal-event-title');
    const modalEventSubtitle = document.getElementById('modal-event-subtitle');
    const modalNarrativeText = document.getElementById('modal-narrative-text');
    const modalLocationText = document.getElementById('modal-location-text');
    const modalDateText = document.getElementById('modal-date-text');
    const modalSurahName = document.getElementById('modal-surah-name');
    const modalAyahRange = document.getElementById('modal-ayah-range');
    const modalVersesContent = document.getElementById('modal-verses-content');
    const modalPlayVersesBtn = document.getElementById('modal-play-verses-btn');
    const modalWisdomText = document.getElementById('modal-wisdom-text');
    
    // Audio Player Elements
    const floatingAudioPlayer = document.getElementById('floating-audio-player');
    const globalAudioElement = document.getElementById('global-audio-element');
    const playerPlayBtn = document.getElementById('player-play-btn');
    const playerPrevBtn = document.getElementById('player-prev-btn');
    const playerNextBtn = document.getElementById('player-next-btn');
    const playerSurahTitle = document.getElementById('player-surah-title');
    const playerAyahRange = document.getElementById('player-ayah-range');
    const playerCurrentTime = document.getElementById('player-current-time');
    const playerDuration = document.getElementById('player-duration');
    const playerProgressContainer = document.getElementById('player-progress-container');
    const playerProgressBarFill = document.getElementById('player-progress-bar-fill');
    const playerProgressHandle = document.getElementById('player-progress-handle');
    const playerDisc = document.getElementById('player-disc');
    const playerMuteBtn = document.getElementById('player-mute-btn');
    const playerSpeedBtn = document.getElementById('player-speed-btn');
    const playerCloseBtn = document.getElementById('player-close-btn');
    const waveVisualizer = document.getElementById('wave-visualizer');
    
    // Scroll Indicator Line Elements
    const timelineProgressBar = document.getElementById('timeline-progress-bar');
    
    // ==========================================================================
    // 1. Initializations
    // ==========================================================================
    
    // Generate beautiful twinkling background sparkles for Meccan cosmic mode
    function generateSparkles() {
        const sparklesContainer = document.getElementById('sparkles-container');
        sparklesContainer.innerHTML = '';
        const particleCount = 45;
        
        for (let i = 0; i < particleCount; i++) {
            const sparkle = document.createElement('div');
            sparkle.classList.add('sparkle');
            
            // Random styling for authentic starry feel
            const size = Math.random() * 3 + 1;
            sparkle.style.width = `${size}px`;
            sparkle.style.height = `${size}px`;
            sparkle.style.top = `${Math.random() * 100}vh`;
            sparkle.style.left = `${Math.random() * 100}vw`;
            sparkle.style.animationDelay = `${Math.random() * 8}s`;
            sparkle.style.animationDuration = `${Math.random() * 6 + 6}s`;
            sparkle.style.opacity = Math.random() * 0.7 + 0.3;
            
            sparklesContainer.appendChild(sparkle);
        }
    }
    
    // Load and Parse JSON Chronological Database
    async function loadSeerahData() {
        try {
            const response = await fetch('seerah_quran_data.json');
            if (!response.ok) throw new Error('فشل تحميل ملف بيانات السيرة النبوية والقرآن');
            
            seerahData = await response.json();
            filteredData = [...seerahData];
            
            // Update Dashboard Counters
            updateDashboardStats();
            
            // Render Initial Timeline & Jump Nodes
            renderTimeline();
            renderQuickJumpNav();
            
            // Setup Intersection Observer for Dynamic Scroll Effects
            setupScrollObserver();
            
        } catch (error) {
            console.error('خطأ أثناء جلب البيانات:', error);
            timelineCardsTrack.innerHTML = `
                <div class="empty-state-container">
                    <i class="fa-solid fa-triangle-exclamation empty-state-icon" style="color: var(--gold)"></i>
                    <h4>حدث خطأ أثناء جلب البيانات</h4>
                    <p>${error.message}</p>
                </div>
            `;
        }
    }
    
    // Update dashboard visual values
    function updateDashboardStats() {
        statEvents.textContent = seerahData.length;
        
        const meccanCount = seerahData.filter(item => item.era === 'Meccan').length;
        const medinanCount = seerahData.filter(item => item.era === 'Medinan').length;
        
        statMeccan.textContent = '13'; // Standard years
        statMedinan.textContent = '10'; // Standard years
    }
    
    // ==========================================================================
    // 2. Rendering Timeline Cards
    // ==========================================================================
    function renderTimeline() {
        timelineCardsTrack.innerHTML = '';
        
        if (filteredData.length === 0) {
            timelineCardsTrack.innerHTML = `
                <div class="empty-state-container">
                    <i class="fa-solid fa-hourglass-empty empty-state-icon"></i>
                    <h4>لم نجد أحداثاً مطابقة لبحثك</h4>
                    <p>جرّب البحث بكلمات أخرى أو إعادة ضبط التصفية.</p>
                    <button class="filter-btn active" id="reset-search-btn" style="margin: 15px auto 0 auto; display: inline-flex;">
                        <i class="fa-solid fa-arrows-rotate"></i> إعادة تعيين البحث
                    </button>
                </div>
            `;
            document.getElementById('reset-search-btn').addEventListener('click', resetSearchAndFilters);
            return;
        }
        
        filteredData.forEach((item, index) => {
            const isRightSide = index % 2 !== 0;
            const node = document.createElement('div');
            node.classList.add('timeline-node');
            node.id = `timeline-node-${item.id}`;
            node.dataset.id = item.id;
            node.dataset.era = item.era;
            
            if (isRightSide) {
                node.classList.add('right-node');
            }
            
            // Constructing Year label
            let yearLabel = '';
            if (item.era === 'Meccan') {
                yearLabel = `سنة ${item.year_mission} للبعثة`;
            } else {
                yearLabel = `${item.year_hijri} هـ`;
            }
            
            const gregorianLabel = `${item.year_gregorian} م`;
            
            // Render calligraphic verse preview or full verses based on mode
            const surahTag = `سورة ${item.verses.surah_name}`;
            let versesContent = '';
            let quranLabelText = `<i class="fa-solid fa-bookmark"></i> بدء النزول`;
            
            if (isFullContentMode) {
                quranLabelText = `<i class="fa-solid fa-book-quran"></i> النص القرآني المقدس`;
                let versesHtml = '';
                item.verses.verses_list.forEach(v => {
                    versesHtml += `${v.text} <span class="ayah-num-badge">${v.number}</span> `;
                });
                versesContent = `<div class="quranic-verses-content text-center" style="font-size: 1.4rem; line-height: 2.1; margin: 0;">${versesHtml}</div>`;
            } else {
                const firstVerse = item.verses.verses_list[0] ? item.verses.verses_list[0].text : '';
                versesContent = `<p class="sacred-preview-text">" ${firstVerse} ... "</p>`;
            }
            
            // Render cause of revelation / wisdom context in full content mode
            let wisdomHtml = '';
            if (isFullContentMode && item.context_explanation) {
                wisdomHtml = `
                    <div class="card-wisdom-section">
                        <h4 class="card-wisdom-title">
                            <i class="fa-solid fa-feather-pointed"></i> سبب النزول والحكمة الروحية
                        </h4>
                        <div class="wisdom-card" style="padding: 15px; font-size: 0.85rem; border-radius: 12px; margin-top: 8px; border-right-style: solid; border-right-width: 5px;">
                            <p style="margin: 0; line-height: 1.6;">${item.context_explanation}</p>
                        </div>
                    </div>
                `;
            }
            
            const eventDescriptionText = isFullContentMode ? item.event_description : `${item.event_description.substring(0, 160)}...`;
            
            node.innerHTML = `
                <div class="timeline-marker"></div>
                <div class="timeline-card">
                    <div class="card-header">
                        <span class="card-era-badge">
                            <i class="fa-solid ${item.era === 'Meccan' ? 'fa-moon' : 'fa-sun'}"></i>
                            ${item.era === 'Meccan' ? 'العهد المكي' : 'العهد المدني'}
                        </span>
                        <span class="card-date-badge">
                            <i class="fa-solid fa-calendar-check"></i>
                            ${yearLabel} (${gregorianLabel})
                        </span>
                    </div>
                    <div class="card-body">
                        <h3>${item.event_title}</h3>
                        <p class="subtitle">${item.event_subtitle}</p>
                        <p class="description">${eventDescriptionText}</p>
                        
                        <!-- Sacred Quranic Preview Container -->
                        <div class="card-quran-preview" style="padding: 20px;">
                            <div class="quran-preview-header">
                                <span class="quran-label">${quranLabelText}</span>
                                <span class="quran-surah-tag">${surahTag} (${item.verses.ayah_range})</span>
                            </div>
                            ${versesContent}
                        </div>
                        
                        ${wisdomHtml}
                    </div>
                    <div class="card-action-bar">
                        <span class="card-location"><i class="fa-solid fa-map-pin"></i> ${item.location}</span>
                        <div style="flex:1"></div>
                        <button class="card-action-btn play-ayah-preview" data-id="${item.id}">
                            <i class="fa-solid fa-headphones"></i> استمع
                        </button>
                        ${isFullContentMode ? '' : `
                        <button class="card-action-btn view-event-details" data-id="${item.id}">
                            <i class="fa-solid fa-chevron-left"></i> اقرأ السياق
                        </button>
                        `}
                    </div>
                </div>
            `;
            
            timelineCardsTrack.appendChild(node);
        });
        
        // Attach Actions Event Listeners
        document.querySelectorAll('.view-event-details').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(e.currentTarget.dataset.id);
                openDetailsModal(id);
            });
        });
        
        document.querySelectorAll('.play-ayah-preview').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const id = parseInt(e.currentTarget.dataset.id);
                playRecitation(id);
            });
        });
        
        document.querySelectorAll('.timeline-card').forEach(card => {
            card.addEventListener('click', (e) => {
                if (isFullContentMode) return; // Prevent modal popup in Full Content Mode
                // If user clicks play, let play handle it
                if (e.target.closest('.play-ayah-preview') || e.target.closest('.card-action-btn')) return;
                const id = parseInt(card.closest('.timeline-node').dataset.id);
                openDetailsModal(id);
            });
        });
    }
    
    // ==========================================================================
    // 3. Quick-Jump Horizontal Navigation Render
    // ==========================================================================
    function renderQuickJumpNav() {
        quickJumpTrack.innerHTML = '';
        
        filteredData.forEach(item => {
            const btn = document.createElement('div');
            btn.classList.add('jump-node');
            btn.dataset.id = item.id;
            
            let yearVal = '';
            let eraLbl = '';
            if (item.era === 'Meccan') {
                yearVal = `${item.year_mission} بعثة`;
                eraLbl = 'مكة';
            } else {
                yearVal = `${item.year_hijri} هـ`;
                eraLbl = 'المدينة';
            }
            
            btn.innerHTML = `
                <span class="jump-year">${yearVal}</span>
                <span class="jump-lbl">${eraLbl}</span>
            `;
            
            btn.addEventListener('click', () => {
                const targetNode = document.getElementById(`timeline-node-${item.id}`);
                if (targetNode) {
                    targetNode.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    
                    // Highlight active button
                    document.querySelectorAll('.jump-node').forEach(n => n.classList.remove('active'));
                    btn.classList.add('active');
                }
            });
            
            quickJumpTrack.appendChild(btn);
        });
    }
    
    // ==========================================================================
    // 4. Dynamic Theme Morphing & Scroll Intersection Observability
    // ==========================================================================
    function setupScrollObserver() {
        const options = {
            root: null,
            rootMargin: '-20% 0px -40% 0px', // Center active window triggering
            threshold: 0.1
        };
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const node = entry.target;
                    const id = parseInt(node.dataset.id);
                    const era = node.dataset.era;
                    
                    // Highlight active card
                    document.querySelectorAll('.timeline-node').forEach(n => n.classList.remove('active'));
                    node.classList.add('active');
                    
                    // Smoothly morph system theme
                    morphTheme(era, id);
                    
                    // Highlight active navigation jump node
                    updateActiveJumpNode(id);
                }
            });
        }, options);
        
        // Register all card nodes to the observer
        document.querySelectorAll('.timeline-node').forEach(node => {
            observer.observe(node);
            node.classList.add('in-view'); // Visual fade-in support
        });
        
        // Add scroll listener for progress line filling
        window.addEventListener('scroll', updateTimelineProgressLine);
    }
    
    // Dynamically morph system colors based on active era
    function morphTheme(era, id) {
        if (era === 'Meccan') {
            if (body.classList.contains('era-medinan')) {
                body.classList.remove('era-medinan');
                body.classList.add('era-meccan');
            }
        } else {
            if (body.classList.contains('era-meccan')) {
                body.classList.remove('era-meccan');
                body.classList.add('era-medinan');
            }
        }
    }
    
    function updateActiveJumpNode(id) {
        document.querySelectorAll('.jump-node').forEach(node => {
            if (parseInt(node.dataset.id) === id) {
                node.classList.add('active');
                
                // Scroll only the quick-jump horizontal track, NOT the main window!
                const trackWidth = quickJumpTrack.clientWidth;
                const nodeWidth = node.clientWidth;
                const nodeLeft = node.offsetLeft;
                
                // Centering calculation inside horizontal scroll container
                const targetScrollLeft = nodeLeft - (trackWidth / 2) + (nodeWidth / 2);
                
                quickJumpTrack.scrollTo({
                    left: targetScrollLeft,
                    behavior: 'smooth'
                });
            } else {
                node.classList.remove('active');
            }
        });
    }
    
    function updateTimelineProgressLine() {
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        if (docHeight <= 0) return;
        
        const scrolled = (window.scrollY / docHeight) * 100;
        timelineProgressBar.style.height = `${scrolled}%`;
    }
    
    // ==========================================================================
    // 5. Search & Filters Core Engines
    // ==========================================================================
    function applySearchAndFilters() {
        filteredData = seerahData.filter(item => {
            // Era filter check
            const matchesEra = currentFilter === 'all' || item.era === currentFilter;
            
            if (!matchesEra) return false;
            
            // Search text check (Fuzzy matching)
            const cleanQuery = searchQuery.trim().toLowerCase();
            if (!cleanQuery) return true;
            
            const titleMatch = item.event_title.toLowerCase().includes(cleanQuery);
            const subtitleMatch = item.event_subtitle.toLowerCase().includes(cleanQuery);
            const descMatch = item.event_description.toLowerCase().includes(cleanQuery);
            const locMatch = item.location.toLowerCase().includes(cleanQuery);
            const surahMatch = item.verses.surah_name.toLowerCase().includes(cleanQuery);
            const contextMatch = item.context_explanation.toLowerCase().includes(cleanQuery);
            
            // Check verses list
            const versesMatch = item.verses.verses_list.some(v => v.text.toLowerCase().includes(cleanQuery));
            
            return titleMatch || subtitleMatch || descMatch || locMatch || surahMatch || contextMatch || versesMatch;
        });
        
        // Apply sorting
        sortTimelineData();
        
        // Update events count dynamic display
        statEvents.textContent = filteredData.length;
        
        // Render Updates
        renderTimeline();
        renderQuickJumpNav();
        
        // Re-setup Observer since elements regenerated
        setTimeout(setupScrollObserver, 100);
    }
    
    function sortTimelineData() {
        filteredData.sort((a, b) => a.id - b.id);
    }
    
    function resetSearchAndFilters() {
        searchInput.value = '';
        searchQuery = '';
        clearSearchBtn.style.display = 'none';
        
        currentFilter = 'all';
        document.querySelectorAll('.filters-wrapper .filter-btn').forEach(btn => btn.classList.remove('active'));
        filterAllBtn.classList.add('active');
        
        
        applySearchAndFilters();
    }
    
    // Search input listener
    searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value;
        if (searchQuery.trim().length > 0) {
            clearSearchBtn.style.display = 'block';
        } else {
            clearSearchBtn.style.display = 'none';
        }
        applySearchAndFilters();
    });
    
    clearSearchBtn.addEventListener('click', () => {
        searchInput.value = '';
        searchQuery = '';
        clearSearchBtn.style.display = 'none';
        applySearchAndFilters();
    });
    
    // Filter click listeners
    filterAllBtn.addEventListener('click', () => {
        currentFilter = 'all';
        setActiveFilterButton(filterAllBtn);
        applySearchAndFilters();
    });
    
    filterMeccanBtn.addEventListener('click', () => {
        currentFilter = 'Meccan';
        setActiveFilterButton(filterMeccanBtn);
        applySearchAndFilters();
    });
    
    filterMedinanBtn.addEventListener('click', () => {
        currentFilter = 'Medinan';
        setActiveFilterButton(filterMedinanBtn);
        applySearchAndFilters();
    });
    
    function setActiveFilterButton(activeBtn) {
        document.querySelectorAll('.filters-wrapper .filter-btn').forEach(btn => btn.classList.remove('active'));
        activeBtn.classList.add('active');
    }
    
    
    // Horizontal scroll jump bar buttons scroll actions
    document.getElementById('jump-scroll-left').addEventListener('click', () => {
        quickJumpTrack.scrollBy({ left: -150, behavior: 'smooth' });
    });
    document.getElementById('jump-scroll-right').addEventListener('click', () => {
        quickJumpTrack.scrollBy({ left: 150, behavior: 'smooth' });
    });
    
    // ==========================================================================
    // 6. Detailed Drawer Overlay Modal Interaction
    // ==========================================================================
    function openDetailsModal(id) {
        const item = seerahData.find(d => d.id === id);
        if (!item) return;
        
        // Era badge setup
        modalEraBadge.textContent = item.era === 'Meccan' ? 'العهد المكي' : 'العهد المدني';
        modalEraBadge.className = 'modal-badge';
        modalEraBadge.classList.add(item.era === 'Meccan' ? 'era-meccan' : 'era-medinan');
        
        modalEventTitle.textContent = item.event_title;
        modalEventSubtitle.textContent = item.event_subtitle;
        modalNarrativeText.textContent = item.event_description;
        modalLocationText.textContent = item.location;
        
        // Year formulation
        let yearText = '';
        if (item.era === 'Meccan') {
            yearText = `السنة ${item.year_mission} للبعثة النبوية`;
        } else {
            yearText = `عام ${item.year_hijri} للهجرة النبوية الشريفة`;
        }
        modalDateText.textContent = `${yearText} (${item.year_gregorian} م)`;
        
        // Quranic Text frame loading
        modalSurahName.textContent = item.verses.surah_name;
        modalAyahRange.textContent = item.verses.ayah_range;
        
        // Calligraphic verses rendering
        modalVersesContent.innerHTML = '';
        item.verses.verses_list.forEach(v => {
            const ayahSpan = document.createElement('span');
            ayahSpan.innerHTML = `${v.text} <span class="ayah-num-badge">${v.number}</span> `;
            modalVersesContent.appendChild(ayahSpan);
        });
        
        // Revelation Wisdom
        modalWisdomText.textContent = item.context_explanation;
        
        // Link modal play button directly to audio trigger
        modalPlayVersesBtn.onclick = () => {
            playRecitation(id);
            closeDetailsModal();
        };
        
        // Open
        detailsModal.classList.add('active');
        modalScrollContainer.scrollTop = 0; // Reset scroll
        
        // Prevent body double scrolling
        body.style.overflow = 'hidden';
    }
    
    function closeDetailsModal() {
        detailsModal.classList.remove('active');
        body.style.overflow = '';
    }
    
    modalCloseBtn.addEventListener('click', closeDetailsModal);
    detailsModal.addEventListener('click', (e) => {
        if (e.target === detailsModal) closeDetailsModal();
    });
    
    // ==========================================================================
    // 7. Dynamic Custom Recitation Audio Streaming Engine
    // ==========================================================================
    async function playRecitation(id) {
        const item = seerahData.find(d => d.id === id);
        if (!item) return;
        
        // If already playing this, toggle play/pause instead
        if (currentPlayingItem && currentPlayingItem.id === id) {
            toggleAudioPlayback();
            return;
        }
        
        currentPlayingItem = item;
        
        // Display Loading on Floating player
        floatingAudioPlayer.classList.add('active');
        playerSurahTitle.textContent = `جاري جلب الآية...`;
        playerAyahRange.textContent = `سورة ${item.verses.surah_name}`;
        
        // Set loading states
        playerPlayBtn.innerHTML = '<i class="fa-solid fa-spinner animate-spin"></i>';
        
        try {
            // Fetch official dynamic MP3 recitation from Alquran.cloud API (Meshary Alafasy default)
            const audioQuery = `${item.verses.surah_number}:${item.verses.ayah_range.split('-')[0]}`;
            const apiEndpoint = `https://api.alquran.cloud/v1/ayah/${audioQuery}/ar.alafasy`;
            
            const res = await fetch(apiEndpoint);
            if (!res.ok) throw new Error('فشل جلب الملف الصوتي للآية من السيرفر');
            
            const apiData = await res.json();
            const mp3Url = apiData.data.audio;
            
            // Bind to global audio element
            globalAudioElement.src = mp3Url;
            globalAudioElement.playbackRate = playbackSpeed;
            globalAudioElement.play();
            
            isPlaying = true;
            
            // Update Floating Player Displays
            playerSurahTitle.textContent = `سورة ${item.verses.surah_name}`;
            playerAyahRange.textContent = `الآية (${item.verses.ayah_range})`;
            playerPlayBtn.innerHTML = '<i class="fa-solid fa-pause"></i>';
            playerDisc.classList.add('playing');
            
        } catch (error) {
            console.error('خطأ في جلب التلاوة الصوتية:', error);
            playerSurahTitle.textContent = `عذراً! فشل جلب التلاوة`;
            playerAyahRange.textContent = `تحقق من اتصال الإنترنت`;
            playerPlayBtn.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i>';
            
            setTimeout(() => {
                if (currentPlayingItem && currentPlayingItem.id === id) {
                    closeAudioPlayer();
                }
            }, 3000);
        }
    }
    
    function toggleAudioPlayback() {
        if (!currentPlayingItem) return;
        
        if (isPlaying) {
            globalAudioElement.pause();
            isPlaying = false;
            playerPlayBtn.innerHTML = '<i class="fa-solid fa-play"></i>';
            playerDisc.classList.remove('playing');
        } else {
            globalAudioElement.play();
            isPlaying = true;
            playerPlayBtn.innerHTML = '<i class="fa-solid fa-pause"></i>';
            playerDisc.classList.add('playing');
        }
    }
    
    function closeAudioPlayer() {
        globalAudioElement.pause();
        globalAudioElement.src = '';
        isPlaying = false;
        currentPlayingItem = null;
        
        floatingAudioPlayer.classList.remove('active');
        playerDisc.classList.remove('playing');
    }
    
    // Play/Pause toggler click listener
    playerPlayBtn.addEventListener('click', toggleAudioPlayback);
    playerCloseBtn.addEventListener('click', closeAudioPlayer);
    
    // Audio Player Time Update Progress Bar
    globalAudioElement.addEventListener('timeupdate', () => {
        if (globalAudioElement.duration) {
            const current = globalAudioElement.currentTime;
            const duration = globalAudioElement.duration;
            
            // Format timers
            playerCurrentTime.textContent = formatTime(current);
            playerDuration.textContent = formatTime(duration);
            
            // Update Progress Percentage fill
            const pct = (current / duration) * 100;
            playerProgressBarFill.style.width = `${pct}%`;
            playerProgressHandle.style.right = `${pct}%`; // RTL compatibility
        }
    });
    
    // Playback Speed toggler
    playerSpeedBtn.addEventListener('click', () => {
        if (playbackSpeed === 1.0) {
            playbackSpeed = 1.25;
        } else if (playbackSpeed === 1.25) {
            playbackSpeed = 1.5;
        } else if (playbackSpeed === 1.5) {
            playbackSpeed = 2.0;
        } else {
            playbackSpeed = 1.0;
        }
        
        globalAudioElement.playbackRate = playbackSpeed;
        playerSpeedBtn.textContent = `${playbackSpeed}x`;
    });
    
    // Mute/Unmute
    playerMuteBtn.addEventListener('click', () => {
        globalAudioElement.muted = !globalAudioElement.muted;
        if (globalAudioElement.muted) {
            playerMuteBtn.innerHTML = '<i class="fa-solid fa-volume-xmark"></i>';
        } else {
            playerMuteBtn.innerHTML = '<i class="fa-solid fa-volume-high"></i>';
        }
    });
    
    // Drag/Click scrub handler on slider progress bar
    playerProgressContainer.addEventListener('click', (e) => {
        if (globalAudioElement.duration) {
            const rect = playerProgressContainer.getBoundingClientRect();
            const clickX = e.clientX - rect.left;
            const width = rect.width;
            
            // RTL mirror calculations (since progression fills from right to left in RTL)
            const percentage = 1 - (clickX / width);
            globalAudioElement.currentTime = percentage * globalAudioElement.duration;
        }
    });
    
    // Next/Prev buttons links
    playerNextBtn.addEventListener('click', () => {
        if (!currentPlayingItem) return;
        const currentIndex = seerahData.findIndex(d => d.id === currentPlayingItem.id);
        if (currentIndex < seerahData.length - 1) {
            playRecitation(seerahData[currentIndex + 1].id);
            // Scroll into active playing card
            document.getElementById(`timeline-node-${seerahData[currentIndex + 1].id}`).scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    });
    
    playerPrevBtn.addEventListener('click', () => {
        if (!currentPlayingItem) return;
        const currentIndex = seerahData.findIndex(d => d.id === currentPlayingItem.id);
        if (currentIndex > 0) {
            playRecitation(seerahData[currentIndex - 1].id);
            // Scroll into active playing card
            document.getElementById(`timeline-node-${seerahData[currentIndex - 1].id}`).scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    });
    
    // When Audio finishes, auto-close or jump to next event
    globalAudioElement.addEventListener('ended', () => {
        // Auto go to next recitation after short delay!
        const currentIndex = seerahData.findIndex(d => d.id === currentPlayingItem.id);
        if (currentIndex < seerahData.length - 1) {
            setTimeout(() => {
                playRecitation(seerahData[currentIndex + 1].id);
                document.getElementById(`timeline-node-${seerahData[currentIndex + 1].id}`).scrollIntoView({ behavior: 'smooth', block: 'center' });
            }, 1000);
        } else {
            closeAudioPlayer();
        }
    });
    
    // Format minutes/seconds utility
    function formatTime(secs) {
        const min = Math.floor(secs / 60);
        const sec = Math.floor(secs % 60);
        return `${min < 10 ? '0' : ''}${min}:${sec < 10 ? '0' : ''}${sec}`;
    }
    
    // ==========================================================================
    // 8. Bootstrapping App
    // ==========================================================================
    generateSparkles();
    loadSeerahData();
});
