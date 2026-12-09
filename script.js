document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const platformChips = document.getElementById('platform-chips');
    const formatSelect = document.getElementById('format-select');
    const specBadge = document.getElementById('spec-badge');
    const uploadStepLabel = document.getElementById('upload-step-label');
    const imageUpload = document.getElementById('image-upload');
    const uploadEmptyState = document.getElementById('upload-empty-state');
    const uploadLoadedState = document.getElementById('upload-loaded-state');
    const loadedFileName = document.getElementById('loaded-file-name');
    const clearAssetBtn = document.getElementById('clear-asset-btn');
    const carouselAddRow = document.getElementById('carousel-add-row');
    const carouselCountText = document.getElementById('carousel-count-text');

    const imageFrame = document.getElementById('image-frame');
    const mediaContainer = document.getElementById('media-container');
    const safezoneOverlay = document.getElementById('safezone-overlay');
    const resetButton = document.getElementById('reset-button');
    const initialPlaceholder = document.getElementById('initial-placeholder');
    const cursorGlow = document.getElementById('cursor-glow');

    // Carousel Stage Controls
    const carouselPrevBtn = document.getElementById('carousel-prev');
    const carouselNextBtn = document.getElementById('carousel-next');
    const carouselDots = document.getElementById('carousel-dots');
    const carouselCounterPill = document.getElementById('carousel-counter-pill');

    // Hover Micro-Tools
    const canvasHoverTools = document.getElementById('canvas-hover-tools');
    const toggleUiModeBtn = document.getElementById('toggle-ui-mode');
    const downloadGuideBtn = document.getElementById('download-guide-btn');

    // Floating Glass QA Dock
    const qaDock = document.getElementById('qa-dock');
    const videoControls = document.getElementById('video-controls');
    const playPauseButton = document.getElementById('play-pause-button');
    const playIcon = document.getElementById('play-icon');
    const pauseIcon = document.getElementById('pause-icon');
    const videoScrubber = document.getElementById('video-scrubber');
    const videoTime = document.getElementById('video-time');
    const muteButton = document.getElementById('mute-button');
    const muteIcon = document.querySelector('#mute-button .mute-icon');
    const snapshotButton = document.getElementById('snapshot-button');

    // Internal State
    let currentPlatform = null;
    let currentFormat = null;
    let cleanLinesOnly = false;

    // Multi-Asset / Carousel State: array of { url, isVideo, name, width, height, duration }
    let mediaItems = [];
    let activeSlideIndex = 0;
    let userMediaElement = null;

    // ---------------------------------------------------------
    // 1. INTERACTIVE CURSOR AMBIENT MESH TRACKING
    // ---------------------------------------------------------
    let targetX = window.innerWidth * 0.5;
    let targetY = window.innerHeight * 0.4;
    let currentX = targetX;
    let currentY = targetY;

    window.addEventListener('pointermove', (e) => {
        targetX = e.clientX;
        targetY = e.clientY;
    });

    function animateCursorGlow() {
        currentX += (targetX - currentX) * 0.06;
        currentY += (targetY - currentY) * 0.06;
        if (cursorGlow) {
            cursorGlow.style.transform = `translate3d(${currentX - 320}px, ${currentY - 320}px, 0)`;
        }
        requestAnimationFrame(animateCursorGlow);
    }
    animateCursorGlow();

    // ---------------------------------------------------------
    // 2. OFFICIAL META / TIKTOK / YOUTUBE SAFE ZONE SPECS
    // ---------------------------------------------------------
    const OVERLAYS = {
        meta: {
            'reel-9x16': {
                name: '9:16 Reels ad (1080×1920)',
                ratio: '9/16', w: 1080, h: 1920,
                top: 269, bottom: 384, extendedBottom: 672, left: 65, right: 65,
                rightStackWidth: 130, rightStackTop: 980,
                ui: 'meta-reels',
                isCarousel: false,
                summary: 'Official Meta Reels Ad spec: Top 14% (269px), Bottom 20% (384px core UI & CTA), Sides 6% (65px). Subtle amber line marks 35% extended text.'
            },
            'story-9x16': {
                name: '9:16 Stories ad (1080×1920)',
                ratio: '9/16', w: 1080, h: 1920,
                top: 269, bottom: 384, left: 65, right: 65,
                ui: 'meta-stories',
                isCarousel: false,
                summary: 'Official Meta Stories Ad spec: Top 14% (269px header), Bottom 20% (384px CTA sticker & reply bar), Sides 6% (65px).'
            },
            'carousel-9x16': {
                name: '9:16 Stories & Reels carousel — multi-card (1080×1920)',
                ratio: '9/16', w: 1080, h: 1920,
                top: 269, bottom: 384, extendedBottom: 672, left: 65, right: 65,
                ui: 'meta-carousel-9x16',
                isCarousel: true,
                summary: 'Meta 9:16 Vertical Carousel (2–10 cards): Top 14% (269px multi-card segments & header), Bottom 20% (384px card CTA & caption), Sides 6% (65px). Amber line marks 35% Reels copy.'
            },
            'post-4x5': {
                name: '4:5 Portrait feed ad (1080×1350)',
                ratio: '4/5', w: 1080, h: 1350,
                top: 54, bottom: 54, left: 44, right: 44,
                ui: 'meta-feed',
                isCarousel: false,
                summary: 'Meta 4:5 Feed: Caption & CTA sit outside the media. 4% outer margin keeps text clear of card edges & corner audio badge.'
            },
            'post-1x1': {
                name: '1:1 Square feed ad (1080×1080)',
                ratio: '1/1', w: 1080, h: 1080,
                top: 44, bottom: 44, left: 44, right: 44,
                ui: 'meta-feed',
                isCarousel: false,
                summary: 'Meta 1:1 Feed: Caption & CTA sit below the media. 44px (4%) outer margin keeps copy off rounded card edges.'
            },
            'carousel-1x1': {
                name: '1:1 Carousel ad — multi-card (1080×1080)',
                ratio: '1/1', w: 1080, h: 1080,
                top: 44, bottom: 44, left: 44, right: 44,
                ui: 'meta-carousel',
                isCarousel: true,
                summary: 'Meta 1:1 Carousel: Upload 2–10 cards and scroll through them! Headline & CTA sit below each card in feed.'
            },
            'carousel-4x5': {
                name: '4:5 Carousel ad — multi-card (1080×1350)',
                ratio: '4/5', w: 1080, h: 1350,
                top: 54, bottom: 54, left: 44, right: 44,
                ui: 'meta-carousel',
                isCarousel: true,
                summary: 'Meta 4:5 Carousel: Upload 2–10 portrait cards and use the arrows or dots to preview your full sequence.'
            }
        },
        tiktok: {
            'feed-9x16': {
                name: '9:16 In-feed ad (1080×1920)',
                ratio: '9/16', w: 1080, h: 1920,
                top: 240, bottom: 480, left: 90, right: 90,
                rightStackWidth: 150, rightStackTop: 860,
                ui: 'tiktok-feed',
                isCarousel: false,
                summary: 'TikTok In-Feed Ad (1080×1920): Top 240px tabs, bottom 480px caption & CTA card (above bottom tab bar), 90px sides + right icon stack.'
            }
        },
        youtube: {
            'shorts-9x16': {
                name: '9:16 Shorts ad (1080×1920)',
                ratio: '9/16', w: 1080, h: 1920,
                top: 288, bottom: 520, left: 48, right: 180,
                ui: 'yt-shorts',
                isCarousel: false,
                summary: 'YouTube Shorts Ad (1080×1920): Top 288px header, bottom 520px channel & Sponsored CTA pill, left 48px, right 180px icon rail.'
            },
            'in-stream-16x9': {
                name: '16:9 In-stream ad (1920×1080)',
                ratio: '16/9', w: 1920, h: 1080,
                top: 108, bottom: 238, left: 96, right: 96,
                ui: 'yt-instream',
                isCarousel: false,
                summary: 'YouTube 16:9 In-Stream: Top 108px header, bottom 238px (Skip button, advertiser card & scrubber), 96px side margins.'
            },
            'feed-1x1': {
                name: '1:1 Square feed ad (1080×1080)',
                ratio: '1/1', w: 1080, h: 1080,
                top: 44, bottom: 44, left: 44, right: 44,
                ui: 'yt-square',
                isCarousel: false,
                summary: 'YouTube 1:1 Feed: Headline & CTA render below the card. Keep text inside the 44px (4%) edge margin.'
            }
        },
        universal: {
            'master-9x16': {
                name: '9:16 All-platform master (1080×1920)',
                ratio: '9/16', w: 1080, h: 1920,
                top: 288, bottom: 520, left: 90, right: 90,
                rightStackWidth: 150, rightStackTop: 860,
                ui: 'universal-9x16',
                isCarousel: false,
                summary: 'Universal 9:16 Master: Clears Meta Reels, Stories, TikTok & YouTube Shorts in a single export (top 288px, bottom 520px, sides 90px + right rail).'
            },
            'master-1x1': {
                name: '1:1 Universal square feed (1080×1080)',
                ratio: '1/1', w: 1080, h: 1080,
                top: 54, bottom: 54, left: 54, right: 54,
                ui: 'universal-feed',
                isCarousel: false,
                summary: 'Universal 1:1 Square: Clean 5% (54px) all-around title/logo safe margin across Meta, YouTube & LinkedIn feed cards.'
            }
        }
    };

    // ---------------------------------------------------------
    // 3. NATIVE PLATFORM UI & SAFE ZONE SVG GENERATOR
    // ---------------------------------------------------------
    function renderStatusBar(w) {
        return `
            <text x="115" y="76" fill="#FFFFFF" font-family="Poppins, -apple-system, sans-serif" font-size="34" font-weight="600">9:41</text>
            <rect x="${w - 235}" y="62" width="8" height="14" rx="2" fill="#FFFFFF"/>
            <rect x="${w - 222}" y="57" width="8" height="19" rx="2" fill="#FFFFFF"/>
            <rect x="${w - 209}" y="51" width="8" height="25" rx="2" fill="#FFFFFF"/>
            <rect x="${w - 196}" y="45" width="8" height="31" rx="2" fill="rgba(255,255,255,0.45)"/>
            <path d="M${w - 168} 56 C${w - 156} 46, ${w - 140} 46, ${w - 128} 56 M${w - 161} 64 C${w - 153} 58, ${w - 143} 58, ${w - 135} 64" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" fill="none"/>
            <circle cx="${w - 148}" cy="72" r="3.5" fill="#FFFFFF"/>
            <rect x="${w - 110}" y="50" width="48" height="24" rx="6" stroke="rgba(255,255,255,0.6)" stroke-width="3" fill="none"/>
            <rect x="${w - 105}" y="55" width="34" height="14" rx="3" fill="#FFFFFF"/>
            <rect x="${w - 59}" y="57" width="4" height="10" rx="2" fill="rgba(255,255,255,0.6)"/>
        `;
    }

    function renderSideCropBars(w, h, left, right, showLabels = true) {
        const showLeftText = showLabels && left >= 44;
        const showRightText = showLabels && right >= 44;
        const fontSize = left >= 60 ? 20 : 16;
        return `
            <rect x="0" y="0" width="${left}" height="${h}" fill="rgba(229, 37, 42, 0.68)"/>
            <rect x="${w - right}" y="0" width="${right}" height="${h}" fill="rgba(229, 37, 42, 0.68)"/>
            ${showLeftText ? `<text x="${left / 2 + 7}" y="${h / 2}" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="${fontSize}" font-weight="600" letter-spacing="1.5" text-anchor="middle" transform="rotate(-90 ${left / 2 + 7} ${h / 2})">6% EDGE CROP MARGIN</text>` : ''}
            ${showRightText ? `<text x="${w - right / 2 - 7}" y="${h / 2}" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="${fontSize}" font-weight="600" letter-spacing="1.5" text-anchor="middle" transform="rotate(90 ${w - right / 2 - 7} ${h / 2})">6% EDGE CROP MARGIN</text>` : ''}
        `;
    }

    function generateSafeZoneSVG(spec, linesOnlyMode = false) {
        const { w, h, top, bottom, left, right, ui } = spec;
        const zonePink = linesOnlyMode ? 'rgba(244, 114, 133, 0.16)' : 'rgba(244, 114, 133, 0.44)';
        const zoneStroke = linesOnlyMode ? 'rgba(255, 214, 10, 0.92)' : 'rgba(255, 255, 255, 0.55)';

        let zonesHTML = '';
        let nativeUI = '';

        if (ui === 'meta-reels') {
            const stackW = spec.rightStackWidth;
            const stackTop = spec.rightStackTop;
            const extBottom = spec.extendedBottom;
            const iconX = w - right - (stackW / 2) + 6;

            zonesHTML = `
                <rect x="${left}" y="0" width="${w - left - right}" height="${top}" fill="${zonePink}"/>
                <rect x="${left}" y="${h - bottom}" width="${w - left - right}" height="${bottom}" fill="${zonePink}"/>
                <rect x="${w - right - stackW}" y="${stackTop}" width="${stackW}" height="${h - bottom - stackTop}" rx="20" fill="${zonePink}"/>
                ${linesOnlyMode
                    ? `<rect x="0" y="0" width="${left}" height="${h}" fill="${zonePink}"/><rect x="${w - right}" y="0" width="${right}" height="${h}" fill="${zonePink}"/>`
                    : renderSideCropBars(w, h, left, right)}
                <path d="M${left} ${top} H${w - right} V${stackTop} H${w - right - stackW} V${h - bottom} H${left} Z" fill="none" stroke="${zoneStroke}" stroke-width="3.5" stroke-dasharray="12 8"/>
                <line x1="${left + 16}" y1="${h - extBottom}" x2="${w - right - stackW - 16}" y2="${h - extBottom}" stroke="rgba(255, 214, 10, 0.5)" stroke-width="2.5" stroke-dasharray="8 8"/>
                <text x="${left + 24}" y="${h - extBottom - 12}" fill="rgba(255, 214, 10, 0.85)" font-family="Poppins, sans-serif" font-size="18" font-weight="500">35% extended copy guide</text>
            `;

            if (!linesOnlyMode) {
                nativeUI = `
                    ${renderStatusBar(w)}
                    <text x="${left + 32}" y="178" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="40" font-weight="700">Reels</text>
                    <rect x="${w - right - 90}" y="142" width="56" height="42" rx="10" stroke="#FFFFFF" stroke-width="4" fill="none"/>
                    <circle cx="${w - right - 62}" cy="163" r="10" stroke="#FFFFFF" stroke-width="3.5" fill="none"/>

                    <path d="M${iconX} 1045 C${iconX - 15} 1028, ${iconX - 40} 1038, ${iconX - 36} 1060 C${iconX - 32} 1080, ${iconX} 1098, ${iconX} 1098 C${iconX} 1098, ${iconX + 32} 1080, ${iconX + 36} 1060 C${iconX + 40} 1038, ${iconX + 15} 1028, ${iconX} 1045 Z" stroke="#FFFFFF" stroke-width="4.5" fill="none"/>
                    <text x="${iconX}" y="1132" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="21" font-weight="600" text-anchor="middle">24.8K</text>

                    <circle cx="${iconX}" cy="1205" r="29" stroke="#FFFFFF" stroke-width="4.5" fill="none"/>
                    <text x="${iconX}" y="1268" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="21" font-weight="600" text-anchor="middle">342</text>

                    <path d="M${iconX - 26} 1326 L${iconX + 28} 1326 L${iconX + 2} 1374 L${iconX - 6} 1346 Z" stroke="#FFFFFF" stroke-width="4.5" stroke-linejoin="round" fill="none"/>
                    <text x="${iconX}" y="1410" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="21" font-weight="600" text-anchor="middle">1.2K</text>

                    <circle cx="${iconX}" cy="1475" r="4.5" fill="#FFFFFF"/>
                    <circle cx="${iconX}" cy="1493" r="4.5" fill="#FFFFFF"/>
                    <circle cx="${iconX}" cy="1511" r="4.5" fill="#FFFFFF"/>

                    <circle cx="${left + 58}" cy="${h - bottom + 70}" r="32" fill="#FFD60A" stroke="#FFFFFF" stroke-width="3"/>
                    <text x="${left + 106}" y="${h - bottom + 65}" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="26" font-weight="600">openpartners</text>
                    <rect x="${left + 312}" y="${h - bottom + 40}" width="114" height="36" rx="8" stroke="#FFFFFF" stroke-width="2.5" fill="none"/>
                    <text x="${left + 369}" y="${h - bottom + 64}" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="20" font-weight="600" text-anchor="middle">Follow</text>
                    <text x="${left + 106}" y="${h - bottom + 94}" fill="rgba(255,255,255,0.82)" font-family="Poppins, sans-serif" font-size="20">Sponsored</text>

                    <rect x="${left + 26}" y="${h - bottom + 132}" width="${w - left - right - stackW - 24}" height="86" rx="16" fill="rgba(255, 255, 255, 0.24)" stroke="rgba(255,255,255,0.45)" stroke-width="2"/>
                    <text x="${left + 54}" y="${h - bottom + 185}" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="26" font-weight="600">Learn more</text>
                    <text x="${w - right - stackW - 38}" y="${h - bottom + 186}" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="28" font-weight="600">&gt;</text>

                    <text x="${left + 26}" y="${h - bottom + 272}" fill="rgba(255,255,255,0.92)" font-family="Poppins, sans-serif" font-size="24">Ad primary caption preview... more</text>
                    <text x="${left + 26}" y="${h - bottom + 324}" fill="rgba(255,255,255,0.82)" font-family="Poppins, sans-serif" font-size="22">♫ openpartners • Original audio</text>

                    <rect x="${iconX - 26}" y="${h - bottom + 278}" width="52" height="52" rx="12" fill="#222" stroke="#FFFFFF" stroke-width="3"/>
                `;
            }
        } else if (ui === 'meta-stories') {
            zonesHTML = `
                <rect x="${left}" y="0" width="${w - left - right}" height="${top}" fill="${zonePink}"/>
                <rect x="${left}" y="${h - bottom}" width="${w - left - right}" height="${bottom}" fill="${zonePink}"/>
                ${linesOnlyMode
                    ? `<rect x="0" y="0" width="${left}" height="${h}" fill="${zonePink}"/><rect x="${w - right}" y="0" width="${right}" height="${h}" fill="${zonePink}"/>`
                    : renderSideCropBars(w, h, left, right)}
                <rect x="${left}" y="${top}" width="${w - left - right}" height="${h - top - bottom}" fill="none" stroke="${zoneStroke}" stroke-width="3.5" stroke-dasharray="12 8"/>
            `;

            if (!linesOnlyMode) {
                nativeUI = `
                    ${renderStatusBar(w)}
                    <rect x="${left + 24}" y="112" width="${(w - left - right - 64) / 2}" height="7" rx="3.5" fill="#FFFFFF"/>
                    <rect x="${w / 2 + 8}" y="112" width="${(w - left - right - 64) / 2}" height="7" rx="3.5" fill="rgba(255,255,255,0.38)"/>

                    <circle cx="${left + 64}" cy="178" r="36" fill="#FFD60A" stroke="#FFFFFF" stroke-width="3"/>
                    <text x="${left + 118}" y="172" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="27" font-weight="600">openpartners</text>
                    <text x="${left + 118}" y="204" fill="rgba(255,255,255,0.82)" font-family="Poppins, sans-serif" font-size="22">Sponsored</text>

                    <circle cx="${w - right - 125}" cy="178" r="4" fill="#FFFFFF"/>
                    <circle cx="${w - right - 110}" cy="178" r="4" fill="#FFFFFF"/>
                    <circle cx="${w - right - 95}" cy="178" r="4" fill="#FFFFFF"/>
                    <text x="${w - right - 46}" y="191" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="40" font-weight="400" text-anchor="middle">✕</text>

                    <rect x="${w / 2 - 210}" y="${h - bottom + 64}" width="420" height="86" rx="43" fill="#FFFFFF"/>
                    <text x="${w / 2}" y="${h - bottom + 118}" fill="#111111" font-family="Poppins, sans-serif" font-size="29" font-weight="600" text-anchor="middle">🔗 Learn more</text>

                    <rect x="${left + 28}" y="${h - 130}" width="${w - left - right - 190}" height="74" rx="37" stroke="rgba(255,255,255,0.65)" stroke-width="3" fill="none"/>
                    <text x="${left + 64}" y="${h - 84}" fill="rgba(255,255,255,0.85)" font-family="Poppins, sans-serif" font-size="24">Send message...</text>
                    <circle cx="${w - right - 118}" cy="${h - 93}" r="23" stroke="#FFFFFF" stroke-width="4" fill="none"/>
                    <path d="M${w - right - 66} ${h - 110} L${w - right - 26} ${h - 110} L${w - right - 46} ${h - 74} Z" stroke="#FFFFFF" stroke-width="4" fill="none"/>
                `;
            }
        } else if (ui === 'meta-carousel-9x16') {
            // NEW: 9:16 STORIES & REELS MULTI-CARD CAROUSEL OVERLAY
            const extBottom = spec.extendedBottom;
            const totalSegments = Math.max(mediaItems.length, 3);
            const segGap = 10;
            const totalTrackW = w - left - right - 48;
            const segW = (totalTrackW - segGap * (totalSegments - 1)) / totalSegments;

            let segmentsSVG = '';
            for (let i = 0; i < totalSegments; i++) {
                const segX = left + 24 + i * (segW + segGap);
                const fill = i <= activeSlideIndex ? '#FFFFFF' : 'rgba(255,255,255,0.34)';
                segmentsSVG += `<rect x="${segX}" y="112" width="${segW}" height="7" rx="3.5" fill="${fill}"/>`;
            }

            let dotsSVG = '';
            for (let i = 0; i < totalSegments; i++) {
                const dotX = (w / 2) - ((totalSegments - 1) * 13) + (i * 26);
                const dotFill = i === activeSlideIndex ? '#FFFFFF' : 'rgba(255,255,255,0.38)';
                dotsSVG += `<circle cx="${dotX}" cy="${h - bottom + 40}" r="${i === activeSlideIndex ? 6.5 : 5}" fill="${dotFill}"/>`;
            }

            zonesHTML = `
                <rect x="${left}" y="0" width="${w - left - right}" height="${top}" fill="${zonePink}"/>
                <rect x="${left}" y="${h - bottom}" width="${w - left - right}" height="${bottom}" fill="${zonePink}"/>
                ${linesOnlyMode
                    ? `<rect x="0" y="0" width="${left}" height="${h}" fill="${zonePink}"/><rect x="${w - right}" y="0" width="${right}" height="${h}" fill="${zonePink}"/>`
                    : renderSideCropBars(w, h, left, right)}
                <rect x="${left}" y="${top}" width="${w - left - right}" height="${h - top - bottom}" fill="none" stroke="${zoneStroke}" stroke-width="3.5" stroke-dasharray="12 8"/>
                <!-- Subtle 35% Reels Extended Copy Guide -->
                <line x1="${left + 16}" y1="${h - extBottom}" x2="${w - right - 16}" y2="${h - extBottom}" stroke="rgba(255, 214, 10, 0.5)" stroke-width="2.5" stroke-dasharray="8 8"/>
                <text x="${left + 24}" y="${h - extBottom - 12}" fill="rgba(255, 214, 10, 0.85)" font-family="Poppins, sans-serif" font-size="18" font-weight="500">35% Reels carousel copy guide</text>
            `;

            if (!linesOnlyMode) {
                const cardLabel = mediaItems.length > 0 ? `${activeSlideIndex + 1}/${mediaItems.length}` : '1/3';
                nativeUI = `
                    ${renderStatusBar(w)}
                    <!-- Dynamic Multi-Card Story/Reels Progress Segments -->
                    ${segmentsSVG}

                    <!-- Profile Header + Card Index Badge -->
                    <circle cx="${left + 64}" cy="178" r="36" fill="#FFD60A" stroke="#FFFFFF" stroke-width="3"/>
                    <text x="${left + 118}" y="172" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="27" font-weight="600">openpartners</text>
                    <text x="${left + 118}" y="204" fill="rgba(255,255,255,0.82)" font-family="Poppins, sans-serif" font-size="22">Sponsored • Carousel ${cardLabel}</text>

                    <!-- Top-Right Menu & Close -->
                    <circle cx="${w - right - 125}" cy="178" r="4" fill="#FFFFFF"/>
                    <circle cx="${w - right - 110}" cy="178" r="4" fill="#FFFFFF"/>
                    <circle cx="${w - right - 95}" cy="178" r="4" fill="#FFFFFF"/>
                    <text x="${w - right - 46}" y="191" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="40" font-weight="400" text-anchor="middle">✕</text>

                    <!-- Subtle Next-Card Edge Peek Indicator -->
                    <rect x="${w - right - 14}" y="${h / 2 - 110}" width="14" height="220" rx="7" fill="rgba(255, 255, 255, 0.34)"/>

                    <!-- Carousel Pagination Dots & Per-Card CTA Sticker -->
                    ${dotsSVG}
                    <rect x="${left + 44}" y="${h - bottom + 78}" width="${w - left - right - 88}" height="96" rx="20" fill="rgba(255, 255, 255, 0.94)"/>
                    <text x="${left + 78}" y="${h - bottom + 122}" fill="#111111" font-family="Poppins, sans-serif" font-size="24" font-weight="700">Card ${activeSlideIndex + 1} headline preview</text>
                    <text x="${left + 78}" y="${h - bottom + 154}" fill="#555555" font-family="Poppins, sans-serif" font-size="20" font-weight="500">open.partners • Learn more</text>
                    <text x="${w - right - 84}" y="${h - bottom + 138}" fill="#111111" font-family="Poppins, sans-serif" font-size="32" font-weight="700">&gt;</text>

                    <!-- Bottom Expand / Reply Prompt -->
                    <text x="${w / 2}" y="${h - 64}" fill="rgba(255,255,255,0.85)" font-family="Poppins, sans-serif" font-size="22" font-weight="500" text-anchor="middle">Swipe across cards • Tap to open link</text>
                `;
            }
        } else if (ui === 'tiktok-feed') {
            const stackW = spec.rightStackWidth;
            const stackTop = spec.rightStackTop;
            const iconX = w - right - (stackW / 2) + 12;

            zonesHTML = `
                <rect x="${left}" y="0" width="${w - left - right}" height="${top}" fill="${zonePink}"/>
                <rect x="${left}" y="${h - bottom}" width="${w - left - right}" height="${bottom}" fill="${zonePink}"/>
                <rect x="${w - right - stackW}" y="${stackTop}" width="${stackW}" height="${h - bottom - stackTop}" rx="20" fill="${zonePink}"/>
                ${linesOnlyMode
                    ? `<rect x="0" y="0" width="${left}" height="${h}" fill="${zonePink}"/><rect x="${w - right}" y="0" width="${right}" height="${h}" fill="${zonePink}"/>`
                    : renderSideCropBars(w, h, left, right)}
                <path d="M${left} ${top} H${w - right} V${stackTop} H${w - right - stackW} V${h - bottom} H${left} Z" fill="none" stroke="${zoneStroke}" stroke-width="3.5" stroke-dasharray="12 8"/>
            `;

            if (!linesOnlyMode) {
                nativeUI = `
                    ${renderStatusBar(w)}
                    <rect x="${left + 26}" y="148" width="58" height="44" rx="10" stroke="#FFFFFF" stroke-width="3.5" fill="none"/>
                    <text x="${left + 55}" y="177" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="18" font-weight="700" text-anchor="middle">LIVE</text>
                    <text x="${w / 2 - 85}" y="178" fill="rgba(255,255,255,0.72)" font-family="Poppins, sans-serif" font-size="31" font-weight="500" text-anchor="middle">Following</text>
                    <line x1="${w / 2 + 8}" y1="154" x2="${w / 2 + 8}" y2="180" stroke="rgba(255,255,255,0.45)" stroke-width="3"/>
                    <text x="${w / 2 + 85}" y="178" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="31" font-weight="700" text-anchor="middle">For You</text>
                    <rect x="${w / 2 + 52}" y="190" width="66" height="5" rx="2.5" fill="#FFFFFF"/>
                    <circle cx="${w - right - 44}" cy="166" r="20" stroke="#FFFFFF" stroke-width="4" fill="none"/>
                    <line x1="${w - right - 29}" y1="181" x2="${w - right - 16}" y2="194" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round"/>

                    <circle cx="${iconX}" cy="935" r="44" fill="#7C4DFF" stroke="#FFFFFF" stroke-width="4"/>
                    <circle cx="${iconX}" cy="979" r="15" fill="#FF2C55"/>
                    <text x="${iconX}" y="986" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="21" font-weight="700" text-anchor="middle">+</text>

                    <path d="M${iconX} 1095 C${iconX - 17} 1076, ${iconX - 44} 1086, ${iconX - 40} 1112 C${iconX - 36} 1134, ${iconX} 1154, ${iconX} 1154 C${iconX} 1154, ${iconX + 36} 1134, ${iconX + 40} 1112 C${iconX + 44} 1086, ${iconX + 17} 1076, ${iconX} 1095 Z" fill="#FFFFFF"/>
                    <text x="${iconX}" y="1188" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="22" font-weight="600" text-anchor="middle">328.7K</text>

                    <circle cx="${iconX}" cy="1264" r="34" fill="#FFFFFF"/>
                    <circle cx="${iconX - 12}" cy="1264" r="4" fill="#F47285"/>
                    <circle cx="${iconX}" cy="1264" r="4" fill="#F47285"/>
                    <circle cx="${iconX + 12}" cy="1264" r="4" fill="#F47285"/>
                    <text x="${iconX}" y="1330" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="22" font-weight="600" text-anchor="middle">578</text>

                    <path d="M${iconX - 24} 1378 H${iconX + 24} V1442 L${iconX} 1426 L${iconX - 24} 1442 Z" fill="#FFFFFF"/>

                    <rect x="${left + 24}" y="${h - bottom + 36}" width="132" height="36" rx="8" fill="rgba(0,0,0,0.45)"/>
                    <text x="${left + 90}" y="${h - bottom + 60}" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="19" font-weight="600" text-anchor="middle">Sponsored</text>

                    <text x="${left + 24}" y="${h - bottom + 118}" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="32" font-weight="700">@openpartners</text>
                    <text x="${left + 24}" y="${h - bottom + 166}" fill="rgba(255,255,255,0.92)" font-family="Poppins, sans-serif" font-size="25">Your ad caption preview lives right here...</text>
                    <text x="${left + 24}" y="${h - bottom + 206}" fill="rgba(255,255,255,0.92)" font-family="Poppins, sans-serif" font-size="25" font-weight="500">#openframe #paidmedia</text>

                    <rect x="${left + 24}" y="${h - bottom + 246}" width="${w - left - right - stackW - 30}" height="84" rx="14" fill="#FE2C55"/>
                    <text x="${left + 52}" y="${h - bottom + 298}" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="27" font-weight="600">Learn more</text>
                    <text x="${w - right - stackW - 38}" y="${h - bottom + 298}" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="28" font-weight="600">&gt;</text>

                    <text x="${left + 24}" y="${h - bottom + 382}" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="23">♫ OpenFrame — Original Audio</text>
                    <circle cx="${iconX}" cy="${h - bottom + 365}" r="40" fill="#222225" stroke="rgba(255,255,255,0.25)" stroke-width="3"/>
                    <circle cx="${iconX}" cy="${h - bottom + 365}" r="14" fill="#FFD60A"/>
                `;
            }
        } else if (ui === 'yt-shorts') {
            const iconX = w - (right / 2);

            zonesHTML = `
                <rect x="${left}" y="0" width="${w - left - right}" height="${top}" fill="${zonePink}"/>
                <rect x="${left}" y="${h - bottom}" width="${w - left - right}" height="${bottom}" fill="${zonePink}"/>
                <rect x="${w - right}" y="${top}" width="${right - 48}" height="${h - top - bottom}" fill="${zonePink}"/>
                ${linesOnlyMode
                    ? `<rect x="0" y="0" width="${left}" height="${h}" fill="${zonePink}"/><rect x="${w - 48}" y="0" width="48" height="${h}" fill="${zonePink}"/>`
                    : renderSideCropBars(w, h, left, 48)}
                <rect x="${left}" y="${top}" width="${w - left - right}" height="${h - top - bottom}" fill="none" stroke="${zoneStroke}" stroke-width="3.5" stroke-dasharray="12 8"/>
            `;

            if (!linesOnlyMode) {
                nativeUI = `
                    ${renderStatusBar(w)}
                    <text x="${left + 36}" y="178" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="38" font-weight="700">Shorts</text>
                    <circle cx="${w - 155}" cy="164" r="20" stroke="#FFFFFF" stroke-width="4" fill="none"/>
                    <line x1="${w - 140}" y1="179" x2="${w - 126}" y2="193" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round"/>

                    <circle cx="${iconX}" cy="860" r="38" fill="rgba(0,0,0,0.38)"/>
                    <text x="${iconX}" y="872" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="32" text-anchor="middle">👍</text>
                    <text x="${iconX}" y="928" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="21" font-weight="600" text-anchor="middle">48K</text>

                    <circle cx="${iconX}" cy="1005" r="38" fill="rgba(0,0,0,0.38)"/>
                    <text x="${iconX}" y="1017" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="30" text-anchor="middle">👎</text>
                    <text x="${iconX}" y="1073" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="21" font-weight="600" text-anchor="middle">Dislike</text>

                    <circle cx="${iconX}" cy="1150" r="38" fill="rgba(0,0,0,0.38)"/>
                    <rect x="${iconX - 18}" y="1135" width="36" height="26" rx="6" fill="#FFFFFF"/>
                    <text x="${iconX}" y="1218" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="21" font-weight="600" text-anchor="middle">412</text>

                    <circle cx="${iconX}" cy="1295" r="38" fill="rgba(0,0,0,0.38)"/>
                    <path d="M${iconX + 2} 1277 L${iconX + 22} 1295 L${iconX + 2} 1313 V1301 H${iconX - 18} V1289 H${iconX + 2} Z" fill="#FFFFFF"/>
                    <text x="${iconX}" y="1363" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="21" font-weight="600" text-anchor="middle">Share</text>

                    <circle cx="${left + 58}" cy="${h - bottom + 95}" r="34" fill="#FF0033"/>
                    <text x="${left + 108}" y="${h - bottom + 105}" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="28" font-weight="600">@openpartners</text>
                    <rect x="${left + 355}" y="${h - bottom + 68}" width="168" height="54" rx="27" fill="#FFFFFF"/>
                    <text x="${left + 439}" y="${h - bottom + 103}" fill="#0F0F0F" font-family="Poppins, sans-serif" font-size="22" font-weight="600" text-anchor="middle">Subscribe</text>

                    <text x="${left + 26}" y="${h - bottom + 178}" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="25" font-weight="500">Sponsored • open.partners</text>
                    <text x="${left + 26}" y="${h - bottom + 224}" fill="rgba(255,255,255,0.9)" font-family="Poppins, sans-serif" font-size="24">Your Shorts ad title &amp; hook appear here...</text>

                    <rect x="${left + 26}" y="${h - bottom + 275}" width="${w - left - right - 30}" height="88" rx="44" fill="#FFFFFF"/>
                    <text x="${left + (w - left - right) / 2}" y="${h - bottom + 330}" fill="#0F0F0F" font-family="Poppins, sans-serif" font-size="27" font-weight="600" text-anchor="middle">Learn more</text>
                `;
            }
        } else if (ui === 'universal-9x16') {
            const stackW = spec.rightStackWidth;
            const stackTop = spec.rightStackTop;
            zonesHTML = `
                <rect x="${left}" y="0" width="${w - left - right}" height="${top}" fill="${zonePink}"/>
                <rect x="${left}" y="${h - bottom}" width="${w - left - right}" height="${bottom}" fill="${zonePink}"/>
                <rect x="${w - right - stackW}" y="${stackTop}" width="${stackW}" height="${h - bottom - stackTop}" rx="20" fill="${zonePink}"/>
                ${linesOnlyMode
                    ? `<rect x="0" y="0" width="${left}" height="${h}" fill="${zonePink}"/><rect x="${w - right}" y="0" width="${right}" height="${h}" fill="${zonePink}"/>`
                    : renderSideCropBars(w, h, left, right)}
                <path d="M${left} ${top} H${w - right} V${stackTop} H${w - right - stackW} V${h - bottom} H${left} Z" fill="none" stroke="#FFD60A" stroke-width="4" stroke-dasharray="14 9"/>
            `;

            if (!linesOnlyMode) {
                nativeUI = `
                    ${renderStatusBar(w)}
                    <rect x="${w / 2 - 260}" y="138" width="520" height="58" rx="29" fill="rgba(12, 12, 16, 0.76)" stroke="rgba(255, 214, 10, 0.65)" stroke-width="2"/>
                    <text x="${w / 2}" y="175" fill="#FFD60A" font-family="Poppins, sans-serif" font-size="23" font-weight="600" text-anchor="middle">✦ Universal 9:16 • Meta + TikTok + Shorts</text>
                    <text x="${left + 28}" y="${h - bottom + 72}" fill="rgba(255,255,255,0.92)" font-family="Poppins, sans-serif" font-size="24" font-weight="600">Combined caption &amp; CTA zone (520px)</text>
                    <text x="${w - right - stackW / 2}" y="${stackTop + 260}" fill="rgba(255,255,255,0.9)" font-family="Poppins, sans-serif" font-size="20" font-weight="600" text-anchor="middle" transform="rotate(90 ${w - right - stackW / 2} ${stackTop + 260})">COMBINED ICON RAIL</text>
                `;
            }
        } else if (ui === 'meta-feed' || ui === 'meta-carousel' || ui === 'yt-square' || ui === 'universal-feed') {
            const isYT = ui === 'yt-square';
            const isCarousel = ui === 'meta-carousel';
            const isUniv = ui === 'universal-feed';
            const feedPink = linesOnlyMode ? 'rgba(244, 114, 133, 0.14)' : 'rgba(244, 114, 133, 0.34)';
            zonesHTML = `
                <rect x="0" y="0" width="${w}" height="${top}" fill="${feedPink}"/>
                <rect x="0" y="${h - bottom}" width="${w}" height="${bottom}" fill="${feedPink}"/>
                <rect x="0" y="${top}" width="${left}" height="${h - top - bottom}" fill="${feedPink}"/>
                <rect x="${w - right}" y="${top}" width="${right}" height="${h - top - bottom}" fill="${feedPink}"/>
                <rect x="${left}" y="${top}" width="${w - left - right}" height="${h - top - bottom}" fill="none" stroke="${isUniv ? '#FFD60A' : zoneStroke}" stroke-width="3" stroke-dasharray="12 8"/>
            `;

            if (!linesOnlyMode && !isUniv) {
                const totalSlides = Math.max(mediaItems.length, 1);
                const pillLabel = isYT ? 'Ad' : (isCarousel ? `${activeSlideIndex + 1}/${totalSlides}` : 'Sponsored');
                const pillW = isYT ? 86 : (isCarousel ? 96 : 152);
                nativeUI = `
                    <rect x="${w - right - pillW - 18}" y="${top + 18}" width="${pillW}" height="44" rx="22" fill="rgba(0,0,0,0.55)"/>
                    <text x="${w - right - 18 - pillW / 2}" y="${top + 47}" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="20" font-weight="500" text-anchor="middle">${pillLabel}</text>

                    <circle cx="${w - right - 44}" cy="${h - bottom - 44}" r="30" fill="rgba(0,0,0,0.55)"/>
                    <path d="M${w - right - 54} ${h - bottom - 50} H${w - right - 46} L${w - right - 36} ${h - bottom - 58} V${h - bottom - 30} L${w - right - 46} ${h - bottom - 38} H${w - right - 54} Z" fill="#FFFFFF"/>

                    ${isCarousel ? `<rect x="${w - 14}" y="${top + 80}" width="14" height="${h - top - bottom - 160}" rx="7" fill="rgba(255, 255, 255, 0.28)"/>` : ''}
                `;
            }
        } else if (ui === 'yt-instream') {
            zonesHTML = `
                <rect x="0" y="0" width="${w}" height="${top}" fill="${zonePink}"/>
                <rect x="0" y="${h - bottom}" width="${w}" height="${bottom}" fill="${zonePink}"/>
                <rect x="0" y="${top}" width="${left}" height="${h - top - bottom}" fill="${linesOnlyMode ? zonePink : 'rgba(229, 37, 42, 0.5)'}"/>
                <rect x="${w - right}" y="${top}" width="${right}" height="${h - top - bottom}" fill="${linesOnlyMode ? zonePink : 'rgba(229, 37, 42, 0.5)'}"/>
                <rect x="${left}" y="${top}" width="${w - left - right}" height="${h - top - bottom}" fill="none" stroke="${zoneStroke}" stroke-width="3.5" stroke-dasharray="14 10"/>
            `;

            if (!linesOnlyMode) {
                nativeUI = `
                    <text x="${left + 28}" y="66" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="26" font-weight="600">Sponsored • 0:15 • open.partners ⓘ</text>

                    <rect x="${left + 24}" y="${h - bottom + 26}" width="520" height="116" rx="18" fill="rgba(15, 15, 18, 0.85)" stroke="rgba(255,255,255,0.22)" stroke-width="2"/>
                    <circle cx="${left + 84}" cy="${h - bottom + 84}" r="36" fill="#FFD60A"/>
                    <text x="${left + 138}" y="${h - bottom + 76}" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="25" font-weight="600">Open Partners</text>
                    <text x="${left + 138}" y="${h - bottom + 108}" fill="rgba(255,255,255,0.72)" font-family="Poppins, sans-serif" font-size="20">open.partners</text>
                    <rect x="${left + 356}" y="${h - bottom + 52}" width="164" height="64" rx="32" fill="#FFFFFF"/>
                    <text x="${left + 438}" y="${h - bottom + 92}" fill="#0F0F0F" font-family="Poppins, sans-serif" font-size="22" font-weight="600" text-anchor="middle">Learn more</text>

                    <rect x="${w - right - 260}" y="${h - bottom + 42}" width="236" height="84" rx="42" fill="rgba(15, 15, 18, 0.88)" stroke="rgba(255,255,255,0.45)" stroke-width="2.5"/>
                    <text x="${w - right - 142}" y="${h - bottom + 94}" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="28" font-weight="600" text-anchor="middle">Skip &gt;|</text>

                    <rect x="0" y="${h - 24}" width="${w}" height="8" fill="rgba(255,255,255,0.3)"/>
                    <rect x="0" y="${h - 24}" width="${w * 0.42}" height="8" fill="#FFCC00"/>
                `;
            }
        }

        const svg = `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
            ${zonesHTML}
            ${nativeUI}
        </svg>`;

        return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    }

    // ---------------------------------------------------------
    // 4. SMART RESOLUTION & ASPECT RATIO QA CHECK
    // ---------------------------------------------------------
    function formatSeconds(sec) {
        if (!sec || isNaN(sec)) return '0:00';
        const m = Math.floor(sec / 60);
        const s = Math.floor(sec % 60);
        return `${m}:${s < 10 ? '0' : ''}${s}`;
    }

    function getActiveSpec() {
        return (currentPlatform && currentFormat && OVERLAYS[currentPlatform]?.[currentFormat]) || null;
    }

    function renderSpecReadout(spec) {
        specBadge.classList.remove('status-pass', 'status-warn');
        if (!spec) {
            specBadge.style.display = 'none';
            return;
        }

        const activeItem = mediaItems[activeSlideIndex];
        let healthHTML = '';
        if (activeItem && activeItem.width && activeItem.height) {
            const actualRatio = activeItem.width / activeItem.height;
            const expectedRatio = spec.w / spec.h;
            const ratioDiff = Math.abs(actualRatio - expectedRatio);
            const durText = activeItem.duration ? ` • ${activeItem.duration.toFixed(1)}s` : '';
            const cardPrefix = mediaItems.length > 1 ? `Card ${activeSlideIndex + 1}: ` : '';

            if (ratioDiff <= 0.03) {
                specBadge.classList.add('status-pass');
                healthHTML = `<span class="health-line">✓ ${cardPrefix}${activeItem.width}×${activeItem.height} matches ${spec.ratio.replace('/', ':')} ratio${durText}</span>`;
            } else {
                specBadge.classList.add('status-warn');
                healthHTML = `<span class="health-line">⚠ ${cardPrefix}${activeItem.width}×${activeItem.height} in ${spec.ratio.replace('/', ':')} slot (crop risk)</span>`;
            }
        }

        specBadge.innerHTML = `${healthHTML}<span>${spec.summary}</span>`;
        specBadge.style.display = 'block';
    }

    // ---------------------------------------------------------
    // 5. UPLOAD PILL, CAROUSEL SLIDES & PREVIEW RENDERING
    // ---------------------------------------------------------
    function updateUploadUI() {
        const spec = getActiveSpec();
        const isCarouselMode = Boolean(spec?.isCarousel);

        uploadStepLabel.textContent = isCarouselMode
            ? '3. Upload carousel cards (select multiple)'
            : '3. Upload your creative';

        if (mediaItems.length === 0) {
            uploadEmptyState.style.display = 'flex';
            uploadLoadedState.style.display = 'none';
            imageUpload.value = '';
        } else {
            uploadEmptyState.style.display = 'none';
            uploadLoadedState.style.display = 'block';

            const currentItem = mediaItems[activeSlideIndex] || mediaItems[0];
            if (mediaItems.length > 1) {
                loadedFileName.textContent = `(${activeSlideIndex + 1}/${mediaItems.length}) ${currentItem.name}`;
            } else {
                loadedFileName.textContent = currentItem.name;
            }

            if (isCarouselMode || mediaItems.length > 1) {
                carouselAddRow.style.display = 'flex';
                carouselCountText.textContent = `${mediaItems.length} ${mediaItems.length === 1 ? 'card' : 'cards'} loaded`;
            } else {
                carouselAddRow.style.display = 'none';
            }
        }
    }

    // Auto-detects aspect ratio of first file when multi-dropping into a non-carousel slot
    function autoRouteMultiCardFormat(firstItem) {
        const spec = getActiveSpec();
        if (spec?.isCarousel) return;

        const metaChip = document.querySelector('.platform-chip[data-platform="meta"]');
        if (metaChip && currentPlatform !== 'meta') {
            metaChip.click();
        }

        // Probe dimensions quickly if image to pick 9:16 vs 4:5 vs 1:1 carousel automatically
        if (!firstItem.isVideo) {
            const probe = new Image();
            probe.onload = () => {
                const r = probe.naturalWidth / probe.naturalHeight;
                let targetFmt = 'carousel-1x1';
                if (r < 0.65) targetFmt = 'carousel-9x16';
                else if (r < 0.88) targetFmt = 'carousel-4x5';

                currentPlatform = 'meta';
                currentFormat = targetFmt;
                formatSelect.value = targetFmt;
                updatePreview();
            };
            probe.src = firstItem.url;
        } else {
            const targetFmt = spec?.ratio === '9/16' ? 'carousel-9x16' : 'carousel-1x1';
            currentPlatform = 'meta';
            currentFormat = targetFmt;
            formatSelect.value = targetFmt;
        }
    }

    function handleFilesSelected(fileList) {
        if (!fileList || fileList.length === 0) return;
        const validFiles = Array.from(fileList).filter(
            (f) => f.type.startsWith('image/') || f.type.startsWith('video/')
        );
        if (validFiles.length === 0) return;

        const spec = getActiveSpec();
        const appendToCarousel = Boolean(spec?.isCarousel && mediaItems.length > 0);

        const readPromises = validFiles.map((file) => {
            return new Promise((resolve) => {
                const reader = new FileReader();
                reader.onload = (e) => {
                    resolve({
                        url: e.target.result,
                        isVideo: file.type.startsWith('video/'),
                        name: file.name,
                        width: null,
                        height: null,
                        duration: null
                    });
                };
                reader.readAsDataURL(file);
            });
        });

        Promise.all(readPromises).then((loadedBatch) => {
            if (loadedBatch.length > 1 && (!spec || !spec.isCarousel)) {
                autoRouteMultiCardFormat(loadedBatch[0]);
            }

            const activeNow = getActiveSpec();
            if (appendToCarousel || activeNow?.isCarousel || loadedBatch.length > 1) {
                mediaItems = appendToCarousel ? [...mediaItems, ...loadedBatch].slice(0, 10) : loadedBatch.slice(0, 10);
                activeSlideIndex = appendToCarousel ? mediaItems.length - loadedBatch.length : 0;
            } else {
                mediaItems = [loadedBatch[0]];
                activeSlideIndex = 0;
            }
            mountActiveSlide();
        });
    }

    function mountActiveSlide() {
        mediaContainer.innerHTML = '';
        userMediaElement = null;

        if (mediaItems.length === 0) {
            updateUploadUI();
            updatePreview();
            return;
        }

        if (activeSlideIndex >= mediaItems.length) activeSlideIndex = mediaItems.length - 1;
        if (activeSlideIndex < 0) activeSlideIndex = 0;

        const item = mediaItems[activeSlideIndex];
        const tagName = item.isVideo ? 'video' : 'img';
        const el = document.createElement(tagName);
        el.src = item.url;
        el.className = 'user-media';
        el.style.display = 'block';

        if (item.isVideo) {
            el.setAttribute('autoplay', 'true');
            el.setAttribute('loop', 'true');
            el.setAttribute('muted', 'true');
            el.setAttribute('playsinline', 'true');
            el.muted = true;
            toggleMuteIcon(true);

            el.addEventListener('loadedmetadata', () => {
                item.width = el.videoWidth;
                item.height = el.videoHeight;
                item.duration = el.duration;
                videoScrubber.max = el.duration || 100;
                videoTime.textContent = `0:00 / ${formatSeconds(el.duration)}`;
                renderSpecReadout(getActiveSpec());
            });

            el.addEventListener('timeupdate', () => {
                if (!videoScrubber.matches(':active')) {
                    videoScrubber.value = el.currentTime;
                }
                videoTime.textContent = `${formatSeconds(el.currentTime)} / ${formatSeconds(el.duration)}`;
            });
        } else {
            el.addEventListener('load', () => {
                item.width = el.naturalWidth;
                item.height = el.naturalHeight;
                renderSpecReadout(getActiveSpec());
            });
        }

        mediaContainer.appendChild(el);
        userMediaElement = el;

        updateUploadUI();
        updateCarouselControls();
        updatePreview();
    }

    function updateCarouselControls() {
        const spec = getActiveSpec();
        const showCarouselNav = mediaItems.length > 1 || (Boolean(spec?.isCarousel) && mediaItems.length >= 1);

        if (showCarouselNav && mediaItems.length > 1) {
            carouselPrevBtn.style.display = 'flex';
            carouselNextBtn.style.display = 'flex';
            carouselPrevBtn.disabled = activeSlideIndex === 0;
            carouselNextBtn.disabled = activeSlideIndex === mediaItems.length - 1;

            carouselCounterPill.textContent = `Card ${activeSlideIndex + 1} of ${mediaItems.length}`;
            carouselCounterPill.style.display = spec?.ui === 'meta-carousel-9x16' ? 'none' : 'block';

            carouselDots.innerHTML = '';
            mediaItems.forEach((_, idx) => {
                const dot = document.createElement('button');
                dot.className = `carousel-dot${idx === activeSlideIndex ? ' active' : ''}`;
                dot.title = `Go to card ${idx + 1}`;
                dot.addEventListener('click', () => {
                    activeSlideIndex = idx;
                    mountActiveSlide();
                });
                carouselDots.appendChild(dot);
            });
            carouselDots.style.display = 'flex';
        } else {
            carouselPrevBtn.style.display = 'none';
            carouselNextBtn.style.display = 'none';
            carouselDots.style.display = 'none';
            carouselCounterPill.style.display = 'none';
        }
    }

    function clearUploadedAssetsOnly() {
        mediaItems = [];
        activeSlideIndex = 0;
        mediaContainer.innerHTML = '';
        userMediaElement = null;
        imageUpload.value = '';
        updateUploadUI();
        updateCarouselControls();
        updatePreview();
    }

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
        const spec = getActiveSpec();
        const hasFormat = Boolean(spec);
        const hasMedia = mediaItems.length > 0 && Boolean(userMediaElement);
        const isVideo = hasMedia && userMediaElement.tagName === 'VIDEO';

        qaDock.style.display = hasMedia ? 'inline-flex' : 'none';
        videoControls.style.display = isVideo ? 'flex' : 'none';

        if (isVideo && userMediaElement.paused && playPauseButton.dataset.state !== 'play') {
            userMediaElement.play().catch(() => {});
            togglePlayPauseIcon(false);
        }

        canvasHoverTools.style.display = hasFormat ? 'flex' : 'none';
        updateUploadUI();
        updateCarouselControls();

        if (hasFormat) {
            imageFrame.style.aspectRatio = spec.ratio;
            imageFrame.classList.toggle('is-landscape', spec.ratio === '16/9');

            safezoneOverlay.src = generateSafeZoneSVG(spec, cleanLinesOnly);
            safezoneOverlay.style.display = 'block';

            renderSpecReadout(spec);
        } else {
            imageFrame.style.aspectRatio = '1/1';
            imageFrame.classList.remove('is-landscape');
            safezoneOverlay.style.display = 'none';
            renderSpecReadout(null);
        }

        if (hasMedia) {
            userMediaElement.style.display = 'block';
            initialPlaceholder.style.display = 'none';
        } else {
            initialPlaceholder.style.display = hasFormat ? 'none' : 'block';
        }
    }

    // ---------------------------------------------------------
    // 6. ONE-CLICK SCREENSHOT & TRANSPARENT GUIDE EXPORTS
    // ---------------------------------------------------------
    function exportCanvasPNG({ includeMedia }) {
        const activeItem = mediaItems[activeSlideIndex];
        const activeSpec = getActiveSpec();
        const spec = activeSpec || {
            w: activeItem?.width || 1080,
            h: activeItem?.height || 1080,
            ratio: '1/1'
        };

        const canvas = document.createElement('canvas');
        canvas.width = spec.w;
        canvas.height = spec.h;
        const ctx = canvas.getContext('2d');

        const finishDownload = (suffix) => {
            const link = document.createElement('a');
            const platLabel = currentPlatform || 'openframe';
            const fmtLabel = currentFormat && currentFormat !== 'none' ? currentFormat : 'preview';
            const slideSuffix = mediaItems.length > 1 ? `_card${activeSlideIndex + 1}` : '';
            link.download = `OpenFrame_${platLabel}_${fmtLabel}${slideSuffix}_${suffix}.png`;
            link.href = canvas.toDataURL('image/png');
            link.click();
        };

        if (includeMedia && mediaItems.length > 0 && userMediaElement) {
            ctx.fillStyle = '#08080B';
            ctx.fillRect(0, 0, spec.w, spec.h);

            const mediaW = userMediaElement.tagName === 'VIDEO' ? userMediaElement.videoWidth : userMediaElement.naturalWidth;
            const mediaH = userMediaElement.tagName === 'VIDEO' ? userMediaElement.videoHeight : userMediaElement.naturalHeight;

            if (mediaW && mediaH) {
                const scale = Math.max(spec.w / mediaW, spec.h / mediaH);
                const drawW = mediaW * scale;
                const drawH = mediaH * scale;
                const offsetX = (spec.w - drawW) / 2;
                const offsetY = (spec.h - drawH) / 2;
                ctx.drawImage(userMediaElement, offsetX, offsetY, drawW, drawH);
            }
        }

        if (activeSpec) {
            const overlayImg = new Image();
            overlayImg.onload = () => {
                ctx.drawImage(overlayImg, 0, 0, spec.w, spec.h);
                finishDownload(includeMedia ? 'screenshot' : 'safezone_guide');
            };
            overlayImg.src = generateSafeZoneSVG(activeSpec, includeMedia ? cleanLinesOnly : true);
        } else {
            finishDownload('screenshot');
        }
    }

    function resetEditor() {
        currentPlatform = null;
        currentFormat = null;
        mediaItems = [];
        activeSlideIndex = 0;
        cleanLinesOnly = false;
        toggleUiModeBtn.textContent = 'Lines only';
        toggleUiModeBtn.classList.remove('active-pill');

        mediaContainer.innerHTML = '';
        userMediaElement = null;

        safezoneOverlay.style.display = 'none';
        qaDock.style.display = 'none';
        videoControls.style.display = 'none';
        canvasHoverTools.style.display = 'none';
        specBadge.style.display = 'none';

        document.querySelectorAll('.platform-chip').forEach((chip) => chip.classList.remove('selected'));
        formatSelect.innerHTML = '<option value="none">Select a placement...</option>';
        formatSelect.disabled = true;

        imageUpload.value = '';
        updateUploadUI();
        updateCarouselControls();

        togglePlayPauseIcon(true);
        toggleMuteIcon(true);

        imageFrame.style.aspectRatio = '1/1';
        imageFrame.classList.remove('is-landscape');
        initialPlaceholder.style.display = 'block';
    }

    // ---------------------------------------------------------
    // 7. EVENT LISTENERS
    // ---------------------------------------------------------
    platformChips.addEventListener('click', (e) => {
        const target = e.target.closest('.platform-chip');
        if (!target) return;
        e.preventDefault();

        const platformKey = target.dataset.platform;

        document.querySelectorAll('.platform-chip').forEach((chip) => chip.classList.remove('selected'));
        target.classList.add('selected');

        currentPlatform = platformKey;
        formatSelect.innerHTML = '<option value="none">Select a placement...</option>';

        if (platformKey && OVERLAYS[platformKey]) {
            formatSelect.disabled = false;
            const formatKeys = Object.keys(OVERLAYS[platformKey]);
            formatKeys.forEach((formatKey) => {
                const option = document.createElement('option');
                option.value = formatKey;
                option.textContent = OVERLAYS[platformKey][formatKey].name;
                formatSelect.appendChild(option);
            });

            currentFormat = formatKeys[0];
            formatSelect.value = currentFormat;
        } else {
            formatSelect.disabled = true;
            currentFormat = 'none';
        }

        updatePreview();
    });

    formatSelect.addEventListener('change', (e) => {
        currentFormat = e.target.value;
        updatePreview();
    });

    imageUpload.addEventListener('change', (e) => {
        handleFilesSelected(e.target.files);
        imageUpload.value = '';
    });

    clearAssetBtn.addEventListener('click', clearUploadedAssetsOnly);

    carouselPrevBtn.addEventListener('click', () => {
        if (activeSlideIndex > 0) {
            activeSlideIndex--;
            mountActiveSlide();
        }
    });

    carouselNextBtn.addEventListener('click', () => {
        if (activeSlideIndex < mediaItems.length - 1) {
            activeSlideIndex++;
            mountActiveSlide();
        }
    });

    ['dragenter', 'dragover'].forEach((evtName) => {
        imageFrame.addEventListener(evtName, (e) => {
            e.preventDefault();
            e.stopPropagation();
            imageFrame.classList.add('drag-active');
        });
    });

    ['dragleave', 'drop'].forEach((evtName) => {
        imageFrame.addEventListener(evtName, (e) => {
            e.preventDefault();
            e.stopPropagation();
            imageFrame.classList.remove('drag-active');
        });
    });

    imageFrame.addEventListener('drop', (e) => {
        const droppedFiles = e.dataTransfer?.files;
        if (droppedFiles && droppedFiles.length > 0) {
            if (!currentPlatform) {
                const metaChip = document.querySelector('.platform-chip[data-platform="meta"]');
                if (metaChip) metaChip.click();
            }
            handleFilesSelected(droppedFiles);
        }
    });

    toggleUiModeBtn.addEventListener('click', () => {
        cleanLinesOnly = !cleanLinesOnly;
        toggleUiModeBtn.textContent = cleanLinesOnly ? 'Full UI' : 'Lines only';
        toggleUiModeBtn.classList.toggle('active-pill', cleanLinesOnly);
        updatePreview();
    });

    downloadGuideBtn.addEventListener('click', () => {
        exportCanvasPNG({ includeMedia: false });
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

    videoScrubber.addEventListener('input', () => {
        if (!userMediaElement || userMediaElement.tagName !== 'VIDEO') return;
        userMediaElement.currentTime = parseFloat(videoScrubber.value);
    });

    muteButton.addEventListener('click', () => {
        if (!userMediaElement || userMediaElement.tagName !== 'VIDEO') return;
        const nextMuted = !userMediaElement.muted;
        userMediaElement.muted = nextMuted;
        toggleMuteIcon(nextMuted);
    });

    snapshotButton.addEventListener('click', () => {
        exportCanvasPNG({ includeMedia: true });
    });

    window.addEventListener('keydown', (e) => {
        if (['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;

        if (mediaItems.length > 1 && (!userMediaElement || userMediaElement.tagName !== 'VIDEO')) {
            if (e.code === 'ArrowRight' && activeSlideIndex < mediaItems.length - 1) {
                e.preventDefault();
                activeSlideIndex++;
                mountActiveSlide();
                return;
            } else if (e.code === 'ArrowLeft' && activeSlideIndex > 0) {
                e.preventDefault();
                activeSlideIndex--;
                mountActiveSlide();
                return;
            }
        }

        if (!userMediaElement || userMediaElement.tagName !== 'VIDEO') return;

        if (e.code === 'Space') {
            e.preventDefault();
            playPauseButton.click();
        } else if (e.code === 'ArrowRight') {
            e.preventDefault();
            userMediaElement.pause();
            togglePlayPauseIcon(true);
            userMediaElement.currentTime = Math.min(userMediaElement.duration || 0, userMediaElement.currentTime + 0.1);
        } else if (e.code === 'ArrowLeft') {
            e.preventDefault();
            userMediaElement.pause();
            togglePlayPauseIcon(true);
            userMediaElement.currentTime = Math.max(0, userMediaElement.currentTime - 0.1);
        }
    });

    resetButton.addEventListener('click', resetEditor);

    resetEditor();
});
