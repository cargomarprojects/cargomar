
import { GlobalVariables } from '../../core/models/globalvariables';

export class Deductm {
    ded_pkid: string;
    ded_emp_id: string;
    ded_emp_code: string;
    ded_emp_name: string;
    ded_start_date: string;
    ded_type: string;
    ded_type_code: string;
    ded_paid_amt: number;
    ded_mon_amt: number;
    ded_tot_months: number;
    ded_collected_amt: number;
    ded_bal_amt: number;
    ded_closed: string;
    ded_edit_code: string;
    ded_amt: number;
    ded_remarks: string;
    ded_sal_pkid: string;
    ded_alloc_exist: boolean;
    ded_slno: number;
    monthly_deducted_amt: number;
    valid_deduction: string;
    pending_amt: number;
    ded_pay_date: string;
    ded_vrno: string;
    rec_mode: string;
    rec_branch_code: string;
    ded_deduct_amt: number;
    ded_principal_amt: number;
    ded_interest_rate: number;
    ded_interest_amt: number;

    _globalvariables: GlobalVariables;
    dedList: Deductd[] = [];
}

export class Deductd {
    ded_pkid: string;
    ded_parent_id: string;
    ded_emp_id: string;
    ded_emp_code: string;
    ded_emp_name: string;
    ded_start_date: string;
    ded_type: string;
    ded_mon: number;
    ded_year: number;
    ded_amt: number;
    ded_paid_amt: number;
    ded_collected_amt: number;
    ded_bal_amt: number;
    ded_slno: number;
    ded_edit_code: string;
    rec_created_by: string;
    rec_created_date: string;
    rec_edited_by: string;
    rec_edited_date: string;
    ded_remarks: string;
    ded_fin_year: number;
    ded_deduct_source: string;
}

export interface iDeductmModel {
  // filter Values
  Initialized: Boolean;
  selectedRowIndex: number;
  mode: string;
  pkid: string;
  list_format: string;
  currentTab: string;
  RecordList: Deductm[];

  InfoMessage: string;
  ErrorMessage: string;

  searchstring: string;
  bpending: boolean;
  bmonthlydeduction: boolean;

  // Page Values
  page_count: number;
  page_current: number;
  page_rows: number;
  page_rowcount: number;
};

export const initialState: iDeductmModel = {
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
  bpending: false,
  bmonthlydeduction: false,

  page_count: 0,
  page_current: 0,
  page_rows: 30,
  page_rowcount: 0
}

export interface iLoanReportModel {
  // filter Values
  Initialized: Boolean;
  selectedRowIndex: number;
  mode: string;
  pkid: string;
  list_format: string;
  currentTab: string;
  RecordList: Deductm[];

  InfoMessage: string;
  ErrorMessage: string;

  searchstring: string;
  search_branch_code: string;

  // Page Values
  page_count: number;
  page_current: number;
  page_rows: number;
  page_rowcount: number;
};

export const initialStateLoanRep: iLoanReportModel = {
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
  search_branch_code: '',

  page_count: 0,
  page_current: 0,
  page_rows: 30,
  page_rowcount: 0
}