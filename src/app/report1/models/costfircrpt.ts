
import { GlobalVariables } from '../../core/models/globalvariables';
export class CostFircRpt {

    row_type: string;
    row_colour: string;
    stm_no: number;
    refno: string;
    vrno: number;
    docno: string;
    docdate: string;
    party: string;
    curr: string;
    inv_forein_amt: number;
    ex_rate: number;
    inv_inr_amt: number;
    swift_refno: string;
    swift_date: string;
    swift_amt: number;
    inv_br_alloc_famt: number;
    inv_oth_br_alloc_famt: number;
    tot_inv_alloc_famt: number;
    bank_charges: number;
    net_inv_alloc_famt: number;
    diff_famt: number;
    diff_inramt:number;
    finyear_count: number;
    narration: string;
    stm_no_rownum: number;
    remarks: string;

    location: string;
    category: string;
    br_dr_famt: number;
    br_dr_alloc_famt: number;
    othbr_dr_famt: number;
    othbr_dr_alloc_famt: number;
    cr_famt: number;
    cr_alloc_famt: number;
    stm_pkid: string;
    inr_amt: number;

    _globalvariables: GlobalVariables;
}

export interface iCostFircRptModel {
  // filter Values
  Initialized: boolean;
  selectedRowIndex: number;
  mode: string;
  pkid: string;
  list_format: string;
  currentTab: string;
  RecordList: CostFircRpt[];

  ErrorMessage: string;

  //Search Values
  searchstring: string;
  from_date: string;
  to_date: string;
  agent_id: string;
  agent_code: string;
  agent_name: string;
  branch_code: string;
  branch_name: string;

  // Page Values
  page_count: number;
  page_current: number;
  page_rows: number;
  page_rowcount: number;
};

export const initialState: iCostFircRptModel = {
  Initialized: false,
  selectedRowIndex: 0,
  mode: '',
  pkid: '',
  list_format: '',
  currentTab: 'LIST',
  RecordList: [],
  
  ErrorMessage: '',

  searchstring: '',
  from_date: '',
  to_date: '',
  agent_id: '',
  agent_code: '',
  agent_name: '',
  branch_code: '',
  branch_name: '',

  page_count: 0,
  page_current: 0,
  page_rows: 10,
  page_rowcount: 0
}
