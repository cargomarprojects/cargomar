
import { GlobalVariables } from '../../core/models/globalvariables';
import { SalDet } from './salarym';

export class HrReport {
  row_type: string;
  row_colour: string;
  emp_no: string;
  emp_name: string;
  emp_pfno: string;
  pf_base_salary: number;
  pf_deduction: number;
  emplyr_share: number;
  pension: number;
  vpf: number;
  admin_chrg: number;
  edli_chrg: number;
  total_chrg: number;
  eps_amt: number;
  branch: string;
  emp_esino: string;
  sal_gross_earn: number;
  emply_esi: number;
  emplr_esi: number;
  total: number;
  emp_status: string;
  emp_status_month: string;
  emp_doj: string;
  emp_dor: string;
  emp_uan_no: string;
  emp_lp_days: number;
  _globalvariables: GlobalVariables;
}

export interface iHrReportModel {
  // filter Values
  selectedRowIndex: number;
  mode: string;
  pkid: string;
  list_format: string;
  currentTab: string;
  RecordList: HrReport[];

  InfoMessage: string;
  ErrorMessage: string;

  salyear : number;
  salmonth : number;
  empstatus: string;
  reporttype: string;
  searchstring: string;
  allbranch: boolean;

  // Page Values
  page_count: number;
  page_current: number;
  page_rows: number;
  page_rowcount: number;
};

export const initialState: iHrReportModel = {
  selectedRowIndex: 0,
  mode: '',
  pkid: '',
  list_format: '',
  currentTab: 'LIST',
  RecordList: [],

  InfoMessage: '',
  ErrorMessage: '',

  salyear : 0,
  salmonth : 0,
  empstatus: '',
  reporttype: '',
  searchstring: '',
  allbranch: false,

  page_count: 0,
  page_current: 0,
  page_rows: 30,
  page_rowcount: 0
}

export interface iWageRegisterModel {
  // filter Values
  selectedRowIndex: number;
  mode: string;
  pkid: string;
  list_format: string;
  currentTab: string;
  RecordList: HrReport[];
  Recorddet: SalDet;

  InfoMessage: string;
  ErrorMessage: string;

  salyear : number;
  salmonth : number;
  empstatus: string;
  reporttype: string;
  searchstring: string;

  // Page Values
  page_count: number;
  page_current: number;
  page_rows: number;
  page_rowcount: number;
};

export const initialStateWageReg: iWageRegisterModel = {
  selectedRowIndex: 0,
  mode: '',
  pkid: '',
  list_format: '',
  currentTab: 'LIST',
  RecordList: [],
  Recorddet: new SalDet(),

  InfoMessage: '',
  ErrorMessage: '',

  salyear : 0,
  salmonth : 0,
  empstatus: '',
  reporttype: '',
  searchstring: '',

  page_count: 0,
  page_current: 0,
  page_rows: 30,
  page_rowcount: 0
}