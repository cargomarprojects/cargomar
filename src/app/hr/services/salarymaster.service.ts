import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { iSalarymModel, Salarym,SalMasImport, initialState } from '../models/salarym';
import { GlobalService } from '../../core/services/global.service';

@Injectable()
export class SalaryMasterService {

  private screen_id = '';
  private screen_type = '';
  public state: iSalarymModel = { ...initialState };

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
      this.state.search_branch_code = this.gs.globalVariables.branch_code;
      this.state.radio_emp = 'EMPLOYEE';
      this.state.searchstring = '';

      this.gs.appStates[this.screen_id] = this.state;
    }
  }

  List(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Hr/SalaryMaster/List', SearchData, this.gs.headerparam2('authorized'));
  }

  GetRecord(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Hr/SalaryMaster/GetRecord', SearchData, this.gs.headerparam2('authorized'));
  }

  Save(Record: Salarym) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Hr/SalaryMaster/Save', Record, this.gs.headerparam2('authorized'));
  }

  LoadDefault(SearchData: any) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Hr/SalaryMaster/LoadDefault', SearchData, this.gs.headerparam2('authorized'));
  }

  UpdateRecord(Record: Salarym) {
    return this.http2.post<any>(this.gs.baseUrl + '/api/Hr/SalaryMaster/UpdateRecord', Record, this.gs.headerparam2('authorized'));
  }

  SaveSalMasImport(Record: SalMasImport) {
      return this.http2.post<any>(this.gs.baseUrl + '/api/Hr/SalaryMaster/SaveSalMasImport', Record, this.gs.headerparam2('authorized'));
    }

}

