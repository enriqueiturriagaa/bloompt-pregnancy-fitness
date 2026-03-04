import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { useVideoPlayer, VideoView, useEvent } from 'expo-video';
import { Ionicons } from '@expo/vector-icons';
import { muxAnalytics } from '../lib/mux';
import { supabase } from '../lib/supabase';

const MuxVideoPlayer = ({
  videoUrl,
  videoId,
  videoTitle,
  userId,
  onLoad,
  onProgress,
  onComplete,
  onError,
  style,
  ...props
}) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [playbackError, setPlaybackError] = useState(null);
  const [hasError, setHasError] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showControls, setShowControls] = useState(true);

  // Initialize video player
  const player = useVideoPlayer(videoUrl, (player) => {
    player.loop = false;
    player.volume = 1.0;

    // Track play events
    player.playbackRate = 1.0;
  });

  // Listen to playing state changes
  const { isPlaying: isPlayingState } = useEvent(player, 'playingChange', {
    isPlaying: player.playing,
  });

  // Listen to status changes
  const { status } = useEvent(player, 'statusChange', {
    status: player.status,
  });

  // Track progress
  const { currentTime: currentTimeState } = useEvent(player, 'timeChange', {
    currentTime: player.currentTime,
  });

  // Update local state from events
  useEffect(() => {
    if (isPlayingState !== undefined) {
      setIsPlaying(isPlayingState);
    }

    if (currentTimeState !== undefined) {
      setCurrentTime(currentTimeState);
      onProgress?.(currentTimeState, duration);
    }

    if (status === 'ready') {
      setLoading(false);
      setHasError(false);
      setError(null);
      setPlaybackError(null);

      // Get duration
      setDuration(player.duration);

      // Track play event
      if (videoId) {
        muxAnalytics.trackPlay(userId, videoId, videoTitle);
      }

      onLoad?.();

      // Auto-play when ready
      player.play();
    }

    if (status === 'error') {
      setLoading(false);
      setHasError(true);
      const errorMsg = 'Video playback error. Please try again.';

      if (videoId) {
        muxAnalytics.trackError(userId, videoId, videoTitle, errorMsg);
      }

      setError(errorMsg);
      setPlaybackError(errorMsg);
      onError?.(errorMsg);
    }

    if (status === 'playing') {
      setIsPlaying(true);
    }

    if (status === 'paused') {
      setIsPlaying(false);
    }

    if (status === 'ended') {
      setIsPlaying(false);
      if (onComplete) {
        onComplete();
      }
      // Track complete event
      if (videoId) {
        muxAnalytics.trackComplete(userId, videoId, videoTitle);
      }
    }
  }, [status, player, videoId, videoTitle, userId, onLoad, onProgress, onComplete, onError]);

  // Format time
  const formatTime = (time) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  // Toggle play/pause
  const togglePlay = () => {
    if (isPlayingState !== undefined) {
      if (isPlayingState) {
        player.pause();
      } else {
        player.play();
      }
    }
  };

  // Seek to position
  const seek = (time) => {
    player.currentTime = time;
  };

  // Skip forward/backward
  const skip = (seconds) => {
    seek(player.currentTime + seconds);
  };

  // Show controls
  const toggleControls = () => {
    setShowControls(!showControls);
  };

  // Handle load error
  useEffect(() => {
    if (hasError) {
      Alert.alert(
        'Video Error',
        'Could not load the video. Please check your internet connection and try again.',
        [{ text: 'OK' }]
      );
    }
  }, [hasError]);

  if (loading) {
    return (
      <View style={[styles.container, style]}>
        <View style={styles.loadingContainer}>
          <Ionicons name="spinner" size={50} color="#FFB6C1" />
          <Text style={styles.loadingText}>Loading video...</Text>
        </View>
      </View>
    );
  }

  if (error || playbackError) {
    return (
      <View style={[styles.container, style]}>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle" size={50} color="#FF6B6B" />
          <Text style={styles.errorText}>{error || playbackError}</Text>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={() => {
              setPlaybackError(null);
              setError(null);
              setHasError(false);
            }}
          >
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, style]}>
      {/* Video View */}
      <VideoView
        player={player}
        style={styles.video}
        {...props}
        nativeControls={false}
        allowsFullscreen={true}
        allowsPictureInPicture={true}
      />

      {/* Custom Controls */}
      <View
        style={[
          styles.controlsContainer,
          showControls && styles.controlsVisible,
        ]}
      >
        {/* Progress Bar */}
        <View style={styles.progressContainer}>
          <View style={styles.progressBarBg}>
            <View
              style={[
                styles.progressBarFill,
                { width: `${(currentTime / duration) * 100}%` },
              ]}
            />
          </View>
          <Text style={styles.timeText}>
            {formatTime(currentTime)} / {formatTime(duration)}
          </Text>
        </View>

        {/* Control Buttons */}
        <View style={styles.controlButtons}>
          <TouchableOpacity onPress={togglePlay} style={styles.controlButton}>
            <Ionicons
              name={isPlaying ? 'pause' : 'play'}
              size={32}
              color="#fff"
            />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => skip(-10)}
            style={styles.controlButton}
          >
            <Ionicons name="play-skip-back" size={28} color="#fff" />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => skip(10)}
            style={styles.controlButton}
          >
            <Ionicons name="play-skip-forward" size={28} color="#fff" />
          </TouchableOpacity>
        </View>

        {/* Fullscreen Button */}
        <TouchableOpacity onPress={toggleControls} style={styles.fullscreenButton}>
          <Ionicons name="contract" size={24} color="#fff" />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    aspectRatio: 16 / 9,
    backgroundColor: '#000',
    borderRadius: 12,
    overflow: 'hidden',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#fff',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
    padding: 20,
  },
  errorText: {
    marginTop: 16,
    fontSize: 16,
    color: '#FF6B6B',
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 20,
    paddingVertical: 12,
    paddingHorizontal: 24,
    backgroundColor: '#FFB6C1',
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  video: {
    width: '100%',
    height: '100%',
  },
  controlsContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    padding: 16,
    paddingBottom: 24,
    opacity: 0,
    transition: 'opacity 0.3s',
  },
  controlsVisible: {
    opacity: 1,
  },
  progressContainer: {
    marginBottom: 16,
  },
  progressBarBg: {
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#FFB6C1',
  },
  timeText: {
    color: '#fff',
    fontSize: 12,
    marginTop: 8,
    textAlign: 'center',
  },
  controlButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
  },
  controlButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullscreenButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default MuxVideoPlayer;