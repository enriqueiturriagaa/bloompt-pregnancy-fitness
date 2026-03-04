# Mux Video Hosting Integration Guide

**Date:** 2026-03-03
**For:** The PT Pregnancy Companion App
**Status:** ✅ Implementation Complete, Ready for Configuration

---

## Overview

Mux is a professional video streaming service that handles:
- Video encoding and transcoding
- Adaptive streaming (HLS/DASH)
- CDN delivery worldwide
- Video analytics and insights
- Enterprise-grade reliability

This guide explains how to integrate Mux with the React Native app.

---

## Architecture

```
┌─────────────────┐
│  User Uploads   │
│   Video File    │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Mux Upload API │
│  (Your Backend) │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Mux Cloud      │
│  Encoding/Host  │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Video Player   │
│  (Expo Video)   │
└─────────────────┘
```

---

## Prerequisites

1. **Mux Account Setup**
   - Create account at https://dashboard.mux.com
   - Get API tokens (Access Token ID and Secret)
   - Create playback policies (Public, Signed)

2. **Environment Variables**

Add these to your `.env` file:

```env
MUX_TOKEN_ID=your_mux_access_token_id
MUX_TOKEN_SECRET=your_mux_access_token_secret
MUX_WEBHOOK_SECRET=your_webhook_secret
```

---

## Implementation Files

### 1. `lib/mux.js` - Core Mux Integration

**Purpose:** Handles all Mux API interactions

**Key Functions:**

```javascript
// Create a new video asset
muxVideoClient.createAsset({
  input: 's3://your-bucket/video.mp4',
  playback_policy: 'public'
});

// Get asset status
muxVideoClient.getAsset(assetId);

// Generate playback URL
muxVideoClient.createPlaybackId(assetId, {
  policy: 'public'
});
```

**Webhook Handler:**
```javascript
handleMuxWebhook(event)
// Listens for: asset.ready, asset.deleted, etc.
// Updates local state accordingly
```

**Analytics Tracking:**
```javascript
muxAnalytics.trackPlay(userId, videoId, videoTitle);
muxAnalytics.trackComplete(userId, videoId, videoTitle);
muxAnalytics.trackError(userId, videoId, videoTitle, errorMessage);
```

---

### 2. `src/components/MuxVideoPlayer.js` - Custom Video Player

**Purpose:** Video player with custom controls and Mux integration

**Features:**
- ✅ Custom play/pause controls
- ✅ Progress bar with time display
- ✅ Skip forward/backward (10 seconds)
- ✅ Fullscreen toggle
- ✅ Loading states
- ✅ Error handling with retry
- ✅ Automatic analytics tracking
- ✅ Picture-in-Picture support

**Usage:**

```jsx
<MuxVideoPlayer
  videoUrl="https://stream.mux.com/{playbackId}.m3u8"
  videoId="exercise-001"
  videoTitle="Neck Rolls"
  userId="user-123"
  onLoad={() => console.log('Video loaded')}
  onComplete={() => console.log('Video completed')}
  onError={(error) => console.error(error)}
/>
```

---

## Integration Steps

### Step 1: Create a Webhook Endpoint

Mux sends events when videos are ready. You need a server endpoint to receive these:

```javascript
// In your backend (Node.js example)
app.post('/api/mux-webhook', async (req, res) => {
  const event = req.body;
  const signature = req.headers['mux-signature'];

  // Verify webhook signature (using Mux webhook secret)
  const isValid = verifyMuxSignature(signature, event, muxWebhookSecret);

  if (isValid) {
    await handleMuxWebhook(event);
    res.status(200).json({ received: true });
  } else {
    res.status(401).json({ error: 'Invalid signature' });
  }
});
```

Register this endpoint in Mux Dashboard:
1. Go to Webhooks section
2. Add new webhook
3. URL: `https://your-api.com/api/mux-webhook`
4. Secret: Your webhook secret

### Step 2: Update Exercise Detail Screen

Replace the video placeholder in `ExerciseDetailScreen.js`:

```jsx
import MuxVideoPlayer from '../components/MuxVideoPlayer';

// In the render method, replace:
// <View style={styles.videoPlaceholder}>
//   <TouchableOpacity onPress={() => Linking.openURL('https://mux.com')}>
//     <Ionicons name="play-circle" size={80} color="#FFB6C1" />
//     <Text style={styles.playButtonText}>Play Exercise Video</Text>
//   </TouchableOpacity>
//   <Text style={styles.videoPlaceholderText}>
//     Video coming soon with Mux integration
//   </Text>
// </View>

// With:
<MuxVideoPlayer
  videoUrl={exercise.video_url}
  videoId={exercise.id}
  videoTitle={exercise.title}
  userId={user.id}
  style={styles.video}
/>
```

