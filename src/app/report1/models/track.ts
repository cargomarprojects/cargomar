
import { GlobalVariables } from '../../core/models/globalvariables';

export class TrackReport {
  sl_no: number;
  cntr_no: string;
  hbl_bl_no: string;
  vessel_name: string;
  voyage: string;
  pol_name: string;
  pol_etd: string;
  pol_etd_confirm: string;
  pod_name: string;
  pod_eta: string;
  pod_eta_confirm: string;

  _globalvariables: GlobalVariables;
}

export interface iTrackReportModel {
  // filter Values
  Initialized: boolean;
  selectedRowIndex: number;
  mode: string;
  pkid: string;
  list_format: string;
  currentTab: string;
  RecordList: TrackReport[];

  InfoMessage: string;
  ErrorMessage: string;

  //Search Values
  searchcntrno: string;
  searchblno: string;

  // Page Values
  page_count: number;
  page_current: number;
  page_rows: number;
  page_rowcount: number;
};

export const initialState: iTrackReportModel = {
  Initialized: false,
  selectedRowIndex: 0,
  mode: '',
  pkid: '',
  list_format: '',
  currentTab: 'LIST',
  RecordList: [],
  
  InfoMessage: '',
  ErrorMessage: '',

  searchcntrno: '',
  searchblno: '',

  page_count: 0,
  page_current: 0,
  page_rows: 30,
  page_rowcount: 0
}