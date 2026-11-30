
import { GlobalVariables } from '../../core/models/globalvariables';

export class SalaryHead {
  sal_pkid: string;
  sal_code: string;
  sal_desc: string;
  sal_head: string;
  sal_head_order: number;
  sal_acc_id: string;
  sal_acc_code: string;
  sal_acc_name: string;
  
  rec_mode: string;

  _globalvariables: GlobalVariables;
}

export interface iSalaryHeadModel {
  // filter Values
  Initialized: boolean;
  selectedRowIndex: number;
  mode: string;
  pkid: string;
  list_format: string;
  currentTab: string;
  RecordList: SalaryHead[];

  InfoMessage: string;
  ErrorMessage: string;

  searchstring: string;

  // Page Values
  page_count: number;
  page_current: number;
  page_rows: number;
  page_rowcount: number;
};

export const initialState: iSalaryHeadModel = {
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
  page_rows: 30,
  page_rowcount: 0
}