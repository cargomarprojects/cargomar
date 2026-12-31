
import { GlobalVariables } from '../../core/models/globalvariables';

export class TBMonReport {
    rowtype: string;
    rowcolor: string;
    acgrp_order: number;
    main_group: string;
    sub_group: string;
    acc_code: string;
    acc_name: string;
    apr: number;
    may: number;
    jun: number;
    jul: number;
    aug: number;
    sep: number;
    oct: number;
    nov: number;
    dec: number;
    jan: number;
    feb: number;
    mar: number;
    tot_dr: number;
    tot_cr: number;

    rec_mode: string;
    _globalvariables: GlobalVariables;
}

export interface iTBMonReportModel {
  // filter Values
  Initialized: boolean;
  selectedRowIndex: number;
  mode: string;
  pkid: string;
  list_format: string;
  currentTab: string;
  RecordList: TBMonReport[];

  ErrorMessage: string;

  //Search Values
  acc_id: string;
  acc_code: string;
  acc_name: string;
  branch_code: string;
  branch_name: string;
  searchstring: string;

};

export const initialState: iTBMonReportModel = {
  Initialized: false,
  selectedRowIndex: 0,
  mode: '',
  pkid: '',
  list_format: '',
  currentTab: 'LIST',
  RecordList: [],
  
  ErrorMessage: '',

  acc_id: '',
  acc_code: '',
  acc_name: '',
  branch_code: '',
  branch_name: '',
  searchstring: '',

}