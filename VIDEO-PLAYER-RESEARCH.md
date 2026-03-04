# Video Player Library Research

**Date:** 2026-03-03  
**For:** The PT Pregnancy Companion App  
**Requirement:** Exercise video playback with good UX and caching

## Top Options Evaluated

### 1. **expo-video** ⭐ **RECOMMENDED**

**Why it's perfect for us:**
- **Official Expo library** — First-class Expo support, no ejecting needed
- **Video caching built-in** — Perfect for exercise videos that get replayed
- **Preloading support** — Load next video while current one plays (seamless transitions)
- **Thumbnail generation** — Generate preview thumbnails for exercise library
- **Picture-in-Picture** — Users can keep workout going while checking other apps
- **Modern API** — Hook-based (`useVideoPlayer`), clean architecture

**Key Features:**
```javascript
// Preloading support
const player1 = useVideoPlayer(video1Source);
const player2 = useVideoPlayer(video2Source); // Preloads while video1 plays

// Caching
const videoSource = {
  uri: 'https://mux.com/exercise-video.mp4',
  useCaching: true // Automatic caching
};

// Thumbnails for exercise library
await player.generateThumbnailsAsync([5, 15, 30]); // Generate at 5s, 15s, 30s
```

**Perfect for our use case:**
- Users replay exercise videos → caching saves bandwidth
- Smooth workout transitions → preloading prevents buffering
- Exercise library thumbnails → better UX
- Picture-in-Picture → multitasking during workouts

**Installation:**
```bash
npx expo install expo-video
```

---

### 2. **react-native-video**

**Pros:**
- Most mature community library (6+ years)
- Extensive customization options
- Large community, lots of resources

**Cons:**
- Requires bare workflow or custom development build for many features
- More complex setup with Expo
- No built-in caching (need custom solution)
- No built-in preloading
- More maintenance overhead

**Verdict:** Overkill for our needs, expo-video is simpler and better

---

### 3. **Video.js / Video-React**

**Cons:**
- Web-focused libraries
- Limited React Native support
- Would need react-native-webview wrapper
- Performance overhead
- Not ideal for mobile

**Verdict:** Skip — not designed for React Native

---

## Final Recommendation: **expo-video**

**Why expo-video wins:**

1. **Zero friction** — Native Expo integration, no ejecting
2. **Built for our use case** — Caching + preloading = perfect for exercise videos
3. **Modern API** — Hooks-based, follows React patterns
4. **Active development** — Expo team maintains it, regular updates
5. **Performance** — Native video players on iOS/Android
6. **Future-proof** — Expo's official solution, will get priority support

**Implementation Plan:**
1. Install `expo-video` ✅ (ready to go)
2. Create `VideoPlayer` component wrapper
3. Implement caching for exercise videos
4. Add preloading for smooth workout transitions
5. Generate thumbnails for exercise library

**Code example for our workout screen:**
```javascript
import { useVideoPlayer, VideoView } from 'expo-video';

export function ExercisePlayer({ exerciseVideo, nextVideo }) {
  // Current video with caching
  const player = useVideoPlayer({
    uri: exerciseVideo.url,
    useCaching: true
  });
  
  // Preload next video
  const nextPlayer = useVideoPlayer({
    uri: nextVideo?.url,
    useCaching: true
  });

  return (
    <VideoView
      player={player}
      style={styles.video}
      allowsPictureInPicture={true}
      onEnd={() => {
        // Smooth transition to next exercise
        setCurrentPlayer(nextPlayer);
      }}
    />
  );
}
```

## Next Steps
- [x] Research complete
- [ ] Create VideoPlayer wrapper component
- [ ] Implement exercise video playback
- [ ] Add video caching configuration
- [ ] Test preloading workflow