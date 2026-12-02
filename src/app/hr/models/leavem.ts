
import { GlobalVariables } from '../../core/models/globalvariables';

export class Leavem {
  lev_pkid: string;
  lev_emp_id: string;
  lev_emp_code: string;
  lev_emp_name: string;
  lev_year: number;
  lev_month: number;
  lev_sl: number;
  lev_cl: number;
  lev_pl: number;
  lev_others: number;
  lev_lp: number;
  lev_holidays: number;
  lev_days_worked: number;
  lev_pl_carry: number;
  lev_fin_year: number;
  lev_tot_sl: number;
  lev_tot_cl: number;
  lev_tot_pl: number;
  lev_tot_others: number;
  
  lev_sl_tkn: number;
  lev_cl_tkn: number;
  lev_pl_tkn: number;
  lev_sl_bal: number;
  lev_cl_bal: number;
  lev_pl_bal: number;
  lev_edit_code:string;
  sal_edit_code:string;
  lev_remarks:string;
  
  rec_category: string;
  rec_mode: string;
_globalvariables: GlobalVariables;
}

export interface iLeavemModel {
  // filter Values
  Initialized: Boolean;
  selectedRowIndex: number;
  mode: string;
  pkid: string;
  list_format: string;
  currentTab: string;
  RecordList: Leavem[];

  InfoMessage: string;
  ErrorMessage: string;

  levyear : number;
  levmonth : number;
  searchstring: string;
  allbranch: boolean;

  // Page Values
  page_count: number;
  page_current: number;
  page_rows: number;
  page_rowcount: number;
};

export const initialState: iLeavemModel = {
  Initialized: false,
  selectedRowIndex: 0,
  mode: '',
  pkid: '',
  list_format: '',
  currentTab: 'LIST',
  RecordList: [],

  InfoMessage: '',
  ErrorMessage: '',

  levyear : 0,
  levmonth : 0,
  searchstring: '',
  allbranch: false,

  page_count: 0,
  page_current: 0,
  page_rows: 30,
  page_rowcount: 0
}

export interface iLeaveDetModel {
  // filter Values
  Initialized: Boolean;
  selectedRowIndex: number;
  mode: string;
  pkid: string;
  list_format: string;
  currentTab: string;
  RecordList: Leavem[];

  InfoMessage: string;
  ErrorMessage: string;

  levyear : number;
  levmonth : number;
  searchstring: string;
  allbranch: boolean;

  // Page Values
  page_count: number;
  page_current: number;
  page_rows: number;
  page_rowcount: number;
};

export const initialStateDet: iLeaveDetModel = {
  Initialized: false,
  selectedRowIndex: 0,
  mode: '',
  pkid: '',
  list_format: '',
  currentTab: 'LIST',
  RecordList: [],

  InfoMessage: '',
  ErrorMessage: '',

  levyear : 0,
  levmonth : 0,
  searchstring: '',
  allbranch: false,

  page_count: 0,
  page_current: 0,
  page_rows: 30,
  page_rowcount: 0
}