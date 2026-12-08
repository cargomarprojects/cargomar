
import { GlobalVariables } from '../../core/models/globalvariables';

import { Addressm } from './addressm';

export class Customerm {
    cust_pkid: string;
    cust_code: string;
    cust_name: string;

    cust_group: string;

    cust_iecode: string;
    cust_panno: string;
    cust_tanno: string;
    cust_type: string;
    cust_class: string;
    cust_sman_id: string;
    cust_sman_name: string;
    cust_csd_id: string;
    cust_csd_name: string;
    cust_kyc_status: string;
    cust_filing_type: string;

    cust_crdays: number;
    cust_crlimit: number;
    cust_crdate: string;

    cust_iata_limit: boolean;

    cust_branch_code: string;

    cust_linked: boolean;

    cust_sepz_unit: boolean;

    cust_is_agent: boolean;
    cust_is_shipper: boolean;
    cust_is_ungst: boolean;
    cust_is_consignee: boolean;
    cust_is_cha: boolean;
    cust_is_others: boolean;
    cust_is_creditor: boolean;
    cust_is_foreigner: boolean;

    cust_nomination: string;

    cust_referdby: string;

    cust_dbkacno: string;
    cust_adcode: string;
    cust_bank: string;
    cust_bank_branch: string;
    cust_acno: string;
    cust_forexacno: string;
    cust_bank_address1: string;
    cust_bank_address2: string;
    cust_bank_address3: string;
    cust_docs: number;

    acc_group_id: string;
    acc_type_id: string;
    acc_against_invoice: string;

    cust_remarks: string;
    cust_country: string;
    cust_is_incomplete: boolean;
    cust_incomplete_remarks: string;
    cust_is_complete: string;
    cust_is_editable: boolean;
    cust_branch_remarks: string;

    rec_mode: string;

    rec_locked: boolean = false;
    rec_created_by: string;
    rec_created_date: string;
    rec_aprvd_by: string;
    rec_aprvd_date: string;
    rec_branch_code: string;

    cust_pan_doi: string;
    cust_pan_status: string;
    cust_tan_status: string;
    cust_auth_status: string;
    cust_gst_status: string;
    cust_iec_status: string;
    cust_uploaded_docs: string;
    cust_caseno: string;
    cust_alert: boolean;
    cust_sb_name: string;
    cust_sb_address: string;
    cust_parent_id: string;
    cust_parent_code: string;
    cust_parent_name: string;
    cust_cons_wise_sman: boolean;
    cust_acq_date: string;
    cust_ho_docs: number;
    cust_crdate_locked: boolean;
    cust_flag: string;
    cust_billing_locked_dt: string;

    _globalvariables: GlobalVariables;

    AddressList: Addressm[] = [];

}

export interface iCustomermModel {
  // filter Values
  Initialized: boolean;
  selectedRowIndex: number;
  mode: string;
  pkid: string;
  list_format: string;
  currentTab: string;
  RecordList: Customerm[];

  InfoMessage: string;
  ErrorMessage: string;

  //Search Values
  search_datetype: string;
  fromdate: string;
  todate: string;
  search_cust_code: string;
  search_cust_name: string;
  Is_Shipper: boolean;
  Is_Foreigner: boolean;
  Is_Consignee: boolean;
  Is_Agent: boolean;
  Is_Cha_Forwarder: boolean;
  Is_Creditor: boolean;
  Is_Others: boolean;
  Is_Incomplete: boolean;
  Is_Locked: boolean;
  Last_Bill_date: boolean;
  search_branch_code: string;
  emailPerRow: number;

  // Page Values
  page_count: number;
  page_current: number;
  page_rows: number;
  page_rowcount: number;
};

export const initialState: iCustomermModel = {
  Initialized: false,
  selectedRowIndex: 0,
  mode: '',
  pkid: '',
  list_format: '',
  currentTab: 'LIST',
  RecordList: [],
  
  InfoMessage: '',
  ErrorMessage: '',

  search_datetype: '',
  fromdate: '',
  todate: '',
  search_cust_code: '',
  search_cust_name: '',
  Is_Shipper: false,
  Is_Foreigner: false,
  Is_Consignee: false,
  Is_Agent: false,
  Is_Cha_Forwarder: false,
  Is_Creditor: false,
  Is_Others: false,
  Is_Incomplete: false,
  Is_Locked: false,
  Last_Bill_date: false,
  search_branch_code: '',
  emailPerRow: 0,

  page_count: 0,
  page_current: 0,
  page_rows: 25,
  page_rowcount: 0
}
