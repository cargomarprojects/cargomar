
import { GlobalVariables } from '../../core/models/globalvariables';

export class Ritcm {

  ritc_pkid: string;
  ritc_code: string;
  ritc_name: string;
  ritc_unit: string;

  ritc_rate: number;
  ritc_cap: number;

  ritc_notify_date: string;
  ritc_info_code: boolean;

  ritc_is_rodtep: string;
  ritc_is_verified: string;
  ritc_verified_by: string;
  ritc_verified_date: string;

  ritc_tot_used: number;
  ritc_used_date: string;
  ritc_is_fr: boolean;

  rec_created_by: string;
  rec_created_date: string;
  rec_edited_by: string;
  rec_edited_date: string;

  rec_locked: boolean;
  rec_mode: string;

  _globalvariables: GlobalVariables;

}

export interface iRitcmModel {
  // filter Values
  Initialized: boolean;
  selectedRowIndex: number;
  mode: string;
  pkid: string;
  list_format: string;
  currentTab: string;
  RecordList: Ritcm[];

  InfoMessage: string;
  ErrorMessage: string;

  //Search Values
  searchstring: string;
  usedcodeonly: boolean;
  report_format: string;

  // Page Values
  page_count: number;
  page_current: number;
  page_rows: number;
  page_rowcount: number;
};

export const initialState: iRitcmModel = {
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
  usedcodeonly: false,
  report_format: '',

  page_count: 0,
  page_current: 0,
  page_rows: 10,
  page_rowcount: 0
}