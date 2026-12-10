

import { GlobalVariables } from '../../core/models/globalvariables';

export class Modulem {
    module_pkid: string;
    module_name: string;
    module_order: number;
    rec_mode: string;

    _globalvariables: GlobalVariables;

}

export interface iModulemModel {
  // filter Values
  Initialized: Boolean;
  selectedRowIndex: number;
  mode: string;
  pkid: string;
  list_format: string;
  currentTab: string;
  RecordList: Modulem[];

  InfoMessage: string;
  ErrorMessage: string;

  searchstring: string;

  // Page Values
  page_count: number;
  page_current: number;
  page_rows: number;
  page_rowcount: number;
};

export const initialState: iModulemModel = {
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