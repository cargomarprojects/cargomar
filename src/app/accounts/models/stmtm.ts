
import { GlobalVariables } from '../../core/models/globalvariables';

export class Stmtm {

  stm_pkid: string;
  stm_no: number;
  stm_year: number;
  stm_accid: string;
  stm_acc_code: string;
  stm_acc_name: string;

  stm_acc_br_id: string;
  stm_acc_br_no: string;
  stm_acc_br_addr: string;

  stm_curr_code: string;
  stm_isgroup: string;
  stm_date: string;
  stm_currencyid: string;

  stm_dr: number;
  stm_cr: number;
  stm_bal: number;


  stm_dr_inr: number;
  stm_cr_inr: number;
  stm_bal_inr: number;


  stm_edit_code: string;
  stm_edit_date: string;
  stm_remarks: string;

  rec_created_by: string;
  rec_cretated_date: string;
  rec_mode: string;
  rec_locked: string;

  PendingList: Stmtd[] = [];



  _globalvariables: GlobalVariables;
}



export class Stmtd {

  std_pkid: string;
  std_parentid: string;
  jv_entity_id: string;
  jv_pk_id: string;
  jv_ac_rowid: string;
  jv_location: string;
  jv_year: number;
  jv_vrno: number;
  jv_type: string;
  jv_date: string;
  jv_display_date: string;
  jv_remarks: string;
  jv_reference: string;
  jv_narration: string;
  jv_currency_rowid: string;
  jv_debit: number;
  jv_credit: number;
  jv_exchange_rate: number;
  jv_docno: string;
  inrbalance: number;
  inrallocation: number;
  amount: number;
  dr: number;
  cr: number;
  balance: number;
  allocation: number;
  jv_selected: boolean;
  rec_category: string;
  folderno: string;
  master_no: string;
  house_nos: string;
}

export interface iStmtmModel {
  // filter Values
  Initialized: boolean;
  selectedRowIndex: number;
  mode: string;
  pkid: string;
  list_format: string;
  currentTab: string;
  RecordList: Stmtm[];

  ErrorMessage: string;

  //Search Values
  from_date: string;
  to_date: string;
  searchstring: string;

  // Page Values
  page_count: number;
  page_current: number;
  page_rows: number;
  page_rowcount: number;
};

export const initialState: iStmtmModel = {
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
  searchstring: '',


  page_count: 0,
  page_current: 0,
  page_rows: 10,
  page_rowcount: 0
}