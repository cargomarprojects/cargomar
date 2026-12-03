
import { GlobalVariables } from '../../core/models/globalvariables';

export class Bonusm {
  bon_pkid: string;
  bon_emp_id: string;
  bon_emp_code: string;
  bon_emp_name: string;
  bon_fin_year: number;
  bon_days_worked: number;
  bon_gross_wages: number;
  bon_gross_bonus: number;
  bon_puja_deduct: number;
  bon_interim_deduct: number;
  bon_tax_deduct: number;
  bon_other_deduct: number;
  bon_tot_deduct: number;
  bon_net_amount: number;
  bon_actual_paid: number;
  bon_paid_date: string;
  bon_remarks: string;
  bon_selected:boolean;
  bon_emp_grade:string;
  bon_edit_code:string;
  bon_save_type: string;
  bon_fin_year_name:string;
  
  rec_mode: string;
  _globalvariables: GlobalVariables;
}

export interface iBonusmModel {
  // filter Values
  Initialized: Boolean;
  selectedRowIndex: number;
  mode: string;
  pkid: string;
  list_format: string;
  currentTab: string;
  RecordList: Bonusm[];

  InfoMessage: string;
  ErrorMessage: string;

  searchstring: string;
  displaydata: string;
  branch_code: string;
  bRelived: boolean;
  allbranch: boolean;

  // Page Values
  page_count: number;
  page_current: number;
  page_rows: number;
  page_rowcount: number;
};

export const initialState: iBonusmModel = {
  Initialized: false,
  selectedRowIndex: 0,
  mode: '',
  pkid: '',
  list_format: '',
  currentTab: 'LIST',
  RecordList: [],

  InfoMessage: '',
  ErrorMessage: '',

  searchstring: '',
  displaydata: '',
  branch_code: '',
  bRelived: false,
  allbranch: false,

  page_count: 0,
  page_current: 0,
  page_rows: 30,
  page_rowcount: 0
}