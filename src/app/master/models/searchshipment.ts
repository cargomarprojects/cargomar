
import { GlobalVariables } from '../../core/models/globalvariables';

export class SearchShipment {

  type: string;
  branch: string;
  job_docno: string;
  job_date: string;
  exporter_name: string;
  consignee_name: string;
  agent_name: string;
  finyear: number;
  category: string;
  carrier_name: string;
  commodity_name: string;
  blno: string;
  sbno: string;
  beno: string;
  teu: number;
  packages: number;
  qty: number;
  ntwt: number;
  grwt: number;
  chwt: number;
  cbm: number;
  clr_nos: number;
  fwd_nos: number;
  both_nos: number;
  job_year: string;
  hbl_ar_amt: number;
  hbl_ar_gst: number;
  hbl_ar_invnos: string;
  hbl_rebate_amt_inr: number;
  rec_category: string;
  remarks: string;
  rec_mode: string;

  _globalvariables: GlobalVariables;

}

export interface iSearchShipmentModel {
  // filter Values
  Initialized: boolean;
  selectedRowIndex: number;
  mode: string;
  pkid: string;
  list_format: string;
  currentTab: string;
  RecordList: SearchShipment[];

  InfoMessage: string;
  ErrorMessage: string;

  //Search Values
  report_format: string;
  from_date: string;
  to_date: string;
  shipper: string;
  consignee: string;
  agent: string;
  hbltype: string;
  branch_code: string;
  branch_name: string;
  all: boolean;

  // Page Values
  page_count: number;
  page_current: number;
  page_rows: number;
  page_rowcount: number;
};

export const initialState: iSearchShipmentModel = {
  Initialized: false,
  selectedRowIndex: 0,
  mode: '',
  pkid: '',
  list_format: '',
  currentTab: 'LIST',
  RecordList: [],
  
  InfoMessage: '',
  ErrorMessage: '',

  report_format: '',
  from_date: '',
  to_date: '',
  shipper: '',
  consignee: '',
  agent: '',
  hbltype: '',
  branch_code: '',
  branch_name: '',
  all: false,

  page_count: 0,
  page_current: 0,
  page_rows: 15,
  page_rowcount: 0
}