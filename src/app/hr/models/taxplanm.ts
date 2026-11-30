
import { GlobalVariables } from '../../core/models/globalvariables';
import { TaxPland } from '../../hr/models/taxpland';

export class TaxPlanm {

  tpm_pkid: string;
  tpm_year: number;
  tpm_user_id: string;
  tpm_user_code: string;
  tpm_user_name: string;
  tpm_tot_amt: number;

  tpm_branch: string;

  rec_created_date: string;
  rec_created_by: string;
  rec_mode: string;
  _globalvariables: GlobalVariables;

  DetailList: TaxPland[] = [];
}

export interface iTaxPlanmModel {
  // filter Values
  Initialized: boolean;
  selectedRowIndex: number;
  mode: string;
  pkid: string;
  list_format: string;
  currentTab: string;
  RecordList: TaxPlanm[];

  InfoMessage: string;
  ErrorMessage: string;

  searchstring: string;

  // Page Values
  page_count: number;
  page_current: number;
  page_rows: number;
  page_rowcount: number;
};

export const initialState: iTaxPlanmModel = {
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
  page_rows: 10,
  page_rowcount: 0
}