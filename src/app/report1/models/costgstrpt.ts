
import { GlobalVariables } from '../../core/models/globalvariables';

export class CostGstRpt {

    row_type: string;
    row_colour: string;
    costing_date: string;
    refno: string;
    costing_type: string;
    branch: string;
    mbl_agent_name: string;
    costing_agent_name: string;
    blno: string;
    description: string;
    remarks: string;
    sell_rate: number;
    buy_rate: number;
    split: number;
    qty: number;
    rate: number;
    amount: number;
    exrate: number;
    famount: number;
    cost_exrate:number;
    
    _globalvariables: GlobalVariables;
}

export interface iCostGstRptModel {
  // filter Values
  Initialized: boolean;
  selectedRowIndex: number;
  mode: string;
  pkid: string;
  list_format: string;
  currentTab: string;
  RecordList: CostGstRpt[];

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

export const initialState: iCostGstRptModel = {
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
