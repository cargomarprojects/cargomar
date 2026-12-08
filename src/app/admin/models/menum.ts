
import { GlobalVariables } from '../../core/models/globalvariables';

export class Menum {
    menu_pkid: string;
    menu_code: string;
    menu_name: string;
    menu_route1: string;
    menu_route2: string;
    menu_type: string;
    menu_order: number;

    menu_module_id: string;
    menu_module_name: string;
    menu_module_order: number;

    menu_displayed: boolean;
    menu_group_id: string;
    menu_group_name: string;
    menu_newsoftware: boolean;

    rights_company: boolean;
    rights_admin: boolean;
    rights_add: boolean;
    rights_edit: boolean;
    rights_delete: boolean;
    rights_print: boolean;
    rights_email: boolean;
    rights_docs: boolean;


    _globalvariables: GlobalVariables;


    rec_mode: string;
}

export interface iMenumModel {
  // filter Values
  Initialized: Boolean;
  selectedRowIndex: number;
  mode: string;
  pkid: string;
  list_format: string;
  currentTab: string;
  RecordList: Menum[];

  InfoMessage: string;
  ErrorMessage: string;

  searchstring: string;

  // Page Values
  page_count: number;
  page_current: number;
  page_rows: number;
  page_rowcount: number;
};

export const initialState: iMenumModel = {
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