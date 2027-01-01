
import { GlobalVariables } from '../../core/models/globalvariables';

export class UsrRights {

    user_name: string;
    branch_code: string;
    menu_name: string;
    rights_company: string;
    rights_admin: string;
    rights_add: string;
    rights_edit: string;
    rights_delete: string;
    rights_print: string;
    rights_email: string;
    rights_docs: string;
    rights_docs_upload: string;
    rights_view: string;
    rights_approval: string;
    user_locked: string;

    _globalvariables: GlobalVariables;
}

export interface iUsrRightsModel {
  // filter Values
  Initialized: boolean;
  selectedRowIndex: number;
  mode: string;
  pkid: string;
  list_format: string;
  currentTab: string;
  RecordList: UsrRights[];

  ErrorMessage: string;

  //Search Values
  searchuser: string;
  searchmenu: string;
  branch_code: string;
  branch_name: string;

};

export const initialState: iUsrRightsModel = {
  Initialized: false,
  selectedRowIndex: 0,
  mode: '',
  pkid: '',
  list_format: '',
  currentTab: 'LIST',
  RecordList: [],
  
  ErrorMessage: '',

  searchuser: '',
  searchmenu: '',
  branch_code: '',
  branch_name: '',

}