
import { GlobalVariables } from '../../core/models/globalvariables';

export class sal_incentivem {
  salh_pkid: string;
  salh_date: string;
  salh_display_date: string;
  salh_fin_year: number;
  salh_due_months: string;
  salh_incentive_type_id: string;
  salh_incentive_type_name: string;
  salh_arears_nos: number;

  salh_gross_amt: number;
  salh_total_ded: number;
  salh_tds_amt: number;
  salh_net_amt: number;



  salh_jvno: number;
  salh_jvno_ho: number;
  salh_posted: string;

  salh_edit_code: string;
  salh_pay_date: string;
  salh_pay_display_date: string;
  rec_mode: string;
  rec_company_code: string;
  rec_branch_code: string;
  rec_created_by: string;
  rec_created_date: string;
  row_displayed: boolean;

  IncentiveList: sal_incentived[] = [];
  _globalvariables: GlobalVariables;
}

export class sal_incentived {
  sald_pkid: string;
  sald_emp_id: string;
  sald_emp_code: string;
  sald_emp_name: string;
  sald_arears_amt: number;
  sald_incentive_amt: number;
  sald_allow_amt: number;
  sald_ded_amt: number;
  sald_tds_amt: number;
  sald_gross_amt: number;
  sald_total_ded: number;
  sald_net_amt: number;
  sald_loan_amt: number;
  sald_date: string;
  
  _globalvariables: GlobalVariables;

}

export interface iSal_incentivemModel {
  // filter Values
  Initialized: Boolean;
  selectedRowIndex: number;
  mode: string;
  pkid: string;
  list_format: string;
  currentTab: string;
  RecordList: sal_incentivem[];

  InfoMessage: string;
  ErrorMessage: string;

  searchstring: string;

  // Page Values
  page_count: number;
  page_current: number;
  page_rows: number;
  page_rowcount: number;
};

export const initialState: iSal_incentivemModel = {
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

  page_count: 0,
  page_current: 0,
  page_rows: 50,
  page_rowcount: 0
}