import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  loadDataset,
  configureDataset,
  getDatasetSummary,
  getColumnPrefixes,
} from '../api/endpoints';
import type { DataLoadRequest, DataConfigRequest } from '../types/api';
import { useDataPipelineContext } from '../contexts/DataPipelineContext';

/**
 * Hook for fetching dataset summary (only after configuration)
 */
export const useDatasetSummary = (datasetId: string | null, isConfigured: boolean) => {
  return useQuery({
    queryKey: ['dataset-summary', datasetId],
    queryFn: () => getDatasetSummary(datasetId!),
    enabled: !!datasetId && isConfigured,
    staleTime: Infinity,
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
 * Combined hook providing all data pipeline functionality.
 * State is stored in DataPipelineContext so it survives page navigation.
 */
export const useDataPipeline = () => {
  const {
    datasetId,
    setDatasetId,
    isConfigured,
    setIsConfigured,
    loadData,
    setLoadData,
    configData,
    setConfigData,
  } = useDataPipelineContext();

  const queryClient = useQueryClient();

  const loadMutation = useMutation({
    mutationFn: (request: DataLoadRequest) => loadDataset(request),
    onSuccess: (data) => {
      setDatasetId(data.dataset_id);
      setLoadData(data);
      setIsConfigured(false);
      setConfigData(null);
    },
  });

  const configureMutation = useMutation({
    mutationFn: (config: DataConfigRequest) => configureDataset(datasetId!, config),
    onSuccess: (data) => {
      setIsConfigured(true);
      setConfigData(data);
      queryClient.invalidateQueries({ queryKey: ['dataset-summary', datasetId] });
    },
  });

  const summaryQuery = useDatasetSummary(datasetId, isConfigured);
  const prefixesQuery = useColumnPrefixes(datasetId);

  return {
    // State
    datasetId,
    isConfigured,

    // Load mutation
    loadDataset: loadMutation.mutate,
    isLoading: loadMutation.isPending,
    loadError: loadMutation.error,
    loadData,

    // Configure mutation
    configureDataset: configureMutation.mutate,
    isConfiguring: configureMutation.isPending,
    configError: configureMutation.error,
    configData,

    // Summary query
    summary: summaryQuery.data,
    isSummaryLoading: summaryQuery.isLoading,
    summaryError: summaryQuery.error,

    // Prefixes query
    prefixes: prefixesQuery.data,
    isPrefixesLoading: prefixesQuery.isLoading,
    prefixesError: prefixesQuery.error,
  };
};
