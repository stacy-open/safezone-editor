document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const platformChips = document.getElementById('platform-chips');
    const formatSelect = document.getElementById('format-select');
    const imageUpload = document.getElementById('image-upload');
    const imageFrame = document.getElementById('image-frame');
    const mediaContainer = document.getElementById('media-container');
    const safezoneOverlay = document.getElementById('safezone-overlay');
    const resetButton = document.getElementById('reset-button');
    const initialPlaceholder = document.getElementById('initial-placeholder');
    const fileStatusText = document.getElementById('file-status');
    
    // Video Controls
    const videoControls = document.getElementById('video-controls');
    const playPauseButton = document.getElementById('play-pause-button');
    const playIcon = document.getElementById('play-icon');
    const pauseIcon = document.getElementById('pause-icon');
    const muteButton = document.getElementById('mute-button');
    const muteIcon = document.querySelector('#mute-button .mute-icon');
    
    // Internal State
    let currentPlatform = null;
    let currentFormat = null;
    let mediaLoaded = false;
    let userMediaElement = null;

    // ** 1. 2026 SAFE ZONE SPECIFICATIONS (Percentages of Canvas) **
    const OVERLAYS = {
        'meta': { 
            'post-1x1': { 
                ratio: '1/1', w: 1080, h: 1080,
                margins: { top: 4, bottom: 4, left: 4, right: 4 },
                uiType: 'feed',
                note: 'Full 1:1 Feed Canvas Safe (4% corner bleed)'
            },
            'post-4x5': { 
                ratio: '4/5', w: 1080, h: 1350,
                margins: { top: 4, bottom: 4, left: 4, right: 4 },
                uiType: 'feed',
                note: 'Full 4:5 Feed Canvas Safe (4% corner bleed)'
            },
            'reel-9x16': { 
                ratio: '9/16', w: 1080, h: 1920,
                margins: { top: 14, bottom: 35, left: 6, right: 16 },
                uiType: 'reels',
                note: 'Top 14% | Bottom 35% | Right UI Stack'
            },
            'story-9x16': { 
                ratio: '9/16', w: 1080, h: 1920,
                margins: { top: 14, bottom: 18, left: 6, right: 6 },
                uiType: 'stories',
                note: 'Top 14% | Bottom 18% (CTA & Reply Bar)'
            },
        },
        'tiktok': { 
            'feed-9x16': { 
                ratio: '9/16', w: 1080, h: 1920,
                margins: { top: 12.5, bottom: 34.4, left: 11.1, right: 16.7 },
                uiType: 'tiktok',
                note: 'Top 12.5% | Bottom 34.4% | Right Icons 16.7%'
            },
        },
        'youtube': { 
            'feed-1x1': { 
                ratio: '1/1', w: 1080, h: 1080,
                margins: { top: 4, bottom: 4, left: 4, right: 4 },
                uiType: 'feed',
                note: 'Full 1:1 Discovery Feed Safe'
            },
            'in-stream-16x9': { 
                ratio: '16/9', w: 1920, h: 1080,
                margins: { top: 8, bottom: 20, left: 5, right: 5 },
                uiType: 'instream',
                note: 'Bottom 20% (Player Bar, CTA & Skip Ad)'
            },
            'shorts-9x16': { 
                ratio: '9/16', w: 1080, h: 1920,
                margins: { top: 15, bottom: 35, left: 4.5, right: 17.8 },
                uiType: 'shorts',
                note: 'Top 15% | Bottom 35% | Right Icons 17.8%'
            },
        },
    };

    const FORMAT_NAMES = {
        'post-1x1': '1x1 Feed Post',
        'post-4x5': '4x5 Feed Post',
        'reel-9x16': '9x16 Reel',
        'story-9x16': '9x16 Story',
        'feed-9x16': '9x16 In-Feed Ad',
        'feed-1x1': '1x1 Feed Post',
        'in-stream-16x9': '16x9 In-Stream Ad',
        'shorts-9x16': '9x16 Short',
    };

    // ** 2. DYNAMIC SVG SAFE ZONE GENERATOR **
    function generateSafeZoneSVG(spec) {
        const { w, h, margins, uiType, note } = spec;
        const topPx = (margins.top / 100) * h;
        const bottomPx = (margins.bottom / 100) * h;
        const leftPx = (margins.left / 100) * w;
        const rightPx = (margins.right / 100) * w;

        const safeX = leftPx;
        const safeY = topPx;
        const safeW = w - leftPx - rightPx;
        const safeH = h - topPx - bottomPx;

        // Build realistic UI mockup elements based on placement type
        let uiMockup = '';

        if (uiType === 'reels' || uiType === 'tiktok' || uiType === 'shorts') {
            // Top Header Mockup
            uiMockup += `
                <rect x="60" y="70" width="220" height="24" rx="12" fill="rgba(255,255,255,0.35)"/>
                <circle cx="${w - 80}" cy="82" r="22" fill="rgba(255,255,255,0.35)"/>
            `;

            // Right-side Engagement Icon Stack (Profile, Like, Comment, Share)
            const iconX = w - (rightPx / 2);
            const startY = h * 0.46;
            const gap = 125;
            for (let i = 0; i < 4; i++) {
                uiMockup += `<circle cx="${iconX}" cy="${startY + i * gap}" r="34" fill="rgba(255,255,255,0.3)" stroke="rgba(255,255,255,0.5)" stroke-width="2"/>`;
            }

            // Bottom Left Metadata (Avatar, Brand Name, Ad Caption, CTA Button)
            const bottomStart = h - bottomPx + 50;
            uiMockup += `
                <circle cx="95" cy="${bottomStart + 25}" r="32" fill="rgba(255,255,255,0.4)"/>
                <rect x="145" y="${bottomStart + 5}" width="260" height="22" rx="11" fill="rgba(255,255,255,0.45)"/>
                <rect x="145" y="${bottomStart + 38}" width="140" height="16" rx="8" fill="rgba(255,255,255,0.3)"/>
                <rect x="65" y="${bottomStart + 85}" width="${w - rightPx - 90}" height="20" rx="10" fill="rgba(255,255,255,0.3)"/>
                <rect x="65" y="${bottomStart + 120}" width="${(w - rightPx - 90) * 0.75}" height="20" rx="10" fill="rgba(255,255,255,0.25)"/>
                <!-- Simulated Ad CTA Button -->
                <rect x="65" y="${bottomStart + 170}" width="${w - rightPx - 90}" height="76" rx="14" fill="rgba(255, 198, 0, 0.45)" stroke="#FFC600" stroke-width="3"/>
                <text x="${65 + (w - rightPx - 90) / 2}" y="${bottomStart + 217}" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="26" font-weight="700" text-anchor="middle">LEARN MORE (CTA ZONE)</text>
            `;
        } else if (uiType === 'stories') {
            // Story progress bars & profile header
            uiMockup += `
                <rect x="40" y="35" width="${w - 80}" height="8" rx="4" fill="rgba(255,255,255,0.5)"/>
                <circle cx="85" cy="95" r="30" fill="rgba(255,255,255,0.4)"/>
                <rect x="130" y="82" width="240" height="24" rx="12" fill="rgba(255,255,255,0.4)"/>
                <!-- Bottom Swipe/CTA Pill -->
                <rect x="${w / 2 - 180}" y="${h - bottomPx + 60}" width="360" height="72" rx="36" fill="rgba(255, 198, 0, 0.45)" stroke="#FFC600" stroke-width="3"/>
                <text x="${w / 2}" y="${h - bottomPx + 105}" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="24" font-weight="700" text-anchor="middle">SWIPE UP / CTA</text>
            `;
        } else if (uiType === 'instream') {
            // Skip Ad button & Bottom Player Bar
            uiMockup += `
                <rect x="${w - 280}" y="${h - bottomPx - 90}" width="240" height="64" rx="8" fill="rgba(0,0,0,0.75)" stroke="rgba(255,255,255,0.6)" stroke-width="2"/>
                <text x="${w - 160}" y="${h - bottomPx - 50}" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="24" font-weight="600" text-anchor="middle">Skip Ad &gt;|</text>
                <rect x="40" y="${h - bottomPx + 35}" width="340" height="68" rx="10" fill="rgba(255, 198, 0, 0.45)" stroke="#FFC600" stroke-width="3"/>
                <text x="210" y="${h - bottomPx + 77}" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="22" font-weight="700" text-anchor="middle">AD BANNER / CTA</text>
            `;
        }

        const svg = `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
            <defs>
                <!-- Diagonal Hazard Hatch Pattern for Danger Zones -->
                <pattern id="dangerHatch" width="24" height="24" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
                    <line x1="0" y1="0" x2="0" y2="24" stroke="rgba(232, 88, 88, 0.35)" stroke-width="8" />
                </pattern>
                <!-- Mask to cut out the clear safe zone -->
                <mask id="safeMask">
                    <rect x="0" y="0" width="${w}" height="${h}" fill="white"/>
                    <rect x="${safeX}" y="${safeY}" width="${safeW}" height="${safeH}" rx="16" fill="black"/>
                </mask>
            </defs>

            <!-- Shaded Red Danger Zone Outside Safe Area -->
            <g mask="url(#safeMask)">
                <rect x="0" y="0" width="${w}" height="${h}" fill="rgba(232, 88, 88, 0.32)"/>
                <rect x="0" y="0" width="${w}" height="${h}" fill="url(#dangerHatch)"/>
            </g>

            <!-- Simulated Platform UI Elements -->
            ${uiMockup}

            <!-- Crisp Dashed Safe Zone Boundary -->
            <rect x="${safeX}" y="${safeY}" width="${safeW}" height="${safeH}" rx="16"
                  fill="none" stroke="#00E676" stroke-width="5" stroke-dasharray="18 12"/>

            <!-- Safe Zone Label Badge -->
            <rect x="${safeX + 20}" y="${safeY + 20}" width="240" height="44" rx="8" fill="rgba(0, 230, 118, 0.9)"/>
            <text x="${safeX + 140}" y="${safeY + 49}" fill="#111111" font-family="Poppins, sans-serif" font-size="22" font-weight="800" text-anchor="middle">SAFE ZONE</text>

            <!-- Spec Readout Pill at Top -->
            <rect x="${w / 2 - 280}" y="18" width="560" height="36" rx="18" fill="rgba(17, 17, 17, 0.85)"/>
            <text x="${w / 2}" y="42" fill="#FFC600" font-family="Poppins, sans-serif" font-size="19" font-weight="600" text-anchor="middle">${note}</text>
        </svg>`;

        return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    }

    // --- Core Functions ---

    function updateFileStatus(fileName = null) {
        if (fileName && fileName !== 'Please select your file.') {
            fileStatusText.textContent = fileName;
            fileStatusText.style.color = 'var(--brand-primary)';
        } else {
            fileStatusText.textContent = 'Please select your file.';
            fileStatusText.style.color = 'var(--color-text-muted)';
        }
    }
    
    function insertMediaElement(mediaUrl, isVideo) {
        mediaContainer.innerHTML = '';
        
        const tagName = isVideo ? 'video' : 'img';
        const newElement = document.createElement(tagName);
        newElement.src = mediaUrl;
        newElement.className = 'user-media'; 
        newElement.style.display = 'none';
        
        if (isVideo) {
            newElement.setAttribute('autoplay', 'true');
            newElement.setAttribute('loop', 'true');
            newElement.setAttribute('muted', 'true');
            newElement.setAttribute('playsinline', 'true'); 
        }

        mediaContainer.appendChild(newElement);
        userMediaElement = newElement;
    }

    function resetEditor() {
        currentPlatform = null;
        currentFormat = null;
        mediaLoaded = false;
        
        if (userMediaElement) {
            userMediaElement.remove();
            userMediaElement = null;
        }
        safezoneOverlay.style.display = 'none';
        videoControls.style.display = 'none';
        
        document.querySelectorAll('.platform-chip').forEach(chip => chip.classList.remove('selected'));
        formatSelect.innerHTML = '<option value="none">Choose a format...</option>';
        formatSelect.disabled = true;
        
        imageUpload.value = ''; 
        updateFileStatus(); 
        
        togglePlayPauseIcon(true);
        toggleMuteIcon(true);
        
        imageFrame.style.aspectRatio = '1/1';
        initialPlaceholder.style.display = 'block';
    }
    
    // --- Video Control Logic ---

    function togglePlayPauseIcon(setToPlayIcon) {
        if (setToPlayIcon) {
            playPauseButton.dataset.state = 'play';
            playIcon.style.display = 'inline';
            pauseIcon.style.display = 'none';
        } else {
            playPauseButton.dataset.state = 'pause';
            playIcon.style.display = 'none';
            pauseIcon.style.display = 'inline';
        }
    }
    
    function toggleMuteIcon(isMuted) {
        if (isMuted) {
            muteIcon.classList.add('inactive');
        } else {
            muteIcon.classList.remove('inactive');
        }
    }

    function updatePreview() {
        if (!mediaLoaded || !userMediaElement) {
            safezoneOverlay.style.display = 'none';
            initialPlaceholder.style.display = 'block';
            videoControls.style.display = 'none';
            return;
        }
        
        const isVideo = userMediaElement.tagName === 'VIDEO';
        videoControls.style.display = isVideo ? 'flex' : 'none';
        
        if (isVideo) {
            userMediaElement.play().catch(e => console.log("Video playback blocked:", e));
            togglePlayPauseIcon(false);
        }

        if (currentPlatform && currentFormat && currentFormat !== 'none') {
            const overlaySpec = OVERLAYS[currentPlatform][currentFormat];
            
            imageFrame.style.aspectRatio = overlaySpec.ratio;
            safezoneOverlay.src = generateSafeZoneSVG(overlaySpec);
            
            safezoneOverlay.style.display = 'block';
            userMediaElement.style.display = 'block';
            initialPlaceholder.style.display = 'none'; 
        } else {
            safezoneOverlay.style.display = 'none';
            userMediaElement.style.display = 'block'; 
            initialPlaceholder.style.display = 'none'; 
        }
    }

    // --- Event Listeners ---

    platformChips.addEventListener('click', (e) => {
        const target = e.target.closest('.platform-chip');
        if (!target) return;
        
        e.preventDefault(); 
        
        const platformKey = target.dataset.platform;
        
        document.querySelectorAll('.platform-chip').forEach(chip => chip.classList.remove('selected'));
        target.classList.add('selected');

        currentPlatform = platformKey;
        
        formatSelect.innerHTML = '<option value="none">Choose a format...</option>';
        formatSelect.value = 'none'; 
        currentFormat = 'none';

        if (platformKey && OVERLAYS[platformKey]) {
            formatSelect.disabled = false;
            for (const formatKey in OVERLAYS[platformKey]) {
                const option = document.createElement('option');
                option.value = formatKey;
                option.textContent = FORMAT_NAMES[formatKey] || formatKey;
                formatSelect.appendChild(option);
            }
        } else {
            formatSelect.disabled = true;
        }
        
        updatePreview();
    });
    
    formatSelect.addEventListener('change', (e) => {
        currentFormat = e.target.value;
        updatePreview();
    });

    imageUpload.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            const isVideo = file.type.startsWith('video/');
            
            reader.onload = (event) => {
                insertMediaElement(event.target.result, isVideo);
                mediaLoaded = true;
                updateFileStatus(file.name);
                updatePreview();
            };
            reader.readAsDataURL(file);
        } else {
            resetEditor();
        }
    });
    
    playPauseButton.addEventListener('click', () => {
        if (!userMediaElement || userMediaElement.tagName !== 'VIDEO') return;

        if (userMediaElement.paused) {
            userMediaElement.play();
            togglePlayPauseIcon(false);
        } else {
            userMediaElement.pause();
            togglePlayPauseIcon(true);
        }
    });

    muteButton.addEventListener('click', () => {
        if (!userMediaElement || userMediaElement.tagName !== 'VIDEO') return;

        const isMuted = userMediaElement.muted;
        userMediaElement.muted = !isMuted;
        toggleMuteIcon(!isMuted);
    });

    resetButton.addEventListener('click', resetEditor);

    // Initialize state on page load
    resetEditor();
});
