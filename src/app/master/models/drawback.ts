
import { GlobalVariables } from '../../core/models/globalvariables';

export class Drawback {
  dbk_id: string;
  dbk_slno: string;
  dbk_name: string;
  dbk_type: string;
  dbk_unit: string;
  dbk_rate_excise: number;
  dbk_rate_custom: number;
  dbk_rate: number;
  dbk_valuecap: number;
  dbk_state_rt: number;
  dbk_state_valuecap: number;
  dbk_ctl_rt: number;
  dbk_ctl_valuecap: number;
  dbk_notdt: string;
  dbk_rosl_notdt: string;
  dbk_is_verified: string;
  dbk_verified_by: string;
  dbk_verified_date: string;

  rec_mode: string;

  _globalvariables: GlobalVariables;

}

export interface iDrawbackModel {
  // filter Values
  Initialized: boolean;
  selectedRowIndex: number;
  mode: string;
  pkid: string;
  list_format: string;
  currentTab: string;
  RecordList: Drawback[];

  InfoMessage: string;
  ErrorMessage: string;

  //Search Values
  searchstring: string;

  // Page Values
  page_count: number;
  page_current: number;
  page_rows: number;
  page_rowcount: number;
};

export const initialState: iDrawbackModel = {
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