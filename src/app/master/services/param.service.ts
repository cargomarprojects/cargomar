
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

import { Param,Currency_vm, iParamModel, initialState } from '../models/param';
import { Settings } from '../models/settings';
import { Settings_VM } from '../models/settings';
import { Lockingm } from '../models/settings';
import { PayrollSetting } from '../../hr/models/payrollsetting';

import { GlobalService } from '../../core/services/global.service';

@Injectable()
export class ParamService {

    private screen_id = '';
    private screen_type = '';
    public state: iParamModel = { ...initialState };

    constructor(
        private http2: HttpClient,
        private gs: GlobalService) {
    }

    public init(_screen_id: string, _screen_type: string) {
      this.screen_id = _screen_id;
      this.screen_type = _screen_type;
      this.loadState();
    }
  
    private loadState() {
      if (this.gs.appStates[this.screen_id])
        this.state = this.gs.appStates[this.screen_id];
      else {
        this.state = { ...initialState };
        this.state.Initialized = false;
      if (this.screen_type == 'SALESMAN') {
        this.state.searchid1 = "ALL";
        this.state.reclocked = false;
      }

        this.gs.appStates[this.screen_id] = this.state;
      }
    }

    List(SearchData : any) {
      return this.http2.post<any>(this.gs.baseUrl + '/api/Master/Param/List', SearchData, this.gs.headerparam2('authorized'));
    }

    GetRecord(SearchData: any) {
      return this.http2.post<any>(this.gs.baseUrl + '/api/Master/Param/GetRecord', SearchData, this.gs.headerparam2('authorized'));
    }

    Save(Record: Param) {
      return this.http2.post<any>(this.gs.baseUrl + '/api/Master/Param/Save', Record, this.gs.headerparam2('authorized'));
    }

    getSettings(SearchData: any) {
      return this.http2.post<any>(this.gs.baseUrl + '/api/Master/Param/getSettings', SearchData, this.gs.headerparam2('authorized'));
    }

    SaveSettings(Record: Settings_VM) {
      return this.http2.post<any>(this.gs.baseUrl + '/api/Master/Param/SaveSettings', Record, this.gs.headerparam2('authorized'));
    }

    DataTransfer(SearchData: any) {
      return this.http2.post<any>(this.gs.baseUrl + '/api/Master/Param/DataTransfer', SearchData, this.gs.headerparam2('authorized'));
    }

    LoadDefault(SearchData: any) {
      return this.http2.post<any>(this.gs.baseUrl + '/api/Master/Param/LoadDefault', SearchData, this.gs.headerparam2('authorized'));
    }

    SaveImportData(SearchData: any) {
      return this.http2.post<any>(this.gs.baseUrl + '/api/Master/Param/SaveImportData', SearchData, this.gs.headerparam2('authorized'));
    }


    UpdateData(SearchData: any) {
      return this.http2.post<any>(this.gs.baseUrl + '/api/Master/Param/UpdateData', SearchData, this.gs.headerparam2('authorized'));
    }

    SaveLockings(Record: Lockingm) {
      return this.http2.post<any>(this.gs.baseUrl + '/api/Master/Param/SaveLockings', Record, this.gs.headerparam2('authorized'));
    }

    GetPayroll(SearchData: any) {
      return this.http2.post<any>(this.gs.baseUrl + '/api/Hr/Payrollsetting/GetRecord', SearchData, this.gs.headerparam2('authorized'));
    }

    SavePayroll(Record: PayrollSetting) {
      return this.http2.post<any>(this.gs.baseUrl + '/api/Hr/Payrollsetting/Save', Record, this.gs.headerparam2('authorized'));
    }
    
    Process(SearchData: any) {
      return this.http2.post<any>(this.gs.baseUrl + '/api/Master/Param/Process', SearchData, this.gs.headerparam2('authorized'));
    }


    ImportDataFromCpl(SearchData: any) {
      return this.http2.post<any>(this.gs.baseUrl + '/api/Master/Param/ImportDataFromCpl', SearchData, this.gs.headerparam2('authorized'));
    }

    GetTransferStatus(SearchData: any) {
      return this.http2.post<any>(this.gs.baseUrl + '/api/Master/Param/GetTransferStatus', SearchData, this.gs.headerparam2('authorized'));
    }

    CurrentCulture(SearchData: any) {
      return this.http2.post<any>(this.gs.baseUrl + '/api/Master/Param/CurrentCulture', SearchData, this.gs.headerparam2('authorized'));
    }

    UpdateCCSchedule(SearchData: any) {
      return this.http2.post<any>(this.gs.baseUrl + '/api/Master/Param/UpdateCCSchedule', SearchData, this.gs.headerparam2('authorized'));
    }

    ImportData(SearchData: any) {
      return this.http2.post<any>(this.gs.baseUrl + '/api/xml/Gstr2b/ImportData', SearchData, this.gs.headerparam2('authorized'));
    }

    ProcessGSTR2A(SearchData: any) {
      return this.http2.post<any>(this.gs.baseUrl + '/api/xml/Gstr2a/ProcessGSTR2A', SearchData, this.gs.headerparam2('authorized'));
    }

    SaveParamImport(Record: Currency_vm) {
      return this.http2.post<any>(this.gs.baseUrl + '/api/Master/Param/SaveParamImport', Record, this.gs.headerparam2('authorized'));
    }
}

