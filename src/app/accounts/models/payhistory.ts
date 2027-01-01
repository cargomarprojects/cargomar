
export class payhistoryReport {
  rowtype: string;
  rowcolor: string;

  pkid: string;

  acc_name: string;
  sl_no: string;
  jvh_vrno: string;
  jvh_type: string;
  jvh_date: string;
  jv_debit: number;
  cr_date: string;
  intrest: number;
  days: string;
  xref_amt: number;
  cr_total: number;
  bal_days: string;
  balance: number;
  int1: number;
  int2: number;
  branch: string;


  acc_code: string;
  jv_credit: number;
  xref_crdate: string;
  xref_drdate: string;
  cust_crlimit: number;
  cust_crdays: string;
  sman_name: string;
  pending: number;
  status: string;
  overdue: number;

  invno: string;
  jvh_narration: string;
  jvh_reference: string;
  rec_category: string;
  jv_curr_code: string;
  allocation: number;
  xref_stm_no:string;
}

export interface iPayHistoryReportModel {
  // filter Values
  Initialized: boolean;
  selectedRowIndex: number;
  mode: string;
  pkid: string;
  list_format: string;
  currentTab: string;
  RecordList: payhistoryReport[];

  ErrorMessage: string;

  //Search Values
  from_date: string;
  to_date: string;
  agent_id: string;
  agent_code: string;
  agent_name: string;

};

export const initialState: iPayHistoryReportModel = {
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

}