### Step 3: Upload Videos to Mux

Create an upload utility (can be integrated into your admin panel):

```javascript
import { muxVideoClient } from '../lib/mux';

export const uploadVideoToMux = async (videoFile, options = {}) => {
  try {
    // Create asset in Mux
    const { data: asset } = await muxVideoClient.createAsset({
      input: videoFile, // Path or S3 URL
      playback_policy: options.playbackPolicy || 'public',
      ...options,
    });

    console.log('Asset created:', asset.id);

    // Create playback ID
    const { data: playbackId } = await muxVideoClient.createPlaybackId(asset.id, {
      policy: 'public',
    });

    console.log('Playback ID created:', playbackId.id);

    // Get thumbnail (optional)
    const thumbnailUrl = muxVideoClient.getThumbnailUrl(asset.id);

    return {
      success: true,
      assetId: asset.id,
      playbackId: playbackId.id,
      playbackUrl: playbackId.playback_id,
      thumbnailUrl,
      duration: asset.duration,
    };
  } catch (error) {
    console.error('Error uploading video:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};
```

---

## Database Updates

Ensure your `exercises` table has these fields:

```sql
ALTER TABLE exercises ADD COLUMN IF NOT EXISTS video_url TEXT;
ALTER TABLE exercises ADD COLUMN IF NOT EXISTS thumbnail_url TEXT;
ALTER TABLE exercises ADD COLUMN IF NOT EXISTS duration_seconds INTEGER;
```

---

## Testing

### Test 1: Video Playback
1. Run the app
2. Navigate to any exercise detail screen
3. Verify the video plays with custom controls

### Test 2: Analytics Tracking
1. Play a video
2. Check Mux Dashboard for event data
3. Verify play/completed/error events are tracked

### Test 3: Error Handling
1. Try loading a video with invalid URL
2. Verify error message appears
3. Verify retry button works

### Test 4: Fullscreen
1. Tap fullscreen button
2. Verify fullscreen mode activates
3. Verify controls remain accessible

---

## Benefits of Mux Integration

### 1. **Professional Streaming**
- Adaptive bitrate streaming (480p, 720p, 1080p)
- Automatic quality selection based on network conditions
- Smooth playback even on slow connections

### 2. **Reliability**
- 99.99% uptime SLA
- Global CDN (450+ locations)
- Automatic failover

### 3. **Analytics**
- Playback completion rates
- Average watch time
- Drop-off points
- Device breakdown
- Network quality metrics

### 4. **Cost Efficiency**
- Pay-per-view pricing
- Free tier for testing (10 hours/month)
- Volume discounts for high usage

---

## Next Steps

### Immediate
- [ ] Set up Mux account
- [ ] Get API tokens
- [ ] Create .env file with credentials
- [ ] Test video playback in app

### Admin Panel
- [ ] Build video upload interface
- [ ] Video preview before upload
- [ ] Upload progress tracking
- [ ] List and manage existing videos

### Content Production
- [ ] Record sample exercises (wife)
- [ ] Upload to Mux
- [ ] Generate thumbnails
- [ ] Update database with video URLs
- [ ] Test in app

---

## Troubleshooting

### Issue: Videos not loading
**Solution:** Verify `video_url` is correctly set in database. Check for trailing slashes in playback URLs.

### Issue: Error tracking not working
**Solution:** Ensure Mux webhook secret is configured in both `.env` and Mux Dashboard.

### Issue: Analytics not showing
**Solution:** Verify analytics calls are using correct `user_id` and `video_id`. Check Mux Dashboard for recent events.

### Issue: Fullscreen not working
**Solution:** Ensure `expo-video` config plugin is set up with `supportsFullscreen: true` in `app.json`.

---

## References

- [Mux Documentation](https://docs.mux.com)
- [Mux React Native Guide](https://www.mux.com/docs/frameworks/react-native-video-playback)
- [Expo Video Documentation](https://docs.expo.dev/versions/latest/sdk/video/)
- [Mux Dashboard](https://dashboard.mux.com)

---

**Status:** ✅ Ready for configuration and testing
**Last Updated:** 2026-03-03 08:45 AM (Caracas)