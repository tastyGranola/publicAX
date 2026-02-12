import { useQuery } from '@tanstack/react-query';
import {
  fetchMissingData,
  fetchColumnStats,
  fetchDistribution,
  fetchCorrelationHeatmap,
  fetchTargetCorrelation,
  fetchBoxViolin,
  fetchFeatureGroupSummary
} from '../api/endpoints';

// Hook for missing data image (returns blob URL)
// NOTE: Blob URLs created by select transformer must be revoked in component useEffect cleanup to prevent memory leaks
export const useMissingData = (
  datasetId: string | null,
  nColumns: number,
  chartType: 'matrix' | 'bar' | 'heatmap',
  featureGroup?: string
) => {
  return useQuery({
    queryKey: ['eda', 'missing-data', datasetId, nColumns, chartType, featureGroup],
    queryFn: () => fetchMissingData({
      dataset_id: datasetId!,
      n_columns: nColumns,
      chart_type: chartType,
      feature_group: featureGroup,
    }),
    enabled: !!datasetId,
    staleTime: 5 * 60 * 1000,
    select: (blob) => URL.createObjectURL(blob),
  });
};

// Hook for column stats
export const useColumnStats = (datasetId: string | null, featureGroup?: string) => {
  return useQuery({
    queryKey: ['eda', 'column-stats', datasetId, featureGroup],
    queryFn: () => fetchColumnStats({ dataset_id: datasetId!, feature_group: featureGroup }),
    enabled: !!datasetId,
    staleTime: 5 * 60 * 1000,
  });
};

// Hook for single column distribution
export const useDistribution = (datasetId: string | null, column: string | null, splitByTarget: boolean = false) => {
  return useQuery({
    queryKey: ['eda', 'distribution', datasetId, column, splitByTarget],
    queryFn: () => fetchDistribution({ dataset_id: datasetId!, column: column!, split_by_target: splitByTarget }),
    enabled: !!datasetId && !!column,
    staleTime: 5 * 60 * 1000,
  });
};

// Hook for correlation heatmap image
export const useCorrelationHeatmap = (datasetId: string | null, featureGroup: string | undefined, method: string, threshold: number, targetColumn?: string) => {
  return useQuery({
    queryKey: ['eda', 'correlation-heatmap', datasetId, featureGroup, method, threshold, targetColumn],
    queryFn: () => fetchCorrelationHeatmap({ dataset_id: datasetId!, feature_group: featureGroup, method: method as any, threshold, target_column: targetColumn }),
    enabled: !!datasetId,
    staleTime: 5 * 60 * 1000,
    select: (blob) => URL.createObjectURL(blob),
  });
};

// Hook for target correlation bar chart image
export const useTargetCorrelation = (datasetId: string | null, featureGroup: string | undefined, method: string, targetColumn: string) => {
  return useQuery({
    queryKey: ['eda', 'target-correlation', datasetId, featureGroup, method, targetColumn],
    queryFn: () => fetchTargetCorrelation({ dataset_id: datasetId!, feature_group: featureGroup, method: method as any, threshold: 0, target_column: targetColumn }),
    enabled: !!datasetId && !!targetColumn,
    staleTime: 5 * 60 * 1000,
    select: (blob) => URL.createObjectURL(blob),
  });
};

// Hook for box/violin plot image
export const useBoxViolin = (datasetId: string | null, column: string | null, plotType: 'box' | 'violin', targetColumn?: string) => {
  return useQuery({
    queryKey: ['eda', 'box-violin', datasetId, column, plotType, targetColumn],
    queryFn: () => fetchBoxViolin({ dataset_id: datasetId!, column: column!, plot_type: plotType, target_column: targetColumn }),
    enabled: !!datasetId && !!column,
    staleTime: 5 * 60 * 1000,
    select: (blob) => URL.createObjectURL(blob),
  });
};

// Hook for feature group summary
export const useFeatureGroupSummary = (datasetId: string | null, featureGroup: string | null) => {
  return useQuery({
    queryKey: ['eda', 'feature-group-summary', datasetId, featureGroup],
    queryFn: () => fetchFeatureGroupSummary(datasetId!, featureGroup!),
    enabled: !!datasetId && !!featureGroup,
    staleTime: 5 * 60 * 1000,
  });
};
