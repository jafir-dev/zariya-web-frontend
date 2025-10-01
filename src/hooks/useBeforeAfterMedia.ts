'use client';

import { useState, useEffect, useCallback } from 'react';
import { beforeAfterMediaService, MediaFile, BeforeAfterMediaSummary } from '@/lib/services/beforeAfterMedia.service';

interface UseBeforeAfterMediaProps {
  ticketId: string;
  autoLoad?: boolean;
}

interface UseBeforeAfterMediaReturn {
  // Data
  beforeMedia: MediaFile[];
  afterMedia: MediaFile[];
  summary: BeforeAfterMediaSummary | null;

  // Loading states
  loadingBefore: boolean;
  loadingAfter: boolean;
  loadingSummary: boolean;
  uploading: boolean;

  // Errors
  beforeError: string | null;
  afterError: string | null;
  summaryError: string | null;
  uploadError: string | null;

  // Actions
  loadBeforeMedia: () => Promise<void>;
  loadAfterMedia: () => Promise<void>;
  loadSummary: () => Promise<void>;
  uploadBeforeMedia: (files: FileList, metadata?: any) => Promise<boolean>;
  uploadAfterMedia: (files: FileList, metadata?: any) => Promise<boolean>;
  associateMedia: (mediaFileIds: string[], mediaType: 'before' | 'after') => Promise<boolean>;
  updateMetadata: (mediaFileId: string, metadata: any) => Promise<boolean>;
  refreshAll: () => Promise<void>;
  clearErrors: () => void;
}

