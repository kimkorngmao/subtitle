# Subtitle Extension

A browser extension that lets you add custom subtitles to any video on the web, including YouTube videos.

## What it does

This extension takes SRT subtitle files and overlays them on video players. It works on YouTube and other video sites. You upload an SRT file through the extension popup, and the subtitles appear on the video in real time.

## How to use

1. Install the extension in your browser
2. Go to any video page (YouTube works great)
3. Click the extension icon in your toolbar
4. Upload an SRT file by clicking the upload area or dragging and dropping
5. The subtitles will appear on the video automatically

The extension injects the subtitles directly into the video player. They show up at the bottom of the video with a dark background for readability.

## Features

- Works on YouTube and other video sites
- Supports standard SRT subtitle format
- Drag and drop file upload
- Real time subtitle synchronization
- Clean, readable subtitle display
- No need to modify video files

## Technical details

The extension uses content scripts to inject subtitle overlays into video players. It parses SRT files and syncs the text with video playback time. The subtitles are positioned above video controls on YouTube and at the bottom on other sites.

## File format

Only SRT files are supported. These are standard subtitle files with timestamps and text. Most subtitle download sites provide SRT format.

## Browser compatibility

Works on Chrome and other Chromium based browsers that support Manifest V3 extensions.

## Installation

1. Download the extension files
2. Open Chrome and go to `chrome://extensions/`
3. Enable "Developer mode"
4. Click "Load unpacked" and select the extension folder
5. The extension icon should appear in your toolbar

That's it. The extension is ready to use on any video page. 