function parseSRT(txt) {
  return txt
    .split(/\r?\n\r?\n/)
    .map(b => b.match(/(\d{2}:\d{2}:\d{2},\d{3}) --> (\d{2}:\d{2}:\d{2},\d{3})\r?\n([\s\S]*)/))
    .filter(Boolean)
    .map(m => ({
      start : toSeconds(m[1]),
      end   : toSeconds(m[2]),
      text  : m[3].replace(/\r?\n/g, ' ')
    }));
}

function toSeconds(ts) {
  const [h,m,s,ms] = ts.split(/[:,]/).map(Number);
  return h*3600 + m*60 + s + ms/1000;
}

function findYouTubeVideo() {
  // Try multiple selectors for YouTube video elements
  const selectors = [
    'video.html5-main-video',
    '#movie_player video',
    '.html5-main-video',
    'video'
  ];
  
  for (const selector of selectors) {
    const video = document.querySelector(selector);
    if (video) return video;
  }
  return null;
}

function findYouTubePlayerContainer() {
  // Try to find the YouTube player container
  const selectors = [
    '#movie_player',
    '.html5-video-player',
    '.ytp-pause-overlay'
  ];
  
  for (const selector of selectors) {
    const container = document.querySelector(selector);
    if (container) return container;
  }
  return null;
}

function injectCustomFont() {
  // Check if font is already loaded
  if (document.getElementById('custom-subtitle-font')) {
    return;
  }
  
  // Create and inject the font stylesheet
  const fontLink = document.createElement('link');
  fontLink.id = 'custom-subtitle-font';
  fontLink.rel = 'stylesheet';
  fontLink.href = 'https://fonts.googleapis.com/css2?family=Kantumruy+Pro:ital,wght@0,100..700;1,100..700&display=swap';
  document.head.appendChild(fontLink);
  
  // Add a style element for additional font settings
  const style = document.createElement('style');
  style.id = 'custom-subtitle-styles';
  style.textContent = `
    .custom-subtitle-overlay {
      font-family: 'Kantumruy Pro', 'Arial', 'Helvetica', sans-serif !important;
      font-weight: 500 !important;
      font-display: swap;
    }
  `;
  document.head.appendChild(style);
}

// Global variables to store event handlers for cleanup
let currentTimeUpdateHandler = null;
let currentSeekHandler = null;
let currentVideo = null;
let subtitlesActive = false;

window.injectSubtitles = function(srtText) {
  const subs = parseSRT(srtText);
  
  // Check if we're on YouTube
  const isYouTube = window.location.hostname.includes('youtube.com');
  
  let video, container;
  
  if (isYouTube) {
    video = findYouTubeVideo();
    container = findYouTubePlayerContainer();
    
    if (!video) {
      alert('YouTube video not found. Please make sure you are on a YouTube video page.');
      return;
    }
    
    if (!container) {
      container = video.parentElement;
    }
  } else {
    video = document.querySelector('video');
    container = video?.parentElement;
  }
  
  if (!video) { 
    alert('No video element found'); 
    return; 
  }

  // Clean up any existing subtitles first
  if (window.deactivateSubtitles) {
    window.deactivateSubtitles();
  }

  // Inject custom font
  injectCustomFont();

  // Remove existing subtitle overlay if present
  const existingOverlay = document.getElementById('custom-subtitle-overlay');
  if (existingOverlay) {
    existingOverlay.remove();
  }

  const div = document.createElement('div');
  div.id = 'custom-subtitle-overlay';
  div.className = 'custom-subtitle-overlay';
  
  Object.assign(div.style, {
    position : 'absolute',
    bottom   : isYouTube ? '60px' : '8%',
    left     : '50%',
    transform: 'translateX(-50%)',
    color    : '#fff',
    background : 'rgba(0,0,0,0.8)',
    padding  : '8px 16px',
    fontSize : isYouTube ? '18px' : 'calc(14px + 0.5vw)',
    pointerEvents : 'none',
    zIndex   : 999999,
    borderRadius: '4px',
    textAlign: 'center',
    maxWidth: '80%',
    wordWrap: 'break-word',
    fontFamily: "'Kantumruy Pro', 'Arial', 'Helvetica', sans-serif",
    fontWeight: '600',
    textShadow: '1px 1px 2px rgba(0,0,0,0.8)',
    lineHeight: '1.4',
    letterSpacing: '0.5px'
  });
  
  // Ensure container has relative positioning
  if (container && container.style.position !== 'relative') {
    container.style.position = 'relative';
  }
  
  container.appendChild(div);

  // Add time update listener
  const timeUpdateHandler = () => {
    if (!subtitlesActive) return; // Stop processing if subtitles are deactivated
    
    const t = video.currentTime;
    const sub = subs.find(s => t >= s.start && t <= s.end);
    div.textContent = sub ? sub.text : '';
    
    // Show/hide based on subtitle presence
    div.style.display = sub ? 'block' : 'none';
  };

  const seekHandler = () => {
    if (!subtitlesActive) return; // Stop processing if subtitles are deactivated
    timeUpdateHandler();
  };

  // Store references for cleanup
  currentTimeUpdateHandler = timeUpdateHandler;
  currentSeekHandler = seekHandler;
  currentVideo = video;
  subtitlesActive = true;

  video.addEventListener('timeupdate', timeUpdateHandler);
  video.addEventListener('seeked', seekHandler);
  
  // Initial call
  timeUpdateHandler();
  
  console.log('Custom subtitles injected successfully with Kantumruy Pro font!');
};

window.deactivateSubtitles = function() {
  // Deactivate subtitle processing
  subtitlesActive = false;
  
  // Remove subtitle overlay
  const overlay = document.getElementById('custom-subtitle-overlay');
  if (overlay) {
    overlay.remove();
  }
  
  // Remove event listeners
  if (currentVideo && currentTimeUpdateHandler) {
    currentVideo.removeEventListener('timeupdate', currentTimeUpdateHandler);
  }
  
  if (currentVideo && currentSeekHandler) {
    currentVideo.removeEventListener('seeked', currentSeekHandler);
  }
  
  // Clear references
  currentTimeUpdateHandler = null;
  currentSeekHandler = null;
  currentVideo = null;
  
  console.log('Custom subtitles deactivated successfully!');
};

// Function to check if subtitles are currently active
window.getSubtitleStatus = function() {
  return {
    active: subtitlesActive,
    hasOverlay: !!document.getElementById('custom-subtitle-overlay')
  };
};
