
import { GlobalVariables } from '../../core/models/globalvariables';

export class CostCenterm {

  cc_pkid: string;
  cc_code: string;
  cc_name: string;
  cc_date: string;
  cc_type: string;

  rec_branch_code: string;
  rec_mode: string;
 
  _globalvariables: GlobalVariables;
}

export interface iCostCentermModel {
  // filter Values
  Initialized: boolean;
  selectedRowIndex: number;
  mode: string;
  pkid: string;
  list_format: string;
  currentTab: string;
  RecordList: CostCenterm[];

  InfoMessage: string;
  ErrorMessage: string;

  searchstring: string;

  // Page Values
  page_count: number;
  page_current: number;
  page_rows: number;
  page_rowcount: number;
};

export const initialState: iCostCentermModel = {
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
  page_rows: 15,
  page_rowcount: 0
}