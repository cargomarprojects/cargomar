import { GlobalVariables } from '../../core/models/globalvariables';
export class Auditlog {
    audit_date: string;
    audit_module: string;
    audit_type: string;
    audit_action: string;
    audit_comp_code: string;
    audit_branch_code: string;
    audit_user_code: string;
    audit_pkey: string;
    audit_refno: string;
    audit_computer: string;
    audit_old_amt: number;
    audit_new_amt: number;
    audit_old_remarks: string;
    audit_remarks: string;

    audit_deviceid: string;
    audit_userip: string;
    rec_created_date: string;
    _globalvariables: GlobalVariables;
}

export interface iAuditlogModel {
  // filter Values
  selectedRowIndex: number;
  mode: string;
  pkid: string;
  list_format: string;
  currentTab: string;
  RecordList: Auditlog[];

  InfoMessage: string;
  ErrorMessage: string;

  attendancedate: string;
  searchstring: string;
  sort_colname: string;
  branch_code: string;

  // Page Values
  page_count: number;
  page_current: number;
  page_rows: number;
  page_rowcount: number;
};

export const initialState: iAuditlogModel = {
  selectedRowIndex: 0,
  mode: '',
  pkid: '',
  list_format: '',
  currentTab: 'LIST',
  RecordList: [],

  InfoMessage: '',
  ErrorMessage: '',

  attendancedate: '',
  searchstring: '',
  sort_colname: '',
  branch_code: '',

  page_count: 0,
  page_current: 0,
  page_rows: 100,
  page_rowcount: 0
}