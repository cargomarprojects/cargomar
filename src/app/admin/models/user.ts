
import { GlobalVariables } from '../../core/models/globalvariables';
import { Userd } from './userd';

export class User {
    user_pkid: string;
    user_code: string;
    user_name: string;
    user_email: string;
    user_password: string;
    user_branch_id: string;
    user_branch_name: string;
    user_rights_total: number;
    user_branch_user: boolean;
    user_sman_id: string;
    user_sman_code: string;
    user_sman_name: string;
    user_email_pwd: string;
    user_local_server: string;
    user_tp_code: string;
    user_tp_name: string;
    user_dsc_slno: string;
    user_emp_id: string;
    user_emp_code: string;
    user_emp_name: string;
    user_show_payroll: boolean;
    user_is_coreteam: boolean;
    user_tp_type: string;
    user_otp_enabled: boolean;

    rec_mode: string;
    rec_locked: boolean;
    user_remarks: string;
    user_short_name: string;

    _globalvariables: GlobalVariables;

    RecordDet: Userd[] = [];

}

export interface iUserModel {
  // filter Values
  Initialized: Boolean;
  selectedRowIndex: number;
  mode: string;
  pkid: string;
  list_format: string;
  currentTab: string;
  RecordList: User[];

  InfoMessage: string;
  ErrorMessage: string;

  searchstring: string;
  lockstatus: string;

  // Page Values
  page_count: number;
  page_current: number;
  page_rows: number;
  page_rowcount: number;
};

export const initialState: iUserModel = {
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
  lockstatus: '',

  page_count: 0,
  page_current: 0,
  page_rows: 50,
  page_rowcount: 0
}