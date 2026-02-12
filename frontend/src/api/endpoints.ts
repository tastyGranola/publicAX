import apiClient from './client';
import type {
  DataLoadRequest,
  DataLoadResponse,
  DataConfigRequest,
  DataConfigResponse,
  DataSummaryResponse,
  CodebookResponse,
  MissingDataRequest,
  ColumnStatsRequest,
  ColumnStatsResponse,
  DistributionRequest,
  DistributionData,
  CorrelationRequest,
  BoxViolinRequest,
  FeatureGroupSummary,
} from '../types/api';

export const loadDataset = async (
  request: DataLoadRequest
): Promise<DataLoadResponse> => {
  const response = await apiClient.post<DataLoadResponse>('/data/load', request);
  return response.data;
};

export const configureDataset = async (
  datasetId: string,
  config: DataConfigRequest
): Promise<DataConfigResponse> => {
  const response = await apiClient.post<DataConfigResponse>(
    `/data/${datasetId}/configure`,
    config
  );
  return response.data;
};

export const getDatasetSummary = async (
  datasetId: string
): Promise<DataSummaryResponse> => {
  const response = await apiClient.get<DataSummaryResponse>(
    `/data/${datasetId}/summary`
  );
  return response.data;
};

export const getColumnPrefixes = async (
  datasetId: string
): Promise<Record<string, number>> => {
  const response = await apiClient.get<Record<string, number>>(
    `/data/${datasetId}/prefixes`
  );
  return response.data;
};

export const getNullRates = async (
  datasetId: string
): Promise<Record<string, number>> => {
  const response = await apiClient.get<Record<string, number>>(
    `/data/${datasetId}/null-rates`
  );
  return response.data;
};

export const getCodebook = async (
  datasetId: string
): Promise<CodebookResponse> => {
  const response = await apiClient.get<CodebookResponse>(
    `/data/${datasetId}/codebook`
  );
  return response.data;
};

// EDA API endpoints
export const fetchMissingData = async (request: MissingDataRequest): Promise<Blob> => {
  const response = await apiClient.post('/eda/missing-data', request, {
    responseType: 'blob',
  });
  return response.data;
};

export const fetchColumnStats = async (request: ColumnStatsRequest): Promise<ColumnStatsResponse> => {
  const response = await apiClient.post<ColumnStatsResponse>('/eda/column-stats', request);
  return response.data;
};

export const fetchDistribution = async (request: DistributionRequest): Promise<DistributionData> => {
  const response = await apiClient.post<DistributionData>('/eda/distribution', request);
  return response.data;
};

export const fetchCorrelationHeatmap = async (request: CorrelationRequest): Promise<Blob> => {
  const response = await apiClient.post('/eda/correlation-heatmap', request, {
    responseType: 'blob',
  });
  return response.data;
};

export const fetchTargetCorrelation = async (request: CorrelationRequest): Promise<Blob> => {
  const response = await apiClient.post('/eda/target-correlation', request, {
    responseType: 'blob',
  });
  return response.data;
};

export const fetchBoxViolin = async (request: BoxViolinRequest): Promise<Blob> => {
  const response = await apiClient.post('/eda/box-violin', request, {
    responseType: 'blob',
  });
  return response.data;
};

export const fetchFeatureGroupSummary = async (
  datasetId: string,
  featureGroup: string
): Promise<FeatureGroupSummary> => {
  const response = await apiClient.post<FeatureGroupSummary>('/eda/feature-group-summary', {
    dataset_id: datasetId,
    feature_group: featureGroup,
  });
  return response.data;
};
