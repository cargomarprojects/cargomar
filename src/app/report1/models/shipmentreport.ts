
import { GlobalVariables } from '../../core/models/globalvariables';

export class ShipmentReport {
    job_docno: string;
    job_date: string;
    job_exp_name: string;
    job_imp_name: string;
    jexp_invoice_no: string;
    jexp_invoice_date: string;
    jexp_curr_code: string;
    jexp_exrate: number;
    jexp_contract_nature: string;
    jexp_inv_amt: number;
    opr_sbill_no: string;
    opr_sbill_date: string;
    branch_code: string;
    _globalvariables: GlobalVariables;
}

export interface iShipmentReportModel {
  // filter Values
  Initialized: boolean;
  selectedRowIndex: number;
  mode: string;
  pkid: string;
  list_format: string;
  currentTab: string;
  RecordList: ShipmentReport[];

  ErrorMessage: string;

  //Search Values
  from_date: string;
  to_date: string;
  category: string;
  all: boolean;

  // Page Values
  page_count: number;
  page_current: number;
  page_rows: number;
  page_rowcount: number;
};

export const initialState: iShipmentReportModel = {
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
  category: '',
  all: false,

  page_count: 0,
  page_current: 0,
  page_rows: 15,
  page_rowcount: 0
}