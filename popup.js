// Helper function to show status messages
function showStatus(type, message) {
  const statusContainer = document.getElementById('status');
  const successMessage = document.getElementById('successMessage');
  const errorMessage = document.getElementById('errorMessage');
  const loadingMessage = document.getElementById('loadingMessage');
  
  // Hide all messages first
  successMessage.style.display = 'none';
  errorMessage.style.display = 'none';
  loadingMessage.style.display = 'none';
  
  // Show the appropriate message
  statusContainer.style.display = '';
  
  switch(type) {
    case 'success':
      document.getElementById('successText').textContent = message;
      successMessage.style.display = '';
      break;
    case 'error':
      document.getElementById('errorText').textContent = message;
      errorMessage.style.display = '';
      break;
    case 'loading':
      document.getElementById('loadingText').textContent = message;
      loadingMessage.style.display = '';
      break;
  }
}

// Add drag and drop functionality
function setupDragAndDrop() {
  const dropZone = document.querySelector('label[for="srtFile"]');
  const fileInput = document.getElementById('srtFile');
  
  ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
    dropZone.addEventListener(eventName, preventDefaults, false);
  });
  
  function preventDefaults(e) {
    e.preventDefault();
    e.stopPropagation();
  }
  
  ['dragenter', 'dragover'].forEach(eventName => {
    dropZone.addEventListener(eventName, highlight, false);
  });
  
  ['dragleave', 'drop'].forEach(eventName => {
    dropZone.addEventListener(eventName, unhighlight, false);
  });
  
  function highlight(e) {
    dropZone.style.borderColor = '#60a5fa'; // blue-400
    dropZone.style.backgroundColor = '#eff6ff'; // blue-50
  }
  
  function unhighlight(e) {
    dropZone.style.borderColor = '#d1d5db'; // gray-300 (default)
    dropZone.style.backgroundColor = 'white';
  }
  
  dropZone.addEventListener('drop', handleDrop, false);
  
  function handleDrop(e) {
    const dt = e.dataTransfer;
    const files = dt.files;
    
    if (files.length > 0) {
      fileInput.files = files;
      handleFileUpload(files[0]);
    }
  }
}

// Handle file upload
function handleFileUpload(file) {
  if (!file) return;
  
  // Validate file type
  if (!file.name.toLowerCase().endsWith('.srt')) {
    showStatus('error', 'Please select a valid SRT file.');
    return;
  }
  
  const reader = new FileReader();
  
  reader.onload = function() {
    const srtText = reader.result;
    
    // Show loading status
    showStatus('loading', 'Injecting subtitles into the video...');
    
    chrome.tabs.query({ active: true, currentWindow: true }, ([tab]) => {
      chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: (srt) => {
          if (window.injectSubtitles) {
            window.injectSubtitles(srt);
            return { success: true, message: 'Subtitles injected successfully!' };
          } else {
            return { success: false, message: 'Extension not loaded on this page. Please refresh the page.' };
          }
        },
        args: [srtText]
      }, (results) => {
        if (chrome.runtime.lastError) {
          showStatus('error', 'Error: ' + chrome.runtime.lastError.message);
        } else if (results && results[0] && results[0].result) {
          const result = results[0].result;
          if (result.success) {
            showStatus('success', result.message);
          } else {
            showStatus('error', result.message);
          }
        } else {
          showStatus('success', 'Subtitles injected successfully!');
        }
      });
    });
  };
  
  reader.onerror = function() {
    showStatus('error', 'Error reading file. Please try again.');
  };
  
  reader.readAsText(file);
}

// Initialize the popup
document.addEventListener('DOMContentLoaded', function() {
  // Setup drag and drop
  setupDragAndDrop();
  
  // Handle file input change
  document.getElementById('srtFile').addEventListener('change', function() {
    const file = this.files[0];
    if (file) {
      handleFileUpload(file);
    }
  });
  
  // Add some visual feedback for the upload area
  const uploadLabel = document.querySelector('label[for="srtFile"]');
  uploadLabel.addEventListener('click', function() {
    // Add a brief visual feedback
    this.style.transform = 'scale(0.95)';
    setTimeout(() => {
      this.style.transform = '';
    }, 150);
  });
});
