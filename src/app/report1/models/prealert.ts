
import { GlobalVariables } from '../../core/models/globalvariables';

export class PreAlert {
    mbl_bkno: string;
    mbl_date: string;
    mbl_book_no: string;
    mbl_folder_no: string;
    mbl_no: string;
    mbl_hbl_nos: string;
    mbl_cntr: string;
    mbl_exporter_name: string;
    mbl_consignee_name: string;
    mbl_liner_name: string;
    mbl_agent_name: string;
    mbl_pol_name: string;
    mbl_pofd_name: string;
    mbl_etd: string;
    mbl_eta: string;
    mbl_prealert_date: string;
    mbl_remarks: string;
    mbl_pkid: string;
    row_displayed:boolean;
    mbl_ref:string;
    _globalvariables: GlobalVariables;
}

export interface iPreAlertModel {
  // filter Values
  Initialized: boolean;
  selectedRowIndex: number;
  mode: string;
  pkid: string;
  list_format: string;
  currentTab: string;
  RecordList: PreAlert[];

  ErrorMessage: string;

  //Search Values
  from_date: string;
  to_date: string;
  shipper_id: string;
  shipper_name: string;
  consignee_id: string;
  consignee_name: string;
  agent_id: string;
  agent_name: string;
  carrier_id: string;
  carrier_name: string;
  searchstring: string;
  showpending: boolean;

  // Page Values
  page_count: number;
  page_current: number;
  page_rows: number;
  page_rowcount: number;
};

export const initialState: iPreAlertModel = {
  Initialized: false,
  selectedRowIndex: 0,
  mode: '',
  pkid: '',
  list_format: '',
  currentTab: 'LIST',
  RecordList: [],
  
  ErrorMessage: '',

  from_date: '',
  to_date: '',
  shipper_id: '',
  shipper_name: '',
  consignee_id: '',
  consignee_name: '',
  agent_id: '',
  agent_name: '',
  carrier_id: '',
  carrier_name: '',
  searchstring: '',
  showpending: false,

  page_count: 0,
  page_current: 0,
  page_rows: 15,
  page_rowcount: 0
}
