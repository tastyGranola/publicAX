import { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import {
  loadDataset,
  configureDataset,
  getDatasetSummary,
  getColumnPrefixes,
} from '../api/endpoints';
import type {
  DataLoadRequest,
  DataConfigRequest,
  DataLoadResponse,
  DataConfigResponse,
} from '../types/api';

/**
 * Hook for loading a dataset
 */
export const useLoadDataset = (onSuccess?: (data: DataLoadResponse) => void) => {
  return useMutation({
    mutationFn: (request: DataLoadRequest) => loadDataset(request),
    onSuccess,
  });
};

/**
 * Hook for configuring a dataset
 */
export const useConfigureDataset = (
  datasetId: string,
  onSuccess?: (data: DataConfigResponse) => void
) => {
  return useMutation({
    mutationFn: (config: DataConfigRequest) => configureDataset(datasetId, config),
    onSuccess,
  });
};

/**
 * Hook for fetching dataset summary
 */
export const useDatasetSummary = (datasetId: string | null) => {
  return useQuery({
    queryKey: ['dataset-summary', datasetId],
    queryFn: () => getDatasetSummary(datasetId!),
    enabled: !!datasetId,
    staleTime: Infinity, // Dataset doesn't change unless re-configured
  });
};

/**
 * Hook for fetching column prefixes
 */
export const useColumnPrefixes = (datasetId: string | null) => {
  return useQuery({
    queryKey: ['column-prefixes', datasetId],
    queryFn: () => getColumnPrefixes(datasetId!),
    enabled: !!datasetId,
    staleTime: Infinity,
  });
};

/**
 * Combined hook providing all data pipeline functionality
 */
export const useDataPipeline = () => {
  const [datasetId, setDatasetId] = useState<string | null>(null);
  const [isConfigured, setIsConfigured] = useState(false);

  const loadMutation = useLoadDataset((data) => {
    setDatasetId(data.dataset_id);
    setIsConfigured(false);
  });

  const configureMutation = useConfigureDataset(
    datasetId!,
    () => {
      setIsConfigured(true);
    }
  );

  const summaryQuery = useDatasetSummary(datasetId);
  const prefixesQuery = useColumnPrefixes(datasetId);

  return {
    // State
    datasetId,
    isConfigured,

    // Load mutation
    loadDataset: loadMutation.mutate,
    isLoading: loadMutation.isPending,
    loadError: loadMutation.error,
    loadData: loadMutation.data,

    // Configure mutation
    configureDataset: configureMutation.mutate,
    isConfiguring: configureMutation.isPending,
    configError: configureMutation.error,
    configData: configureMutation.data,

    // Summary query
    summary: summaryQuery.data,
    isSummaryLoading: summaryQuery.isLoading,
    summaryError: summaryQuery.error,
    refetchSummary: summaryQuery.refetch,

    // Prefixes query
    prefixes: prefixesQuery.data,
    isPrefixesLoading: prefixesQuery.isLoading,
    prefixesError: prefixesQuery.error,
  };
};
