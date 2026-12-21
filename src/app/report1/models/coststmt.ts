
import { GlobalVariables } from '../../core/models/globalvariables';

export class Coststmt {

  rowtype: string;
  rowcolor: string;
  jv_acc_id: string;
  roworder2: string;
  jvh_date: string;
  curr_code: string;
  jvh_vrno: string;
  jvh_type: string;
  jvh_remarks: string;
  jvh_reference: string;
  rec_category: string;

  jv_ftotal: number;

  jv_debit: number;
  jv_credit: number;
  jv_exrate: number;
  inr: number;
  opening: number;

  branch: string;

  acc_code: string;
  acc_name: string;

  jvh_narration: string;

  jv_debit_inr: number;
  jv_credit_inr: number;

  _globalvariables: GlobalVariables;
}

export interface iCoststmtModel {
  // filter Values
  Initialized: boolean;
  selectedRowIndex: number;
  mode: string;
  pkid: string;
  list_format: string;
  currentTab: string;
  RecordList: Coststmt[];

  ErrorMessage: string;

  //Search Values
  from_date: string;
  to_date: string;
  agent_id: string;
  agent_code: string;
  agent_name: string;
  curr_id: string;
  curr_code: string;
  showinr: boolean;

  // Page Values
  page_count: number;
  page_current: number;
  page_rows: number;
  page_rowcount: number;
};

export const initialState: iCoststmtModel = {
  Initialized: false,
  selectedRowIndex: 0,
  mode: '',
  pkid: '',
  list_format: '',
  currentTab: 'LIST',
  RecordList: [],
  
  ErrorMessage: '',

  from_date: '',
  to_date: '',
  agent_id: '',
  agent_code: '',
  agent_name: '',
  curr_id: '',
  curr_code: '',
  showinr: false,

  page_count: 0,
  page_current: 0,
  page_rows: 10,
  page_rowcount: 0
}

export interface iCostBillingModel {
  // filter Values
  Initialized: boolean;
  selectedRowIndex: number;
  mode: string;
  pkid: string;
  list_format: string;
  currentTab: string;
  RecordList: Coststmt[];

  ErrorMessage: string;

  //Search Values
  from_date: string;
  to_date: string;
  agent_id: string;
  agent_code: string;
  agent_name: string;
  curr_id: string;
  curr_code: string;

  // Page Values
};

export const initialStateCostBilling: iCostBillingModel = {
  Initialized: false,
  selectedRowIndex: 0,
  mode: '',
  pkid: '',
  list_format: '',
  currentTab: 'LIST',
  RecordList: [],
  
  ErrorMessage: '',

  from_date: '',
  to_date: '',
  agent_id: '',
  agent_code: '',
  agent_name: '',
  curr_id: '',
  curr_code: '',
}