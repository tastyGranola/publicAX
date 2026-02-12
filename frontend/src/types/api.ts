// Request types
export interface DataLoadRequest {
  years: number[];
}

export interface DataConfigRequest {
  target_column?: string;
  null_threshold?: number;
  feature_groups?: string[];
  split_type?: 'temporal' | 'random';
  split_ratio?: number;
  temporal_train_years?: number[];
  temporal_test_years?: number[];
  random_seed?: number;
}

// Response types
export interface DataLoadResponse {
  dataset_id: string;
  rows: number;
  columns: number;
  years: number[];
  year_distribution: Record<number, number>;
  column_names: string[];
  dtype_summary: Record<string, number>;
  experiment_id?: string;
}

export interface DataConfigResponse {
  dataset_id: string;
  dataset_hash: string;
  target_column: string;
  null_threshold: number;
  columns_before: number;
  columns_after: number;
  dropped_columns: string[];
  selected_feature_groups: string[] | null;
  feature_count: number;
  split_type: string;
  split_info: Record<string, any>;
  rows: number;
  columns: number;
  mlflow_run_id?: string;
}

export interface SplitInfo {
  split_type: string;
  train_rows: number;
  test_rows: number;
}

export interface DataSummaryResponse {
  dataset_id: string;
  rows: number;
  columns: number;
  target_column: string;
  target_distribution: Record<string, number>;
  year_distribution: Record<number, number>;
  null_summary: Record<string, number>;
  feature_groups: Record<string, number>;
  split_configured: boolean;
  target_distribution_train?: Record<string, number>;
  target_distribution_test?: Record<string, number>;
  split_info?: SplitInfo;
  experiment_id?: string;
  config_run_id?: string;
}
