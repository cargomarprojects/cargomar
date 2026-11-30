
import { GlobalVariables } from '../../core/models/globalvariables';

export class TaxPlan {
  tp_pkid: string;
  tp_year: number;
  tp_group_ctr: number;
  tp_ctr: number;
  tp_desc: string;
  tp_limit: number;
  tp_editable: boolean;
  tp_bold: boolean;
  
  rec_mode: string;

  _globalvariables: GlobalVariables;
}

export interface iTaxPlanModel {
  // filter Values
  Initialized: boolean;
  selectedRowIndex: number;
  mode: string;
  pkid: string;
  list_format: string;
  currentTab: string;
  RecordList: TaxPlan[];

  InfoMessage: string;
  ErrorMessage: string;

  searchstring: string;

  // Page Values
  page_count: number;
  page_current: number;
  page_rows: number;
  page_rowcount: number;
};

export const initialState: iTaxPlanModel = {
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