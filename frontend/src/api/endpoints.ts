import apiClient from './client';
import type {
  DataLoadRequest,
  DataLoadResponse,
  DataConfigRequest,
  DataConfigResponse,
  DataSummaryResponse,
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
