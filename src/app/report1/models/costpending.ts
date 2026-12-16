
import { GlobalVariables } from '../../core/models/globalvariables';

export class CostPending {

  mbl_pkid: string;
  mbl_hbl_no: string;
  mbl_bl_no: string;
  mbl_date: string;
  mbl_sob_date: string;
  mbl_agent_name: string;
  mbl_folder_no: string;
  mbl_folder_sent_date: string;
  mbl_nocosting: string;
  cost_date: string;
  cost_refno: string;
  cost_agent_name: string;
  cost_folderno: string;
  cost_jv_posted: string;
  rec_category: string;
  mbl_pol_etd_confirm: string;
  mbl_vessel_name: string;
  mbl_voyage_no: string;
  exporter_name:string;
  importer_name:string;
  mbl_status: string;

  _globalvariables: GlobalVariables;
}

export interface iCostPendingModel {
  // filter Values
  Initialized: boolean;
  selectedRowIndex: number;
  mode: string;
  pkid: string;
  list_format: string;
  currentTab: string;
  RecordList: CostPending[];

  ErrorMessage: string;
  InfoMessage: string;

  //Search Values
  from_date: string;
  to_date: string;
  sort_colname: string;
  category: string;
  branch_code: string;
  all: boolean;
  bpending: boolean;
  searchstring: string;

  // Page Values
  page_count: number;
  page_current: number;
  page_rows: number;
  page_rowcount: number;
};

export const initialState: iCostPendingModel = {
  Initialized: false,
  selectedRowIndex: 0,
  mode: '',
  pkid: '',
  list_format: '',
  currentTab: 'LIST',
  RecordList: [],
  
  ErrorMessage: '',
  InfoMessage: '',

  from_date: '',
  to_date: '',
  sort_colname: '',
  category: '',
  branch_code: '',
  all: false,
  bpending: false,
  searchstring: '',


  page_count: 0,
  page_current: 0,
  page_rows: 30,
  page_rowcount: 0
}