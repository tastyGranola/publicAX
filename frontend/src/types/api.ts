// Request types
export interface DataLoadRequest {
  years: number[];
}

export interface DataConfigRequest {
  target_column?: string;
  null_threshold?: number;
  feature_groups?: string[];
  exclude_columns?: string[];
  include_columns?: string[];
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

export interface FeatureGroupItem {
  depth1: string;
  depth2: string;
  count: number;
  columns: string[];
}

export interface CodebookResponse {
  labels: Record<string, string>;
  categories: Record<string, { depth1: string; depth2: string }>;
  feature_groups: FeatureGroupItem[];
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

// EDA Request types
export interface MissingDataRequest {
  dataset_id: string;
  n_columns: number;
  chart_type: 'matrix' | 'bar' | 'heatmap';
  feature_group?: string;
  columns?: string[];
}

export interface ColumnStatsRequest {
  dataset_id: string;
  feature_group?: string;
}

export interface DistributionRequest {
  dataset_id: string;
  column: string;
  split_by_target?: boolean;
}

export interface CorrelationRequest {
  dataset_id: string;
  feature_group?: string;
  method: 'pearson' | 'spearman' | 'kendall';
  threshold: number;
  target_column?: string;
}

export interface BoxViolinRequest {
  dataset_id: string;
  column: string;
  plot_type: 'box' | 'violin';
  target_column?: string;
}

// EDA Response types
export interface ColumnStats {
  name: string;
  dtype: string;
  column_type: 'categorical' | 'continuous';
  null_count: number;
  null_pct: number;
  unique_count: number;
  top_values?: Record<string, number>;
  mean?: number;
  std?: number;
  min_val?: number;
  max_val?: number;
  q25?: number;
  q50?: number;
  q75?: number;
}

export interface ColumnStatsResponse {
  dataset_id: string;
  columns: ColumnStats[];
  total_rows: number;
}

export interface DistributionData {
  column: string;
  column_type: 'categorical' | 'continuous';
  values: Array<Record<string, any>>;
  bins?: Array<Record<string, any>>;
}

export interface FeatureGroupSummary {
  prefix: string;
  column_count: number;
  categorical_count: number;
  continuous_count: number;
  avg_null_pct: number;
  columns: ColumnStats[];
}
