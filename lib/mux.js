import { createClient } from '@supabase/supabase-js';

// Mux Configuration - Get these from Mux Dashboard
const MUX_TOKEN_ID = process.env.MUX_TOKEN_ID;
const MUX_TOKEN_SECRET = process.env.MUX_TOKEN_SECRET;
const MUX_WEBHOOK_SECRET = process.env.MUX_WEBHOOK_SECRET;

// Mux Data API client
export const muxDataClient = createClient(
  'https://api.mux.com/data/v1',
  `${MUX_TOKEN_ID}:${MUX_TOKEN_SECRET}`,
  {
    headers: {
      'Content-Type': 'application/json',
    },
  }
);

// Mux Video API client (simulated - for video uploads)
export const muxVideoClient = {
  // Create a playback ID for a video
  createPlaybackId: async (videoId, options = {}) => {
    try {
      const response = await fetch(
        'https://api.mux.com/video/v1/assets/' + videoId + '/playback-ids',
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${MUX_TOKEN_ID}:${MUX_TOKEN_SECRET}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            policy: 'public', // or 'signed' for more control
            ...options,
          }),
        }
      );

      if (!response.ok) {
        throw new Error('Failed to create playback ID');
      }

      return await response.json();
    } catch (error) {
      console.error('Mux: Error creating playback ID:', error);
      throw error;
    }
  },

  // Create a new video asset
  createAsset: async (input, options = {}) => {
    try {
      const response = await fetch('https://api.mux.com/video/v1/assets', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${MUX_TOKEN_ID}:${MUX_TOKEN_SECRET}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          input: input,
          playback_policy: 'public',
          ...options,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to create Mux asset');
      }

      return await response.json();
    } catch (error) {
      console.error('Mux: Error creating asset:', error);
      throw error;
    }
  },

  // Get asset status
  getAsset: async (assetId) => {
    try {
      const response = await fetch(
        `https://api.mux.com/video/v1/assets/${assetId}`,
        {
          headers: {
            Authorization: `Bearer ${MUX_TOKEN_ID}:${MUX_TOKEN_SECRET}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error('Failed to get asset status');
      }

      return await response.json();
    } catch (error) {
      console.error('Mux: Error getting asset:', error);
      throw error;
    }
  },

  // Delete an asset
  deleteAsset: async (assetId) => {
    try {
      const response = await fetch(
        `https://api.mux.com/video/v1/assets/${assetId}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${MUX_TOKEN_ID}:${MUX_TOKEN_SECRET}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error('Failed to delete asset');
      }

      return await response.json();
    } catch (error) {
      console.error('Mux: Error deleting asset:', error);
      throw error;
    }
  },
};

// Mux Event Handler for webhooks
export const handleMuxWebhook = async (event) => {
  try {
    // Verify webhook signature (in production, verify against Mux webhook secret)
    const signature = event.headers.get('mux-signature');
    if (!signature) {
      console.error('Mux: Missing signature');
      return { success: false, error: 'Missing signature' };
    }

    const eventType = event.json.event_type;
    const assetId = event.json.data.id;

    console.log(`Mux Event: ${eventType}`, { assetId });

    switch (eventType) {
      case 'asset.ready':
        // Video is ready for playback
        console.log(`Mux: Asset ${assetId} is now ready`);
        break;

      case 'asset.deleted':
        // Video was deleted
        console.log(`Mux: Asset ${assetId} was deleted`);
        break;

      case 'asset.ready.waiting_for_text_tracks':
      case 'asset.ready.waiting_for_subtitles':
      case 'asset.ready.waiting_for_playback_id':
        // Waiting for additional content
        console.log(`Mux: Asset ${assetId} waiting for additional content`);
        break;

      default:
        console.log(`Mux: Unknown event type: ${eventType}`);
    }

    return { success: true };
  } catch (error) {
    console.error('Mux: Error handling webhook:', error);
    return { success: false, error: error.message };
  }
};

// Video Player Component Wrapper with Mux integration
export const MuxVideoPlayer = ({ videoUrl, assetId, ...props }) => {
  return (
    <VideoView
      source={{
        uri: videoUrl,
      }}
      style={styles.video}
      {...props}
    />
  );
};

// Helper functions for video management
export const videoHelpers = {
  // Generate a unique video ID
  generateVideoId: (exerciseId) => {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 9);
    return `${exerciseId}-${timestamp}-${random}`;
  },

  // Get playback URL for a video
  getPlaybackUrl: (assetId, playbackId) => {
    if (!playbackId) return null;
    return `https://stream.mux.com/${playbackId}.m3u8`;
  },

  // Get thumbnail URL for a video
  getThumbnailUrl: (assetId) => {
    return `https://image.mux.com/${assetId}/thumbnail.jpg`;
  },

  // Update exercise with video metadata
  updateExerciseWithVideo: async (exerciseId, muxData) => {
    try {
      const { supabase } = await import('./supabase');
      const { data, error } = await supabase
        .from('exercises')
        .update({
          video_url: muxData.playback_url,
          thumbnail_url: muxData.thumbnail_url,
          duration: muxData.duration,
        })
        .eq('id', exerciseId)
        .select();

      return { data, error };
    } catch (error) {
      console.error('Error updating exercise with video:', error);
      return { error };
    }
  },
};

// Mux Data Analytics helpers
export const muxAnalytics = {
  // Track video playback events
  trackPlay: async (userId, videoId, videoTitle) => {
    try {
      await fetch('https://api.mux.com/data/v1/events', {
        method: 'POST',
        headers: {
          Authorization: `Basic ${btoa(`${MUX_TOKEN_ID}:${MUX_TOKEN_SECRET}`)}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          event_type: 'play',
          user_id: userId,
          video_id: videoId,
          video_title: videoTitle,
          session_id: `${userId}-${Date.now()}`,
        }),
      });
    } catch (error) {
      console.error('Error tracking play event:', error);
    }
  },

  // Track video completion
  trackComplete: async (userId, videoId, videoTitle) => {
    try {
      await fetch('https://api.mux.com/data/v1/events', {
        method: 'POST',
        headers: {
          Authorization: `Basic ${btoa(`${MUX_TOKEN_ID}:${MUX_TOKEN_SECRET}`)}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          event_type: 'complete',
          user_id: userId,
          video_id: videoId,
          video_title: videoTitle,
        }),
      });
    } catch (error) {
      console.error('Error tracking complete event:', error);
    }
  },

  // Track video error
  trackError: async (userId, videoId, videoTitle, errorMessage) => {
    try {
      await fetch('https://api.mux.com/data/v1/events', {
        method: 'POST',
        headers: {
          Authorization: `Basic ${btoa(`${MUX_TOKEN_ID}:${MUX_TOKEN_SECRET}`)}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          event_type: 'error',
          user_id: userId,
          video_id: videoId,
          video_title: videoTitle,
          error_message: errorMessage,
        }),
      });
    } catch (error) {
      console.error('Error tracking error event:', error);
    }
  },
};