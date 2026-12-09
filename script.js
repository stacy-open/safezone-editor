document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const platformChips = document.getElementById('platform-chips');
    const formatSelect = document.getElementById('format-select');
    const specBadge = document.getElementById('spec-badge');
    const imageUpload = document.getElementById('image-upload');
    const imageFrame = document.getElementById('image-frame');
    const mediaContainer = document.getElementById('media-container');
    const safezoneOverlay = document.getElementById('safezone-overlay');
    const resetButton = document.getElementById('reset-button');
    const initialPlaceholder = document.getElementById('initial-placeholder');
    const fileStatusText = document.getElementById('file-status');
    const cursorGlow = document.getElementById('cursor-glow');
    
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
            cursorGlow.style.transform = `translate3d(${currentX - 310}px, ${currentY - 310}px, 0)`;
        }
        requestAnimationFrame(animateCursorGlow);
    }
    animateCursorGlow();

    // ---------------------------------------------------------
    // 2. OFFICIAL 2026 PIXEL-PERFECT AD SAFE ZONES
    // ---------------------------------------------------------
    const OVERLAYS = {
        meta: {
            'reel-9x16': {
                name: '9:16 Reels ad (1080×1920)',
                ratio: '9/16', w: 1080, h: 1920,
                top: 269, bottom: 672, left: 65, right: 65,
                rightStackWidth: 135, rightStackTop: 880,
                ui: 'meta-reels',
                summary: 'Meta Reels (1080×1920): Keep key content clear of top 269px (14%), bottom 672px (35%), and 65px (6%) side crop margins.'
            },
            'story-9x16': {
                name: '9:16 Stories ad (1080×1920)',
                ratio: '9/16', w: 1080, h: 1920,
                top: 269, bottom: 384, left: 65, right: 65,
                ui: 'meta-stories',
                summary: 'Meta Stories (1080×1920): Keep key text & logos out of top 269px (14%), bottom 384px (20% CTA & reply zone), and 65px (6%) sides.'
            },
            'post-4x5': {
                name: '4:5 Portrait feed ad (1080×1350)',
                ratio: '4/5', w: 1080, h: 1350,
                top: 54, bottom: 162, left: 44, right: 44,
                ui: 'meta-feed',
                summary: 'Meta 4:5 Feed (1080×1350): 44px (4%) edge guardrails and bottom 162px (12%) reserved for Sponsored CTA bar.'
            },
            'post-1x1': {
                name: '1:1 Square feed ad (1080×1080)',
                ratio: '1/1', w: 1080, h: 1080,
                top: 44, bottom: 130, left: 44, right: 44,
                ui: 'meta-feed',
                summary: 'Meta 1:1 Feed (1080×1080): 44px (4%) edge guardrails and bottom 130px (12%) reserved for Sponsored CTA overlay.'
            }
        },
        tiktok: {
            'feed-9x16': {
                name: '9:16 In-feed ad (1080×1920)',
                ratio: '9/16', w: 1080, h: 1920,
                top: 240, bottom: 660, left: 120, right: 120,
                rightStackWidth: 180, rightStackTop: 840,
                ui: 'tiktok-feed',
                summary: 'TikTok In-Feed Ad (1080×1920): Top 240px, bottom 660px, left/right 120px crop bars, plus 180px right icon column from 840px down.'
            }
        },
        youtube: {
            'shorts-9x16': {
                name: '9:16 Shorts ad (1080×1920)',
                ratio: '9/16', w: 1080, h: 1920,
                top: 288, bottom: 672, left: 48, right: 192,
                ui: 'yt-shorts',
                summary: 'YouTube Shorts Ad (1080×1920): Official Google spec — Top 288px, bottom 672px, left 48px, and right 192px button column.'
            },
            'in-stream-16x9': {
                name: '16:9 In-stream ad (1920×1080)',
                ratio: '16/9', w: 1920, h: 1080,
                top: 108, bottom: 238, left: 96, right: 96,
                ui: 'yt-instream',
                summary: 'YouTube 16:9 In-Stream (1920×1080): Top 108px header, bottom 238px (Skip button, CTA banner & player bar), 96px side margins.'
            },
            'feed-1x1': {
                name: '1:1 Square feed ad (1080×1080)',
                ratio: '1/1', w: 1080, h: 1080,
                top: 44, bottom: 150, left: 44, right: 44,
                ui: 'yt-square',
                summary: 'YouTube 1:1 Discovery/Feed (1080×1080): 44px outer guardrails and bottom 150px Sponsored action bar.'
            }
        }
    };

    // ---------------------------------------------------------
    // 3. NATIVE PLATFORM UI & SAFE ZONE SVG GENERATOR
    // ---------------------------------------------------------
    function renderStatusBar(w) {
        return `
            <!-- Phone Status Bar -->
            <text x="115" y="76" fill="#FFFFFF" font-family="Poppins, -apple-system, sans-serif" font-size="34" font-weight="600">9:41</text>
            <!-- Cellular Bars -->
            <rect x="${w - 235}" y="62" width="8" height="14" rx="2" fill="#FFFFFF"/>
            <rect x="${w - 222}" y="57" width="8" height="19" rx="2" fill="#FFFFFF"/>
            <rect x="${w - 209}" y="51" width="8" height="25" rx="2" fill="#FFFFFF"/>
            <rect x="${w - 196}" y="45" width="8" height="31" rx="2" fill="rgba(255,255,255,0.45)"/>
            <!-- WiFi -->
            <path d="M${w - 168} 56 C${w - 156} 46, ${w - 140} 46, ${w - 128} 56 M${w - 161} 64 C${w - 153} 58, ${w - 143} 58, ${w - 135} 64" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" fill="none"/>
            <circle cx="${w - 148}" cy="72" r="3.5" fill="#FFFFFF"/>
            <!-- Battery -->
            <rect x="${w - 110}" y="50" width="48" height="24" rx="6" stroke="rgba(255,255,255,0.6)" stroke-width="3" fill="none"/>
            <rect x="${w - 105}" y="55" width="34" height="14" rx="3" fill="#FFFFFF"/>
            <rect x="${w - 59}" y="57" width="4" height="10" rx="2" fill="rgba(255,255,255,0.6)"/>
        `;
    }

    function renderSideCropBars(w, h, left, right) {
        const showLeftText = left >= 44;
        const showRightText = right >= 44;
        const fontSize = left >= 60 ? 21 : 16;
        return `
            <!-- Solid Red Phone Crop Bars -->
            <rect x="0" y="0" width="${left}" height="${h}" fill="rgba(229, 37, 42, 0.76)"/>
            <rect x="${w - right}" y="0" width="${right}" height="${h}" fill="rgba(229, 37, 42, 0.76)"/>
            ${showLeftText ? `<text x="${left / 2 + 7}" y="${h / 2}" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="${fontSize}" font-weight="600" letter-spacing="1.5" text-anchor="middle" transform="rotate(-90 ${left / 2 + 7} ${h / 2})">THIS AREA MAY GET CROPPED ON MOST PHONES</text>` : ''}
            ${showRightText ? `<text x="${w - right / 2 - 7}" y="${h / 2}" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="${fontSize}" font-weight="600" letter-spacing="1.5" text-anchor="middle" transform="rotate(90 ${w - right / 2 - 7} ${h / 2})">THIS AREA MAY GET CROPPED ON MOST PHONES</text>` : ''}
        `;
    }

    function generateSafeZoneSVG(spec) {
        const { w, h, top, bottom, left, right, ui } = spec;
        const zonePink = 'rgba(244, 114, 133, 0.48)';
        const zoneStroke = 'rgba(255, 255, 255, 0.45)';

        let zonesHTML = '';
        let nativeUI = '';

        // 1. SHADED EXCLUSION ZONES + NATIVE MOCKUPS PER PLACEMENT
        if (ui === 'tiktok-feed') {
            const stackW = spec.rightStackWidth; // 180
            const stackTop = spec.rightStackTop; // 840
            const iconX = w - right - (stackW / 2) + 18; // Centered in right UI column

            zonesHTML = `
                <!-- Top UI Zone -->
                <rect x="${left}" y="0" width="${w - left - right}" height="${top}" fill="${zonePink}"/>
                <!-- Bottom Caption & CTA Zone -->
                <rect x="${left}" y="${h - bottom}" width="${w - left - right}" height="${bottom}" fill="${zonePink}"/>
                <!-- Right Engagement Stack Zone -->
                <rect x="${w - right - stackW}" y="${stackTop}" width="${stackW}" height="${h - bottom - stackTop}" rx="20" fill="${zonePink}"/>
                ${renderSideCropBars(w, h, left, right)}
                <!-- Safe Zone Outline -->
                <path d="M${left} ${top} H${w - right} V${stackTop} H${w - right - stackW} V${h - bottom} H${left} Z" fill="none" stroke="${zoneStroke}" stroke-width="3" stroke-dasharray="12 8"/>
            `;

            nativeUI = `
                ${renderStatusBar(w)}
                <!-- LIVE Icon -->
                <rect x="${left + 26}" y="148" width="58" height="44" rx="10" stroke="#FFFFFF" stroke-width="3.5" fill="none"/>
                <text x="${left + 55}" y="177" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="18" font-weight="700" text-anchor="middle">LIVE</text>
                <!-- Following | For You -->
                <text x="${w / 2 - 85}" y="178" fill="rgba(255,255,255,0.72)" font-family="Poppins, sans-serif" font-size="31" font-weight="500" text-anchor="middle">Following</text>
                <line x1="${w / 2 + 8}" y1="154" x2="${w / 2 + 8}" y2="180" stroke="rgba(255,255,255,0.45)" stroke-width="3"/>
                <text x="${w / 2 + 85}" y="178" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="31" font-weight="700" text-anchor="middle">For You</text>
                <rect x="${w / 2 + 52}" y="190" width="66" height="5" rx="2.5" fill="#FFFFFF"/>
                <!-- Search Magnifier -->
                <circle cx="${w - right - 48}" cy="166" r="20" stroke="#FFFFFF" stroke-width="4" fill="none"/>
                <line x1="${w - right - 33}" y1="181" x2="${w - right - 20}" y2="194" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round"/>

                <!-- Right Stack: Profile Avatar -->
                <circle cx="${iconX}" cy="915" r="46" fill="#7C4DFF" stroke="#FFFFFF" stroke-width="4"/>
                <circle cx="${iconX}" cy="961" r="16" fill="#FF2C55"/>
                <text x="${iconX}" y="968" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="22" font-weight="700" text-anchor="middle">+</text>

                <!-- Heart -->
                <path d="M${iconX} 1088 C${iconX - 18} 1068, ${iconX - 46} 1078, ${iconX - 42} 1106 C${iconX - 38} 1130, ${iconX} 1152, ${iconX} 1152 C${iconX} 1152, ${iconX + 38} 1130, ${iconX + 42} 1106 C${iconX + 46} 1078, ${iconX + 18} 1068, ${iconX} 1088 Z" fill="#FFFFFF"/>
                <text x="${iconX}" y="1186" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="23" font-weight="600" text-anchor="middle">328.7K</text>

                <!-- Comment Bubble -->
                <circle cx="${iconX}" cy="1264" r="36" fill="#FFFFFF"/>
                <path d="M${iconX - 24} 1288 L${iconX - 34} 1304 L${iconX - 10} 1296 Z" fill="#FFFFFF"/>
                <circle cx="${iconX - 13}" cy="1264" r="4.5" fill="#F47285"/>
                <circle cx="${iconX}" cy="1264" r="4.5" fill="#F47285"/>
                <circle cx="${iconX + 13}" cy="1264" r="4.5" fill="#F47285"/>
                <text x="${iconX}" y="1334" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="23" font-weight="600" text-anchor="middle">578</text>

                <!-- Bookmark -->
                <path d="M${iconX - 26} 1384 H${iconX + 26} V1454 L${iconX} 1436 L${iconX - 26} 1454 Z" fill="#FFFFFF"/>
                <text x="${iconX}" y="1488" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="23" font-weight="600" text-anchor="middle">12.4K</text>

                <!-- Share Arrow -->
                <path d="M${iconX + 4} 1536 L${iconX + 36} 1564 L${iconX + 4} 1592 V1574 C${iconX - 18} 1574, ${iconX - 30} 1584, ${iconX - 36} 1598 C${iconX - 34} 1568, ${iconX - 20} 1552, ${iconX + 4} 1552 Z" fill="#FFFFFF"/>
                <text x="${iconX}" y="1628" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="23" font-weight="600" text-anchor="middle">578</text>

                <!-- Vinyl Record Disc -->
                <circle cx="${iconX}" cy="1740" r="44" fill="#222225" stroke="rgba(255,255,255,0.25)" stroke-width="3"/>
                <circle cx="${iconX}" cy="1740" r="16" fill="#FFD60A"/>

                <!-- Bottom Ad Copy & CTA -->
                <rect x="${left + 24}" y="${h - bottom + 36}" width="136" height="38" rx="8" fill="rgba(0,0,0,0.45)"/>
                <text x="${left + 92}" y="${h - bottom + 61}" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="20" font-weight="600" text-anchor="middle">Sponsored</text>

                <text x="${left + 24}" y="${h - bottom + 124}" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="34" font-weight="700">@openpartners</text>
                <text x="${left + 24}" y="${h - bottom + 174}" fill="rgba(255,255,255,0.92)" font-family="Poppins, sans-serif" font-size="26" font-weight="400">Your ad caption preview lives right here...</text>
                <text x="${left + 24}" y="${h - bottom + 214}" fill="rgba(255,255,255,0.92)" font-family="Poppins, sans-serif" font-size="26" font-weight="500">#openframe #paidmedia</text>

                <!-- TikTok Shop / Learn More CTA Pill -->
                <rect x="${left + 24}" y="${h - bottom + 255}" width="${w - left - right - stackW - 36}" height="86" rx="14" fill="#FE2C55"/>
                <text x="${left + 54}" y="${h - bottom + 308}" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="28" font-weight="600">Learn more</text>
                <text x="${w - right - stackW - 45}" y="${h - bottom + 308}" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="30" font-weight="600">&gt;</text>

                <text x="${left + 24}" y="${h - bottom + 392}" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="24" font-weight="400">♫ OpenFrame — Original Audio</text>

                <!-- Bottom App Navigation Tab Bar -->
                <rect x="0" y="${h - 150}" width="${w}" height="150" fill="rgba(0,0,0,0.58)"/>
                <text x="${w * 0.14}" y="${h - 75}" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="22" font-weight="600" text-anchor="middle">Home</text>
                <text x="${w * 0.32}" y="${h - 75}" fill="rgba(255,255,255,0.65)" font-family="Poppins, sans-serif" font-size="22" text-anchor="middle">Friends</text>
                <rect x="${w / 2 - 44}" y="${h - 112}" width="88" height="54" rx="14" fill="#FFFFFF"/>
                <text x="${w / 2}" y="${h - 74}" fill="#000000" font-family="Poppins, sans-serif" font-size="36" font-weight="700" text-anchor="middle">+</text>
                <text x="${w * 0.68}" y="${h - 75}" fill="rgba(255,255,255,0.65)" font-family="Poppins, sans-serif" font-size="22" text-anchor="middle">Inbox</text>
                <text x="${w * 0.86}" y="${h - 75}" fill="rgba(255,255,255,0.65)" font-family="Poppins, sans-serif" font-size="22" text-anchor="middle">Profile</text>
                <rect x="${w / 2 - 190}" y="${h - 24}" width="380" height="10" rx="5" fill="rgba(255,255,255,0.8)"/>
            `;
        } else if (ui === 'meta-reels') {
            const stackW = spec.rightStackWidth; // 135
            const stackTop = spec.rightStackTop; // 880
            const iconX = w - right - (stackW / 2) + 8;

            zonesHTML = `
                <rect x="${left}" y="0" width="${w - left - right}" height="${top}" fill="${zonePink}"/>
                <rect x="${left}" y="${h - bottom}" width="${w - left - right}" height="${bottom}" fill="${zonePink}"/>
                <rect x="${w - right - stackW}" y="${stackTop}" width="${stackW}" height="${h - bottom - stackTop}" rx="20" fill="${zonePink}"/>
                ${renderSideCropBars(w, h, left, right)}
                <path d="M${left} ${top} H${w - right} V${stackTop} H${w - right - stackW} V${h - bottom} H${left} Z" fill="none" stroke="${zoneStroke}" stroke-width="3" stroke-dasharray="12 8"/>
            `;

            nativeUI = `
                ${renderStatusBar(w)}
                <text x="${left + 32}" y="178" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="42" font-weight="700">Reels</text>
                <!-- Camera Icon Top Right -->
                <rect x="${w - right - 92}" y="142" width="58" height="44" rx="10" stroke="#FFFFFF" stroke-width="4" fill="none"/>
                <circle cx="${w - right - 63}" cy="164" r="11" stroke="#FFFFFF" stroke-width="3.5" fill="none"/>

                <!-- Right Engagement Column: Heart, Comment, Share, 3-dots, Audio -->
                <path d="M${iconX} 955 C${iconX - 16} 937, ${iconX - 42} 947, ${iconX - 38} 971 C${iconX - 34} 993, ${iconX} 1013, ${iconX} 1013 C${iconX} 1013, ${iconX + 34} 993, ${iconX + 38} 971 C${iconX + 42} 947, ${iconX + 16} 937, ${iconX} 955 Z" stroke="#FFFFFF" stroke-width="5" fill="none"/>
                <text x="${iconX}" y="1050" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="22" font-weight="600" text-anchor="middle">24.8K</text>

                <circle cx="${iconX}" cy="1125" r="31" stroke="#FFFFFF" stroke-width="5" fill="none"/>
                <text x="${iconX}" y="1192" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="22" font-weight="600" text-anchor="middle">342</text>

                <!-- Paper Plane Share -->
                <path d="M${iconX - 28} 1252 L${iconX + 30} 1252 L${iconX + 2} 1304 L${iconX - 6} 1274 Z" stroke="#FFFFFF" stroke-width="4.5" stroke-linejoin="round" fill="none"/>
                <text x="${iconX}" y="1340" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="22" font-weight="600" text-anchor="middle">1.2K</text>

                <!-- 3 Dots -->
                <circle cx="${iconX}" cy="1396" r="4.5" fill="#FFFFFF"/>
                <circle cx="${iconX}" cy="1414" r="4.5" fill="#FFFFFF"/>
                <circle cx="${iconX}" cy="1432" r="4.5" fill="#FFFFFF"/>

                <!-- Bottom Profile + Sponsored + CTA Banner -->
                <circle cx="${left + 64}" cy="${h - bottom + 92}" r="36" fill="#FFD60A" stroke="#FFFFFF" stroke-width="3"/>
                <text x="${left + 118}" y="${h - bottom + 86}" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="28" font-weight="600">openpartners</text>
                <rect x="${left + 335}" y="${h - bottom + 58}" width="124" height="38" rx="9" stroke="#FFFFFF" stroke-width="2.5" fill="none"/>
                <text x="${left + 397}" y="${h - bottom + 84}" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="21" font-weight="600" text-anchor="middle">Follow</text>
                <text x="${left + 118}" y="${h - bottom + 118}" fill="rgba(255,255,255,0.8)" font-family="Poppins, sans-serif" font-size="22">Sponsored</text>

                <!-- Reels CTA Card -->
                <rect x="${left + 28}" y="${h - bottom + 165}" width="${w - left - right - stackW - 24}" height="96" rx="18" fill="rgba(255, 255, 255, 0.22)" stroke="rgba(255,255,255,0.4)" stroke-width="2"/>
                <text x="${left + 58}" y="${h - bottom + 223}" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="28" font-weight="600">Learn more</text>
                <text x="${w - right - stackW - 42}" y="${h - bottom + 224}" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="30" font-weight="600">&gt;</text>

                <text x="${left + 28}" y="${h - bottom + 318}" fill="rgba(255,255,255,0.92)" font-family="Poppins, sans-serif" font-size="25">Ad headline &amp; primary copy preview... more</text>
                <text x="${left + 28}" y="${h - bottom + 372}" fill="rgba(255,255,255,0.85)" font-family="Poppins, sans-serif" font-size="23">♫ openpartners • Original audio</text>

                <!-- Audio Thumbnail Bottom Right -->
                <rect x="${iconX - 28}" y="${h - bottom + 332}" width="56" height="56" rx="12" fill="#222" stroke="#FFFFFF" stroke-width="3"/>

                <!-- IG Bottom Nav Bar -->
                <rect x="0" y="${h - 145}" width="${w}" height="145" fill="rgba(0,0,0,0.62)"/>
                <rect x="${w / 2 - 190}" y="${h - 24}" width="380" height="10" rx="5" fill="rgba(255,255,255,0.8)"/>
            `;
        } else if (ui === 'meta-stories') {
            zonesHTML = `
                <rect x="${left}" y="0" width="${w - left - right}" height="${top}" fill="${zonePink}"/>
                <rect x="${left}" y="${h - bottom}" width="${w - left - right}" height="${bottom}" fill="${zonePink}"/>
                ${renderSideCropBars(w, h, left, right)}
                <rect x="${left}" y="${top}" width="${w - left - right}" height="${h - top - bottom}" fill="none" stroke="${zoneStroke}" stroke-width="3" stroke-dasharray="12 8"/>
            `;

            nativeUI = `
                ${renderStatusBar(w)}
                <!-- Story Progress Segments -->
                <rect x="${left + 24}" y="112" width="${(w - left - right - 64) / 2}" height="7" rx="3.5" fill="#FFFFFF"/>
                <rect x="${w / 2 + 8}" y="112" width="${(w - left - right - 64) / 2}" height="7" rx="3.5" fill="rgba(255,255,255,0.38)"/>

                <!-- Profile Row -->
                <circle cx="${left + 64}" cy="178" r="36" fill="#FFD60A" stroke="#FFFFFF" stroke-width="3"/>
                <text x="${left + 118}" y="172" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="27" font-weight="600">openpartners</text>
                <text x="${left + 118}" y="204" fill="rgba(255,255,255,0.82)" font-family="Poppins, sans-serif" font-size="22">Sponsored</text>

                <!-- Top-Right 3-dots & Close X -->
                <circle cx="${w - right - 125}" cy="178" r="4" fill="#FFFFFF"/>
                <circle cx="${w - right - 110}" cy="178" r="4" fill="#FFFFFF"/>
                <circle cx="${w - right - 95}" cy="178" r="4" fill="#FFFFFF"/>
                <text x="${w - right - 46}" y="191" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="40" font-weight="400" text-anchor="middle">✕</text>

                <!-- Floating Story Link Sticker / CTA Pill -->
                <rect x="${w / 2 - 210}" y="${h - bottom + 54}" width="420" height="88" rx="44" fill="#FFFFFF"/>
                <text x="${w / 2}" y="${h - bottom + 109}" fill="#111111" font-family="Poppins, sans-serif" font-size="30" font-weight="600" text-anchor="middle">🔗 Learn more</text>

                <!-- Bottom Send Message Pill -->
                <rect x="${left + 28}" y="${h - 150}" width="${w - left - right - 200}" height="78" rx="39" stroke="rgba(255,255,255,0.65)" stroke-width="3" fill="none"/>
                <text x="${left + 66}" y="${h - 102}" fill="rgba(255,255,255,0.85)" font-family="Poppins, sans-serif" font-size="25">Send message...</text>
                <!-- Heart & Share -->
                <circle cx="${w - right - 122}" cy="${h - 111}" r="24" stroke="#FFFFFF" stroke-width="4" fill="none"/>
                <path d="M${w - right - 68} ${h - 128} L${w - right - 26} ${h - 128} L${w - right - 47} ${h - 90} Z" stroke="#FFFFFF" stroke-width="4" fill="none"/>
            `;
        } else if (ui === 'yt-shorts') {
            const iconX = w - (right / 2);

            zonesHTML = `
                <rect x="${left}" y="0" width="${w - left - right}" height="${top}" fill="${zonePink}"/>
                <rect x="${left}" y="${h - bottom}" width="${w - left - right}" height="${bottom}" fill="${zonePink}"/>
                <rect x="${w - right}" y="${top}" width="${right - 48}" height="${h - top - bottom}" fill="${zonePink}"/>
                ${renderSideCropBars(w, h, left, 48)}
                <rect x="${left}" y="${top}" width="${w - left - right}" height="${h - top - bottom}" fill="none" stroke="${zoneStroke}" stroke-width="3" stroke-dasharray="12 8"/>
            `;

            nativeUI = `
                ${renderStatusBar(w)}
                <text x="${left + 36}" y="178" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="38" font-weight="700">Shorts</text>
                <!-- Search & 3-Dot Menu -->
                <circle cx="${w - 155}" cy="164" r="20" stroke="#FFFFFF" stroke-width="4" fill="none"/>
                <line x1="${w - 140}" y1="179" x2="${w - 126}" y2="193" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round"/>
                <circle cx="${w - 82}" cy="150" r="4.5" fill="#FFFFFF"/>
                <circle cx="${w - 82}" cy="166" r="4.5" fill="#FFFFFF"/>
                <circle cx="${w - 82}" cy="182" r="4.5" fill="#FFFFFF"/>

                <!-- Right Column: Like, Dislike, Comment, Share, Remix -->
                <circle cx="${iconX}" cy="760" r="38" fill="rgba(0,0,0,0.38)"/>
                <text x="${iconX}" y="772" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="32" text-anchor="middle">👍</text>
                <text x="${iconX}" y="828" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="21" font-weight="600" text-anchor="middle">48K</text>

                <circle cx="${iconX}" cy="900" r="38" fill="rgba(0,0,0,0.38)"/>
                <text x="${iconX}" y="912" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="30" text-anchor="middle">👎</text>
                <text x="${iconX}" y="968" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="21" font-weight="600" text-anchor="middle">Dislike</text>

                <circle cx="${iconX}" cy="1045" r="38" fill="rgba(0,0,0,0.38)"/>
                <rect x="${iconX - 18}" y="1030" width="36" height="26" rx="6" fill="#FFFFFF"/>
                <text x="${iconX}" y="1113" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="21" font-weight="600" text-anchor="middle">412</text>

                <circle cx="${iconX}" cy="1190" r="38" fill="rgba(0,0,0,0.38)"/>
                <path d="M${iconX + 2} 1172 L${iconX + 22} 1190 L${iconX + 2} 1208 V1196 H${iconX - 18} V1184 H${iconX + 2} Z" fill="#FFFFFF"/>
                <text x="${iconX}" y="1258" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="21" font-weight="600" text-anchor="middle">Share</text>

                <!-- Bottom Channel + Subscribe + Sponsored CTA Card -->
                <circle cx="${left + 58}" cy="${h - bottom + 100}" r="34" fill="#FF0033"/>
                <text x="${left + 108}" y="${h - bottom + 110}" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="28" font-weight="600">@openpartners</text>
                <rect x="${left + 355}" y="${h - bottom + 72}" width="168" height="56" rx="28" fill="#FFFFFF"/>
                <text x="${left + 439}" y="${h - bottom + 108}" fill="#0F0F0F" font-family="Poppins, sans-serif" font-size="23" font-weight="600" text-anchor="middle">Subscribe</text>

                <text x="${left + 26}" y="${h - bottom + 185}" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="26" font-weight="500">Sponsored • open.partners</text>
                <text x="${left + 26}" y="${h - bottom + 230}" fill="rgba(255,255,255,0.9)" font-family="Poppins, sans-serif" font-size="25">Your Shorts ad title &amp; hook appear here...</text>

                <!-- YouTube Shorts Ad Pill Button -->
                <rect x="${left + 26}" y="${h - bottom + 275}" width="${w - left - right - 30}" height="90" rx="45" fill="#FFFFFF"/>
                <text x="${left + (w - left - right) / 2}" y="${h - bottom + 331}" fill="#0F0F0F" font-family="Poppins, sans-serif" font-size="28" font-weight="600" text-anchor="middle">Learn more</text>

                <!-- Bottom YT Tab Bar -->
                <rect x="0" y="${h - 145}" width="${w}" height="145" fill="rgba(15,15,15,0.82)"/>
                <rect x="0" y="${h - 148}" width="${w * 0.65}" height="5" fill="#FF0033"/>
                <text x="${w * 0.14}" y="${h - 72}" fill="rgba(255,255,255,0.7)" font-family="Poppins, sans-serif" font-size="21" text-anchor="middle">Home</text>
                <text x="${w * 0.32}" y="${h - 72}" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="21" font-weight="600" text-anchor="middle">Shorts</text>
                <circle cx="${w * 0.5}" cy="${h - 82}" r="28" stroke="#FFFFFF" stroke-width="3" fill="none"/>
                <text x="${w * 0.5}" y="${h - 71}" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="32" text-anchor="middle">+</text>
                <text x="${w * 0.68}" y="${h - 72}" fill="rgba(255,255,255,0.7)" font-family="Poppins, sans-serif" font-size="21" text-anchor="middle">Subs</text>
                <text x="${w * 0.86}" y="${h - 72}" fill="rgba(255,255,255,0.7)" font-family="Poppins, sans-serif" font-size="21" text-anchor="middle">You</text>
            `;
        } else if (ui === 'meta-feed' || ui === 'yt-square') {
            const isYT = ui === 'yt-square';
            zonesHTML = `
                <!-- Outer Guardrail Frame -->
                <rect x="0" y="0" width="${w}" height="${top}" fill="${zonePink}"/>
                <rect x="0" y="${h - bottom}" width="${w}" height="${bottom}" fill="${zonePink}"/>
                <rect x="0" y="${top}" width="${left}" height="${h - top - bottom}" fill="${zonePink}"/>
                <rect x="${w - right}" y="${top}" width="${right}" height="${h - top - bottom}" fill="${zonePink}"/>
                <rect x="${left}" y="${top}" width="${w - left - right}" height="${h - top - bottom}" fill="none" stroke="${zoneStroke}" stroke-width="3" stroke-dasharray="12 8"/>
            `;

            nativeUI = `
                <!-- Top Right Audio / Sponsored Tag -->
                <rect x="${w - right - 190}" y="${top + 20}" width="170" height="44" rx="22" fill="rgba(0,0,0,0.55)"/>
                <text x="${w - right - 105}" y="${top + 49}" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="20" font-weight="500" text-anchor="middle">Sponsored</text>

                <!-- Bottom Native In-Feed CTA Strip -->
                <rect x="0" y="${h - bottom}" width="${w}" height="${bottom}" fill="rgba(18, 18, 22, 0.72)"/>
                <text x="${left + 20}" y="${h - bottom + 54}" fill="rgba(255,255,255,0.72)" font-family="Poppins, sans-serif" font-size="21">open.partners</text>
                <text x="${left + 20}" y="${h - bottom + 94}" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="27" font-weight="600">${isYT ? 'Visit advertiser site' : 'Headline &amp; feed CTA overlay'}</text>

                <rect x="${w - right - 230}" y="${h - bottom / 2 - 34}" width="210" height="68" rx="${isYT ? 34 : 12}" fill="${isYT ? '#FFFFFF' : '#FFD60A'}"/>
                <text x="${w - right - 125}" y="${h - bottom / 2 + 9}" fill="#111111" font-family="Poppins, sans-serif" font-size="24" font-weight="600" text-anchor="middle">Learn more</text>
            `;
        } else if (ui === 'yt-instream') {
            zonesHTML = `
                <rect x="0" y="0" width="${w}" height="${top}" fill="${zonePink}"/>
                <rect x="0" y="${h - bottom}" width="${w}" height="${bottom}" fill="${zonePink}"/>
                <rect x="0" y="${top}" width="${left}" height="${h - top - bottom}" fill="rgba(229, 37, 42, 0.5)"/>
                <rect x="${w - right}" y="${top}" width="${right}" height="${h - top - bottom}" fill="rgba(229, 37, 42, 0.5)"/>
                <rect x="${left}" y="${top}" width="${w - left - right}" height="${h - top - bottom}" fill="none" stroke="${zoneStroke}" stroke-width="3" stroke-dasharray="14 10"/>
            `;

            nativeUI = `
                <!-- Top Left Sponsored Info -->
                <text x="${left + 28}" y="66" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="26" font-weight="600">Sponsored • 0:15 • open.partners ⓘ</text>

                <!-- Bottom-Left Advertiser Companion Card -->
                <rect x="${left + 24}" y="${h - bottom + 26}" width="520" height="116" rx="18" fill="rgba(15, 15, 18, 0.85)" stroke="rgba(255,255,255,0.22)" stroke-width="2"/>
                <circle cx="${left + 84}" cy="${h - bottom + 84}" r="36" fill="#FFD60A"/>
                <text x="${left + 138}" y="${h - bottom + 76}" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="25" font-weight="600">Open Partners</text>
                <text x="${left + 138}" y="${h - bottom + 108}" fill="rgba(255,255,255,0.72)" font-family="Poppins, sans-serif" font-size="20">open.partners</text>
                <rect x="${left + 356}" y="${h - bottom + 52}" width="164" height="64" rx="32" fill="#FFFFFF"/>
                <text x="${left + 438}" y="${h - bottom + 92}" fill="#0F0F0F" font-family="Poppins, sans-serif" font-size="22" font-weight="600" text-anchor="middle">Learn more</text>

                <!-- Bottom-Right Skip Ad Button -->
                <rect x="${w - right - 260}" y="${h - bottom + 42}" width="236" height="84" rx="42" fill="rgba(15, 15, 18, 0.88)" stroke="rgba(255,255,255,0.45)" stroke-width="2.5"/>
                <text x="${w - right - 142}" y="${h - bottom + 94}" fill="#FFFFFF" font-family="Poppins, sans-serif" font-size="28" font-weight="600" text-anchor="middle">Skip &gt;|</text>

                <!-- YouTube Red Progress Scrubber -->
                <rect x="0" y="${h - 24}" width="${w}" height="8" fill="rgba(255,255,255,0.3)"/>
                <rect x="0" y="${h - 24}" width="${w * 0.42}" height="8" fill="#FFCC00"/>
            `;
        }

        const svg = `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
            ${zonesHTML}
            ${nativeUI}
        </svg>`;

        return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    }

    // ---------------------------------------------------------
    // 4. CORE APP STATE & PREVIEW MANAGEMENT
    // ---------------------------------------------------------
    function updateFileStatus(fileName = null) {
        if (fileName) {
            fileStatusText.textContent = fileName;
            fileStatusText.style.color = 'var(--accent-yellow)';
        } else {
            fileStatusText.textContent = 'No file chosen yet';
            fileStatusText.style.color = 'var(--text-secondary)';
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
        const hasFormat = currentPlatform && currentFormat && currentFormat !== 'none' && OVERLAYS[currentPlatform]?.[currentFormat];
        const isVideo = mediaLoaded && userMediaElement && userMediaElement.tagName === 'VIDEO';

        videoControls.style.display = isVideo ? 'flex' : 'none';
        if (isVideo) {
            userMediaElement.play().catch(() => {});
            togglePlayPauseIcon(false);
        }

        // Update frame aspect ratio and native safezone overlay whenever a format is selected
        if (hasFormat) {
            const spec = OVERLAYS[currentPlatform][currentFormat];
            imageFrame.style.aspectRatio = spec.ratio;
            imageFrame.classList.toggle('is-landscape', spec.ratio === '16/9');

            safezoneOverlay.src = generateSafeZoneSVG(spec);
            safezoneOverlay.style.display = 'block';

            specBadge.textContent = spec.summary;
            specBadge.style.display = 'block';
        } else {
            imageFrame.style.aspectRatio = '1/1';
            imageFrame.classList.remove('is-landscape');
            safezoneOverlay.style.display = 'none';
            specBadge.style.display = 'none';
        }

        // Show uploaded media if available
        if (mediaLoaded && userMediaElement) {
            userMediaElement.style.display = 'block';
            initialPlaceholder.style.display = 'none';
        } else {
            // Hide center welcome text if an overlay is already active so user can inspect the empty safe zone cleanly
            initialPlaceholder.style.display = hasFormat ? 'none' : 'block';
        }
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
        specBadge.style.display = 'none';

        document.querySelectorAll('.platform-chip').forEach(chip => chip.classList.remove('selected'));
        formatSelect.innerHTML = '<option value="none">Select a placement...</option>';
        formatSelect.disabled = true;

        imageUpload.value = '';
        updateFileStatus();

        togglePlayPauseIcon(true);
        toggleMuteIcon(true);

        imageFrame.style.aspectRatio = '1/1';
        imageFrame.classList.remove('is-landscape');
        initialPlaceholder.style.display = 'block';
    }

    // ---------------------------------------------------------
    // 5. EVENT LISTENERS
    // ---------------------------------------------------------
    platformChips.addEventListener('click', (e) => {
        const target = e.target.closest('.platform-chip');
        if (!target) return;
        e.preventDefault();

        const platformKey = target.dataset.platform;

        document.querySelectorAll('.platform-chip').forEach(chip => chip.classList.remove('selected'));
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

            // Auto-select the first format for instant visual feedback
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
        const nextMuted = !userMediaElement.muted;
        userMediaElement.muted = nextMuted;
        toggleMuteIcon(nextMuted);
    });

    resetButton.addEventListener('click', resetEditor);

    resetEditor();
});