export function useBeforeAfterMedia({
  ticketId,
  autoLoad = true,
}: UseBeforeAfterMediaProps): UseBeforeAfterMediaReturn {
  // Data states
  const [beforeMedia, setBeforeMedia] = useState<MediaFile[]>([]);
  const [afterMedia, setAfterMedia] = useState<MediaFile[]>([]);
  const [summary, setSummary] = useState<BeforeAfterMediaSummary | null>(null);

  // Loading states
  const [loadingBefore, setLoadingBefore] = useState(false);
  const [loadingAfter, setLoadingAfter] = useState(false);
  const [loadingSummary, setLoadingSummary] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Error states
  const [beforeError, setBeforeError] = useState<string | null>(null);
  const [afterError, setAfterError] = useState<string | null>(null);
  const [summaryError, setSummaryError] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Clear all errors
  const clearErrors = useCallback(() => {
    setBeforeError(null);
    setAfterError(null);
    setSummaryError(null);
    setUploadError(null);
  }, []);

  // Load before media
  const loadBeforeMedia = useCallback(async () => {
    setLoadingBefore(true);
    setBeforeError(null);

    try {
      const result = await beforeAfterMediaService.getBeforeMedia(ticketId);
      setBeforeMedia(result.files);
    } catch (error) {
      setBeforeError(error instanceof Error ? error.message : 'Failed to load before media');
      console.error('Error loading before media:', error);
    } finally {
      setLoadingBefore(false);
    }
  }, [ticketId]);

  // Load after media
  const loadAfterMedia = useCallback(async () => {
    setLoadingAfter(true);
    setAfterError(null);

    try {
      const result = await beforeAfterMediaService.getAfterMedia(ticketId);
      setAfterMedia(result.files);
    } catch (error) {
      setAfterError(error instanceof Error ? error.message : 'Failed to load after media');
      console.error('Error loading after media:', error);
    } finally {
      setLoadingAfter(false);
    }
  }, [ticketId]);

  // Load summary
  const loadSummary = useCallback(async () => {
    setLoadingSummary(true);
    setSummaryError(null);

    try {
      const result = await beforeAfterMediaService.getBeforeAfterSummary(ticketId);
      setSummary(result);
    } catch (error) {
      setSummaryError(error instanceof Error ? error.message : 'Failed to load media summary');
      console.error('Error loading media summary:', error);
    } finally {
      setLoadingSummary(false);
    }
  }, [ticketId]);

  // Upload before media
  const uploadBeforeMedia = useCallback(async (
    files: FileList,
    metadata?: any
  ): Promise<boolean> => {
    setUploading(true);
    setUploadError(null);

    try {
      // Validate files
      const validation = beforeAfterMediaService.validateBeforeAfterUpload(
        files,
        'before',
        beforeMedia.length
      );

      if (!validation.isValid) {
        setUploadError(validation.errors.join(', '));
        return false;
      }

      // Upload each file
      const uploadPromises = Array.from(files).map(file =>
        beforeAfterMediaService.uploadBeforeMedia(ticketId, file, metadata)
      );

      const results = await Promise.all(uploadPromises);
      const failedUploads = results.filter(result => !result.success);

      if (failedUploads.length > 0) {
        setUploadError(
          `Failed to upload ${failedUploads.length} file(s): ${failedUploads.map(f => f.message).join(', ')}`
        );
        return false;
      }

      // Refresh data
      await loadBeforeMedia();
      await loadSummary();

      return true;
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : 'Failed to upload before media');
      console.error('Error uploading before media:', error);
      return false;
    } finally {
      setUploading(false);
    }
  }, [ticketId, beforeMedia.length, loadBeforeMedia, loadSummary]);

  // Upload after media
  const uploadAfterMedia = useCallback(async (
    files: FileList,
    metadata?: any
  ): Promise<boolean> => {
    setUploading(true);
    setUploadError(null);

    try {
      // Validate files
      const validation = beforeAfterMediaService.validateBeforeAfterUpload(
        files,
        'after',
        beforeMedia.length
      );

      if (!validation.isValid) {
        setUploadError(validation.errors.join(', '));
        return false;
      }

      // Upload each file
      const uploadPromises = Array.from(files).map(file =>
        beforeAfterMediaService.uploadAfterMedia(ticketId, file, metadata)
      );

      const results = await Promise.all(uploadPromises);
      const failedUploads = results.filter(result => !result.success);

      if (failedUploads.length > 0) {
        setUploadError(
          `Failed to upload ${failedUploads.length} file(s): ${failedUploads.map(f => f.message).join(', ')}`
        );
        return false;
      }

      // Refresh data
      await loadAfterMedia();
      await loadSummary();

      return true;
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : 'Failed to upload after media');
      console.error('Error uploading after media:', error);
      return false;
    } finally {
      setUploading(false);
    }
  }, [ticketId, beforeMedia.length, loadAfterMedia, loadSummary]);

  // Associate media files
  const associateMedia = useCallback(async (
    mediaFileIds: string[],
    mediaType: 'before' | 'after'
  ): Promise<boolean> => {
    setUploading(true);
    setUploadError(null);

    try {
      const result = await beforeAfterMediaService.associateBeforeAfterMedia(
        ticketId,
        mediaFileIds,
        mediaType
      );

      if (!result.success) {
        setUploadError(result.message);
        return false;
      }

      // Refresh data
      if (mediaType === 'before') {
        await loadBeforeMedia();
      } else {
        await loadAfterMedia();
      }
      await loadSummary();

      return true;
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : 'Failed to associate media');
      console.error('Error associating media:', error);
      return false;
    } finally {
      setUploading(false);
    }
  }, [ticketId, loadBeforeMedia, loadAfterMedia, loadSummary]);

  // Update metadata
  const updateMetadata = useCallback(async (
    mediaFileId: string,
    metadata: any
  ): Promise<boolean> => {
    setUploading(true);
    setUploadError(null);

    try {
      const result = await beforeAfterMediaService.updateMediaMetadata(
        ticketId,
        mediaFileId,
        metadata
      );

      if (!result.success) {
        setUploadError(result.message);
        return false;
      }

      // Refresh data
      await loadBeforeMedia();
      await loadAfterMedia();
      await loadSummary();

      return true;
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : 'Failed to update metadata');
      console.error('Error updating metadata:', error);
      return false;
    } finally {
      setUploading(false);
    }
  }, [ticketId, loadBeforeMedia, loadAfterMedia, loadSummary]);

  // Refresh all data
  const refreshAll = useCallback(async () => {
    clearErrors();
    await Promise.all([
      loadBeforeMedia(),
      loadAfterMedia(),
      loadSummary(),
    ]);
  }, [clearErrors, loadBeforeMedia, loadAfterMedia, loadSummary]);

  // Auto-load data if enabled
  useEffect(() => {
    if (autoLoad && ticketId) {
      refreshAll();
    }
  }, [autoLoad, ticketId, refreshAll]);

  return {
    // Data
    beforeMedia,
    afterMedia,
    summary,

    // Loading states
    loadingBefore,
    loadingAfter,
    loadingSummary,
    uploading,

    // Errors
    beforeError,
    afterError,
    summaryError,
    uploadError,

    // Actions
    loadBeforeMedia,
    loadAfterMedia,
    loadSummary,
    uploadBeforeMedia,
    uploadAfterMedia,
    associateMedia,
    updateMetadata,
    refreshAll,
    clearErrors,
  };
}