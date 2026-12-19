
export class OsAgentReport {
  rowtype: string;
  rowcolor: string;
 
  reccategory: string;

  jvh_docno : string; 
  jvh_date : string ;
  jvh_reference : string ;

  acc_code: string;
  acc_name: string;
  curr_code: string;
  G1: number;
  G2: number;
  G3: number;
  G4: number;
  G5: number;
  G6: number;

  balance: number;
  advance: number;

  balance_inr: number;
  advance_inr: number;

  sea: number;
  air: number;
  oth: number;
  adj: number;
  bal: number;

  usd: number;
  inr: number;
  eur: number;
  gbp: number;
 
}

export interface iOsAgent2Model {
  // filter Values
  Initialized: boolean;
  selectedRowIndex: number;
  mode: string;
  pkid: string;
  list_format: string;
  currentTab: string;
  RecordList: OsAgentReport[];

  ErrorMessage: string;

  //Search Values
  category_type: string;
  curr_id: string;
  curr_code: string;
  curr_amt_above: number;

  // Page Values
  page_count: number;
  page_current: number;
  page_rows: number;
  page_rowcount: number;
};

export const initialState: iOsAgent2Model = {
  Initialized: false,
  selectedRowIndex: 0,
  mode: '',
  pkid: '',
  list_format: '',
  currentTab: 'LIST',
  RecordList: [],
  
  ErrorMessage: '',

  category_type: '',
  curr_id: '',
  curr_code: '',
  curr_amt_above: 0,


  page_count: 0,
  page_current: 0,
  page_rows: 10,
  page_rowcount: 0
}